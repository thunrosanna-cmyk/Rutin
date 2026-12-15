// RUTIN AI: läser foton (skolschema, veckobrev) och svarar med JSON. Hämtar också din iCal-kalender (bara läsning).
// Klistras in i Supabase → Edge Functions → "ai". Kräver hemligheten ANTHROPIC_API_KEY.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const out = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const client = new Anthropic(); // läser ANTHROPIC_API_KEY

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out({ error: "method" }, 405);

  // Bara inloggade som tillhör en familj får använda AI:n
  const auth = req.headers.get("Authorization") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: u } = await sb.auth.getUser();
  if (!u?.user) return out({ error: "auth" }, 401);
  const { data: mem } = await sb.from("members").select("family_id").eq("user_id", u.user.id).limit(1);
  if (!mem?.length) return out({ error: "family" }, 403);

  let body: { prompt?: string; images?: { media_type: string; data: string }[]; ical?: string };
  try { body = await req.json(); } catch { return out({ error: "json" }, 400); }

  // iCal: hämta en publik kalenderlänk (webcal/https) och skicka tillbaka texten
  if (body.ical) {
    let url = String(body.ical).trim().replace(/^webcal:\/\//i, "https://");
    if (!/^https:\/\/[^\s]+$/i.test(url)) return out({ error: "url" }, 400);
    try {
      const r = await fetch(url, { headers: { "User-Agent": "RUTIN-calendar" } });
      if (!r.ok) return out({ error: "fetch", status: r.status }, 502);
      const ics = (await r.text()).slice(0, 3_000_000);
      if (!/BEGIN:VCALENDAR/i.test(ics)) return out({ error: "notcal" }, 422);
      return out({ ics });
    } catch (e) { console.error(e); return out({ error: "fetch" }, 502); }
  }
  const prompt = String(body.prompt || "").slice(0, 90000);
  const imgs = (body.images || []).slice(0, 20).filter((i) => /^image\/(jpeg|png|webp|gif)$/.test(i.media_type) && i.data);
  if (!prompt) return out({ error: "prompt" }, 400);

  try {
    const msg = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      messages: [{
        role: "user",
        content: [
          ...imgs.map((i) => ({ type: "image" as const, source: { type: "base64" as const, media_type: i.media_type as "image/jpeg", data: i.data } })),
          { type: "text" as const, text: prompt },
        ],
      }],
    } as any);
    if (msg.stop_reason === "refusal") return out({ error: "refusal" }, 422);
    const text = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
    return out({ text });
  } catch (e) {
    console.error(e);
    return out({ error: "ai" }, 502);
  }
});
