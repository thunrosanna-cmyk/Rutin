/* RUTIN – barnets sidor i nya designen (Hem, Rutin, Min vecka, Mål, Mer, Lägg till).
   Laddas inne i appens IIFE via window.__K2(api). */
window.__K2 = function (A) {
  "use strict";
  const { S, ui, esc, kid, kname, getLog, setLog, dkey, parseK, actsOn, atype, aicon, lessonsFor, dinnerOn, dinnerTime, jobTxt,
    dayAnchors, toMin, toHM, tdot, guides, nowGuide, whoOn, hosTxt, weekDays, isoWeek, ava, render, routsFor, status,
    lateTasks, openTasks, daysUntil, gamCard, celebrate, toast, cheer, plusOne, notify, Store, safe } = A;

  /* ---------- linjeikoner ---------- */
  const P = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    plus: '<path d="M12 6v12M6 12h12"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>', check: '<path d="M6 12.5l4 4 8-9"/>',
    school: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4.5c3 2.4 8 2.4 11 0v-4.5M21.5 9.5v5"/>',
    dumbbell: '<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>',
    food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 1-3 4-3 7h3v11"/>',
    book: '<path d="M4 5c3-1 6 0 8 2 2-2 5-3 8-2v13c-3-1-6 0-8 2-2-2-5-3-8-2z"/><path d="M12 7v13"/>',
    game: '<rect x="2.5" y="7.5" width="19" height="10" rx="5"/><path d="M7 10.5v4M5 12.5h4M15.5 11.5h.01M18 13.5h.01"/>',
    bed: '<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3M6.5 11.5h.01"/>',
    alarm: '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M4 5l3-2M20 5l-3-2"/>',
    car: '<path d="M4 16v-4l2-5h12l2 5v4zM4 16v2M20 16v2M7.5 13h.01M16.5 13h.01"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.5M17.5 14a5 5 0 0 1 3 5"/>',
    shirt: '<path d="M8 4l4 2 4-2 4 3-2 3-2-1v11H8V9L6 10 4 7z"/>',
    tooth: '<path d="M7 4c2 0 3 1 5 1s3-1 5-1c3 0 4 3 3 6-.6 2-1.4 3-2 6-.4 2-1 4-2 4-1.5 0-1.5-5-4-5s-2.5 5-4 5c-1 0-1.6-2-2-4-.6-3-1.4-4-2-6-1-3 0-6 3-6z"/>',
    bag: '<path d="M6 9a6 6 0 0 1 12 0v11H6zM9 9V6a3 3 0 0 1 6 0v3M9 14h6"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
    bus: '<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M7 20v-3M17 20v-3M8 14h.01M16 14h.01"/>',
    moon: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
    drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
    pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>',
    shoe: '<path d="M3 16v-5l4 1 3-4 3 3c2 2 5 2 8 3v2zM3 18h18"/>',
    shower: '<path d="M5 20V8a4 4 0 0 1 8 0M10 8h6M11 12v.01M14 12v.01M17 12v.01M12 15v.01M15 15v.01"/>',
    bottle: '<path d="M10 3h4M10 3v3l-2 3v11h8V9l-2-3V3M8 13h8"/>',
    apple: '<path d="M12 7c-2-2-7-1-7 5 0 4 3 8 5 8 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-6-5-7-7-5zM12 7c0-2 1-3 3-4"/>',
    ball: '<circle cx="12" cy="12" r="8"/><path d="M12 8l3 2-1 3.5h-4L9 10zM12 4v4M20 11l-5-1M4 11l5-1M8 19l2-5.5M16 19l-2-5.5"/>',
    sofa: '<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h18v6H3zM5 17v2M19 17v2"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M14.5 9.5c-1-1-4-1-4.5.5s1 2 2 2 3 .5 2.5 2-3.5 1.5-4.5.5"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'
  };
  const li = (n, cls) => `<svg class="li ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.clock}</svg>`;
  const MAP = { alarm: "alarm", hands: "drop", tshirt: "shirt", bowl: "bowl", medicin: "pill", tooth: "tooth", skolatab: "school", snacks: "apple", shoe: "shoe",
    traning: "dumbbell", bottle: "bottle", shower: "shower", plate: "food", bag: "bag", book: "book", relax: "sofa", ball: "ball", speltid: "game",
    toilet: "drop", pyjamas: "shirt", lamp: "moon", somn: "bed", vila: "bed", car: "car", plugga: "book", morgon: "sun", upp: "alarm", idag: "star",
    cook: "food", table: "food", paw: "star", spel: "game", star: "star", hamtning: "car", coin: "coin" };
  const lic = (clay, title) => {
    const t = String(title || "").toLowerCase();
    if (/middag|lunch|frukost|mellis|kvällsmat|äta|ät /.test(t)) return /frukost|mellis/.test(t) ? "bowl" : "food";
    if (/fotboll|träning|match|gym|simning|dans|hand/.test(t)) return "dumbbell";
    if (/skola/.test(t)) return "school";
    if (/läx|plugg|prov/.test(t)) return "book";
    if (/spel|gaming|dator/.test(t)) return "game";
    if (/nedvarv|sov|säng|natt/.test(t)) return "bed";
    if (/vakna/.test(t)) return "alarm";
    if (/kompis|vän/.test(t)) return "people";
    if (/buss|promen/.test(t)) return /buss/.test(t) ? "bus" : "shoe";
    return MAP[clay] || "clock";
  };
  /* ---------- Min bäver: färga keps och tröja ---------- */
  const BAVC = [["", "Original", "#4E5F73"], ["rosa", "Rosa", "#FF78AA"], ["lila", "Lila", "#8A5CE0"], ["mint", "Mint", "#4FCB9A"], ["himmel", "Himmel", "#4FA8F0"], ["gul", "Gul", "#FFC23C"], ["rod", "Röd", "#E8473C"], ["orange", "Orange", "#FF8A3D"], ["svart", "Svart", "#2B2F38"], ["vit", "Vit", "#F2F2F2"]];
  const bavCol = id => (BAVC.find(x => x[0] === id) || BAVC[0]);
  const bavOf = c => (ui.k2bavSet && ui.k2bavSet[c]) || ((S.settings && S.settings.bavStyle) || {})[c] || {};
  const BCACHE = {}, BWAIT = {}; let BIMG = null;
  function bavLoad() {
    if (BIMG) return BIMG;
    const ld = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
    return (BIMG = Promise.all(["img/baver-tumme.jpg", "img/bav-cap.png", "img/bav-hood.png"].map(ld)));
  }
  function bavPaint(cap, hood) {
    const key = cap + "|" + hood;
    return bavLoad().then(([b, mc, mh]) => {
      const W = b.naturalWidth, H = b.naturalHeight, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const x = cv.getContext("2d", { willReadFrequently: true }), rd = im => { x.clearRect(0, 0, W, H); x.drawImage(im, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
      const A = rd(mc), B = rd(mh); x.clearRect(0, 0, W, H); x.drawImage(b, 0, 0); const img = x.getImageData(0, 0, W, H), d = img.data;
      const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
      const tc = cap ? hex(bavCol(cap)[2]) : null, th = hood ? hex(bavCol(hood)[2]) : null;
      for (let i = 0; i < d.length; i += 4) {
        for (const [m, t] of [[A, tc], [B, th]]) {
          if (!t) continue; const a = m[i] / 255; if (!a) continue;
          const L = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 95, f = Math.pow(L, 0.9), hi = 40 * Math.max(0, L - 1.3);
          for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - a) + Math.min(255, t[k] * f + hi) * a;
        }
      }
      x.putImageData(img, 0, 0); return (BCACHE[key] = cv.toDataURL("image/jpeg", 0.9));
    });
  }
  function bavSrc(c, cap, hood) {
    const st = bavOf(c); cap = cap === undefined ? st.cap || "" : cap; hood = hood === undefined ? st.hood || "" : hood;
    if (!cap && !hood) return "img/baver-tumme.jpg";
    const key = cap + "|" + hood; if (BCACHE[key]) return BCACHE[key];
    if (!BWAIT[key]) BWAIT[key] = bavPaint(cap, hood).then(() => render()).catch(() => {});
    return "img/baver-tumme.jpg";
  }
  function viewBav(c) {
    const st = bavOf(c), d = ui.k2bav || (ui.k2bav = { cap: st.cap || "", hood: st.hood || "" }), first = !st.set;
    const sw = part => `<div class="k2sw">${BAVC.map(([id, n, col]) => `<button data-a="k2bavc" data-v="${part}:${id}" aria-pressed="${d[part] === id}" aria-label="${n}" style="--c:${col}"><i></i><small>${n}</small></button>`).join("")}</div>`;
    return `<div class="k2 k2bav"><div class="k2top"><h1>${first ? "Styla din bäver" : "Min bäver"}</h1></div>
      <p class="k2bsub">${first ? "Välj färger så att bävern blir din. Du kan ändra när du vill under Mer." : "Byt färg på keps och tröja."}</p>
      <div class="k2bprev"><img src="${bavSrc(c, d.cap, d.hood)}" alt="Din bäver"></div>
      <h2 class="k2h2">Keps</h2>${sw("cap")}<h2 class="k2h2">Tröja</h2>${sw("hood")}
      <div class="k2bbtn"><button class="k2ghost" data-a="k2bavsave" data-v="${first ? "skip" : "back"}">${first ? "Hoppa över" : "Avbryt"}</button><button class="k2main" data-a="k2bavsave">Klar ${li("check")}</button></div></div>`;
  }

  const TONE = { school: "sky", dumbbell: "mint", food: "rose", bowl: "rose", book: "lilac", game: "sun", bed: "lilac2", people: "sun", alarm: "sky", car: "peach", bus: "peach", shoe: "peach" };
  A.li = li;

  function pop(t) { let el = document.getElementById("k2pop"); if (!el) { el = document.createElement("div"); el.id = "k2pop"; document.body.appendChild(el); } el.textContent = t; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); clearTimeout(pop.t); pop.t = setTimeout(() => el.classList.remove("on"), 1400); }
  /* ---------- dagens rader ---------- */
  function dayItems(c, k) {
    const acts = actsOn(k, c), les = lessonsFor(c, k), din = dinnerOn(k), out = [];
    if (les.length) { const le = les[les.length - 1]; out.push({ t: les[0].t, e: le.e || le.t, title: "Skola", sub: les.length + " lektioner", li: "school", go: "skola" }); }
    acts.filter(a => !(les.length && atype(a) === "skola")).forEach(a => out.push({ t: a.time, e: a.end, title: a.title, li: lic(aicon(a), a.title) }));
    const job = din ? jobTxt(din, c) : "";
    if (!out.some(x => x.li === "food" && toMin(x.t) >= 15 * 60)) out.push({ t: dinnerTime(k), title: din && din.dish ? "Middag: " + din.dish : "Middag", sub: job ? "👉 " + job.charAt(0).toUpperCase() + job.slice(1) + "!" : "", li: "food", go: "mat" });
    dayAnchors(k, [...acts.map(a => a.time), ...les.map(x => x.t)]).forEach(x => out.push({ t: x.t, title: x.title, li: lic(x.icon, x.title) }));
    return out.filter(x => toMin(x.t) != null).sort((a, b) => toMin(a.t) - toMin(b.t));
  }
  A.dayItems = dayItems;
  const tt = x => tdot(x.t) + (x.e ? "–" + tdot(x.e) : "");
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- dagens mål ---------- */
  function goalsToday(c, k) {
    const acts = actsOn(k, c), les = lessonsFor(c, k), g = [];
    const wd = parseK(k).getDay();
    if (les.length || (wd > 0 && wd < 6 && acts.some(a => atype(a) === "skola"))) g.push(["skola", "Till skolan i tid"]);
    const due = openTasks(c).filter(t => daysUntil(t.due) <= 1).slice(0, 1);
    due.forEach(t => g.push(["lx_" + t.id, "Göra klart " + (t.subject ? t.subject.toLowerCase() : t.title.toLowerCase())]));
    if (acts.some(a => atype(a) === "traning" || /träning|fotboll|match/i.test(a.title))) g.push(["trana", "Träna"]);
    if (g.length < 3) g.push(["kvall", "Kvällsrutinen klar"]);
    if (g.length < 3) g.push(["rora", "Röra på mig 30 min"]);
    return g.slice(0, 4);
  }

  /* ---------- Hem ---------- */
  function viewHome(c) {
    const k = dkey(), d = new Date(), nowm = d.getHours() * 60 + d.getMinutes(), l = getLog(c) || {}, w = whoOn(k);
    const date = d.toLocaleDateString("sv-SE", { weekday: "long", day: "numeric", month: "short" }).replace(".", "");
    const unread = S.notiser.filter(n => !n.read && (!n.child || n.child === c)).length;
    let h = `<div class="k2">
      <div class="k2h"><span class="k2av">${ava(c)}</span><div class="k2ht"><h1>Hej ${esc(kname(c))}!</h1><p>Idag är det ${esc(date)} · ${esc(hosTxt(w.a))}</p></div>
        <button class="k2icon" data-a="k2notis" aria-label="Notiser">${li("bell")}${unread ? `<i class="k2dot"></i>` : ""}</button></div>
      <div class="k2seg"><button aria-pressed="true">Idag</button><button data-a="tab" data-v="vecka">Vecka</button><button data-a="tab" data-v="skola">Planera</button></div>`;
    if (A.helloFor) { const hh = A.helloFor(c); h += `<div class="k2hello">${hh.by ? `<b>💬 ${esc(hh.by)}:</b> ` : ""}${esc(hh.text)}</div>`; }
    // Dagens mål
    const gs = goalsToday(c, k), md = l.mal || [];
    h += `<div class="k2goal"><div class="k2gs">${li("sun", "sun")}</div><div class="k2gl"><b>Dagens mål</b>${gs.map(([id, t]) => `<button class="k2gc" data-a="k2mal" data-v="${esc(id)}" aria-pressed="${md.includes(id)}"><span>${md.includes(id) ? li("check") : ""}</span>${esc(t)}</button>`).join("")}</div></div>`;
    if (A.trnQuick) h += A.trnQuick(c);
    if (A.sleepCard && A.somnOn && A.somnOn(c)) h += A.sleepCard(c, true);
    // klart idag
    { const td = S.tasks.filter(x => x.child === c && !x.okLate && x.doneTs && dkey(new Date(x.doneTs)) === dkey(d) && (x.done || x.quizOk)); td.forEach(x => { h += `<div class="k2alert ok">✅<span><b>${esc(A.klarTxt ? A.klarTxt(x) : "Klar")}!</b> 🎉${x.quizOk ? ` Testet: ${x.quizOk.r} av ${x.quizOk.n} rätt` : ""}</span></div>`; }); }
    // larm: sena läxor och prov
    const lt = lateTasks(c);
    if (lt.length) h += `<button class="k2alert" data-a="tab" data-v="skola">${li("alarm")}<span>${lt.length > 1 ? lt.length + " läxor är sena" : "En läxa är sen"}: ${esc(lt.map(x => x.subject || x.title).join(", "))}</span>${li("chev", "ch")}</button>`;
    openTasks(c).filter(t => t.kind !== "prov" && t.due && daysUntil(t.due) >= 0 && daysUntil(t.due) <= 2).forEach(t => { const n = daysUntil(t.due); h += `<button class="k2alert rem" data-a="tab" data-v="skola">${li("alarm")}<span><b>Kom ihåg: ${esc(t.subject || t.title)}</b> ska vara klar ${n === 0 ? "idag" : n === 1 ? "imorgon" : "om 2 dagar"}. ${n === 0 ? "Gör den nu!" : "Gör den i tid 💪"}</span>${li("chev", "ch")}</button>`; });
    const prov = openTasks(c).filter(t => t.kind === "prov" && daysUntil(t.due) >= 0 && daysUntil(t.due) <= 7)[0];
    if (prov) { const n = daysUntil(prov.due); h += `<button class="k2alert pv" data-a="studyFor" data-id="${esc(prov.id)}">${li("book")}<span><b>${esc(prov.subject || prov.title)}prov</b> ${n === 0 ? "idag" : n === 1 ? "imorgon" : "om " + n + " dagar"}${prov.prep ? ` · plugga ${prov.prep} gånger innan` : ""}</span>${li("chev", "ch")}</button>`; }
    // skolhändelser: simning, skridskor …
    if (A.schoolEvs) { const tm = new Date(d); tm.setDate(tm.getDate() + 1); const tk = dkey(tm);
      A.schoolEvs(c, k).forEach(a => { const tk2 = "med_" + a.id + "_" + k, ok = (l.mal || []).includes(tk2), am = d.getHours() < 12; h += `<button class="k2alert pk ${am && !ok ? "am" : ""}" data-a="k2mal" data-v="${esc(tk2)}" aria-pressed="${ok}">${li("bag")}<span><b>${am && !ok ? "Glöm inte idag: " : "Idag: "}${esc(a.title)}</b>${ok ? " · med i väskan ✓" : a.pack ? " · ta med " + esc(a.pack.charAt(0).toLowerCase() + a.pack.slice(1)) : ""}</span>${ok ? li("check", "ch") : ""}</button>`; });
      A.schoolEvs(c, tk).forEach(a => { const pk = "pack_" + a.id + "_" + tk, ok = (l.mal || []).includes(pk); h += `<button class="k2alert pk" data-a="k2mal" data-v="${esc(pk)}" aria-pressed="${ok}">${li("bag")}<span><b>Imorgon: ${esc(a.title)}</b> · ${ok ? "packat ✓" : "packa " + esc((a.pack || "det du behöver").charAt(0).toLowerCase() + (a.pack || "det du behöver").slice(1)) + " ikväll"}</span>${ok ? li("check", "ch") : ""}</button>`; }); }
    // påminnelse kvällen innan skoldag
    { const tm = new Date(d); tm.setDate(tm.getDate() + 1); const tk = dkey(tm), twd = tm.getDay(), school = A.schoolOn ? A.schoolOn(c, tk) : (twd > 0 && twd < 6 && lessonsFor(c, tk).length);
      const lk = "klader_" + tk;
      if (d.getHours() >= 17 && school) h += `<button class="k2alert rem" data-a="k2mal" data-v="${lk}" aria-pressed="${(l.mal || []).includes(lk)}">${li("shirt")}<span>${(l.mal || []).includes(lk) ? "Kläder och väska är klara till imorgon" : "Lägg fram kläder och packa väskan till imorgon"}</span>${(l.mal || []).includes(lk) ? li("check", "ch") : ""}</button>`; }
    // tidslinje
    const g = nowGuide(c), rows = [];
    if (g) { const dn = ((l.guides || {})[g.id] || []).length; rows.push({ t: toHM(nowm), title: g.title, sub: `${dn} av ${g.steps.length} klara`, li: "check", rut: g.id, cur: true }); }
    dayItems(c, k).forEach(x => rows.push(x));
    rows.sort((a, b) => (toMin(a.t) - toMin(b.t)) || (a.cur ? -1 : b.cur ? 1 : 0));
    const lx = openTasks(c).filter(t => daysUntil(t.due) >= 0 && daysUntil(t.due) <= 1);
    if (lx.length) rows.push({ t: "", title: "Läxor", sub: lx.map(t => (t.subject ? t.subject + ": " : "") + t.title).join(", "), li: "book", go: "skola" });
    h += `<div class="k2list">${rows.map(x => {
      const past = x.t && !x.cur && (x.e ? toMin(x.e) : toMin(x.t) + 1) <= nowm && !x.go;
      const act = x.rut ? `data-a="k2rut" data-v="${esc(x.rut)}"` : x.go ? `data-a="tab" data-v="${x.go}"` : "";
      const tag = act ? "button" : "div";
      return `<div class="k2row ${past ? "past" : ""}"><span class="k2t">${x.t ? esc(tdot(x.t)) : ""}</span><${tag} class="k2card ${x.cur ? "cur" : ""}" ${act}>${x.cur ? `<span class="k2ok">${li("check")}</span>` : `<span class="k2ich uni">${li(x.li)}</span>`}<span class="k2tx"><b>${esc(x.title)}</b>${x.cur ? `<small>${esc(x.sub)}</small>` : (x.e || x.sub) ? `<small>${esc([x.e ? tt(x) : "", x.sub].filter(Boolean).join(" · "))}</small>` : ""}</span>${act ? li("chev", "ch") : ""}</${tag}></div>`;
    }).join("")}</div>`;
    // imorgon + veckan
    { const sum = kk => { const it = dayItems(c, kk).filter(x => !/^(Middag|Kvällsrutin|Morgonrutin|Morgonen)(:|$)/.test(x.title)); return it.length ? it.map(x => `${x.t ? tdot(x.t) + " " : ""}${x.title}`).slice(0, 3).join(" · ") : "Ledigt"; };
      const tm = new Date(d); tm.setDate(tm.getDate() + 1); const tk = dkey(tm), tw = whoOn(tk), tl = openTasks(c).filter(x => x.due === tk);
      h += `<div class="k2tmw"><div class="k2tmh"><b>Imorgon</b><span>${esc(hosTxt(tw.a))}</span></div>${dayItems(c, tk).map(x => `<div class="k2tmr"><span class="k2t">${x.t ? esc(tdot(x.t)) : ""}</span><span class="k2ich uni sm">${li(x.li)}</span><span>${esc(x.title)}</span></div>`).join("") || `<p class="k2tmf">Ledig dag 🌤️</p>`}${tl.map(x => `<div class="k2tmr"><span class="k2t"></span><span class="k2ich uni sm">${li("book")}</span><span><b>${x.kind === "prov" ? "Prov" : "Läxa"}:</b> ${esc(x.subject || x.title)}</span></div>`).join("")}</div>`;
      const days = []; for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(x.getDate() + i); days.push(x); }
      h += `<div class="k2wk"><div class="k2tmh"><b>Min vecka</b><button class="k2lnk" data-a="tab" data-v="vecka">Visa mer</button></div>${days.map((x, i) => { const kk = dkey(x), ww = whoOn(kk), tk2 = openTasks(c).filter(y => y.due === kk);
        return `<div class="k2wkr ${i === 0 ? "td" : ""}"><span class="k2wkd"><b>${i === 0 ? "Idag" : i === 1 ? "Imorgon" : esc(x.toLocaleDateString("sv-SE", { weekday: "short" }).replace(".", ""))}</b><small>${x.getDate()}/${x.getMonth() + 1}</small></span><span class="k2wks">${esc(sum(kk))}${tk2.length ? ` <i class="k2wkt">${tk2.some(y => y.kind === "prov") ? "Prov" : "Läxa"}</i>` : ""}</span><span class="k2wkh">${esc(hosTxt(ww.a).replace(/^Hos /, ""))}</span></div>`; }).join("")}</div>`; }
    // pepp
    const items = routsFor(c).filter(r => !r.parent), dc = items.filter(r => status(r, l, c)).length;
    const gd = gs.filter(([id]) => md.includes(id)).length;
    if (!document.documentElement.classList.contains("nobav")) h += `<div class="k2pep"><img src="${bavSrc(c)}" alt=""><div><b>${gd >= gs.length ? "Du är grym!" : gd ? "Snyggt, fortsätt så!" : "Ett steg i taget!"}</b><small>${gd} av ${gs.length} mål klara idag</small><i class="k2bar"><i style="width:${Math.round(100 * gd / Math.max(1, gs.length))}%"></i></i></div></div>`;
    else h += `<div class="k2pep plain">${li("star")}<div><b>${gd} av ${gs.length} mål klara idag</b><i class="k2bar"><i style="width:${Math.round(100 * gd / Math.max(1, gs.length))}%"></i></i></div></div>`;
    h += `<div class="k2quick"><button data-a="sub" data-v="checkin">${li("sparkle")}Checka in<small>${dc} av ${items.length}</small></button><button data-a="sub" data-v="spel">${li("game")}Speltid</button><button data-a="tab" data-v="plugga">${li("book")}Plugga</button></div>`;
    return h + `</div>`;
  }

  /* ---------- Rutin ---------- */
  const EST = { alarm: 2, hands: 3, tshirt: 5, bowl: 15, medicin: 1, tooth: 3, skolatab: 5, snacks: 2, shoe: 3, bottle: 1, shower: 10, plate: 15, speltid: 2, toilet: 2, pyjamas: 3, book: 5, lamp: 1, relax: 10, ball: 20 };
  const est = s => Number(s[2]) || EST[s[0]] || 3;
  function viewRutin(c, gid) {
    const g = guides().find(x => x.id === gid); if (!g) { ui.k2rut = null; return viewHome(c); }
    const l = getLog(c) || {}, done = (l.guides || {})[g.id] || [], n = g.steps.length, dn = done.length;
    const night = g.id === "kvall";
    const d = new Date(), nowm = d.getHours() * 60 + d.getMinutes();
    const nx = actsOn(dkey(), c).filter(a => a.time && toMin(a.time) > nowm && ["skola", "traning", "aktivitet", "hamtning"].includes(atype(a)))[0];
    const les = lessonsFor(c, dkey()), st = les.length && toMin(les[0].t) > nowm ? { m: toMin(les[0].t), t: "gå till skolan" } : null;
    const tgt = st || (nx ? { m: toMin(nx.time), t: nx.title.toLowerCase() } : null);
    let foot = "";
    if (dn >= n) foot = `<div class="k2foot ok">${li("star")}<div><b>Bra jobbat!</b><small>Alla steg är klara</small></div></div>`;
    else if (tgt && tgt.m - nowm <= 120) foot = `<div class="k2foot">${li(st ? "bus" : "clock")}<div><b>${tgt.m - nowm} minuter kvar</b><small>Dags att ${esc(tgt.t)}!</small></div></div>`;
    else if (dn) foot = `<div class="k2foot ok">${li("star")}<div><b>Bra jobbat!</b><small>Ta nästa steg →</small></div></div>`;
    return `<div class="k2 k2rut ${night ? "night" : ""}"><button class="k2back" data-a="k2rut" data-v="" aria-label="Tillbaka">${li("back")}</button>
      <div class="k2rh"><div><h1>${esc(g.title)}</h1><p>${dn} av ${n} klara${dn < n ? ` · ca ${g.steps.filter((_, j) => !done.includes(j)).reduce((t, x) => t + est(x), 0)} min kvar` : ""}</p><i class="k2bar"><i style="width:${Math.round(100 * dn / n)}%"></i></i></div>${document.documentElement.classList.contains("nobav") ? "" : `<img src="${bavSrc(c)}" alt="">`}</div>
      <div class="k2steps">${(() => { const open = g.steps.map((_, j) => j).filter(j => !done.includes(j)), big = open.slice(0, 3); return g.steps.map((s, j) => { const ok = done.includes(j), sz = ok ? "sm" : j === big[0] ? "big now" : big.includes(j) ? "big" : "sm"; return `<button class="k2step ${ok ? "ok" : ""} ${sz}" data-a="k2tog" data-g="${esc(g.id)}" data-v="${j}" aria-pressed="${ok}"><span class="k2c">${ok ? li("check") : ""}</span><span class="k2ich t${j % 6}">${li(lic(s[0], s[1]))}</span><span class="k2st">${esc(s[1])}</span><small class="k2min">${ok ? "Klar!" : sz === "big now" ? "👆 Tryck när klar" : "ca " + est(s) + " min"}</small></button>` + (big.includes(j) && j !== big[big.length - 1] ? `<div class="k2arrow" aria-hidden="true">↓</div>` : ""); }).join(""); })()}</div>
      ${foot}</div>`;
  }

  /* ---------- Min vecka ---------- */
  function viewWeek(c) {
    const wk = weekDays(ui.weekOff || 0), t = dkey();
    const sel = ui.k2day && wk.some(d => d.k === ui.k2day) ? ui.k2day : (wk.some(d => d.k === t) ? t : wk[0].k);
    const DN = ["Mån", "Tis", "Ons", "Tor", "Fre", "Lör", "Sön"];
    const w = whoOn(sel), sd = parseK(sel).toLocaleDateString("sv-SE", { weekday: "long", day: "numeric", month: "short" }).replace(".", "");
    const items = dayItems(c, sel);
    const tasks = S.tasks.filter(x => x.child === c && x.due === sel);
    let h = `<div class="k2"><div class="k2top"><h1>Min vecka</h1><button class="k2icon" data-a="k2add" aria-label="Lägg till">${li("plus")}</button></div>
      <div class="k2wknav"><button data-a="wk" data-v="-1" aria-label="Förra veckan">${li("back")}</button><b>Vecka ${isoWeek(wk[0].k)}</b><button data-a="wk" data-v="1" aria-label="Nästa vecka">${li("chev")}</button></div>
      <div class="k2days">${wk.map((d, i) => { const a = whoOn(d.k).a; return `<button data-a="k2day" data-v="${d.k}" aria-pressed="${d.k === sel}" class="${d.k === t ? "today" : ""}"><small>${DN[i]}</small><b>${parseK(d.k).getDate()}</b><i class="hd ${a === (S.settings.adults || [])[0]?.id ? "p0" : a ? "p1" : ""}"></i></button>`; }).join("")}</div>
      <p class="k2sd">${esc(cap(sd))} · ${esc(hosTxt(w.a))}</p>
      <div class="k2wl">${tasks.map(x => `<button class="k2wr rose" data-a="tab" data-v="skola">${li("book")}<span><b>${x.kind === "prov" ? "Prov" : "Läxa"}: ${esc(x.subject || x.title)}</b><small>${esc(x.subject ? x.title : "")}${x.done ? " · klar" : ""}</small></span></button>`).join("")}
      ${items.map(x => `<div class="k2wr ${TONE[x.li] || "gray"}">${li(x.li)}<span><b>${esc(x.title)}</b><small>${esc([tt(x), x.sub].filter(Boolean).join(" · "))}</small></span></div>`).join("") || `<p class="k2none">Inget inlagt den här dagen</p>`}</div>
      <button class="k2addrow" data-a="k2add">Lägg till aktivitet ${li("plus")}</button></div>`;
    return h;
  }

  /* ---------- Mål ---------- */
  const goalsOf = c => { const g = (S.settings.kidGoals || {})[c]; return Array.isArray(g) ? g : []; };
  const GEX = [["Träning", 3], ["Bara socker på lördagar!", 7], ["Vara aktiv ute", 3], ["Läsa 20 minuter", 5], ["Skärmfri kväll", 2], ["Plugga till provet", 3], ["Dammsuga", 1], ["Städa toaletten", 1], ["Gå ut med soporna", 2], ["Panta", 1]];
  const parOf = () => (S.settings.adults || []);
  const toTxt = to => { const a = parOf().find(x => x.id === to); return a ? (a.label || a.name || "").toLowerCase() : "mamma och pappa"; };
  function weekCount(c, gid) { return weekDays(0).filter(d => { const l = getLog(c, d.k); return l && (l.gd || {})[gid]; }).length; }
  function viewGoals(c) {
    const G = goalsOf(c), tot = G.reduce((s, g) => s + g.per, 0), got = G.reduce((s, g) => s + Math.min(g.per, weekCount(c, g.id)), 0);
    const pct = Math.round(100 * got / Math.max(1, tot)), today = (getLog(c) || {}).gd || {};
    const R = 42, C = 2 * Math.PI * R;
    return `<div class="k2"><div class="k2top"><h1>${li("trophy", "tr")} Mina mål</h1></div>
      <div class="k2ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" class="bg"/><circle cx="50" cy="50" r="${R}" class="fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle">${pct}%</text></svg>
        <div><small>Veckans mål</small><b>${got} av ${tot}</b><p>Tryck på ett mål när du har gjort det idag.</p></div></div>
      <div class="k2gl2">${G.length ? G.map(g => { const n = weekCount(c, g.id), on = !!today[g.id]; const rw = g.reward ? `<div class="k2rew ${g.st || ""}">🎁 ${esc(g.reward)} · ${g.st === "ok" ? (n >= g.per ? "<b>Du klarade det! Dags för belöningen 🎉</b>" : "Godkänd ✓" + (g.note ? " · " + esc(g.note) : "")) : g.st === "nej" ? "Inte den här gången" + (g.note ? ": " + esc(g.note) : "") : "Väntar på " + esc(toTxt(g.to))}</div>` : ui.k2rewFor === g.id ? `<div class="k2rewto"><span>Vem frågar du?</span>${[...parOf().map(a => [a.id, a.label || a.name]), ["alla", "Båda"]].map(([id, t]) => `<button data-a="k2rewTo" data-v="${esc(id)}" aria-pressed="${(ui.k2rewTo || "alla") === id}">${esc(t)}</button>`).join("")}</div><div class="k2rewf"><input id="k2rew-${esc(g.id)}" placeholder="T.ex. massage, fotbollsmatch, 50 kr" maxlength="60"><button class="k2main" data-a="k2rewSend" data-v="${esc(g.id)}">Skicka</button></div>` : `<button class="k2rewb" data-a="k2rewOpen" data-v="${esc(g.id)}">🎁 Önska en belöning för målet</button>`;
        return `<div class="k2gwrap"><div class="k2grw"><button class="k2gr ${on ? "ok" : ""}" data-a="k2gd" data-v="${esc(g.id)}" aria-pressed="${on}"><span class="k2c">${on ? li("check") : ""}</span><span class="k2st">${esc(g.text)} <small>${g.per === 7 ? "varje dag" : g.per + " ggr/vecka"}</small></span><small>${Math.min(n, g.per)}/${g.per}</small></button><button class="k2gx" data-a="k2gdel" data-v="${esc(g.id)}" aria-label="Ta bort ${esc(g.text)}">×</button></div>${rw}</div>`; }).join("") : `<p class="k2none">Välj dina egna mål! Tryck på ett exempel nedan eller skriv ett eget.</p>`}</div>
      <h2 class="k2h2">Tryck för att lägga till</h2><div class="k2gex">${GEX.filter(([t]) => !G.some(g => g.text === t)).map(([t, n]) => `<button data-a="k2gex" data-v="${esc(t)}" data-n="${n}">＋ ${esc(t)}</button>`).join("")}</div>
      <h2 class="k2h2">Eget mål</h2><div class="k2new"><input id="k2gtxt" placeholder="T.ex. Läsa 20 min" maxlength="40"><label class="k2per"><select id="k2gper" aria-label="Gånger per vecka">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}" ${n === 3 ? "selected" : ""}>${n === 7 ? "Varje dag" : n + " ggr/v"}</option>`).join("")}</select></label></div>
      <button class="k2main" data-a="k2gadd">Lägg till mål ${li("plus")}</button>
      <h2 class="k2h2">${li("star")} Belöningar</h2>${gamCard(c)}</div>`;
  }

  /* ---------- Mer ---------- */
  function viewMore(c) {
    const tm = (window.RUTIN_THEME && RUTIN_THEME.get()) || "auto";
    const L = [["k2sch", "", "school", "Mitt skolschema"], ["tab", "skola", "book", "Läxor, prov och coachen"], ["tab", "onska", "star", "Min önskelista"], ["tab", "schema", "home", "Mina hem"],
      ["tab", "guider", "check", "Rutiner"], ["sub", "spel", "game", "Speltid"], ["sub", "checkin", "star", "Checka in"]];
    return `<div class="k2"><div class="k2top"><h1>Mer</h1></div><div class="k2more">${L.map(([a, v, i, t]) => `<button data-a="${a}" data-v="${v}">${li(i)}<span>${t}</span>${li("chev", "ch")}</button>`).join("")}</div>
      <div class="k2more"><button data-a="k2bav">${document.documentElement.classList.contains("nobav") ? li("star") : `<img class="k2bavi" src="${bavSrc(c)}" alt="">`}<span>Min bäver</span>${li("chev", "ch")}</button></div>
      <h2 class="k2h2">Utseende</h2><div class="k2seg">${[["light", "Ljust"], ["dark", "Mörkt"], ["auto", "Telefonen"]].map(([v, t]) => `<button data-a="theme" data-v="${v}" aria-pressed="${tm === v}">${t}</button>`).join("")}</div>
      <div class="k2more"><button data-a="logout">${li("people")}<span>Byt användare</span>${li("chev", "ch")}</button></div></div>`;
  }

  /* ---------- Lägg till (plusknappen) ---------- */
  function sheet() {
    if (!ui.k2sheet) return "";
    return `<div class="k2sheet" data-a="k2close"><div class="k2sh" role="dialog" aria-label="Lägg till"><b>Lägg till</b>
      <button data-a="tab" data-v="skola">${li("book")}Läxa eller prov</button><button data-a="tab" data-v="mat">${li("food")}Önska mat</button>
      <button data-a="sub" data-v="checkin">${li("sparkle")}Checka in</button><button data-a="tab" data-v="mal">${li("trophy")}Nytt mål</button>
      <button class="k2x" data-a="k2close">Stäng</button></div></div>`;
  }

  /* ---------- Läxor & prov ---------- */
  const GOALS = [["godkant", "Godkänt", 1, "Jag vill bara klara det"], ["mellan", "Mellan", 2, "Jag vill förstå det mesta"], ["mktbra", "Mycket bra", 3, "Jag vill bli riktigt grym"]];
  const stars = n => `<span class="k2stars">${[1, 2, 3].map(i => `<i class="${i <= n ? "on" : ""}">★</i>`).join("")}</span>`;
  const gN = t => (GOALS.find(g => g[0] === t.goal) || [0, 0, 0])[2];
  const whenTxt = t => { const n = daysUntil(t.due); return n < 0 ? "Sen" : n === 0 ? "Idag" : n === 1 ? "Imorgon" : parseK(t.due).toLocaleDateString("sv-SE", { weekday: "short", day: "numeric", month: "short" }).replace(".", ""); };
  function viewLaxor(c) {
    if (ui.k2lx === "ny") return viewLxAdd(c);
    if (ui.k2lxDone) return viewLxDone(c);
    if (ui.k2lx) return viewLxTask(c, ui.k2lx);
    const all = S.tasks.filter(t => t.child === c), mode = ui.k2lxMode || "akt";
    const list = mode === "sch" ? [] : mode === "akt" ? all.filter(t => !t.done && daysUntil(t.due) <= 7).concat(all.filter(t => t.done && daysUntil(t.due) >= 0 && daysUntil(t.due) <= 1)) : all.filter(t => !t.done && daysUntil(t.due) > 7);
    list.sort((a, b) => String(a.due).localeCompare(String(b.due)));
    return `<div class="k2"><div class="k2top"><h1>Läxor & prov</h1></div>
      <div class="k2seg"><button data-a="k2lxMode" data-v="akt" aria-pressed="${mode === "akt"}">Aktuellt</button><button data-a="k2lxMode" data-v="kom" aria-pressed="${mode === "kom"}">Kommande</button><button data-a="k2lxMode" data-v="sch" aria-pressed="${mode === "sch"}">Schema</button></div>
      ${mode === "sch" ? A.kidLessons(c) : `<button class="k2coach" data-a="tab" data-v="plugga">${li("sparkle")}<span><b>Plugga med coachen</b><small>Öva inför prov och läxor, steg för steg</small></span>${li("chev", "ch")}</button>`}
      <div class="k2wl">${list.map(t => `<button class="k2lxr ${t.done ? "done" : ""}" data-a="k2lx" data-v="${esc(t.id)}"><span class="k2ich ${t.kind === "prov" ? "t4" : "t1"}">${li(t.kind === "prov" ? "trophy" : "book")}</span><span class="k2tx"><b>${esc((t.subject ? t.subject + " – " : "") + t.title)}</b><small>${t.kind === "prov" ? "Prov · " : ""}${esc(whenTxt(t))}${t.min ? " · " + t.min + " min" : ""}</small>${t.done ? `<span class="k2klar">${li("check")} Klar</span>` : t.goal ? stars(gN(t)) : ""}</span>${li("chev", "ch")}</button>`).join("") || `<p class="k2none">${mode === "akt" ? "Inga läxor den här veckan" : "Inget inlagt längre fram"}</p>`}</div>
      <button class="k2main" data-a="k2lx" data-v="ny">Lägg till läxa ${li("plus")}</button></div>`;
  }
  function viewLxAdd(c) {
    const d = ui.k2draft = ui.k2draft || { kind: "läxa", goal: "mellan", due: (() => { const x = new Date(); x.setDate(x.getDate() + 1); return dkey(x); })() };
    return `<div class="k2"><div class="k2top"><button class="k2back" data-a="k2lx" data-v="" aria-label="Tillbaka">${li("back")}</button><h1 style="flex:1;font-size:22px">Lägg till ${d.kind === "prov" ? "prov" : "läxa"}</h1></div>
      <div class="k2seg"><button data-a="k2dk" data-v="läxa" aria-pressed="${d.kind === "läxa"}">Läxa</button><button data-a="k2dk" data-v="prov" aria-pressed="${d.kind === "prov"}">Prov</button></div>
      <label class="k2photo">${d.photo ? `<img src="${d.photo}" alt="Fotot på läxan">` : `<span class="k2cam">${li("sparkle")}<b>Fota läxan</b><small>Eller välj en bild</small></span>`}<input type="file" accept="image/*" capture="environment" id="k2photo" hidden></label>
      <div class="k2form"><label>Ämne<input id="k2sub" list="k2subs" value="${esc(d.sub || "")}" placeholder="T.ex. Matte"></label><datalist id="k2subs">${["Svenska", "Matte", "Engelska", "SO", "NO", "Biologi", "Historia", "Geografi", "Fysik", "Kemi"].map(x => `<option value="${x}"></option>`).join("")}</datalist>
      <label>Vad ska göras?<input id="k2ti" value="${esc(d.ti || "")}" placeholder="${d.kind === "prov" ? "T.ex. Kapitel 4" : "T.ex. Kapitel 4, uppgift 1–10"}"></label></div>
      <b class="k2lab">Sätt mål</b><div class="k2goals">${GOALS.map(g => `<button data-a="k2dg" data-v="${g[0]}" aria-pressed="${d.goal === g[0]}">${stars(g[2])}<span>${g[1]}</span></button>`).join("")}</div>
      <label class="k2form1">${d.kind === "prov" ? "Provdag" : "Klar senast"}<input type="date" id="k2due" value="${esc(d.due)}"></label>
      <button class="k2main" data-a="k2save">Spara ${d.kind === "prov" ? "provet" : "läxan"} ${li("check")}</button></div>`;
  }
  function viewLxTask(c, id) {
    const t = S.tasks.find(x => x.id === id); if (!t) { ui.k2lx = null; return viewLaxor(c); }
    return `<div class="k2"><div class="k2top"><button class="k2back" data-a="k2lx" data-v="" aria-label="Tillbaka">${li("back")}</button><h1 style="flex:1;font-size:22px">${esc((t.subject ? t.subject + " – " : "") + t.title)}</h1></div>
      <p class="k2sd">${t.kind === "prov" ? "Prov" : "Läxa"} · ${esc(whenTxt(t))}</p>
      ${(A.matView && A.matView(t)) || (t.photo ? `<img class="k2tph" src="${t.photo}" alt="Fotot på läxan">` : "")}
      <b class="k2lab">${li("trophy")} Vad är ditt mål?</b>
      <div class="k2gl3">${GOALS.map(g => `<button data-a="k2tg" data-v="${g[0]}" data-id="${esc(t.id)}" aria-pressed="${t.goal === g[0]}">${stars(g[2])}<span><b>${g[1]}</b><small>${g[3]}</small></span><span class="k2c">${t.goal === g[0] ? li("check") : ""}</span></button>`).join("")}</div>
      <b class="k2lab">Hur vill du träna?</b>
      <div class="k2more"><button data-a="studyFor" data-id="${esc(t.id)}">${li("game")}<span>Öva som test</span>${li("chev", "ch")}</button><button data-a="studyFor" data-id="${esc(t.id)}">${li("menu")}<span>Steg för steg</span>${li("chev", "ch")}</button></div>
      ${t.done ? `<div class="k2foot ok">${li("check")}<div><b>Klar!</b><small>Bra jobbat</small></div></div>` : `<button class="k2main" data-a="k2klar" data-id="${esc(t.id)}">Jag är klar ${li("check")}</button>`}</div>`;
  }
  function viewLxDone(c) {
    const t = S.tasks.find(x => x.id === ui.k2lxDone) || {};
    const g = GOALS.find(x => x[0] === t.goal);
    return `<div class="k2 k2done"><div class="k2conf">${document.documentElement.classList.contains("nobav") ? "" : `<img src="${bavSrc(c)}" alt="">`}<span class="k2big">${li("check")}</span></div>
      <h1>Du är klar!</h1><p>Du har gjort klart ${esc((t.subject ? t.subject + " – " : "") + (t.title || "läxan"))}.</p>
      <div class="k2res">${g ? `<div>${stars(g[2])}<span>Mål: ${g[1]}</span></div>` : ""}<div>${li("bell")}<span>Mamma och pappa har fått en notis</span></div></div>
      <button class="k2main" data-a="k2lxOk">Klart!</button></div>`;
  }
  document.addEventListener("change", e => {
    if (e.target.id !== "k2photo" || !e.target.files || !e.target.files[0]) return;
    const f = e.target.files[0], img = new Image(), u = URL.createObjectURL(f);
    img.onload = () => { const m = Math.min(1, 900 / Math.max(img.width, img.height)), cv = document.createElement("canvas"); cv.width = Math.round(img.width * m); cv.height = Math.round(img.height * m); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      keepDraft(); ui.k2draft.photo = cv.toDataURL("image/jpeg", .7); render(); };
    img.src = u;
  });
  function keepDraft() { const d = ui.k2draft || {}; const g = id => { const el = document.getElementById(id); return el ? el.value : null; };
    if (g("k2sub") != null) d.sub = g("k2sub"); if (g("k2ti") != null) d.ti = g("k2ti"); if (g("k2due") != null) d.due = g("k2due"); ui.k2draft = d; }

  /* ---------- klick ---------- */
  function onAct(a, v, b, c) {
    switch (a) {
      case "k2lxMode": ui.k2lxMode = v; render(); return true;
      case "k2sch": ui.k2lxMode = "sch"; ui.k2lx = null; ui.tab = "skola"; render(); window.scrollTo({ top: 0 }); return true;
      case "k2bav": ui.k2bav = null; ui.k2bavOpen = 1; render(); window.scrollTo({ top: 0 }); return true;
      case "k2bavc": { const [pt, id] = v.split(":"); ui.k2bav = { ...(ui.k2bav || {}), [pt]: id }; render(); return true; }
      case "k2bavsave": { const all = { ...((S.settings && S.settings.bavStyle) || {}) };
        if (v === "back") { ui.k2bav = null; ui.k2bavOpen = 0; render(); return true; }
        const d = ui.k2bav || {}; all[c] = v === "skip" ? { ...(all[c] || {}), set: 1 } : { cap: d.cap || "", hood: d.hood || "", set: 1 };
        ui.k2bavSet = { ...(ui.k2bavSet || {}), [c]: all[c] }; safe(Store.settings({ bavStyle: all }));
        ui.k2bav = null; ui.k2bavOpen = 0; if (v !== "skip") toast("Snygg bäver!"); render(); window.scrollTo({ top: 0 }); return true; }
      case "k2lx": ui.k2lx = v || null; ui.k2lxDone = null; if (v !== "ny") ui.k2draft = null; render(); window.scrollTo({ top: 0 }); return true;
      case "k2dk": keepDraft(); ui.k2draft.kind = v; render(); return true;
      case "k2dg": keepDraft(); ui.k2draft.goal = v; render(); return true;
      case "k2save": { keepDraft(); const d = ui.k2draft; if (!(d.ti || "").trim() && !(d.sub || "").trim()) { const el = document.getElementById("k2ti"); if (el) el.focus(); return true; }
        safe(Store.add("tasks", { child: c, kind: d.kind, title: (d.ti || "").trim().slice(0, 120) || d.kind, subject: (d.sub || "").trim().slice(0, 40), due: d.due, done: false, goal: d.goal, ...(d.photo ? { photo: d.photo } : {}), ...(d.kind === "prov" ? { prep: 2 } : {}), by: c }));
        notify(c, "lx", `${kname(c)} lade in ${d.kind === "prov" ? "ett prov" : "en läxa"}: ${(d.sub ? d.sub + " – " : "") + (d.ti || "")}.`);
        ui.k2draft = null; ui.k2lx = null; render(); window.scrollTo({ top: 0 }); toast(d.kind === "prov" ? "Provet är inlagt" : "Läxan är inlagd"); return true; }
      case "k2tg": safe(Store.update("tasks", b.dataset.id, { goal: v })); return true;
      case "k2klar": { const t = S.tasks.find(x => x.id === b.dataset.id); if (!t) return true; safe(Store.update("tasks", t.id, { done: true, doneTs: Date.now() }));
        const g = GOALS.find(x => x[0] === t.goal); notify(c, "klar", `${kname(c)}: ${A.klarTxt ? A.klarTxt(t) : "klar med " + (t.subject || t.title)}! ✓${g ? " (mål: " + g[1] + ")" : ""}`);
        ui.k2lxDone = t.id; plusOne(3); render(); window.scrollTo({ top: 0 }); return true; }
      case "k2lxOk": ui.k2lxDone = null; ui.k2lx = null; render(); return true;
      case "k2rut": ui.k2rut = v || null; render(); window.scrollTo({ top: 0 }); return true;
      case "k2day": ui.k2day = v; render(); return true;
      case "k2add": ui.k2sheet = true; render(); return true;
      case "k2close": ui.k2sheet = false; render(); return true;
      case "k2notis": ui.tab = "schema"; render(); return true;
      case "k2mal": { const l = getLog(c) || {}, m = [...(l.mal || [])], on = m.includes(v); setLog(c, { mal: on ? m.filter(x => x !== v) : [...m, v] }); if (!on) { toast(cheer()); plusOne(1); } return true; }
      case "k2tog": { const g = guides().find(x => x.id === b.dataset.g), i = Number(v), l = getLog(c) || {}, pr = { ...(l.guides || {}) }; let d = [...(pr[g.id] || [])];
        const on = d.includes(i); d = on ? d.filter(x => x !== i) : [...d, i]; pr[g.id] = d; setLog(c, { guides: pr });
        if (!on) { if (d.length >= g.steps.length) { celebrate(`${g.title} klar!`, cheer() + " Du fixade alla steg!", 3); notify(c, "guide", `${kname(c)} klarade "${g.title}"!`); } else { pop(cheer()); plusOne(1); } }
        return true; }
      case "k2gd": { const l = getLog(c) || {}, gd = { ...(l.gd || {}) }; gd[v] = !gd[v]; if (!gd[v]) delete gd[v]; setLog(c, { gd }); if (gd[v]) { toast(cheer()); plusOne(1); } return true; }
      case "k2gex": { const all = { ...(S.settings.kidGoals || {}) }; all[c] = [...goalsOf(c), { id: "g" + Date.now().toString(36), text: v.slice(0, 40), per: Number(b.dataset.n) || 3 }]; S.settings = { ...S.settings, kidGoals: all }; safe(Store.settings({ kidGoals: all })); toast("Yeyy! " + v + " är ditt mål 🎉"); render(); return true; }
      case "k2rewTo": { const el = document.querySelector("[id^=k2rew-]"), keep = el ? el.value : ""; ui.k2rewTo = v; render(); const e2 = document.querySelector("[id^=k2rew-]"); if (e2) { e2.value = keep; } return true; }
      case "k2rewOpen": ui.k2rewTo = "alla"; ui.k2rewFor = v; render(); { const el = document.getElementById("k2rew-" + v); el && el.focus(); } return true;
      case "k2rewSend": { const el = document.getElementById("k2rew-" + v), t = el ? el.value.trim().slice(0, 60) : ""; if (!t) { el && el.focus(); return true; } const all = { ...(S.settings.kidGoals || {}) }; all[c] = goalsOf(c).map(g => g.id === v ? { ...g, reward: t, to: ui.k2rewTo || "alla", st: "forslag", note: "" } : g); S.settings = { ...S.settings, kidGoals: all }; safe(Store.settings({ kidGoals: all })); const g = all[c].find(x => x.id === v); notify(c, "goal", `${kname(c)} önskar "${t}" som belöning för målet "${g ? g.text : ""}". Godkänn på Start.`); ui.k2rewFor = null; toast("Skickat till " + toTxt(ui.k2rewTo || "alla") + " 💛"); render(); return true; }
      case "k2gdel": { const all = { ...(S.settings.kidGoals || {}) }; all[c] = goalsOf(c).filter(g => g.id !== v); S.settings = { ...S.settings, kidGoals: all }; safe(Store.settings({ kidGoals: all })); render(); return true; }
      case "k2gadd": { const el = document.getElementById("k2gtxt"), t = el ? el.value.trim() : ""; if (!t) { if (el) el.focus(); return true; }
        const per = Number(document.getElementById("k2gper").value) || 3, all = { ...(S.settings.kidGoals || {}) }; all[c] = [...goalsOf(c), { id: "g" + Date.now().toString(36), text: t.slice(0, 40), per }];
        safe(Store.settings({ kidGoals: all })); toast("Målet är tillagt"); return true; }
    }
    return false;
  }

  return { viewHome, viewRutin, viewWeek, viewGoals, viewMore, viewLaxor, viewBav, needBav: c => ui.k2bavOpen || (!document.documentElement.classList.contains("nobav") && !bavOf(c).set), sheet, onAct, li };
};
