/* RUTIN – inloggning, familj, inbjudningar och koppling till databasen.
   Appen själv (index.html) pratar med en "db" som har samma form som förut:
   collection(c).add/doc(id).set/update/delete/onSnapshot och doc("settings/main").
   Här kopplas den till Supabase, låst till den inloggades familj. */
(function () {
  "use strict";
  var CFG = window.RUTIN_CONFIG || {};
  var configured = !!(CFG.supabaseUrl && CFG.supabaseKey && window.supabase);

  // Service worker: hemskärm, offline och (senare) notiser
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }

  if (!configured) return; // Utan Supabase körs appen som förut, bara på den här enheten

  var sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "rutin-auth" }
  });
  var LSF = "rutin-family";
  var resolveDb, dbReady = new Promise(function (ok) { resolveDb = ok; });
  var state = { user: null, fam: null, me: null, tab: "in", busy: false, err: "", info: "", code: "" };

  // Kod från länk (?kod=ABC123) fylls i automatiskt
  try {
    var qs = new URLSearchParams(location.search), q = qs.get("kod");
    if (q) { state.fromLink = true; state.kidLink = qs.get("b") === "1"; try { localStorage.setItem("rutin-kodtyp", state.kidLink ? "b" : "v"); } catch (e) {} state.code = q.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); localStorage.setItem("rutin-kod", state.code); history.replaceState(null, "", location.pathname); }
    else { state.code = localStorage.getItem("rutin-kod") || ""; state.kidLink = localStorage.getItem("rutin-kodtyp") !== "v"; }
  } catch (e) {}

  /* ---------- AI (Edge Function "ai" i Supabase) ---------- */
  function b64(blob) {
    return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1] || ""); }; r.onerror = no; r.readAsDataURL(blob); });
  }
  function grabJson(t) {
    t = String(t || "").replace(/```(?:json)?/g, "");
    var a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a < 0 || b < a) throw Object.assign(new Error("Inget JSON-svar"), { code: "empty" });
    return JSON.parse(t.slice(a, b + 1));
  }
  var sample = {
    limits: function () { return Promise.resolve({ images: true }); },
    text: async function (prompt, opts) {
      var imgs = [];
      for (var i = 0; i < ((opts && opts.images) || []).length; i++) {
        var bl = opts.images[i]; imgs.push({ media_type: bl.type || "image/jpeg", data: await b64(bl) });
      }
      var r = await sb.functions.invoke("ai", { body: { prompt: prompt, images: imgs } });
      if (r.error) { var e = new Error("AI svarade inte"); e.code = "ai"; e.cause = r.error; throw e; }
      return (r.data && r.data.text) || "";
    },
    json: async function (prompt, opts) { return grabJson(await sample.text(prompt, opts)); },
    ical: async function (url) {
      var r = await sb.functions.invoke("ai", { body: { ical: url } });
      if (r.error) { var e = new Error("Kalendern svarade inte"); e.code = "ical"; e.cause = r.error; throw e; }
      if (!r.data || !r.data.ics) { var e2 = new Error("Ingen kalender"); e2.code = "ical"; throw e2; }
      return r.data.ics;
    }
  };
  window.claude = {
    use: function (name) { return name === "db" ? dbReady : name === "sample" ? Promise.resolve(sample) : Promise.resolve(null); }
  };

  /* ---------- db-shim ---------- */
  function makeDb(fid) {
    var cache = {}, subs = {}; // coll -> {id: data}, coll -> [cb]
    function snap(c) {
      var m = cache[c] || {};
      return { exists: !!m.main, data: function () { return m.main || {}; },
        docs: Object.keys(m).map(function (id) { return { id: id, data: function () { return m[id]; } }; }) };
    }
    function emit(c) { (subs[c] || []).forEach(function (s) { try { s(snap(c)); } catch (e) { console.warn(e); } }); }
    function local(c, id, data) { cache[c] = cache[c] || {}; if (data === null) delete cache[c][id]; else cache[c][id] = data; emit(c); }
    function chk(r) { if (r && r.error) { var e = new Error(r.error.message); e.code = r.error.code || "db"; throw e; } return r; }
    function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

    sb.channel("docs-" + fid)
      .on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: "family_id=eq." + fid }, function (p) {
        var row = p.eventType === "DELETE" ? p.old : p.new;
        if (!row || !row.coll) return;
        local(row.coll, row.id, p.eventType === "DELETE" ? null : (row.data || {}));
      })
      .subscribe();

    function docRef(c, id) {
      return {
        set: function (data) { local(c, id, data); return sb.from("docs").upsert({ family_id: fid, coll: c, id: id, data: data, updated_at: new Date().toISOString() }).then(chk); },
        update: function (data) {
          var cur = (cache[c] || {})[id]; if (cur) local(c, id, Object.assign({}, cur, data));
          return sb.rpc("doc_patch", { fid: fid, c: c, doc_id: id, patch: data }).then(chk);
        },
        delete: function () { local(c, id, null); return sb.from("docs").delete().match({ family_id: fid, coll: c, id: id }).then(chk); },
        onSnapshot: function (cb, err) { return listen(c, cb, err); }
      };
    }
    function listen(c, cb, err) {
      subs[c] = subs[c] || []; subs[c].push(cb);
      if (cache[c]) { cb(snap(c)); return function () {}; }
      cache[c] = {};
      sb.from("docs").select("id,data").eq("family_id", fid).eq("coll", c).then(function (r) {
        if (r.error) { if (err) err({ code: r.error.code || "db" }); return; }
        (r.data || []).forEach(function (row) { cache[c][row.id] = row.data || {}; });
        emit(c);
      });
      return function () { subs[c] = (subs[c] || []).filter(function (x) { return x !== cb; }); };
    }
    return {
      collection: function (c) {
        return {
          add: function (data) { var id = uid(); return docRef(c, id).set(data).then(function () { return { id: id }; }); },
          doc: function (id) { return docRef(c, id); },
          onSnapshot: function (cb, err) { return listen(c, cb, err); }
        };
      },
      doc: function (path) { var p = String(path).split("/"); return docRef(p[0], p[1]); }
    };
  }

  /* ---------- UI ---------- */
  var css = "" +
    "#gate{position:fixed;inset:0;z-index:99999;overflow:auto;-webkit-overflow-scrolling:touch;color:#1B2147;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;" +
    "background:radial-gradient(120% 60% at 85% 0%,rgba(255,255,255,.10),rgba(255,255,255,0) 60%),linear-gradient(165deg,#24337F 0%,#3A50C2 38%,#5C76E2 100%);" +
    "padding:max(28px,env(safe-area-inset-top)) 16px max(28px,env(safe-area-inset-bottom))}" +
    "#gate[hidden]{display:none}#gate *{box-sizing:border-box}" +
    "#gate .gw{max-width:420px;margin:0 auto}" +
    "#gate .glogo{display:flex;align-items:center;gap:12px;color:#fff;margin:8px 0 22px}" +
    "#gate .glogo img{width:52px;height:52px;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.25)}" +
    "#gate .glogo b{font-size:30px;letter-spacing:.04em}" +
    "#gate h1{color:#fff;font-size:26px;line-height:1.2;margin:0 0 6px}" +
    "#gate .gsub{color:rgba(255,255,255,.8);margin:0 0 18px;font-size:16px;line-height:1.45}" +
    "#gate .gcard{background:#fff;border-radius:22px;padding:18px;box-shadow:0 10px 28px rgba(10,20,70,.25);margin-bottom:14px}" +
    "#gate .gcard h2{font-size:19px;margin:0 0 6px}" +
    "#gate .gcard p{margin:0 0 12px;color:#5A6080;font-size:15px;line-height:1.45}" +
    "#gate label{display:block;font-weight:600;font-size:15px;margin:0 0 12px}" +
    "#gate input{display:block;width:100%;margin-top:6px;font:inherit;font-size:17px;padding:12px 14px;border:2px solid #E1E5F5;border-radius:14px;background:#F6F8FF;color:#1B2147}" +
    "#gate input:focus{outline:none;border-color:#3D55D6;background:#fff}" +
    "#gate input.gcode{text-transform:uppercase;letter-spacing:.3em;font-size:24px;text-align:center;font-weight:700}" +
    "#gate button{font:inherit;font-weight:700;border:0;border-radius:14px;min-height:48px;padding:0 18px;cursor:pointer}" +
    "#gate .gbtn{width:100%;background:#3D55D6;color:#fff;font-size:17px}#gate .gdone{min-height:56px;font-size:19px;margin:4px 0 14px}" +
    "#gate .gbtn[disabled]{opacity:.6}" +
    "#gate .gghost{width:100%;background:#EEF1FF;color:#3D55D6;margin-top:8px}" +
    "#gate .glink{background:none;color:#fff;text-decoration:underline;min-height:44px;padding:0;font-weight:600;display:block;margin:6px auto 0}" +
    "#gate .gseg{display:flex;background:#EEF1FF;border-radius:14px;padding:4px;margin-bottom:14px}" +
    "#gate .gseg button{flex:1;min-height:42px;background:transparent;color:#3D55D6}" +
    "#gate .gseg button[aria-pressed=true]{background:#fff;color:#1B2147;box-shadow:0 2px 6px rgba(20,30,90,.12)}" +
    "#gate .gerr{background:#FDE8E6;color:#B3261E;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:15px}" +
    "#gate .ginfo{background:#E8F5EC;color:#1E6B3A;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:15px}" +
    "#gate .gbig{font-size:34px;font-weight:800;letter-spacing:.25em;text-align:center;background:#F6F8FF;border-radius:16px;padding:14px;margin:8px 0 12px;color:#1B2147}" +
    "#gate .grow{display:flex;gap:8px}#gate .grow>*{flex:1}" +
    "#gate .gmem{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid #EEF0F7;font-size:16px}" +
    "#gate .gmem:first-of-type{border-top:0}#gate .gmem small{color:#7A8099}" +
    "#gate{background:#F3EDE7}#gate h1,#gate .glogo{color:#1C2E40}#gate .gsub{color:#5D6574}#gate .glink{color:#1C2E40}" +
    "#gate .gcard{box-shadow:0 1px 0 rgba(60,40,20,.03),0 8px 22px rgba(110,80,50,.08)}#gate .gbtn{background:#1F3A52}#gate .gghost{background:#F9E9DB;color:#1F3A52}#gate input:focus{border-color:#1F3A52}" +
    "#gate .glogo img{box-shadow:none;border-radius:0;width:60px;height:auto}#gate .gseg{background:#F5EFE9}#gate .gseg button{color:#1F3A52}" +
    "html.dk #gate{background:radial-gradient(120% 50% at 80% 0%,rgba(95,227,194,.10),rgba(95,227,194,0) 60%),linear-gradient(180deg,#132235,#0E1824);color:#E9F0F6}" +
    "html.dk #gate h1,html.dk #gate .glogo,html.dk #gate .glink{color:#E9F0F6}html.dk #gate .gsub{color:#93A3B6}" +
    "html.dk #gate .gcard{background:#172536;color:#E9F0F6;box-shadow:0 8px 22px rgba(0,0,0,.35)}html.dk #gate .gcard p{color:#93A3B6}" +
    "html.dk #gate input{background:#1F3047;border-color:#2B3C53;color:#E9F0F6}html.dk #gate .gbtn{background:#5FE3C2;color:#0E1824}" +
    "html.dk #gate .gghost{background:#1F3047;color:#5FE3C2}html.dk #gate .gseg{background:#1F3047}html.dk #gate .gseg button{color:#93A3B6}html.dk #gate .gseg button[aria-pressed=true]{background:#2B3C53;color:#fff}" +
    "html.dk #gate .gbig{background:#1F3047;color:#E9F0F6}html.dk #gate .gmem{border-color:#2B3C53}" +
    "#gate .ghero{display:block;width:100%;border-radius:24px;margin:0 0 16px;aspect-ratio:768/558;object-fit:cover}" +
    "#gate .gclose{position:sticky;top:0;float:right;background:rgba(127,127,127,.18);color:inherit;min-height:44px;width:44px;padding:0;font-size:22px;border-radius:50%}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var el;
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function errText(e) {
    var m = (e && (e.message || e.error_description)) || String(e || "");
    if (/Invalid login/i.test(m)) return "Fel mejl eller lösenord. Testa igen.";
    if (/already registered|already been registered/i.test(m)) return "Det finns redan ett konto med den mejlen. Logga in i stället.";
    if (/Password should be|at least 6/i.test(m)) return "Lösenordet behöver vara minst 6 tecken.";
    if (/Email not confirmed/i.test(m)) return "Bekräfta din mejl först. Kolla inkorgen (och skräpposten).";
    if (/rate limit|security purposes/i.test(m)) return "Vänta en minut och försök igen.";
    if (/Anonymous sign-ins are disabled/i.test(m)) return "Barninloggning är inte påslagen än. En förälder slår på den i Supabase (Allow anonymous sign-ins).";
    if (/bad_code/.test(m)) return "Koden finns inte. Kolla att alla sex tecken stämmer.";
    if (/used_code/.test(m)) return "Koden är redan använd. Be om en ny kod.";
    if (/old_code/.test(m)) return "Koden har gått ut. Be om en ny kod.";
    if (/needs_account/.test(m)) return "Den här koden är för en vuxen. Skapa ett konto först, sedan skriver du koden.";
    if (/not_allowed/.test(m)) return "Bara vuxna i familjen kan göra det.";
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "Ingen kontakt. Kolla internet och försök igen.";
    return m || "Något gick fel. Försök igen.";
  }
  var BAK = "rutin-auth-bak", KC = "rutin-kidcode";
  function kidCode() { try { return localStorage.getItem(KC) || ""; } catch (e) { return ""; } }
  function saveBak(se) { try { if (se && se.refresh_token) localStorage.setItem(BAK, JSON.stringify({ a: se.access_token, r: se.refresh_token })); } catch (e) {} }
  function readBak() { try { return JSON.parse(localStorage.getItem(BAK) || "null"); } catch (e) { return null; } }
  function wasKid() { try { return localStorage.getItem("rutin-kodtyp") === "b" || (JSON.parse(localStorage.getItem("rutin-role") || "{}").role === "child"); } catch (e) { return false; } }
  function isAnon() { return !!(state.user && state.user.is_anonymous); }
  function standalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function appUrl() { return location.origin + location.pathname.replace(/index\.html$/, ""); }

  function show(html) {
    if (!el) { el = document.createElement("div"); el.id = "gate"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); document.body.appendChild(el); }
    el.hidden = false;
    el.innerHTML = '<div class="gw">' + html + "</div>";
  }
  function hide() { if (el) el.hidden = true; }
  function msgs() { return (state.err ? '<p class="gerr" role="alert">' + esc(state.err) + "</p>" : "") + (state.info ? '<p class="ginfo">' + esc(state.info) + "</p>" : ""); }
  var logo = '<div class="glogo"><img src="img/baver-huvud.png" alt=""><b>RUTIN</b></div>';
  function installTip() {
    if (standalone()) return "";
    return '<div class="gcard"><h2>Lägg RUTIN på hemskärmen</h2><p>' + (isIOS()
      ? "Tryck på Dela-knappen i Safari och välj <b>Lägg till på hemskärmen</b>. Öppna sedan RUTIN från ikonen och logga in där."
      : "Tryck på menyn i webbläsaren och välj <b>Installera app</b> eller <b>Lägg till på startskärmen</b>.") + "</p></div>";
  }

  function viewSignedOut() {
    var t = state.tab;
    if (t === "kid") return show(logo + "<h1>Hej! Skriv din kod</h1><p class=\"gsub\">" + (!state.code && wasKid() ? "Telefonen tappade kopplingen. Skriv din kod igen, den gäller alltid. Mamma eller pappa ser den vid ditt namn under Familj och inbjudningar." : "Mamma eller pappa har en kod med sex tecken till dig.") + (state.code ? " Den är redan ifylld, tryck bara på knappen." : "") + "</p>" +
      '<div class="gcard">' + msgs() + '<label>Din kod<input class="gcode" id="gcode" maxlength="6" autocomplete="one-time-code" autocapitalize="characters" value="' + esc(state.code) + '"></label>' +
      '<button class="gbtn" data-g="kidGo"' + (state.busy ? " disabled" : "") + ">" + (state.busy ? "Ett ögonblick…" : "Koppla in mig") + "</button></div>" + installTip() +
      '<button class="glink" data-g="tab" data-v="in">Jag är vuxen</button>');
    show(logo + '<img class="ghero" src="img/baver-hero.jpg" alt="">' + "<h1>Din vardag – på ditt sätt</h1><p class=\"gsub\">Rutiner, schema, läxor, mat och vem som har barnen.</p>" + installTip() +
      '<div class="gcard"><div class="gseg"><button data-g="tab" data-v="in" aria-pressed="' + (t === "in") + '">Logga in</button><button data-g="tab" data-v="up" aria-pressed="' + (t === "up") + '">Skapa konto</button></div>' + msgs() +
      (t === "up" ? '<label>Ditt namn<input id="gname" autocomplete="given-name"></label>' : "") +
      '<label>Mejl<input id="gmail" type="email" autocomplete="email" inputmode="email" value="' + esc(localStorage.getItem("rutin-mail") || "") + '"></label>' +
      '<label>Lösenord<input id="gpw" type="password" minlength="6" autocomplete="' + (t === "up" ? "new-password" : "current-password") + '"></label>' +
      '<button class="gbtn" data-g="' + (t === "up" ? "signUp" : "signIn") + '"' + (state.busy ? " disabled" : "") + ">" + (state.busy ? "Ett ögonblick…" : t === "up" ? "Skapa konto" : "Logga in") + "</button>" +
      (t === "in" ? '<button class="gghost" data-g="forgot">Glömt lösenordet?</button>' : "") + "</div>" +
      '<button class="glink" data-g="tab" data-v="kid">Är du barn? Skriv din kod här</button>');
  }

  function viewNoFamily() {
    if (isAnon()) { state.tab = "kid"; return viewSignedOut(); }
    var nm = (state.user.user_metadata && state.user.user_metadata.name) || "";
    show(logo + "<h1>Hej" + (nm ? " " + esc(nm) : "") + "!</h1><p class=\"gsub\">Starta en ny familj, eller skriv koden du har fått.</p>" + msgs() +
      '<div class="gcard"><h2>Jag har fått en kod</h2><p>Den andra föräldern skapar en kod åt dig i appen.</p><label>Kod<input class="gcode" id="gcode" maxlength="6" autocapitalize="characters" value="' + esc(state.code) + '"></label>' +
      '<button class="gbtn" data-g="redeem"' + (state.busy ? " disabled" : "") + ">Gå med i familjen</button></div>" +
      '<div class="gcard"><h2>Starta en ny familj</h2><p>Du lägger till barnen i nästa steg och bjuder in de andra vuxna med en kod.</p>' +
      '<label>Familjens namn<input id="gfam" placeholder="T.ex. Familjen Andersson"></label>' +
      '<label>Vad kallar barnen dig?<input id="glabel" placeholder="T.ex. Mamma, Pappa, Bonusmamma"></label>' +
      '<button class="gbtn" data-g="create"' + (state.busy ? " disabled" : "") + ">Starta familjen</button></div>" +
      '<button class="glink" data-g="signOut">Logga ut</button>');
  }

  var inv = { role: null, code: "", label: "" };
  function viewFamily() {
    var f = state.fam, mem = state.members || [];
    var adult = state.me && state.me.role === "adult";
    var h = '<button class="gclose" data-g="close" aria-label="Stäng">×</button>' + logo + "<h1>" + esc(f.name) + '</h1><p class="gsub">' + (adult ? "Bjud in vuxna och koppla barnens telefoner." : "Den här telefonen är kopplad till familjen.") + "</p>" + msgs();
    if (adult) {
      if (inv.code) {
        h += '<div class="gcard"><h2>' + (inv.role === "child" ? "Kod till barnets telefon" : "Inbjudningskod") + (inv.label ? " – " + esc(inv.label) : "") + "</h2>" +
          '<div class="gbig">' + esc(inv.code) + "</div><p>" + (inv.role === "child"
            ? "Öppna RUTIN på barnets telefon eller platta, tryck <b>Är du barn?</b> och skriv koden. Barnet behöver inget konto."
            : "Skicka koden eller länken. Den andra vuxna skapar ett konto och skriver koden.") + (inv.role === "child" ? " Koden är barnets egen och gäller alltid. Tappar telefonen kopplingen loggar den in sig själv igen, eller så skriver barnet samma kod." : " Koden går att använda en gång och gäller i 7 dagar.") + "</p>" +
          '<div class="grow"><button class="gbtn" data-g="share">Skicka</button><button class="gghost" style="margin-top:0" data-g="copy">Kopiera</button></div>' +
          '<button class="gghost" data-g="invDone">Klar</button></div>';
      } else {
        h += '<div class="gcard"><h2>Bjud in en vuxen</h2><p>Till exempel pappa, mamma, bonusförälder eller mormor.</p><label>Vad kallar barnen personen?<input id="ilabel" placeholder="T.ex. Pappa"></label>' +
          '<button class="gbtn" data-g="invite" data-v="adult">Skapa kod</button></div>' +
          '<div class="gcard"><h2>Koppla ett barns telefon</h2><p>Barnet behöver inget konto. Du får en kod som skrivs in på barnets telefon.</p><label>Barnets namn<input id="clabel" placeholder="T.ex. Vincent"></label>' +
          '<button class="gbtn" data-g="invite" data-v="child">Skapa kod</button></div>';
      }
    }
    if (adult) h += '<button class="gbtn gdone" data-g="famDone">Klart! 🎉</button>';
    var seenKid = {};
    mem = mem.filter(function (m) { if (m.role !== "child") return true; var k = (m.label || "").toLowerCase(); if (seenKid[k]) return false; seenKid[k] = 1; return true; });
    h += '<div class="gcard"><h2>I familjen</h2>' + (mem.length ? mem.map(function (m) {
      var self = state.user && m.user_id === state.user.id;
      return '<div class="gmem"><span>' + esc(m.label || (m.role === "child" ? "Barn" : "Vuxen")) + (self ? " <small>(du)</small>" : "") + '</span><small>' + (m.role === "child" ? "Barnets telefon" : "Vuxen") +
        (adult && m.role === "child" ? ((state.kidCodes || {})[(m.label || "").toLowerCase()] ? ' · Kod <b class="gkc">' + esc(state.kidCodes[(m.label || "").toLowerCase()]) + '</b>' : "") + ' · <button class="glink" style="display:inline;min-height:0" data-g="relink" data-v="' + esc(m.label || "") + '">Ny kod/länk</button>' : "") + (adult && !self ? ' · <button class="glink" style="display:inline;color:#B3261E;min-height:0" data-g="kick" data-v="' + esc(m.user_id) + '">Ta bort</button>' : "") + "</small></div>";
    }).join("") : "<p>Laddar…</p>") + "</div>";
    h += installTip() + '<div class="gcard"><button class="gghost" style="margin-top:0" data-g="signOut">' + (isAnon() ? "Koppla bort den här telefonen" : "Logga ut") + "</button></div>";
    show(h);
  }

  function val(id) { var x = document.getElementById(id); return x ? x.value.trim() : ""; }
  function busy(on) { state.busy = on; }
  async function run(fn, view) { state.err = ""; state.info = ""; busy(true); view(); try { await fn(); } catch (e) { state.err = errText(e); } busy(false); (state.next || view)(); state.next = null; }

  async function loadFamily() {
    if (!state.user) return viewSignedOut();
    var r = await sb.from("members").select("family_id,role,label,families(id,name,created_by)").eq("user_id", state.user.id);
    if (r.error) { state.tries = (state.tries || 0) + 1; show(logo + '<p class="gsub">Får ingen kontakt just nu. Försöker igen…</p>'); return setTimeout(loadFamily, Math.min(30000, 2000 * state.tries)); }
    state.tries = 0;
    var rows = r.data || [];
    if (!rows.length) {
      // En kod från länk används direkt för barn
      return viewNoFamily();
    }
    var want = localStorage.getItem(LSF), row = rows.filter(function (x) { return x.family_id === want; })[0] || rows[0];
    localStorage.setItem(LSF, row.family_id);
    state.fam = row.families || { id: row.family_id, name: "Familjen" };
    state.me = row;
    try { localStorage.removeItem("rutin-kod"); } catch (e) {}
    hide();
    resolveDb(makeDb(row.family_id));
  }
  async function loadMembers() {
    var r = await sb.from("members").select("user_id,role,label,created_at").eq("family_id", state.fam.id).order("created_at");
    state.members = r.data || [];
    try { var ri = await sb.from("invites").select("code,label,role,expires_at").eq("family_id", state.fam.id).eq("role", "child").order("expires_at", { ascending: false }); var kc = {}; (ri.data || []).forEach(function (x) { var k = (x.label || "").toLowerCase(); if (!kc[k]) kc[k] = x.code; }); state.kidCodes = kc; } catch (e) { state.kidCodes = {}; }
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#gate [data-g]"); if (!b) return;
    var a = b.getAttribute("data-g"), v = b.getAttribute("data-v");
    if (a === "tab") { state.tab = v; state.err = ""; state.info = ""; return viewSignedOut(); }
    if (a === "signIn" || a === "signUp") {
      var mail = val("gmail"), pw = val("gpw"), name = val("gname");
      if (!mail || !pw) { state.err = "Fyll i mejl och lösenord."; return viewSignedOut(); }
      try { localStorage.setItem("rutin-mail", mail); } catch (x) {}
      return run(async function () {
        if (a === "signIn") { var r = await sb.auth.signInWithPassword({ email: mail, password: pw }); if (r.error) throw r.error; state.user = r.data.user; state.next = loadFamily; }
        else {
          var r2 = await sb.auth.signUp({ email: mail, password: pw, options: { data: { name: name }, emailRedirectTo: appUrl() } });
          if (r2.error) throw r2.error;
          if (!r2.data.session) { state.tab = "in"; state.info = "Kolla din mejl och tryck på länken för att bekräfta. Logga sedan in här."; } else { state.user = r2.data.user; state.next = loadFamily; }
        }
      }, viewSignedOut);
    }
    if (a === "forgot") {
      var m2 = val("gmail"); if (!m2) { state.err = "Skriv din mejl först."; return viewSignedOut(); }
      return run(async function () { var r = await sb.auth.resetPasswordForEmail(m2, { redirectTo: appUrl() }); if (r.error) throw r.error; state.info = "Kolla din mejl. Tryck på länken och välj ett nytt lösenord."; }, viewSignedOut);
    }
    if (a === "kidGo") {
      var code = val("gcode").toUpperCase(); if (code.length < 6) { state.err = "Koden har sex tecken."; return viewSignedOut(); }
      state.code = code;
      return run(async function () {
        if (!state.user) { var r = await sb.auth.signInAnonymously(); if (r.error) throw r.error; state.user = r.data.user; }
        var r2 = await sb.rpc("redeem_invite", { inv_code: code }); if (r2.error) throw r2.error;
        localStorage.setItem(LSF, r2.data); try { localStorage.setItem(KC, code); } catch (e) {} state.next = loadFamily;
      }, viewSignedOut);
    }
    if (a === "redeem") {
      var c2 = val("gcode").toUpperCase(); if (c2.length < 6) { state.err = "Koden har sex tecken."; return viewNoFamily(); }
      state.code = c2;
      return run(async function () { var r = await sb.rpc("redeem_invite", { inv_code: c2 }); if (r.error) throw r.error; localStorage.setItem(LSF, r.data); state.next = loadFamily; }, viewNoFamily);
    }
    if (a === "create") {
      var fam = val("gfam"), lab = val("glabel");
      return run(async function () { var r = await sb.rpc("create_family", { fam_name: fam, my_label: lab }); if (r.error) throw r.error; localStorage.setItem(LSF, r.data); state.next = loadFamily; }, viewNoFamily);
    }
    if (a === "signOut") {
      return run(async function () { await sb.auth.signOut(); localStorage.removeItem(LSF); try { localStorage.removeItem(BAK); localStorage.removeItem(KC); localStorage.removeItem("rutin-role"); } catch (e) {} }, function () { location.reload(); });
    }
    if (a === "famDone") { inv = { role: null, code: "", label: "" }; state.err = ""; hide(); try { window.dispatchEvent(new CustomEvent("rutin-famdone")); } catch (e) {} return; }
    if (a === "close") { inv = { role: null, code: "", label: "" }; state.err = ""; return hide(); }
    if (a === "invite") {
      var label = val(v === "child" ? "clabel" : "ilabel");
      return run(async function () {
        var r = await sb.rpc("create_invite", { fid: state.fam.id, inv_role: v, inv_label: label }); if (r.error) throw r.error;
        inv = { role: v, code: r.data, label: label };
      }, viewFamily);
    }
    if (a === "relink") {
      return run(async function () {
        var r = await sb.rpc("create_invite", { fid: state.fam.id, inv_role: "child", inv_label: v }); if (r.error) throw r.error;
        inv = { role: "child", code: r.data, label: v }; state.info = "Skicka länken till " + (v || "barnet") + ". Telefonen kopplas in direkt när länken öppnas.";
      }, viewFamily);
    }
    if (a === "invDone") { inv = { role: null, code: "", label: "" }; return loadMembers().then(viewFamily); }
    if (a === "share" || a === "copy") {
      var link = appUrl() + "?kod=" + inv.code + (inv.role === "child" ? "&b=1" : "");
      var text = inv.role === "child"
        ? "Hej! Tryck på länken så kopplas RUTIN in på din telefon:\n" + link + "\n(Din kod är " + inv.code + ")"
        : "Du är inbjuden till " + state.fam.name + " i RUTIN. Skapa ett konto och skriv koden " + inv.code + "\n" + link;
      if (a === "share" && navigator.share) { navigator.share({ title: "RUTIN", text: text }).catch(function () {}); return; }
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { state.info = "Kopierat! Klistra in i ett sms."; viewFamily(); }, function () { state.info = "Koden är " + inv.code; viewFamily(); });
      return;
    }
    if (a === "kick") {
      return run(async function () { var r = await sb.from("members").delete().match({ family_id: state.fam.id, user_id: v }); if (r.error) throw r.error; await loadMembers(); }, viewFamily);
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || !e.target.closest || !e.target.closest("#gate input")) return;
    var b = e.target.closest(".gcard") && e.target.closest(".gcard").querySelector(".gbtn"); if (b) { e.preventDefault(); b.click(); }
  });

  // Används från appen: Inställningar → Familj och inbjudningar
  window.RUTIN_HOST = {
    openFamily: function () { if (!state.fam) return; state.err = ""; state.info = ""; viewFamily(); loadMembers().then(function () { if (el && !el.hidden) viewFamily(); }); },
    familyName: function () { return state.fam ? state.fam.name : ""; },
    role: function () { return state.me ? state.me.role : ""; },
    label: function () { return state.me ? (state.me.label || "") : ""; },
    isAdmin: function () { return !!(state.fam && state.user && state.fam.created_by === state.user.id); }
  };

  function boot() {
    show(logo + '<p class="gsub">Startar…</p>');
    sb.auth.getSession().then(async function (r) {
      var se = r.data && r.data.session;
      if (!se) { var b = readBak(); if (b && b.r) { for (var tr = 0; tr < 40 && !se; tr++) { var net = false; try { var x = await sb.auth.setSession({ access_token: b.a, refresh_token: b.r }); if (!x.error && x.data.session) se = x.data.session; else { net = x.error && /fetch|network|load failed|timeout|5\d\d/i.test((x.error.message || "") + (x.error.status || "")); var y = await sb.auth.refreshSession({ refresh_token: b.r }); if (!y.error && y.data.session) se = y.data.session; else net = net || (y.error && /fetch|network|load failed|timeout|5\d\d/i.test((y.error.message || "") + (y.error.status || ""))); } } catch (e) { net = true; } if (se || (!net && tr > 1)) break; if (!navigator.onLine || net || tr < 2) { show(logo + '<p class="gsub">' + (navigator.onLine ? "Loggar in igen…" : "Ingen internet just nu. Försöker igen…") + "</p>"); await new Promise(function (ok) { setTimeout(ok, tr < 2 ? 1200 : 4000); }); b = readBak() || b; } else break; } } }
      if (!se && kidCode()) { show(logo + '<p class="gsub">Kopplar in igen…</p>'); try { var an = await sb.auth.signInAnonymously(); if (!an.error && an.data.session) { var rd = await sb.rpc("redeem_invite", { inv_code: kidCode() }); if (!rd.error) { localStorage.setItem(LSF, rd.data); se = an.data.session; } else { state.code = kidCode(); state.tab = "kid"; state.kidLink = true; } } } catch (e) {} }
      if (se) saveBak(se);
      state.user = se ? se.user : null;
      if (state.user) loadFamily(); else { if (state.code) state.tab = state.kidLink ? "kid" : "up"; viewSignedOut(); if (state.fromLink && state.kidLink && state.code.length === 6) { state.fromLink = false; setTimeout(function () { var b = el && el.querySelector("[data-g=kidGo]"); if (b) b.click(); }, 300); } }
    });
    sb.auth.onAuthStateChange(function (ev, session) {
      var had = state.user; state.user = session ? session.user : null; if (session) saveBak(session);
      if (ev === "PASSWORD_RECOVERY") {
        var pw = prompt("Välj ett nytt lösenord (minst 6 tecken)");
        if (pw) sb.auth.updateUser({ password: pw }).then(function (r) { alert(r.error ? errText(r.error) : "Lösenordet är bytt."); });
      }
      if (ev === "SIGNED_IN" && !had && !state.fam && !state.busy) setTimeout(loadFamily, 0);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
