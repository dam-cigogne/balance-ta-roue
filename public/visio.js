/* Vidéo en direct entre les maisons (parties « certains à distance » seulement).
   Image et voix passent directement d'un téléphone à l'autre ; le serveur du jeu ne sert qu'à les mettre en relation. */
(() => {
  const MAX = 4, esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let env = null, S = null, on = false, sid = "", flux = null, ice = null, face = "user", mic = true, cam = true, grand = false, box = null, wl = null;
  const lis = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, garde = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let vmus = lis("btr-vmus", 0.55), voix = lis("btr-vvoix", {}), ac = null;
  const surEcran = () => env.moi() === "*" && !!S?.tvLive && !S.psnd && !S.spkLive, voixEcran = () => env.moi() === "*" && !!S?.vtvs && !!S?.vscr; // le son du jeu / les voix sortent de l'écran
  const ctx = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume().catch(() => {}); } catch {} return ac; };
  const P = new Map(); // id -> { pc, s, n, flux, file, t }
  const nom = (n) => String(n || "").split(" ")[0];
  const dire = (to, s, d) => env.send({ t: "rtc", to, s, m: sid, d });
  const session = (t) => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch {} };
  const sonJeu = (v) => { for (const f of document.querySelectorAll("#sndfr,#distfr")) try { f.contentWindow.__visio?.(v); f.contentWindow.__visMus?.(vmus); } catch {} }; // le son du jeu accepte de partager le téléphone avec le micro
  const capte = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: { facingMode: face, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 20, max: 24 } } });
  const info = (t, bouton) => { let e = document.getElementById("visinfo"); if (!t) return e?.remove(); if (!e) document.body.append((e = Object.assign(document.createElement("div"), { id: "visinfo" }))); e.innerHTML = `<div class="card"><p>${esc(t)}</p><button class="alt">${bouton || "Fermer"}</button></div>`; e.querySelector("button").onclick = () => e.remove(); };

  /* volume de chaque voix : le lecteur normal, ou un amplificateur si l'iPhone refuse le réglage ou au-dessus de 100 % */
  function regle(id) {
    const p = P.get(id), v = box?.querySelector(`[data-v="${id}"] video`); if (!p || !v || id === "tv") return;
    const n = env.ecran ? (S?.vtvs && id !== "*" ? S.vvol?.[id] ?? 1 : 0) : voixEcran() ? 0 : voix[nom(p.n)] ?? 1;
    if (!p.g && n > 0 && n !== 1) { let ok = false; if (n < 1) { v.volume = n; ok = Math.abs(v.volume - n) < 0.02; } if (!ok) { const a = ctx(), t = p.flux.getAudioTracks()[0]; if (a?.state === "running" && t) try { p.src = a.createMediaStreamSource(new MediaStream([t])); p.g = a.createGain(); p.src.connect(p.g).connect(a.destination); p.piste = t; } catch { p.g = null; } } }
    if (p.g && p.piste !== p.flux.getAudioTracks()[0]) { try { p.src.disconnect(); p.piste = p.flux.getAudioTracks()[0]; p.src = ac.createMediaStreamSource(new MediaStream([p.piste])); p.src.connect(p.g); } catch {} }
    if (p.g && ac.state === "running") { v.muted = true; p.g.gain.value = n; } else { v.muted = n === 0; try { v.volume = Math.min(1, n || 1); } catch {} if (v.paused) v.play().catch(() => { if (env.ecran) { v.muted = true; v.play().catch(() => {}); } }); }
  }
  const demarreEcran = async () => { on = true; sid = Math.random().toString(36).slice(2, 10); flux = new MediaStream(); try { ice = (await (await fetch(env.ice())).json()).ice; } catch {} ice ||= [{ urls: ["stun:stun.cloudflare.com:3478"] }]; if (!on) return; env.send({ t: "vid", on: true, s: sid }); accorde(); peint(); };
  async function demarre() {
    if (on) return; if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) return info("La vidéo ne marche pas dans ce navigateur. Ouvre le jeu dans Safari (iPhone) ou Chrome (Android).");
    on = true; sid = Math.random().toString(36).slice(2, 10); mic = cam = true; session("play-and-record"); sonJeu(true); if (Object.values(voix).some((v) => v !== 1)) ctx(); peint();
    try { flux = await capte(); } catch (e) { fin(); return info(e?.name === "NotAllowedError" ? "La caméra ou le micro est refusé. Autorise-les dans les réglages du navigateur pour ce site, puis réessaie." : "La caméra ne répond pas. Ferme l'autre application qui l'utilise (FaceTime, WhatsApp…), puis réessaie."); }
    if (!on) { flux.getTracks().forEach((t) => t.stop()); flux = null; return; }
    try { ice = (await (await fetch(env.ice())).json()).ice; } catch { ice = null; }
    ice ||= [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
    env.send({ t: "vid", on: true, s: sid, n: localStorage.getItem("btr-first") || "" }); veille(); peint(); accorde();
  }
  function fin(dit = true) {
    if (dit && on) env.send({ t: "vid", on: false }); on = false; grand = false; for (const id of [...P.keys()]) ferme(id);
    document.getElementById("viscoupe")?.remove(); mal = 0; flux?.getTracks().forEach((t) => t.stop()); flux = null; try { wl?.release(); } catch {} wl = null; if (!env.ecran) { session("auto"); sonJeu(false); } peint(); env.rendu?.();
  }
  const veille = async () => { try { wl = await navigator.wakeLock?.request("screen"); } catch {} };
  const ferme = (id) => { const p = P.get(id); if (!p) return; P.delete(id); clearTimeout(p.t); clearTimeout(p.garde); try { p.src?.disconnect(); p.g?.disconnect(); } catch {} try { p.pc.close(); } catch {} };

  const qualite = (q, id, eco) => { const e = q.encodings[0]; e.maxBitrate = eco ? 220000 : id === "tv" ? 480000 : 380000; e.scaleResolutionDownBy = eco ? 2 : 1.35; e.maxFramerate = eco ? 15 : 20; q.degradationPreference = "maintain-framerate"; };
  async function mesure() { // écran : retard et fluidité ; s'il ne suit pas, il demande une image plus légère
    if (!on || !env.ecran || !P.size) return; let ms = 0, ips = 99, dur = false;
    for (const [id, p] of P) { const r = await p.pc.getStats().catch(() => null); if (!r) continue; r.forEach((x) => { if (x.type !== "inbound-rtp" || x.kind !== "video") return; const a = p.st; p.st = { d: x.jitterBufferDelay || 0, n: x.jitterBufferEmittedCount || 0, f: x.framesDecoded || 0, k: x.framesDropped || 0, t: Date.now() }; if (!a) return;
      const dn = p.st.n - a.n, w = dn > 0 ? ((p.st.d - a.d) / dn) * 1000 : 0, i = ((p.st.f - a.f - (p.st.k - a.k)) / (p.st.t - a.t)) * 1000; ms = Math.max(ms, w); ips = Math.min(ips, i);
      const mal = w > 350 || (dn > 5 && i < 9); p.mal = mal ? (p.mal || 0) + 1 : 0; if (p.mal >= 2 && !p.eco) { p.eco = true; dire(id, p.s, { eco: 1 }); } if (p.eco) dur = true; }); }
    if (ips < 99) env.send({ t: "vdiag", ms, ips, eco: dur });
  }
  setInterval(mesure, 5000);
  function ouvre(id, s, n) {
    ferme(id); const pc = new RTCPeerConnection({ iceServers: ice || [] }), p = { pc, s, n, flux: new MediaStream(), file: [], chef: id === "tv" || (!env.ecran && env.moi() + sid < id + s), vu: Date.now() }; P.set(id, p);
    for (const t of flux.getTracks()) { const e = pc.addTrack(t, new MediaStream([t])); // son et image séparés : la voix n'attend plus l'image
      if (t.kind === "video") try { const q = e.getParameters(); q.encodings ||= [{}]; if (!q.encodings.length) q.encodings = [{}]; qualite(q, id, 0); e.setParameters(q).catch(() => {}); } catch {} else try { const q = e.getParameters(); if (q.encodings?.length) { q.encodings[0].priority = q.encodings[0].networkPriority = "high"; e.setParameters(q).catch(() => {}); } } catch {} }
    pc.ontrack = (e) => { try { e.receiver.jitterBufferTarget = 0; } catch {} try { e.receiver.playoutDelayHint = 0; } catch {} // le moins d'attente possible
      if (!p.flux.getTracks().includes(e.track)) { p.flux.getTracks().filter((t) => t.kind === e.track.kind).forEach((t) => p.flux.removeTrack(t)); p.flux.addTrack(e.track); } peint(); };
    pc.onicecandidate = (e) => { if (e.candidate) dire(id, s, { c: e.candidate.toJSON() }); };
    pc.onconnectionstatechange = () => { // coupure réseau : on relance la liaison toute seule
      clearTimeout(p.t); if (P.get(id) !== p) return; const e = pc.connectionState; if (e === "connected") p.ok = true;
      if (e === "failed" || e === "disconnected") p.t = setTimeout(() => { if (P.get(id) === p && pc.connectionState !== "connected") p.chef ? offre(id, true) : dire(id, s, { re: 1 }); }, e === "failed" ? 300 : 4000);
      peint();
    };
    if (p.chef) offre(id);
    p.garde = setTimeout(() => { p.lent = true; if (P.get(id) === p && !p.ok) peint(); }, 15000);
    return p;
  }
  async function offre(id, re) { const p = P.get(id); if (!p) return; try { await p.pc.setLocalDescription(await p.pc.createOffer(re ? { iceRestart: true } : {})); dire(id, p.s, { sdp: p.pc.localDescription }); } catch {} }
  async function recoit(m) { // message d'un autre téléphone
    if (!on || !flux || (m.s && m.s !== sid)) return; let p = P.get(m.from);
    if (!p || p.s !== m.m) p = ouvre(m.from, m.m, (S?.vids || []).find((v) => v.id === m.from)?.n || "");
    const { sdp, c, re, eco } = m.d || {};
    try {
      if (re) return offre(m.from, true);
      if (eco) { for (const e of p.pc.getSenders()) if (e.track?.kind === "video") { const q = e.getParameters(); if (q.encodings?.length) { qualite(q, m.from, 1); await e.setParameters(q).catch(() => {}); } } return; }
      if (sdp) { if (sdp.type === "offer" && p.pc.signalingState !== "stable") { if (p.chef) return; await p.pc.setLocalDescription({ type: "rollback" }); }
        await p.pc.setRemoteDescription(sdp); for (const x of p.file.splice(0)) await p.pc.addIceCandidate(x).catch(() => {});
        if (sdp.type === "offer") { await p.pc.setLocalDescription(await p.pc.createAnswer()); dire(m.from, p.s, { sdp: p.pc.localDescription }); } }
      if (c) { if (p.pc.remoteDescription) await p.pc.addIceCandidate(c).catch(() => {}); else p.file.push(c); }
    } catch {}
  }
  function accorde() { // qui est en vidéo maintenant ?
    if (!on || !flux) return; const moi = env.moi(), L = (S?.vids || []).filter((v) => v.id !== moi && !(env.ecran && v.id === "*" && !S.vmoi)).slice(0, env.ecran ? MAX : MAX - 1); // l'écran montre les autres maisons, et la nôtre si l'animateur le demande
    if (env.ecran) { if (!S?.vscr && Date.now() - (accorde.dit || 0) > 2500) { accorde.dit = Date.now(); env.send({ t: "vid", on: true, s: sid }); } }
    else if ((moi !== "*" || S?.vmoi) && S?.vtv && S.vscr) L.push(S.vscr);
    if (!env.ecran && !(S?.vids || []).some((v) => v.id === moi && v.s === sid) && Date.now() - (accorde.dit || 0) > 2500) { accorde.dit = Date.now(); env.send({ t: "vid", on: true, s: sid, n: localStorage.getItem("btr-first") || "" }); } // la liaison avec le jeu vient de se rétablir
    for (const v of L) { const p = P.get(v.id); if (!p || p.s !== v.s) ouvre(v.id, v.s, v.n); else { p.vu = Date.now(); p.n = v.n; } }
    for (const [id, p] of [...P]) if (!L.some((v) => v.id === id) && Date.now() - p.vu > 9000) { ferme(id); peint(); }
  }
  let mal = 0, tu = 0; // caméra ou micro coupé par le téléphone : jamais de nouvelle demande tout seul (l'iPhone rouvre sa fenêtre à chaque fois), on attend ou on propose un bouton
  function surveille() {
    if (!on || !flux || env.ecran || refait.en || document.hidden) return; const ko = flux.getTracks().some((x) => x.readyState !== "live" || x.muted); let e = document.getElementById("viscoupe");
    if (!ko) { mal = 0; e?.remove(); return; } mal ||= Date.now(); if (Date.now() - mal < 5000 || Date.now() < tu || e) return;
    e = Object.assign(document.createElement("div"), { id: "viscoupe" }); e.innerHTML = `<button>📷 Ta caméra ou ton micro est coupé · Rallumer</button><button aria-label="Fermer">✖</button>`; document.body.append(e);
    const [a, b] = e.querySelectorAll("button"); a.onclick = () => { e.remove(); mal = 0; refait(); }; b.onclick = () => { e.remove(); tu = Date.now() + 120000; };
  }
  async function refait() { // seulement quand la personne touche le bouton
    if (!on || !flux || refait.en || env.ecran) return; flux.getTracks().forEach((x) => x.stop());
    refait.en = true; try { const f = await capte(); if (!on) { f.getTracks().forEach((x) => x.stop()); refait.en = false; return; } flux = f; f.getAudioTracks().forEach((x) => (x.enabled = mic)); f.getVideoTracks().forEach((x) => (x.enabled = cam));
      for (const p of P.values()) for (const e of p.pc.getSenders()) { const n = f.getTracks().find((x) => x.kind === (e.track?.kind || "")); if (n) await e.replaceTrack(n).catch(() => {}); } peint(); } catch {} refait.en = false;
  }

  /* ---- affichage : petites vignettes qu'on déplace, et grande vue ---- */
  const pose = () => { let q = {}; try { q = JSON.parse(localStorage.getItem("btr-vis") || "{}"); } catch {} return { g: q.g === "l" ? "l" : "r", y: Math.min(0.75, Math.max(0.05, q.y ?? 0.2)) }; };
  const place = () => { if (!box || grand) return; const q = pose(); box.style.cssText = `${q.g === "l" ? "left:6px" : "right:6px"};top:${Math.round(q.y * innerHeight)}px`; };
  function tuile(id, n, f, moi, p) {
    let e = box.querySelector(`[data-v="${id}"]`);
    if (!e) { e = document.createElement("div"); e.dataset.v = id; e.className = "vt" + (moi ? " moi" : ""); e.innerHTML = `<video playsinline autoplay ${moi ? "muted" : ""}></video><b></b><i></i>${moi || env.ecran ? "" : `<label class="vv">🔊<input type="range" min="0" max="150" step="5" aria-label="Volume de ${esc(nom(n))}"><u></u></label>`}`; const q = e.querySelector("input"); if (q) q.oninput = q.onchange = () => { const v = q.value / 100; ctx(); voix[nom(P.get(id)?.n || n)] = v; garde("btr-vvoix", voix); if (voixEcran()) { clearTimeout(q._t); q._t = setTimeout(() => env.send({ t: "vvol", id, v: Math.min(1, v) }), 200); } q.nextSibling.textContent = q.value + " %"; regle(id); }; if (moi) e.querySelector("video").muted = true; box.querySelector(".vl").append(e); }
    const v = e.querySelector("video"); if (v.srcObject !== f) v.srcObject = f; if (f && v.paused) v.play().catch(() => {});
    const q = e.querySelector("input"); if (q && document.activeElement !== q) { q.value = Math.round((voix[nom(n)] ?? 1) * 100); q.nextSibling.textContent = q.value + " %"; }
    if (!moi) regle(id);
    e.querySelector("b").textContent = moi ? "Moi" : nom(n); e.classList.toggle("miroir", !!moi && face === "user");
    const ok = moi || p?.ok, c = moi ? "ok" : p.pc.connectionState; e.querySelector("i").textContent = moi ? (!mic ? "🔇" : "") + (!cam ? "🚫" : "") : c === "connected" ? "" : ok ? "Reconnexion…" : p.lent ? "Liaison impossible" : "Connexion…";
  }
  function peintEcran() { // sur la télé ou le rétroprojecteur : à côté du jeu, ou en grand entre les épreuves
    if (!box) { box = Object.assign(document.createElement("div"), { id: "visecran" }); box.innerHTML = `<div class="vl"></div>`; document.body.append(box); }
    for (const [id, p] of P) tuile(id, p.n, p.flux, false, p); box.querySelectorAll(".vt").forEach((e) => { if (!P.has(e.dataset.v)) e.remove(); });
    const g = S?.vtv === 2 && ["lobby", "idle", "end"].includes(S.stage); box.className = g ? "grand" : ""; box.dataset.n = P.size; box.hidden = !P.size;
    document.body.classList.toggle("visecr", !!P.size && !g);
  }
  function peint() {
    if (!on) document.body.classList.remove("visecr"); else if (env.ecran) return peintEcran();
    if (!on) { box?.remove(); box = null; document.body.classList.remove("hasvis"); return; }
    if (!box) { box = Object.assign(document.createElement("div"), { id: "visio" }); box.innerHTML = `<div class="vl"></div><p class="vmsg"></p><label class="vv vm">🎵 Musique<input type="range" min="0" max="100" step="5" aria-label="Volume de la musique"><u></u></label><div class="vb"><button data-vb="ecran"></button><button data-vb="mic"></button><button data-vb="cam"></button><button data-vb="tour">🔄 Retourner</button><button data-vb="fin" class="ko">✖ Quitter la vidéo</button><button data-vb="petit" class="ok">Revenir au jeu</button></div>`; document.body.append(box); document.body.classList.add("hasvis"); gestes(); const q = box.querySelector(".vm input"); q.oninput = q.onchange = () => { vmus = q.value / 100; garde("btr-vmus", vmus); q.nextSibling.textContent = q.value + " %"; sonJeu(true); if (surEcran()) { clearTimeout(q._t); q._t = setTimeout(() => env.send({ t: "vmus", v: vmus }), 200); } }; }
    const qm = box.querySelector(".vm input"); if (document.activeElement !== qm) { qm.value = Math.round((surEcran() ? S.vmus ?? vmus : vmus) * 100); qm.nextSibling.textContent = qm.value + " %"; }
    const be = box.querySelector("[data-vb=ecran]"); be.hidden = !(env.moi() === "*" && S?.tvLive); be.textContent = "📺 Sur l'écran : " + ["non", "à côté du jeu", "en grand"][S?.vtv || 0];
    const V = [...P].filter(([id]) => id !== "tv");
    box.className = (grand ? "grand" : V.length ? "autres" : "") + (!grand && (S?.mini || S?.duel) ? " mini" : ""); if (grand) box.style.cssText = ""; else place();
    tuile("moi", "Moi", flux, true); for (const [id, p] of V) tuile(id, p.n, p.flux, false, p);
    box.querySelectorAll(".vt").forEach((e) => { if (e.dataset.v !== "moi" && !P.has(e.dataset.v)) e.remove(); });
    box.dataset.n = V.length + 1;
    box.querySelector(".vmsg").textContent = !flux ? "Autorise la caméra et le micro…" : !V.length ? "En attente des autres…" : V.some(([, p]) => p.lent && !p.ok) ? "Une liaison ne passe pas : essayez tous les deux en Wi-Fi." : "";
    box.querySelector("[data-vb=mic]").textContent = mic ? "🎤 Couper mon micro" : "🔇 Rallumer mon micro"; box.querySelector("[data-vb=cam]").textContent = cam ? "📷 Couper ma caméra" : "🚫 Rallumer ma caméra";
  }
  function gestes() {
    let d = null; const L = box.querySelector(".vl");
    L.onpointerdown = (e) => { if (grand) return; d = { x: e.clientX, y: e.clientY, t: box.offsetTop, b: false }; try { L.setPointerCapture(e.pointerId); } catch {} };
    L.onpointermove = (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.b && Math.hypot(dx, dy) < 9) return; d.b = true; box.style.top = `${Math.max(4, Math.min(innerHeight - box.offsetHeight - 4, d.t + dy))}px`; box.style.transform = `translateX(${dx}px)`; };
    L.onpointerup = L.onpointercancel = (e) => { if (!d) return; const b = d.b; d = null; box.style.transform = ""; if (!b) { if (e.type === "pointerup") { grand = true; peint(); } return; } try { localStorage.setItem("btr-vis", JSON.stringify({ g: e.clientX < innerWidth / 2 ? "l" : "r", y: box.offsetTop / innerHeight })); } catch {} place(); };
    box.querySelector(".vb").onclick = async (e) => {
      const k = e.target.closest("[data-vb]")?.dataset.vb; if (!k) return;
      if (k === "ecran") return env.send({ t: "vtv", m: ((S?.vtv || 0) + 1) % 3 }); if (k === "petit") grand = false; if (k === "fin") return fin();
      if (k === "mic") { mic = !mic; flux?.getAudioTracks().forEach((t) => (t.enabled = mic)); } if (k === "cam") { cam = !cam; flux?.getVideoTracks().forEach((t) => (t.enabled = cam)); }
      if (k === "tour" && flux) { const av = face; face = face === "user" ? "environment" : "user"; try { flux.getVideoTracks().forEach((t) => t.stop()); const f = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 640 }, height: { ideal: 480 } } }), n = f.getVideoTracks()[0]; n.enabled = cam; flux = new MediaStream([...flux.getAudioTracks(), n]); for (const p of P.values()) for (const q of p.pc.getSenders()) if (q.track?.kind === "video") await q.replaceTrack(n).catch(() => {}); } catch { face = av; refait(); } }
      peint();
    };
  }
  addEventListener("resize", place); document.addEventListener("visibilitychange", () => { if (!document.hidden && on) { veille(); setTimeout(surveille, 900); box?.querySelectorAll("video").forEach((v) => v.play().catch(() => {})); } });
  addEventListener("pagehide", () => { if (on) env.send({ t: "vid", on: false }); });
  setInterval(() => { if (!on) return; accorde(); if (env.ecran) return peint(); surveille(); sonJeu(true); for (const id of P.keys()) regle(id); }, 3000);

  window.Visio = { get reglages() { return { vmus, voix, v: [...P].map(([id, p]) => [nom(p.n), !!p.g, p.g?.gain.value]) }; },
    init(e) { env = e; }, get on() { return on; }, demarre, fin, rx: recoit,
    etat(s) { S = s; if (env.ecran && !on && s.far && s.vtv > 0) return void demarreEcran(); if (on && (!s.far || !env.droit(s))) return fin(); accorde(); peint(); },
    liens: () => [...P].map(([id, p]) => [id, p.pc.connectionState]),
    stats: async () => { const o = {}; for (const [id, p] of P) { const r = await p.pc.getStats(); r.forEach((x) => { if (x.type === "inbound-rtp") (o[id] ||= {})[x.kind] = x.bytesReceived; }); } return o; },
  };
})();
