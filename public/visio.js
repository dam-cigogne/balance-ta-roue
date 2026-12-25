/* Vidéo en direct entre les maisons (parties « certains à distance » seulement).
   Image et voix passent directement d'un téléphone à l'autre ; le serveur du jeu ne sert qu'à les mettre en relation. */
(() => {
  const MAX = 4, esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let env = null, S = null, on = false, sid = "", flux = null, ice = null, face = "user", mic = true, cam = true, grand = false, box = null, wl = null;
  const P = new Map(); // id -> { pc, s, n, flux, file, t }
  const nom = (n) => String(n || "").split(" ")[0];
  const dire = (to, s, d) => env.send({ t: "rtc", to, s, m: sid, d });
  const session = (t) => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch {} };
  const sonJeu = (v) => { for (const f of document.querySelectorAll("#sndfr,#distfr")) try { f.contentWindow.__visio?.(v); } catch {} }; // le son du jeu accepte de partager le téléphone avec le micro
  const capte = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: { facingMode: face, width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 20, max: 24 } } });
  const info = (t, bouton) => { let e = document.getElementById("visinfo"); if (!t) return e?.remove(); if (!e) document.body.append((e = Object.assign(document.createElement("div"), { id: "visinfo" }))); e.innerHTML = `<div class="card"><p>${esc(t)}</p><button class="alt">${bouton || "Fermer"}</button></div>`; e.querySelector("button").onclick = () => e.remove(); };

  async function demarre() {
    if (on) return; if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) return info("La vidéo ne marche pas dans ce navigateur. Ouvre le jeu dans Safari (iPhone) ou Chrome (Android).");
    on = true; sid = Math.random().toString(36).slice(2, 10); mic = cam = true; session("play-and-record"); sonJeu(true); peint();
    try { flux = await capte(); } catch (e) { fin(); return info(e?.name === "NotAllowedError" ? "La caméra ou le micro est refusé. Autorise-les dans les réglages du navigateur pour ce site, puis réessaie." : "La caméra ne répond pas. Ferme l'autre application qui l'utilise (FaceTime, WhatsApp…), puis réessaie."); }
    if (!on) { flux.getTracks().forEach((t) => t.stop()); flux = null; return; }
    try { ice = (await (await fetch(env.ice())).json()).ice; } catch { ice = null; }
    ice ||= [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
    env.send({ t: "vid", on: true, s: sid, n: localStorage.getItem("btr-first") || "" }); veille(); peint(); accorde();
  }
  function fin(dit = true) {
    if (dit && on) env.send({ t: "vid", on: false }); on = false; grand = false; for (const id of [...P.keys()]) ferme(id);
    flux?.getTracks().forEach((t) => t.stop()); flux = null; try { wl?.release(); } catch {} wl = null; session("auto"); sonJeu(false); peint(); env.rendu?.();
  }
  const veille = async () => { try { wl = await navigator.wakeLock?.request("screen"); } catch {} };
  const ferme = (id) => { const p = P.get(id); if (!p) return; P.delete(id); clearTimeout(p.t); try { p.pc.close(); } catch {} };

  function ouvre(id, s, n) {
    ferme(id); const pc = new RTCPeerConnection({ iceServers: ice || [] }), p = { pc, s, n, flux: new MediaStream(), file: [], chef: env.moi() + sid < id + s, vu: Date.now() }; P.set(id, p);
    for (const t of flux.getTracks()) { const e = pc.addTrack(t, flux); if (t.kind === "video") try { const q = e.getParameters(); q.encodings ||= [{}]; if (!q.encodings.length) q.encodings = [{}]; q.encodings[0].maxBitrate = 380000; e.setParameters(q).catch(() => {}); } catch {} }
    pc.ontrack = (e) => { if (!p.flux.getTracks().includes(e.track)) { p.flux.getTracks().filter((t) => t.kind === e.track.kind).forEach((t) => p.flux.removeTrack(t)); p.flux.addTrack(e.track); } peint(); };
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
    const { sdp, c, re } = m.d || {};
    try {
      if (re) return offre(m.from, true);
      if (sdp) { if (sdp.type === "offer" && p.pc.signalingState !== "stable") { if (p.chef) return; await p.pc.setLocalDescription({ type: "rollback" }); }
        await p.pc.setRemoteDescription(sdp); for (const x of p.file.splice(0)) await p.pc.addIceCandidate(x).catch(() => {});
        if (sdp.type === "offer") { await p.pc.setLocalDescription(await p.pc.createAnswer()); dire(m.from, p.s, { sdp: p.pc.localDescription }); } }
      if (c) { if (p.pc.remoteDescription) await p.pc.addIceCandidate(c).catch(() => {}); else p.file.push(c); }
    } catch {}
  }
  function accorde() { // qui est en vidéo maintenant ?
    if (!on || !flux) return; const moi = env.moi(), L = (S?.vids || []).filter((v) => v.id !== moi).slice(0, MAX - 1);
    if (!(S?.vids || []).some((v) => v.id === moi && v.s === sid) && Date.now() - (accorde.dit || 0) > 2500) { accorde.dit = Date.now(); env.send({ t: "vid", on: true, s: sid, n: localStorage.getItem("btr-first") || "" }); } // la liaison avec le jeu vient de se rétablir
    for (const v of L) { const p = P.get(v.id); if (!p || p.s !== v.s) ouvre(v.id, v.s, v.n); else { p.vu = Date.now(); p.n = v.n; } }
    for (const [id, p] of [...P]) if (!L.some((v) => v.id === id) && Date.now() - p.vu > 9000) { ferme(id); peint(); }
  }
  async function refait() { // après l'appareil photo ou un appel, l'iPhone coupe la caméra : on la rallume
    if (!on || !flux || refait.en) return; const t = flux.getTracks(); if (t.every((x) => x.readyState === "live" && !x.muted)) return;
    refait.en = true; try { const f = await capte(), old = flux; flux = f; f.getAudioTracks().forEach((x) => (x.enabled = mic)); f.getVideoTracks().forEach((x) => (x.enabled = cam));
      for (const p of P.values()) for (const e of p.pc.getSenders()) { const n = f.getTracks().find((x) => x.kind === (e.track?.kind || "")); if (n) await e.replaceTrack(n).catch(() => {}); } old.getTracks().forEach((x) => x.stop()); peint(); } catch {} refait.en = false;
  }

  /* ---- affichage : petites vignettes qu'on déplace, et grande vue ---- */
  const pose = () => { let q = {}; try { q = JSON.parse(localStorage.getItem("btr-vis") || "{}"); } catch {} return { g: q.g === "l" ? "l" : "r", y: Math.min(0.75, Math.max(0.05, q.y ?? 0.2)) }; };
  const place = () => { if (!box || grand) return; const q = pose(); box.style.cssText = `${q.g === "l" ? "left:6px" : "right:6px"};top:${Math.round(q.y * innerHeight)}px`; };
  function tuile(id, n, f, moi, p) {
    let e = box.querySelector(`[data-v="${id}"]`);
    if (!e) { e = document.createElement("div"); e.dataset.v = id; e.className = "vt" + (moi ? " moi" : ""); e.innerHTML = `<video playsinline autoplay ${moi ? "muted" : ""}></video><b></b><i></i>`; if (moi) e.querySelector("video").muted = true; box.querySelector(".vl").append(e); }
    const v = e.querySelector("video"); if (v.srcObject !== f) v.srcObject = f; if (f && v.paused) v.play().catch(() => {});
    e.querySelector("b").textContent = moi ? "Moi" : nom(n); e.classList.toggle("miroir", !!moi && face === "user");
    const ok = moi || p?.ok, c = moi ? "ok" : p.pc.connectionState; e.querySelector("i").textContent = moi ? (!mic ? "🔇" : "") + (!cam ? "🚫" : "") : c === "connected" ? "" : ok ? "Reconnexion…" : p.lent ? "Liaison impossible" : "Connexion…";
  }
  function peint() {
    if (!on) { box?.remove(); box = null; document.body.classList.remove("hasvis"); return; }
    if (!box) { box = Object.assign(document.createElement("div"), { id: "visio" }); box.innerHTML = `<div class="vl"></div><p class="vmsg"></p><div class="vb"><button data-vb="mic"></button><button data-vb="cam"></button><button data-vb="tour">🔄 Retourner</button><button data-vb="fin" class="ko">✖ Quitter la vidéo</button><button data-vb="petit" class="ok">Revenir au jeu</button></div>`; document.body.append(box); document.body.classList.add("hasvis"); gestes(); }
    box.className = (grand ? "grand" : P.size ? "autres" : "") + (!grand && (S?.mini || S?.duel) ? " mini" : ""); if (grand) box.style.cssText = ""; else place();
    tuile("moi", "Moi", flux, true); for (const [id, p] of P) tuile(id, p.n, p.flux, false, p);
    box.querySelectorAll(".vt").forEach((e) => { if (e.dataset.v !== "moi" && !P.has(e.dataset.v)) e.remove(); });
    box.dataset.n = P.size + 1;
    box.querySelector(".vmsg").textContent = !flux ? "Autorise la caméra et le micro…" : !P.size ? "En attente des autres…" : [...P.values()].some((p) => p.lent && !p.ok) ? "Une liaison ne passe pas : essayez tous les deux en Wi-Fi." : "";
    box.querySelector("[data-vb=mic]").textContent = mic ? "🎤 Couper mon micro" : "🔇 Rallumer mon micro"; box.querySelector("[data-vb=cam]").textContent = cam ? "📷 Couper ma caméra" : "🚫 Rallumer ma caméra";
  }
  function gestes() {
    let d = null; const L = box.querySelector(".vl");
    L.onpointerdown = (e) => { if (grand) return; d = { x: e.clientX, y: e.clientY, t: box.offsetTop, b: false }; try { L.setPointerCapture(e.pointerId); } catch {} };
    L.onpointermove = (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.b && Math.hypot(dx, dy) < 9) return; d.b = true; box.style.top = `${Math.max(4, Math.min(innerHeight - box.offsetHeight - 4, d.t + dy))}px`; box.style.transform = `translateX(${dx}px)`; };
    L.onpointerup = L.onpointercancel = (e) => { if (!d) return; const b = d.b; d = null; box.style.transform = ""; if (!b) { if (e.type === "pointerup") { grand = true; peint(); } return; } try { localStorage.setItem("btr-vis", JSON.stringify({ g: e.clientX < innerWidth / 2 ? "l" : "r", y: box.offsetTop / innerHeight })); } catch {} place(); };
    box.querySelector(".vb").onclick = async (e) => {
      const k = e.target.closest("[data-vb]")?.dataset.vb; if (!k) return;
      if (k === "petit") grand = false; if (k === "fin") return fin();
      if (k === "mic") { mic = !mic; flux?.getAudioTracks().forEach((t) => (t.enabled = mic)); } if (k === "cam") { cam = !cam; flux?.getVideoTracks().forEach((t) => (t.enabled = cam)); }
      if (k === "tour" && flux) { const av = face; face = face === "user" ? "environment" : "user"; try { flux.getVideoTracks().forEach((t) => t.stop()); const f = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 480 }, height: { ideal: 360 } } }), n = f.getVideoTracks()[0]; n.enabled = cam; flux = new MediaStream([...flux.getAudioTracks(), n]); for (const p of P.values()) for (const q of p.pc.getSenders()) if (q.track?.kind === "video") await q.replaceTrack(n).catch(() => {}); } catch { face = av; refait(); } }
      peint();
    };
  }
  addEventListener("resize", place); document.addEventListener("visibilitychange", () => { if (!document.hidden && on) { veille(); setTimeout(refait, 900); box?.querySelectorAll("video").forEach((v) => v.play().catch(() => {})); } });
  addEventListener("pagehide", () => { if (on) env.send({ t: "vid", on: false }); });
  setInterval(() => { if (!on) return; accorde(); refait(); sonJeu(true); }, 3000);

  window.Visio = {
    init(e) { env = e; }, get on() { return on; }, demarre, fin, rx: recoit,
    etat(s) { S = s; if (on && (!s.far || !env.droit(s))) return fin(); accorde(); peint(); },
    liens: () => [...P].map(([id, p]) => [id, p.pc.connectionState]),
    stats: async () => { const o = {}; for (const [id, p] of P) { const r = await p.pc.getStats(); r.forEach((x) => { if (x.type === "inbound-rtp") (o[id] ||= {})[x.kind] = x.bytesReceived; }); } return o; },
  };
})();
