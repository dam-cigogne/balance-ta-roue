// Safari (iPad/iPhone) : 1vh inclut la barre d'adresse cachée → on mesure la vraie hauteur visible
const setVh = () => document.documentElement.style.setProperty("--vh", (window.visualViewport?.height || innerHeight) / 100 + "px");
setVh(); addEventListener("resize", setVh); addEventListener("orientationchange", () => setTimeout(setVh, 200)); window.visualViewport?.addEventListener("resize", setVh);
"use strict";
const app = document.getElementById("app");
const Q = new URLSearchParams(location.search);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
let token = store.get("btr-token");
if (!token) { token = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set("btr-token", token); }

const IDEAS = [
  "Imite une personne présente jusqu'à ce qu'on devine qui c'est",
  "Fais un discours de remerciement de 30 secondes, comme aux César",
  "Chante le refrain de ton choix avec une cuillère en guise de micro",
  "Présente la météo de la soirée comme à la télé",
  "Fais trois compliments à trois personnes différentes, sans rire",
  "Mime ton métier sans parler",
  "Danse 20 secondes sans musique",
  "Vends l'objet le plus proche comme dans un télé-achat",
];
const de = (n) => (/^[aeiouyàâéèêîïôûh]/i.test(n) ? "d'" : "de ") + n;
const GROUP = (s) => s.mode === "teams" || s.mode === "solo";
const ACCR = { // petites phrases au-dessus du prénom de la personne fêtée : une différente à chaque tour de roue
  anniv: ["La star de la soirée", "Un an de plus, et alors ?", "On balance tout sur", "Les bougies attendront", "Même pas peur ?", "Ce soir, pas de pitié pour", "Les dossiers sont ouverts sur", "Tout le monde a parlé sur"],
  evg: ["Bientôt la corde au cou", "Dernières heures de liberté", "Avant de dire oui", "Les dossiers sont ouverts sur", "Il est encore temps de fuir", "Pas de pitié pour", "On balance tout sur", "Le mariage, c'est bientôt"] };
const EXCUSES = (s) => { const x = GROUP(s) ? null : s.name; return [...(x ? [`Fausse manip ${de(x)} : les points sont recomptés`, `On a vu ${x} tricher`, "La bouteille avait une fuite", `Un invité a déposé une réclamation contre ${x}`] : ["Un joueur a déposé une réclamation"]), "Trop facile ! Le public en redemande", "Le jury a recompté : il en manque", "Contrôle surprise : points dopés", "Le règlement, page 47, est formel"]; };
const barres = (c) => { // votes du gage en direct
  const y = c.ov || 0, n = (c.votes || 0) - y, t = Math.max(1, y + n), l = (k, nom, v) => `<div class="vb ${k}${v * 2 > t ? " tete" : ""}"><b>${nom}</b><span><i style="width:${Math.round((100 * v) / t)}%"></i></span><strong>${v}</strong></div>`;
  return `<div class="vbs">${l("oui", "OK", y)}${l("non", "Pas OK", n)}</div>`;
};
const accroche = (s) => { const l = ACCR[s.mode] || ACCR.anniv, a = l[(s.spins || 0) % l.length]; return / (sur|pour)$/.test(a) ? `${a} ${esc(s.name)}` : a; };
const fete = (s) => s.mode === "evg" ? `EVG ${de(s.name).startsWith("d'") ? "d'" : "de"}` : "Joyeux anniversaire";
const G_TOUS = (n) => [`Tous les invités chantent une chanson pour ${n}`, "Tout le monde fait la chenille jusqu'à la fin du morceau", `Chacun dit une qualité ${de(n)}, sans répéter celle d'un autre`, "Une ola, trois fois de suite, sans se tromper", "Tout le monde danse un slow pendant trente secondes", `Tous ensemble : une photo de groupe avec la pire grimace`, "Le dernier assis par terre offre le prochain verre", `Tout le monde imite ${n} en même temps`, "Silence complet pendant une minute : le premier qui rit fait un gage", "Tous debout : on lève son verre et chacun crie son prénom"];
const MALUS = (n) => [`${n} a souri trop fort`, `${n} respire un peu trop bruyamment`, "La roue n'a pas aimé ce regard", "Taxe de séjour sur les points", `${n} a oublié de dire merci à la roue`, "Contrôle fiscal du jury", "Le chat du voisin a déposé plainte", "Points périmés, date dépassée hier"];
const auHasard = (l, pas) => { const x = l.filter((q) => q !== pas); return x[Math.floor(Math.random() * x.length)]; };
const turnName = (s) => s.turn?.name || s.name;
const titleOf = (s) => (GROUP(s) ? s.name : (s.mode === "evg" ? "EVG " : "Anniversaire ") + de(s.name));
/* tableau des scores : équipes (barres colorées) ou classement solo */
const lastSc = {};
// inscrits en attente : puces qui rétrécissent quand il y a du monde (jamais de débordement sur le QR)
let jkPick = null;
const jokerCard = (s) => jkPick
  ? `<div class="card"><h2>${jkPick === "duel" ? "⚔️ Qui défies-tu ?" : "🎯 À qui voler des points ?"}</h2><div class="row" style="flex-wrap:wrap">${s.jokerOthers.map((o) => `<button class="alt" data-jo="${o.id}">${esc(o.name)}</button>`).join("")}</div><button class="alt" id="jkback">← Retour</button></div>`
  : `<div class="card"><h2>🃏 JOKER : à toi de choisir !</h2><button data-jk="gift">🎁 Cadeau : +2 points</button><button data-jk="double">✖️2 Quitte ou double (quiz : ×2 ou −2)</button><button data-jk="steal">🎯 Voler 3 points à quelqu'un (quiz)</button><button data-jk="duel">⚔️ Défier quelqu'un (duel de quiz)</button><button class="alt" data-jk="all">🙌 Gage collectif pour tous</button></div>`;
const grimPhone = (s) => {
  const g = s.grim;
  if (!s.myTurn) return `<div class="card"><h2>🤪 Grimace !</h2><p class="sub">${esc(g.name)} fait sa plus belle grimace… ${document.body.classList.contains("combo") ? "regarde en haut" : "regarde l'écran"} !</p></div>`;
  if (g.step === "done") return `<div class="card done"><div class="bigico">🤪</div><h2>Quelle grimace ! +1 point</h2><p class="sub">${document.body.classList.contains("combo") ? "Ta grimace est en grand en haut, tu es une star." : "Regarde l'écran, tu es une star."}</p></div>`;
  return `<div class="card"><h2>🤪 Fais la plus belle grimace de ta vie !</h2><p class="sub">Prends-toi en photo : elle s'affiche en grand sur l'écran, et tu gagnes 1 point dans tous les cas.</p><label class="file big">📸 Prendre ma grimace<input id="grimpic" type="file" accept="image/*" capture="user" hidden></label></div>`;
};
const quizTitle = (d, tn) => d.x2 ? `✖️2 Quitte ou double pour ${esc(tn || "")}` : d.steal ? `🎯 ${esc(tn || "")} tente de voler des points à ${esc(d.steal)}` : d.solo ? (d.eq ? `❓ Quiz pour l'équipe ${esc(d.eqn)}` : `❓ Quiz pour ${esc(tn || "")} seulement`) : d.vole ? "🔥 Question à voler" : d.eq ? "❓ Quiz équipe contre équipe" : "❓ Quiz pour tous";
const pEq = (r) => `+${r.pts}${r.tn ? ` pour l'équipe ${esc(r.tn)}` : ""}`; // points gagnés : en équipes, on dit pour qui
const eqNoms = (mb) => mb.slice(0, 4).map((x) => esc(prenom(x.n))).join(" · ") + (mb.length > 4 ? ` +${mb.length - 4}` : ""); // les joueurs d'une équipe, sur une ligne
const eqBande = (s) => `<div class="eqs">${s.board.map((t) => `<div class="eq ${t.active ? "on" : ""}" style="--c:${t.color}"><p><b>${esc(t.name)}</b><strong>${t.score}</strong></p><div>${t.mb.map((x) => `<span class="${x.on ? "on" : ""}">${av(x.n, x.p, x.f)}<i>${esc(prenom(x.n))}</i></span>`).join("")}</div></div>`).join("")}</div>`;
const lobbyChips = (s) => {
  if (s.lobp && s.lobp.length) return ""; // les photos sont toujours en bas (lobGrid) : le titre et le QR code ne bougent jamais
  const names = s.bankOnly && !s.teams && s.names?.length ? s.names : s.last || [], n = names.length, max = 48; if (!n) return "";
  const fs = n <= 8 ? 2.2 : n <= 16 ? 1.8 : n <= 30 ? 1.5 : 1.25;
  const ph = n <= 2 ? 24 : n <= 4 ? 18 : n <= 8 ? 13 : n <= 15 ? 9.5 : n <= 28 ? 7 : 5, faces = s.lobp && s.lobp.length ? s.lobp : null; // photos des inscrits sous leur nom
  if (faces) return `<div class="chips lobbychips withfaces" style="--fs:${fs}vh;--ph:${ph}vh">${faces.slice(0, max).map((x) => `<span class="lp">${x.f ? `<img src="/api/face?r=${code}&p=${x.p}&v=${x.f}" alt="">` : `<i>${esc(x.n.slice(0, 1).toUpperCase())}</i>`}<b>${esc(x.n)}</b></span>`).join("")}${n > max ? `<span>+${n - max}</span>` : ""}</div>`;
  return `<div class="chips lobbychips" style="--fs:${fs}vh">${names.slice(0, max).map((x) => `<span>${esc(x)}</span>`).join("")}${n > max ? `<span>+${n - max}</span>` : ""}</div>`;
};
const boardHtml = (s, tous) => { // tous : grand écran, chaque joueur a sa ligne
  const b = (tous && s.full) || s.board || [], top = Math.max(0, ...b.map((t) => t.score ?? t.pts ?? 0));
  const rows = b.map((t, i) => {
    if (t.more) return `<div class="tm more"><b>+ ${t.more} autre${t.more > 1 ? "s" : ""} joueur${t.more > 1 ? "s" : ""}</b></div>`;
    const v = t.score ?? t.pts ?? 0, up = lastSc[t.name] !== undefined && v > lastSc[t.name]; lastSc[t.name] = v;
    return `<div class="tm ${t.active ? "on" : ""} ${top > 0 && v === top ? "lead" : ""} ${up ? "bump" : ""}" style="--c:${t.color || "#3E7BE0"}"><em>${t.rank || i + 1}</em>${t.color ? `<span class="av"><i style="background:${t.color}"></i></span>` : av(t.name, t.pid, t.face)}<b>${esc(t.name)}${t.mb?.length ? `<small class="mb">${eqNoms(t.mb)}</small>` : ""}</b><strong>${v}</strong></div>`;
  }).join("");
  const n = b.length, col = n <= 7 ? 1 : n <= 20 ? 2 : 3;
  return `<div class="board${tous && s.full ? ` tous${n > 20 ? " serre" : ""}` : ""}"${tous && s.full ? ` style="--col:${col};--lig:${Math.ceil(n / col)};--lig2:${Math.ceil(n / Math.max(2, col))}"` : ""}>${rows || `<p class="sub">Les scores s'afficheront ici</p>`}</div>`;
};
const gauge = (s) => (GROUP(s) ? boardHtml(s) : bottle(s));

let lastRx = 0, ws, S, hello, onMsg, mimeKey = 0, mimeT0 = 0, gtKey = 0, gtT0 = 0, qEnd = 0, miniEnd = 0, bzOuv = 0;
function connect(code, helloFn, handler) {
  hello = helloFn; onMsg = handler;
  ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws?r=${code}`);
  lastRx = performance.now();
  ws.onopen = () => send(hello());
  ws.onmessage = (e) => {
    lastRx = performance.now();
    if (e.data === "pong") return;
    const m = JSON.parse(e.data);
    if (m.t === "gone") { forget(location.pathname + location.search); return message("Cette partie n'existe plus."); }
    if (m.t === "denied") return message(m.why);
    if (m.t === "reload") { latestVersion().then((v) => { if (v && v !== APP_VERSION) reloadFresh(); }).catch(() => {}); return; } // l'animateur a lancé « Mettre à jour » : l'écran se met à jour aussi
    if (m.t === "dr" || m.t === "drclear") { applyDr(m); if (!paintQ) paintQ = requestAnimationFrame(() => { paintQ = 0; redrawPads(); }); return; } // un seul repaint par image, même si les traits arrivent en rafale
    if (m.t === "rtc") return void window.Visio?.rx(m); // vidéo entre maisons
    if (m.t === "vdiag") { window.__vdiag = { ...m, at: Date.now() }; const e = document.getElementById("vdiag"); if (e) e.textContent = vdiagTxt(); return; }
    if (m.t === "state") syncDraw(m);
    if (m.mode) document.body.dataset.theme = m.mode;
    if (m.t === "state" && m.mime && m.mime.at !== mimeKey) { mimeKey = m.mime.at; mimeT0 = performance.now() - (m.mime.el || 0); }
    if (m.t === "state" && m.quiz && m.quiz.left != null) qEnd = performance.now() + m.quiz.left;
    if (m.t === "state" && m.quiz?.dans != null) { bzOuv = performance.now() + m.quiz.dans; }
    if (m.t === "state" && m.mini && m.mini.left != null) miniEnd = performance.now() + m.mini.left;
    if (m.t === "state" && m.gt && m.gt.at !== gtKey) { gtKey = m.gt.at; gtT0 = performance.now() - (m.gt.el || 0); }
    if (m.t === "state") remember(m);
    onMsg(m);
    if (m.t === "state" && !(m.mini && (m.mini.kind === "tap" || m.mini.kind === "arm") && m.mini.ph === "go")) document.getElementById("tapfs")?.remove(); // fin du tape-tape : on libère l'écran
    if (m.t === "state" && m.hold > 0) setTimeout(() => { if (S === m) { m.hold = 0; onMsg(m); } }, m.hold + 120); // la roue a fini de freiner : on dévoile
  };
  ws.onclose = () => setTimeout(() => connect(code, helloFn, handler), 1500);
}
/* « Dessine, c'est gagné » : dessin partagé en direct */
let drawS = { key: "", strokes: [] }, penDown = false, penAt = 0; // penDown : le doigt dessine, on ne reconstruit pas l'écran (le canvas serait remplacé en plein trait)
const drawTool = { c: "#111111", w: 10 }, DRAW_COLORS = ["#111111", "#e53935", "#1e88e5", "#43a047", "#fdd835", "#fb8c00", "#8d6e63"];
const cloneSt = (a) => (a || []).map((x) => ({ c: x.c, w: x.w, p: [...x.p] }));
function syncDraw(m) {
  if (!m.mime?.draw) { drawS = { key: "", strokes: [] }; return; }
  const k = m.mime.mimer + ":" + m.mime.at;
  if (k !== drawS.key) { drawS.key = k; drawS.strokes = cloneSt(m.mime.strokes); }
  else if (!m.mime.me) drawS.strokes = cloneSt(m.mime.strokes);
}
function paintPad(c) {
  const x = c.getContext("2d"), k = c.width / 1000;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  x.lineCap = x.lineJoin = "round";
  for (const st of drawS.strokes) {
    x.strokeStyle = st.c; x.fillStyle = st.c; x.lineWidth = st.w * k;
    const p = st.p;
    if (p.length < 4) { x.beginPath(); x.arc(p[0] * k, p[1] * k, st.w * k / 2, 0, 7); x.fill(); continue; }
    x.beginPath(); x.moveTo(p[0] * k, p[1] * k);
    for (let i = 2; i < p.length; i += 2) x.lineTo(p[i] * k, p[i + 1] * k);
    x.stroke();
  }
}
let paintQ = 0;
const redrawPads = () => document.querySelectorAll("canvas.drawpad").forEach(paintPad);
function applyDr(m) {
  if (m.t === "drclear") drawS.strokes = [];
  else if (m.n || !drawS.strokes.length) drawS.strokes.push({ c: m.c || "#111111", w: m.w || 8, p: [...(m.p || [])] });
  else drawS.strokes[drawS.strokes.length - 1].p.push(...(m.p || []));
}
function bindPad(c) {
  c.dataset.b = "1"; paintPad(c);
  if (c.dataset.edit !== "1") return;
  let cur = null, buf = [], timer = null;
  const pos = (e) => { const r = c.getBoundingClientRect(); if (!(r.width > 5 && r.height > 5)) return null; return [Math.max(0, Math.min(1000, Math.round(((e.clientX - r.left) / r.width) * 1000))), Math.max(0, Math.min(1000, Math.round(((e.clientY - r.top) / r.height) * 1000)))]; };
  const flush = () => { timer = null; while (buf.length) send({ t: "dr", p: buf.splice(0, 60) }); };
  c.onpointerdown = (e) => { penDown = true; penAt = Date.now(); e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} const q = pos(e); if (!q) return; const [x, y] = q; cur = { c: drawTool.c, w: drawTool.w, p: [x, y] }; drawS.strokes.push(cur); send({ t: "dr", n: 1, c: cur.c, w: cur.w, p: [x, y] }); paintPad(c); };
  c.onpointermove = (e) => { if (!cur) return; penAt = Date.now(); e.preventDefault(); const q = pos(e); if (!q) return; const [x, y] = q; cur.p.push(x, y); buf.push(x, y); paintPad(c); if (!timer) timer = setTimeout(flush, 90); };
  c.onpointerup = c.onpointercancel = () => { flush(); cur = null; penDown = false; if (window.__pend) setTimeout(() => { window.__pend = false; if (!penDown) window.__render?.(); }, 120); };
}
new MutationObserver(() => { document.querySelectorAll("canvas.drawpad:not([data-b])").forEach(bindPad); document.body.classList.toggle("drawing", !!document.querySelector('canvas.drawpad[data-edit="1"]')); }).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-dc],[data-dw],#dclear");
  if (!b) return;
  if (b.id === "dclear") { drawS.strokes = []; send({ t: "drclear" }); redrawPads(); return; }
  if (b.dataset.dc) drawTool.c = b.dataset.dc; else drawTool.w = +b.dataset.dw;
  document.querySelectorAll("[data-dc]").forEach((x) => x.classList.toggle("on", x.dataset.dc === drawTool.c));
  document.querySelectorAll("[data-dw]").forEach((x) => x.classList.toggle("on", +x.dataset.dw === drawTool.w));
});
const padHtml = (edit, tv) => `<canvas class="drawpad${tv ? " tvpad" : ""}" width="800" height="800" data-edit="${edit ? 1 : 0}"></canvas>${edit ? `<div class="drawtools">${DRAW_COLORS.map((c) => `<button class="dc ${drawTool.c === c ? "on" : ""}" data-dc="${c}" style="background:${c}" aria-label="couleur"></button>`).join("")}<button class="alt ${drawTool.c === "#ffffff" ? "on" : ""}" data-dc="#ffffff">🧽 Gomme</button><button class="alt ${drawTool.w === 5 ? "on" : ""}" data-dw="5">fin</button><button class="alt ${drawTool.w === 10 ? "on" : ""}" data-dw="10">moyen</button><button class="alt ${drawTool.w === 24 ? "on" : ""}" data-dw="24">gros</button><button class="alt" id="dclear">🗑 Effacer</button></div>` : ""}`;
const send = (o) => ws.readyState === 1 && ws.send(JSON.stringify(o));
document.addEventListener("focusout", () => { if (window.__pend) setTimeout(() => { if (window.__pend && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "")) { window.__pend = false; window.__render?.(); } }, 150); });
setInterval(() => ws?.readyState === 1 && ws.send("ping"), 8000);
// connexion zombie (iPad / iPhone endormi) : plus rien reçu depuis 20 s → on referme, la reconnexion se fait toute seule
setInterval(() => { if (ws && ws.readyState === 1 && lastRx && performance.now() - lastRx > 20000) { try { ws.close(); } catch {} } }, 5000);
// resynchronisation régulière : si un appareil a pris du retard ou raté un message, il redemande l'état (toutes les 5 s en jeu, tout de suite au réveil)
const resync = () => { if (ws?.readyState === 1 && S && S.stage && S.stage !== "lobby" && !document.hidden) ws.send(JSON.stringify({ t: "sync" })); };
setInterval(resync, 5000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (ws && ws.readyState !== 1 && ws.readyState !== 0) return; resync(); } });
window.addEventListener("pageshow", resync); window.addEventListener("online", () => { try { ws?.close(); } catch {} });
// téléphone sans écran : la partie haute se réduit à une barre (petite roue + joueur) pendant les duels, et reprend toute la place pour la roue
function comboMode(s) {
  if (!document.body.classList.contains("combo")) return;
  const d = s.mini, hold = s.hold > 0;
  const wheel = ["idle", "lobby", "end", "spinning"].includes(s.stage) || hold; // la roue est grande seulement quand elle sert (tourne, attend) ; pendant un jeu elle devient petite
  const dr = s.stage === "mime" && s.mime?.draw && s.mime.step === "play" && !hold;
  const gr = s.stage === "grimace" && !hold;
  document.body.dataset.cm = gr ? "grim" : dr ? (s.mime.me ? "drawme" : "drawguess") : wheel ? "wheel" : "duel";
  const bar = document.getElementById("cbar"); if (!bar) return;
  const names = { quiz: "❓ Quiz", gage: "🎯 Gage", vote: "🗳️ Vote", mime: "🎭 Mime", grimace: "🤪 Grimace", guess: "🔎 Devinette", reveal: "🎬 Résultat", photo: "📸 Photo", tirage: "🎁 Tirage au sort", bonus: "🎁 Bonus", duel: "⚔️ Duel" };
  const title = s.stage === "mini" && d ? miniT(d).replace(/^\S+\s/, "") : (names[s.stage] || "");
  const x = d?.gx, who = x && x.tt ? (x.meTurn ? "🎯 À TOI !" : `⏳ ${esc(x.tt)} joue`) : d?.a && d?.b && s.stage === "mini" ? `${esc(d.a.split(" ")[0])} contre ${esc(d.b.split(" ")[0])}` : esc(turnName(s));
  bar.innerHTML = wheel || dr ? "" : `<b>${title}</b><span><i>${who}</i>${d && d.left != null && s.stage === "mini" ? `<em id="mit"></em>` : ""}</span>`;
}
const message = (txt) => { app.innerHTML = `<div class="phone"><h1>Balance ta Roue</h1><div class="card"><h2>${esc(txt)}</h2><button onclick="location.href='/'">Accueil</button></div></div>`; if (ws) ws.onclose = null; };
/* parties enregistrées sur cet appareil */
const games = () => { try { return JSON.parse(store.get("btr-games")) || []; } catch { return []; } };
const forget = (url) => store.set("btr-games", JSON.stringify(games().filter((g) => g.url !== url)));
const remember = (m) => {
  if (Q.get("loc")) return;
  const url = location.pathname + location.search, old = games().find((g) => g.url === url);
  if (old && old.title === titleOf(m)) return;
  store.set("btr-games", JSON.stringify([{ url, title: titleOf(m), role: m.role, date: new Date().toLocaleDateString("fr-FR"), time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) }, ...games().filter((g) => g.url !== url)].slice(0, 12)));
};
/* jauge : une bouteille de champagne qui se remplit, le bouchon saute à l'objectif */
let gScore = null, gFrom = 0, gAt = 0;
function bottle(s) {
  const pct = (n) => Math.max(0, Math.min(1, n / s.target));
  if (gScore === null) gScore = gFrom = s.score;
  else if (gScore !== s.score) { gFrom = gScore; gScore = s.score; gAt = Date.now(); }
  const age = (Date.now() - gAt) / 1000, fresh = age < 3, d = fresh ? s.score - gFrom : 0;
  const win = s.score >= s.target, left = s.target - s.score;
  const x = pct(s.score) * 10; // dix flûtes : chacune vaut un dixième de l'objectif
  return `<div class="bottle flutes ${win ? "win" : ""}" style="--late:-${fresh ? age.toFixed(2) : 9}s">
    <svg viewBox="0 0 600 108" aria-hidden="true"><defs><clipPath id="glass"><path d="M9 5C8 42 13 66 24 72C35 66 40 42 39 5Z"/></clipPath>
      <linearGradient id="champ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B8"/><stop offset=".25" stop-color="#F9D56E"/><stop offset="1" stop-color="#D38F1C"/></linearGradient></defs>
      ${Array.from({ length: 10 }, (_, i) => { const f = Math.max(0, Math.min(1, x - i)); return `<g transform="translate(${i * 61.3} 0)" class="fl ${f >= 1 ? "pleine" : f > 0 ? "encours" : ""}"><path d="M9 5C8 42 13 66 24 72C35 66 40 42 39 5Z" fill="#ffffff1c"/><g clip-path="url(#glass)"><rect class="vin" x="4" y="11" width="40" height="62" fill="url(#champ)" style="transform:scaleY(${f.toFixed(3)});transition-delay:${(i * 0.06).toFixed(2)}s"/>${f > 0.25 ? `<g class="bulles"><circle cx="19" cy="64" r="1.3"/><circle cx="26" cy="60" r="1"/><circle cx="23" cy="68" r="1.6"/></g>` : ""}</g><path d="M9 5C8 42 13 66 24 72C35 66 40 42 39 5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".9"/><ellipse cx="24" cy="5" rx="15" ry="2.2" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/><path d="M15 13C15 34 17 50 21 60" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".45"/><path d="M24 72V99" stroke="#fff" stroke-width="2.2" opacity=".85"/><ellipse cx="24" cy="101" rx="13" ry="3" fill="#ffffff40" stroke="#fff" stroke-width="1.4"/></g>`; }).join("")}
    </svg>${d ? `<b class="delta ${d < 0 ? "neg" : ""}">${d > 0 ? "+" + d : "−" + -d}</b>` : ""}
    <span class="cheer">${win ? "🥂 SANTÉ !" : left <= 5 ? `Plus que ${left} !` : ""}</span></div>`;
}
let scPrev = null, scFrom = 0, scAt = 0;
function scoreCard(s) { // score de la personne fêtée : anneau + barre dorée, version téléphone
  const pct = (n) => Math.round(Math.max(0, Math.min(1, n / s.target)) * 100);
  if (scPrev === null) scPrev = s.score;
  else if (scPrev !== s.score) { scFrom = scPrev; scPrev = s.score; scAt = Date.now(); }
  const fresh = Date.now() - scAt < 2500, from = fresh ? pct(scFrom) : pct(s.score), to = pct(s.score);
  const left = s.target - s.score, win = left <= 0, up = fresh && s.score > scFrom;
  const ticks = [25, 50, 75].map((n) => `<u style="left:${n}%"></u>`).join("");
  return `<div class="sc ${win ? "win" : ""} ${up ? "up" : ""}" style="--f:${from};--p:${to}">
    <div class="ring"><div><b>${s.score}</b><small>/ ${s.target}</small></div></div>
    <div class="sctx"><h3>🍾 Objectif champagne</h3><div class="bar"><i></i>${ticks}</div>
    <p>${win ? "🥂 SANTÉ !" : left <= 5 ? `Plus que ${left} !` : `Encore ${left} points`}</p></div></div>`;
}
const AI_PROMPT = `Tu es animateur de soirée. Prépare des contenus en français pour un jeu de soirée (une roue avec des gages et un quiz).

Réponds UNIQUEMENT avec le format ci-dessous, sans introduction, sans commentaire, sans mise en forme (pas de gras, pas de tableau, pas de numéros).

[GAGES]
un gage par ligne

[QUIZ general]
Question | Bonne réponse | Mauvaise réponse 1 | Mauvaise réponse 2 | Mauvaise réponse 3

[QUIZ sport]
...

[QUIZ cuisine]
...

[QUIZ cine]
...

Règles pour les gages : faisables sur place pendant une soirée, courts (une phrase), drôles mais corrects, sans humiliation, sans danger, sans alcool obligatoire, sans contact gênant.

Règles pour le quiz : exactement 4 réponses par question (la bonne en premier), mauvaises réponses plausibles, faits vérifiables et non ambigus, difficulté facile à moyenne, séparateur " | " uniquement.

Quantité : 30 gages et 10 questions par catégorie.

Thème / public de la soirée : anniversaire entre amis, ambiance bonne humeur`;
const AI_PACK = `[GAGES]
Mime un film célèbre en 30 secondes, les autres devinent
Parle avec un accent étranger au choix jusqu'au prochain tour de roue
Fais deviner le titre d'une chanson en la fredonnant, sans les paroles
Fais le tour de la pièce en imitant un animal choisi par l'assistance
Raconte une blague nulle en gardant ton sérieux : si quelqu'un rit, tu gagnes
Lance un toast original en l'honneur de la personne fêtée
Prononce trois fois de suite sans te tromper : Les chaussettes de l'archiduchesse sont-elles sèches ?
Fais un compliment sincère et précis à chaque personne de ta table
Danse 20 secondes sur la musique du moment comme si personne ne te regardait
Invente un slogan publicitaire pour le plat ou la boisson devant toi
Place tout le monde dans une pose ridicule pour une photo de groupe
Imite la voix d'un présentateur télé pour annoncer le prochain invité
Parle uniquement en questions pendant une minute
Raconte ton pire souvenir de vacances en le rendant le plus dramatique possible
Échange un accessoire (écharpe, lunettes, montre...) avec ton voisin jusqu'à la fin de la soirée
[QUIZ general]
Combien de jours compte une année bissextile ? | 366 | 365 | 364 | 367
Quel est le plus grand océan du monde ? | Le Pacifique | L'Atlantique | L'océan Indien | L'Arctique
Quelle est la capitale du Canada ? | Ottawa | Toronto | Montréal | Vancouver
Quel gaz les plantes absorbent-elles pour la photosynthèse ? | Le dioxyde de carbone | L'oxygène | L'azote | L'hélium
[QUIZ sport]
Combien de joueurs d'une équipe de basket sont sur le terrain en même temps ? | 5 | 6 | 7 | 4
Dans quel sport utilise-t-on un volant ? | Le badminton | Le tennis | Le squash | Le ping-pong
Quelle distance mesure un marathon ? | 42,195 km | 40 km | 21,097 km | 50 km
Quel pays a organisé la Coupe du monde de football de 1998 ? | La France | L'Italie | Le Brésil | L'Allemagne
[QUIZ cuisine]
Quel fromage utilise-t-on traditionnellement sur une pizza Margherita ? | La mozzarella | Le cheddar | Le gruyère | Le camembert
De quel pays vient le sushi ? | Le Japon | La Chine | La Corée | La Thaïlande
Quel est l'ingrédient principal du guacamole ? | L'avocat | La tomate | Le concombre | Le poivron
Quelle épice donne sa couleur jaune au curry ? | Le curcuma | Le paprika | Le safran | Le piment
[QUIZ cine]
Qui a réalisé le film Titanic ? | James Cameron | Steven Spielberg | Ridley Scott | Christopher Nolan
Quel acteur joue Jack Sparrow dans Pirates des Caraïbes ? | Johnny Depp | Brad Pitt | Orlando Bloom | Tom Cruise
Dans quel film d'animation chante-t-on Hakuna Matata ? | Le Roi lion | Aladdin | Le Livre de la jungle | Pocahontas
Quel groupe a chanté Bohemian Rhapsody ? | Queen | Les Beatles | Abba | Pink Floyd`;
function parseList(text) { // texte à sections [GAGES] / [QUIZ cat], ou JSON (export de l'appli ou liste simple)
  const out = { gages: [], quiz: [], hiddenG: [], hiddenQ: [], skipped: 0 };
  const cl = (t, n) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const addG = (t) => { t = cl(t, 240); if (t.length >= 4) out.gages.push(t); else out.skipped++; };
  const addQ = (c, a) => { const p = (Array.isArray(a) ? a : []).map((x) => cl(x, 200)).filter(Boolean); if (p.length >= 4 && p.length <= 5) out.quiz.push({ c: cl(c || "general", 30).toLowerCase(), i: p }); else out.skipped++; };
  let j = null; try { j = JSON.parse(text); } catch {}
  if (j && typeof j === "object") {
    const gs = j.myGages || j.gages || (Array.isArray(j) ? j : []);
    (Array.isArray(gs) ? gs : Object.values(gs).flat()).forEach((x) => addG(typeof x === "string" ? x : x?.text));
    const qs = j.myQuiz || j.quiz || [];
    if (Array.isArray(qs)) qs.forEach((x) => (x && x.i ? addQ(x.c, x.i) : Array.isArray(x) ? addQ("general", x) : x && x.q ? addQ(x.c, [x.q, x.good ?? x.a, ...(x.wrong || x.w || [])]) : out.skipped++));
    else Object.entries(qs).forEach(([c, a]) => (a || []).forEach((x) => addQ(c, x)));
    out.hiddenG = (j.hiddenGages || []).map((x) => cl(x, 240)); out.hiddenQ = (j.hiddenQuiz || []).map((x) => cl(x, 300));
    return out;
  }
  let mode = "g", cat = "general";
  for (let line of String(text).split(/\r?\n/)) {
    line = line.trim(); if (!line) continue;
    const h = /^[\[#*\s]*(gages?|quiz|questions?)\b\s*([\wéèêàç-]*)\s*[\]*:]*\s*$/i.exec(line);
    if (h) { mode = /^g/i.test(h[1]) ? "g" : "q"; cat = (h[2] || "general").toLowerCase(); continue; }
    line = line.replace(/^(?:[-*•]|\d+[.)])\s+/, "");
    if (line.includes("|")) { const p = line.split("|").map((x) => x.trim()).filter(Boolean); if (p.length >= 4 && p.length <= 5) addQ(cat, p); else out.skipped++; }
    else if (mode === "g") addG(line); else out.skipped++;
  }
  return out;
}
/* Mise à jour ciblée : on compare le nouvel écran à l'ancien et on ne touche qu'à ce qui a changé
   (avant, tout l'écran était reconstruit à chaque message : clignotements, photos rechargées, page qui « saute »). */
const LIVE_IDS = new Set(["mt", "qt", "mit", "gt", "s5c"]); // chronos : leur texte est écrit par les minuteries
const ACT = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL)$/;
const sameNode = (x, y) => x.nodeType === y.nodeType && (x.nodeType !== 1 || (x.tagName === y.tagName && x.id === y.id && (!ACT.test(x.tagName) || JSON.stringify(x.dataset) === JSON.stringify(y.dataset)) && (x.tagName !== "IMG" || x.getAttribute("src") === y.getAttribute("src"))));
const HANDLERS = ["onclick", "onchange", "oninput", "onkeydown", "onpointerdown", "onfocus", "onblur"];
function patchNode(x, y) {
  if (x.nodeType !== 1) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; return; }
  for (const h of HANDLERS) if (x[h] && !x.hasAttribute(h)) x[h] = null; // les actions sont rebranchées juste après
  const live = LIVE_IDS.has(x.id);
  for (const a of [...x.attributes]) if (!y.hasAttribute(a.name) && !(live && a.name === "style") && !(a.name === "open" && x.tagName === "DETAILS")) x.removeAttribute(a.name);
  for (const a of y.attributes) if (x.getAttribute(a.name) !== a.value && !(live && a.name === "class")) x.setAttribute(a.name, a.value);
  if (live || x.tagName === "CANVAS") return;
  const focus = x === document.activeElement;
  if (x.tagName === "TEXTAREA") { if (!focus) x.value = y.value; return; }
  if (x.tagName === "INPUT") { if (!focus && x.type !== "file") x.value = y.getAttribute("value") || ""; return; }
  patchKids(x, y);
  if (x.tagName === "SELECT" && !focus) x.selectedIndex = Math.max(0, [...y.options].findIndex((o) => o.hasAttribute("selected")));
}
function patchKids(a, b) {
  let x = a.firstChild;
  for (const y of [...b.childNodes]) {
    if (x && sameNode(x, y)) { const n = x.nextSibling; patchNode(x, y); x = n; continue; }
    let z = x, k = 0;
    while (z && k++ < 12 && !(sameNode(z, y) && (y.nodeType !== 1 || y.id || z.className === y.className))) z = z.nextSibling;
    if (z && k <= 12) { while (x !== z) { const n = x.nextSibling; x.remove(); x = n; } const n = z.nextSibling; patchNode(z, y); x = n; }
    else a.insertBefore(document.importNode(y, true), x);
  }
  while (x) { const n = x.nextSibling; x.remove(); x = n; }
}
function patch(el, html) {
  const t = document.createElement("template"); t.innerHTML = html;
  patchKids(el, t.content);
}
const enter = (el, k) => { if (!el || el.__k === k) return; const first = el.__k === undefined; el.__k = k; if (!first) el.animate?.([{ opacity: 0.15 }, { opacity: 1 }], { duration: 240, easing: "ease-out" }); }; // fondu court quand on change d'épreuve
/* pastille d'un joueur : son selfie, sinon son initiale sur une couleur stable */
const AVC = ["#1F6FD6", "#DB412D", "#368F3D", "#F08A24", "#0D8C82", "#C2571B", "#3E93C9", "#B8421F"];
const av = (n, p, f, c = "") => { let h = 0; for (const q of String(n)) h = (h * 31 + q.charCodeAt(0)) >>> 0; return `<span class="av ${c}">${p && f ? `<img src="/api/face?r=${code}&p=${p}&v=${f}" alt="">` : `<i style="background:${AVC[h % 8]}">${esc(String(n || "?").replace(/^[^\p{L}\p{N}]+/u, "").slice(0, 1).toUpperCase() || "★")}</i>`}</span>`; };
/* décor du plateau : bleu, défi (rouge contre bleu), vert (penalty) ou or (victoire, grimace) */
const decor = (s) => { const m = s.mini, d = s.hold > 0 ? "bleu" : s.stage === "end" || s.stage === "grimace" ? "or" : m?.kind === "pen" && m.step !== "ready" ? "vert" : m && m.step === "ready" && (m.chal || m.auto) || (s.stage === "duel" && s.duel?.step === "ready") ? "defi" : "bleu"; if (document.body.dataset.sc !== d) document.body.dataset.sc = d; };
const PROG = { gage: "gage", quiz: "quiz", mime: "mime", draw: "dessin", mini: "mini-jeu", grimace: "grimace" };
const progTxt = (c = {}) => { const l = ["gage", "quiz", "mime"].filter((k) => c[k] !== false).concat(c.draw === true ? ["draw"] : [], ["vf", "chaise", "pred", "dicton", "bac"].some((k) => c[k] !== false) ? ["mini"] : [], c.grimace !== false ? ["grimace"] : []).map((k) => PROG[k]).join(", ").replace(/, ([^,]*)$/, " ou $1"); return l.charAt(0).toUpperCase() + l.slice(1); };
const LET = "ABCD";
const sobre = (h) => h.replace(/(<span class="tag">|<h2>|<div class="qp"><p>)([^<]*)/g, (_, a, t) => a + t.replace(/(\p{Extended_Pictographic}|\uFE0F|\u200D|✖️2)\s*/gu, "")).replace(/ ([?!:;»])(?=[^<>]*<)/g, "\u00a0$1").replace(/« (?=[^<>]*<)/g, "«\u00a0"); // titres sans pictogrammes, façon antenne
const lenCls = (a, m, l) => { const n = Math.max(...[].concat(a).map((x) => String(x).length)); return n > l ? "xs" : n > m ? "sm" : ""; };
const ansTv = (ch, removed = [], good = null) => `<div class="hx ${lenCls(ch, 13, 24)}">${ch.map((c, i) => `<div class="k${i} ${removed.includes(i) || (good != null && c !== good) ? "off" : ""} ${good != null && c === good ? "good" : ""}"><span><i>${LET[i]}</i><b>${esc(c)}</b></span></div>`).join("")}</div>`;
const qTv = (q) => `<div class="qp ${lenCls(q, 62, 105)}"><h1>${esc(q)}</h1></div>`;
const ltv = (n, sub, p, f, extra = "") => `<div class="ltrow"><div class="lt">${av(n, p, f)}<div><b>${esc(n)}</b><span>${sub}</span></div></div>${extra}</div>`;
const rond = (id) => `<div class="mimetimer ring" id="${id}"></div>`;
const on = (sel, fn) => app.querySelectorAll(sel).forEach((el) => (el.onclick = () => fn(el)));

/* photo recadrée en carré et réduite avant l'envoi */
async function sendPhoto(code, key, file, api, quiet) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement("canvas"), side = Math.min(img.naturalWidth, img.naturalHeight);
    c.width = c.height = 640; // assez net pour passer en grand sur la télé
    c.getContext("2d").drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) * 0.3, side, side, 0, 0, 640, 640);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.82));
    const r = await fetch(api || `/api/photo?r=${code}&key=${key}`, { method: "POST", body: blob });
    if (!r.ok) throw 0;
    return true;
  } catch { if (!quiet) alert("Impossible d'envoyer cette photo, essaies-en une autre."); return false; }
  finally { URL.revokeObjectURL(url); }
}

/* album de la soirée : photo réduite (1280 px) avant l'envoi */
async function sendAlbum(code, auth, file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    let side = 1280, q = 0.82, blob;
    do {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", q));
      side *= 0.85; q -= 0.05;
    } while (blob.size > 390000 && side > 400);
    const r = await fetch(`/api/album?r=${code}&${auth}`, { method: "POST", body: blob });
    if (!r.ok) throw 0;
    return true;
  } catch { alert("Impossible d'envoyer cette photo, essaies-en une autre."); return false; }
  finally { URL.revokeObjectURL(url); }
}
/* sélecteur gardé hors de l'écran : un rafraîchissement ne l'annule pas pendant le choix */
function picker(multiple, done, reste) { // reste() : combien de photos sont encore permises
  const i = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", multiple, id: "albfile", hidden: true });
  i.onchange = async () => {
    const all = [...i.files], l = all.slice(0, reste ? Math.max(0, reste()) : all.length), msg = (t) => { let e = document.getElementById("envoi"); if (!t) return e?.remove(); if (!e) { e = Object.assign(document.createElement("div"), { id: "envoi" }); document.body.append(e); } e.textContent = t; };
    let ok = 0; for (const f of l) { msg(`Envoi de la photo ${ok + 1} sur ${l.length}…`); if (!(await done(f))) break; ok++; }
    i.value = ""; if (ok) { msg(`✅ ${ok} photo${ok > 1 ? "s" : ""} envoyée${ok > 1 ? "s" : ""}${all.length > l.length ? ` (${l.length} au maximum)` : ""}`); setTimeout(() => msg(""), 3500); } else msg("");
  };
  document.body.append(i);
  return i;
}
const picUrl = (code, key, id) => `/api/album?r=${code}&id=${id}&key=${key}`;

const clock = (ms) => { const t = Math.ceil(ms / 1000); return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
/* décompte affiché sur les téléphones */
setInterval(() => document.querySelectorAll("[data-end]").forEach((el) => {
  const left = +el.dataset.end - Date.now();
  el.textContent = left > 0 ? clock(left) : "⏰ C'est l'heure !";
}), 500);
const pauseClock = (p) => `<p class="big-code" data-end="${Date.now() + p.left}">${p.left > 0 ? clock(p.left) : "⏰ C'est l'heure !"}</p>`;

/* ---------- Accueil ---------- */
const MODE_INFO = {
  anniv: "Pour une personne fêtée : les invités écrivent des souvenirs et des gages. Elle devine qui a écrit quoi : c'est elle qui gagne ou perd des points.",
  evg: "Pour un EVG / EVJF : mêmes souvenirs et gages, version déjantée. Le ou la futur(e) marié(e) devine les auteurs et gagne ou perd des points.",
  teams: "2 à 4 équipes. Au mime et au dessin, ton équipe doit trouver ton mot, sinon les autres peuvent le voler. Au quiz, un capitaine répond pour l'équipe (il change à chaque fois), les autres le conseillent. Tous les points vont à l'équipe.",
  minis: "Partie spéciale mini-jeux : la roue ne propose que des jeux face à face (calcul, quiz, vrai/faux, penalty, réflexe, tape-tape, pierre-feuille-ciseaux). Le joueur choisit son adversaire. Pour s'amuser sans gages.",
  solo: "Chacun pour sa peau. Rien à écrire : gages et quiz de l'appli, classement individuel.",
};
function home() {
  let mode = "anniv";
  const phone = matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) < 700;
  app.innerHTML = `<div class="phone home2">
    <img class="logo" src="/img/logo.jpg" alt="Balance ta Roue">
    <div class="homenav"><button data-h="new" class="on">Créer</button><button data-h="join">Rejoindre</button><button data-h="tv">Écran télé</button></div>
    <section data-s="new">
    ${games().length ? `<div class="card mine"><h2>Mes parties</h2>${games().map((g) => `<div class="row item"><button class="alt" data-go="${esc(g.url)}">${esc(g.title)}<br><small>${{ tv: "Écran télé", a: "Animateur", x: "Personne fêtée", p: "Invité" }[g.role] || ""} · ${esc(g.date)}${g.time ? " à " + esc(g.time) : ""}</small></button><button class="alt del" data-rm="${esc(g.url)}">✕</button></div>`).join("")}</div>` : ""}
    <h2 class="stp">À quoi on joue ?</h2>
      <div class="modes"><button class="k0" data-m="anniv"><i>🎂</i>Anniversaire</button><button class="k4" data-m="evg"><i>🔥</i>EVG / EVJF</button><button class="k1" data-m="teams"><i>👥</i>Équipes</button><button class="k3" data-m="solo"><i>🙋</i>Solo</button><button class="k2" data-m="minis"><i>🎮</i>Mini-jeux</button></div>
      <div id="newform" hidden><div class="card"><h2 id="modename"></h2><p class="sub" id="modeinfo"></p>
      <select id="nt" hidden><option value="2">2 équipes : rouge et bleue</option><option value="3">3 équipes</option><option value="4">4 équipes</option></select>
      <input id="name" maxlength="30" placeholder="Prénom de la personne fêtée">
      <label class="file" id="photolbl">📷 Photo pour le centre de la roue (facultatif)<input id="photo" type="file" accept="image/*"></label>
      <select id="target"><option value="15">Partie courte : 15 points</option><option value="20" selected>Normale : 20 points</option><option value="30">Longue : 30 points</option><option value="custom">Autre nombre de points…</option></select>
      <input id="targetc" type="number" min="5" max="100" inputmode="numeric" placeholder="Nombre de points (5 à 100)" hidden>
      <select id="style"><option value="fete">Musique : tubes de fête</option><option value="gims">Gims et Sexion d'Assaut</option><option value="rapold">Rap old school (80-90-2000)</option><option value="vrac">Un peu de tout (vrac)</option><option value="disco">Disco funk</option><option value="annees80">Années 80</option><option value="annees2000">Années 2000</option><option value="latino">Latino</option></select></div>
      <h2 class="stp">Où sont les joueurs ?</h2>
      <div class="faron"><button class="alt on" data-far="0">🏠 Tous ensemble<small>Dans la même pièce</small></button><button class="alt" data-far="1">🌍 Certains à distance<small>En visio, dans une autre maison</small></button></div>
      <h2 class="stp">Où s'affiche la roue ?</h2>
      ${phone ? `<button class="big two" id="gom">Sur une télé<small>J'anime avec ce téléphone, la roue est sur un autre écran</small></button>
      <button class="big two" id="go">Sans télé<small>Tout se passe sur les téléphones</small></button>`
      : `<button class="big two" id="go">Sur cet écran<small>Cet appareil affiche la roue</small></button>
      <button class="big two" id="gom">Sur un autre écran<small>J'anime depuis cet appareil</small></button>`}</div>
    </section>
    <section data-s="join" hidden><div class="card"><h2>Rejoindre une partie</h2><p class="sub">Scanne le QR code de l'écran, ou tape le code de la partie.</p><input id="code" class="bigin" maxlength="5" placeholder="CODE" autocapitalize="characters" autocomplete="off"><button class="big" id="join">Entrer</button></div></section>
    <section data-s="tv" hidden>
    <div class="card"><h2>Cet appareil est la télé</h2><p class="sub">Fire Stick, rétroprojecteur, PC : un code à 4 chiffres s'affiche. Tape-le sur ton téléphone d'animateur.</p><button class="big" id="waitscreen">Écran en attente</button><p class="sub">Adresse courte : <b>balance-ta-roue.dam-cigogne.workers.dev/ecran</b></p></div>
    <div class="card"><h2>Afficher une partie ici</h2><p class="sub">Tape les codes du téléphone animateur.</p><input id="scode" maxlength="5" placeholder="Code de la partie" autocapitalize="characters"><input id="spin4" maxlength="4" inputmode="numeric" placeholder="Code écran (4 chiffres)"><button class="alt" id="screen">Afficher</button></div>
    <div class="card"><h2>Appli Android</h2><p class="sub">Fire Stick, télé, tablette : appli « Downloader », puis tape <b>${location.host}/apk</b></p><a class="apple" href="/apk">Télécharger l'APK</a></div></section>
    ${verHtml()}</div>`;
  on("[data-h]", (b) => { app.querySelectorAll("[data-h]").forEach((x) => x.classList.toggle("on", x === b)); app.querySelectorAll("[data-s]").forEach((x) => (x.hidden = x.dataset.s !== b.dataset.h)); scrollTo(0, 0); });
  bindVer();
  app.querySelector("#modeinfo").textContent = MODE_INFO.anniv;
  let far = false; on("[data-far]", (b) => { far = b.dataset.far === "1"; app.querySelectorAll("[data-far]").forEach((x) => x.classList.toggle("on", x === b)); });
  on("[data-m]", (b) => {
    mode = b.dataset.m; document.body.dataset.theme = mode === "minis" ? "solo" : mode;
    app.querySelector("#modeinfo").textContent = MODE_INFO[mode]; app.querySelector("#modename").textContent = { anniv: "Anniversaire", evg: "EVG / EVJF", teams: "Équipes", solo: "Solo", minis: "Mini-jeux" }[mode]; app.querySelector("#newform").hidden = false;
    app.querySelectorAll("[data-m]").forEach((x) => x.classList.toggle("on", x === b));
    const grp = mode === "teams" || mode === "solo" || mode === "minis";
    app.querySelector("#nt").hidden = mode !== "teams";
    app.querySelector("#photolbl").hidden = grp;
    app.querySelector("#name").placeholder = grp ? "Nom de la soirée (facultatif)" : "Prénom de la personne fêtée";
    app.querySelector("#name").value = "";
  });
  on("[data-go]", (b) => (location.href = b.dataset.go));
  on("[data-rm]", (b) => { if (confirm("Retirer cette partie de la liste ?")) { forget(b.dataset.rm); home(); } });
  on("#screen", async (btn) => {
    const c = app.querySelector("#scode").value.trim().toUpperCase(), pin = app.querySelector("#spin4").value.trim();
    if (c.length !== 5 || pin.length !== 4) return;
    try {
      const r = await (await fetch("/api/screen", { method: "POST", body: JSON.stringify({ code: c, pin }) })).json();
      if (!r.tvKey) { btn.textContent = r.error || "Erreur, réessayer"; return; }
      store.set("btr-tv-" + c, r.tvKey);
      location.href = `/?tv=${c}`;
    } catch { btn.textContent = "Erreur, réessayer"; }
  });
  on("#waitscreen", () => (location.href = "/?wait=1"));
  on("#join", () => { const c = app.querySelector("#code").value.trim().toUpperCase(); if (c.length === 5) location.href = `/?r=${c}`; });
  // « Lancer sur cet écran » depuis un téléphone = on joue sur le téléphone : mode sans écran automatique ; « écran sur un autre appareil » = mode avec écran
  const phoneGo = (btn) => btn.id === "go" && phone;
  app.querySelector("#target")?.addEventListener("change", (e) => { const c = app.querySelector("#targetc"); c.hidden = e.target.value !== "custom"; if (!c.hidden) c.focus(); });
    on("#go,#gom", async (btn) => {
    const name = app.querySelector("#name").value.trim();
    if (!name && mode !== "teams" && mode !== "solo" && mode !== "minis") return app.querySelector("#name").focus();
    btn.disabled = true;
    try {
      const r = await (await fetch("/api/create", { method: "POST", body: JSON.stringify({ mem: (() => { let m = store.get("btr-mem"); if (!m) { m = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => "abcdefghijklmnopqrstuvwxyz0123456789"[x % 36]).join(""); store.set("btr-mem", m); } return m; })(), mode: mode === "minis" ? "solo" : mode, minis: mode === "minis", name, teams: app.querySelector("#nt").value, noscreen: phoneGo(btn), far, target: (() => { const v = app.querySelector("#target").value; return v === "custom" ? Math.min(100, Math.max(5, parseInt(app.querySelector("#targetc").value, 10) || 20)) : v; })(), style: app.querySelector("#style").value }) })).json();
      if (!r.code) throw 0;
      store.set("btr-tv-" + r.code, r.tvKey);
      const file = (mode === "teams" || mode === "solo" || mode === "minis" ? null : app.querySelector("#photo").files[0]);
      if (file) await sendPhoto(r.code, r.tvKey, file);
      location.href = btn.id === "gom" || phoneGo(btn) ? `/?r=${r.code}&a=${r.aKey}` : `/?tv=${r.code}`;
    } catch { btn.disabled = false; btn.textContent = "Erreur, réessayer"; }
  });
}

/* ---------- Invité ---------- */
const CHALMARK = "<!--defi-->";
/* vidéo en direct : chargée seulement si la partie est « à distance » */
let visP = null;
const vdiagTxt = () => { const d = window.__vdiag; return !d || Date.now() - d.at > 20000 ? "" : `Écran : ${d.ips} images/s, retard ajouté ${(d.ms / 1000).toFixed(1).replace(".", ",")} s${d.eco ? " · image allégée" : ""}`; };
const visio = (s, moi, droit, ice, rendu) => {
  visio.s = s; if (!s?.far && !window.Visio) return;
  const e = { send, moi, droit, ice, rendu, ecran: moi() === "tv" };
  if (window.Visio) { window.Visio.init(e); return window.Visio.etat(s); }
  visP ||= new Promise((ok, ko) => document.head.append(Object.assign(document.createElement("script"), { src: "/visio.js?v=" + APP_VERSION, onload: ok, onerror: ko }))).then(() => { window.Visio.init(e); window.Visio.etat(visio.s); rendu?.(); }).catch(() => { visP = null; });
};
function visInv(m, guest = visInv) { // l'animateur m'invite en vidéo : grande fenêtre, jamais pendant une épreuve
  const e = document.getElementById("visinv"), veut = m.vidOk && !window.Visio?.on && m.vidn > (guest.vidn || 0), calme = ["lobby", "idle", "end"].includes(m.stage);
  if (!m.vidOk || window.Visio?.on) e?.remove();
  else if (veut && calme && !e && window.Visio) {
    const d = Object.assign(document.createElement("div"), { id: "visinv", className: "visfen" }), h = (m.vids || []).find((v) => v.id === "*")?.n, n = h && h !== "Animateur" ? h.split(" ")[0] : "L'animateur";
    d.innerHTML = `<div class="card"><h2>📹 ${esc(n)} t'invite en vidéo</h2><p class="sub">Ton téléphone va te demander la caméra et le micro : touche « Autoriser ».</p><button class="big">Rejoindre la vidéo</button><button class="alt">Pas maintenant</button></div>`; document.body.append(d);
    const vu = () => { guest.vidn = S?.vidn || m.vidn; d.remove(); }, [ok, non] = d.querySelectorAll("button"); ok.onclick = () => { vu(); window.Visio.demarre(); }; non.onclick = () => { vu(); send({ t: "vidno" }); };
  }
}
const visBtn = (s, ok) => !ok || !s.far || window.Visio?.on ? "" : (() => { const n = (s.vids || []).map((v) => v.id === "*" && v.n === "Animateur" ? "l'animateur" : v.n.split(" ")[0]), plein = n.length >= 4; return `<button class="hot" id="visbtn" ${plein ? "disabled" : ""}>📹 ${plein ? "Vidéo complète (4 maisons)" : n.length ? `Rejoindre ${esc(n.join(", "))} en vidéo` : "Activer ma caméra"}</button>`; })();
/* joueur à distance (visio, autre maison) : le son de la partie sort aussi de son téléphone */
const distWant = (code) => (S?.son === true || S?.son === false ? S.son : store.get("btr-dist-" + code) === "1"); // choix de l'animateur ou du joueur
const distWin = () => { try { const w = document.getElementById("distfr")?.contentWindow; return w?.__startShow ? w : null; } catch { return null; } };
function distSync(code) {
  let f = document.getElementById("distfr"), b = document.getElementById("distbar");
  if (!distWant(code)) { f?.remove(); b?.remove(); return; }
  if (!f) { f = Object.assign(document.createElement("iframe"), { id: "distfr", src: `/?spk=${code}&dist=1&loc=1`, title: "Son", tabIndex: -1 }); f.setAttribute("aria-hidden", "true"); f.allow = "autoplay"; document.body.append(f); }
  const on = !!distWin()?.__started?.();
  let coupe = false; try { coupe = on && distWin().__sonOk?.() === false; } catch {} distSync.n = coupe ? (distSync.n || 0) + 1 : 0;
  if (distSync.n > 4) { if (!b) document.body.append((b = Object.assign(document.createElement("div"), { id: "distbar" }))); b.textContent = "🔇 Son coupé (appel, visio ?) · Touche l'écran"; return; }
  if (on) b?.remove(); else if (!b) document.body.append(Object.assign(document.createElement("div"), { id: "distbar", textContent: "🔊 Touche l'écran pour lancer le son" }));
}
const distKick = () => { const w = distWin(); if (!w) return; try { if (!w.__started()) w.__startShow(); w.__wake?.(); } catch {} }; // le téléphone n'autorise le son que pendant un appui
function guest(code) {
  const embed = Q.get("embed"), aDist = !embed && !Q.get("ov");
  if (aDist && Q.get("son") && store.get("btr-dist-" + code) === null) store.set("btr-dist-" + code, "1"); // lien « à distance » : le son est prévu d'office
  if (aDist) { for (const ev of ["click", "touchend"]) document.addEventListener(ev, distKick, true); setInterval(() => { if (!S?.stage || !joined) return; if (S.son === null && store.get("btr-dist-" + code) === "1") send({ t: "mysnd", on: true }); else if (typeof S.son === "boolean") store.set("btr-dist-" + code, S.son ? "1" : "0"); distSync(code); }, 700); }
  if (Q.get("ov")) { document.body.classList.add("ovp"); for (const ev of ["click", "touchend"]) document.addEventListener(ev, () => { try { window.parent !== window && window.parent.__kick?.(); } catch {} }, true); } // écran joueur ouvert depuis le téléphone animateur
  let app = document.getElementById("app"); // devient la moitié basse quand la roue s'affiche en haut (sans télé)
  let tvFeed = null, tvPrev = null;
  const setupCombo = () => { // roue en haut, jeu en bas : une seule page, une seule connexion
    const root = document.getElementById("app");
    document.body.classList.add("combo");
    document.body.classList.add("viewer"); root.innerHTML = `<div id="ctop"></div><div id="cbar"></div><div id="cbot"></div>`;
    app = root.querySelector("#cbot");
    tvFeed = tv(code, root.querySelector("#ctop"), "", true);
    // petite icône photo en haut à gauche : ta photo de jeu ou une photo pour le diaporama (plus de place pour le jeu)
    const fab = Object.assign(document.createElement("button"), { id: "photofab", className: "alt", textContent: "📷" });
    const pop = Object.assign(document.createElement("div"), { id: "photopop", hidden: true });
    pop.innerHTML = `<div class="cbox"><h2>📷 Photos</h2><p class="sub">🤳 Ta photo pour la roue</p><div class="row"><button class="alt" data-ph="selfie">📷 Selfie</button><button class="alt" data-ph="gal">🖼️ Galerie</button></div><p class="sub">📸 Une photo pour le diaporama de la soirée</p><button class="alt" data-ph="pic">Envoyer une photo</button><button data-ph="x">Fermer</button></div>`;
    document.body.append(fab, pop);
    fab.onclick = () => { pop.hidden = false; };
    pop.onclick = (e) => { const k = e.target.dataset?.ph; if (e.target === pop || k) pop.hidden = true; if (k === "selfie") selfie.click(); else if (k === "gal") gallery.click(); else if (k === "pic") pick.click(); };
  };
  if (embed) document.body.classList.add("embed");
  const who = { first: store.get("btr-first") || "", last: store.get("btr-last") || "" };
  let kind = "anec", draft = "", flash = "", asked = false, joined = !!store.get("btr-in-" + code);
  const pick = picker(true, (f) => sendAlbum(code, "t=" + encodeURIComponent(token), f), () => (S?.picMax || 3) - (S?.pics || 0));
  const selfie = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", hidden: true });
  const gallery = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", hidden: true });
  selfie.setAttribute("capture", "user");
  let pendingFace = null; // photo choisie dans le formulaire d'inscription (envoyée juste après l'entrée dans la partie)
  for (const i of [selfie, gallery]) { i.onchange = async () => { if (i.files[0] && !joined) { pendingFace = i.files[0]; i.value = ""; const st = document.getElementById("facest"); if (st) { st.textContent = "✅ Selfie prêt !"; st.classList.add("ok"); } document.getElementById("in")?.removeAttribute("disabled"); return; } if (i.files[0]) await sendPhoto(code, "", i.files[0], `/api/face?r=${code}&t=${encodeURIComponent(token)}`); i.value = ""; }; document.body.append(i); }
  const render = () => {
    window.__render = render;
    { // on tape dans un champ (dicton, quiz, calcul…) : on ne reconstruit pas la page tant que l'épreuve ne change pas, sinon le clavier se ferme et le champ saute
      const ae = document.activeElement, sk = `${S.stage}|${S.mini?.kind || ""}|${S.mini?.step || ""}|${S.mini?.rd ?? ""}|${S.quiz?.step || ""}|${S.quiz?.cur ?? ""}|${S.duel?.step || ""}|${S.mime?.step || ""}|${!!S.mime?.iFound}|${S.hold > 0}|${!!S.mini?.meOk}`;
      { const bs = document.getElementById("bstat"); if (bs && S.mini?.type === "bac") { const h = bacEtat(S.mini); if (bs.dataset.h !== h) { bs.dataset.h = h; bs.innerHTML = h; } } }
      { const ds = document.getElementById("dstat"); if (ds && S.mini?.type === "dicton" && S.mini.step === "play") { const h = dictEtat(S.mini), q = document.getElementById("dphrase"), t = S.mini.meTxt || S.mini.text; if (ds.dataset.h !== h) { ds.dataset.h = h; ds.innerHTML = h; } if (q && q.textContent !== t) q.textContent = t; } } // un mot juste s'affiche tout de suite, clavier ouvert
      { const ms = document.getElementById("mstat"); if (ms && S.mime) { const h = mimeEtat(S.mime); if (ms.dataset.h !== h) { ms.dataset.h = h; ms.innerHTML = h; } } } // la réponse du jeu s'affiche tout de suite, sans toucher au champ (le clavier reste ouvert)
      const typing = ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && ae.type !== "file" && app.contains(ae);
      if (typing && sk === window.__sk) { window.__pend = true; return; }
      window.__sk = sk;
    }
    if (penDown && Date.now() - penAt < 4000) { window.__pend = true; return; } // le doigt dessine : on ne remplace pas le canvas en plein trait
    const s = S;
    let body = "";
    if (s.hold > 0) body = `<div class="card"><h2>La roue s'arrête…</h2><p class="sub">Regarde l'écran</p></div>`;
    else if (s.grim) body = grimPhone(s);
    else if (s.mini) body = miniPhone(s.mini, s, false);
    else if (s.quiz) body = quizPhone(s.quiz);
    else if (s.mime) body = mimePhone(s.mime, false);
    else if (s.duel) body = duelPhone(s.duel, s.duel.side || "opp", s.duel.oppName);
    else if (s.stage === "bonus" && s.myTurn && s.jokerOthers) body = jokerCard(s);
    else if (s.stage === "vote" && s.myTurn) body = `<div class="card"><h2>🎯 À toi de faire le gage !</h2>${s.gt ? `<div class="mimetimer sm" id="gt"></div>` : ""}<p class="sub">${esc(s.text)}</p><p class="sub">Les autres votent.</p></div>`;
    else if (s.stage === "vote") body = `<div class="card"><h2>${esc(turnName(s))} fait le gage</h2>${s.gt ? `<div class="mimetimer sm" id="gt"></div>` : ""}<p class="sub">${esc(s.text)}</p><div class="row votes${s.voted == null ? "" : " fait"}"><button class="${s.voted === true ? "on" : ""}" data-v="1">👍 OK</button><button class="hot ${s.voted === false ? "on" : ""}" data-v="0">👎 Pas OK</button></div><p class="sub votefait">${s.voted == null ? "Touche ton vote" : `Ton vote : <b>${s.voted ? "OK" : "Pas OK"}</b>. Tu peux encore changer.`}</p></div>`;
    else if (s.stage === "tirage") body = s.tir?.me ? `<div class="card"><h2>⚡ C'est toi !</h2><p class="sub">La boîte t'a choisi pour défier ${esc(s.name)}. Choisis le jeu : +2 au gagnant, −2 au perdant.</p><button class="big" id="tgo">Choisir le jeu</button></div>` : `<div class="card"><h2>⚡ Défi !</h2><p class="sub">${s.tir?.vu && s.tir.win ? `${esc(s.tir.win.name)} va défier ${esc(s.name)}.` : `Qui va défier ${esc(s.name)} ? La boîte choisit…`}</p></div>`;
    else if (s.stage === "photo") body = `<div class="card"><h2>📸 Photos mystère !</h2>${s.phs?.length ? `<div class="trio mini">${s.phs.map((p, i) => `<figure style="--i:${i}"><img src="/api/album?r=${code}&id=${p.id}&t=${encodeURIComponent(store.get("btr-token") || "")}" alt=""><figcaption>${esc(p.name)}</figcaption></figure>`).join("")}</div>` : `<p class="sub">Regarde l'écran 👀</p>`}</div>`;
    else if (s.stage === "end") body = `<div class="ct">${av(s.me, s.mePid, s.myFace, "xl")}<h2>${s.rk === 1 || (s.team && s.team.score > 0 && s.team.score === s.score) ? "Victoire !" : "Partie terminée"}</h2><p class="sub">${s.team ? `L'équipe ${esc(s.team.name)} finit avec ${s.team.score} point${s.team.score > 1 ? "s" : ""}.` : s.rk ? `Tu finis ${s.rk === 1 ? "1er" : s.rk + "e"} sur ${s.np}` : "Regarde l'écran !"}</p></div>`;
    else if (s.anec && s.gage) body = `<div class="card done"><div class="bigico">🎉</div><h2>Tu as tout balancé !</h2><p class="sub">Ton souvenir et ton gage sont dans la roue.<br>Garde ton téléphone sur toi : c'est votre vote qui décide si un gage est réussi !</p></div>`;
    else {
      if (kind === "anec" ? s.anec : s.gage) kind = s.anec ? "gage" : "anec";
      const tile = (k, ico, label, ok) => `<button class="tile ${kind === k ? "on" : ""}" data-k="${k}" ${ok ? "disabled" : ""}><span>${ok ? "✅" : ico}</span>${label}<small>${ok ? "envoyé" : "à écrire"}</small></button>`;
      const grp = GROUP(s);
      if (s.bankOnly) body = s.myTurn || (s.rulesOpen && s.stage !== "lobby") ? "" : `<div class="ct wait">${s.stage !== "lobby" && s.turn ? av(s.turn.name, s.turn.pid, s.turn.face, "xl") : ""}<h2>${s.stage === "lobby" ? "Tu es dans la partie !" : s.stage === "spinning" ? "La roue tourne…" : `Au tour de ${esc(turnName(s))}`}</h2><p class="sub">${s.stage === "lobby" ? "Elle va bientôt commencer. Garde ton téléphone ouvert." : s.canChal ? "En attendant, tu peux lancer un défi." : "Garde ton téléphone ouvert."}</p></div>`;
      else body = `<div class="row">${tile("anec", "💬", "Souvenir", s.anec)}${tile("gage", "🎯", "Gage", s.gage)}</div>
      <div class="card"><h2>${kind === "anec" ? (grp ? "Une anecdote ou un secret sur un invité" : `Ta rencontre avec ${esc(s.name)}, ou un souvenir`) : (grp ? "Donne un gage à un invité" : `Donne un gage à ${esc(s.name)}`)}</h2>
        <p class="sub">${kind === "anec" ? (grp ? "Une histoire drôle, un souvenir de groupe, un truc sur toi ou sur un autre. Sans te nommer !" : `Raconte une anecdote croustillante sur ta rencontre avec ${esc(s.name)}, ou un souvenir que vous avez en commun. Donne assez de détails pour que ce soit drôle, mais pas trop : ${esc(s.name)} doit chercher qui a écrit ça, sans deviner trop facilement. Pas de prénom ni de nom dans ton texte !`) : (grp ? "Malin et faisable ici, maintenant." : `Écris un gage que ${esc(s.name)} peut faire dès aujourd'hui, pendant la journée ou la soirée : faisable sur place, drôle mais correct (rien d'humiliant, de dangereux ni de gênant). Ton nom et ta photo s'afficheront avec ton gage.`)}</p>
        ${kind === "gage" ? `<select id="idea"><option value="">💡 Besoin d'une idée ?</option>${IDEAS.map((i) => `<option>${esc(i)}</option>`).join("")}</select>` : ""}
        <textarea id="txt" maxlength="240" placeholder="${kind === "anec" ? (grp ? "Écris ici…" : "Ex. : La première fois qu'on s'est vus, il y a eu un truc improbable avec un gâteau…") : (grp ? "Écris ici…" : "Ex. : Chanter un refrain en changeant les paroles avec le prénom de chaque invité")}">${esc(draft)}</textarea>
        <button id="add">Glisser dans la roue</button><div class="toast">${flash}</div></div>`;
    }
    if (s.noscreen && s.stage === "lobby") body = body + `<p class="sub" style="margin:6px 12px">💡 Sans télé, ton téléphone fait la télé : la roue en haut, ton jeu en bas.</p>`;
    if (s.stage !== "end" && s.stage !== "grimace" && !s.duel && !s.mime && !s.quiz) body += GROUP(s) ? (s.stage === "lobby" || s.stage === "idle") && !(s.myTurn && s.stage === "idle") && !s.rulesOpen ? `<button class="alt picbtn" id="sendpic" ${s.pics >= s.picMax ? "disabled" : ""}>📷 ${s.pics ? `Photos envoyées : ${s.pics} sur ${s.picMax}` : "Envoyer une photo de la soirée"}</button>` : "" : `<div class="card piccard"><h2>📸 ${s.pics >= 3 ? "3 photos envoyées ✅" : s.pics ? `${s.pics} photo${s.pics > 1 ? "s" : ""} envoyée${s.pics > 1 ? "s" : ""} ✅ (3 max)` : GROUP(s) ? "Une photo de la soirée ?" : `Une photo avec ${esc(s.name)} ?`}</h2><p class="sub">${GROUP(s) ? "Elle pourra passer en grand pendant la soirée." : `Des photos insolites ou drôles de ${esc(s.name)} : 3 au maximum. Elles seront dévoilées par surprise pendant la soirée.`}</p><button class="alt" id="sendpic" ${s.pics >= 3 ? "disabled" : ""}>${s.pics ? `➕ Ajouter (encore ${3 - s.pics})` : "Choisir mes 3 photos d'un coup"}</button></div>`;
    let top = "";
    const live = s.noscreen && s.stage !== "lobby" && s.stage !== "end" ? `<div class="card live"><h2>📺 En direct</h2>${s.turn ? `<p class="sub">🎯 Au tour de <b>${esc(s.turn.name)}</b>${s.turn.teamName ? " · " + s.turn.teamName : ""}</p>` : ""}${s.live ? `<p class="quote">${s.live.kind === "gage" ? "🎯" : s.live.kind === "anec" ? "💬" : "🃏"} ${esc(s.live.text || "Joker !")}</p>${s.live.result ? `<p class="sub">${s.live.result.ok === false ? "❌ Raté" : "✅ Réussi"}${s.live.author ? " · c'était " + esc(s.live.author) : ""}</p>` : s.stage === "guess" ? `<p class="sub">Qui a écrit ça ? 🤔</p>` : ""}` : s.stage === "spinning" ? `<p class="sub">🎡 La roue tourne…</p>` : ""}${s.board ? boardHtml(s) : ""}</div>` : "";
    const faceCard = !GROUP(s) ? (s.stage === "lobby" || (s.stage === "idle" && !s.myFace) ? `<div class="card selfc"><h2>${s.myFace ? "Ton selfie est prêt ✅" : "🤳 Ton selfie pour le grand écran"}</h2>${s.myFace ? "" : `<p class="sub">Il s'affiche en grand si ${esc(s.name)} te démasque.</p>`}<div class="row"><button class="alt" id="selfie">${s.myFace ? "Le refaire" : "📷 Selfie"}</button><button class="alt" id="gal">🖼️ Galerie</button></div></div>` : "") : GROUP(s) && s.myFace && s.stage === "lobby" ? `<div class="row facerow"><button class="alt" id="selfie">Refaire mon selfie</button><button class="alt" id="gal">Galerie</button></div>` : GROUP(s) && !s.myFace && s.stage !== "end" && !s.duel && !s.mime && !s.quiz ? `<div class="card facecard"><h2>🤳 ${s.myFace ? "Ta photo est dans la roue ✅" : "Ta photo pour la roue"}</h2><p class="sub">Elle apparaît au centre de la roue quand c'est ton tour.</p><div class="row"><button class="alt" id="selfie">📷 Selfie</button><button class="alt" id="gal">🖼️ Galerie</button></div></div>` : "";
    if (s.rulesOpen && s.stage !== "lobby" && s.stage !== "end") top = Q.get("ov") ? `<div class="card pnl"><h2>Les règles d'abord</h2><p class="sub">Explique-les à tout le monde, puis touche « Commencer la partie » en haut.</p><button class="alt" id="ovrules">Voir les règles</button></div>` : `<div class="card pnl"><h2>Les règles</h2><p class="sub">L'animateur les explique. La roue démarre juste après.</p><button class="alt" id="myrules">Voir les règles</button></div>`;
    else if (s.myTurn && s.stage === "idle") top = `<div class="ct myturn">${av(s.me, s.turn?.pid, s.myFace, "xl")}<h2>À toi de jouer</h2></div><button class="big" id="gspin">Tourner la roue</button>`;
    else if (s.myTurn && s.stage === "spinning") top = `<button class="buzz" id="gstop">STOP</button>`;
    else if (s.myTurn && s.stage === "guess") top = `<div class="card"><h2>🎤 Qui a écrit ça ?</h2><p class="sub">Dis-le à voix haute, l'animateur valide.</p></div>`;
    else if (s.turn && !["lobby", "end", "idle", "spinning"].includes(s.stage)) top = `<p class="sub turnline">Au tour de <b>${esc(s.turn.name)}</b>${s.turn.teamName ? " · " + s.turn.teamName : ""}</p>`;
    if (s.stage === "lobby" && s.teams) top = `<div class="card"><h2>Ton équipe</h2><div class="row">${s.teams.map((t, i) => `<button class="alt ${s.team.i === i ? "on" : ""}" style="--c:${t.color}" data-tm="${i}">${t.ico} ${t.name}</button>`).join("")}</div><p class="sub">${(() => { const l = (s.board[s.team.i]?.mb || []).filter((x) => x.p !== s.mePid).map((x) => esc(prenom(x.n))); return l.length ? `Avec toi : ${l.join(", ")}` : "Tu es seul dans cette équipe pour l'instant."; })()}</p></div>`;
    if (s.nat && (s.stage === "lobby" || s.stage === "idle") && !s.myTurn && !s.rulesOpen && microPossible()) { if (!vIdx) voixIndex().then(render, () => {}); else if (!nomConnu(s.me)) body = `<div class="card nomcard"><h2>${s.nomv?.[nomCle(s.me)] ? "Ton nom est enregistré ✅" : `Je ne connais pas « ${esc(prenom(s.me))} »`}</h2><p class="sub">${s.nomv?.[nomCle(s.me)] ? "Le présentateur t'appellera avec ta voix." : "Dis-le toi-même : le présentateur t'appellera avec ta voix. C'est facultatif."}</p><button class="${s.nomv?.[nomCle(s.me)] ? "alt" : "hot"}" id="nommic">🎤 ${s.nomv?.[nomCle(s.me)] ? "Le redire" : "Dire mon nom"}</button></div>` + body; }
    body = top + CHALMARK + live + (s.stage === "lobby" || s.stage === "idle" ? faceCard : "") + body
      
      + (s.stage === "lobby" && !Q.get("ov") ? `<button class="alt" id="leave">🚪 Je ne joue pas (je reste spectateur ou animateur)</button>` : "");
    if (GROUP(s) && !s.myFace && !embed && s.stage !== "end" && !s.rulesOpen) body = `<div class="card facecard facegate"><h2>🤳 Ton selfie pour jouer</h2><p class="sub">Il est obligatoire : ta tête apparaît au centre de la roue quand c'est ton tour. Fais une belle tête !</p><button class="big" id="selfie">📷 Prendre mon selfie</button><button class="alt" id="gal">🖼️ Ou choisir dans la galerie</button></div>` + (s.stage === "lobby" && !Q.get("ov") ? `<button class="alt" id="leave">🚪 Je ne joue pas (je reste spectateur ou animateur)</button>` : ""); // selfie obligatoire : rien d'autre tant qu'il n'est pas envoyé
    if (aDist && s.vidOk) { const v = visBtn(s, true); if (v) body = s.stage === "lobby" || s.stage === "idle" || s.stage === "end" ? v + body : body + v; }
    if (aDist && s.far) body += distWant(code) ? `<button class="alt" id="distbtn">🔊 Son activé sur mon téléphone · Couper</button>` : `<button class="alt" id="distbtn">🔇 Activer le son sur mon téléphone</button>`;
    body += `<button class="alt" id="seetv"${""}>Voir l'écran sur mon téléphone</button><div class="react">${REACTS.map((e, i) => `<button class="alt" data-r="${i}">${e}</button>`).join("")}</div>`;
    const focused = document.activeElement?.id === "txt";
    document.body.classList.toggle("ns", !!s.noscreen);
    decor(s);
    patch(app, `<div class="phone play"><div class="who">${av(s.me, s.mePid, s.myFace)}<b>${esc(s.me)}</b>${s.rk && s.stage !== "lobby" ? `<span>${s.rk === 1 ? "1er" : s.rk + "e"} sur ${s.np}</span>` : s.team && s.stage !== "lobby" ? `<span>Équipe ${esc(s.team.name)}</span>` : ""}<em>${s.team ? `${s.team.ico} ${s.team.score} pt${s.team.score > 1 ? "s" : ""}` : `${s.pts} pt${s.pts > 1 ? "s" : ""}`}</em></div>${sobre(body).replace(CHALMARK, s.canChal ? `<button class="chalfab" id="chalbtn">Lancer un défi<small>${s.dfl} restant${s.dfl > 1 ? "s" : ""}</small></button>` : "")}</div>`);
    { const pk = `${s.stage}|${s.mini?.type || ""}|${s.mini?.step || ""}|${s.quiz?.step || ""}`; if (window.__pk !== pk) { window.__pk = pk; app.scrollTop = 0; const o = app.querySelector(".dfopp .on"); if (o) o.parentNode.scrollLeft = o.offsetLeft - o.parentNode.offsetLeft - 16; } } // nouvelle étape : on repart du haut
    enter(app.firstElementChild, `${s.stage}|${s.hold > 0}|${s.mini?.type || ""}|${s.mini?.step || ""}|${s.quiz?.step || ""}|${s.myTurn}`);
    if (!s.rulesOpen) { if (document.querySelector(".rules.mine")) lireRegles.stop(); document.querySelector(".rules.mine")?.remove(); }
    else if (!embed && !Q.get("ov") && s.stage !== "lobby" && s.stage !== "end") { // la même fiche que l'animateur, sur le téléphone du joueur
      const voir = () => { showRules(S); const ov = document.querySelector(".rules"), r = ov?.querySelector(".rbox"); if (!r || r.querySelector("#rulesok")) return; ov.classList.add("ph", "mine"); r.insertAdjacentHTML("beforeend", `<button class="big" id="ruleslire">🔊 Écouter les règles</button><button class="hot" id="rulesok">J'ai compris</button>`); r.querySelector("#rulesok").onclick = () => { lireRegles.stop(); ov.remove(); }; r.querySelector("#ruleslire").onclick = (e) => lireRegles(r, e.currentTarget); };
      on("#myrules", voir);
      if ((s.noscreen || distWant(code)) && (s.myFace || !GROUP(s)) && window.__rulesVu !== s.rulesN) { window.__rulesVu = s.rulesN; setTimeout(() => S?.rulesOpen && voir(), 400); } // sans télé ou à distance : elle s'ouvre toute seule
    }
    on("#ovrules", () => { try { window.parent.__regles?.(); } catch {} });
    const t = app.querySelector("#txt");
    if (t) { t.oninput = () => (draft = t.value); if (focused) { t.focus(); t.setSelectionRange(draft.length, draft.length); } }
    const idea = app.querySelector("#idea");
    if (idea) idea.onchange = () => { draft = idea.value; render(); };
    on("[data-k]", (b) => { kind = b.dataset.k; draft = ""; flash = ""; render(); });
    on("#add", () => draft.trim().length >= 4 && send({ t: "add", kind, text: draft }));
    on("#visbtn", () => window.Visio?.demarre());
    on("#distbtn", () => { const v = !distWant(code); store.set("btr-dist-" + code, v ? "1" : "0"); S.son = v; send({ t: "mysnd", on: v }); distSync(code); send({ t: "hello", role: "p", token, ...(v || Q.get("p") ? { wantTv: 1 } : {}) }); render(); });
    on("#sendpic", () => pick.click());
    on("#nommic", () => micNom(prenom(S.me), `/api/nom?r=${code}&t=${encodeURIComponent(token)}`));
    on("#leave", () => { send({ t: "leave" }); store.set("btr-in-" + code, ""); store.set("btr-first", ""); store.set("btr-last", ""); setTimeout(() => location.reload(), 400); });
    on("#tgo", () => send({ t: "tgo" }));
    on("#selfie", () => selfie.click());
    on("#gal", () => gallery.click());
    on("#seetv", () => {
      if (s.noscreen) { location.href = `/?p=${code}`; return; }
      if (document.getElementById("seeov")) return;
      const ov = document.createElement("div"); ov.id = "seeov";
      ov.innerHTML = `<button id="seeback">← Retour à mon jeu</button><iframe src="/?tv=${code}&v=${encodeURIComponent(token)}"></iframe>`;
      document.body.append(ov); ov.querySelector("#seeback").onclick = () => ov.remove();
    });
    on("#gspin", () => send({ t: "spin" }));
    on("#chalbtn", () => confirm(`Lancer un défi ? Tu choisis l'adversaire et l'épreuve (calcul, quiz, penalty, morpion…). Le gagnant +2, le perdant −2. Il te reste ${s.dfl} défi${s.dfl > 1 ? "s" : ""} pour la partie.`) && send({ t: "chal" }));
    { const gi = app.querySelector("#grimpic"); if (gi) gi.onchange = async () => { if (gi.files[0]) await sendPhoto(code, "", gi.files[0], `/api/grim?r=${code}&t=${encodeURIComponent(token)}`); }; }
    on("[data-jk]", (el) => { const k = el.dataset.jk; if (k === "duel" || k === "steal") { jkPick = k; render(); } else send({ t: "jk", pick: k }); });
    on("[data-jo]", (el) => { const k = jkPick; jkPick = null; send({ t: "jk", pick: k, opp: el.dataset.jo }); });
    on("#jkback", () => { jkPick = null; render(); });
    on("#gstop", () => send({ t: "stop" }));
    on("[data-tm]", (b) => send({ t: "team", team: +b.dataset.tm }));
    on("[data-r]", (b) => { floatE(+b.dataset.r, b); b.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], 260); send({ t: "react", e: +b.dataset.r }); navigator.vibrate?.(30); });
    on("[data-v]", (b) => send({ t: "vote", ok: b.dataset.v === "1" }));
    bindDuel();
  };
  const askPic = (m) => { // l'animateur demande une photo à tout le monde
    const k = "btr-ask-" + code, seen = +(store.get(k) || 0), box = document.getElementById("askpic");
    if (!joined || !m.askP || m.askP <= seen || m.pics >= m.picMax) return void box?.remove();
    if (box || !(m.pause || ["lobby", "idle", "end", "reveal"].includes(m.stage)) || (m.myTurn && m.stage === "idle" && !m.pause)) { if (box && !m.pause && !["lobby", "idle", "end", "reveal"].includes(m.stage)) box.remove(); return; } // jamais pendant une épreuve
    const d = Object.assign(document.createElement("div"), { id: "askpic" });
    d.innerHTML = `<div class="card"><div class="bigico">📸</div><h2>Une photo !</h2><p>Envoie la photo que tu veux : un selfie, un souvenir, un dossier… Elle peut passer à l'écran !</p><button class="big" data-ap2="1">Prendre ou choisir une photo</button><button class="alt" data-ap2="0">Pas maintenant</button></div>`;
    d.onclick = (e) => { const b = e.target.closest("[data-ap2]"); if (!b) return; store.set(k, String(S.askP)); if (b.dataset.ap2 === "1") pick.click(); d.remove(); };
    document.body.append(d);
  };
  let pickedTeam = null, nn = [];
  const form = (name, mode, teams) => {
    if (asked) return; asked = true;
    app.innerHTML = `<div class="phone"><h1>Balance<br>ta Roue</h1><p class="sub">${mode === "teams" || mode === "solo" ? "Donne ton prénom (le nom est facultatif) pour entrer dans la partie : gages, quiz et mimes entre amis !" : `Tes souvenirs restent secrets : ${esc(name)} devra deviner qui les a écrits !`}</p>
      <div class="card"><input id="f" maxlength="20" placeholder="Prénom" value="${esc(who.first)}"><input id="l" maxlength="20" placeholder="${mode === "teams" || mode === "solo" ? "Nom (facultatif)" : "Nom"}" value="${esc(who.last)}">
      ${teams ? `<p class="sub">Choisis ton équipe</p><div class="row">${teams.map((t, i) => `<button class="alt" style="--c:${t.color}" data-pt="${i}">${t.ico} ${t.name}</button>`).join("")}</div>` : ""}${GROUP({ mode }) ? `<p class="sub" id="facest">🤳 Selfie obligatoire pour entrer</p><button class="big" id="fsel">📷 Prendre mon selfie</button><button class="alt" id="fgal">🖼️ Ou choisir dans la galerie</button>` : `<p class="sub" id="facest">🤳 Ton selfie : il s'affiche en grand sur l'écran si ${esc(name)} te démasque</p><div class="row"><button class="alt" id="fsel">📷 Selfie</button><button class="alt" id="fgal">🖼️ Galerie</button></div>`}<button id="in"${GROUP({ mode }) ? " disabled" : ""}>J'entre dans la partie</button><p class="sub">📌 Retiens bien ton prénom et ton nom : le jour J, rescanne ce QR (ou rouvre ce lien) et remets exactement les mêmes pour retrouver ta fiche.</p>${GROUP({ mode }) ? "" : `<p class="votenote">📱 Garde ton téléphone sur toi pendant la soirée : c'est le vote des invités qui décide si un gage est réussi !</p>`}</div></div>`;
    on("[data-pt]", (b) => { pickedTeam = +b.dataset.pt; app.querySelectorAll("[data-pt]").forEach((x) => x.classList.toggle("on", x === b)); });
    on("#in", () => {
      who.first = app.querySelector("#f").value.trim(); who.last = app.querySelector("#l").value.trim();
      if (!who.first || (!who.last && mode !== "teams" && mode !== "solo")) return;
      if ((mode === "teams" || mode === "solo") && !pendingFace) return; // selfie obligatoire pour entrer
      joined = true; store.set("btr-in-" + code, "1");
      store.set("btr-first", who.first); store.set("btr-last", who.last);
      send({ t: "hello", role: "p", token, ...who, team: pickedTeam, ...(aDist && Q.get("son") ? { loin: 1 } : {}) });
      if (pendingFace) { const f = pendingFace; pendingFace = null; window.__faceBusy = true; // tant que le selfie n'est pas arrivé, l'écran joueur n'est pas rechargé
        (async () => { for (let i = 0; i < 6; i++) { await new Promise((k) => setTimeout(k, 700 + i * 600)); if (await sendPhoto(code, "", f, `/api/face?r=${code}&t=${encodeURIComponent(token)}`, i < 5)) break; } window.__faceBusy = false; try { window.parent !== window && window.parent.__strip?.(); } catch {} })(); }
    });
    on("#fsel", () => selfie.click()); on("#fgal", () => gallery.click());
  };
  connect(code, () => ({ t: "hello", role: "p", token, ...(Q.get("ov") ? { ov: 1 } : {}), ...(embed ? { embed: 1 } : Q.get("p") || (aDist && distWant(code)) ? { wantTv: 1 } : {}), ...(joined ? who : {}) }), (m) => {
    if (m.t === "react") return void floatE(m.e);
    if (m.t === "needName") { nn = [m.name, m.mode, m.teams]; return form(...nn); }
    if (m.t === "exists") {
      app.innerHTML = `<div class="phone"><h1>Balance<br>ta Roue</h1><div class="card"><h2>${esc(m.who)} est déjà inscrit(e)</h2><p class="sub">C'est toi ? Tu retrouves ta place, tes envois et tes points sur ce téléphone.</p><button id="me">✅ Oui, c'est moi</button><button class="alt" id="notme">Non, une autre personne</button></div></div>`;
      on("#me", () => send({ t: "hello", role: "p", token, ...who, reclaim: true }));
      on("#notme", () => { asked = false; who.last = ""; form(...nn); });
      return;
    }
    if (m.t === "added") { draft = ""; flash = "✅ C'est dans la roue ! Le jour J : rescanne le QR et remets le même prénom et nom pour retrouver ta fiche."; return render(); }
    if (m.t === "state" && aDist) visInv(m);
    if (m.t === "state" && aDist && m.mePid) visio(m, () => S?.mePid || m.mePid, (x) => !!x.vidOk, () => `/api/ice?r=${code}&t=${encodeURIComponent(token)}`, () => { visInv(S); render(); });
    if (m.t === "state" && m.tv && !embed && m.stage !== "lobby" && joined) { // la vue « télé » est dans le même message
      if (!tvFeed) setupCombo();
      if (m.hold === 0 && m.tv.hold > 0) m.tv.hold = 0;
      tvFeed(m.tv);
    }
    if (m.t === "state") { if (S && S.stage !== m.stage) flash = ""; S = m; comboMode(m); askPic(m); if (m.duel?.step === "buzz" || m.quiz?.step === "buzz" || (m.mini?.type === "chaise" && m.mini.step === "buzz")) navigator.vibrate?.(200); if (m.mime && m.mime.at !== mimeKey) { mimeKey = m.mime.at; mimeT0 = performance.now() - (m.mime.el || 0); } render(); }
  });
}

/* ---------- Duel côté téléphone ---------- */
let dtext = "", dtextKey = "";
/* arrière-plans animés de la télé */
const BG_THEMES = { plage: { n: "🌅 Coucher de soleil" }, neige: { n: "❄️ Neige" }, foret: { n: "🌲 Forêt" }, espace: { n: "🌌 Aurore boréale" }, fete: { n: "🪩 Soirée club" }, ocean: { n: "🌊 Océan" }, automne: { n: "🍂 Automne" }, luxe: { n: "✨ Or et noir" }, noel: { n: "🎄 Noël" }, nouvelan: { n: "🎆 Nouvel An" } };
const R_ = (a, b) => a + Math.random() * (b - a);
const grad = (x, y0, y1, stops) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
const glow = (x, px, py, r, c0, c1) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); };
const beams = (x, t, W, H, n, rgb, a) => { for (let i = 0; i < n; i++) { const bx = W * (0.05 + (0.9 * i) / n) + Math.sin(t * 0.18 + i * 1.7) * 50, al = a * (0.55 + 0.45 * Math.sin(t * 0.45 + i * 2.1)); x.fillStyle = `rgba(${rgb},${al})`; x.beginPath(); x.moveTo(bx, 0); x.lineTo(bx + 70, 0); x.lineTo(bx + 300 + Math.sin(t * 0.2 + i) * 60, H); x.lineTo(bx + 100, H); x.fill(); } };
const BGX = { // arrière-plans animés dessinés en canvas (sobres, lumineux, sans emoji)
  plage: { init: () => ({}), draw(x, t, W, H) {
    x.fillStyle = grad(x, 0, H * 0.64, [[0, "#141f4f"], [0.4, "#b94a68"], [0.78, "#f59c58"], [1, "#ffd88c"]]); x.fillRect(0, 0, W, H);
    const sx = W * 0.5, sy = H * 0.6; glow(x, sx, sy, H * 0.62, "rgba(255,240,190,.95)", "rgba(255,150,90,0)");
    x.fillStyle = "#fff4c8"; x.beginPath(); x.arc(sx, sy, H * 0.065, 0, 7); x.fill();
    for (let l = 0; l < 6; l++) { const y0 = H * (0.63 + l * 0.065); x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 12) x.lineTo(px, y0 + Math.sin(px * 0.011 + t * (0.5 + l * 0.13) + l * 2) * (2 + l * 2.6)); x.lineTo(W, H); x.closePath(); x.fillStyle = `rgba(${28 - l * 3},${52 + l * 9},${105 + l * 9},${0.6 + l * 0.07})`; x.fill(); }
    for (let i = 0; i < 28; i++) { const yy = H * 0.635 + i * H * 0.011, ww = (30 + i * 7) * (0.55 + 0.45 * Math.sin(t * 1.8 + i * 1.3)); x.fillStyle = `rgba(255,228,160,${0.5 - i * 0.016})`; x.fillRect(sx - ww / 2 + Math.sin(t * 1.3 + i) * 7, yy, ww, 1.6); }
  } },
  neige: { init: (W, H) => ({ p: Array.from({ length: 150 }, () => ({ x: R_(0, W), y: R_(0, H), r: R_(0.8, 3.8), s: R_(0, 6.3) })) }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#050f20"], [0.6, "#16335a"], [1, "#6f98ba"]]); x.fillRect(0, 0, W, H);
    glow(x, W * 0.5, H * 1.05, H * 0.8, "rgba(190,225,255,.35)", "rgba(190,225,255,0)");
    for (const p of st.p) { p.y += (10 + p.r * 14) * dt; p.x += (Math.sin(t * 0.5 + p.s) * 14 + 9) * dt; if (p.y > H + 6) { p.y = -6; p.x = R_(0, W); } if (p.x > W + 6) p.x = -6; x.fillStyle = `rgba(255,255,255,${0.35 + p.r / 7})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); if (p.r > 3) { x.fillStyle = "rgba(255,255,255,.12)"; x.beginPath(); x.arc(p.x, p.y, p.r * 2.4, 0, 7); x.fill(); } }
  } },
  foret: { init: (W, H) => ({ tr: [0, 1, 2].map((l) => Array.from({ length: 12 + l * 4 }, () => ({ x: R_(-30, W + 30), h: R_(0.28, 0.5) * H * (1 + l * 0.15), w: R_(60, 110) }))), ff: Array.from({ length: 34 }, () => ({ x: R_(0, W), y: R_(H * 0.3, H), s: R_(0, 6.3), v: R_(6, 18) })) }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#04120a"], [0.55, "#0d3a22"], [1, "#1b6a3a"]]); x.fillRect(0, 0, W, H);
    beams(x, t, W, H, 6, "200,255,205", 0.06);
    st.tr.forEach((layer, l) => { x.fillStyle = `rgba(2,${14 + l * 6},${8 + l * 3},${0.6 + l * 0.17})`; for (const p of layer) { const bx = p.x + Math.sin(t * 0.3 + p.x) * (2 + l), by = H + 10; x.beginPath(); x.moveTo(bx, by - p.h); x.lineTo(bx + p.w / 2, by); x.lineTo(bx - p.w / 2, by); x.fill(); } });
    for (const f of st.ff) { f.y -= f.v * dt * 0.5; f.x += Math.sin(t * 0.8 + f.s) * 14 * dt; if (f.y < H * 0.2) { f.y = H; f.x = R_(0, W); } glow(x, f.x, f.y, 14, `rgba(255,240,150,${0.5 + 0.5 * Math.sin(t * 2 + f.s)})`, "rgba(255,240,150,0)"); }
  } },
  espace: { init: (W, H) => ({ s: Array.from({ length: 170 }, () => ({ x: R_(0, W), y: R_(0, H * 0.75), r: R_(0.4, 1.7), o: R_(0, 6.3) })), sh: null }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#02060f"], [0.7, "#071a2a"], [1, "#0b2b30"]]); x.fillRect(0, 0, W, H);
    for (const s of st.s) { x.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + s.o))})`; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill(); }
    x.globalCompositeOperation = "lighter";
    [["60,255,160", 0.3, 0], ["40,220,220", 0.26, 1.7], ["90,170,255", 0.2, 3.1]].forEach(([c, a, ph], l) => { const top = H * (0.18 + l * 0.07), hh = H * 0.3; x.beginPath(); for (let px = 0; px <= W; px += 8) { const y = top + Math.sin(px * 0.006 + t * 0.3 + ph) * 38 + Math.sin(px * 0.014 + t * 0.55 + ph) * 16; px ? x.lineTo(px, y) : x.moveTo(px, y); } for (let px = W; px >= 0; px -= 8) x.lineTo(px, top + hh + Math.sin(px * 0.01 + t * 0.4 + ph) * 30); x.closePath(); x.fillStyle = grad(x, top - 40, top + hh + 40, [[0, `rgba(${c},0)`], [0.25, `rgba(${c},${a})`], [1, `rgba(${c},0)`]]); x.fill(); });
    x.globalCompositeOperation = "source-over";
    if (!st.sh && Math.random() < dt * 0.15) st.sh = { x: R_(W * 0.2, W * 0.9), y: R_(0, H * 0.3), l: 0 };
    if (st.sh) { st.sh.l += dt * 1.6; x.strokeStyle = `rgba(255,255,255,${1 - st.sh.l})`; x.lineWidth = 1.6; x.beginPath(); x.moveTo(st.sh.x - st.sh.l * 160, st.sh.y + st.sh.l * 70); x.lineTo(st.sh.x - st.sh.l * 160 + 60, st.sh.y + st.sh.l * 70 - 26); x.stroke(); if (st.sh.l >= 1) st.sh = null; }
    x.fillStyle = "#010509"; x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 40) x.lineTo(px, H * 0.9 - Math.abs(Math.sin(px * 0.013)) * H * 0.12 - Math.sin(px * 0.03) * 8); x.lineTo(W, H); x.fill();
  } },
  fete: { init: (W, H) => ({ b: Array.from({ length: 26 }, () => ({ x: R_(0, W), y: R_(0, H), r: R_(14, 52), h: [20, 45, 190, 340][Math.floor(R_(0, 4))], o: R_(0, 6.3) })) }), draw(x, t, W, H, st) {
    x.fillStyle = grad(x, 0, H, [[0, "#07070d"], [1, "#12121c"]]); x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) { const ox = W * (0.08 + i * 0.17), ang = Math.sin(t * 0.7 + i * 1.3) * 0.55, hue = [20, 190, 45, 340, 190, 20][i]; x.fillStyle = `hsla(${hue},100%,60%,.16)`; x.beginPath(); x.moveTo(ox - 6, 0); x.lineTo(ox + 6, 0); x.lineTo(ox + Math.tan(ang) * H + 90, H); x.lineTo(ox + Math.tan(ang) * H - 90, H); x.fill(); }
    for (const b of st.b) { const a = 0.1 + 0.12 * Math.abs(Math.sin(t * 0.8 + b.o)); glow(x, b.x + Math.sin(t * 0.3 + b.o) * 16, b.y + Math.cos(t * 0.25 + b.o) * 12, b.r, `hsla(${b.h},100%,65%,${a + 0.12})`, `hsla(${b.h},100%,60%,0)`); }
    x.globalCompositeOperation = "source-over";
  } },
  ocean: { init: (W, H) => ({ bb: Array.from({ length: 46 }, () => ({ x: R_(0, W), y: R_(0, H), r: R_(2, 9), v: R_(14, 40), s: R_(0, 6.3) })) }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#0a5f94"], [0.35, "#03396a"], [1, "#010f24"]]); x.fillRect(0, 0, W, H);
    beams(x, t, W, H, 7, "150,230,255", 0.07);
    for (const b of st.bb) { b.y -= b.v * dt; b.x += Math.sin(t + b.s) * 10 * dt; if (b.y < -10) { b.y = H + 10; b.x = R_(0, W); } x.strokeStyle = "rgba(210,245,255,.4)"; x.lineWidth = 1.2; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.stroke(); x.fillStyle = "rgba(255,255,255,.12)"; x.fill(); }
    x.fillStyle = "rgba(190,240,255,.1)"; for (let l = 0; l < 3; l++) { x.beginPath(); x.moveTo(0, 0); for (let px = 0; px <= W; px += 12) x.lineTo(px, 18 + l * 14 + Math.sin(px * 0.012 + t * (0.8 + l * 0.2) + l) * 8); x.lineTo(W, 0); x.fill(); }
  } },
  automne: { init: (W, H) => ({ l: Array.from({ length: 46 }, () => ({ x: R_(0, W), y: R_(0, H), s: R_(7, 17), a: R_(0, 6.3), v: R_(18, 48), c: ["#c4561a", "#e08a2b", "#9c3410", "#f0c24a"][Math.floor(R_(0, 4))], o: R_(0, 6.3) })) }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#2a1005"], [0.55, "#8c3c12"], [1, "#e1a23e"]]); x.fillRect(0, 0, W, H);
    beams(x, t, W, H, 5, "255,215,140", 0.07);
    for (const p of st.l) { p.y += p.v * dt; p.x += Math.sin(t * 0.7 + p.o) * 26 * dt + 10 * dt; p.a += dt * 1.2; if (p.y > H + 20) { p.y = -20; p.x = R_(0, W); } x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, 0.55 + 0.45 * Math.sin(t + p.o)); x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7); x.fill(); x.restore(); }
  } },
  luxe: { init: (W, H) => ({ b: Array.from({ length: 56 }, () => ({ x: R_(0, W), y: R_(0, H), r: R_(5, 30), v: R_(5, 20), o: R_(0, 6.3) })) }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#040404"], [1, "#1c1507"]]); x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter";
    for (const b of st.b) { b.y -= b.v * dt; if (b.y < -40) { b.y = H + 40; b.x = R_(0, W); } glow(x, b.x, b.y, b.r, `rgba(255,205,90,${0.12 + 0.12 * Math.abs(Math.sin(t * 0.7 + b.o))})`, "rgba(255,205,90,0)"); }
    const sw = ((t * 90) % (W + 600)) - 300; x.fillStyle = "rgba(255,220,140,.07)"; x.beginPath(); x.moveTo(sw, 0); x.lineTo(sw + 120, 0); x.lineTo(sw - 160, H); x.lineTo(sw - 280, H); x.fill();
    x.globalCompositeOperation = "source-over";
  } },
  noel: { init: (W, H) => ({ p: Array.from({ length: 110 }, () => ({ x: R_(0, W), y: R_(0, H), r: R_(0.8, 3.2), s: R_(0, 6.3) })), tr: Array.from({ length: 9 }, (_, i) => ({ x: (i + 0.5) * (W / 9) + R_(-20, 20), h: R_(0.3, 0.5) * H, w: R_(80, 130), l: Array.from({ length: 9 }, () => ({ u: R_(-0.4, 0.4), v: R_(0.1, 0.95), o: R_(0, 6.3), c: ["#ff4b4b", "#ffd24a", "#ffffff", "#4be08f"][Math.floor(R_(0, 4))] })) })) }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#06140f"], [0.6, "#0d3324"], [1, "#145238"]]); x.fillRect(0, 0, W, H);
    glow(x, W * 0.5, H * 0.35, H * 0.7, "rgba(255,200,110,.10)", "rgba(255,200,110,0)");
    for (const p of st.tr) { const by = H + 8; x.fillStyle = "#03110b"; x.beginPath(); x.moveTo(p.x, by - p.h); x.lineTo(p.x + p.w / 2, by); x.lineTo(p.x - p.w / 2, by); x.fill(); for (const b of p.l) { const bx = p.x + b.u * p.w * b.v * 1.2, by2 = by - p.h * (1 - b.v), a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + b.o)); glow(x, bx, by2, 9, b.c + Math.round(a * 255).toString(16).padStart(2, "0"), b.c + "00"); } }
    for (const p of st.p) { p.y += (12 + p.r * 12) * dt; p.x += Math.sin(t * 0.5 + p.s) * 10 * dt; if (p.y > H + 6) { p.y = -6; p.x = R_(0, W); } x.fillStyle = `rgba(255,255,255,${0.4 + p.r / 6})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
    for (let g = 0; g < 2; g++) { x.strokeStyle = "rgba(20,60,40,.9)"; x.lineWidth = 2.5; x.beginPath(); for (let px = 0; px <= W; px += 10) { const y = 14 + g * 22 + Math.abs(Math.sin((px / W) * Math.PI * (3 + g))) * 46; px ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke(); for (let px = 12; px < W; px += 38) { const y = 14 + g * 22 + Math.abs(Math.sin((px / W) * Math.PI * (3 + g))) * 46 + 5, c = ["#ff4b4b", "#ffd24a", "#7be0ff", "#4be08f"][(Math.floor(px / 38) + g) % 4], a = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + px * 0.05 + g)); glow(x, px, y, 13, c + Math.round(a * 255).toString(16).padStart(2, "0"), c + "00"); x.fillStyle = c; x.beginPath(); x.arc(px, y, 3, 0, 7); x.fill(); } }
  } },
  nouvelan: { init: (W, H) => ({ f: [], nx: 0.4, b: Array.from({ length: 30 }, () => ({ x: R_(0, W), y: R_(0, H), r: R_(10, 36), o: R_(0, 6.3) })) }), draw(x, t, W, H, st, dt) {
    x.fillStyle = grad(x, 0, H, [[0, "#02030a"], [1, "#0b1530"]]); x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter";
    for (const b of st.b) glow(x, b.x, b.y, b.r, `rgba(255,205,100,${0.05 + 0.05 * Math.abs(Math.sin(t * 0.6 + b.o))})`, "rgba(255,205,100,0)");
    st.nx -= dt; if (st.nx <= 0) { st.nx = R_(0.5, 1.5); const bx = R_(W * 0.1, W * 0.9), by = R_(H * 0.12, H * 0.5), col = ["255,215,90", "255,255,255", "255,90,90", "110,220,255", "120,255,170"][Math.floor(R_(0, 5))], n = 70; st.f.push({ fl: 0.25, x: bx, y: by }); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + R_(-0.05, 0.05), v = R_(50, 190); st.f.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, life: R_(1.1, 1.9), c: col }); } }
    st.f = st.f.filter((p) => { if (p.fl !== undefined) { p.fl -= dt; glow(x, p.x, p.y, 90, `rgba(255,255,255,${Math.max(0, p.fl * 1.4)})`, "rgba(255,255,255,0)"); return p.fl > 0; } p.l += dt; p.vy += 70 * dt; p.vx *= 0.985; p.vy *= 0.985; const ox = p.x, oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.max(0, 1 - p.l / p.life); x.strokeStyle = `rgba(${p.c},${a})`; x.lineWidth = 1.8; x.beginPath(); x.moveTo(ox - p.vx * 0.04, oy - p.vy * 0.04); x.lineTo(p.x, p.y); x.stroke(); return p.l < p.life; });
    x.globalCompositeOperation = "source-over";
    x.fillStyle = "#01030a"; x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 30) x.lineTo(px, H * 0.93 - Math.abs(Math.sin(px * 0.021)) * H * 0.05 - (px % 120 < 30 ? H * 0.05 : 0)); x.lineTo(W, H); x.fill();
  } },
};
function buildBg(id, photoUrl) { // calque d'arrière-plan (utilisé en vrai sur la télé et en aperçu sur le téléphone)
  const el = Object.assign(document.createElement("div"), { className: "bgl" });
  if (id === "photo") { el.style.background = `#000 url(${photoUrl}) center/cover no-repeat`; return el; }
  const T = BGX[id];
  if (!T) { el.style.background = "#000"; return el; }
  const c = Object.assign(document.createElement("canvas"), { width: 960, height: 540, className: "bgc" }), x = c.getContext("2d"), st = T.init(960, 540);
  el.append(c);
  let last = performance.now(); const t0 = last;
  const loop = (now) => { if (!c.isConnected) return; if (now - last >= 32) { T.draw(x, (now - t0) / 1000, 960, 540, st, Math.min(0.1, (now - last) / 1000)); last = now; } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  return el;
}
function applyBg(m, code) {
  const key = (m.bg || "none") + ":" + (m.bgv || 0);
  let el = document.getElementById("bgfx");
  if (el?.dataset.k === key) return;
  el?.remove();
  document.body.classList.remove("hasbg");
  if (!m.bg || m.bg === "none") return;
  el = Object.assign(document.createElement("div"), { id: "bgfx" });
  el.dataset.k = key;
  el.append(buildBg(m.bg, `/api/bg?r=${code}&v=${m.bgv}`));
  document.body.append(el); document.body.classList.add("hasbg");
}
async function postBg(code, key, c) { // photo de fond recadrée (1600×900) : ≤ 450 Ko
  try {
    let q = 0.82, blob;
    do { blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", q)); q -= 0.12; } while (blob.size > 450000 && q > 0.2);
    const r = await fetch(`/api/bg?r=${code}&key=${key}`, { method: "POST", body: blob });
    if (!r.ok) throw 0;
    return true;
  } catch { alert("Impossible d'utiliser cette photo, essaies-en une autre."); return false; }
}
const sonIci = (s) => !!((s?.noscreen && !s.mOff) || s?.psnd); // le son sort du téléphone de l'animateur
const sendDraws = () => send({ t: "reserve", dmine: saved("btr-dmine"), dban: saved("btr-dban") });
const DHARDS = [[0, "Faciles"], [33, "1 dur sur 3"], [50, "1 dur sur 2"], [100, "Que des durs"]], dHard = () => { const v = store.get("btr-dhard"); return v === null ? S?.dh ?? 50 : +v; }, setHard = (v) => { store.set("btr-dhard", String(v)); send({ t: "drawset", hard: v }); }; // difficulté des dessins, gardée d'une partie à l'autre
function drawPop() { // durée du dessin et part de dessins difficiles
  document.getElementById("cpop")?.remove();
  const d = Object.assign(document.createElement("div"), { id: "cpop" });
  const secs = [60, 90, 120, 150, 180], hards = DHARDS;
  const draw = () => {
    const sec = S?.ds || 90, hd = S?.dh ?? 50;
    d.innerHTML = `<div class="cbox"><h1>✏️ Réglages du dessin</h1><h3 class="sub">⏱ Durée</h3><div class="pillrow">${secs.map((x) => `<button class="alt ${x === sec ? "on" : ""}" data-sec="${x}">${durTxt(x).replace(" minutes", " min").replace(" minute", " min")}</button>`).join("")}</div><h3 class="sub">🔥 Difficulté</h3><div class="pillrow">${hards.map(([v, t]) => `<button class="alt ${v === hd ? "on" : ""}" data-hd="${v}">${t}</button>`).join("")}</div><button class="alt" id="dlist">📋 Liste des dessins (voir, ajouter, retirer)</button><button id="dok">✅ Fermer</button></div>`;
    d.querySelectorAll("[data-sec]").forEach((b) => (b.onclick = () => send({ t: "drawset", sec: +b.dataset.sec })));
    d.querySelectorAll("[data-hd]").forEach((b) => (b.onclick = () => setHard(+b.dataset.hd)));
    d.querySelector("#dlist").onclick = drawList;
    d.querySelector("#dok").onclick = () => d.remove();
  };
  document.body.append(d); draw();
  const iv = setInterval(() => { if (!d.isConnected) return clearInterval(iv); const a = d.querySelector(".pillrow .on"); if (a && (+a.dataset.sec !== (S?.ds || 90) && a.dataset.sec) ) draw(); else { const h = d.querySelector("[data-hd].on"); if (h && +h.dataset.hd !== (S?.dh ?? 50)) draw(); } }, 600);
}
async function drawList() { // tous les dessins : on peut en retirer, en ajouter (faciles ou difficiles)
  document.getElementById("cpop")?.remove();
  const d = Object.assign(document.createElement("div"), { id: "cpop" });
  document.body.append(d);
  let data = null, tab = "e", msg = "";
  try { data = (await (await fetch(`/api/catalog?r=${code}&key=${new URLSearchParams(location.search).get("a") || ""}`)).json()).draws; } catch {}
  if (!data) { d.innerHTML = `<div class="cbox"><h1>📋 Dessins</h1><p class="sub">Impossible de charger la liste (ouvre-la depuis ton téléphone animateur).</p><button id="dok">Fermer</button></div>`; d.querySelector("#dok").onclick = () => d.remove(); return; }
  const render = () => {
    const mine = saved("btr-dmine"), ban = saved("btr-dban");
    const items = tab === "m" ? mine.map((x) => ({ t: x.t, own: true, l: x.l })) : (tab === "e" ? data.easy : data.hard).map((t) => ({ t })).concat(mine.filter((x) => x.l === (tab === "h" ? "h" : "e")).map((x) => ({ t: x.t, own: true, l: x.l })));
    const tb = (k, t) => `<button class="alt ${tab === k ? "on" : ""}" data-tab="${k}">${t}</button>`;
    d.innerHTML = `<div class="cbox dlist"><h1>📋 Dessins</h1><div class="pillrow">${tb("e", `Faciles (${data.easy.length + mine.filter((x) => x.l !== "h").length})`)}${tb("h", `Difficiles (${data.hard.length + mine.filter((x) => x.l === "h").length})`)}${tb("m", `Les miens (${mine.length})`)}</div>
      <div class="dadd"><input id="dnew" maxlength="60" placeholder="Ajouter un dessin…"><select id="dlv"><option value="e">Facile</option><option value="h" ${tab === "h" ? "selected" : ""}>Difficile</option></select><button id="dplus">+</button></div>${msg ? `<p class="sub">${esc(msg)}</p>` : ""}
      <div class="ditems">${items.map((x, i) => `<div class="ditem ${!x.own && ban.includes(x.t) ? "off" : ""}"><span>${esc(x.t)}${x.own ? " ⭐" : ""}</span><button class="alt" data-i="${i}">${x.own ? "🗑" : ban.includes(x.t) ? "↩︎ Remettre" : "✖ Retirer"}</button></div>`).join("")}</div><button id="dok">✅ Fermer</button></div>`;
    d.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; msg = ""; render(); }));
    d.querySelector("#dok").onclick = () => d.remove();
    const add = () => { const t = d.querySelector("#dnew").value.trim().slice(0, 60), l = d.querySelector("#dlv").value; if (t.length < 2) return; const all = [...data.easy, ...data.hard, ...saved("btr-dmine").map((x) => x.t)]; if (all.some((x) => x.toLowerCase() === t.toLowerCase())) { msg = "Déjà dans la liste."; return render(); } store.set("btr-dmine", JSON.stringify([...saved("btr-dmine"), { t, l }])); sendDraws(); msg = `✅ « ${t} » ajouté (${l === "h" ? "difficile" : "facile"}).`; render(); };
    d.querySelector("#dplus").onclick = add; d.querySelector("#dnew").onkeydown = (e) => { if (e.key === "Enter") add(); };
    d.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => {
      const x = items[+b.dataset.i];
      if (x.own) store.set("btr-dmine", JSON.stringify(saved("btr-dmine").filter((y) => y.t !== x.t)));
      else store.set("btr-dban", JSON.stringify(ban.includes(x.t) ? ban.filter((y) => y !== x.t) : [...ban, x.t]));
      sendDraws(); msg = ""; render();
    }));
  };
  render();
}
function sndPop() { // curseurs de son en direct : tout se règle pendant la partie
  document.getElementById("cpop")?.remove();
  const d = Object.assign(document.createElement("div"), { id: "cpop" }), cur = () => S?.sv || { m: 1, v: 1, s: 1 };
  const row = (k, ico, name) => `<div class="sndrow"><b>${ico} ${name}</b><output id="o${k}">${Math.round(cur()[k] * 100)} %</output><input type="range" min="0" max="100" step="5" value="${Math.round(cur()[k] * 100)}" data-sk="${k}"></div>`;
  d.innerHTML = `<div class="cbox"><h1>🎚 Réglages du son</h1><p class="sub">Ça change tout de suite sur l'écran.</p>${row("m", "🎵", "Musique")}${row("v", "🗣", "Voix")}${row("s", "🔔", "Bruitages (roue, fanfares)")}<div class="row"><button class="alt" id="sndtest">🔔 Tester le son</button><button class="alt" id="sndreset">↺ Remettre à 100 %</button></div><button id="sndok">✅ Fermer</button></div>`;
  document.body.append(d);
  let t = null;
  d.querySelectorAll("[data-sk]").forEach((r) => (r.oninput = () => { d.querySelector("#o" + r.dataset.sk).textContent = r.value + " %"; clearTimeout(t); t = setTimeout(() => { const v = (k) => d.querySelector(`[data-sk=${k}]`).value / 100; send({ t: "soundset", m: v("m"), v: v("v"), s: v("s") }); }, 120); }));
  d.querySelector("#sndtest").onclick = () => send({ t: "soundtest" });
  d.querySelector("#sndreset").onclick = () => { send({ t: "soundset", m: 1, v: 1, s: 1 }); d.querySelectorAll("[data-sk]").forEach((r) => { r.value = 100; d.querySelector("#o" + r.dataset.sk).textContent = "100 %"; }); };
  d.querySelector("#sndok").onclick = () => d.remove();
}
function bgPop(code, key) { // choix du fond avec aperçu (et recadrage de la photo) avant de valider
  document.getElementById("cpop")?.remove();
  const d = Object.assign(document.createElement("div"), { id: "cpop" });
  const cur = S.bg || "none";
  let pick = null, img = null, fileUrl = null, cr = { z: 1, cx: 0.5, cy: 0.5 }, canvas = null;
  d.innerHTML = `<div class="cbox bgpop"><h1>🎨 Arrière-plan de la télé</h1><div class="bgprev" id="bgprev"></div><div id="bgcrop" hidden><p class="sub">👆 Glisse la photo pour la déplacer, pince ou utilise le curseur pour zoomer</p><input type="range" id="bgzoom" min="1" max="4" step="0.02" value="1"></div><div class="cpills">${[["none", "⬛ Aucun"], ...Object.entries(BG_THEMES).map(([k, t]) => [k, t.n]), ...(S.bgv ? [["photo", "🖼️ Ma photo"]] : [])].map(([k, v]) => `<button class="alt ${cur === k ? "on" : ""}" data-bg="${k}">${v}</button>`).join("")}</div><label class="file big alt">📷 Choisir une photo de mon téléphone<input type="file" accept="image/*" id="bgfile" hidden></label><button class="hot" id="bguse" disabled>Choisis un fond pour le voir ici</button><button class="alt" id="ccancel">Fermer</button></div>`;
  document.body.append(d);
  const prev = d.querySelector("#bgprev"), use = d.querySelector("#bguse"), cropBox = d.querySelector("#bgcrop"), zoom = d.querySelector("#bgzoom");
  const paint = (x, W, H) => { // dessine la zone recadrée de la photo dans un canvas W×H
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * cr.z, vw = W / s, vh = H / s;
    const sx = Math.min(Math.max(cr.cx * img.naturalWidth - vw / 2, 0), img.naturalWidth - vw), sy = Math.min(Math.max(cr.cy * img.naturalHeight - vh / 2, 0), img.naturalHeight - vh);
    cr.cx = (sx + vw / 2) / img.naturalWidth; cr.cy = (sy + vh / 2) / img.naturalHeight;
    x.drawImage(img, sx, sy, vw, vh, 0, 0, W, H);
  };
  const repaint = () => canvas && paint(canvas.getContext("2d"), canvas.width, canvas.height);
  const show = (id, url) => { cropBox.hidden = true; canvas = null; prev.replaceChildren(buildBg(id, url)); use.disabled = false; use.textContent = id === "none" ? "✅ Retirer le fond" : "✅ Utiliser ce fond sur la télé"; };
  d.querySelectorAll("[data-bg]").forEach((b) => (b.onclick = () => { pick = b.dataset.bg; img = null; d.querySelectorAll("[data-bg]").forEach((x) => x.classList.toggle("on", x === b)); show(pick, `/api/bg?r=${code}&v=${S.bgv}`); }));
  d.querySelector("#ccancel").onclick = () => { if (fileUrl) URL.revokeObjectURL(fileUrl); d.remove(); };
  d.querySelector("#bgfile").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = URL.createObjectURL(f);
    try { img = new Image(); img.src = fileUrl; await img.decode(); } catch { alert("Photo illisible, essaies-en une autre."); img = null; return; }
    pick = "photo"; cr = { z: 1, cx: 0.5, cy: 0.5 }; zoom.value = 1;
    d.querySelectorAll("[data-bg]").forEach((x) => x.classList.remove("on"));
    canvas = Object.assign(document.createElement("canvas"), { width: 640, height: 360, className: "bgcrop" });
    prev.replaceChildren(canvas); cropBox.hidden = false; use.disabled = false; use.textContent = "✅ Utiliser cette photo sur la télé"; repaint();
  };
  zoom.oninput = () => { cr.z = +zoom.value; repaint(); };
  const pts = new Map(); let pd = 0; // glisser pour déplacer, pincer pour zoomer
  prev.onpointerdown = (e) => { if (!canvas) return; prev.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; };
  prev.onpointermove = (e) => {
    if (!canvas || !pts.has(e.pointerId)) return;
    const o = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    const r = prev.getBoundingClientRect();
    if (pts.size === 1) { const s = Math.max(640 / img.naturalWidth, 360 / img.naturalHeight) * cr.z, k = 640 / r.width / s; cr.cx -= ((e.clientX - o[0]) * k) / img.naturalWidth; cr.cy -= ((e.clientY - o[1]) * k) / img.naturalHeight; }
    else { const [a, b] = [...pts.values()], dist = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) { cr.z = Math.min(4, Math.max(1, cr.z * (dist / pd))); zoom.value = cr.z; } pd = dist; }
    repaint();
  };
  prev.onpointerup = prev.onpointercancel = (e) => { pts.delete(e.pointerId); pd = 0; };
  use.onclick = async () => {
    if (!pick) return;
    if (pick === "photo" && img) { use.disabled = true; use.textContent = "Envoi…"; const c = Object.assign(document.createElement("canvas"), { width: 1600, height: 900 }); paint(c.getContext("2d"), 1600, 900); if (!(await postBg(code, key, c))) { use.disabled = false; use.textContent = "✅ Utiliser cette photo sur la télé"; return; } }
    else send({ t: "bg", id: pick });
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    d.remove();
  };
}
/* mini-jeux : vrai ou faux express, chaise musicale du buzz, pari, face à face */
const RPS = ["✊", "✋", "✌️"];
const AG = { k: "ttt", a: "", b: "" };
const NEWK = ["hot", "arm", "s5", "simon", "odd", "ttt", "bat", "pendu"];
const GAMEHOW = {
  hot: "💣 La PATATE CHAUDE. ① Une bombe passe d'un téléphone à l'autre. ② Quand c'est TOI qui la tiens, appuie très vite sur le gros bouton « RENVOIE » pour la renvoyer. ③ Celui qui la tient quand elle explose perd. Gagnant +2 pts, perdant −2 pts.",
  arm: "💪 BRAS DE FER. ① Quand c'est lancé, appuie sur le gros bouton le plus vite possible, encore et encore (comme un fou !). ② Chaque appui pousse la barre vers ton adversaire. ③ Le premier qui pousse la barre au bout gagne (ou le plus avancé après 20 secondes). Gagnant +2 pts, perdant −2 pts.",
  s5: "⏱️ STOP AU CHRONO. ① Un temps cible est annoncé (4, 5, 7, 10 secondes… ça change à chaque fois). ② Le chrono démarre puis DISPARAÎT : continue à compter dans ta tête. ③ Appuie sur STOP quand tu penses avoir atteint le temps cible. Le plus proche gagne +2 pts, l'autre −2 pts.",
  simon: "🎨 DÉFI DES COULEURS. ① REGARDE : 4 grosses tuiles de couleur s'allument une par une. Ne touche à rien pendant ce temps ! ② Quand c'est écrit « À TOI ! », touche les tuiles dans le MÊME ORDRE que ce que tu as vu. ③ Si tu te trompes, c'est perdu pour la manche. La suite s'allonge à chaque manche. Premier à 2 manches gagné : +2 pts, l'autre −2 pts.",
  odd: "🔍 L'INTRUS. ① Une grille d'émojis presque tous identiques s'affiche. ② Touche le SEUL qui est différent, le plus vite possible. ③ Un seul essai par manche : si tu te trompes, c'est fini pour cette manche. Premier à 3 manches : +2 pts, l'autre −2 pts.",
  pendu: "🪢 PENDU. ① Un mot est caché (des cases vides). ② Choisis une lettre (15 secondes). ③ Lettre dans le mot : elle apparaît et tu REJOUES. Lettre absente : le bonhomme se dessine un peu plus et c'est à l'autre… ④ Celui qui trouve la dernière lettre gagne. Si le bonhomme est pendu, celui qui a fait l'erreur perd !",
  ttt: "⭕ MORPION. ① Chacun son tour, touche une case vide pour poser ta croix ou ton rond (10 secondes par coup). ② Aligne 3 symboles (ligne, colonne ou diagonale) pour gagner la partie. Premier à 2 parties : +2 pts, l'autre −2 pts.",
  bat: "🚢 BATAILLE NAVALE. ① Au début, touche 3 cases de ta grille pour cacher tes 3 bateaux. ② Ensuite chacun son tour : touche une case de la grille adverse pour tirer (💥 touché, 🌊 raté). ③ Le premier qui coule les 3 bateaux adverses gagne +2 pts, l'autre −2 pts.",
  tap: "👆 TAPE-TAPE. ① Quand le décompte finit, un énorme bouton occupe tout l'écran. ② Pendant 10 secondes, tape dessus le plus de fois possible ! ③ Celui qui a tapé le plus gagne +2 pts, l'autre −2 pts.",
  rps: "✊ PIERRE-FEUILLE-CISEAUX. ① Choisis en secret : pierre, feuille ou ciseaux. ② Quand les deux ont choisi, on dévoile. Pierre bat ciseaux, ciseaux battent feuille, feuille bat pierre. Égalité = on rejoue. ③ Premier à 2 manches : +2 pts, l'autre −2 pts.",
  pen: "⚽ PENALTY. ① Chacun son tour : l'un TIRE, l'autre est GARDIEN. ② Le tireur choisit gauche, centre ou droite ; le gardien choisit aussi son côté de plongeon. ③ Même côté = arrêté ! Côté différent = BUT. 3 tirs chacun : le meilleur gagne +2 pts, l'autre −2 pts.",
  ref: "⚡ RÉFLEXE. ① Appuie sur le gros bouton « Attends… » et reste prêt. ② À un moment au hasard il passe au VERT : tape-le immédiatement, le premier gagne la manche. ③ Attention : taper trop tôt (avant le vert) = manche perdue ! Premier à 2 manches : +2 pts, l'autre −2 pts."
};
const hotFuse = () => ""; // l'ancienne barre est remplacée par la mèche de la bombe (hotBomb)
const hotBomb = (x) => { // bombe dessinée : la mèche brûle et raccourcit, mais pas à vitesse exacte (ordre d'idée seulement)
  const F = x.fl > 0 ? Math.max(0, Math.min(1, x.fl / x.ft)) * 100 : 100, k = 0.55 + ((((x.ft | 0) * 7919) % 1000) / 1000) * 1.0, D = Math.max(0.2, (x.fl * k) / 1000), P = "M100 54 C100 30 124 16 146 24 S178 18 184 40";
  const anim = x.fl > 0 ? `<animate attributeName="stroke-dasharray" from="${F} 100" to="0 100" dur="${D}s" fill="freeze"/>` : "", spark = x.fl > 0 ? `<animateMotion dur="${D}s" fill="freeze" calcMode="linear" keyPoints="${F / 100};0" keyTimes="0;1" path="${P}"/>` : `<animateMotion dur="1s" fill="freeze" keyPoints="1;1" keyTimes="0;1" calcMode="linear" path="${P}"/>`;
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="hbg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6b7480"/><stop offset=".45" stop-color="#262b33"/><stop offset="1" stop-color="#0b0d10"/></radialGradient></defs><circle cx="100" cy="124" r="64" fill="url(#hbg)"/><rect x="86" y="52" width="28" height="18" rx="4" fill="#3a4049"/><path d="${P}" pathLength="100" fill="none" stroke="#d8b878" stroke-width="6" stroke-linecap="round" stroke-dasharray="${F} 100">${anim}</path><g><circle r="11" fill="#ff7a2e" opacity=".9"><animate attributeName="r" values="9;14;9" dur=".25s" repeatCount="indefinite"/></circle><circle r="5" fill="#fff2a8"/>${spark}</g></svg>`;
};
const DIRS = ["à gauche", "au centre", "à droite"], dirIco = [0, 90, 180].map((r) => `<svg viewBox="0 0 24 24" width="44" height="44" style="transform:rotate(${r}deg)"><path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
let bcval = "", dival = "", tapTot = 0, tapN = 0, tapT = 0;
const t5 = (ms) => (ms == null ? "—" : (ms / 1000).toFixed(2) + " s");
function gameExtra(d) {
  const x = d.gx || {};
  if (d.kind === "hot" && x.boom) return `<p class="sub">💥 La patate a explosé chez ${esc(x.boom)} !</p>`;
  if (d.kind === "s5") return `<p class="sub">${esc(d.a)} : ${t5(x.ta)} · ${esc(d.b)} : ${t5(x.tb)}</p>`;
  if (d.kind === "bat" && x.shipsA) return `<p class="sub">Tous les bateaux sont dévoilés sur la télé</p>`;
  return "";
}
const batCell = (i, shots, ships, click) => { const z = shots.find((q) => q[0] === i); const t = z ? (z[1] ? "💥" : "🌊") : ships && ships.includes(i) ? "🚢" : ""; return click && !z ? `<button class="bcell" data-mg="${i}">${t}</button>` : `<span class="bcell ${z ? (z[1] ? "hit" : "miss") : ""}">${t}</span>`; };
const batGrid = (shots, ships, click) => `<div class="batg">${Array.from({ length: 16 }, (_, i) => batCell(i, shots, ships, click)).join("")}</div>`;
function gameUi(d, tv, boss) { // les nouveaux jeux : même affichage sur la télé (tout le monde voit en direct) et sur les téléphones (avec les boutons)
  const x = d.gx || {}, me = !tv && d.meIn, res = d.ph === "res";
  if (d.kind === "hot") {
    if (tv) return `<div class="hotbomb">${hotBomb(x)}</div><div class="author">🔥 ${esc(x.holder)}</div><p>${x.passes} passes</p>`;
    return x.meHold ? `<div class="hotbomb">${hotBomb(x)}</div><button class="reflex wait hotbtn" data-mg="0">🔥 RENVOIE VITE !</button>` : `<div class="hotbomb away">${hotBomb(x)}</div><p class="sub">${me ? "Elle est chez " + esc(x.holder) + "… ne la reprends pas ! 😅" : esc(x.holder) + " tient la patate…"}</p>`;
  }
  if (d.kind === "arm") {
    const pos = x.pos || 0, lead = pos < -8 ? d.a : pos > 8 ? d.b : null, hot = Math.abs(pos) > 32;
    const scene = `<div class="armscene ${hot ? "hot" : ""}"><div class="armnames"><span class="${pos < -8 ? "lead" : ""}" style="color:#6cb4ff">${esc(d.a)}</span><span class="${pos > 8 ? "lead" : ""}" style="color:#ff8a80">${esc(d.b)}</span></div><div class="armtable"><i class="armgoal l">🏁</i><i class="armgoal r">🏁</i><div class="armmid" style="left:${50 + pos}%;transform:translateX(-50%) rotate(${pos * 0.5}deg)">🤜🤛</div></div><div class="armbar"><b style="width:${50 + pos}%"></b></div><p class="armtxt">${d.ph === "wait" ? "😤 Prêts ?…" : lead ? `🔥 ${esc(lead)} prend l'avantage !` : "⚖️ Égalité parfaite…"}</p></div>`;
    if (d.ph === "wait") return scene;
    return scene + (me ? `<button class="reflex go tapb" data-tap="1">💪 TAPE TAPE TAPE !</button>` : tv ? "" : boss ? `<p class="sub">🎮 Pour jouer depuis ce téléphone, touche « Mon écran joueur » en bas</p>` : "") + miniTimer;
  }
  if (d.kind === "s5") {
    if (d.ph === "wait") return `<div class="author">⏱️ Prêts ?</div><p class="sub">Un chrono démarre… arrête-le à <b>${x.tg || 5} secondes</b> pile !</p>`;
    return `<div class="author">🎯 Vise ${x.tg || 5} secondes</div><div class="s5c" id="s5c">0.00</div><p class="sub">${esc(d.a)} ${x.sa ? "✅" : "⏳"} · ${esc(d.b)} ${x.sb ? "✅" : "⏳"}</p>` + (me && !x.meStopped ? `<button class="reflex go" data-mg="0">⏱️ STOP !</button>` : me ? `<p class="sub">✅ Arrêté, attends l'autre…</p>` : "");
  }
  if (d.kind === "simon") {
    const can = me && d.ph === "in" && !x.meFin, st = (p, dn, f) => (dn ? "✅" : f ? "❌" : p + "/" + x.len);
    const tiles = [0, 1, 2, 3].map((i) => `<button class="sc sc${i}" data-sc="${i}" ${can ? `data-mg="${i}"` : "disabled"}></button>`).join("");
    return `<div class="simon">${tiles}</div>` + (d.ph === "show" ? `<p class="sub simonmsg">👀 REGARDE ! ${x.len} couleurs vont s'allumer. Retiens l'ordre, <b>ne touche pas encore !</b></p>` : `${can ? `<p class="sub simonmsg go">👉 À TOI ! Touche les couleurs dans le même ordre (${x.len} au total)</p>` : ""}<p class="sub">${esc(d.a)} ${st(x.pa, x.da, x.fa)} · ${esc(d.b)} ${st(x.pb, x.db, x.fb)}</p>`) + (res ? `<div class="author">${gameLast(d)}</div>` : miniTimer);
  }
  if (d.kind === "odd") {
    const og = x.og; if (!og) return "";
    const can = me && d.ph === "play" && !x.meWrong;
    const cells = Array.from({ length: 30 }, (_, i) => { const e = i === og.p ? og.o : og.b; return can ? `<button class="oc" data-mg="${i}">${e}</button>` : `<span class="oc ${res && i === og.p ? "hit" : ""}">${e}</span>`; }).join("");
    return `<p class="sub">Manche ${Math.min(d.rd + (res ? 0 : 1), 5)} · touche celui qui est différent !</p><div class="oddgrid">${cells}</div>${x.meWrong ? `<p class="sub">⛔ Raté ! Un seul essai par manche…</p>` : ""}` + (res ? `<div class="author">${gameLast(d)}</div>` : miniTimer);
  }
  if (d.kind === "pendu") {
    const mk = x.mask || [], bad = x.bad || [], g = x.g || [];
    const letters = (x.word ? x.word.split("") : mk).map((c, i) => `<span class="pdl ${mk[i] === "_" ? (x.word ? "miss" : "") : "on"}">${c === "_" ? "" : esc(c)}</span>`).join("");
    const keys = !tv && x.meTurn && d.ph === "play" ? `<div class="pdkb">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((L, i) => `<button class="pdk ${bad.includes(L) ? "bad" : g.includes(L) ? "used" : ""}" data-mg="${i}" ${g.includes(L) ? "disabled" : ""}>${L}</button>`).join("")}</div>` : "";
    const fin = res && d.last, banner = !fin ? "" : tv || !x.won ? `<div class="pdban ${x.hung ? "lose" : "win"}">${x.hung ? "💀 PERDU : " + esc(x.loseN || "") : "🏆 GAGNÉ : " + esc(x.winN || "")}</div>` : x.won > 0 ? `<div class="pdban win">🏆 GAGNÉ !</div>` : `<div class="pdban lose">💀 PERDU !</div>`;
    return banner + `<div class="pdwrap">${penduSvg(x.err || 0, fin ? (x.hung ? "hung" : "joy") : "")}<div class="pdr"><div class="pdword">${letters}</div><p class="sub">Ratés : ${bad.map((c) => `<b class="pdbad">${c}</b>`).join(" ") || "aucun"} · ${x.err || 0}/7</p></div></div>` + (res ? `<div class="author">${gameLast(d)}</div>` : `<div class="author">Au tour de ${esc(x.tt || "")}</div>${miniTimer}`) + keys;
  }
  if (d.kind === "ttt") {
    const bd = x.bd || Array(9).fill(0);
    const cells = bd.map((v, i) => { const m = v === 1 ? "❌" : v === 2 ? "⭕" : ""; return !tv && x.meTurn && d.ph === "play" && !v ? `<button class="tc" data-mg="${i}">${m}</button>` : `<span class="tc ${(x.line || []).includes(i) ? "win" : ""}">${m}</span>`; }).join("");
    return `<div class="tttg">${cells}</div><p class="sub">${esc(d.a)} ❌ · ${esc(d.b)} ⭕</p>` + (res ? `<div class="author">${gameLast(d)}</div>` : `<div class="author">Au tour de ${esc(x.tt || "")} ${x.tt === d.a ? "❌" : "⭕"}</div>${miniTimer}`);
  }
  if (d.kind === "bat") {
    if (d.ph === "place") {
      if (me && x.mine) return `<p class="batmsg on">⚓ Place tes 3 bateaux : touche 3 cases pour les poser (touche à nouveau pour retirer)</p><p class="sub">Bateaux posés : <b>${x.mine.length}/3</b></p>${batGrid([], x.mine, true)}${x.mine.length === 3 ? `<p class="sub">✅ Prêt, on attend l'autre…</p>` : ""}${miniTimer}`;
      return `<div class="author">⚓ Placement des bateaux…</div><p class="sub">${esc(d.a)} ${x.ra}/3 · ${esc(d.b)} ${x.rb}/3</p>${miniTimer}`;
    }
    const mineShots = x.side === "a" ? x.sa : x.sb, oppShots = x.side === "a" ? x.sb : x.sa, cnt = (a) => (a || []).filter((z) => z[1]).length;
    if (me && x.mine) return `<p class="batmsg ${x.meTurn ? "on" : ""}">${x.meTurn ? "🎯 À TOI ! Touche une case de la mer ennemie" : "⏳ " + esc(x.tt || "") + " tire… patiente"}</p><p class="sub"><b>🌊 MER ENNEMIE</b> : tes tirs (💥 touché · 🌊 raté)</p>${batGrid(mineShots, null, x.meTurn && d.ph === "play")}<p class="sub"><b>🛡️ TA FLOTTE</b> : 🚢 tes bateaux, 💥 touchés par l'ennemi</p><div class="batsm">${batGrid(oppShots, x.mine, false)}</div><p class="sub">Tu as touché <b>${cnt(mineShots)}/3</b> · Il t'a touché <b>${cnt(oppShots)}/3</b></p>${d.ph === "play" ? miniTimer : ""}`;
    return `<div class="author">🎯 Tour de ${esc(x.tt || "")}</div><p class="sub">💥 touché · 🌊 raté · le premier à toucher les 3 bateaux adverses gagne</p><div class="batrow"><div><p class="sub">Tirs de ${esc(d.a)} (${cnt(x.sa)}/3)</p>${batGrid(x.sa || [], x.shipsB, false)}</div><div><p class="sub">Tirs de ${esc(d.b)} (${cnt(x.sb)}/3)</p>${batGrid(x.sb || [], x.shipsA, false)}</div></div>${d.step === "play" ? miniTimer : ""}`;
  }
  return "";
}
let s5k = "", s5t = 0, smk = "";
const allume = (c, ms) => document.querySelectorAll(`.simon [data-sc="${c}"]`).forEach((t) => { t.classList.add("lit"); clearTimeout(t._l); t._l = setTimeout(() => t.classList.remove("lit"), ms); try { t.animate([{ opacity: 1, transform: "scale(1.09)", filter: "brightness(1.5)", boxShadow: "0 0 0 6px #fff, 0 0 40px #fff" }, { opacity: 1, transform: "scale(1.09)", filter: "brightness(1.5)", boxShadow: "0 0 0 6px #fff, 0 0 40px #fff", offset: 0.8 }, { opacity: t.dataset.mg != null ? 1 : 0.32 }], ms); } catch {} }); // animation : elle survit aux mises à jour de l'écran
setInterval(() => { // chrono « 5 secondes » (visible 2 s puis caché) et animation de la suite de Simon
  const es = document.querySelectorAll("#s5c"); // sans télé, le jeu est deux fois dans la page : on anime les deux copies
  if (es.length && S?.mini) { const k = "" + S.mini.at; if (k !== s5k) { s5k = k; s5t = performance.now(); } const el = (performance.now() - s5t) / 1000; es.forEach((e) => (e.textContent = el < 2 ? el.toFixed(2) : "?.??")); }
  const m = S?.mini;
  if (m?.kind === "simon" && m.ph === "show" && m.gx?.seq) { const k = m.at + ":" + m.rd; if (k !== smk) { smk = k; m.gx.seq.forEach((c, i) => { setTimeout(() => { if (S?.mini?.kind === "simon" && S.mini.ph === "show") { allume(c, 560); beep(330 + c * 110, 0.25, "sine", 0.3); } }, 3600 + i * 800); }); } }
}, 60);
function penScene(d) { // but en plein écran, en direct : le tireur et le gardien choisissent, suspense, puis le ballon part dans la lucarne
  const l = d.last, res = d.ph === "res" && l, shot = res ? l.shot : null, dive = res ? l.dive : null, x = d.gx || {};
  const cls = res ? (shot == null ? "pnone" : `pshot s${shot} ${l.goal ? "pgoal" : "psave"} dv${dive == null ? 1 : dive}`) : "pwait";
  const msg = res ? (shot == null ? `<div class="penmsg miss">😬 ${esc(l.shooter)} n'a pas tiré !</div>` : l.goal ? `<div class="penmsg goal">⚽ BUUUT !</div>` : `<div class="penmsg save">🧤 ARRÊTÉ !</div>`) : "";
  const susp = res && shot != null ? `<div class="pensusp">😰 Suspense…</div>` : "";
  const who = !res ? `<div class="penwho"><span class="${x.ps ? "ok" : ""}">⚽ ${esc(d.shooter || "")} ${x.ps ? "a choisi ✅" : "choisit…"}</span><span class="${x.pk ? "ok" : ""}">🧤 ${esc(x.kp || "")} ${x.pk ? "est prêt ✅" : "hésite…"}</span></div>` : "";
  return `<div class="penscene ${cls}"><div class="pengrass"></div><div class="pengoal"><div class="pennet"></div><div class="penkeeper"><svg viewBox="0 0 120 150"><defs><linearGradient id="kj" x1="0" x2="1"><stop offset="0" stop-color="#ffe45c"/><stop offset=".6" stop-color="#fdd835"/><stop offset="1" stop-color="#e0a800"/></linearGradient><linearGradient id="ks" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd9b0"/><stop offset="1" stop-color="#eaa878"/></linearGradient><radialGradient id="kg" cx=".4" cy=".35"><stop offset="0" stop-color="#ff9a6b"/><stop offset="1" stop-color="#e64a19"/></radialGradient></defs><ellipse cx="60" cy="144" rx="36" ry="6" fill="#000" opacity=".3"/><rect x="40" y="104" width="15" height="32" rx="5" fill="#fff" stroke="#b0bec5"/><rect x="65" y="104" width="15" height="32" rx="5" fill="#fff" stroke="#b0bec5"/><rect x="40" y="110" width="15" height="5" fill="#1d3f9a"/><rect x="65" y="110" width="15" height="5" fill="#1d3f9a"/><ellipse cx="46" cy="139" rx="11" ry="5.5" fill="#15181c"/><ellipse cx="74" cy="139" rx="11" ry="5.5" fill="#15181c"/><path d="M36 82 H84 L87 112 H62 L60 98 L58 112 H33 Z" fill="#263238" stroke="#11181c"/><path d="M33 50 Q60 40 87 50 L89 90 H31 Z" fill="url(#kj)" stroke="#c79100" stroke-width="2"/><path d="M49 45 L60 59 L71 45" fill="#fff3b0" stroke="#c79100" stroke-width="2" stroke-linejoin="round"/><text x="60" y="82" font-size="22" font-weight="900" text-anchor="middle" fill="#b36b00" font-family="Arial,sans-serif">1</text><path d="M36 54 Q16 46 9 22" stroke="#c79100" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M36 54 Q16 46 9 22" stroke="url(#kj)" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M84 54 Q104 46 111 22" stroke="#c79100" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M84 54 Q104 46 111 22" stroke="url(#kj)" stroke-width="14" stroke-linecap="round" fill="none"/><g fill="url(#kg)" stroke="#b23c0d" stroke-width="1.5"><circle cx="8" cy="16" r="12"/><circle cx="1" cy="5" r="4.5"/><circle cx="8" cy="2" r="4.5"/><circle cx="15" cy="5" r="4.5"/><circle cx="112" cy="16" r="12"/><circle cx="105" cy="5" r="4.5"/><circle cx="112" cy="2" r="4.5"/><circle cx="119" cy="5" r="4.5"/></g><rect x="54" y="38" width="12" height="12" fill="#eaa878"/><circle cx="43" cy="28" r="4.5" fill="#eaa878" stroke="#c98a5a"/><circle cx="77" cy="28" r="4.5" fill="#eaa878" stroke="#c98a5a"/><circle cx="60" cy="27" r="18" fill="url(#ks)" stroke="#c98a5a" stroke-width="1.5"/><path d="M42 24 Q42 6 60 6 Q78 6 78 24 Q70 14 60 15 Q50 14 42 24Z" fill="#3b2a1a"/><ellipse cx="53" cy="28" rx="3.8" ry="4.4" fill="#fff"/><ellipse cx="67" cy="28" rx="3.8" ry="4.4" fill="#fff"/><circle cx="54" cy="29" r="2.2" fill="#222"/><circle cx="68" cy="29" r="2.2" fill="#222"/><path d="M48 21 L57 23 M72 21 L63 23" stroke="#3b2a1a" stroke-width="2.2" stroke-linecap="round"/><path d="M52 37 Q60 43 68 37" stroke="#8a3b2a" stroke-width="2.2" fill="#fff" stroke-linecap="round"/></svg></div></div><div class="penball"><span>⚽</span></div>${susp}${msg}<div class="penflash"></div></div>${who}` + (res ? `<p class="sub">${esc(l.shooter)} tire ${DIRS[l.shot] ?? ""}${l.dive != null ? " · " + esc(l.keeper) + " plonge " + DIRS[l.dive] : ""}</p>` : `${d.role ? "" : ""}${miniTimer}`);
}
const scoreVs = (d) => `<div class="calcscore"><span>${av(d.a, d.aPid, d.aFace)}<i>${esc(d.a)}</i><b>${d.sa}</b></span><span><b>${d.sb}</b><i>${esc(d.b)}</i>${av(d.b, d.bPid, d.bFace)}</span></div>`;
function gameTv(d) {
  const sc = scoreVs(d);
  if (d.step !== "play") return sc + `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div><p>${d.win !== "tie" ? esc(d.win) + " +2 · " + esc(d.lose) + " −2" : "Personne ne perd de points"}</p>${gameExtra(d)}` + (d.kind === "bat" && d.gx?.shipsA ? `<div class="batrow"><div>${batGrid(d.gx.sa || [], d.gx.shipsB, false)}</div><div>${batGrid(d.gx.sb || [], d.gx.shipsA, false)}</div></div>` : "");
  if (NEWK.includes(d.kind)) return sc + gameUi(d, true);
  if (d.kind === "ref") return sc + (d.ph === "res" ? `<div class="author">${gameLast(d)}</div>` : `<div class="reflexTv ${d.ph === "go" ? "go" : "wait"}">${d.ph === "go" ? "TAPE !" : "Attends…"}</div>`);
  if (d.kind === "tap") return sc + (d.ph === "wait" ? `<div class="goalTv">👆</div><div class="author">Prêts ?</div>` : `<div class="goalTv">👆</div><div class="author">TAPEZ TAPEZ TAPEZ !</div>${miniTimer}`);
  if (d.kind === "rps") return sc + (d.ph === "res" ? `<div class="goalTv">${RPS[d.last?.pa] ?? "❔"} ⚔️ ${RPS[d.last?.pb] ?? "❔"}</div><div class="author">${gameLast(d)}</div>` : `<div class="goalTv">✊✋✌️</div><p>Choisissez en secret sur vos téléphones…</p>${miniTimer}`);
  return sc + penScene(d);
}
const penduSvg = (n, mode) => { // mode : "hung" = le pendu se balance, "joy" = il est sauvé et fait la fête
  const joy = mode === "joy", hung = mode === "hung", k = joy || hung ? 6 : n;
  const fig = `${k >= 1 ? '<circle cx="85" cy="40" r="12"/>' : ""}${k >= 2 ? '<path d="M85 52V92"/>' : ""}${k >= 3 ? `<path d="${joy ? "M85 62L66 44" : "M85 62L68 80"}"/>` : ""}${k >= 4 ? `<path d="${joy ? "M85 62L104 44" : "M85 62L102 80"}"/>` : ""}${k >= 5 ? '<path d="M85 92L70 118"/>' : ""}${k >= 6 ? '<path d="M85 92L100 118"/>' : ""}`;
  const face = hung ? '<g stroke="#ff6b6b" stroke-width="3" stroke-linecap="round"><path d="M79 35l5 5M84 35l-5 5M86 35l5 5M91 35l-5 5"/></g>' : joy ? '<g stroke="#8dffb0" stroke-width="3" stroke-linecap="round" fill="none"><path d="M80 37v1M90 37v1M79 44q6 6 12 0"/></g>' : n >= 7 ? '<g stroke="#ff6b6b" stroke-width="3" stroke-linecap="round"><path d="M79 35l5 5M84 35l-5 5M86 35l5 5M91 35l-5 5"/></g>' : "";
  return `<svg class="pdsvg" viewBox="0 0 120 140"><g stroke="#e8d9b0" stroke-width="5" stroke-linecap="round" fill="none"><path d="M10 134H70M30 134V10H85${joy ? "" : "V28"}"/><g class="pdfig ${hung ? "swing" : joy ? "joy" : ""}">${fig}${face}</g></g></svg>`;
};
function gameLast(d) { const l = d.last; if (!l) return ""; if (d.kind === "pendu") return l.hung ? `💀 ${esc(l.w === d.a ? d.b : d.a)} est pendu ! Le mot : <b>${esc(l.word)}</b>` : `🏆 ${esc(l.w)} trouve le mot <b>${esc(l.word)}</b> !`; if (d.kind === "simon") return l.w ? `🏆 ${esc(l.w)} a réussi la suite de ${l.len} !` : "🤝 Égalité sur cette suite"; if (d.kind === "odd") return l.w ? `✅ ${esc(l.w)} a trouvé l'intrus !` : "😅 Personne n'a trouvé"; if (d.kind === "ttt") return l.w ? `🏆 ${esc(l.w)} gagne la partie` : "🤝 Match nul"; if (d.kind === "rps") return `${RPS[l.pa] ?? "❔"} ${esc(d.a)} · ${RPS[l.pb] ?? "❔"} ${esc(d.b)}<br>${l.w ? "🏆 " + esc(l.w) + " gagne la manche" : "🤝 Égalité, on rejoue"}`; if (d.kind === "ref") return l.fs ? `😬 ${esc(l.fs)} a tapé trop tôt !` : l.w ? `🏆 ${esc(l.w)} · ${(l.ms / 1000).toFixed(2)} s` : "Personne n'a tapé"; return l.shot == null ? `😬 ${esc(l.shooter)} n'a pas tiré !` : l.goal ? `⚽ BUT ! ${esc(l.shooter)} tire ${DIRS[l.shot]}${l.dive != null ? ", " + esc(l.keeper) + " plonge " + DIRS[l.dive] : ""}` : `🧤 ARRÊTÉ ! ${esc(l.shooter)} tire ${DIRS[l.shot]}, ${esc(l.keeper)} plonge ${DIRS[l.dive]}`; }
const miniT = (d) => (d.type === "game" && { pen: "⚽ Duel de penalty", ref: "⚡ Duel de réflexe", tap: "👆 Duel de tape-tape", rps: "✊ Pierre-feuille-ciseaux", hot: "🔥 Patate chaude", arm: "💪 Bras de fer", s5: "⏱️ Stop au chrono", simon: "🎨 Simon", odd: "🔍 Trouve l'intrus", ttt: "⭕ Morpion", bat: "🚢 Bataille navale", pendu: "🪢 Pendu" }[d.kind]) || (d.type === "calc" && { quiz: "❓ Duel de quiz", vf: "⚡ Duel vrai ou faux" }[d.kind]) || MINI_T[d.type];
const MINI_T = { bac: "🔤 Petit bac", dicton: "📜 Le dicton à trous", vf: "⚡ Vrai ou faux express", chaise: "🪑 Chaise musicale du buzz", pred: "🔮 Le pari", fight: "🥊 Face à face", calc: "🧮 Duel de calcul" };
const miniTimer = `<div class="mimetimer sm" id="mit"></div>`;
/* épreuves de défi : nom, couleur, règle en une phrase, logo dessiné pour le jeu */
const EPR = {
  calc: ["Calcul", "#1F6FD6", "5 calculs, le plus rapide marque.", '<rect x="14" y="7" width="36" height="50" rx="7" fill="#F4F8FF"/><rect x="19" y="12" width="26" height="12" rx="3" fill="#17346F"/><path d="M39 15v6" stroke="#7CF0A0" stroke-width="3" stroke-linecap="round"/><g fill="#9FB6DF"><rect x="19" y="29" width="7" height="7" rx="2"/><rect x="28.500" y="29" width="7" height="7" rx="2"/><rect x="19" y="38" width="7" height="7" rx="2"/><rect x="28.500" y="38" width="7" height="7" rx="2"/><rect x="19" y="47" width="7" height="6" rx="2"/><rect x="28.500" y="47" width="7" height="6" rx="2"/></g><rect x="38" y="29" width="7" height="7" rx="2" fill="#F08A24"/><rect x="38" y="38" width="7" height="15" rx="2" fill="#DB412D"/>'],
  quiz: ["Quiz", "#5A3416", "5 questions, chacun à son rythme. Le plus de bonnes réponses gagne.", '<path d="M32 5a19 19 0 0 0-11 34c2 2 3 4 3 7h16c0-3 1-5 3-7A19 19 0 0 0 32 5z" fill="#FFD04A"/><path d="M22 14a14 14 0 0 1 8-5" stroke="#fff" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M26.500 20a5.500 5.500 0 1 1 8.500 4.600c-2 1.300-3 2.200-3 4.400" stroke="#0A1630" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="32" cy="35" r="2.600" fill="#0A1630"/><rect x="24" y="48" width="16" height="4" rx="2" fill="#DCE6F8"/><rect x="26" y="54" width="12" height="4" rx="2" fill="#9FB6DF"/>'],
  vf: ["Vrai ou faux", "#0D5C6B", "5 phrases, chacun à son rythme. Le plus de bonnes réponses gagne.", '<rect x="5" y="9" width="33" height="33" rx="9" fill="#2FB457"/><path d="M13 26l6 6 11-13" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="27" y="23" width="33" height="33" rx="9" fill="#E8412E" stroke="#0D5C6B" stroke-width="3"/><path d="M37 33l13 13M50 33L37 46" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'],
  pen: ["Penalty", "#237A35", "3 tirs chacun : trompe le gardien.", '<path d="M6 46V12h52v34" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M14 13v30M22 13v30M30 13v30M38 13v30M46 13v30M54 13v30M8 20h48M8 28h48M8 36h48" stroke="#fff" stroke-width="1" opacity=".5"/><circle cx="32" cy="43" r="15" fill="#fff"/><path d="M32 35l7.500 5.500-2.900 8.800h-9.200l-2.900-8.800z" fill="#17213A"/><path d="M32 35v-7M39.500 40.500l6.500-2M36.600 49.300l4 5.500M27.400 49.300l-4 5.500M24.500 40.500l-6.500-2" stroke="#17213A" stroke-width="2"/>'],
  ref: ["Réflexe", "#B8860B", "Tape dès que ça passe au vert.", '<path d="M36 4L12 36h15l-5 24 28-35H33z" fill="#fff"/><path d="M36 4L12 36h15l1.500-7H21z" fill="#FFE27A"/>'],
  tap: ["Tape-tape", "#C2571B", "Tape le plus de fois possible en 10 secondes.", '<circle cx="27" cy="22" r="17" fill="none" stroke="#fff" stroke-width="2.500" opacity=".55"/><circle cx="27" cy="22" r="10.500" fill="none" stroke="#fff" stroke-width="3"/><path d="M23 22a4 4 0 0 1 8 0v13l14 3c4 1 6 4 5.500 8L49 59H28L16 44c-2-3 1.500-6 4.500-4l2.500 2z" fill="#FFD9B0"/><path d="M28 59h21l.6-5H25z" fill="#1F6FD6"/>'],
  rps: ["Pierre feuille ciseaux", "#0D8C82", "Premier à 2 manches.", '<path d="M7 24c0-9 7-15 15-14 8 0 13 6 12 13s-6 12-14 12S7 31 7 24z" fill="#8A97B2"/><path d="M12 20c2-4 5-6 9-6" stroke="#C9D2E4" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M37 7h15l6 6v19H37z" fill="#fff"/><path d="M52 7v6h6z" fill="#BFD0EE"/><path d="M41 18h12M41 24h12" stroke="#9FB6DF" stroke-width="2.500" stroke-linecap="round"/><path d="M22 38l18 14M42 38L24 52" stroke="#E6EEFB" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="54" r="5" fill="none" stroke="#DB412D" stroke-width="4"/><circle cx="44" cy="54" r="5" fill="none" stroke="#DB412D" stroke-width="4"/>'],
  hot: ["Patate chaude", "#8E1F14", "Renvoie la bombe avant qu'elle explose.", '<circle cx="28" cy="38" r="20" fill="#1A2134"/><path d="M16 34a13 13 0 0 1 9-9" stroke="#7E8CAB" stroke-width="4" stroke-linecap="round" fill="none"/><rect x="33" y="14" width="11" height="9" rx="2" transform="rotate(38 38 18)" fill="#46526F"/><path d="M43 17c3-6 6-7 10-5" stroke="#E9D3A0" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M54 3l2 6 6-1-4 5 4 5-6-1-3 5-1-6-6-2 5-3z" fill="#FFC42E"/><circle cx="54" cy="12" r="2.600" fill="#fff"/>'],
  arm: ["Bras de fer", "#A3322A", "Appuie comme un fou pour pousser la barre.", '<path d="M4 50h56v8H4z" fill="#6B3A1C"/><path d="M4 50h56v3H4z" fill="#9A5A30"/><path d="M8 50l9-23 12-7 7 8-8 9-2 13z" fill="#F3C39A"/><path d="M56 50l-9-23-11-8-8 8 9 10 3 13z" fill="#B87848"/><path d="M26 21l9-6 8 6-1 9-9 3-7-4z" fill="#F3C39A"/><path d="M31 17l5 7M36 15l5 7" stroke="#C98F62" stroke-width="2" stroke-linecap="round"/><path d="M8 50l4-11 13 4-1 7zM56 50l-4-11-13 4 1 7z" fill="#1F6FD6"/>'],
  s5: ["Stop au chrono", "#24407F", "Arrête le chrono invisible au bon moment.", '<rect x="27" y="3" width="10" height="7" rx="2" fill="#F5BE3C"/><path d="M47 13l5 5" stroke="#F5BE3C" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="36" r="23" fill="#F5BE3C"/><circle cx="32" cy="36" r="18" fill="#fff"/><path d="M32 36V18a18 18 0 0 1 17 12z" fill="#DB412D"/><path d="M32 21v3M47 36h-3M32 51v-3M17 36h3" stroke="#0A1630" stroke-width="2.500" stroke-linecap="round"/><path d="M32 36l9-7" stroke="#0A1630" stroke-width="3.500" stroke-linecap="round"/><circle cx="32" cy="36" r="3" fill="#0A1630"/>'],
  simon: ["Simon", "#16213F", "Refais la suite de couleurs.", '<path d="M30 6A26 26 0 0 0 6 30h13a13 13 0 0 1 11-11z" fill="#3FBF55"/><path d="M34 6a26 26 0 0 1 24 24H45a13 13 0 0 0-11-11z" fill="#EF4A36"/><path d="M6 34a26 26 0 0 0 24 24V45a13 13 0 0 1-11-11z" fill="#FFC42E"/><path d="M58 34a26 26 0 0 1-24 24V45a13 13 0 0 0 11-11z" fill="#3F8CF0"/><circle cx="32" cy="32" r="8" fill="#fff"/>'],
  odd: ["L'intrus", "#1B6E8C", "Trouve le seul qui est différent.", '<g fill="#fff"><circle cx="13" cy="14" r="6"/><circle cx="30" cy="14" r="6"/><circle cx="13" cy="31" r="6"/><circle cx="13" cy="48" r="6"/><circle cx="47" cy="14" r="6"/></g><circle cx="35" cy="35" r="14" fill="#CFE6FF" stroke="#F5BE3C" stroke-width="4.500"/><path d="M46 46l12 12" stroke="#F5BE3C" stroke-width="7" stroke-linecap="round"/><path d="M35 26l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300-5.600-3.200-5.600 3.200 1.300-6.300-4.700-4.300 6.300-.7z" fill="#DB412D"/>'],
  ttt: ["Morpion", "#2B4FA8", "Aligne 3 symboles, premier à 2 parties.", '<path d="M23 7v50M41 7v50M7 23h50M7 41h50" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path d="M9 9l9 9M18 9l-9 9M27.500 27.500l9 9M36.500 27.500l-9 9M46 46l9 9M55 46l-9 9" stroke="#FF7A5C" stroke-width="4.500" stroke-linecap="round"/><circle cx="50.500" cy="14" r="5" fill="none" stroke="#FFCF5C" stroke-width="4"/><circle cx="14" cy="50" r="5" fill="none" stroke="#FFCF5C" stroke-width="4"/>'],
  bat: ["Bataille navale", "#0B4F86", "Coule les 3 bateaux adverses.", '<path d="M33 8v14" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M34 8l12 4-12 4z" fill="#DB412D"/><path d="M21 22h23v8H21z" fill="#DCE6F8"/><path d="M15 30h34v7H15z" fill="#B4C5E4"/><path d="M6 37h52l-7 14H14z" fill="#5F7299"/><path d="M6 37h52l-1.500 3H7.500z" fill="#8FA2C8"/><circle cx="22" cy="44" r="2" fill="#fff"/><circle cx="32" cy="44" r="2" fill="#fff"/><circle cx="42" cy="44" r="2" fill="#fff"/><path d="M2 53q5-5 10 0t10 0 10 0 10 0 10 0 10 0v8H2z" fill="#4FB4F0"/>'],
  pendu: ["Pendu", "#7A4A12", "Devine le mot caché, lettre par lettre.", '<rect x="4" y="18" width="17" height="22" rx="4" fill="#fff"/><rect x="23.500" y="18" width="17" height="22" rx="4" fill="#FFCF5C"/><rect x="43" y="18" width="17" height="22" rx="4" fill="#fff"/><path d="M8.500 35l4-12 4 12M10 31.500h5" stroke="#0A1630" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M29.500 26a2.700 2.700 0 1 1 4 2.400c-1 .6-1.500 1.200-1.500 2.300" stroke="#0A1630" stroke-width="2.600" stroke-linecap="round" fill="none"/><circle cx="32" cy="34.500" r="1.700" fill="#0A1630"/><path d="M48 23h7l-7 12h7" stroke="#0A1630" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M5 47h15M24.500 47h15M44 47h15" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>'],
  fight: ["Gage jugé", "#A85A10", "Un gage à deux, les autres votent.", '<path d="M8 10c8 3 15 3 23 0 1 12-3 22-11.500 25C11 32 7 22 8 10z" fill="#FFCF5C"/><path d="M13 19q2.500-2 5 0M22 19q2.500-2 5 0M14 25q5.500 5 11 0" stroke="#0A1630" stroke-width="2.400" stroke-linecap="round" fill="none"/><path d="M34 26c8 3 15 3 23 0 1 12-3 22-11.500 25C37 48 33 38 34 26z" fill="#fff"/><path d="M39 36q2.500-2 5 0M48 36q2.500-2 5 0M40 45q5.500-5 11 0" stroke="#0A1630" stroke-width="2.400" stroke-linecap="round" fill="none"/>'],
};
EPR.quiz[1] = "#0E3F8F";
const eprKey = (d) => (d.type === "fight" ? "fight" : d.kind || "calc");
const eprLogo = (k, c = "") => `<span class="elogo ${c}" style="--k:${EPR[k]?.[1] || "#1F6FD6"}"><svg viewBox="0 0 64 64" aria-hidden="true">${EPR[k]?.[3] || ""}</svg></span>`;
function duelReady(d, s, me, boss) { // page de préparation d'un défi ou d'un duel, sur téléphone
  const k = eprKey(d), pick = me || boss, t = d.chal ? d.a : d.turnName || s.turn?.name || "", mine = !boss && d.meIn && !me;
  const rule = d.type === "fight" ? `« ${esc(d.text)} »` : EPR[k][2];
  let h = `<div class="dfpage"><div class="dfvs"><div>${av(d.a, d.aPid, d.aFace)}<b>${esc(d.a)}</b></div><i>${d.chal ? "Défi" : "Duel"}</i><div>${av(d.b, d.bPid, d.bFace)}<b>${esc(d.b)}</b></div></div>`;
  let sum = `<div class="dfsum">${eprLogo(k)}<div><b>${EPR[k][0]}${k === "calc" ? ` · ${{ facile: "facile", moyen: "moyen", dur: "dur" }[d.lvl] || ""}` : ""}</b><p>${rule}</p><p class="stake"><em>+2</em> au gagnant${d.chal || d.type !== "fight" ? " · <u>−2</u> au perdant" : ""}</p></div></div>`;
  if (d.type === "game" && GAMEHOW[d.kind]) sum += `<details class="howsm"><summary>Les règles en détail</summary>${GAMEHOW[d.kind]}</details>`;
  const T = me ? "Ton" : "Son";
  if (pick) { // tout tient sur un écran : adversaires, épreuves, puis la règle de l'épreuve choisie juste au-dessus du bouton
    const lv = k === "calc" ? `<div class="dflvl">${[["facile", "Facile"], ["moyen", "Moyen"], ["dur", "Dur"]].map(([q, n]) => `<button class="alt ${d.lvl === q ? "on" : ""}" data-mcl="${q}">${n}</button>`).join("")}</div>` : "";
    h = `<div class="dfpage dfpick"><h3>${T} adversaire</h3><div class="dfopp">${(d.opts || []).map((o) => `<button class="alt ${o.cur ? "on" : ""}" data-mcvs="${o.pid}">${av(o.name, o.pid, o.face)}<b>${esc(o.name)}</b>${d.eq ? "" : `<small>${o.pts} pt${o.pts > 1 ? "s" : ""}</small>`}</button>`).join("")}</div>`;
    if (d.chal) h += `<div class="dfgrid">${Object.keys(EPR).filter((q) => !d.kinds || d.kinds.includes(q)).map((q) => `<button class="${q === k ? "on" : ""}" style="--k:${EPR[q][1]}" data-mct="${q}"><svg viewBox="0 0 64 64" aria-hidden="true">${EPR[q][3]}</svg><b>${EPR[q][0]}</b></button>`).join("")}</div>`;
    return h + `<div class="dffoot">${sum}${lv}<button class="hot" id="migo">${d.chal ? "Lancer le défi" : "C'est parti"}</button></div></div>`;
  }
  if (mine) h += `<h2>${d.chal ? `${esc(d.a)} te défie !` : `Tu joues contre ${esc(d.a)}`}</h2>`;
  return h + sum + `<p class="sub">${esc(t)} lance quand il est prêt.</p></div>`;
}
function vfdUi(d, tv, boss) { // duel vrai ou faux ou quiz : chacun son écran et son rythme, résultats à la fin
  const pas = (i) => `<i class="vfpas">${Array.from({ length: d.n }, (_, k) => `<u class="${k < i ? "on" : ""}"></u>`).join("")}</i>`;
  if (d.step !== "play") {
    const T = (ms) => (ms / 1000).toFixed(1).replace(".", ",") + " s", pc = (r) => Math.round((r.ok / r.n) * 100);
    return `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div><div class="vfres">${d.res.map((r) => `<div class="${r.name === d.win ? "win" : ""}"><b>${esc(r.name)}</b><strong>${r.ok} / ${r.n}</strong><span>${pc(r)} % justes</span><span class="vfok">${r.rep.map((x) => (x ? "✅" : x === false ? "❌" : "⏱️")).join("")}</span><span>en ${T(r.ms)}</span></div>`).join("")}</div>${d.win !== "tie" ? `<p class="sub">${d.fast ? "Autant de bonnes réponses : le plus rapide gagne. " : ""}${esc(d.win)} +2 · ${esc(d.lose)} −2</p>` : `<p class="sub">Personne ne perd de points</p>`}<ol class="vfsol">${d.sol.map((q) => `<li>${esc(q.t)} <b>${esc(q.v)}</b></li>`).join("")}</ol>`;
  }
  const avance = `<div class="vfav"><span>${esc(d.a)}${pas(d.vfd.ia)}</span><span>${esc(d.b)}${pas(d.vfd.ib)}</span></div>`;
  if (tv || boss || !d.meIn) return `<div class="author">Chacun sur son écran !</div>${avance}<p class="sub">${d.kind === "vf" ? `${d.n} phrases, 10` : `${d.n} questions, 20`} secondes maximum chacune. Les résultats à la fin.</p>`;
  if (d.meFin) return `<div class="author">Terminé !</div><p class="sub">${esc(d.vfd.ia < d.n ? d.a : d.b)} finit ses réponses…</p>${avance}`;
  const l = d.meLast;
  return `<p class="sub">${d.kind === "vf" ? "Phrase" : "Question"} ${d.cur + 1} / ${d.n}</p><div class="calcq txt vfq">${esc(d.q)}</div>${d.kind === "vf" ? `<div class="vfbt"><button data-mch="0" data-i="${d.cur}" class="vrai">VRAI</button><button data-mch="1" data-i="${d.cur}" class="faux">FAUX</button></div>` : `<div class="chcol">${d.o.map((x, i) => `<button class="hot" data-mch="${i}" data-i="${d.cur}">${esc(x)}</button>`).join("")}</div>`}${miniTimer}<p class="sub vflast ${l ? (l.ok ? "ok" : "ko") : ""}">${l ? (l.ok ? "✅ Juste !" : `${l.ok === null ? "⏱️ Trop tard" : "❌ Raté"}, c'était ${esc(l.v)}`) : "Réponds à ton rythme, tu n'attends personne"}</p>`;
}
function penRole(d) { // tireur ou gardien : impossible de se tromper
  const t = d.role === "shoot", o = t ? d.gx?.kp : d.shooter;
  return `<div class="penrole ${t ? "tir" : "gar"}"><i>${t ? "⚽" : "🧤"}</i><b>${t ? "TU TIRES" : "TU ES GARDIEN"}</b><span>${t ? `${esc(o || "")} est dans les buts` : `${esc(o || "")} va tirer`}</span></div>`;
}
function miniPhone(d, s, boss) {
  const me = !boss && (d.chal ? d.myChal : s.myTurn), t = d.chal ? d.a : d.turnName || s.turn?.name || "";
  if (d.step === "ready" && (d.chal || d.auto)) return duelReady(d, s, me, boss);
  let h = `<div class="card"><h2>${miniT(d)}</h2>`;
  if (d.step === "ready") {
    const how = { game: GAMEHOW[d.kind], bac: "🔤 PETIT BAC. ① Une lettre et une catégorie s'affichent. ② Écris vite un mot de cette catégorie qui commence par la lettre. ③ Le plus rapide gagne +2 pts, le deuxième +1. Pas deux fois le même mot !", dicton: "📜 LE DICTON À TROUS. ① Un dicton s'affiche avec 1 à 3 mots cachés (des traits _____). ② Écris sur ton téléphone le ou les mots manquants, dans l'ordre, séparés par un espace. ③ Tu peux réessayer si tu te trompes. Le plus rapide gagne +2 pts, les autres bonnes réponses +1.", vf: "Une phrase, tout le monde répond VRAI ou FAUX en 10 s. Le plus rapide des bons gagne +2, les autres bons +1.", chaise: "La musique joue, puis s'arrête d'un coup : le premier à buzzer gagne +1. Buzzer trop tôt = −1 !", pred: "Tout le monde parie : le joueur va-t-il trouver ? Bon pari +1, et lui gagne +2 s'il trouve.", fight: `${esc(d.a)} contre ${esc(d.b)} : « ${esc(d.text)} » Le gagnant marque +2${d.chal ? ", le perdant perd 2" : ""}.`, calc: { quiz: "5 questions à choix, chacun sur son écran et à son rythme (20 s maximum par question). À la fin, celui qui a le plus de bonnes réponses gagne +2 et le perdant perd 2 points !", vf: "5 phrases vrai ou faux, chacun sur son écran et à son rythme (10 s maximum par phrase). À la fin, celui qui a le plus de bonnes réponses gagne +2 et le perdant perd 2 points !" }[d.kind] || "5 calculs : le plus rapide à donner le bon résultat marque le point (un seul essai par calcul). À la fin, le meilleur gagne +2 et le perdant perd 2 points !" }[d.type];
    h += `<p class="sub">${d.chal ? "⚔️ DÉFI de " + esc(d.a) + " ! " : ""}${how}</p>`;
    return h + (me || boss ? `<button class="hot" id="migo">▶ C'est parti</button>` : `<p class="sub">${esc(t)} lance quand il est prêt.</p>`) + `</div>`;
  }
  if (d.type === "game" && d.step === "play" && GAMEHOW[d.kind]) h += `<details class="howsm"><summary>Rappel des règles</summary>${GAMEHOW[d.kind]}</details>`; // rappel des règles pour tous (joueurs, public, animateur)
  if (d.type === "bac") {
    if (d.step === "play") h += `<div class="bacletter">${esc(d.letter)}</div><div class="quote dictq">${esc(d.cat)}</div>${miniTimer}<p class="sub">${d.answered}/${d.total} ont répondu</p>${(d.says || []).map((r) => `<p class="sub">${r.ok ? "✅" : "❌"} ${esc(r.name)} : <b>${esc(r.a)}</b></p>`).join("")}` + (boss ? "" : d.meOk ? `<div class="author">✅ « ${esc(d.meW)} » : attends la fin…</div>` : `<div id="bstat">${bacEtat(d)}</div><div class="inrow"><input id="bcin" maxlength="40" placeholder="${esc(d.cat)} en ${esc(d.letter)}…" autocomplete="off" autocapitalize="none"></div><button class="hot" id="bcgo">✅ Valider</button>`);
    else h += `<div class="bacletter">${esc(d.letter)}</div><div class="quote dictq">${esc(d.cat)}</div>${(d.res || []).map((r) => `<p class="sub">${r.rej ? "❌" : "✅"} ${esc(r.name)} : <b>${esc(r.w)}</b> · ${(r.ms / 1000).toFixed(1)} s · ${r.rej ? "refusé" : r.pts ? pEq(r) : "coéquipier plus rapide"}${(boss || Q.get("ov")) && r.pts ? ` <button class="alt" data-brej="${esc(r.pid)}">❌ Refuser</button>` : ""}</p>`).join("") || `<p class="sub">Personne n'a trouvé 😅</p>`}`;
    return h + `</div>`;
  }
  if (d.type === "dicton") {
    if (d.step === "play") h += `<div class="quote dictq" id="dphrase">${esc(d.meTxt || d.text)}</div>${miniTimer}<p class="sub">${d.nb} mot${d.nb > 1 ? "s" : ""} à retrouver · ${d.answered}/${d.total} ont trouvé</p>` + (boss ? "" : d.meOk ? `<div class="author">✅ Trouvé ! Attends les autres…</div>` : `<div id="dstat">${dictEtat(d)}</div><div class="inrow"><input id="diin" maxlength="80" placeholder="${d.nb > 1 ? "Les " + d.nb + " mots, dans l'ordre" : "Le mot qui manque"}" autocomplete="off" autocapitalize="none"></div><button class="hot" id="digo">✅ Valider</button>`);
    else h += `<div class="quote dictq">${esc(d.full)}</div>${(d.res || []).map((r) => `<p class="sub">✅ ${esc(r.name)} · ${(r.ms / 1000).toFixed(1)} s${r.pts ? " · " + pEq(r) : ""}</p>`).join("") || `<p class="sub">Personne n'a ${d.nb > 1 ? "tout " : ""}trouvé 😅</p>`}${!boss && !d.meOk && d.meA ? `<div class="hintbox ${d.meF?.length ? "moitie" : ""}">Ta réponse : « ${esc(d.meA)} »<br>${d.meF?.length ? `✅ ${d.meF.length} bon${d.meF.length > 1 ? "s" : ""} mot${d.meF.length > 1 ? "s" : ""} sur ${d.nb} : <b>${d.meF.map(esc).join(", ")}</b>` : "❌ Aucun bon mot"}</div>` : ""}`;
    return h + `</div>`;
  }
  if (d.type === "vf") {
    if (d.step === "play") h += `<div class="quote">${esc(d.text)}</div>${miniTimer}` + (boss || d.meA != null ? `<p class="sub">${d.answered}/${d.total} ont répondu${d.meA != null ? " · ta réponse : " + (d.meA ? "VRAI" : "FAUX") : ""}</p>` : `<div class="row"><button class="hot" data-mv="1">VRAI</button><button class="hot" data-mv="0">FAUX</button></div>`);
    else h += `<div class="quote">${esc(d.text)}</div><div class="author">${d.truth ? "✅ VRAI" : "❌ FAUX"}</div>${(d.res || []).map((r) => `<p class="sub">${r.ok ? "✅" : "❌"} ${esc(r.name)} · a répondu ${r.a ? "VRAI" : "FAUX"}${r.pts ? " · " + pEq(r) : ""}</p>`).join("") || `<p class="sub">Personne n'a répondu</p>`}`;
  } else if (d.type === "game") {
    h += scoreVs(d);
    if (d.step === "play") {
      if (d.kind === "ref") {
        h += `<p class="sub">Manche ${Math.min(d.rd + (d.ph === "res" ? 0 : 1), 5)}</p>`;
        if (d.ph === "res") h += `<div class="author">${gameLast(d)}</div>`;
        else if (!d.meIn) h += `<p class="sub">${esc(d.a)} et ${esc(d.b)} s'affrontent !</p><div class="reflex ${d.ph === "go" ? "go" : "wait"}">${d.ph === "go" ? "TAPE !" : "Attends…"}</div>`;
        else h += `<button class="reflex ${d.ph === "go" ? "go" : "wait"}" data-mg="0">${d.ph === "go" ? "🟢 TAPE !" : "🔴 Attends…"}</button><p class="sub">${d.ph === "go" ? "Vite !" : "Ne tape pas trop tôt !"}</p>`;
      } else if (NEWK.includes(d.kind)) {
        h += gameUi(d, false, boss);
      } else if (d.kind === "pen") {
        h += `<p class="sub">Tir ${Math.min(d.rd + (d.ph === "res" ? 0 : 1), 10)}</p>`;
        if (d.ph === "res") h += penScene(d);
        else if (d.role) h += penRole(d) + (d.ph === "role" ? `<p class="sub">Prépare-toi…</p>` : `<p class="penq">${d.role === "shoot" ? "Où tu tires ?" : "Où tu plonges ?"}</p>`) + (d.ph === "role" ? "" : d.picked ? `<p class="sub">✅ Choix envoyé, attends l'autre…</p>` : `<div class="goalrow">${[0, 1, 2].map((i) => `<button class="hot goalb ${d.role === "shoot" ? "tir" : "gar"}" data-mg="${i}">${dirIco[i]}<small>${["Gauche", "Centre", "Droite"][i]}</small></button>`).join("")}</div>`) + miniTimer;
        else h += `<p class="penq">⚽ ${esc(d.shooter || "")} tire<br>🧤 ${esc(d.gx?.kp || "")} est gardien</p>` + miniTimer;
      } else if (d.kind === "tap") {
        h += d.ph === "wait" ? `<div class="reflex wait">Prêt ?</div><p class="sub">Dès que ça passe au vert, tape, tape, tape !</p>` : (d.meIn ? `<button class="reflex go tapb" data-tap="1">👆 TAPE !</button>` : `<div class="reflex go">👆 ${esc(d.a)} et ${esc(d.b)} tapent…</div>`) + miniTimer;
      } else {
        h += `<p class="sub">Manche ${Math.min(d.rd + (d.ph === "res" ? 0 : 1), 7)}</p>`;
        if (d.ph === "res") h += `<div class="author">${gameLast(d)}</div>`;
        else if (d.meIn) h += d.picked ? `<p class="sub">✅ Choix envoyé, attends l'autre…</p>` : `<div class="goalrow">${[0, 1, 2].map((i) => `<button class="hot goalb" data-mg="${i}">${RPS[i]}<small>${["Pierre", "Feuille", "Ciseaux"][i]}</small></button>`).join("")}</div>`;
        else h += `<p class="sub">${esc(d.a)} et ${esc(d.b)} choisissent…</p>`;
        if (d.ph !== "res") h += miniTimer;
      }
    } else h += `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div>${d.win && d.win !== "tie" ? `<p class="sub">${esc(d.win)} +2 · ${esc(d.lose)} −2</p>` : ""}${gameExtra(d)}<p class="sub">La partie reprend dans un instant…</p>`;
  } else if (d.type === "calc" && d.vfd) {
    h += vfdUi(d, false, boss);
  } else if (d.type === "calc") {
    h += scoreVs(d);
    if (d.step === "play") {
      h += `<p class="sub">${d.o ? "Question" : "Calcul"} ${d.cur + 1} / ${d.n}</p><div class="calcq${d.o ? " txt" : ""}">${esc(d.q)}</div>${miniTimer}`;
      if (d.prev) h += `<p class="sub">Avant : ${d.o || d.kind && d.kind !== "calc" ? "" : esc(d.prev.t) + " = "}${esc(String(d.prev.v))} · ${d.prev.who ? "✅ " + esc(d.prev.who) : "personne"}</p>`;
      h += boss ? "" : !d.meIn ? `<p class="sub">${esc(d.a)} et ${esc(d.b)} s'affrontent !</p>` : d.meLocked ? `<p class="sub">⛔ Raté ! Un seul essai, attends la prochaine…</p>` : d.o ? `<div class="chcol">${d.o.map((x, i) => `<button class="hot" data-mch="${i}">${esc(x)}</button>`).join("")}</div>` : `<input id="calcin" inputmode="numeric" pattern="[0-9\-]*" autocomplete="off" placeholder="Ta réponse"><button class="hot" id="calcgo">Valider</button>`;
    } else h += `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div>${d.win && d.win !== "tie" ? `<p class="sub">${esc(d.win)} +2 · ${esc(d.lose)} −2</p>` : ""}<p class="sub">La partie reprend dans un instant…</p>`;
  } else if (d.type === "chaise") {
    if (d.step === "music") h += `<p class="sub">🎵 La musique joue… attends qu'elle s'arrête !</p>` + (boss ? "" : d.meOut ? `<p class="sub">❌ Faux départ (−1) : tu es éliminé de ce tour.</p>` : `<button class="buzz" id="mibuzz">BUZZ</button><p class="sub">⚠️ Buzzer avant l'arrêt = −1 point</p>`) + (d.out.length ? `<p class="sub">Faux départ : ${d.out.map(esc).join(", ")}</p>` : "");
    else if (d.step === "buzz") h += `<div class="author">🛑 STOP !</div>${miniTimer}` + (boss ? "" : d.meOut ? `<p class="sub">❌ Tu as buzzé trop tôt.</p>` : `<button class="buzz" id="mibuzz">BUZZ !</button>`);
    else h += d.win ? `<div class="author">🏆 ${esc(d.win)}</div><p class="sub">+1 · ${(d.ms / 1000).toFixed(2)} s après l'arrêt</p>` : `<div class="author">Personne !</div>`;
  } else if (d.type === "pred") {
    if (d.step === "bet") h += `<p class="sub">${esc(t)} va répondre à cette question :</p><div class="quote">${esc(d.q)}</div>${miniTimer}` + (boss || d.myTurn ? `<p class="sub">${d.bets}/${d.total} paris${d.myTurn ? " · les autres parient sur toi !" : ""}</p>` : d.meBet != null ? `<p class="sub">Pari envoyé : ${d.meBet ? "il trouve" : "il se plante"}</p>` : `<div class="row"><button class="hot" data-mbet="1">👍 Il trouve</button><button class="hot" data-mbet="0">👎 Il se plante</button></div>`);
    else if (d.step === "answer") h += `<div class="quote">${esc(d.q)}</div>${miniTimer}` + (d.myTurn ? `<div class="choices">${d.choices.map((c, i) => `<button data-mans="${i}">${esc(c)}</button>`).join("")}</div>` : `<p class="sub">${esc(t)} réfléchit…</p>`);
    else h += `<div class="quote">${esc(d.q)}</div><div class="author">${d.ok ? "✅ Il a trouvé !" : "❌ Raté !"}</div><p class="sub">Réponse : ${esc(d.good)}${d.pick ? " · " + esc(t) + " : " + esc(d.pick) : " · pas de réponse"}</p>${(d.list || []).map((r) => `<p class="sub">${r.right ? "✅ +1" : "❌"} ${esc(r.name)} (${r.bet ? "il trouve" : "il se plante"})</p>`).join("")}`;
  } else {
    h += `<div class="quote">${esc(d.text)}</div><p class="sub">${esc(d.a)} 🥊 ${esc(d.b)}</p>`;
    if (d.chal) {
      if (d.step === "play") h += miniTimer + (d.meIn ? `<p class="sub">Faites l'épreuve ! Quand c'est fini :</p><button class="hot" data-mfend="1">🗳️ C'est fini, on vote !</button>` : `<p class="sub">Regardez l'épreuve, vous voterez juste après !</p>`);
      else if (d.step === "vote") h += `<h2>🗳️ Qui a gagné ?</h2>${miniTimer}` + (d.meVoter && !d.meVoted ? `<div class="row"><button class="hot" data-mfv="${d.aPid}">🏆 ${esc(d.a)}</button><button class="hot" data-mfv="${d.bPid}">🏆 ${esc(d.b)}</button></div><button class="alt" data-mfv="tie">🤝 Égalité</button>` : `<p class="sub">${d.meVoted ? "✅ Vote envoyé" : "Les autres votent…"} (${d.nv}/${d.tv})</p>`);
      else h += `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div>${d.win && d.win !== "tie" ? `<p class="sub">${esc(d.win)} +2 · ${esc(d.lose)} −2</p>` : ""}<p class="sub">La partie reprend dans un instant…</p>`;
    } else if (d.step === "play") h += boss ? `<div class="row"><button class="hot" data-mfight="${d.aPid}">🏆 ${esc(d.a)}</button><button class="hot" data-mfight="${d.bPid}">🏆 ${esc(d.b)}</button></div><button class="alt" data-mfight="tie">🤝 Égalité</button>` : `<p class="sub">C'est parti ! L'animateur désigne le gagnant.</p>`;
    else h += `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div>${d.win && d.win !== "tie" ? `<p class="sub">+2${d.lose ? " · " + esc(d.lose) + " −2" : ""}</p>` : ""}`;
  }
  return h + `</div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-mv],[data-mbet],[data-mans],[data-mfight],[data-mcvs],[data-mcl],[data-mct],[data-mfend],[data-mfv],[data-brej],#mibuzz,#migo");
  if (!b) return;
  if (b.dataset.brej != null) { const snd = Q.get("ov") && window.parent !== window && typeof parent.send === "function" ? parent.send : send; snd({ t: "bacrej", pid: b.dataset.brej }); return; }
  if (b.dataset.mfend != null) { send({ t: "mfend" }); return; }
  if (b.dataset.mfv != null) { send({ t: "mfv", w: b.dataset.mfv }); return; }
  if (b.dataset.mct != null) { send({ t: "mct", t2: b.dataset.mct }); return; }
  if (b.dataset.mcl != null) { send({ t: "mcl", l: b.dataset.mcl }); return; }
  if (b.dataset.mcvs != null) { send({ t: "mcvs", pid: b.dataset.mcvs }); return; }
  if (b.id === "migo") send({ t: "go" });
  else if (b.id === "mibuzz") { send({ t: "mb" }); navigator.vibrate?.(60); }
  else if (b.dataset.mv != null) send({ t: "mv", a: b.dataset.mv === "1" });
  else if (b.dataset.mbet != null) send({ t: "mbet", a: b.dataset.mbet === "1" });
  else if (b.dataset.mans != null) send({ t: "mans", i: +b.dataset.mans });
  else if (b.dataset.mfight != null) send({ t: "minifight", pid: b.dataset.mfight });
});
function quizPhone(d) {
  const jokers = () => `<div class="row">${d.hint ? "" : `<button class="alt" data-jk="hint" ${d.jk > 0 ? "" : "disabled"}>🔤 Indice<small>montre quelques lettres de la réponse</small></button>`}${d.mode !== "qcm" || (d.removed || []).length || d.choices.length < 3 ? "" : `<button class="alt" data-jk="fifty" ${d.jk > 0 ? "" : "disabled"}>✂️ 50/50<small>retire 2 mauvaises réponses</small></button>`}</div><p class="sub">🃏 Jokers : il t'en reste ${d.jk ?? 0} sur 2 pour toute la partie · chacun te coûte 5 secondes</p>`;
  if (d.step === "ready") return `<div class="card"><h2>${quizTitle(d, d.turnName)}</h2>${d.myTurn ? `<p class="sub">C'est toi qui lances ! ${d.x2 ? "Bonne réponse = points ×2, mauvaise = −2 ! 10 s." : d.steal ? "Bonne réponse = tu voles 3 points ! 10 s." : d.solo ? (d.eq ? "Question pour ton équipe : vous avez 20 s pour vous mettre d'accord. C'est toi le capitaine : tu donnes la réponse de l'équipe. En cas d'erreur, les autres peuvent voler la question." : "La question est pour toi seul(e) : 10 s pour répondre.") : d.eq ? "Un capitaine par équipe donne la réponse. Quand tout le monde est prêt, appuie." : "Quand tout le monde est prêt, appuie."}</p><button class="hot" id="qgo">✅ Prêt, lance la question !</button>` : `<p class="sub">${d.solo && d.eq ? `${S?.team?.name === d.eqn ? `La question est pour ton équipe. ${esc(prenom(d.cap || ""))} est capitaine : dis-lui la réponse !` : `La question est pour l'équipe ${esc(d.eqn)}. Si elle se trompe, tu pourras la voler !`}` : d.solo ? `${esc(d.turnName || "")} répond seul(e) à cette question : tu regardes !` : d.eq && !d.meCap ? `${esc(prenom(d.cap || ""))} est capitaine de ton équipe : cherchez ensemble !` : `${d.eq ? "Tu es capitaine : tu buzzes pour ton équipe." : "Prépare-toi à buzzer…"} ${esc(d.turnName || "")} va lancer la question.`}</p>`}</div>`;
  let h = `<div class="card qz"><div class="qp"><p>${d.x2 ? "Quitte ou double" : d.steal ? "Vol de points" : d.solo ? (d.eq ? "Équipe " + esc(d.eqn) : "Quiz solo") : d.vole ? "Question à voler" : d.eq ? "Équipe contre équipe" : "Quiz pour tous"} · ${esc(CATS[d.cat] || d.cat)}</p><h2>${esc(d.q)}</h2></div>`;
  const qt = rond("qt");
  if (d.step === "buzz") {
    h += d.meLocked && d.eq ? `<div class="ct"><h2>Ton équipe a raté</h2><p class="sub">Les adversaires peuvent répondre.</p></div>` : d.eq && !d.meCap ? `<div class="ct">${av(d.cap, d.capP, d.capF, "xl")}<h2>${esc(prenom(d.cap || ""))} a le buzzer</h2><p class="sub">Trouvez ensemble : dis-lui la réponse. Son téléphone répond pour l'équipe.</p></div>` : d.meLocked ? `<p class="sub">⛔ Tu as raté la question d'avant : tu passes celle-ci.</p>` : d.meTried ? `<p class="sub">Tu as déjà essayé, laisse les autres.</p>` : `${d.dans > 0 ? `<button class="buzz ferme" id="buzz"><span>LIS<b id="bz">${Math.ceil(d.dans / 1000)}</b></span></button><p class="sub" id="bzp">📖 Lis la question, le buzzer va s'ouvrir.${d.lent ? ` Tu as buzzé en premier au dernier quiz : ${String(d.lent).replace(".", ",")} s de plus pour toi.` : ""}${d.tot ? ` <b>Trop tôt ! +${String(d.tot * 1.5).replace(".", ",")} s</b>` : " Appuyer trop tôt te retarde."}</p>` : `<button class="buzz" id="buzz">BUZZ</button>`}<p class="sub">${d.eq ? 15 : 10} secondes pour répondre. Faux ou trop lent : −1 point${d.eq ? " et la main passe à l'autre équipe" : d.passe ? " et tu passes la prochaine question" : ""}.</p>`;
    if (d.tried?.length) h += `<p class="sub">❌ Déjà essayé : ${d.tried.map(esc).join(", ")}</p>`;
    if (d.hint) h += `<div class="hintbox">${esc(d.hint)}</div>`;
  } else if (d.step === "answer" && d.meWho) {
    h += qt;
    if (d.hint) h += `<div class="hintbox">${esc(d.hint)}</div>`;
    if (d.eq && d.nbEq > 1) h += `<p class="eqnote">Tu es capitaine : demande à ton équipe, puis valide.</p>`;
    if (!d.mode) h += `<p class="sub">${d.eq && d.nbEq > 1 ? "Comment vous répondez ?" : "Comment tu réponds ?"}</p><button data-md="qcm">🔘 Choix multiple · +2 pts</button><button data-md="type">⌨️ J'écris la réponse · +4 pts</button>` + jokers();
    else if (d.mode === "type") h += `<div class="inrow"><input id="dtext" maxlength="60" placeholder="Ta réponse" autocomplete="off" autocapitalize="none"><button class="alt clr" id="dclr" type="button" aria-label="Effacer">✖</button></div><button id="dgo">Valider · +4 pts</button>` + jokers();
    else h += d.choices.map((c, i) => ((d.removed || []).includes(i) ? "" : `<button data-a="${i}">${esc(c)}</button>`)).join("") + jokers();
  } else if (d.step === "answer" && d.mate) h += `${qt}${d.hint ? `<div class="hintbox">${esc(d.hint)}</div>` : ""}<p class="eqnote">Dis la réponse à ${esc(prenom(d.who))} : son téléphone répond pour l'équipe !</p>${d.choices.length ? `<div class="eqch">${d.choices.map((c, i) => ((d.removed || []).includes(i) ? "" : `<div>${esc(c)}</div>`)).join("")}</div>` : `<div class="ct">${av(d.who, d.wp, d.wf, "xl")}</div>`}`;
  else if (d.step === "answer") h += `<div class="ct">${av(d.who, d.wp, d.wf, "xl")}<h2>${d.eq ? `L'équipe ${esc(d.wn)} répond` : `${esc(d.who)} répond`}</h2>${d.eq ? `<p class="sub">Si elle se trompe, tu pourras répondre.</p>` : ""}</div>${qt}${d.hint ? `<div class="hintbox">${esc(d.hint)}</div>` : ""}`;
  else h += `<h2>${d.win ? "🏆 " + esc(d.win) + " a trouvé !" : "Personne n'a trouvé"}</h2>${d.we ? `<p class="sub"><b>+${d.gain} pour l'équipe ${esc(d.we)}</b></p>` : ""}<p class="sub">Réponse : ${esc(d.good)}</p>`;
  return h + `</div>`;
}
function duelPhone(d, side, oppName) {
  if (d.step === "ready") return `<div class="card"><h2>⚡ Duel ${side === "x" ? "contre " + esc(oppName) : d.aName && d.aName !== "X" ? "contre " + esc(d.aName) : "de culture G"}</h2><p class="sub">Prépare-toi : quand tu es prêt, appuie, les buzzers s'ouvrent.</p><button class="hot" id="dgoo">✅ Prêt, c'est parti !</button></div>`;
  let h = `<div class="card"><h2>⚡ Duel ${side === "x" ? "contre " + esc(oppName) : d.aName && d.aName !== "X" ? "contre " + esc(d.aName) : "de culture G"}</h2><p class="sub">${esc(d.q)}</p>`;
  const jokers = () => `<div class="row">${d.hint ? "" : `<button class="alt" data-jk="hint" ${d.jk > 0 ? "" : "disabled"}>🔤 Indice<small>montre quelques lettres de la réponse</small></button>`}${d.mode !== "qcm" || (d.removed || []).length || d.choices.length < 3 ? "" : `<button class="alt" data-jk="fifty" ${d.jk > 0 ? "" : "disabled"}>✂️ 50/50<small>retire 2 mauvaises réponses</small></button>`}</div><p class="sub">🃏 Jokers : il t'en reste ${d.jk ?? 0} sur 2 pour toute la partie</p>`;
  if (d.step === "buzz") h += `<button class="buzz" id="buzz">BUZZ</button>`;
  else if (d.step === "answer" && d.who === side) {
    if (d.hint) h += `<div class="hintbox">${esc(d.hint)}</div>`;
    if (d.canType && !d.mode) h += `<p class="sub">Comment tu réponds ?</p><button data-md="qcm">🔘 Choix multiple · +2 pts</button><button data-md="type">⌨️ J'écris la réponse · +4 pts</button>` + jokers();
    else if (d.mode === "type") h += `<div class="inrow"><input id="dtext" maxlength="60" placeholder="Ta réponse" autocomplete="off" autocapitalize="none"><button class="alt clr" id="dclr" type="button" aria-label="Effacer">✖</button></div><button id="dgo">Valider · +4 pts</button>` + jokers();
    else h += d.choices.map((c, i) => ((d.removed || []).includes(i) ? "" : `<button data-a="${i}">${esc(c)}</button>`)).join("") + (d.canType ? jokers() : "");
  }
  else if (d.step === "answer") h += `<h2>L'adversaire répond…</h2>${d.hint ? `<div class="hintbox">${esc(d.hint)}</div>` : ""}`;
  else h += `<h2>${d.win === side ? "🏆 Gagné !" : d.win ? "Perdu…" : "Personne n'a trouvé"}</h2><p class="sub">Réponse : ${esc(d.good)}</p>`;
  return h + `</div>`;
}
const durTxt = (sec) => (sec % 60 === 0 ? `${sec / 60} minute${sec > 60 ? "s" : ""}` : `${Math.floor(sec / 60)} min ${sec % 60} s`);
let mtext = "", seeWord = false;
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
const bacEtat = (d) => `${d.meBad ? `<p class="sub">❌ ${d.meBad === "lettre" ? "Ça doit commencer par " + esc(d.letter) + " !" : d.meBad === "court" ? "Mot trop court" : d.meBad === "invalide" ? "Que des lettres, pas de chiffres !" : "Quelqu'un a déjà dit ce mot !"}</p>` : ""}`;
const dictEtat = (d) => d.meF?.length ? `<div class="hintbox moitie">✅ ${d.meF.length > 1 ? "Bons mots" : "Bon mot"} : <b>${d.meF.map(esc).join(", ")}</b><br>${d.nb - d.meF.length > 1 ? `Il en reste ${d.nb - d.meF.length}` : "Il en reste 1"}, écris seulement ce qui manque !</div>` : d.meTries ? `<p class="sub">❌ Pas encore ça, réessaie !</p>` : ""; // dicton : où j'en suis
const mimeQui = (m) => !m.eq ? "Les autres écrivent leur réponse sur leur téléphone" : m.eq.vol ? "🔥 Vol possible : tout le monde peut répondre !" : `L'équipe ${esc(m.eq.n)} cherche${m.eq.av ? `. Aux ${m.eq.sec} dernières secondes, les autres peuvent voler` : ""}`; // qui a le droit de répondre
const mimeEtat = (m) => (m.fk?.length ? `<div class="hintbox moitie">✅ Tu as trouvé ${m.reste === 1 && m.fk.length === 1 ? "la moitié" : "une partie"} : <b>${m.fk.map(esc).join(" + ")}</b>${m.eq ? "" : " · +1 pt"}<br>Cherche le reste !</div>` : `<p class="sub">${esc(m.mimer)} ${m.draw ? "dessine" : "mime"} : écris ce que c'est, le plus vite possible !</p>`) + (m.tries ? `<p class="sub">❌ Pas encore ça (${m.tries} essai${m.tries > 1 ? "s" : ""}), retente !</p>` : ""); // où en est celui qui cherche
function mimePhone(m, boss) {
  const sees = m.me || (boss && seeWord);
  const slim = m.draw && m.step !== "ready" && m.step !== "done" && !m.me && !boss && document.body.classList.contains("embed") && !S?.tvLive; // téléphone sans télé : titre et chrono sont déjà en haut
  let h = `<div class="card">${slim ? "" : `<h2>${m.draw ? "✏️ Dessine, c'est gagné !" : "🎭 Mime · " + esc(m.cat)}</h2>`}`;
  if (m.step === "ready") {
    if (m.me) return h + `${m.draw && m.lv === "h" ? `<p class="sub">🔥 Dessin difficile, courage !</p>` : ""}<div class="mimeword">${esc(m.word)}</div><p class="sub">Voilà ton mot, mémorise-le. Quand tu es prêt, lance le chrono : ${m.draw ? durTxt(m.tot) + " pour le faire deviner en dessinant (ni lettres, ni chiffres, sans parler) !" : "1 minute pour le faire deviner, sans parler !"}${m.eq ? ` Seule ton équipe cherche${m.eq.av ? `, mais aux ${m.eq.sec} dernières secondes les autres peuvent voler` : ""}.` : ""}</p><button class="hot" id="mgo">✅ Prêt, c'est parti !</button></div>`;
    if (boss) return h + `<p class="sub">${esc(m.mimer)} se prépare.</p>${sees && m.word ? `<div class="mimeword">${esc(m.word)}</div>` : m.secret ? "" : `<button class="alt" id="seeword">👁 Voir le mot (animateur)</button>`}<button class="hot" id="mgo">▶ C'est parti (lance le chrono)</button></div>`;
    return h + `<p class="sub">${esc(m.mimer)} se prépare${m.draw ? " à dessiner" : " à mimer"}… ${m.eq ? (m.eq.me ? "C'est à ton équipe de trouver !" : `C'est à l'équipe ${esc(m.eq.n)} de trouver. Toi, tu pourras voler aux ${m.eq.sec} dernières secondes.`) : "Attends le top départ !"}</p></div>`;
  }
  if (m.step !== "done" && !slim) h += `<div class="mimetimer sm" id="mt"></div>`;
  if (sees && m.word) h += `<div class="mimeword">${esc(m.word)}</div>`;
  else if (boss && !m.me && !m.secret && m.step !== "done") h += `<button class="alt" id="seeword">👁 Voir le mot (animateur)</button>`;
  if (m.draw && m.step !== "ready" && !(document.body.classList.contains("combo") && !m.me && !boss)) h += padHtml(m.me && m.step === "play", false); // écran joueur sans télé : le dessin est déjà en haut, le champ de réponse doit rester visible en bas
  const fl = m.found || [];
  if (m.step === "done") {
    h += `<h2>${m.eq?.vole ? "🔥 Réponse volée !" : fl.length ? "🏆 Bien joué !" : "Personne n'a trouvé"}</h2><p class="sub">C'était : <b>${esc(m.word)}</b></p>` + fl.map((f) => `<p class="sub">✅ ${esc(f.name)} · ${f.tn ? pEq(f) : `+${f.pts} pt${f.pts > 1 ? "s" : ""}`}</p>`).join("");
  } else if (m.me || boss) {
    h += `<p class="sub">${m.me ? (m.draw ? "Dessine sans parler !" : "Mime sans parler !") : esc(m.mimer) + (m.draw ? " dessine" : " mime")} · ${m.eq ? mimeQui(m) + "." : "les autres écrivent leur réponse sur leur téléphone. Le plus rapide gagne le plus de points."}</p>`;
    if (fl.length) h += `<p class="sub">✅ Trouvé : ${fl.map((f) => esc(f.name)).join(", ")}</p>`;
    if (m.half?.length) h += `<p class="sub">🧩 A trouvé une partie : ${m.half.map(esc).join(", ")}</p>`;
    const wrong = (m.answers || []).filter((a) => !a.ok && !a.part);
    if (wrong.length) h += `<p class="sub">Réponses non reconnues (touche ✅ si c'est bon) :</p>` + wrong.slice(-6).map((a) => `<button class="alt" data-mok="${a.i}">✅ ${esc(a.name)} : « ${esc(a.text)} »</button>`).join("");
    h += `<button class="alt" id="mnone">⏹ Terminer</button>`;
  } else if (m.eq?.attend) {
    h += `<div class="ct"><h2>L'équipe ${esc(m.eq.n)} cherche</h2><p class="sub">Observe bien : aux ${m.eq.sec} dernières secondes, tu pourras voler la réponse (+2).</p></div>`;
  } else if (m.iFound) {
    h += `<h2>✅ Trouvé ! +${m.myPts} pt${m.myPts > 1 ? "s" : ""}</h2><p class="sub">Attends la fin du mime, les autres cherchent encore.</p>`;
  } else {
    if (m.eq?.vol && !m.eq.me) h += `<p class="volbar">🔥 Vol possible, réponds vite !</p>`;
    h += `<div id="mstat">${mimeEtat(m)}</div><input id="mtext" maxlength="60" placeholder="Ta réponse" autocomplete="off" autocapitalize="none"><button id="manswer">Valider ma réponse</button>`;
    if (fl.length) h += `<p class="sub">Déjà trouvé : ${fl.map((f) => esc(f.name)).join(", ")}</p>`;
  }
  return h + `</div>`;
}
let calcv = "", calcKey = "", mchT = 0;
function bindDuel() {
  { // tape-tape : le bouton est placé directement dans la page (plein écran), hors de toute animation qui le décalerait
    const src = app.querySelector("[data-tap]"), old = document.getElementById("tapfs");
    if (!src) { tapTot = 0; old?.remove(); }
    else {
      src.style.visibility = "hidden";
      const b = old || Object.assign(document.createElement("button"), { id: "tapfs", className: "reflex go tapb" });
      const lab = src.textContent, d = S?.mini, moiA = d && (S.mePid ? S.mePid === d.aPid : S.name === d.a), k = d?.kind === "arm" ? "arm" : "tap", key = k + d?.a + d?.b;
      if (b.dataset.k !== key) { // qui prend l'avantage, visible pendant qu'on tape (indispensable sans télé)
        b.dataset.k = key;
        b.innerHTML = `<span class="thud"><span class="tnm"><i>${esc(d?.a || "")}</i><i>${esc(d?.b || "")}</i></span>${k === "arm" ? `<span class="ttab"><u>🏁</u><u>🏁</u><em>🤜🤛</em></span>` : ""}<span class="tbar"><s></s></span><strong></strong></span><span class="tlab"></span><b class="tnum"></b>`;
      }
      b.querySelector(".tlab").textContent = lab; b.querySelector(".tnum").textContent = tapTot || "";
      if (d) {
        const pos = k === "arm" ? d.gx?.pos || 0 : ((d.sb - d.sa) / Math.max(12, d.sa + d.sb)) * 45, me = moiA ? -pos : pos, serre = Math.abs(pos) < (k === "arm" ? 6 : 2), nm = b.querySelectorAll(".tnm i"), st = b.querySelector("strong");
        if (k === "tap") { nm[0].textContent = `${d.a} · ${d.sa}`; nm[1].textContent = `${d.b} · ${d.sb}`; } else b.querySelector("em").style.transform = `translate(-50%,-50%) translateX(${(pos * 0.0068 * Math.min(innerWidth, 620)).toFixed(1)}px) rotate(${(pos * 0.5).toFixed(1)}deg)`;
        nm[0].className = moiA ? "moi" : ""; nm[1].className = moiA ? "" : "moi";
        b.querySelector("s").style.transform = `scaleX(${((50 - pos) / 100).toFixed(3)})`;
        const mots = serre ? "Égalité !" : me > 0 ? (me > 30 ? "Tu vas gagner !" : "Tu prends l'avantage !") : me < -30 ? "Vite, tu vas perdre !" : `${moiA ? d.b : d.a} prend l'avantage !`; if (st.textContent !== mots) st.textContent = mots; st.className = serre ? "" : me > 0 ? "ok" : "ko";
      }
      if (!old) {
        document.body.appendChild(b);
        b.ontouchmove = b.ontouchstart = b.oncontextmenu = (e) => e.preventDefault();
        b.onpointerdown = (e) => { e.preventDefault(); navigator.vibrate?.(12); tapN++; tapTot++; b.querySelector(".tnum").textContent = tapTot; if (!tapT) tapT = setTimeout(() => { send({ t: "mg", v: tapN }); tapN = 0; tapT = 0; }, 200); };
      }
    }
  }
  app.querySelectorAll("[data-mg]").forEach((b) => (b.onpointerdown = (e) => { e.preventDefault(); navigator.vibrate?.(40); if (b.dataset.sc != null) allume(b.dataset.sc, 260); send({ t: "mg", v: +b.dataset.mg }); }));
  app.querySelectorAll("[data-mch]").forEach((b) => (b.onclick = () => { navigator.vibrate?.(30); if (b.dataset.i != null) { if (performance.now() - mchT < 350) return; mchT = performance.now(); app.querySelectorAll("[data-mch]").forEach((x) => (x.disabled = true)); return send({ t: "mcalc", v: b.dataset.mch, i: +b.dataset.i }); } send({ t: "mcalc", v: b.dataset.mch }); }));
  const ci = app.querySelector("#calcin");
  if (ci) {
    const k = S?.mini?.cur + "/" + S?.mini?.a; if (k !== calcKey) { calcKey = k; calcv = ""; }
    ci.value = calcv; ci.oninput = () => (calcv = ci.value);
    const goc = () => { if (calcv.trim()) { send({ t: "mcalc", v: calcv }); calcv = ""; ci.value = ""; } };
    ci.onkeydown = (e) => { if (e.key === "Enter") goc(); };
    on("#calcgo", goc);
    ci.focus();
  }
  on("[data-md]", (el) => send({ t: "mode", mode: el.dataset.md }));
  on("[data-jk]", (el) => send({ t: "joker", k: el.dataset.jk }));
  const dt = app.querySelector("#dtext");
  if (dt) {
    const qk = [S?.quiz?.q, S?.duel?.q, S?.quiz?.who, S?.duel?.who, (S?.quiz?.tried || S?.duel?.tried || []).length].join("|");
    if (qk !== dtextKey) { dtextKey = qk; dtext = ""; } // nouvelle question ou nouvel essai : la case repart vierge
    dt.value = dtext; dt.oninput = () => (dtext = dt.value);
    on("#dclr", () => { dtext = ""; dt.value = ""; dt.focus(); });
    const go = () => { if (dtext.trim()) { send({ t: "type", text: dtext }); dtext = ""; dt.value = ""; } };
    dt.onkeydown = (e) => { if (e.key === "Enter") go(); };
    on("#dgo", go);
    dt.focus();
  }
  const diin = app.querySelector("#diin");
  const bcin = document.getElementById("bcin");
  if (bcin) { bcin.value = bcval; bcin.oninput = () => (bcval = bcin.value); const go = () => { if (bcval.trim()) send({ t: "mbac", s: bcval }); }; bcin.onfocus = () => (window.__bcf = true); bcin.onblur = () => { if (bcin.isConnected) window.__bcf = false; }; if (window.__bcf) bcin.focus(); bcin.onkeydown = (e) => { if (e.key === "Enter") go(); }; on("#bcgo", go); } else if (S?.mini?.type !== "bac" || S?.mini?.step !== "play") bcval = "";
  if (diin) { diin.value = dival; diin.oninput = () => (dival = diin.value); diin.onfocus = () => (window.__dif = true); diin.onblur = () => { if (diin.isConnected) window.__dif = false; }; if (window.__dif) diin.focus(); const go = () => { if (dival.trim()) { send({ t: "mdi", s: dival }); dival = ""; diin.value = ""; } }; diin.onkeydown = (e) => { if (e.key === "Enter") go(); }; on("#digo", go); } else if (S?.mini?.type !== "dicton" || S?.mini?.step !== "play") dival = "";
  on("#seeword", () => { seeWord = true; window.__render?.(); });
  on("#mgo", () => send({ t: "go" }));
  on("#dgoo", () => send({ t: "go" }));
  on("#qgo", () => send({ t: "go" }));
  const mt = app.querySelector("#mtext");
  if (mt) {
    mt.value = mtext; mt.oninput = () => (mtext = mt.value);
    const go = () => { if (mtext.trim()) { send({ t: "mimeanswer", text: mtext }); mtext = ""; mt.value = ""; } };
    mt.onkeydown = (e) => { if (e.key === "Enter") go(); };
    on("#manswer", go);
    mt.focus();
  }
  on("[data-mok]", (el) => send({ t: "mimeok", i: +el.dataset.mok }));
  on("#mnone", () => send({ t: "mimenone" }));
  const b = app.querySelector("#buzz");
  if (b) b.onpointerdown = () => { send({ t: "buzz" }); navigator.vibrate?.(80); };
  on("[data-a]", (el) => send({ t: "answer", i: +el.dataset.a }));
}

const tuneFor = (g) => { const own = JSON.parse(store.get("btr-mus") || "{}"); return own[g] ?? TUNES.find(([k]) => g.includes(k))?.[1]; };
const STYLES = { fete: "🎶 Fête", vrac: "🎲 Vrac", rapold: "🎤 Rap old school", gims: "🕶️ Gims", disco: "🪩 Disco", annees80: "📼 80", annees2000: "💿 2000", latino: "💃 Latino" };
const QUICK = { "🕺 Slow": "Richard Sanderson Reality", "🐛 Chenille": "La Bande à Basile La chenille", "🎂 Anniversaire": "Joyeux anniversaire", "🥁 Suspense": "Mission Impossible Theme", "🏆 Victoire": "Queen We Are The Champions", "😂 Comique": "Yakety Sax" };
const CATS = { "": "🎲 Au hasard", musique: "🎵 Musique", monde: "🌍 Monde", histoire: "🏛️ Histoire", nature: "🔬 Nature & sciences", general: "🧠 Culture G", sport: "⚽ Sport", cuisine: "🍳 Cuisine", cine: "🎬 Ciné & séries" };
const saved = (k) => { try { return JSON.parse(store.get(k)) || []; } catch { return []; } };

/* ---------- Animateur (a) et personne fêtée (x) ---------- */
const ATABS = [["jeu", "Jeu", "🎡"], ["joueurs", "Joueurs", "👥"], ["musique", "Musique", "🎵"], ["reglages", "Réglages", "⚙️"]];
function remote(code, role, key) {
  let atab = "jeu", face2 = false;
  const hostVoices = () => { try { return [...new Set(speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang)).map((v) => v.name))].slice(0, 40); } catch { return []; } };
  if (role === "a") {
    window.__kick = () => { const f = document.getElementById("sndfr"); try { const w = f?.contentWindow; if (!w?.__startShow || !sonIci(S)) return false; if (!w.__started()) w.__startShow(); w.__wake?.(); return true; } catch { return false; } }; // appelé à chaque appui : l'iPhone n'autorise le son que pendant un appui
    for (const ev of ["click", "touchend"]) document.addEventListener(ev, () => window.__kick(), true);
    let sonKo = 0, sansEcran = 0; setInterval(() => { // le son doit toujours sortir de quelque part : sinon on le dit, et on le répare
      const s = S; let t = "";
      if (s?.stage && !s.spkLive && document.visibilityState === "visible") {
        if (sonIci(s)) { sansEcran = 0; const w = document.getElementById("sndfr")?.contentWindow; let ok = false, on = false; try { on = !!w?.__started?.(); ok = !!w?.__sonOk?.(); } catch {} sonKo = on && ok ? 0 : sonKo + 1; if (sonKo >= 3) t = on ? "🔇 Son coupé (appel, visio ?) · Touche ici" : "🔊 Touche ici pour activer le son"; }
        else if (s.mOff) { if (!(s.players || []).some((p) => p.se)) t = "🔇 Aucun téléphone ne fait le son : choisis dans Musique"; }
        else if (!s.noscreen && !s.tvLive && (s.stage !== "lobby" || s.dist)) { if (++sansEcran === 8) send({ t: "psnd", on: true, auto: true }); }
        else sansEcran = 0;
      }
      let b = document.getElementById("sonbar"); if (!t) return b?.remove();
      if (!b) { b = Object.assign(document.createElement("button"), { id: "sonbar" }); document.body.append(b); } if (b.textContent !== t) b.textContent = t;
    }, 1000);
    try { speechSynthesis.getVoices(); speechSynthesis.addEventListener?.("voiceschanged", () => { if (S) window.__render?.(); }); } catch {}
  }
  let askN = null, picId = null, albBack = false, photos = false, linkOpen = false, catView = false, catData = null, catTab = "g", catQ = "", catItems = [], catImp = false, catMsg = "", pairMsg = "";
  let synced = false, xSel = null, jkv = ""; const exc = {}; // phrases choisies par l'animateur : elles restent, même si l'écran se met à jour
  const syncReserve = () => send({ t: "reserve", ban: saved("btr-hidden"), qban: saved("btr-qhidden"), qmine: saved("btr-qmine"), mine: saved("btr-mine").slice(-60).map((text) => ({ text, q: tuneFor(text) })) });
  const pick = role === "a" ? picker(true, (f) => sendAlbum(code, "key=" + key, f)) : null;
  let filter = "", choosing = false, stoppedAt = 0, cat = "", bank = false, tab = "Scène", mine = "", mineTune = "", dj = false, search = "", found = null;
  const xLink = () => `${location.origin}/?r=${code}&x=${S.xKey}`;
  let aw = null; // roue en direct sur l'écran de l'animateur
  let pendingR = false;
  const render = () => {
    if ((penDown && Date.now() - penAt < 4000) || ["song", "gtc", "diin"].includes(document.activeElement?.id)) { pendingR = true; window.__pend = true; return; } // iPhone : ne jamais remplacer le champ pendant la saisie (le clavier se fermerait)
    pendingR = false;
    window.__render = render;
    const s = S, c = s.cur, boss = role === "a";
    const bossAct = () => {
      const done = (d) => d?.step === "done";
      if (s.hold > 0 && s.stage !== "spinning") return null; // la roue freine encore
      if (s.stage === "lobby") return ["Commencer le jeu", "start"];
      if (s.rulesOpen && s.stage === "idle") return ["Commencer la partie", "rulesclose"];
      return s.pause ? ["▶ Reprendre", "resume"] : s.stage === "idle" ? ["Tourner la roue", "spin"] : s.stage === "spinning" ? ["STOP", "stop"]
        : s.stage === "vote" ? ["Résultat du vote", "closeVote"] : s.stage === "reveal" || s.stage === "photo" ? ["Suite ▶", "next"] : s.stage === "tirage" ? (s.tir?.step === "boite" ? ["Tirer au sort", "tirer"] : s.tir?.vu ? ["Choisir le jeu", "tgo"] : null)
        : s.stage === "quiz" ? (done(s.quiz) ? ["Suite ▶", "next"] : s.quiz.step === "ready" ? ["▶ C'est parti", "go"] : ["⏹ Annuler", "cancel"]) : s.stage === "mime" ? (done(s.mime) ? ["Suite ▶", "next"] : s.mime.step === "ready" ? ["▶ C'est parti", "go"] : ["⏹ Annuler", "cancel"]) : s.stage === "mini" ? (done(s.mini) ? ["Suite ▶", "next"] : s.mini.step === "ready" ? ["▶ C'est parti", "go"] : ["⏹ Annuler", "cancel"])
        : s.stage === "grimace" ? ["Suite ▶", "next"]
        : s.stage === "duel" ? (done(s.duel) ? ["Suite ▶", "next"] : s.duel.step === "ready" ? ["▶ C'est parti", "go"] : ["⏹ Annuler", "cancel"]) : s.stage === "guess" || s.stage === "bonus" ? ["🎤 À toi de choisir", "back"] : null;
    };
    const duo = () => { // sélecteur fixe en bas de l'écran
      if (role !== "a") return;
      let d = document.getElementById("duo"); const inn = !!store.get("btr-in-" + code), ov = document.getElementById("playov"), p = !!ov && !ov.hidden;
      if (!d) { d = Object.assign(document.createElement("div"), { id: "duo" }); document.body.append(d); document.body.classList.add("hasduo"); d.onclick = (e) => { const k = e.target.closest("[data-duo]")?.dataset.duo; if (k) window.__side(k); }; }
      const mine = inn && S.turn && S.turn.name === `${store.get("btr-first") || ""} ${store.get("btr-last") || ""}`.trim() && ["idle", "spinning"].includes(S.stage) && !S.rulesOpen;
      patch(d, `<button class="${p ? "" : "on"}" data-duo="a">Animateur</button><button class="${p ? "on" : ""} ${!p && mine ? "call" : ""}" data-duo="p">${!inn ? "Je joue aussi" : !p && mine ? "À toi de jouer" : "Joueur"}</button>`);
    };
    window.__duo = duo; duo();
    if (role === "a") { // le son sort de ce téléphone quand il n'y a pas de télé
      let sf = document.getElementById("sndfr");
      if (sonIci(s) && !sf) { sf = Object.assign(document.createElement("iframe"), { id: "sndfr", src: `/?spk=${code}&a=${key}&loc=1${/[?&]son=iphone/.test(location.search) ? "&son=iphone" : ""}`, title: "Son", tabIndex: -1 }); sf.setAttribute("aria-hidden", "true"); sf.allow = "autoplay"; document.body.append(sf); }
      if (!sonIci(s) && sf) sf.remove();
    }
    window.__strip = () => { // barre de commandes de l'animateur quand il joue aussi
      const ov = document.getElementById("playov"); if (!ov) return;
      const A = bossAct();
      const b = ov.querySelector("#pact"), mine = s.stage === "idle" && !s.rulesOpen && s.turn && s.turn.name === `${store.get("btr-first") || ""} ${store.get("btr-last") || ""}`.trim(); b.hidden = !A || mine; b.classList.toggle("soft", A?.[1] === "cancel"); /* à son tour, le bouton est déjà dans son écran joueur */ if (A) { b.textContent = A[0]; b.dataset.t = A[1]; }
      const want = !s.tvLive && store.get("btr-in-" + code) && s.stage !== "lobby" ? `/?p=${code}&ov=1` : `/?r=${code}&embed=1&ov=1`; // sans télé : la roue en haut, ses boutons en bas, comme les autres joueurs
      const pa = ov.querySelector("#palb"); pa.hidden = !s.album?.length; pa.textContent = `📷 ${s.album?.length || 0}`;
      const tb = ov.querySelector("#ptimer"); tb.hidden = s.stage !== "vote" || s.hold > 0; tb.textContent = s.gt ? "⏹ ⏱" : "⏱";
      const pf = ov.querySelector("#pplay"); let busy = false; try { busy = !!pf.contentWindow.__faceBusy; } catch {} if (pf.getAttribute("src") !== want && !busy) pf.src = want;
    };
    window.__strip();
    if (boss && (s.tvLive || store.get("btr-in-" + code))) { // télé connectée, ou l'animateur joue : pas de roue en double sur son téléphone
      aw?.remove(); aw = null; document.body.classList.remove("awheel-on");
    } else if (boss) { // pas de télé : la roue en direct sur le téléphone de l'animateur
      if (!aw) { aw = document.createElement("div"); aw.id = "awheel"; aw.innerHTML = `<iframe src="/?w=${code}&a=${key}" title="La roue"></iframe>`; document.body.append(aw); }
      document.body.classList.toggle("awheel-on", !["lobby", "idle", "end"].includes(s.stage) || aw.dataset.keep === "1");
    }
    const wait = Date.now() - stoppedAt < 6500;
    const info = (h, t = "") => `<div class="card"><h2>${h}</h2>${t ? `<p class="sub">${t}</p>` : ""}</div>`;
    const gtCard = () => s.gt ? `<div class="card"><div class="mimetimer sm" id="gt"></div><button class="alt" id="gtstop">⏹ Arrêter le minuteur</button></div>`
      : `<div class="card"><h2>⏱ Minuteur (facultatif)</h2><div class="pills">${[30, 60, 120, 180].map((n) => `<button class="alt" data-gt="${n}">${n < 60 ? n + " s" : n / 60 + " min"}</button>`).join("")}</div><div class="row"><input id="gtc" type="number" inputmode="numeric" min="5" max="3600" placeholder="Autre durée (secondes)"><button class="alt" id="gtgo">▶</button></div></div>`;
    const AG_KINDS = [["calc", "🧮 Calcul"], ["quiz", "❓ Quiz"], ["vf", "⚡ Vrai/Faux"], ["pen", "⚽ Penalty"], ["ref", "⚡ Réflexe"], ["tap", "👆 Tape-tape"], ["rps", "✊ Pierre-feuille-ciseaux"], ["hot", "🔥 Patate chaude"], ["arm", "💪 Bras de fer"], ["s5", "⏱️ Stop au chrono"], ["simon", "🎨 Simon"], ["odd", "🔍 Intrus"], ["ttt", "⭕ Morpion"], ["bat", "🚢 Bataille navale"], ["pendu", "🪢 Pendu"], ["fight", "🥊 Gage jugé par vote"]];
    const adminDuelCard = () => { const ps = s.players || []; if (ps.length < 2) return ""; const opt = (v, cur) => (x) => `<option value="${x[0]}" ${x[0] === cur ? "selected" : ""}>${esc(x[1])}</option>`; if (!ps.some((p) => p.id === AG.a)) AG.a = ps[0].id; if (!ps.some((p) => p.id === AG.b) || AG.b === AG.a) AG.b = (ps.find((p) => p.id !== AG.a) || ps[1]).id; return `<div class="card"><h2>⚔️ Lancer un jeu face à face</h2><p class="sub">Choisis le jeu et les deux joueurs : ça ne compte pas dans les défis des joueurs.</p><select id="agk">${AG_KINDS.map(opt("k", AG.k)).join("")}</select><select id="aga">${ps.map((p) => [p.id, p.name]).map(opt("a", AG.a)).join("")}</select><p class="sub">contre</p><select id="agb">${ps.map((p) => [p.id, p.name]).map(opt("b", AG.b)).join("")}</select><button class="hot" id="aggo">⚔️ Lancer ce jeu</button></div>`; };
    const chooser = () => `<div class="card"><h2>Qui est défié ?</h2><p class="sub">🟢 téléphone prêt · ⚪ à réveiller</p><div class="pills">${Object.entries(CATS).map(([k, v]) => `<button class="alt ${cat === k ? "on" : ""}" data-c="${k}">${v}</button>`).join("")}</div><button class="hot" data-d="">🎲 Adversaire au hasard</button><input id="search" placeholder="Chercher un nom" value="${esc(filter)}"><div class="names">${s.players.filter((p) => p.name.toLowerCase().includes(filter.toLowerCase())).map((p) => `<button class="alt" data-d="${p.id}">${p.on ? "🟢" : "⚪"} ${esc(p.name)}</button>`).join("")}</div><button class="alt" id="back">Retour</button></div>`;
    const bankView = () => {
      const hidden = saved("btr-hidden"), custom = saved("btr-mine");
      const list = tab === "Les miens" ? custom : GAGES[tab].filter((g) => !hidden.includes(g));
      return `<div class="card"><h2>📚 Banque de gages</h2><div class="pills">${[...Object.keys(GAGES), "Les miens"].map((k) => `<button class="alt ${tab === k ? "on" : ""}" data-t="${esc(k)}">${esc(k)}</button>`).join("")}</div>
        <div class="names">${list.map((g) => `<div class="row item"><button class="alt" data-g="${esc(g)}">${tuneFor(g) ? "🎵 " : ""}${esc(g)}</button><button class="alt del" data-x="${esc(g)}">✕</button></div>`).join("") || `<p class="sub">Aucun gage ici</p>`}</div>
        <input id="mine" maxlength="240" placeholder="Écrire un nouveau gage" value="${esc(mine)}"><input id="minetune" maxlength="80" placeholder="Musique : titre ou artiste (facultatif)" value="${esc(mineTune)}"><button id="addmine">Ajouter à mes gages</button>${hidden.length ? `<button class="alt" id="restore">Rétablir les gages retirés</button>` : ""}<button class="alt" id="closebank">Retour</button></div>`;
    };
    const apple = (term) => term ? `<a class="apple" data-ap="${esc(term)}" target="_blank" rel="noopener" href="https://music.apple.com/fr/search?term=${encodeURIComponent(term)}">🍎 En entier sur Apple Music</a>` : "";
    const IDEAS = ["Alexandra Lamy","Stromae Alors on danse","Daft Punk One More Time","Gloria Gaynor I Will Survive","Earth Wind Fire September","ABBA Dancing Queen","Michael Jackson Billie Jean","Queen Don't Stop Me Now","Magic System Premier gaou","Claude François Alexandrie","Indochine L'aventurier","Johnny Hallyday Allumer le feu","Gims Sois pas timide","Aya Nakamura Djadja","Julien Clerc Ce n'est rien","Pharrell Williams Happy","Mika Relax Take It Easy","Bruno Mars Uptown Funk","Tryo Hymne de nos campagnes","Les Rois Mages Boule de neige"].slice(1);
    const contentCard = () => `<div class="card">${s.stage === "lobby" && s.bankOnly && !s.minis ? `<p class="sub">🎲 Le programme (gages, quiz, mimes…) se choisit au moment de « Commencer le jeu ».</p>` : `<h2>🎲 Au programme</h2><p class="sub">Touche pour activer ou couper (au moins un). La roue tire au hasard parmi ce qui est activé.</p>${s.noCh ? `<p class="sub">🪑 Chaise musicale retirée, parce que ${esc((s.players || []).filter((p) => p.loin).map((p) => p.name.split(" ")[0]).join(", ") || "quelqu'un")} joue à distance (à changer dans l'onglet Joueurs).</p>` : ""}${s.stage === "idle" ? `<button class="alt" id="mimego">🎭 Lancer un mime maintenant</button><button class="alt" id="rulesgo">📜 Afficher les règles sur la télé</button>` : ""}<div class="pills">${[["gage", "🎯 Gages"], ["quiz", "❓ Quiz"], ["mime", "🎭 Mime"], ["draw", "✏️ Dessin"], ["vf", "⚡ Vrai/Faux"], ["chaise", "🪑 Chaise musicale"], ["pred", "🔮 Pari"], ["dicton", "📜 Dicton"], ["bac", "🔤 Petit bac"], ["grimace", "🤪 Grimace"]].filter(() => !s.minis).map(([k, v]) => `<button class="alt ${(k === "draw" ? s.content?.draw === true : s.content?.[k] !== false) ? "on" : ""}" data-ct="${k}">${v}</button>`).join("")}</div>`}${s.bankOnly ? `<h2>⚔️ Défis face à face</h2><p class="sub">Les épreuves que les joueurs peuvent choisir quand ils en lancent un (au moins une).</p><div class="pills">${[["dc", "🧮 Calcul", s.content?.dc !== false], ["dq", "❓ Quiz", s.content?.dq !== false], ["dv", "⚡ Vrai/Faux", s.content?.dv !== false], ["dp", "⚽ Penalty (tir / plongeon)", s.content?.dp !== false], ["dr", "⚡ Réflexe (premier à taper)", s.content?.dr !== false], ["dt", "👆 Tape-tape (10 s)", s.content?.dt !== false], ["ds", "✊ Pierre-feuille-ciseaux", s.content?.ds !== false], ["dh", "🔥 Patate chaude", s.content?.dh !== false], ["da", "💪 Bras de fer", s.content?.da !== false], ["d5", "⏱️ Stop au chrono", s.content?.d5 !== false], ["dm", "🎨 Simon", s.content?.dm !== false], ["do", "🔍 Trouve l'intrus", s.content?.do !== false], ["dx", "⭕ Morpion", s.content?.dx !== false], ["db", "🚢 Bataille navale", s.content?.db !== false], ["dj", "🪢 Pendu", s.content?.dj !== false], ["df", "🥊 Gage jugé par vote (blagues…)", s.content?.df === true]].map(([k, v, on]) => `<button class="alt ${on ? "on" : ""}" data-ct="${k}">${v}</button>`).join("")}</div>` : ""}</div>`;
const visCard = () => { // l'animateur invite en vidéo, personne par personne
  if (!s.far) return ""; const P = (s.players || []).filter((p) => p.loin && !p.bot && !p.ov), en = (id) => (s.vids || []).some((v) => v.id === id), n = P.filter((p) => p.vid).length;
  return `<div class="card"><h2>📹 Appel vidéo</h2><p class="sub">${P.length ? "Choisis qui inviter : la personne reçoit l'invitation et accepte. Ta caméra s'allume aussi. Une personne par maison, 3 au maximum." : "Personne n'est « À distance ». Envoie « Inviter à distance », ou touche la photo d'un joueur ci-dessous."}</p>${P.map((p) => { const v = en(p.id); return `<div class="sonrow ${v ? "on" : ""}"><div><b>${esc(p.name)}</b><small>${v ? "en vidéo" : !p.on ? "déconnecté" : p.vid ? "invitation envoyée" : p.vidx ? "n'a pas accepté" : "pas encore invité"}</small></div><button class="${v || p.vid ? "alt" : "hot"}" data-vok="${p.id}" data-on="${v ? 1 : 0}" ${!p.vid && n >= 3 ? "disabled" : ""}>${v ? "✖ Couper" : p.vid ? "🔔 Rappeler" : "📹 Inviter"}</button></div>`; }).join("")}${visBtn(s, P.length)}${s.noscreen || !P.length ? "" : !s.tvLive ? `<p class="sub">📺 Connecte l'écran pour y afficher les vidéos.</p>` : `<h3 class="vish">📺 Vidéos sur l'écran</h3><div class="vis3">${[["Non", 0], ["À côté du jeu", 1], ["En grand", 2]].map(([n, v]) => `<button class="${(s.vtv || 0) === v ? "hot" : "alt"}" data-vtv="${v}">${n}</button>`).join("")}</div><p class="sub">${s.vtv === 2 ? "En grand entre les épreuves, à côté du jeu pendant une épreuve." : s.vtv ? "Le jeu se serre un peu, les vidéos sont à droite." : "L'image des autres peut s'afficher sur l'écran."}</p>${s.vtv ? `<p class="sub" id="vdiag">${vdiagTxt()}</p><button class="${s.vmoi ? "hot" : "alt"}" id="vmoi">${s.vmoi ? "📹 Ma caméra est sur l'écran · l'enlever" : "📹 Mettre aussi ma caméra sur l'écran"}</button><button class="alt" id="vtvs">${s.vtvs ? "🔊 Voix : sur l'écran · les remettre sur mon téléphone" : "📱 Voix : sur mon téléphone · les mettre sur l'écran"}</button>${s.vtvs ? `<p class="sub">Si les autres s'entendent en écho, remets les voix sur ton téléphone. C'est aussi là qu'elles ont le moins de retard.</p>` : ""}` : ""}`}</div>`;
};
const loinCard = () => { // pour chaque joueur : ici ou à distance (la photo), et son téléphone fait-il le son (le bouton)
  const P = (s.players || []).filter((p) => !p.bot && !p.ov), moi = (s.players || []).find((p) => p.ov), ici = sonIci(s) && !s.spkLive; if (!P.length || !s.far) return "";
  const son = (id, on, nom) => `<button class="snb ${on ? "on" : ""}" data-sd="${id}" data-on="${on ? 1 : 0}" aria-pressed="${!!on}" aria-label="Son sur le téléphone de ${esc(nom)}">${on ? "🔊 Son" : "🔇 Muet"}</button>`;
  return `<div class="card"><h2>Qui est où, et qui fait le son ?</h2><p class="sub">Touche une photo : 🏠 ici ou 🌍 à distance. Bouton dessous : le son, un seul téléphone par maison.</p><div class="loin"><div class="lj"><div class="lp">${moi ? av(moi.name, moi.id, moi.face) : `<span class="av"><i style="background:#1f5fd0">📱</i></span>`}<b>${moi ? esc(moi.name.split(" ")[0]) : "Moi"}</b><small>Mon téléphone</small></div>${son("*", ici, "l'animateur")}</div>${P.map((p) => `<div class="lj ${p.loin ? "on" : ""}"><button class="lp" data-loin="${p.id}" data-on="${p.loin ? 1 : 0}" aria-pressed="${!!p.loin}">${av(p.name, p.id, p.face)}<b>${esc(p.name)}</b><small>${p.loin ? "🌍 À distance" : "🏠 Ici"}</small></button>${son(p.id, p.son, p.name)}${p.son && p.se !== 2 ? `<small class="att">${p.on ? "doit toucher son écran" : "déconnecté"}</small>` : ""}</div>`).join("")}</div>${s.noCh ? `<p class="sub">🪑 La chaise musicale est retirée tant que quelqu'un joue à distance.</p>` : ""}</div>`;
};
const quiCard = () => { // l'animateur choisit quels téléphones font le son : un par maison
  const P = (s.players || []).filter((p) => !p.bot && !p.ov), moi = (s.players || []).find((p) => p.ov), w = sndWin(); let ok = false; try { ok = !!w?.__sonOk?.(); } catch {}
  const L = (id, nom, on, etat) => `<div class="sonrow ${on ? "on" : ""}"><div><b>${nom}</b><small>${etat}</small></div><button class="${on ? "hot" : "alt"}" data-sd="${id}" data-on="${on ? 1 : 0}">${on ? "🔊 Son" : "🔇 Muet"}</button></div>`;
  const ici = sonIci(s) && !s.spkLive;
  return `<div class="card"><h2>🔊 Qui fait le son ?</h2><p class="sub">Un seul téléphone par maison, sinon ça se mélange. Touche pour changer.</p>${s.tvLive ? `<div class="sonrow ${s.psnd ? "" : "on"}"><div><b>📺 L'écran</b><small>${s.psnd ? "muet : le son est sur ton téléphone" : "joue le son"}</small></div></div>` : ""}${L("*", `📱 Mon téléphone${moi ? ` (${esc(moi.name.split(" ")[0])})` : ""}`, ici, !ici ? "muet" : ok ? "joue le son" : "bloqué (visio ?) : touche l'écran ou choisis un autre téléphone")}${P.map((p) => L(p.id, `📱 ${esc(p.name)}`, p.son, !p.on ? "déconnecté" : !p.son ? "muet" : p.se === 2 ? "joue le son" : "doit toucher son écran une fois")).join("")}</div>`;
};
const psndCard = () => s.noscreen || s.spkLive ? "" : s.psnd ? `<div class="card"><h2>📱 Son sur ce téléphone</h2><p class="sub">✅ La musique, la voix et les bruitages sortent de ce téléphone, l'écran est muet. Relie le téléphone à ton enceinte (Bluetooth ou jack) et garde cette page ouverte.</p><button id="phonesound">🔊 Je n'entends rien : réveiller le son</button><button class="alt" id="psndoff">📺 Remettre le son sur l'écran</button></div>` : `<div class="card"><h2>📱 Son sur ce téléphone</h2><p class="sub">Pour avoir les belles voix si le rétroprojecteur les lit mal : tout le son sort d'ici, l'image reste sur l'écran.</p><button id="psndon">📱 Mettre le son sur ce téléphone</button></div>`;
const soundCard1 = () => psndCard() + soundCard0(), soundCard0 = () => s.psnd ? "" : s.noscreen ? `<div class="card"><h2>🔊 Musique et sons</h2><p class="sub">Sans télé, le son sort de ce téléphone, jamais de ceux des invités. Branche ton enceinte dessus (Bluetooth ou jack) et monte le volume.</p><button id="phonesound">🔊 Activer sur ce téléphone</button></div>` : `<div class="card"><h2>🔊 Son de l'écran</h2><p class="sub">🔊 Le son (musique, voix, bruitages) sort de l'appareil qui affiche l'écran TV (iPad, ordinateur, télé), jamais de ton téléphone d'animateur ni de ceux des invités. Branche l'enceinte sur CET appareil (câble jack ou Bluetooth). En Bluetooth, si ça coupe ou saute, le câble est plus fiable. Sur l'écran, appuie d'abord sur « ▶ Démarrer le jeu ». La musique d'ambiance joue dès l'attente.</p>${s.tvAudio === true ? `<p class="sub">✅ Son actif sur l'écran</p>` : s.tvAudio === false ? `<p class="sub" style="color:#ff9a8a">🔇 Son pas encore activé sur l'écran : sur la télé, appuie sur OK (télécommande) ou touche l'écran.</p>` : ""}<div class="row"><button class="alt" id="music2">${s.music ? "⏸ Couper la musique" : "▶ Musique d'ambiance"}</button><button class="alt" id="soundtest">🔔 Tester le son</button></div><div class="row"><button class="alt" id="volm">🔉 Moins fort</button><button class="alt" id="volp">🔊 Plus fort</button></div></div>`;
const spkCard = () => `<div class="card"><h2>🔊 Son sur un autre appareil</h2>${s.spkLive ? `<p class="sub">✅ Haut-parleur connecté : le son sort de lui, l'écran est muet.</p><button class="alt" id="spkoff">↩ Remettre le son sur l'écran</button>` : `<p class="sub">Ouvre ce lien sur l'appareil branché à l'enceinte, puis touche « Activer le son ». L'écran se met en muet tout seul.</p><div class="row"><button class="alt" id="spkcopy">📋 Copier le lien</button><button class="alt" id="spkshare">📤 Envoyer</button></div>`}</div>`;
const soundCard = () => soundCard1() + spkCard();
const sndWin = () => { try { const w = document.getElementById("sndfr")?.contentWindow; if (w?.__startShow) return w; } catch {} return null; };
const nomsCard = () => { // prénoms que le présentateur ne sait pas dire
  if (!s.nat) return ""; if (!vIdx) { voixIndex().then(() => window.__render?.(), () => {}); return ""; }
  const vus = new Set(), L = []; for (const n of [GROUP(s) ? "" : s.name, ...(s.players || []).map((x) => x.name)]) { const k = nomCle(n); if (k && !vus.has(k) && !nomConnu(n)) { vus.add(k); L.push([k, prenom(n), !!s.nomv?.[k]]); } }
  if (!L.length) return "";
  return `<div class="card"><h2>Prénoms inconnus</h2><p class="sub">Le présentateur ne sait pas les dire. Dis-les toi-même, ou laisse chacun le faire sur son téléphone. Sinon il dira « Joueur suivant ! ».</p>${L.map(([k, n, ok]) => `<div class="nomrow"><b>${esc(n)}</b>${ok ? `<button class="alt" data-nec="${k}" aria-label="Écouter ${esc(n)}">▶</button><button class="alt" data-nsup="${k}" aria-label="Effacer ${esc(n)}">✖</button>` : ""}<button class="${ok ? "alt" : "hot"}" data-nmic="${esc(n)}">🎤 ${ok ? "Refaire" : "Dire"}</button></div>`).join("")}<button class="alt" id="nomcop">Copier la liste</button></div>`;
};
const voiceCard = () => { const here = sonIci(s) && !s.spkLive, w = here ? sndWin() : null, l = here ? hostVoices() : s.vl || [], [vN, vS, vA] = String(s.vn || "").split("##"), st = w?.__sndState?.(), ko = w?.__voix?.() === "ko"; return `<div class="card"><h2>Présentateur</h2><p class="sub">La voix qui annonce les tours et lit les questions.</p><button class="${s.voice ? "on" : "alt"}" id="voice">${s.voice ? "Voix activée" : "Voix coupée : touche pour l'activer"}</button>
  <h3 class="vh">Voix du jeu</h3><div class="vlist">${[...Object.entries(VNAT), ["robot", "Robot"]].map(([k, n]) => `<button class="${(vN || "jeu:emma") === "jeu:" + k || (here && k === "emma" && !/^jeu:(louise|antoine|victor|robot)$/.test(vN)) ? "on" : "alt"}" data-vn="jeu:${k}">${n}</button>`).join("")}</div><p class="sub">${here ? "La musique continue pendant qu'elles parlent. " : ""}Robot lit aussi les textes écrits par les invités.</p>${!here && s.vko ? `<p class="sub">${/^ok/.test(s.vko) ? "✅ Voix naturelle jouée par l'écran" : "⚠️ L'écran n'arrive pas à lire cette voix : mets le son sur ce téléphone (plus bas), et envoie une capture de ce message"} · ${esc(s.vko.replace(/^ok · /, ""))}</p>` : ""}${here || !l.length ? "" : `<h3 class="vh">Voix de l'écran</h3><div class="vlist">${l.map((n) => `<button class="${(vN || "") === n ? "on" : "alt"}" data-vn="${esc(n)}">${n ? esc(n.replace(/\s*\((Fran[cç]ais|French|France).*$/i, "")) : "Automatique"}</button>`).join("")}</div>`}
  <h3 class="vh">Choisis le ton</h3><div class="vlist">${Object.entries(VSTYLE).map(([k, v]) => `<button class="${(vS || "normal") === k ? "on" : "alt"}" data-vs="${k}">${v[0]}</button>`).join("")}</div>
  <p class="sub">${here || l.length ? "Touche une voix ou un ton pour l'écouter." : "Les voix de l'appareil qui joue le son apparaîtront ici."}</p><button class="alt" id="vtest">Réécouter la voix</button>${st ? `<p class="sub">${esc(st)}</p>` : ""}</div>`; };
const memCard = () => s.memN < 0 ? "" : `<div class="card"><h2>🧠 Mémoire des questions</h2><p class="sub">${s.memQ ? `<b>Quiz : ${Math.min(...s.memQ)} questions déjà posées sur ${s.memQ[1]}.</b><br>` : ""}${s.memN ? `${s.memN} éléments mémorisés en tout (questions, dictons, mimes, dessins, gages, défis…). Ils ne reviennent pas aux prochaines parties, même demain.` : "Rien de mémorisé pour l'instant."} Quand tout est passé, les plus anciens reviennent en premier.</p><button class="alt" id="memreset">🗑 Tout remettre à zéro</button></div>`;
    const modeCard = () => `<div class="card"><h2>Avec ou sans télé ?</h2><div class="row"><button class="${s.noscreen ? "alt" : "on"}" data-ns="0">Avec télé<br><small>ou projecteur</small></button><button class="${s.noscreen ? "on" : "alt"}" data-ns="1">Sans télé<br><small>tout sur les téléphones</small></button></div><p class="sub">${s.noscreen ? "Le son (musique, voix) sort de ton téléphone." : "Le son sort de l'écran connecté (télé, projecteur)."}</p></div>`;
    const pairCard = () => `<div class="card"><h2>Connecter la télé</h2><p class="sub">Sur la télé (Fire Stick, rétro) : « Écran en attente ». Tape ici le code à 4 chiffres affiché.</p><input id="paircode" maxlength="4" inputmode="numeric" placeholder="Code de l'écran (4 chiffres)"><button class="alt" id="pairgo">Connecter</button><p id="pairmsg" class="sub">${pairMsg}</p></div>`;
    const djView = () => `<div class="card"><h2>🎵 Musique</h2>${s.dj ? `<p class="sub">En cours : ${esc(s.dj.title || s.dj.q || "silence")}</p><button id="djoff">Revenir à l'ambiance</button>` : ""}${apple(s.dj?.title ? `${s.dj.title} ${s.dj.artist}` : s.dj?.q || search)}
      <div class="pills">${Object.entries(STYLES).map(([k, v]) => `<button class="alt ${s.style === k && !s.dj ? "on" : ""}" data-s="${k}">${v}</button>`).join("")}</div>
      <p class="sub">Effets rapides</p><div class="pills">${Object.entries(QUICK).map(([k, v]) => `<button class="alt" data-q="${esc(v)}">${k}</button>`).join("")}</div>
      <p class="sub">💡 Idées de tubes (touche pour les trouver)</p><div class="pills">${IDEAS.map((t, i) => `<button class="alt" data-i="${i}">${esc(t)}</button>`).join("")}</div>
      <input id="song" maxlength="80" placeholder="Chercher un titre ou un artiste" value="${esc(search)}"><button id="find">🔍 Chercher</button>
      ${found ? `<div class="names">${found.map((t, i) => `<button class="alt" data-f="${i}">▶ ${esc(t.title)} · ${esc(t.artist)}</button>`).join("") || `<p class="sub">Rien trouvé</p>`}</div>` : ""}
      <div class="row"><button class="alt" data-vol="-1">🔉 Moins fort</button><button class="alt" data-vol="1">🔊 Plus fort</button></div><button class="alt" id="closedj">Retour au jeu</button></div>`;
    const excuseBox = (k, l) => { const e = (exc[k] ||= { t: auHasard(l), own: "" }), v = e.own.trim() || e.t; return `<div class="excs">${l.map((q, i) => `<button class="alt ${q === v ? "on" : ""}" data-exc="${k}|${i}">${esc(q)}</button>`).join("")}</div><input data-own="${k}" maxlength="110" placeholder="Ou écris ta propre phrase" value="${esc(e.own)}"><p class="apercu">Sur l'écran : <b data-ap-ex="${k}">${esc(v)}</b></p>`; };
    let b = "";
    const lobbyQr = `<div class="card"><h2>${s.count} ${GROUP(s) ? "joueur" : "invité"}${s.count > 1 ? "s" : ""} inscrit${s.count > 1 ? "s" : ""}${GROUP(s) ? "" : ` · ${s.total} surprise${s.total > 1 ? "s" : ""}`}</h2>${(s.players || []).length ? `<div class="afaces">${s.players.slice(0, 24).map((q) => `<div>${av(q.name, q.id, q.face)}<span>${esc(q.name.split(" ")[0])}</span></div>`).join("")}</div>` : ""}<div class="qr mid">${qr(`${location.origin}/?r=${code}`)}</div><div class="code">${code}</div><p class="sub">Chaque joueur scanne ce QR, ou tape le code sur le site.</p><button class="alt" id="shareg">Envoyer le lien aux joueurs</button><button class="alt" id="seeg">Voir le lien</button><div id="linkbox" ${linkOpen ? "" : "hidden"}><p class="sub" style="word-break:break-all;user-select:all">${location.origin}/?r=${code}</p><div class="row"><button class="alt" id="openg">Ouvrir la page invité</button><button class="alt" id="copyg">Copier</button></div></div></div>`;
    const xIn = () => `<p class="sub">Prends un iPad, une tablette ou un autre téléphone et scanne ce QR code. ${esc(s.name)} y lance et arrête la roue, puis touche la photo de celui qui a écrit le souvenir.</p><div class="qr mid">${qr(xLink())}</div><button class="alt" id="xshare">Envoyer le lien à cet appareil</button>`;
    const xCard = GROUP(s) || s.stage === "end" ? "" : `<div class="card xcard"><h2>L'écran ${de(esc(s.name))}</h2>${s.xOn ? `<p class="sub">${s.xLive ? "✅ Connecté" : "⚠️ Déconnecté : rouvre la page sur cet appareil, ou changes-en."}</p><button class="alt" id="xreset">Changer d'appareil</button>` : xIn()}</div>`; // disponible aussi en pleine partie
    const lobbyX = GROUP(s) ? "" : s.xOn ? `<p class="sub">Écran ${de(esc(s.name))} : ${s.xLive ? "connecté" : "déconnecté"}</p>` : `<details class="card rmt"><summary>Écran ${de(esc(s.name))} : iPad ou téléphone (facultatif)</summary>${xIn()}</details>`;
    const lobbyBots = `<div class="card"><h2>Mode test</h2><p class="sub">Pour essayer seul : de faux joueurs avec un visage dessiné${GROUP(s) ? "" : ", un souvenir et un gage"}. Ils votent, buzzent et répondent tout seuls.</p><div class="row"><button class="alt" id="bots">+3 faux joueurs</button><button class="alt" id="bots30">30 d'un coup</button><button class="alt" id="unbots">Les retirer</button></div></div>`;
    const lobbyTeams = s.teams ? `<button class="alt" id="shuffle">Équilibrer les équipes au hasard</button><p class="sub">${s.board.map((t) => `${t.ico} ${t.n}`).join(" · ")}</p>` : "";
    if (s.stage === "end") b = info(s.winners?.length > 1 ? `Égalité : ${s.winners.slice(0, 4).map((q) => esc(q.name)).join(", ")}${s.winners.length > 4 ? "…" : ""}` : s.winner ? `${esc(s.winner.name)} gagne !` : s.score >= s.target ? "🏆 Victoire !" : "Partie terminée") + (boss && s.left ? `<button id="extra">▶ Continuer : ${s.left} surprise(s) d'invités à voir</button>` : "") + `<button onclick="location.href='/'">Accueil</button>`;
    else if (s.stage === "lobby") b = boss ? "" : info("Prépare-toi…", "L'animateur va lancer le jeu.");
    else if (s.stage === "idle") b = choosing ? chooser() : bank && boss ? bankView()
      : (s.turn ? `<p class="sub">🎯 Au tour de <b>${esc(s.turn.name)}</b>${s.turn.teamName ? " · " + s.turn.teamName : ""} (il peut aussi lancer depuis son téléphone)</p>` : "") + (boss ? `<button class="big" id="spin" >🎡 Tourner la roue</button><p class="sub">${s.left ? `${s.left} surprise(s) d'invités restante(s)` : "Toutes les idées des invités sont passées : la réserve prend le relais"}</p>` : `<button class="big" id="spin" >🎡 Tourner la roue</button>`) + (boss ? `<button class="hot" id="chal">⚡ Défi buzzer</button>` : "") + (boss ? adminDuelCard() : "") + (boss ? `<button class="alt" id="bank">📚 Réserve de gages (en secours)</button><button class="alt" id="end">Terminer la partie</button>` : "");
    else if (s.stage === "spinning") b = `<button class="buzz" id="stop">STOP</button>`;
    else if (s.hold > 0) b = info("🎡 La roue s'arrête… 👀");
    else if (s.stage === "duel" && boss && s.duel.step === "ready") b = info("⚡ Duel contre " + esc(s.duel.oppName), "Les deux joueurs se préparent.") + `<button class="hot" id="go">▶ C'est parti (ouvre les buzzers)</button><button class="alt" id="cancel">Annuler le défi</button>`;
    else if (s.stage === "duel") b = boss
      ? info("⚡ Duel contre " + esc(s.duel.oppName), esc(s.duel.q)) + (s.duel.step === "done" ? `<button id="next">Suite</button>` : `<button class="alt" id="cancel">Annuler le défi</button>`)
      : duelPhone(s.duel, "x", s.duel.oppName) + (s.duel.step === "done" ? `<button id="next">Suite</button>` : "");
    else if (s.stage === "quiz" && s.quiz.step === "ready") b = info(quizTitle(s.quiz, turnName(s)), `${esc(turnName(s))} lance la question quand il est prêt.`) + `<button class="hot" id="go">▶ C'est parti</button><button class="alt" id="cancel">Annuler la question</button>`;
    else if (s.stage === "quiz") b = info(quizTitle(s.quiz, turnName(s)), esc(s.quiz.q)) + (s.quiz.step === "done" ? `<button id="next">Suite</button>` : `<button class="alt" id="cancel">Annuler la question</button>`);
    else if (s.stage === "mini" && !boss) b = miniPhone(s.mini, s, false); // la personne fêtée joue le défi sur son écran
    else if (s.stage === "mini") b = miniPhone(s.mini, s, true) + (s.mini.step === "done" ? `<button id="next">Suite</button>` : `<button class="alt" id="cancel">Annuler le mini-jeu</button>`);
    else if (s.stage === "mime") b = mimePhone(s.mime, true) + (s.mime.step === "done" ? `<button id="next">Suite</button>` : `<button class="alt" id="cancel">Annuler le défi</button>`);
    else if (wait) b = info("La roue s'arrête… 👀");
    else if (s.stage === "grimace") b = info("🤪 Grimace", esc(s.grim?.name || "") + (s.grim?.step === "done" ? " a fait sa grimace (+1 point)" : " fait sa grimace sur son téléphone…")) + `<button id="next">Suite</button>`;
    else if (s.stage === "tirage") b = !boss ? info("⚡ Défi !", s.tir?.vu && s.tir.win ? `${esc(s.tir.win.name)} te défie ! Il choisit le jeu, prépare-toi.` : "La boîte choisit ton adversaire…") : info("⚡ Défi surprise", s.tir?.step === "boite" ? `Quand tout le monde est prêt, tire au sort qui défie ${esc(s.name)}.` : s.tir?.vu && s.tir.win ? `${esc(s.tir.win.name)} choisit le jeu sur son téléphone. S'il n'est pas là, tire quelqu'un d'autre.` : "La boîte s'ouvre…") + (s.tir?.vu ? `<button class="alt" id="retirer">Tirer quelqu'un d'autre</button>` : "") + `<button class="alt" id="cancel">Annuler le défi</button>`;
    else if (s.stage === "photo") b = info("📸 Photos mystère !", boss ? "Elles se dévoilent une par une. Touche une photo pour la mettre seule en grand." : "Regarde l'écran 👀") + (boss && c?.photos ? `<div class="thumbs">${c.photos.map((p) => `<figure class="${s.show === p.id ? "on" : ""}"><img src="${picUrl(code, key, p.id)}" data-pf="${p.id}" alt=""><figcaption>${esc(p.name)}</figcaption></figure>`).join("")}</div>` : "") + (boss && c?.photo ? `<img class="phcard" src="${picUrl(code, key, c.photo)}" alt="">` : "") + (boss ? `<button id="next">Suite</button>` : "");
    else if (s.stage === "bonus") b = !boss ? info("🃏 JOKER !", "L'animateur choisit la suite.") : choosing ? chooser() : bank ? bankView() : `${jkv === "gift" ? `<div class="card"><h2>🎁 Cadeau pour ${esc(s.name)}</h2><p class="sub">Combien de points ? Ils s'affichent en grand.</p><div class="row"><button data-jgo="gift|1">+1</button><button data-jgo="gift|2">+2</button><button data-jgo="gift|5">+5</button></div><button class="alt" data-jo2="">Retour</button></div>` : jkv === "malus" ? `<div class="card"><h2>😈 Joker piégé</h2><p class="sub">Choisis l'excuse bidon, puis les points à retirer.</p>${excuseBox("malus", MALUS(s.name))}<div class="row moins"><button data-jgo="malus|1">−1</button><button data-jgo="malus|2">−2</button><button data-jgo="malus|5">−5</button></div><button class="alt" data-jo2="">Retour</button></div>` : jkv === "all" ? `<div class="card"><h2>🙌 Gage collectif</h2><p class="sub">Choisis ce que tout le monde doit faire.</p>${excuseBox("all", G_TOUS(s.name))}<button data-jgo="all|0">Envoyer sur l'écran</button><button class="alt" data-jo2="">Retour</button></div>` : `<div class="card"><h2>🃏 JOKER : à toi de choisir</h2><p class="sub">Rien ne part à l'écran avant que tu aies validé.</p><button data-jo2="gift">🎁 Cadeau : points en plus</button><button class="hot" data-jo2="malus">😈 Piégé : points en moins</button><button data-jo2="all">🙌 Gage collectif</button>${s.xl ? `<button class="alt" id="tirbtn">⚡ Défi surprise : tirage au sort</button>` : ""}<button class="alt" id="bank">✍️ Choisir ou écrire un gage</button></div>`}`;
    else if (!boss) b = info(s.stage === "vote" ? (c?.by ? `🎯 Le gage ${de(esc(prenom(c.by.name)))}` : "🎯 À toi de faire le gage !") : s.stage === "guess" ? "Qui a écrit ça ? Dis-le à voix haute !" : "Regarde l'écran 👀", esc(c?.text));
    else if (s.stage === "vote") b = info("🎯 Gage de " + esc(s.author), esc(c.text)) + barres(c) + gtCard() + `<p class="sub">${c.votes} vote${c.votes > 1 ? "s" : ""} sur ${c.nv}</p><button id="close">Gage fini : résultat du vote</button><button class="alt" id="joker" ${s.joker ? "" : "disabled"}>🃏 ${s.joker ? "Joker (une seule fois)" : "Joker déjà utilisé"}</button>`;
    else if (s.stage === "guess") b = `<div class="card"><p class="sub">${esc(c.text)}</p><p class="sub">🤫 Écrit par</p><h2>${esc(s.author)}</h2><p class="sub">Quel nom a donné ${esc(turnName(s))} ?${s.xLive ? " Son écran peut aussi répondre tout seul." : ""}</p><div class="row"><button data-j="1">✅ Bon</button><button class="hot" data-j="0">❌ Faux</button></div></div>`;
    else if (c.result.bank || c.result.bonus) b = info(c.result.bank ? (c.result.ok ? "✅ Gage réussi" : "❌ Gage raté") : c.result.bonus === "gift" ? `🎁 +${c.result.n || 2} points` : c.result.bonus === "malus" ? `😈 −${c.result.n} points` : "🙌 Gage collectif", esc(c.result.text || "")) + `<button id="next">Suite</button>`;
    else b = info(c.result.ok ? "✅ Bonne réponse" : "❌ Mauvaise réponse", c.result.ok ? "" : "Le nom reste secret.") + `<button id="next">Suite</button>`;
    const picBig = () => { // photo en plein écran sur le téléphone de l'animateur
      let v = document.getElementById("picbig"); const l = S.album || [], i = l.findIndex((p) => p.id === picId), p = l[i];
      if (!p) { picId = null; v?.remove(); return; }
      if (!v) {
        v = Object.assign(document.createElement("div"), { id: "picbig" }); document.body.append(v);
        let x0 = null; const go = (d) => { const a = S.album, k = a.findIndex((q) => q.id === picId); picId = a[(k + d + a.length) % a.length]?.id; picBig(); };
        v.ontouchstart = (e) => { x0 = e.touches[0].clientX; }; v.ontouchend = (e) => { const d = e.changedTouches[0].clientX - x0; if (x0 != null && Math.abs(d) > 60) go(d < 0 ? 1 : -1); x0 = null; };
        v.onclick = (e) => { const k = e.target.closest("[data-pb]")?.dataset.pb; if (k === "x") { picId = null; picBig(); } else if (k === "-1" || k === "1") go(+k); else if (k === "show") send({ t: "show", id: S.show === picId ? null : picId }); };
      }
      const on = S.show === p.id;
      patch(v, `<div class="pbt"><b>${esc(p.name || "Toi")}</b><span>${i + 1} / ${l.length}</span><button class="alt" data-pb="x">Fermer</button></div><div class="pbi"><img src="${picUrl(code, key, p.id)}" alt=""></div><div class="pbb">${l.length > 1 ? `<button class="alt" data-pb="-1" aria-label="Photo précédente">‹</button>` : ""}<button class="${on ? "hot" : ""}" data-pb="show">${on ? "Ne plus montrer" : S.noscreen ? "Montrer à tous" : "Afficher sur la télé"}</button>${l.length > 1 ? `<button class="alt" data-pb="1" aria-label="Photo suivante">›</button>` : ""}</div>`);
    };
    const selfs = (s.players || []).filter((p) => p.face), nPh = (s.album || []).length + selfs.length, nvPh = (s.album || []).filter((p) => !p.seen).length;
    const albView = () => `${selfs.length ? `<div class="card"><h2>🤳 Les invités (${selfs.length})</h2><p class="sub">Touche une photo : elle s'affiche en grand ${s.noscreen ? "sur tous les téléphones" : "sur la télé"}. Touche encore pour l'enlever.</p><div class="thumbs">${selfs.map((p) => `<figure class="${s.show === "f:" + p.id ? "on" : ""}"><img src="/api/face?r=${code}&p=${p.id}&v=${p.face}" data-pf="f:${p.id}" loading="lazy" alt=""><figcaption>${esc(p.name)}</figcaption></figure>`).join("")}</div></div>` : ""}<div class="card"><h2>📸 Photos de la soirée (${s.album.length})</h2><button id="addpics">➕ Ajouter des photos</button>
      <p class="sub">Touche une photo pour la voir en grand, puis la montrer ${s.noscreen ? "sur tous les téléphones" : "sur la télé"}. ✓ = déjà montrée.</p>
      <div class="thumbs">${s.album.map((p) => `<figure class="${s.show === p.id ? "on" : ""} ${p.seen ? "seen" : ""}"><img src="${picUrl(code, key, p.id)}" data-p="${p.id}" loading="lazy" alt=""><figcaption>${p.seen ? "✓ " : ""}${esc(p.name || "Toi")}</figcaption><button class="del" data-pdel="${p.id}">✕</button></figure>`).join("")}</div>
      <div class="row"><button class="alt ${s.slide ? "on" : ""}" id="slide" ${s.album.length ? "" : "disabled"}>${s.slide ? "⏹ Stop diaporama" : "▶ Diaporama"}</button><button class="alt" id="hide" ${s.show || s.slide ? "" : "disabled"}>Masquer</button></div>
      <button class="alt" id="closealb">Retour au jeu</button></div>`;
    if (s.pause) b = boss
      ? `<div class="card"><h2>⏸ Pause</h2>${pauseClock(s.pause)}<p class="sub">Le décompte est sur l'écran. Les photos et la musique restent disponibles.</p><button id="resume">▶ Reprendre le jeu</button><button class="alt" id="more">+ 5 minutes</button></div>`
      : `<div class="card"><h2>⏸ Pause</h2>${pauseClock(s.pause)}</div>`;
    else if (boss && s.mode === "anniv" && ["idle", "reveal"].includes(s.stage) && !choosing && !bank) b += `<div class="card"><h2>⏸ Faire une pause</h2><div class="pills">${[10, 20, 30, 45].map((n) => `<button class="alt" data-min="${n}">${n} min</button>`).join("")}</div></div>`;
    const catHtml = () => {
      if (!catData) return `<div class="card"><h2>📚 Gages et quiz</h2><p class="sub">Chargement…</p><button class="alt" id="closecat">Retour</button></div>`;
      const gH = saved("btr-hidden"), gM = saved("btr-mine"), qH = saved("btr-qhidden"), qM = saved("btr-qmine");
      const q = catQ.trim().toLowerCase(), has = (t) => !q || t.toLowerCase().includes(q);
      catItems = [];
      const add = (o) => { catItems.push(o); return catItems.length - 1; };
      const btns = (n, hidden, custom) => hidden ? `<button class="alt sm" data-ca="restore" data-n="${n}">↩ Remettre</button>` : `<button class="alt sm" data-ca="edit" data-n="${n}">✏️</button><button class="alt sm" data-ca="del" data-n="${n}">${custom ? "🗑 Supprimer" : "🚫 Masquer"}</button>`;
      let groups;
      if (catTab === "g") {
        groups = Object.entries(catData.gages).map(([k, a]) => [k, a.filter(has).map((t) => { const h = gH.includes(t); return `<li class="${h ? "off" : ""}">${esc(t)}<div class="ca">${btns(add({ k: "g", t, base: true }), h, false)}</div></li>`; })]);
        groups.push(["✍️ Mes gages", gM.filter(has).map((t) => `<li>${esc(t)}<div class="ca">${btns(add({ k: "g", t, base: false }), false, true)}</div></li>`)]);
      } else {
        groups = Object.entries(catData.quiz).map(([k, a]) => [CATS[k] || k, a.filter((r) => has(r.join(" "))).map((r) => { const h = qH.includes(r[0]); return `<li class="${h ? "off" : ""}">${esc(r[0])}<br><b>✅ ${esc(r[1])}</b> <small>· ${r.slice(2).map(esc).join(" · ")}</small><div class="ca">${btns(add({ k: "q", r, c: k, base: true }), h, false)}</div></li>`; })]);
        groups.push(["✍️ Mes questions", qM.filter((x) => has(x.i.join(" "))).map((x) => `<li>${esc(x.i[0])}<br><b>✅ ${esc(x.i[1])}</b> <small>· ${x.i.slice(2).map(esc).join(" · ")}</small> <small>[${esc(CATS[x.c] || x.c)}]</small><div class="ca">${btns(add({ k: "q", r: x.i, c: x.c, base: false }), false, true)}</div></li>`)]);
      }
      const nG = Object.values(catData.gages).flat().length - gH.length + gM.length, nQ = Object.values(catData.quiz).flat().length - qH.length + qM.length;
      return `<div class="card catlist"><h2>📚 Gages et quiz de l'appli</h2><p class="sub">Réservé à l'animateur · ${nG} gages · ${nQ} questions<br>${gH.length + qH.length} masqués · ${gM.length + qM.length} à toi</p>
        <div class="row"><button class="alt ${catTab === "g" ? "on" : ""}" data-ct="g">🎯 Gages</button><button class="alt ${catTab === "q" ? "on" : ""}" data-ct="q">🧠 Quiz</button></div>
        <div class="row"><button class="alt" id="catadd">➕ Ajouter</button><button class="alt" id="catimp">📥 Importer</button><button class="alt" id="catexp">📤 Exporter</button></div>
        ${catImp ? `<div class="impbox"><p class="sub">Colle une liste (faite par une IA, ou ton export), ou choisis un fichier .txt / .json.</p><textarea id="impt" rows="6" placeholder="[GAGES]\nMime un film en 30 secondes\n[QUIZ cuisine]\nDe quel pays vient le sushi ? | Le Japon | La Chine | La Corée | La Thaïlande"></textarea><label class="file">📄 Choisir un fichier<input id="impf" type="file" accept=".txt,.json,.csv,text/plain,application/json"></label><div class="row"><button id="impgo">Importer</button><button class="alt" id="impai">📋 Copier la consigne pour l'IA</button></div><details><summary>👀 Voir la consigne pour l'IA</summary><textarea readonly rows="8" onclick="this.select()">${esc(AI_PROMPT)}</textarea></details><button class="alt" id="imppack">📦 Ajouter le pack IA n°1 (15 gages, 16 questions)</button>${catMsg ? `<p class="sub">${esc(catMsg)}</p>` : ""}</div>` : (catMsg ? `<p class="sub">${esc(catMsg)}</p>` : "")}
        <input id="catq" placeholder="🔎 Chercher" value="${esc(catQ)}">
        ${groups.filter(([, l]) => l.length).map(([k, l]) => `<h3>${esc(k)} <small>(${l.length})</small></h3><ol>${l.join("")}</ol>`).join("") || `<p class="sub">Rien trouvé</p>`}
        <button class="alt" id="closecat">Retour au jeu</button></div>`;
    };
    if (boss && catView) b = catHtml();
    else if (boss && photos) b = albView();
    else if (boss && dj) b = djView();
    else if (boss && s.dj?.q) b += apple(s.dj.q); // gage en musique : accès direct à la version longue
    const typing = document.activeElement?.id === "search", typingSong = document.activeElement?.id === "song";
    decor(s);
    if (!s.rulesOpen) document.querySelector(".rules.ph")?.remove(); // règles fermées depuis un autre appareil
    const sub = photos || catView || dj || choosing || bank, idleG = s.stage === "idle" && !sub && !s.pause;
    const A0 = boss && !sub ? bossAct() : null, tn = s.turn || (GROUP(s) ? null : { name: s.name });
    const now = boss && !sub && !["lobby", "end"].includes(s.stage) && !s.pause ? `<div class="card now">${tn ? `<div class="nowt">${av(tn.name, tn.pid, tn.face)}<p>Au tour de<b>${esc(tn.name)}</b></p>${s.stage === "quiz" && s.quiz.step === "answer" ? rond("qt") : ""}</div>` : ""}${s.rulesOpen ? `<p class="sub">Explique les règles à tout le monde${s.noscreen ? "" : " (elles sont sur la télé)"}, puis commence.</p><button class="alt" id="rulesshow">Voir les règles</button>` : ""}${A0 && A0[1] !== "back" && A0[1] !== "cancel" ? `<button class="big ${A0[1] === "stop" ? "hot" : ""}" data-act="${A0[1]}">${A0[0]}</button>` : ""}</div>` : "";
    const shots = boss ? `<button class="alt" id="openalb">Photos · ${nPh}</button>` : ""; // toujours accessibles, même pendant une épreuve
    const askB = boss ? `<button class="askb" id="askb">${askN && s.askP >= askN[0] ? `Demande envoyée · ${Math.max(0, s.album.length - askN[1])} photo${s.album.length - askN[1] > 1 ? "s" : ""} reçue${s.album.length - askN[1] > 1 ? "s" : ""}` : "📸 Demander une photo à tout le monde"}</button>` : "";
    const extra = askB + `<div class="row">${shots}${s.bankOnly && s.stage !== "lobby" && s.stage !== "end" ? `<button class="alt" id="rankbtn">${s.rankAll ? "Fermer le classement" : "Classement"}</button>` : ""}</div>`;
    const pauseCard = s.mode === "anniv" && s.stage === "idle" && !s.pause ? `<div class="card"><h2>Faire une pause</h2><div class="pills">${[10, 20, 30, 45].map((n) => `<button class="alt" data-min="${n}">${n} min</button>`).join("")}</div></div>` : "";
    const quick = boss && idleG ? `<div class="agrid"><button class="k0" id="face2">Face à face</button>${GROUP(s) ? `<button class="k1" id="chal">Défi buzzer</button>` : `<button class="k1" id="tirbtn">Défi surprise</button>`}${GROUP(s) ? `<button class="k2" id="mimego">Mime</button>` : ""}<button class="k4" id="bank">Gages</button>${s.bankOnly ? `<button class="k3" id="rankbtn">${s.rankAll ? "Fermer" : "Classement"}</button>` : ""}<button class="k5" id="openalb">Photos · ${nPh}</button></div>${nvPh ? `<div class="card phcarte"><h2>📸 Photos mystère</h2><p class="sub">${nvPh} en réserve. Combien d'affilée ? La case PHOTO de la roue garde ton dernier choix (${s.phN || 3}).</p><div class="row">${[1, 3, 5].map((n) => `<button class="k5b" data-phn="${n}" ${n > 1 && nvPh < 2 ? "disabled" : ""}>${n}</button>`).join("")}</div></div>` : ""}${askB}${face2 ? adminDuelCard() : ""}${GROUP(s) ? "" : `<p class="sub">${s.left ? `${s.left} surprise${s.left > 1 ? "s" : ""} d'invités restante${s.left > 1 ? "s" : ""}` : "Toutes les idées des invités sont passées : la réserve prend le relais"}</p>`}${pauseCard}` : "";
    const reste = s.target - s.score, plusCard = boss && s.stage !== "lobby" ? `<div class="card pluscard"><h2>${s.stage === "end" ? "Déjà fini ? Rallonge la partie !" : "Trop facile ? Rallonge la partie"}</h2><p class="sub">${s.score} points sur ${s.target}${reste > 0 ? `, encore ${reste}` : ""}. Choisis l'excuse, puis les points.</p>${excuseBox("plus", EXCUSES(s))}<div class="row"><button data-plus="10">+10</button><button data-plus="20">+20</button><button data-plus="50">+50</button></div>${s.stage !== "end" && reste > 10 ? `<button class="alt" data-plus="-10">−10, sans alerte</button>` : ""}</div>` : "";
    const T = (id, h) => `<section class="atab" data-at="${id}" ${atab === id ? "" : "hidden"}>${h}</section>`, lob = s.stage === "lobby";
    if (!boss) { // téléphone de la personne fêtée
      if (s.stage !== "guess") xSel = null;
      if (s.stage === "guess" && !wait && !(s.hold > 0) && !s.pause) { // elle choisit parmi tous les invités ; le bouton reste hors de la liste qui défile
        const l = s.players || [], q = l.find((x) => x.id === xSel);
        patch(app, `<div class="dvn"><div class="dvt"><p>Qui a écrit ça ?</p><h2>« ${esc(c.text)} »</h2></div><div class="dvl ${l.length > 18 ? "bcp" : ""}">${l.map((x) => `<button class="${x.id === xSel ? "on" : ""}" data-dv="${x.id}">${av(x.name, x.id, x.face)}<b>${esc(x.name)}</b></button>`).join("")}</div><button class="dvok" id="dvok" ${q ? "" : "disabled"}>${q ? `C'est ${esc(q.name)} !` : "Touche une photo"}</button></div>`);
        app.querySelectorAll("[data-dv]").forEach((e) => (e.onclick = () => { xSel = e.dataset.dv; render(); }));
        const ok = app.querySelector("#dvok"); ok.onclick = () => { if (!xSel) return; ok.disabled = true; send({ t: "devine", pid: xSel }); };
        return;
      }
      const pic = s.photo ? `<span class="av xl"><img src="/api/photo?r=${code}&v=${s.photo}" alt=""></span>` : av(s.name, 0, 0, "xl");
      patch(app, sobre(`<div class="phone play fetee"><div class="who">${pic.replace(" xl", "")}<b>${esc(s.name)}</b><em>${s.score} / ${s.target}</em></div>${s.stage === "mini" ? "" : scoreCard(s)}${["idle", "lobby", "end"].includes(s.stage) && !s.pause ? `<div class="ct">${pic}<h2>${s.stage === "idle" ? accroche(s) : s.stage === "end" ? (s.score >= s.target ? "Victoire !" : "Partie terminée") : "Prépare-toi…"}</h2>${s.stage === "lobby" ? `<p class="sub">L'animateur va lancer le jeu.</p>` : ""}</div>${s.stage === "lobby" ? "" : b.replace("🎡 ", "").replace("⚡ ", "")}` : b}</div>`));
      enter(app.firstElementChild, `${s.stage}|${s.hold > 0}`);
    }
    else {
      const jeu = sub ? b : lob ? modeCard() + (s.noscreen || s.tvLive ? "" : pairCard()) + lobbyQr + lobbyX + extra : now + (s.teams ? eqBande(s) : GROUP(s) ? `<div class="astrip">${(s.players || []).slice().sort((x, y) => (y.pts || 0) - (x.pts || 0)).slice(0, 12).map((q) => `<div class="${s.turn?.pid === q.id ? "on" : ""}">${av(q.name, q.id, q.face)}<b>${q.pts ?? 0}</b><span>${esc(q.name.split(" ")[0])}</span></div>`).join("")}</div>` : scoreCard(s)) + (s.stage === "idle" && !s.pause ? quick + plusCard : s.stage === "end" ? `<div class="abody">${b}</div>${plusCard}${extra}` : `<div class="abody">${b}</div>${extra}`);
      patch(app, `<div class="phone anim ${sub ? "" : "main"}"><div class="ahd"><b>Animateur</b><span class="${s.tvLive ? "ok" : ""}">${s.tvLive ? "Télé connectée" : s.noscreen ? "Sans télé" : "Télé non connectée"}</span><em>${code}</em>${s.album.length && !photos ? `<button class="alt" id="albhd">📷 ${s.album.length}</button>` : ""}</div>
        ${sub ? `<section class="atab" data-at="sub">${jeu}</section>` : T("jeu", jeu)}
        ${sub ? "" : T("joueurs", xCard + visCard() + loinCard() + nomsCard() + (lob ? lobbyBots + lobbyTeams : `<div class="card"><h2>Faire entrer un joueur</h2><div class="qr mid">${qr(`${location.origin}/?r=${code}`)}</div><div class="code">${code}</div></div>${GROUP(s) ? `<div class="card"><h2>Classement</h2>${boardHtml({ ...s, board: s.teams ? s.board : (s.players || []).slice().sort((x, y) => (y.pts || 0) - (x.pts || 0)).map((q) => ({ name: q.name, pts: q.pts ?? 0, pid: q.id, face: q.face, active: s.turn?.pid === q.id })) })}<p class="sub">Objectif ${s.target} points</p></div>` : ""}`) + `${s.far ? `<button class="hot" id="sharedist">📹 Inviter à distance, avec le son</button>` : ""}<button class="alt" id="share">Inviter à l'avance (WhatsApp, SMS)</button><button class="alt" id="qrprint">Imprimer les QR invités</button>`)
        + T("musique", (s.far ? quiCard() : "") + `<div class="row player"><button class="alt" id="music">${s.music ? "Pause" : "Musique"}</button><button class="alt" id="skip">Suivant</button><button class="alt ${dj ? "on" : ""}" id="opendj">Choisir</button></div><button class="alt" id="sndbtn">Volumes : musique, voix, bruitages</button>${voiceCard()}${soundCard()}`)
        + T("reglages", `${s.stage !== "end" ? `<div class="card"><h2>Où sont les joueurs ?</h2><div class="faron"><button class="alt ${s.far ? "" : "on"}" data-gfar="0">🏠 Tous ensemble</button><button class="alt ${s.far ? "on" : ""}" data-gfar="1">🌍 Certains à distance</button></div><p class="sub">${s.far ? "Dans l'onglet Joueurs : invite à distance, dis qui est où et qui fait le son." : "Rien à régler : le jeu se joue dans la même pièce."}</p></div>` : ""}${s.bankOnly && s.stage !== "end" && (lob || s.stage === "idle") ? contentCard() : ""}${s.content?.draw ? `<button class="alt" id="drawbtn">Réglages du dessin</button>` : ""}${s.stage !== "end" ? `<button class="alt" id="bgbtn">Arrière-plan de la télé</button>` : ""}<label class="file alt2">${s.photo ? "Changer la" : "Ajouter une"} photo sur la roue<input id="pic" type="file" accept="image/*"></label><button class="alt" id="opencat">Liste des gages et quiz</button>${memCard()}${!s.noscreen && (!lob || s.tvLive) ? pairCard() : ""}${s.pin ? `<div class="card"><h2>Écran rétro ou PC</h2><p class="sub">Sur cet écran : « Écran télé », puis « Afficher une partie ici ».</p><p class="codes">Partie <b class="big-code">${code}</b> Écran <b class="big-code">${s.pin}</b></p><button class="alt" id="apk">Envoyer l'adresse du jeu</button></div>` : ""}<button class="alt" id="updbtn">Mettre à jour l'appli</button>${verHtml()}<div class="card"><h2>La partie</h2>${lob ? "" : `<button class="alt" id="replay">Rejouer avec les mêmes</button>`}${s.stage === "idle" ? `<button class="alt" id="end">Terminer la partie</button>` : ""}<button class="alt" id="quit">Quitter (partie enregistrée)</button><button class="alt danger" id="del">Effacer définitivement</button></div>`)}
        </div>`);
      let nav = document.getElementById("anav"); if (!nav) { nav = Object.assign(document.createElement("div"), { id: "anav" }); document.body.append(nav); }
      patch(nav, ATABS.map(([k, t, i]) => `<button class="${atab === k ? "on" : ""}" data-at2="${k}"><i>${i}</i>${t}</button>`).join(""));
      nav.querySelectorAll("[data-at2]").forEach((q) => (q.onclick = () => { atab = q.dataset.at2; photos = catView = dj = choosing = bank = false; render(); scrollTo(0, 0); }));
      enter(app.querySelector(".atab:not([hidden])"), `${s.stage}|${s.hold > 0}|${sub}`);
      on("[data-act]", (el) => { const t = el.dataset.act; if (t === "start") window.__startGame?.(); else send({ t }); });
      on("#face2", () => { face2 = !face2; render(); });
      window.__regles = null;
      if (s.rulesOpen && !lob && s.stage !== "end") { // avec ou sans télé : la fiche s'ouvre depuis l'onglet Jeu et depuis l'écran joueur de l'animateur
        const sh = app.querySelector("#rulesshow");
        window.__regles = () => { if (!S?.rulesOpen) return; showRules(S); const ov = document.querySelector(".rules"), r = ov?.querySelector(".rbox"); if (r) { ov.classList.add("ph"); r.insertAdjacentHTML("beforeend", `<button class="hot" id="rulesclosephone">Commencer la partie</button><button class="alt" id="rulesclosehide">Fermer (je lance plus tard)</button>`); r.querySelector("#rulesclosephone").onclick = () => { send({ t: "rulesclose" }); ov.remove(); }; r.querySelector("#rulesclosehide").onclick = () => ov.remove(); } };
        if (sh) sh.onclick = window.__regles;
        if (sh && s.noscreen && window.__rulesAuto !== s.rulesN) { window.__rulesAuto = s.rulesN; setTimeout(() => app.querySelector("#rulesshow")?.click(), 400); }
      }
    }
    document.getElementById("abar")?.remove();
    if (boss) { // l'action principale reste toujours visible, plus besoin de faire défiler
      const A = bossAct();
      if (A && !sub && ((s.stage === "lobby" && atab === "jeu") || (A[1] === "cancel" ? false : atab !== "jeu"))) { const bar = Object.assign(document.createElement("div"), { id: "abar" }); bar.innerHTML = `<button class="${A[1] === "stop" ? "buzz2" : "big"}" id="abtn">${A[0]}</button>`; document.body.append(bar); if (A[1] === "start" && !(s.total || (s.bankOnly && s.count >= 2))) { bar.querySelector("#abtn").disabled = true; bar.querySelector("#abtn").textContent = s.bankOnly ? "Il faut au moins 2 joueurs" : "En attente des invités"; } bar.querySelector("#abtn").onclick = () => { if (A[1] === "back") scrollTo(0, 0); else if (A[1] === "start") window.__startGame?.(); else send({ t: A[1] }); }; }
    }
    const q = app.querySelector("#search");
    if (q) { q.oninput = () => { filter = q.value; render(); }; if (typing) { q.focus(); q.setSelectionRange(filter.length, filter.length); } }
    app.querySelectorAll("[data-ap]").forEach((a) => { // lien direct vers le titre exact, préparé à l'avance : un vrai lien s'ouvre sans blocage sur iPhone
      const term = a.dataset.ap;
      if (appleUrls[term]) a.href = appleUrls[term];
      else if (appleUrls[term] === undefined) {
        appleUrls[term] = "";
        fetch("/api/apple?q=" + encodeURIComponent(term)).then((r) => r.json()).then((r) => { if (r.url) { appleUrls[term] = r.url; document.querySelectorAll("[data-ap]").forEach((x) => x.dataset.ap === term && (x.href = r.url)); } }).catch(() => {});
      }
      a.onclick = () => { try { navigator.clipboard?.writeText(term); } catch {} }; // le titre est copié, au cas où l'appli Apple Music ouvre sa recherche
    });
    const song = app.querySelector("#song");
    if (song) {
      song.oninput = () => (search = song.value);
      song.onblur = () => { if (pendingR) setTimeout(() => render(), 80); };
      if (typingSong) { song.focus(); song.setSelectionRange(search.length, search.length); }
      const go = async () => {
        if (!search.trim()) return;
        song.blur();
        try { found = (await (await fetch("/api/music?q=" + encodeURIComponent(search))).json()).tracks; } catch { found = []; }
        render();
      };
      on("#find", go);
      app.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { search = IDEAS[+b.dataset.i]; go(); }));
      song.onkeydown = (e) => { if (e.key === "Enter") go(); };
    }
    on("#apk", async () => {
      const text = `Jeu (PC) : ${location.origin}\nAppli Android (rétro, avec Downloader) : ${location.origin}/apk`;
      try {
        if (navigator.share) await navigator.share({ text });
        else { await navigator.clipboard.writeText(text); alert("Adresses copiées"); }
      } catch {}
    });
    on("[data-min]", (el) => confirm(`Pause de ${el.dataset.min} minutes ?`) && send({ t: "pause", min: +el.dataset.min }));
    on("#more", () => send({ t: "more" }));
    on("#resume", () => send({ t: "resume" }));
    const excL = (k) => (k === "plus" ? EXCUSES(S) : k === "malus" ? MALUS(S.name) : G_TOUS(S.name)), excV = (k) => exc[k]?.own.trim() || exc[k]?.t || excL(k)[0], excFini = (k) => { exc[k] = { t: auHasard(excL(k), exc[k]?.t), own: "" }; };
    on("[data-exc]", (e) => { const [k, i] = e.dataset.exc.split("|"); exc[k] = { t: excL(k)[+i], own: "" }; const o = document.querySelector(`[data-own="${k}"]`); if (o) o.value = ""; render(); });
    app.querySelectorAll("[data-own]").forEach((e) => (e.oninput = () => { const k = e.dataset.own; (exc[k] ||= { t: excL(k)[0], own: "" }).own = e.value; const b = document.querySelector(`[data-ap-ex="${k}"]`); if (b) b.textContent = excV(k); }));
    on("[data-plus]", (e) => { const n = +e.dataset.plus; send({ t: "plus", n, why: excV("plus") }); if (n > 0) excFini("plus"); });
    on("[data-jo2]", (e) => { jkv = e.dataset.jo2; render(); });
    on("[data-jgo]", (e) => { const [pick, n] = e.dataset.jgo.split("|"); send({ t: "bonus", pick, n: +n || 0, text: pick === "gift" ? "" : excV(pick) }); if (pick !== "gift") excFini(pick); jkv = ""; });
    on("#xreset", () => send({ t: "xreset" })); on("#xshare", async () => { const url = xLink(); try { if (navigator.share) await navigator.share({ title: "Balance ta Roue", url }); else { await navigator.clipboard.writeText(url); const e = document.querySelector("#xshare"); if (e) e.textContent = "Lien copié"; } } catch {} });
    on("#bots", () => send({ t: "bots", n: 3 })); on("#bots30", () => send({ t: "bots", n: 30 }));
    on("#unbots", () => send({ t: "unbots" }));
    on("#shareg", async () => {
      const u = `${location.origin}/?r=${code}`;
      try { await navigator.share({ title: "Balance ta Roue", text: "Rejoins la partie !", url: u }); } catch { try { await navigator.clipboard.writeText(u); } catch {} }
    });
    bindVer();
    on("#seeg", () => {
      linkOpen = !linkOpen;
      document.getElementById("linkbox").hidden = !linkOpen;
    });
    on("#openg", () => window.open(`${location.origin}/?r=${code}`, "_blank"));
    on("#copyg", async (b) => {
      const u = `${location.origin}/?r=${code}`;
      try { await navigator.clipboard.writeText(u); b.textContent = "✅ Lien copié"; } catch { prompt("Copie ce lien :", u); }
    });
    on("#shuffle", () => send({ t: "shuffle" }));
    window.__openPlay = () => { // l'animateur joue aussi : son écran joueur s'ouvre en plein écran (avec la roue s'il n'y a pas de télé), plus une barre de commandes
      let ov = document.getElementById("playov");
      if (!ov) {
        ov = document.createElement("div"); ov.id = "playov";
        ov.innerHTML = `<div id="pstrip"><button id="pact" class="hot" hidden></button><button id="ptimer" class="alt" hidden>⏱</button><button id="palb" class="alt" hidden></button><button id="pskip" class="alt">⏭</button></div><iframe id="pplay" src="/?r=${code}&embed=1&ov=1" title="Mon écran joueur"></iframe>`;
        document.body.append(ov);
        ov.querySelector("#palb").onclick = () => { window.__side("a"); albBack = true; photos = true; dj = catView = choosing = bank = false; render(); scrollTo(0, 0); };
        ov.querySelector("#pskip").onclick = () => send({ t: "skip" });
        ov.querySelector("#ptimer").onclick = () => { if (S.gt) return send({ t: "gtimer", sec: 0 }); const v = parseInt(prompt("Minuteur du gage : combien de secondes ?", "60"), 10); if (v >= 5) send({ t: "gtimer", sec: v }); };
        ov.querySelector("#pact").onclick = (e) => { const t = e.currentTarget.dataset.t; if (t === "start") window.__startGame?.(); else if (t === "back") window.__side("a"); else if (t) send({ t }); };
      }
      ov.hidden = false;
      window.__strip?.(); duo();
    };
    window.__side = (k) => { // passer d'un écran à l'autre sans rien recharger
      if (k === "p") { try { sessionStorage.removeItem("btr-ovoff"); } catch {} albBack = false; window.__openPlay(); return; }
      try { sessionStorage.setItem("btr-ovoff", "1"); } catch {}
      const ov = document.getElementById("playov"); if (ov) ov.hidden = true; duo();
    };
    if (role === "a") { if (window.__lastStage === "lobby" && s.stage !== "lobby") { try { sessionStorage.removeItem("btr-ovoff"); } catch {} } window.__lastStage = s.stage; } // au départ de la partie, son écran joueur se rouvre tout seul
    let ovOff = false; try { ovOff = sessionStorage.getItem("btr-ovoff") === "1"; } catch {}
    if (role === "a" && store.get("btr-in-" + code) && s.stage !== "lobby" && !ovOff && (!document.getElementById("playov") || document.getElementById("playov").hidden)) window.__openPlay(); // il joue : son écran joueur s'ouvre tout seul
    on("#opencat", async () => {
      catView = true; render(); scrollTo(0, 0);
      if (!catData) { try { catData = await (await fetch(`/api/catalog?r=${code}&key=${key}`)).json(); if (catData.error) { catData = null; catView = false; alert("Réservé à l'animateur."); } } catch { catView = false; } render(); }
    });
    on("#closecat", () => { catView = false; render(); });
    const setS = (k, v) => store.set(k, JSON.stringify(v));
    const quizLine = (r) => r.join(" | "), parseQ = (t) => { const p = t.split("|").map((x) => x.trim()).filter(Boolean); return p.length >= 4 && p.length <= 5 ? p : null; };
    on("[data-ca]", (b) => {
      const it = catItems[+b.dataset.n], act = b.dataset.ca; if (!it) return;
      const isG = it.k === "g", H = isG ? "btr-hidden" : "btr-qhidden", M = isG ? "btr-mine" : "btr-qmine", key = isG ? it.t : it.r[0];
      if (act === "restore") setS(H, saved(H).filter((x) => x !== key));
      else if (act === "del") {
        if (it.base) setS(H, [...saved(H), key]);
        else setS(M, saved(M).filter((x) => (isG ? x !== it.t : x.i[0] !== it.r[0])));
      } else if (act === "edit") {
        const nv = isG ? prompt("Modifier le gage :", it.t) : prompt("Question | Bonne réponse | Mauvaise 1 | Mauvaise 2 | Mauvaise 3", quizLine(it.r));
        if (nv === null) return;
        if (isG) { const t = nv.trim().slice(0, 240); if (t.length < 4) return; if (it.base) setS(H, [...saved(H), key]); else setS(M, saved(M).filter((x) => x !== it.t)); setS(M, [...saved(M).filter((x) => x !== t), t]); }
        else { const p = parseQ(nv); if (!p) { alert("Format : Question | Bonne réponse | Mauvaise 1 | Mauvaise 2 | Mauvaise 3"); return; } if (it.base) setS(H, [...saved(H), key]); else setS(M, saved(M).filter((x) => x.i[0] !== it.r[0])); setS(M, [...saved(M), { c: it.c, i: p }]); }
      }
      syncReserve(); render();
    });
    on("#catadd", () => {
      if (catTab === "g") { const t = (prompt("Nouveau gage :") || "").trim().slice(0, 240); if (t.length < 4) return; setS("btr-mine", [...saved("btr-mine").filter((x) => x !== t), t]); }
      else { const nv = prompt("Question | Bonne réponse | Mauvaise 1 | Mauvaise 2 | Mauvaise 3"); if (nv === null) return; const p = parseQ(nv); if (!p) { alert("Format : Question | Bonne réponse | Mauvaise 1 | Mauvaise 2 | Mauvaise 3"); return; } const c = (prompt("Catégorie (general, sport, cuisine, cine, musique, monde ou un nom à toi)", "general") || "general").trim().toLowerCase(); setS("btr-qmine", [...saved("btr-qmine"), { c, i: p }]); }
      syncReserve(); render();
    });
    on("#catimp", () => { catImp = !catImp; catMsg = ""; render(); });
    on("#catexp", () => {
      const blob = new Blob([JSON.stringify({ app: "balance-ta-roue", hiddenGages: saved("btr-hidden"), myGages: saved("btr-mine"), hiddenQuiz: saved("btr-qhidden"), myQuiz: saved("btr-qmine") }, null, 1)], { type: "application/json" });
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "balance-ta-roue-ma-liste.json" });
      document.body.append(a); a.click(); a.remove();
    });
    const doImport = (text) => {
      const r = parseList(text), g0 = saved("btr-mine"), q0 = saved("btr-qmine");
      const g1 = [...new Set([...g0, ...r.gages])].slice(-280), seen = new Set(q0.map((x) => x.i[0]));
      const q1 = [...q0, ...r.quiz.filter((x) => !seen.has(x.i[0]) && seen.add(x.i[0]))].slice(-280);
      if (r.hiddenG?.length) setS("btr-hidden", [...new Set([...saved("btr-hidden"), ...r.hiddenG])]);
      if (r.hiddenQ?.length) setS("btr-qhidden", [...new Set([...saved("btr-qhidden"), ...r.hiddenQ])]);
      setS("btr-mine", g1); setS("btr-qmine", q1);
      catMsg = `✅ ${g1.length - g0.length} gage(s) et ${q1.length - q0.length} question(s) ajoutés` + (r.skipped ? ` · ${r.skipped} ligne(s) ignorée(s)` : "");
      syncReserve(); render();
    };
    on("#impgo", () => { const t = document.getElementById("impt").value; if (t.trim().length < 4) { catMsg = "Colle d'abord une liste."; render(); return; } doImport(t); });
    { const f = document.getElementById("impf"); if (f) f.onchange = async () => { const file = f.files[0]; if (file) doImport(await file.text()); }; }
    on("#imppack", () => doImport(AI_PACK));
    on("#impai", async () => {
      try { await navigator.clipboard.writeText(AI_PROMPT); catMsg = "📋 Consigne copiée : colle-la dans ChatGPT, Claude ou autre, puis colle ici sa réponse."; } catch { prompt("Copie cette consigne :", AI_PROMPT); }
      render();
    });
    on("#pairgo", async () => {
      const c = app.querySelector("#paircode").value.replace(/\D/g, "");
      const say = (t) => { pairMsg = t; const m = app.querySelector("#pairmsg"); if (m) m.textContent = t; };
      if (c.length !== 4) return say("❌ Tape les 4 chiffres affichés sur l'écran");
      say("⏳ Connexion…");
      const err = await pairSend(c, { url: `/?r=${code}&a=${key}` });
      say(err ? "❌ " + err : "✅ Écran connecté ! La télé va s'allumer.");
    });
    on("[data-ct]", (b) => { catTab = b.dataset.ct; render(); });
    { const cq = document.getElementById("catq"); if (cq) { cq.oninput = () => { catQ = cq.value; const pos = cq.selectionStart; render(); const n = document.getElementById("catq"); n.focus(); n.setSelectionRange(pos, pos); }; } }
    on("#askb", () => { askN = [(S.askP || 0) + 1, S.album.length]; send({ t: "askpic" }); setTimeout(() => { askN = null; render(); }, 60000); });
    on("#tirbtn", (e) => { if (S.xl) return send({ t: "tirage" }); if (e.dataset.w) { atab = "joueurs"; return render(); } e.dataset.w = "1"; e.innerHTML = `Connecte d'abord l'écran ${de(esc(S.name))}`; });
    on("#retirer", () => send({ t: "tirer" }));
    on("[data-phn]", (e) => send({ t: "photos3", n: +e.dataset.phn }));
    on("[data-pf]", (e) => send({ t: "show", id: S.show === e.dataset.pf ? null : e.dataset.pf }));
    on("#openalb", () => { photos = true; dj = false; render(); scrollTo(0, 0); });
    on("#closealb", () => { photos = false; if (albBack) { albBack = false; window.__openPlay(); } render(); });
    on("#albhd", () => { photos = true; dj = catView = choosing = bank = false; render(); scrollTo(0, 0); });
    picBig();
    on("#addpics", () => pick.click());
    on("[data-p]", (el) => { picId = el.dataset.p; picBig(); });
    on("[data-pdel]", (el) => confirm("Supprimer cette photo ?") && send({ t: "pdel", id: el.dataset.pdel }));
    on("#slide", () => send({ t: "slide" }));
    on("#hide", () => send({ t: "show", id: null }));
    on(".apple", () => send({ t: "mute" }));
    on("#opendj", () => { dj = !dj; render(); });
    on("#closedj", () => { dj = false; render(); });
    on("[data-q]", (el) => send({ t: "query", q: el.dataset.q }));
    on("[data-s]", (el) => send({ t: "style", style: el.dataset.s }));
    on("[data-vol]", (el) => send({ t: "vol", d: +el.dataset.vol }));
    on("[data-f]", (el) => send({ t: "play", track: found[+el.dataset.f] }));
    for (const [id, t] of [["djoff", "djoff"], ["extra", "extra"], ["voice", "voice"], ["skip", "skip"], ["spin", "spin"], ["stop", "stop"], ["go", "go"], ["close", "closeVote"], ["next", "next"], ["cancel", "cancel"], ["music", "music"], ["soundtest", "soundtest"], ["music2", "music"]]) on("#" + id, () => send({ t }));
    on("#volm", () => send({ t: "vol", d: -1 }));
    on("#volp", () => send({ t: "vol", d: 1 }));
    on("#memreset", () => { if (confirm("Remettre à zéro la mémoire ? Les questions, gages, mimes et défis déjà posés pourront revenir.")) send({ t: "memreset" }); });
    const spkUrl = `${location.origin}/?spk=${code}&a=${key}`;
    on("[data-gfar]", (el) => { const on = el.dataset.gfar === "1"; if (on !== !!S.far) send({ t: "far", on }); });
    on("#visbtn", () => window.Visio?.demarre());
    on("[data-vtv]", (el) => send({ t: "vtv", m: +el.dataset.vtv }));
    on("#vmoi", () => { send({ t: "vmoi", on: !s.vmoi }); if (!s.vmoi && !window.Visio?.on) window.Visio?.demarre(); });
    on("#vtvs", () => send({ t: "vtvs", on: !s.vtvs }));
    on("[data-vok]", (el) => { const on = el.dataset.on !== "1"; send({ t: "vidok", id: el.dataset.vok, on }); if (on && !window.Visio?.on) window.Visio?.demarre(); });
    on("[data-loin]", (el) => send({ t: "loin", id: el.dataset.loin, on: el.dataset.on !== "1" }));
    on("[data-sd]", (el) => { const on = el.dataset.on !== "1", id = el.dataset.sd; send(id === "*" && !S.noscreen ? { t: "psnd", on } : { t: "sondev", id, on }); });
    on("#psndon", () => send({ t: "psnd", on: true })); on("#psndoff", () => send({ t: "psnd", on: false }));
    on("#spkoff", () => send({ t: "spkoff" }));
    on("#spkcopy", (b) => { try { navigator.clipboard.writeText(spkUrl); b.textContent = "✅ Lien copié"; } catch { prompt("Copie ce lien :", spkUrl); } });
    on("#spkshare", () => { if (navigator.share) navigator.share({ title: "Haut-parleur Balance ta Roue", url: spkUrl }).catch(() => {}); else prompt("Copie ce lien :", spkUrl); });
    const sayV = (vn) => { // essai immédiat, dans le même appui (obligatoire sur iPhone)
      if (vn != null) { S.vn = vn; send({ t: "voicepick", name: vn }); if (!S.voice) send({ t: "voice" }); }
      const w = sonIci(S) && !S.spkLive ? sndWin() : null;
      if (w) { window.__kick(true); w.__sayTest(S.vn || "", true); } else setTimeout(() => send({ t: "voicetest" }), 250);
      render();
    };
    const vp = () => String(S.vn || "").split("##");
    on("[data-vn]", (el) => sayV(`${el.dataset.vn}##${vp()[1] || "normal"}##${vp()[2] || ""}`));
    on("[data-vs]", (el) => sayV(`${vp()[0]}##${el.dataset.vs}##${vp()[2] || ""}`));
    on("[data-va]", (el) => { S.vn = `${vp()[0]}##${vp()[1] || "normal"}##${el.dataset.va}`; send({ t: "voicepick", name: S.vn }); render(); });
    on("#vtest", () => sayV(null));
    const nomUrl = (k) => `/api/nom?r=${code}&key=${key}&n=${encodeURIComponent(k)}`;
    on("[data-nmic]", (el) => micNom(el.dataset.nmic, nomUrl(nomCle(el.dataset.nmic))));
    on("[data-nec]", (el) => { try { const a = new Audio(nomUrl(el.dataset.nec) + "&v=" + S.nomv[el.dataset.nec]); a.play().catch(() => {}); } catch {} });
    on("[data-nsup]", (el) => confirm("Effacer cet enregistrement ?") && fetch(nomUrl(el.dataset.nsup), { method: "DELETE" }));
    on("#nomcop", (b) => { const t = [...app.querySelectorAll("[data-nmic]")].map((x) => x.dataset.nmic).join(", "); try { navigator.clipboard.writeText(t); b.textContent = "✅ Liste copiée"; } catch { prompt("Copie cette liste :", t); } });
    const pic = app.querySelector("#pic");
    if (pic) pic.onchange = () => pic.files[0] && sendPhoto(code, key, pic.files[0]);
    on("#quit", () => (location.href = "/"));
    on("#replay", () => confirm("Remettre les scores à zéro et rejouer avec les mêmes invités et surprises ?") && send({ t: "replay" }));
    on("#del", () => confirm("Effacer la partie, les noms et les souvenirs ? Impossible de revenir en arrière.") && send({ t: "delete" }));
    on("#qrprint", () => (location.href = `/?print=${code}&n=${encodeURIComponent(titleOf(S))}`));
    on("#sharedist", async () => { const url = `${location.origin}/?r=${code}&son=1`, text = "Rejoins ma partie de Balance ta Roue en direct, avec le son. Ouvre le lien, mets ton prénom et touche l'écran :"; try { if (navigator.share) await navigator.share({ title: "Balance ta Roue", text, url }); else prompt("Copie ce lien :", url); } catch {} });
    on("#share", async () => {
      const url = `${location.origin}/?r=${code}`, text = `${titleOf(S)} : écris ton souvenir et ton gage en secret ! Le jour J, rouvre ce lien et remets exactement le même prénom et nom pour retrouver ta fiche.`;
      try {
        if (navigator.share) await navigator.share({ text, url });
        else { await navigator.clipboard.writeText(`${text} ${url}`); alert("Lien copié"); }
      } catch {}
    });
    on("[data-j]", (el) => send({ t: "judge", ok: el.dataset.j === "1" }));
    on("#joker", () => confirm("Passer ce gage avec le seul joker ?") && send({ t: "joker" }));
    on("#end", () => confirm("Terminer la partie ?") && send({ t: "end" }));
    const startGame = () => { // solo / équipes : un gros pop-up pour choisir le programme, à chaque partie
      if (!S.bankOnly || S.minis) return send({ t: "start" });
      document.getElementById("cpop")?.remove();
      const cc = S.content || {}, sel = new Set(["gage", "quiz", "mime", "vf", "chaise", "pred", "dicton", "bac", "grimace"].filter((k) => cc[k] !== false).concat(cc.draw === true ? ["draw"] : [])), d = Object.assign(document.createElement("div"), { id: "cpop" }); // le pop-up reprend ce qui est déjà coché dans « Au programme »
      const draw = () => {
        d.innerHTML = `<div class="cbox"><h1>🎲 On joue à quoi ?</h1><p class="sub">Choisis ce qui sera dans la roue (au moins un)</p><div class="cpills">${[["gage", "🎯 Gages"], ["quiz", "❓ Quiz"], ["mime", "🎭 Mimes"], ["draw", "✏️ Dessin"], ["vf", "⚡ Vrai/Faux"], ["chaise", "🪑 Chaise musicale"], ["pred", "🔮 Pari"], ["dicton", "📜 Dicton"], ["bac", "🔤 Petit bac"], ["grimace", "🤪 Grimace"]].map(([k, v]) => `<button class="alt ${sel.has(k) ? "on" : ""}" data-k="${k}">${sel.has(k) ? "✅ " : ""}${v}</button>`).join("")}</div>${sel.has("draw") ? `<h3 class="sub">✏️ Difficulté des dessins</h3><div class="pillrow">${DHARDS.map(([v, t]) => `<button class="alt ${v === dHard() ? "on" : ""}" data-hd="${v}">${t}</button>`).join("")}</div>` : ""}<button class="hot" id="cok" ${sel.size ? "" : "disabled"}>▶ Valider et commencer</button><button class="alt" id="ccancel">Annuler</button></div>`;
        d.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { sel.has(b.dataset.k) ? sel.delete(b.dataset.k) : sel.add(b.dataset.k); draw(); }));
        d.querySelectorAll("[data-hd]").forEach((b) => (b.onclick = () => { setHard(+b.dataset.hd); draw(); }));
        d.querySelector("#ccancel").onclick = () => d.remove();
        d.querySelector("#cok").onclick = () => { if (sel.has("draw")) setHard(dHard()); send({ t: "contentset", gage: sel.has("gage"), quiz: sel.has("quiz"), mime: sel.has("mime"), draw: sel.has("draw"), vf: sel.has("vf"), chaise: sel.has("chaise"), pred: sel.has("pred"), dicton: sel.has("dicton"), bac: sel.has("bac"), grimace: sel.has("grimace"), fight: sel.has("fight"), calc: sel.has("calc") }); send({ t: "start" }); d.remove(); };
      };
      draw(); document.body.append(d);
    };
    window.__startGame = startGame;
    on("[data-ns]", (el) => send({ t: "noscreen", on: el.dataset.ns === "1" }));
    on("#phonesound", (b) => { // réveille le son dans la roue en direct (cadre) ; si le téléphone refuse, un bouton apparaît dans la roue au départ
      const ok = window.__kick(true); if (ok) sndWin().__ding?.();
      if (!S.music) send({ t: "music" });
      b.textContent = ok ? "✅ Son activé" : "⏳ Encore une seconde, puis touche à nouveau";
    });
    on("#start", startGame);
    on("[data-gt]", (el) => send({ t: "gtimer", sec: +el.dataset.gt }));
    on("#gtstop", () => send({ t: "gtimer", sec: 0 }));
    const gtc = app.querySelector("#gtc");
    if (gtc) gtc.onblur = () => { if (pendingR) setTimeout(() => render(), 80); };
    on("#gtgo", () => { const v = +(app.querySelector("#gtc")?.value || 0); if (v >= 5) send({ t: "gtimer", sec: v }); });
    on("#chal", () => { choosing = true; filter = ""; render(); });
    on("#bank", () => { bank = true; render(); });
    on("#closebank", () => { bank = false; render(); });
    on("[data-c]", (el) => { cat = el.dataset.c; render(); });
    on("[data-t]", (el) => { tab = el.dataset.t; render(); });
    on("[data-b]", (el) => send({ t: "bonus", pick: el.dataset.b }));
    on("[data-g]", (el) => confirm((S.left ? `Il reste ${S.left} surprise(s) d'invités : elles sont prioritaires. Lancer quand même ce gage de la réserve ?` : "Lancer ce gage ?") + "\n\n" + el.dataset.g) && ((bank = false), send({ t: "gage", text: el.dataset.g, q: tuneFor(el.dataset.g) })));
    on("[data-x]", (el) => {
      const g = el.dataset.x;
      if (!confirm("Retirer ce gage ?")) return;
      if (tab === "Les miens") store.set("btr-mine", JSON.stringify(saved("btr-mine").filter((v) => v !== g)));
      else store.set("btr-hidden", JSON.stringify([...saved("btr-hidden"), g]));
      syncReserve(); render();
    });
    on("#restore", () => { store.set("btr-hidden", "[]"); syncReserve(); render(); });
    const mt = app.querySelector("#minetune");
    if (mt) mt.oninput = () => (mineTune = mt.value);
    const nm = app.querySelector("#mine");
    if (nm) nm.oninput = () => (mine = nm.value);
    on("#addmine", () => { if (mine.trim().length < 4) return; store.set("btr-mine", JSON.stringify([...saved("btr-mine"), mine.trim()])); if (mineTune.trim()) store.set("btr-mus", JSON.stringify({ ...JSON.parse(store.get("btr-mus") || "{}"), [mine.trim()]: mineTune.trim() }));
      mine = ""; mineTune = ""; tab = "Les miens"; syncReserve(); render(); });
    on("#back", () => { choosing = false; render(); });
    on("[data-ct]", (el) => send({ t: "content", k: el.dataset.ct }));
    on("#mimego", () => send({ t: "mime" }));
    document.querySelector("#agk")?.addEventListener("change", (e) => (AG.k = e.target.value));
    document.querySelector("#aga")?.addEventListener("change", (e) => (AG.a = e.target.value));
    document.querySelector("#agb")?.addEventListener("change", (e) => (AG.b = e.target.value));
    on("#aggo", (el) => { send({ t: "adefi", k: AG.k, a: AG.a, b: AG.b }); el.textContent = "⏳ Lancement…"; setTimeout(() => { const e = document.querySelector("#aggo"); if (e && S?.stage === "idle") e.textContent = "⚠️ Pas démarré : appuie sur « Mettre à jour l'appli » (en bas) puis réessaie"; }, 2000); });
    on("#rankbtn", () => send({ t: "ranking" }));
    on("#updbtn", async (el) => { el.textContent = "Recherche…"; send({ t: "tvreload" }); try { const v = await latestVersion(); if (v && v !== APP_VERSION) { el.textContent = "Mise à jour…"; await reloadFresh(); } else el.textContent = `✅ Tu as la dernière version (v${APP_VERSION})`; } catch { el.textContent = "Impossible de vérifier (connexion ?)"; } setTimeout(() => { if (el.isConnected && !el.textContent.startsWith("Mise")) el.textContent = "🔄 Mettre à jour l'appli"; }, 4000); });
    on("#bgbtn", () => bgPop(code, key));
    on("#sndbtn", sndPop);
    on("#drawbtn", drawPop);
    on("#rulesgo", () => send({ t: "rules" }));
    on("[data-d]", (el) => { choosing = false; filter = ""; send({ t: "duel", pid: el.dataset.d, cat }); });
    bindDuel();
  };
  let gele = null; // écran de la personne fêtée : le score ne bouge qu'une fois le verdict tombé sur la télé
  connect(code, () => ({ t: "hello", role, key, token }), (m) => {
    if (role === "x" && m.score != null) {
      if (m.stage === "reveal" && S?.stage && S.stage !== "reveal") { const g = (gele = { v: S.score, t: Date.now() + (m.cur?.result?.bonus ? 7200 : 4000) }); setTimeout(() => { if (gele === g) { gele = null; if (S && g.m != null) { S.score = g.m; render(); } } }, g.t - Date.now()); }
      if (m.stage !== "reveal") gele = null; else if (gele) { gele.m = m.score; m.score = gele.v; }
    }
    if (m.t === "react") return void floatE(m.e);
    if (m.t !== "state") return;
    if (role === "a") visio(m, () => "*", () => true, () => `/api/ice?r=${code}&key=${key}`, () => render());
    if (m.stage !== "bonus") jkv = "";
    if (S?.stage === "spinning" && ["vote", "guess", "bonus", "tirage"].includes(m.stage)) { stoppedAt = Date.now(); setTimeout(render, 6600); }
    if (S && S.stage !== m.stage) { filter = ""; choosing = false; bank = false; }
    S = m; render();
    if (role === "a" && !synced) { synced = true; syncReserve(); }
  });
}

const qr = (text) => { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };

/* ---------- Musique et transitions (télé) ---------- */
const music = {
  els: [new Audio(), new Audio()], cur: 0, get el() { return this.els[this.cur]; }, tracks: [], i: 0, vol: 0.5, live: false, timer: null, step: 0,
  base: [], special: false, silent: false,
  single: /[?&]son=iphone/.test(location.search) || /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), // iPhone/iPad : seul l'élément audio débloqué par un appui peut rejouer → un seul lecteur, pas de fondu enchaîné
  /* iPhone : la musique passe par le moteur audio du téléphone. Morceaux enchaînés en fondu, volume réglable, elle baisse quand la voix parle.
     wa : null = pas encore essayé, true = en service, false = impossible (retour au lecteur simple) */
  wa: null, bufs: new Map(), bad: 0, deck: null, out: null, tok: 0,
  async buf(url) {
    if (this.bufs.has(url)) return this.bufs.get(url);
    const pr = (async () => { const r = await fetch(url, { mode: "cors" }); if (!r.ok) throw new Error("http"); const b = await r.arrayBuffer(); return new Promise((ok, ko) => audio.decodeAudioData(b, ok, ko)); })();
    this.bufs.set(url, pr); pr.catch(() => this.bufs.delete(url));
    while (this.bufs.size > 3) this.bufs.delete(this.bufs.keys().next().value);
    return pr;
  },
  stopDeck(fade = 0.05) { const d = this.deck; this.deck = null; if (!d) return; clearTimeout(d.end); const t = audio.currentTime; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.linearRampToValueAtTime(0, t + fade); try { d.src.stop(t + fade + 0.05); } catch {} },
  async playWA(t) {
    const tok = ++this.tok; let b;
    try { b = await this.buf(t.url); } catch { if (tok !== this.tok) return; if (this.bad % 3 === 1) await this.refresh(); if (tok !== this.tok) return; if (++this.bad >= 3 && !this.wa) { this.wa = false; this.i--; return this.next(); } if (this.bad > 12) return; return void setTimeout(() => { if (tok === this.tok) this.next(); }, 300); }
    if (tok !== this.tok || !this.live || this.silent) return;
    this.wa = true; this.bad = 0;
    if (!this.out) { this.out = audio.createGain(); this.out.gain.value = this.vol; this.out.connect(audio.destination); }
    const src = audio.createBufferSource(), g = audio.createGain(), now = audio.currentTime, had = !!this.deck; src.buffer = b;
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(this.special ? this.niveau(b) : 1, now + (had ? 1.2 : 0.4)); src.connect(g).connect(this.out);
    this.stopDeck(1.2); src.start(now); const d = (this.deck = { src, g, at: now, len: b.duration });
    this.now = t; this.onnow?.();
    const watch = () => { if (this.deck !== d) return; const left = d.len - (audio.currentTime - d.at); if (left < 1.5) this.next(); else d.end = setTimeout(watch, Math.min(4000, Math.max(200, (left - 1.4) * 1000))); }; watch(); // horloge du son : si le téléphone met le son en pause, on ne saute pas de morceau
    const nx = this.tracks[this.i % this.tracks.length]; if (nx) this.buf(nx.url).catch(() => {});
    this.title(t);
  },
  // effets rapides et titres demandés : beaucoup sont enregistrés bien moins fort que la musique d'ambiance, on les remonte au même niveau
  niveau(b) {
    const d = b.getChannelData(0), L = Math.floor(b.sampleRate * 0.4), r = [];
    for (let i = 0; i + L <= d.length; i += L) { let s = 0, n = 0; for (let j = i; j < i + L; j += 6) { s += d[j] * d[j]; n++; } r.push(Math.sqrt(s / n)); }
    r.sort((x, y) => y - x); const k = r.slice(0, Math.max(1, Math.ceil(r.length * 0.6))), m = k.reduce((x, y) => x + y, 0) / k.length || 0.2;
    return Math.max(0.9, Math.min(2.5, 0.27 / m));
  },
  async egalise(el, url) { // lecteur simple : on mesure l'extrait pendant qu'il démarre, puis on ajuste
    el._n = 1.4; if (!audio) return;
    try { const n = this.niveau(await this.buf(url)); if (el.src === url) { el._n = n; if (el === this.el && !this.fading) this.level(this.vol); } } catch {}
  },
  title(t) { const n = document.querySelector(".track"); if (n) n.textContent = `♪ ${t.title} · ${t.artist}`; },
  get pos() { return this.useWA ? (this.deck ? audio.currentTime - this.deck.at : -1) : this.el.paused ? -1 : this.el.currentTime; }, // où en est le morceau (-1 : rien ne joue)
  get useWA() { return this.single && this.wa !== false && !!audio; },
  pause() { this.tok++; if (this.useWA) this.stopDeck(); this.els.forEach((e) => e.pause()); },
  async fetch(query) {
    try { return (await (await fetch("/api/music?" + query)).json()).tracks; } catch { return []; }
  },
  async refresh() { // les liens des extraits expirent : on redemande une liste fraîche, sinon on tourne sur les derniers morceaux gardés en mémoire
    if (!this.style || this.fresh || Date.now() - (this.at || 0) < 45000) return;
    this.fresh = true; const st = this.style, l = await this.fetch("style=" + encodeURIComponent(st)); this.fresh = false; this.at = Date.now();
    if (!l.length || st !== this.style) return;
    this.base = l; if (!this.special) { this.tracks = l; this.i = 0; } this.bad = 0;
  },
  async load(style) {
    this.style = style; this.at = Date.now();
    this.base = await this.fetch("style=" + encodeURIComponent(style));
    if (!this.special) this.tracks = this.base;
    if (this.live && this.timer && this.tracks.length) this.next(); // la boucle maison tournait en attendant : on passe à la vraie musique
    this.els.forEach((el) => {
      el.onended = () => { if (el === this.el) this.next(); };
      el.ontimeupdate = () => { if (!this.single && el === this.el && el.duration && el.duration - el.currentTime < 2.2 && !this.fading) this.next(); }; // fondu enchaîné avant la fin
      el.onerror = () => { if (el !== this.el || !this.tracks.length) return; this.tracks.splice((this.i - 1) % this.tracks.length, 1); if (this.tracks.length < 4) this.refresh(); this.next(); };
    });
  },
  // morceau demandé par l'animateur ou lié à un gage
  async dj(d) {
    this.special = !!d;
    this.silent = !!d && d.q === "";
    let list = this.base;
    if (d && !this.silent) list = d.url ? [d] : (await this.fetch("q=" + encodeURIComponent(d.q))).slice(0, 1);
    this.tracks = list.length ? list : this.base;
    if (!d) this.i++;
    this.i = d ? 0 : this.i;
    if (this.silent) this.pause(); else this.next();
  },
  // chaise musicale : un morceau bien différent de la playlist habituelle, pour qu'on ne confonde pas avec la musique d'ambiance
  async chaiseOn() {
    if (this.chaise || this.silent) return;
    this.chaise = true;
    const l = await this.fetch("style=chaise");
    if (!this.chaise || !l.length) return;
    this.saved = { tracks: this.tracks, i: this.i, special: this.special };
    this.special = true; this.tracks = l; this.i = 0; this.next();
  },
  chaiseOff() {
    if (!this.chaise) return;
    this.chaise = false;
    if (this.saved) { this.special = this.saved.special; this.tracks = this.saved.tracks; this.i = this.saved.i + 1; this.saved = null; this.next(); }
  },
  start() { this.live = true; this.next(); },
  next() {
    if (!this.live || this.silent) return;
    if (Date.now() - (this.at || 0) > 600000) this.refresh();
    if (!this.tracks.length) return this.synth();
    clearInterval(this.timer); this.timer = null;
    const t = this.tracks[this.i++ % this.tracks.length];
    if (this.useWA) return void this.playWA(t);
    this.now = t; if (this.onnow) this.els.forEach((x) => { x.onplaying = () => this.onnow(); });
    if (this.single) { const e = this.els[0]; this.cur = 0; this.els[1].pause(); e.src = t.url; e.volume = this.vol; e.play().catch(() => {}); const n = document.querySelector(".track"); if (n) n.textContent = `♪ ${t.title} · ${t.artist}`; return; }
    const old = this.el; this.cur = 1 - this.cur; const nw = this.el;
    const id = (this.fadeId = (this.fadeId || 0) + 1), f0 = old._f ?? 1; // un nouveau fondu annule le précédent (sinon deux fondus se battent sur le volume et le son saccade)
    nw.src = t.url; nw._f = 0; nw._n = 1; nw.volume = 0; if (this.special && !this.chaise) this.egalise(nw, nw.src); nw.play().catch(() => {});
    this.fading = true;
    const st = performance.now();
    const tick = () => {
      if (id !== this.fadeId) return;
      const k = Math.min(1, (performance.now() - st) / 2000);
      nw._f = k; nw.volume = Math.min(1, this.vol * k * (nw._n ?? 1));
      old._f = f0 * (1 - k); old.volume = Math.min(1, this.vol * old._f * (old._n ?? 1));
      if (k < 1) setTimeout(tick, 50); else { old.pause(); this.fading = false; }
    };
    tick();
    const n = document.querySelector(".track"); if (n) n.textContent = `♪ ${t.title} · ${t.artist}`;
  },
  // petite boucle festive maison si Deezer ne répond pas
  synth() {
    if (this.timer) return;
    const bass = [110, 110, 146.8, 164.8], lead = [440, 554, 659, 554, 587, 740, 659, 554];
    this.timer = setInterval(() => {
      if (!this.vol) return;
      const s = this.step++, v = this.vol * 0.25;
      if (s % 2 === 0) beep(60, 0.15, "sine", v * 2);
      else beep(6000, 0.03, "square", v / 5);
      beep(bass[Math.floor(s / 8) % 4] * (s % 2 ? 2 : 1), 0.18, "sawtooth", v / 3);
      if (s % 4 !== 3) beep(lead[s % 8], 0.12, "triangle", v / 2);
    }, 240);
  },
  level(v) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(v, audio.currentTime, 0.12); this.els.forEach((e) => { e.volume = Math.min(1, v * (e._f ?? 1) * (e._n ?? 1)); }); },
};

function flash(text, emoji) {
  document.querySelector(".flash")?.remove();
  const d = document.createElement("div");
  d.className = "flash";
  d.innerHTML = `<div class="band"><b>${esc(text)}</b></div>` + Array.from({ length: 12 }, (_, i) => `<span style="left:${(i * 83) % 100}%;animation-delay:${(i % 8) * 0.09}s">${emoji[i % emoji.length]}</span>`).join("");
  document.body.append(d);
  setTimeout(() => d.remove(), 2200);
}

const REACTS = ["👏", "😂", "😱", "❤️", "🔥"];
const floatTv = (e) => { // grand écran : gros emoji déplacé image par image, comme la roue (certains rétroprojecteurs ignorent les animations du navigateur)
  if (!REACTS[e]) return;
  const el = Object.assign(document.createElement("div"), { textContent: REACTS[e] }), W = innerWidth, H = innerHeight, k = H * 0.14, x = W * (0.06 + Math.random() * 0.8), dx = (Math.random() - 0.5) * W * 0.08, t0 = performance.now();
  el.className = "emotv"; el.style.cssText = `position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;line-height:1;font-size:${k}px`; document.body.append(el);
  (function pas(t) {
    const q = Math.max(0, (t - t0) / 3200); if (q >= 1) return el.remove();
    el.style.transform = `translate(${x + dx * Math.sin(q * 6)}px,${H - k * 1.1 - q * H * 0.8}px) scale(${q < 0.08 ? 0.5 + q * 6.25 : 1})`; el.style.opacity = q > 0.8 ? (1 - q) * 5 : 1; requestAnimationFrame(pas);
  })(t0);
};
const floatE = (e, de) => { // l'emoji s'envole à l'écran, depuis le bouton touché (de) ou depuis le bas
  if (!REACTS[e]) return;
  const el = Object.assign(document.createElement("div"), { className: "floaty", textContent: REACTS[e] }), r = de?.getBoundingClientRect(), H = innerHeight;
  el.style.left = r ? `${r.left + r.width / 2 - 28}px` : `${5 + Math.random() * 78}vw`; document.body.append(el);
  if (el.animate) { // animation lancée par le jeu : les réglages « Réduire les animations » du téléphone ne la font plus disparaître
    const y = r ? r.top - 10 : H * 0.86, dx = (Math.random() - 0.5) * 90; Object.assign(el.style, { animation: "none", bottom: "auto", top: "0", fontSize: "56px", lineHeight: "1" });
    el.animate([{ opacity: 1, transform: `translate(0,${y}px) scale(.6)` }, { opacity: 1, transform: `translate(${dx * 0.2}px,${y - 60}px) scale(1.35)`, offset: 0.12 }, { opacity: 1, transform: `translate(${dx}px,${y * 0.35}px) scale(1.2)`, offset: 0.75 }, { opacity: 0, transform: `translate(${dx * 1.2}px,${Math.max(20, y * 0.08)}px) scale(1.1)` }], { duration: 2600, easing: "ease-out", fill: "forwards" });
  }
  setTimeout(() => el.remove(), 2700);
};
/* styles du présentateur : nom affiché, vitesse, hauteur */
const VNAT = { emma: "Emma", louise: "Louise", antoine: "Antoine", victor: "Victor" }; // voix naturelles, enregistrées d'avance (public/voix/nat)
const VJEU = { robot: ["Robot", 60, 100, 1] }; // voix fabriquée dans le téléphone : lit tout, même les textes des invités
// index des phrases et prénoms enregistrés, partagé par l'animateur, les joueurs et l'écran qui parle
let vIdx = null, vIdxP = null;
const voixIndex = () => vIdxP ||= (async () => {
  if (!window.VoixPlan) await new Promise((ok, ko) => document.head.append(Object.assign(document.createElement("script"), { src: "/voix/plan.js?v=" + APP_VERSION, onload: ok, onerror: ko })));
  const r = await fetch("/voix/nat/index.json?v=" + APP_VERSION); if (!r.ok) throw new Error("index"); const d = await r.json();
  vIdx = { p: new Set(d.p), n: new Set(d.n) }; return vIdx;
})().catch((e) => { vIdxP = null; throw e; });
const prenom = (n) => String(n || "").trim().split(/\s+/)[0] || "";
const nomCle = (n) => window.VoixPlan ? VoixPlan.cle(prenom(n)) : "";
const nomConnu = (n) => !vIdx || !nomCle(n) || vIdx.n.has(nomCle(n)); // tant que l'index n'est pas chargé, on ne demande rien
/* micro : on dit un prénom ou un surnom, on l'écoute, on le garde (WAV 16 kHz, lisible par tous les téléphones) */
async function micNom(nom, url, fini) {
  if (document.getElementById("micnom")) return;
  const d = Object.assign(document.createElement("div"), { id: "micnom" }), W = (h) => (d.innerHTML = `<div class="card">${h}</div>`), sn = typeof sndWin === "function" ? sndWin() : null;
  document.body.append(d); let st = null, cx = null, wav = null, pcm = null, mort = false;
  const fin = () => { mort = true; try { st?.getTracks().forEach((t) => t.stop()); } catch {} try { cx?.close(); } catch {} try { if (navigator.audioSession) navigator.audioSession.type = window.Visio?.on ? "play-and-record" : "auto"; } catch {} try { sn?.__micro?.(false); } catch {} d.remove(); };
  const rate = (t) => { W(`<h2>${esc(nom)}</h2><p>${t}</p><button class="big" data-mn="go">🎤 Réessayer</button><button class="alt" data-mn="x">Annuler</button>`); };
  const prend = async () => {
    W(`<h2>Autorise le micro</h2><p class="sub">Ton téléphone te demande la permission.</p><button class="alt" data-mn="x">Annuler</button>`);
    try {
      try { sn?.__micro?.(true); } catch {} try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch {}
      cx ||= new (window.AudioContext || window.webkitAudioContext)(); cx.resume?.();
      st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) { return rate(e?.name === "NotAllowedError" ? "Le micro est refusé. Autorise-le dans les réglages du navigateur, puis réessaie." : "Le micro ne répond pas sur cet appareil."); }
    if (mort) return st.getTracks().forEach((t) => t.stop());
    const src = cx.createMediaStreamSource(st), n = cx.createScriptProcessor(4096, 1, 1), z = cx.createGain(), tas = []; z.gain.value = 0; let on = false;
    n.onaudioprocess = (e) => { if (on) tas.push(new Float32Array(e.inputBuffer.getChannelData(0))); }; src.connect(n); n.connect(z); z.connect(cx.destination);
    for (const c of ["3", "2", "1"]) { W(`<h2>Dis : « ${esc(nom)} »</h2><div class="mnum">${c}</div>`); await new Promise((r) => setTimeout(r, 600)); if (mort) return; if (c === "1") on = true; }
    W(`<h2>Parle maintenant !</h2><div class="mnum on">🎤</div><p>« ${esc(nom)} »</p>`); await new Promise((r) => setTimeout(r, 2400)); on = false; if (mort) return;
    try { src.disconnect(); n.disconnect(); st.getTracks().forEach((t) => t.stop()); } catch {}
    const len = tas.reduce((a, b) => a + b.length, 0), x = new Float32Array(len); { let o = 0; for (const b of tas) { x.set(b, o); o += b.length; } }
    const q = cx.sampleRate / 16000, y = new Float32Array(Math.floor(len / q)); for (let i = 0; i < y.length; i++) { const a = Math.floor(i * q), b = Math.max(a + 1, Math.floor((i + 1) * q)); let t = 0; for (let k = a; k < b; k++) t += x[k] || 0; y[i] = t / (b - a); }
    const F = 320, en = []; for (let i = 0; i + F <= y.length; i += F) { let t = 0; for (let k = i; k < i + F; k++) t += y[k] * y[k]; en.push(Math.sqrt(t / F)); }
    const mx = Math.max(0, ...en), seuil = Math.max(0.004, mx * 0.12), a = en.findIndex((v) => v > seuil), b = en.length - 1 - [...en].reverse().findIndex((v) => v > seuil);
    if (mx < 0.008 || a < 0) return rate("Je n'ai rien entendu. Approche le téléphone et parle plus fort.");
    pcm = y.slice(Math.max(0, (a - 4) * F), Math.min(y.length, (b + 6) * F)); let pk = 0; for (const v of pcm) pk = Math.max(pk, Math.abs(v)); const g = Math.min(12, 0.85 / pk); for (let i = 0; i < pcm.length; i++) pcm[i] *= g * Math.min(1, i / 160, (pcm.length - i) / 480);
    wav = new DataView(new ArrayBuffer(44 + pcm.length * 2)); const T = (o, t) => [...t].forEach((c, i) => wav.setUint8(o + i, c.charCodeAt(0))); T(0, "RIFF"); wav.setUint32(4, 36 + pcm.length * 2, true); T(8, "WAVEfmt "); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true); wav.setUint32(24, 16000, true); wav.setUint32(28, 32000, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true); T(36, "data"); wav.setUint32(40, pcm.length * 2, true); for (let i = 0; i < pcm.length; i++) wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 32767, true);
    W(`<h2>C'est bon ?</h2><p>Le présentateur dira : « Au tour de… » puis ta voix.</p><button class="alt" data-mn="ec">▶ Réécouter</button><button class="big" data-mn="ok">Garder</button><button class="alt" data-mn="go">Refaire</button><button class="alt" data-mn="x">Annuler</button>`); joue();
  };
  const joue = () => { try { const b = cx.createBuffer(1, pcm.length, 16000); b.getChannelData(0).set(pcm); const z = cx.createBufferSource(); z.buffer = b; z.connect(cx.destination); z.start(); } catch {} };
  d.onclick = async (e) => {
    const k = e.target.closest("[data-mn]")?.dataset.mn; if (!k) return;
    if (k === "x") return fin(); if (k === "ec") return joue(); if (k === "go") return prend();
    W(`<h2>Envoi…</h2>`); let ok = false; for (let i = 0; i < 3 && !ok; i++) try { ok = (await fetch(url, { method: "POST", headers: { "content-type": "audio/wav" }, body: wav.buffer })).ok; } catch {}
    if (ok) { fin(); fini?.(); } else rate("L'envoi n'a pas marché.");
  };
  prend();
}
const microPossible = () => !!(navigator.mediaDevices?.getUserMedia && (window.AudioContext || window.webkitAudioContext));
const VSTYLE = { normal: ["Normale", 0.98, 1.05], grave: ["Grave", 0.9, 0.55], aigu: ["Aiguë", 1.02, 1.7], show: ["Animateur télé", 1.14, 1.2], lent: ["Mystérieuse", 0.76, 0.75] };
/* ---------- Télé ---------- */
const BOITE = `<svg class="boite" viewBox="0 0 200 200"><path d="M30 92h140v88a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10z" fill="#DB2F22"/><path d="M30 92h140v16H30z" fill="#A81E14"/><path d="M88 92h24v98H88z" fill="#F5BE3C"/><g class="couv"><rect x="20" y="62" width="160" height="34" rx="7" fill="#F0483A"/><path d="M88 62h24v34H88z" fill="#FFD877"/><path d="M100 60C70 18 36 30 48 48c8 12 34 12 52 12 18 0 44 0 52-12 12-18-22-30-52 12z" fill="#F5BE3C" stroke="#B97F12" stroke-width="3"/></g><text x="100" y="162" text-anchor="middle" font-size="62" font-family="Titre" fill="#0A1630">?</text></svg>`;
let audio;
let sfxBus = null; // tous les bruitages passent par là : on les baisse d'un coup quand la voix parle
const bus = () => { if (!sfxBus || sfxBus.context !== audio) { sfxBus = audio.createGain(); sfxBus.connect(audio.destination); } return sfxBus; };
function beep(f, d = 0.08, type = "triangle", vol = 0.15) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(bus()); o.start(t); o.stop(t + d);
}
/* bruitages enregistrés (dossier son/) ; s'ils ne sont pas encore chargés, le bruitage fabriqué par le code prend le relais */
const SONS = ["fanfare", "victoire", "applaudissements", "bonne", "rate", "buzzer", "clac1", "clac2", "clac3", "tic1", "tic2", "temps", "roulement", "photo", "trouve", "top", "boite", "suspense", "joker", "gagne", "perdu", "piege", "perte"];
let sonBuf = {}, sonCtx = null;
const sonCharge = () => { if (!audio || sonCtx === audio) return; const c = (sonCtx = audio); sonBuf = {}; for (const n of SONS) fetch(`/son/${n}.mp3?v=${APP_VERSION}`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => new Promise((ok, ko) => c.decodeAudioData(b, ok, ko))).then((b) => { if (sonCtx === c) sonBuf[n] = b; }).catch(() => {}); };
const son = (n, { sec = 0, v = 1, r = 1 } = {}) => {
  if (!audio) return false; sonCharge(); const b = sonBuf[n]; if (!b) return false;
  const s = audio.createBufferSource(), g = audio.createGain(), t = audio.currentTime; s.buffer = b; s.playbackRate.value = r; g.gain.value = v;
  if (sec && sec < b.duration) { g.gain.setValueAtTime(v, t + sec * 0.55); g.gain.linearRampToValueAtTime(0.0001, t + sec); }
  s.connect(g).connect(bus()); s.start(t); son.src = s; if (sec && sec < b.duration) s.stop(t + sec + 0.05); return true;
};
const sonTic = (l) => { if (son(l % 2 ? "tic1" : "tic2", { v: l <= 3 ? 1.5 : 1 })) return; beep(l % 2 ? 1100 : 820, 0.07, "square", l <= 3 ? 0.35 : 0.25); if (l <= 3) setTimeout(() => beep(1500, 0.05, "square", 0.3), 120); };
const sonTemps = () => { if (son("temps")) return; beep(220, 0.9, "sawtooth", 0.4); beep(165, 0.9, "square", 0.25); };
const sonBuzz = () => son("buzzer") || beep(160, 0.6, "sawtooth", 0.3);
const jingle = (ok) => sonBuf.bonne ? ok && son("bonne") : (ok ? [523, 659, 784, 1047] : [330, 262, 196]).forEach((f, i) => setTimeout(() => beep(f, 0.3), i * 130));
/* bruitages fabriqués sur place : souffle filtré (cliquet, tambour, applaudissements), cuivres */
let hiss = null;
function burst(at, d, freq, vol, q = 1) {
  if (!audio) return;
  if (!hiss) { hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate); const data = hiss.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1; }
  const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(), t = audio.currentTime + at;
  src.buffer = hiss; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  src.connect(f).connect(g).connect(bus()); src.start(t, Math.random() * 0.5, d);
}
let lastClack = 0;
const wheelClick = () => { // « clac » de la languette sur les picots, bien net et assez fort pour passer au-dessus de la musique
  const n = performance.now(); if (n - lastClack < 38) return; lastClack = n;
  if (son("clac" + (1 + Math.floor(Math.random() * 3)), { v: 0.88 + Math.random() * 0.24, r: 0.97 + Math.random() * 0.06 })) return;
  burst(0, 0.018, 3400, 1.8, 4); burst(0, 0.05, 1300, 1.5, 8); burst(0, 0.09, 260, 1.2, 5); beep(1900, 0.02, "square", 0.09);
};
const drumroll = (sec) => { if (son("roulement")) return; for (let t = 0; t < sec; t += 0.045) burst(t, 0.07, 190, 0.25 + (0.6 * t) / sec, 0.8); burst(sec, 0.5, 5000, 0.5, 0.7); };
const applause = (sec = 2.8) => { if (son("applaudissements", { sec: sec < 2.6 ? sec : 0 })) return; for (let i = 0; i < sec * 70; i++) { const t = Math.random() * sec; burst(t, 0.03, 900 + Math.random() * 2000, 0.35 * (1 - (t / sec) * 0.7), 1.2); } };
function horn(at, from, to, d, vol = 0.16) {
  if (!audio) return;
  const o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain(), t = audio.currentTime + at;
  o.type = "sawtooth"; o.frequency.setValueAtTime(from, t); o.frequency.linearRampToValueAtTime(to, t + d);
  f.type = "lowpass"; f.frequency.value = 1500;
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(f).connect(g).connect(bus()); o.start(t); o.stop(t + d);
}
const sadTrombone = () => son("rate") || [[233, 220], [220, 207], [207, 196], [196, 150]].forEach(([a, b], i) => horn(i * 0.38, a, b, i === 3 ? 1.1 : 0.34, 0.22));
const fanfare = () => son("fanfare") || [[392, 0], [523, 0.16], [659, 0.32], [784, 0.48], [659, 0.68], [784, 0.82]].forEach(([f, t]) => { horn(t, f, f, t > 0.8 ? 0.9 : 0.2); horn(t, f / 2, f / 2, t > 0.8 ? 0.9 : 0.2); });
const whoosh = () => { if (son("photo")) return; for (let i = 0; i < 8; i++) burst(i * 0.03, 0.12, 400 + i * 450, 0.18, 1.5); };

// fin de partie solo / équipes : plateau doré, photo du ou des gagnants, feu d'artifice
let winRaf = 0;
function hideWinners() { cancelAnimationFrame(winRaf); document.getElementById("winners")?.remove(); }
function showWinners(m, code) {
  hideWinners();
  const ws = m.winners?.length ? m.winners : [m.winner], w = ws[0], many = ws.length > 1, el = document.createElement("div");
  const next = (m.podium || []).slice(0, 3);
  el.id = "winners";
  el.innerHTML = `<canvas id="wfx"></canvas><div class="wbox ${many || w.mb?.length > 1 ? "many" : ""}"><div class="wfaces">${(ws.some((q) => q.mb?.length) ? ws.flatMap((q) => (q.mb || []).map((x) => ({ name: x.n, pid: x.p, face: x.f }))) : ws).slice(0, 5).map((q) => q.team ? `<span class="av wx"><i style="background:${q.color || "#1F6FD6"}">★</i></span>` : av(q.name, q.pid, q.face, "wx")).join("")}</div><div class="wtxt"><div class="bn"><p>${many ? "Égalité !" : "Victoire !"}</p><h1 class="${lenCls(ws.map((q) => q.name).join(", "), 9, 15)}">${ws.slice(0, 5).map((q) => esc(q.team ? q.name.replace(/^\S+ Équipe /, ws.length > 1 ? "" : "Équipe ") : q.name)).join(", ")}${ws.length > 5 ? ` +${ws.length - 5}` : ""}</h1></div><div class="wpts">${w.v} point${w.v > 1 ? "s" : ""}</div>${!many && w.mb?.length > 1 ? `<div class="wmb">${eqNoms(w.mb)}</div>` : ""}</div></div>${next.length ? `<div class="wnext">${next.map((q) => `<div><em>${q.rank}</em>${q.team ? `<span class="av"><i style="background:${q.color}"></i></span>` : av(q.name, q.pid, q.face)}<b>${esc(q.team ? q.name.replace(/^\S+ Équipe /, "") : q.name)}</b><strong>${q.v}</strong></div>`).join("")}</div>` : ""}<button class="wclose" aria-label="Fermer">✕</button>`;
  document.body.append(el);
  el.querySelector(".wclose").onclick = hideWinners;
  const c = el.querySelector("#wfx"), x = c.getContext("2d");
  { const k = Math.min(1, 1280 / innerWidth); c.width = innerWidth * k; c.height = innerHeight * k; }
  const parts = [], cols = ["#ffd54a", "#fff1c4", "#4be08f", "#5cc8ff", "#fff", "#ff7a5c"];
  let last = 0;
  const boom = () => {
    const cx = c.width * (0.12 + Math.random() * 0.76), cy = c.height * (0.12 + Math.random() * 0.5), col = cols[Math.floor(Math.random() * cols.length)], n = 70;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, v = 2 + Math.random() * 5; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: Math.random() < 0.3 ? "#fff" : col }); }
    try { beep(200 + Math.random() * 300, 0.12, "sine", 0.2); } catch {}
  };
  (function frame(t) {
    if (!document.getElementById("winners")) return;
    if (t - last > 650) { last = t; boom(); }
    x.clearRect(0, 0, c.width, c.height);
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.99; p.life -= 0.012; x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.c; x.fillRect(p.x - 2, p.y - 2, 5, 5); }
    x.globalAlpha = 1;
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    winRaf = requestAnimationFrame(frame);
  })(0);
}
function confetti() {
  const c = document.getElementById("fx"), x = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const css = getComputedStyle(document.body), cols = [css.getPropertyValue("--a"), css.getPropertyValue("--b"), "#fff"];
  const p = Array.from({ length: 160 }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height, v: 3 + Math.random() * 4, r: Math.random() * 6, c: cols[i % 3] }));
  let n = 0;
  (function step() {
    x.clearRect(0, 0, c.width, c.height);
    for (const q of p) { q.y += q.v; q.r += 0.1; x.fillStyle = q.c; x.fillRect(q.x + Math.sin(q.r) * 20, q.y, 10, 14 * Math.abs(Math.cos(q.r))); }
    if (++n < 260) requestAnimationFrame(step); else x.clearRect(0, 0, c.width, c.height);
  })();
}

const DEFIC = [1, 9]; let defiOn = false; // cases DÉFI : seulement si la personne fêtée a son écran
const N = 16, SEG = (Math.PI * 2) / N, JOKERS = [3, 11], PHOTOS = [7, 15];
const JOK = (i) => !quizMode && JOKERS.includes(i); // solo / équipes : plus de case joker, les défis la remplacent
let photoOn = false; // des photos à dévoiler : deux cases PHOTO sur la roue
let angle = 0, motion = "rest", from, to, t0, lastSeg = 0, pa = 0, pv = 0, pLast = 0, // pa/pv : la languette est un ressort que les picots repoussent
   disc = null, discKey = "", initial = "★";

function dot(color) {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#fff"); g.addColorStop(0.22, "#fff8d8"); g.addColorStop(0.45, color); g.addColorStop(1, "transparent");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
}
let lamp = null;
let face = null, faceId = 0;
let quizMode = false; // solo : les cases « souvenir » deviennent des quiz
let noAnec = false; // plus de souvenirs : leurs cases deviennent des gages
let wheelKinds = ["gage", "quiz", "mime"]; // solo / équipes : ce que montrent les cases de la roue
const CELL_LABEL = { gage: "GAGE", quiz: "QUIZ", mime: "MIME", draw: "DESSIN", mini: "MINI-JEU", anec: "SOUVENIR", calc: "CALCUL", vf: "VRAI/FAUX", pen: "PENALTY", ref: "RÉFLEXE", tap: "TAPE-TAPE", rps: "PIERRE\nFEUILLE\nCISEAUX", hot: "PATATE\nCHAUDE", arm: "BRAS\nDE FER", s5: "STOP\nCHRONO", simon: "SIMON", odd: "INTRUS", ttt: "MORPION", bat: "BATAILLE\nNAVALE", pendu: "PENDU" }, CELL_ICON = { gage: "🎯", quiz: "🧠", mime: "🎭", draw: "✏️", mini: "🎲", anec: "💬", calc: "🧮", vf: "⚡", pen: "⚽", ref: "🚦", tap: "👆", rps: "✊", hot: "🔥", arm: "💪", s5: "⏱️", simon: "🎨", odd: "🔍", ttt: "⭕", bat: "🚢", pendu: "🪢" };
const cellKind = (i) => (quizMode ? wheelKinds[i % wheelKinds.length] : i % 2 ? "gage" : noAnec ? "gage" : "anec");

/* roue : le cadre, les ampoules et le disque sont dessinés une seule fois, puis réutilisés à chaque image */
const CELL_COL = { gage: "#F0482E", quiz: "#1C74E0", mime: "#0F9E93", draw: "#FFC42E", mini: "#3FA535", defi: "#FFC42E", grim: "#FF8A1F", photo: "#FF8A1F", joker: "#3FA535", anec: "#1C74E0" }, DUELC = ["#F0482E", "#1C74E0", "#0F9E93", "#FFC42E", "#3FA535", "#FF8A1F"], NAVY = "#0A1630";
const ICO = { defi: '<path d="M14 1.500 4 13.500h6.500L9 22.500 20 9.500h-7z" fill="C"/>', gage: '<circle cx="12" cy="12" r="9.2" fill="none" stroke="C" stroke-width="2.6"/><circle cx="12" cy="12" r="4.2" fill="C"/>', quiz: '<path d="M7 8.6a5 5 0 1 1 7.6 4.3c-1.7 1-2.6 1.7-2.6 3.3" fill="none" stroke="C" stroke-width="3.4" stroke-linecap="round"/><circle cx="12" cy="21" r="2.1" fill="C"/>', mime: '<path d="M3 4.500c6 2.400 12 2.400 18 0 .6 8-2.600 15.500-9 17C5.600 20 2.400 12.500 3 4.500z" fill="C"/><path d="M6.600 10.200q2-1.800 3.800 0M13.600 10.200q2-1.800 3.800 0M8 15q4 3.400 8 0" fill="none" stroke="K" stroke-width="1.700" stroke-linecap="round"/>', draw: '<path d="M3 21l1.300-5.600L15.600 4.100a2 2 0 0 1 2.900 0l1.400 1.400a2 2 0 0 1 0 2.900L8.600 19.700z" fill="C"/>', mini: '<rect x="3" y="3" width="18" height="18" rx="4.500" fill="C"/><g fill="K"><circle cx="8" cy="8" r="1.800"/><circle cx="16" cy="16" r="1.800"/><circle cx="16" cy="8" r="1.800"/><circle cx="8" cy="16" r="1.800"/><circle cx="12" cy="12" r="1.800"/></g>', grim: '<circle cx="12" cy="12" r="10" fill="C"/><path d="M6.500 8l3.200 1.500-3.200 1.500M17.500 8l-3.200 1.500 3.200 1.500" fill="none" stroke="K" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 14h10a5 5 0 0 1-10 0z" fill="K"/>', photo: '<path d="M8 5l1.500-2h5L16 5h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" fill="C"/><circle cx="12" cy="12.300" r="4.200" fill="K"/>', joker: '<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="C"/>', anec: '<path d="M3 4h18v12h-9l-5 5v-5H3z" fill="C"/>' };
const icoImg = {};
const icoFor = (k, ink, bg) => { const key = k + ink + bg; if (!(key in icoImg)) { icoImg[key] = null; if (ICO[k]) { const im = new Image(); im.onload = () => { icoImg[key] = im; discKey = ""; }; im.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24">${ICO[k].replace(/"C"/g, `"${ink}"`).replace(/"K"/g, `"${bg}"`)}</svg>`); } } return icoImg[key]; };
const cellOf = (i) => (photoOn && PHOTOS.includes(i) ? (quizMode ? "grim" : "photo") : defiOn && !quizMode && DEFIC.includes(i) ? "defi" : JOK(i) ? "joker" : cellKind(i));
const CELL_TXT = { grim: "GRIMACE", photo: "PHOTO", joker: "JOKER", defi: "DÉFI" };
function drawCell(x, i, win) {
  const k = cellOf(i), col = win ? "#ffffff" : CELL_COL[k] || DUELC[i % 6], ink = win || col === "#FFC42E" || col === "#FF8A1F" ? NAVY : "#ffffff";
  const g = x.createRadialGradient(0, 0, 100, 0, 0, 428); g.addColorStop(0, col); g.addColorStop(0.75, col); g.addColorStop(1, win ? "#d5e2fb" : "#04102b"); // bord assombri
  x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 428, i * SEG, (i + 1) * SEG); x.closePath(); x.fillStyle = col; x.fill(); x.globalAlpha = 0.38; x.fillStyle = g; x.fill(); x.globalAlpha = 1;
  x.lineWidth = 4; x.strokeStyle = "#FFE7A8"; x.stroke();
  x.save(); x.rotate((i + 0.5) * SEG); x.textBaseline = "middle"; x.fillStyle = ink; x.textAlign = "right";
  const lab = CELL_TXT[k] || CELL_LABEL[k] || "", lines = lab.split("\n"), im = icoFor(k, ink, col);
  x.font = `${lines.length > 1 ? 25 : lab.length > 7 ? 27 : lab.length > 6 ? 31 : lab.length > 4 ? 36 : 45}px "Titre", sans-serif`;
  lines.forEach((ln, n) => x.fillText(ln, 336, 2 + (n - (lines.length - 1) / 2) * 27));
  if (im) x.drawImage(im, 350, -25, 50, 50); else if (!ICO[k]) { x.font = "44px system-ui"; x.textAlign = "center"; x.fillText(CELL_ICON[k] || "", 377, 0); }
  x.restore();
}
function buildDisc() {
  const c = document.createElement("canvas"); c.width = c.height = 1000;
  const x = c.getContext("2d"); x.translate(500, 500);
  for (let i = 0; i < N; i++) drawCell(x, i, false);
  return c;
}
function metal(x, r1, r2) {
  const g = x.createLinearGradient(-r1, -r1, r1, r1);
  ["#FFE9A0", "#D79A25", "#FFF1BE", "#C98A1C", "#A86F10"].forEach((col, i) => g.addColorStop(i / 4, col));
  x.beginPath(); x.arc(0, 0, r1, 0, Math.PI * 2); x.moveTo(r2, 0); x.arc(0, 0, r2, 0, Math.PI * 2, true); x.fillStyle = g; x.fill();
}
let rims = null, landed = false, wheelSig = "";
function buildRims() { // cadre doré + ampoules, en 2 versions (elles s'allument une sur deux)
  return [0, 1].map((odd) => {
    const c = document.createElement("canvas"); c.width = c.height = 1000;
    const x = c.getContext("2d"); x.translate(500, 500);
    metal(x, 496, 478); x.beginPath(); x.arc(0, 0, 479, 0, 7); x.arc(0, 0, 438, 0, 7, true); x.fillStyle = "#0A1A44"; x.fill("evenodd"); metal(x, 440, 426);
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16, lit = i % 2 === odd, r = lit ? 27 : 12;
      if (lit) x.drawImage(lamp, Math.cos(a) * 459 - r, Math.sin(a) * 459 - r, r * 2, r * 2);
      else { x.beginPath(); x.arc(Math.cos(a) * 459, Math.sin(a) * 459, 6.5, 0, 7); x.fillStyle = "#B98324"; x.fill(); }
    }
    return c;
  });
}
function drawWheel(now) {
  const cv = document.getElementById("wheel");
  if (!cv || !cv.offsetParent) { wheelSig = ""; return; } // roue cachée : rien à dessiner
  const key = [document.fonts.status, noAnec, quizMode, photoOn, defiOn, wheelKinds].join("|");
  if (key !== discKey) { discKey = key; lamp ||= dot("#ffc53d"); disc = buildDisc(); rims ||= buildRims(); }
  const odd = Math.floor(now / (motion === "rest" ? 900 : 140)) % 2, hasFace = !!(face?.complete && face.naturalWidth);
  const moving = motion !== "rest" || Math.abs(pa) > 0.004 || Math.abs(pv) > 0.05;
  const sig = moving ? "" : [key, odd, angle, landed, hasFace ? face.src : initial, cv.width].join("~");
  if (!moving && sig === wheelSig) { pLast = now; return; } // au repos, on ne redessine que quand les ampoules changent
  wheelSig = sig;
  const x = cv.getContext("2d");
  x.clearRect(0, 0, 1000, 1000);
  x.save(); x.translate(500, 500);
  x.save(); x.rotate(angle); x.drawImage(disc, -500, -500);
  if (landed && motion === "rest") { const tau = Math.PI * 2; drawCell(x, Math.floor((((-angle % tau) + tau) % tau) / SEG) % N, true); } // la case gagnante s'allume en blanc
  x.restore();
  x.drawImage(rims[odd], -500, -500);
  metal(x, 158, 138); x.beginPath(); x.arc(0, 0, 139, 0, 7); x.fillStyle = "#0B2C7E"; x.fill();
  if (hasFace) { x.save(); x.beginPath(); x.arc(0, 0, 139, 0, Math.PI * 2); x.clip(); x.drawImage(face, -139, -139, 278, 278); x.restore(); }
  else { x.fillStyle = "#fff"; x.font = '130px "Titre", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(initial, 0, 8); }
  x.restore();
  // languette (à droite : la case gagnante se lit à l'horizontale), repoussée par chaque picot
  const dtp = Math.min(0.05, (now - (pLast || now)) / 1000); pLast = now;
  pv += (-pa * 140 - pv * 11) * dtp; pa += pv * dtp;
  if (pa < -0.65) { pa = -0.65; pv = Math.max(pv, 0); } else if (pa > 0.25) { pa = 0.25; pv = Math.min(pv, 0); }
  if (Math.abs(pa) < 0.004 && Math.abs(pv) < 0.05) pa = pv = 0;
  x.save(); x.translate(951, 500); x.rotate(-pa); x.scale(0.9, 0.9);
  x.beginPath(); x.moveTo(24, -44); x.lineTo(24, 44); x.lineTo(-104, 0); x.closePath(); x.lineJoin = "round";
  x.fillStyle = "#E3202F"; x.fill(); x.lineWidth = 9; x.strokeStyle = "#FFE9A0"; x.stroke(); x.restore();
}

const setGlobalS = (v) => { S = v; };
function tv(code, host = document.getElementById("app"), akey = "", shared = false) {
  let S = null; // l'état de la télé est local : sur un téléphone sans écran, le joueur a son propre état à côté
  const app = host; // peut s'afficher dans la moitié haute de l'écran joueur
  const dist = !!Q.get("spk") && !!Q.get("dist"), spk = !!Q.get("spk") && (!!akey || dist), loc = spk && !!Q.get("loc"); // loc : le son du téléphone de l'animateur (sans télé)
   // appareil « haut-parleur » : joue le son, n'affiche rien
  const viewer = spk ? "" : Q.get("v") || ((host !== document.getElementById("app") || akey) && "combo"); // écran affiché sur le téléphone d'un invité : sans son, lecture seule
  const key = store.get("btr-tv-" + code);
  if (!key && !viewer && !spk) return message("Cet écran n'a pas créé la partie.");
  const link = `${location.origin}/?r=${code}`;
  app.innerHTML = `<div class="tv"><header></header><div class="stage"><canvas id="wheel" width="1000" height="1000"></canvas><img class="lobbylogo" src="/img/logo.jpg" alt=""></div><aside class="side"></aside></div><button class="alt exit" title="Quitter">🏠</button><div class="track"></div><div class="curtain"><img class="logo big" src="/img/logo.jpg" alt="Balance ta Roue"><button class="big" id="show" autofocus>▶ Démarrer le jeu</button><p class="sub" style="margin-top:2vh;font-size:2.4vh">Appuie sur OK (télécommande) ou touche l'écran pour activer le son</p></div>`;
  const header = app.querySelector("header"), side = app.querySelector(".side");
  let loading = null, shown = "";
  app.querySelector(".exit").onclick = () => confirm("Quitter ? La partie reste enregistrée.") && (location.href = (() => { try { return localStorage.getItem("btr-screenmode") ? "/?wait=1" : "/"; } catch { return "/"; } })());
  let started = false, mixte = false; // mixte : un appel ou une visio occupe le son du téléphone, on se mélange à lui au lieu de lui disputer
  // sans télé : le téléphone de l'animateur fait la télé, il joue donc la musique et les sons (pas les téléphones des invités)
  const phoneSound = () => !!(viewer && S?.noscreen && !S?.tvLive && !S?.spkLive && !S?.spkLoc && !S?.mOff && (akey || Q.get("ov")));
  const off = () => dist ? false : loc ? !!(S?.spkLive || !sonIci(S)) : !!((S?.spkLive && !spk) || (S?.psnd && S.spkLoc && !viewer && !spk)); // un autre appareil (haut-parleur) joue le son : celui-ci reste muet
  let visVol = 0.55; window.__visMus = (v) => { if (v === visVol) return; visVol = v; mix(); }; // musique pendant la vidéo : niveau choisi au curseur
  let visMic = false; // vidéo en cours : le micro est ouvert, la musique partage le téléphone et passe un peu moins fort
  window.__visio = (on) => { if (visMic === !!on) return; visMic = !!on; sess(visMic ? "play-and-record" : "playback"); try { audio?.resume?.().catch(() => {}); mix(); } catch {} };
  const mute = () => viewer && !phoneSound();
  const startShow = async () => { // débloque le son (un appui suffit) ; sans appui, le jeu s'affiche quand même
    if (started) return; started = true;
    document.querySelector(".soundbtn")?.remove();
    try { if (navigator.audioSession) navigator.audioSession.type = visMic ? "play-and-record" : "playback"; } catch {} // iPhone : le son sort même avec le bouton silencieux
    audio = new AudioContext(); audio.resume?.().catch(() => {}); sonCharge();
    if (music.single) { try { const e = music.els[0]; e.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; e.play().catch(() => {}); } catch {} // garde le lecteur simple utilisable en secours
      const wake = () => { if (audio.state !== "running" && !document.hidden && !window.__talk) audio.resume().catch(() => {}); }; // jamais pendant une phrase : relancer la musique couperait la voix
      setInterval(wake, 300); audio.onstatechange = () => setTimeout(wake, 30); for (const ev of ["pointerdown", "touchend"]) document.addEventListener(ev, wake); document.addEventListener("visibilitychange", wake); window.__wake = wake;
      let ko = 0; setInterval(() => { if (document.hidden || window.__talk || audio.state === "running") { ko = 0; return; } if (++ko === 3 && !mixte && !visMic) { mixte = true; try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch {} audio.resume().catch(() => {}); } }, 700); }
    window.__sonOk = () => audio.state === "running" && window.__sonAvance !== false;
    if (!loc) window.speechSynthesis?.speak(new SpeechSynthesisUtterance(" ")); // débloque la voix sur iPhone et Mac
    app.querySelector(".curtain")?.remove();
    if (!viewer && !loc) document.documentElement.requestFullscreen?.().catch(() => {});
    await loading; music.start(); mix();
    let w = 0; try { w = +sessionStorage.getItem("btr-welcome") || 0; sessionStorage.setItem("btr-welcome", String(Date.now())); } catch {}
    if (Date.now() - w > 20 * 60000) flash("Bienvenue !", ["🎉", "🎈", "✨"]); // pas à chaque rechargement de la télé
    if (!viewer) send({ t: "audio", on: true });
  };
  app.querySelector("#show").onclick = startShow;
  window.__startShow = startShow;
  if (!viewer) {
    const report = () => send({ t: "audio", on: started });
    setInterval(report, 8000); setTimeout(report, 1500);
    document.addEventListener("keydown", () => startShow(), { once: true }); // n'importe quelle touche de la télécommande
    window.__autoSound = () => { // si le navigateur autorise déjà le son (appli Android, site déjà utilisé), pas besoin d'appui
      try { const t = new AudioContext(); t.resume().then(() => { if (t.state === "running" && !started) startShow().then(report); t.close?.(); }).catch(() => {}); } catch {}
    };
  }
  window.__curtainCheck = (stage) => { // la partie démarre alors que le rideau est encore là : on l'enlève, le son s'active au premier appui
    const cur = app.querySelector(".curtain");
    if (cur && stage !== "lobby" && !started) {
      cur.remove();
      if (!document.querySelector(".soundbtn")) { const b = Object.assign(document.createElement("button"), { className: "soundbtn", autofocus: true, textContent: "🔊 Appuie ici pour activer le son" }); b.onclick = startShow; document.body.append(b); b.focus(); }
    }
  };
  if (window.AndroidTTS) setTimeout(() => app.querySelector("#show")?.click(), 600); // appli Android : le son est autorisé d'office
  if (viewer) { app.querySelector(".curtain").remove(); document.body.classList.add("viewer"); }
  if (viewer && Q.get("v") && window.top === window.self) { const bk = document.createElement("a"); bk.id = "viewback"; bk.href = `/?r=${code}`; bk.textContent = "← Retour à mon jeu"; document.body.append(bk); }
  if (spk) {
    document.body.classList.add("speaker");
    const cur = app.querySelector(".curtain");
    if (cur) cur.innerHTML = `<h2>🔊 Haut-parleur</h2><p class="sub">Branche l'enceinte sur ce téléphone (jack ou Bluetooth), monte le volume, puis touche le bouton. Laisse ensuite cet écran allumé.</p><button id="show">🔊 Activer le son ici</button>`;
    app.querySelector("#show").onclick = async () => { await startShow(); try { await navigator.wakeLock?.request("screen"); } catch {} };
    const bd = document.createElement("div"); bd.id = "spkbadge"; bd.innerHTML = `<div class="bigico">🔊</div><h2>Haut-parleur actif</h2><p class="sub">La musique, la voix et les bruitages sortent d'ici. Laisse cet écran allumé.</p>`; bd.style.display = "none"; document.body.append(bd); setInterval(() => { if (started) bd.style.display = "block"; }, 500);
  }
  // présentateur : voix du navigateur, ou celle d'Android dans l'appli du rétro
  let speaking = false, speakEnd = null;
  const sess = (t) => { if (visMic) t = "play-and-record"; else if (mixte && t === "playback") t = "ambient"; try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch {} };
  let cutMusic = false; // iPhone : la musique n'est mise en pause que pour la lecture d'une question
  const quiet = (on) => { // la musique baisse pendant que la voix parle (sur iPhone, le volume n'est pas réglable : pause puis reprise)
    if (speaking === on) return; speaking = on; mix(); window.__talk = on; if (music.single) { sess(on ? "ambient" : "playback"); if (!on) window.__wake?.(); }
    if (music.single && !music.useWA && music.live && S?.music && !music.silent) { if (on && cutMusic) music.els[0].pause(); else if (!on && music.els[0].paused) music.els[0].play().catch(() => {}); }
  };
  let curU = null; // la voix en cours : la fin d'une phrase annulée ne doit pas remonter la musique pendant la suivante
  const say = (text, force) => {
    if (off() || (!force && (!S?.voice || mute()))) return;
    let clean = String(text).replace(/[«»]/g, "").slice(0, 300);
    { // la voix ne dit que les prénoms : « Cyril DEJEANS » devient « Cyril »
      const nm = new Set([S?.turn?.name, S?.mini?.a, S?.mini?.b, S?.mini?.turnName, S?.mini?.win, S?.duel?.who, S?.quiz?.who, S?.mime?.mimer, S?.name, ...(S?.board || []).map((x) => x?.name), ...(S?.names || []), ...(S?.noms || []), ...(S?.lobp || []).map((x) => x.n), ...(S?.players || []).map((x) => x?.name)].filter((x) => typeof x === "string" && x.includes(" ")));
      for (const full of [...nm].sort((x, y) => y.length - x.length)) clean = clean.split(full).join(full.trim().split(/\s+/)[0]);
    }
    const [vN, vS, vA] = String(S?.vn || "").split("##"), key1 = /^(Question|Gage|Un souvenir|Vrai ou faux \?|Parions|Voici les règles|Tout le monde, une photo)/.test(clean);
    if (loc) { // téléphone de l'animateur : la voix du jeu passe dans le même canal que la musique, l'iPhone n'a rien à couper
      const v = vN.startsWith("jeu:") ? vN.slice(4) : "";
      if (v === "robot") { if (voixOff < Date.now()) return void voixJeu(clean, "robot", vS, force, key1); } else return void voixNat(clean, VNAT[v] ? v : "emma", vS, force, key1);
      if (!force && !key1) return; // voix du téléphone (secours) : elle coupe la musique, on la garde pour les questions
    } else if (!vN || vN.startsWith("jeu:")) return void (vN === "jeu:robot" ? voixJeu(clean, "robot", vS, force, key1) : voixNat(clean, VNAT[vN.slice(4)] ? vN.slice(4) : "emma", vS, force, key1));
    sayTel(clean, force);
  };
  // voix naturelle : la phrase est montée avec des morceaux enregistrés (phrases du jeu, prénoms, ou le surnom dit au micro)
  const nBuf = new Map(), nDec = (k, url) => { if (!nBuf.has(k)) { const p = (async () => { const c = new AbortController(), to = setTimeout(() => c.abort(), 7000); try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(k); const b = await r.arrayBuffer(); return await new Promise((ok, ko) => audio.decodeAudioData(b, ok, ko)); } finally { clearTimeout(to); } })(); nBuf.set(k, p); p.catch(() => nBuf.delete(k)); while (nBuf.size > 140) nBuf.delete(nBuf.keys().next().value); } return nBuf.get(k); };
  const nUrl = (v, k) => `/voix/nat/${v}/${VoixPlan.nom(k)}.mp3`, nClip = (v, k) => nDec(v + "|" + k, nUrl(v, k));
  const natPlan = (t, key1) => { // liste des sons à enchaîner
    const noms = [S?.name, S?.turn?.name, ...(S?.noms || [])].map(prenom).filter(Boolean), L = VoixPlan.decoupe(t, noms, (k) => vIdx.p.has(VoixPlan.nom(k))), out = []; let trou = false;
    for (const m of L) {
      if (m.k) out.push(m.k);
      else if (m.n) { const k = nomCle(m.n); if (S?.nomv?.[k]) out.push({ r: k }); else if (vIdx.n.has(k)) out.push("n " + k); else if (/^Au tour de /.test(t)) return ["joueur suivant"]; else out.push("notre joueur"); }
      else if (key1 && !trou) { trou = true; out.push("lisez vite ce qui est ecrit a l ecran"); } // texte écrit par un invité
    }
    return out;
  };
  const VTON = { grave: 0.89, aigu: 1.14, show: 1.06, lent: 0.84 }, simple = !loc && !spk && (!!window.AndroidTTS || /Android/.test(navigator.userAgent)); // rétroprojecteur / télé Android : la voix passe par le même lecteur que la musique
  let vDit = null; const vEtat = (etat, why) => { if (loc || viewer) return; const w = `${etat} · v${APP_VERSION}${why ? " · " + why.trim() : ""}`.slice(0, 160); if (w !== vDit) { vDit = w; send({ t: "vko", why: w }); } }; // l'animateur voit comment la voix est jouée
  const err = (e) => `${e?.name || ""} ${e?.message || e}`;
  const voixNat = async (t, v, ton, force, key1) => {
    if (!audio) return; const tok = ++vTok, t0 = Date.now(), r = VTON[ton] || 1, tard = () => tok !== vTok || (!force && Date.now() - t0 > 7000);
    const melange = async () => { // moteur audio : morceaux mélangés à la musique
      await voixIndex();
      const B = await Promise.all(natPlan(t, key1).map((k) => (k.r ? nDec("r|" + k.r + S.nomv[k.r], nomUrl(k)).catch(() => nClip(v, "notre joueur")) : nClip(v, k))));
      if (!tard() && B.length) joueVoix(B, r, 1.5);
    };
    const lecteur = async () => { await voixIndex(); await natLecteur(natPlan(t, key1).map((k) => (k.r ? nomUrl(k) : nUrl(v, k))), r, tard, () => vEtat("ok", "lecteur")); };
    const essais = simple ? [lecteur, lecteur, melange] : [melange, melange, lecteur], pb = [];
    for (const f of essais) { if (tok !== vTok) return; try { await f(); if (f === melange) vEtat("ok", ""); return; } catch (e) { pb.push(err(e)); } }
    vEtat("raté", [...new Set(pb)].join(" / "));
    if (loc && tok === vTok) voixJeu(t, "robot", ton, force, key1); // sur la télé : jamais de robot si on ne l'a pas choisi
  };
  const nomUrl = (k) => `/api/nom?r=${code}&key=${akey || store.get("btr-tv-" + code) || ""}&n=${encodeURIComponent(k.r)}&v=${S.nomv[k.r]}${dist ? "&t=" + encodeURIComponent(store.get("btr-token") || "") : ""}`;
  // un MP3 débarrassé de ses étiquettes : mis bout à bout, les morceaux forment une seule phrase sans trou
  const mp3Nu = (a) => { let i = 0; if (a[0] === 73 && a[1] === 68 && a[2] === 51) i = 10 + ((a[6] & 127) << 21 | (a[7] & 127) << 14 | (a[8] & 127) << 7 | (a[9] & 127));
    if (a[i] === 255 && (a[i + 1] & 224) === 224) { const v1 = (a[i + 1] >> 3 & 3) === 3, br = (v1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[a[i + 2] >> 4], sr = [44100, 48000, 32000][a[i + 2] >> 2 & 3] / (v1 ? 1 : (a[i + 1] >> 3 & 3) === 2 ? 2 : 4), n = Math.floor((v1 ? 144000 : 72000) * br / sr) + (a[i + 2] >> 1 & 1), h = String.fromCharCode(...a.subarray(i, i + 60)); if (/Xing|Info/.test(h)) i += n; }
    return a.subarray(i); };
  const mp3s = new Map(), mp3 = (u) => { if (!mp3s.has(u)) { const p = (async () => { const c = new AbortController(), to = setTimeout(() => c.abort(), 9000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error("fichier " + r.status); return new Uint8Array(await r.arrayBuffer()); } finally { clearTimeout(to); } })(); mp3s.set(u, p); p.catch(() => mp3s.delete(u)); while (mp3s.size > 200) mp3s.delete(mp3s.keys().next().value); } return mp3s.get(u); };
  const natLecteur = async (urls, r, tard, ok1) => {
    const D = await Promise.all(urls.map((u) => mp3(u).catch((e) => { if (/^\/api\/nom/.test(u)) return null; throw e; }))), L = []; let tas = [];
    const ferme = () => { if (tas.length) L.push(new Blob(tas, { type: "audio/mpeg" })); tas = []; };
    D.forEach((a) => { if (!a) return; if (a[0] === 82 && a[1] === 73) { ferme(); L.push(new Blob([a], { type: "audio/wav" })); } else tas.push(mp3Nu(a)); }); ferme(); // les prénoms dits au micro sont en WAV
    if (tard() || !L.length) return;
    try { vNow?.stop(); } catch {}
    const el = new Audio(); let fini = null; const me = { stop() { try { el.pause(); } catch {} fini?.(); } }; vNow = me; clearTimeout(speakEnd); talk(true);
    try {
      for (const b of L) { if (vNow !== me) break; const u = URL.createObjectURL(b);
        try { await new Promise((ok, ko) => { const to = setTimeout(() => ko(new Error("lecture trop longue")), 25000), fin = (f) => (x) => { clearTimeout(to); f(x); }; fini = fin(ok); el.onended = fin(ok); el.onerror = fin(() => ko(new Error("lecture " + (el.error?.code || "")))); el.src = u; el.playbackRate = r; el.volume = Math.min(1, S?.sv?.v ?? 1); el.play().then(ok1, (x) => { if (vNow === me) fin(ko)(x); }); }); } finally { URL.revokeObjectURL(u); } }
    } finally { if (vNow === me) { vNow = null; talk(false); } }
  };
  const joueVoix = (B, r, vol) => {
    try { vNow?.stop(); } catch {}
    const g = audio.createGain(), me = { l: [], stop() { this.l.forEach((x) => { try { x.stop(); } catch {} }); } }; g.gain.value = vol * (S?.sv?.v ?? 1); g.connect(audio.destination);
    let at = audio.currentTime + 0.03; for (const b of B) { const x = audio.createBufferSource(); x.buffer = b; x.playbackRate.value = r; x.connect(g); x.start(at); at += b.duration / r; me.l.push(x); }
    vNow = me; clearTimeout(speakEnd); talk(true); setTimeout(() => { if (vNow === me) { vNow = null; talk(false); } }, (at - audio.currentTime) * 1000 + 60);
  };
  window.__micro = (on) => { micro = on; mix(); }; // on enregistre un prénom : la musique se tait
  let micro = false;
  if (!viewer) voixIndex().then(() => { const w = setInterval(() => { if (!audio || !S) return; clearInterval(w); if (!loc && S.vn && !/^(##|jeu:(?!robot))/.test(S.vn)) return; const v = String(S.vn || "").split("##")[0].slice(4); for (const k of ["la roue tourne", "au tour de", "joueur suivant", "notre joueur", "dis quand tu es pret", "c etait", "bravo", "remporte le duel", "a trouve", "question", "buzzez", "vrai ou faux"]) if (vIdx.p.has(VoixPlan.nom(k))) (simple ? mp3(nUrl(VNAT[v] ? v : "emma", k)) : nClip(VNAT[v] ? v : "emma", k)).catch(() => {}); }, 800); }).catch(() => {});
  let voixOff = 0, voixKo = 0, vNow = null, vTok = 0; const vBuf = new Map();
  // voix fabriquée dans le téléphone (SVOX Pico) : ni internet ni voix de l'iPhone, elle est mélangée à la musique
  let vEng = null;
  const voixMoteur = () => vEng ||= (async () => {
    const bin = async (f) => { const r = await fetch("/voix/" + f); if (!r.ok) throw new Error(f); return new Uint8Array(await r.arrayBuffer()); };
    const [ta, sg, wasmBinary] = await Promise.all(["ta.bin", "sg.bin", "moteur.wasm"].map(bin));
    if (!window.VoixMoteur) await new Promise((ok, ko) => document.head.append(Object.assign(document.createElement("script"), { src: "/voix/moteur.js", onload: ok, onerror: ko })));
    const m = await window.VoixMoteur({ wasmBinary }); m.FS.writeFile("/ta.bin", ta); m.FS.writeFile("/sg.bin", sg);
    if (m.ccall("voix_init", "number", [], [])) throw new Error("voix"); return m;
  })().catch((e) => { vEng = null; throw e; });
  const voixGet = async (t, nom, ton) => {
    const [, p, d, r] = VJEU[nom] || VJEU.robot, [kp, kd] = { grave: [0.8, 0.96], aigu: [1.25, 1.04], show: [1.08, 1.16], lent: [0.88, 0.74] }[ton] || [1, 1], k = [nom, ton, t].join("|");
    if (vBuf.has(k)) return vBuf.get(k);
    const m = await Promise.race([voixMoteur(), new Promise((_, ko) => setTimeout(() => ko(new Error("lent")), 9000))]);
    const txt = t.replace(/[<>\\]/g, " ").replace(/\p{Extended_Pictographic}|\uFE0F/gu, " ").replace(/&/g, " et ").replace(/_{2,}/g, ", hmm hmm, ");
    const n = m.ccall("voix_dire", "number", ["string"], [`<pitch level="${Math.round(Math.max(50, Math.min(200, p * kp)))}"><speed level="${Math.round(d * kd)}">${txt}</speed></pitch>`]);
    if (n < 1600) throw new Error("vide");
    const o = m.ccall("voix_son", "number", [], []) / 2, pcm = m.HEAP16.subarray(o, o + n), up = 2, b = audio.createBuffer(1, n * up, 16000 * up), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const x = pcm[i] / 32768, y = (i + 1 < n ? pcm[i + 1] : 0) / 32768; c[i * 2] = x; c[i * 2 + 1] = (x + y) / 2; }
    const res = { b, r }; vBuf.set(k, res); while (vBuf.size > 12) vBuf.delete(vBuf.keys().next().value); return res;
  };
  const voixJeu = async (t, nom, style, force, key1) => {
    if (!audio) return; const tok = ++vTok, t0 = Date.now(); let b;
    let r; try { ({ b, r } = await voixGet(t, nom, style)); voixKo = 0; } catch { if (++voixKo >= 2) { voixOff = Date.now() + 120000; voixKo = 0; } if (tok === vTok && (force || key1)) sayTel(t, false); return; }
    if (tok !== vTok || (!force && Date.now() - t0 > 6000)) return; // une annonce arrivée trop tard ne sert plus à rien
    joueVoix([b], r, 2);
  };
  const talk = (on) => { if (speaking === on) return; speaking = on; mix(); }; // la musique baisse, sans jamais s'arrêter
  window.__voix = () => (!loc ? "" : voixOff > Date.now() ? "ko" : "ok");
  const sayTel = (clean, force) => {
    const HW = loc && window.parent !== window ? window.parent : window, speechSynthesis = HW.speechSynthesis, SpeechSynthesisUtterance = HW.SpeechSynthesisUtterance; // iPhone : la voix doit partir de la page que l'on touche
    clearTimeout(speakEnd); cutMusic = /^(Question|Gage|Un souvenir)/.test(clean); if (cutMusic && speaking && music.single && !music.useWA && music.live) music.els[0].pause(); quiet(true);
    speakEnd = setTimeout(() => quiet(false), 2500 + clean.length * 110); // filet de sécurité ; la fin réelle de la voix coupe avant
    if (window.AndroidTTS) return window.AndroidTTS.speak(clean);
    if (!speechSynthesis) return quiet(false);
    const busy = speechSynthesis.speaking || speechSynthesis.pending; if (busy) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    const [vN, vS] = String(S?.vn || "").split("##"), sty = VSTYLE[vS] || VSTYLE.normal;
    u.lang = "fr-FR"; u.rate = sty[1]; u.pitch = sty[2]; u.volume = S?.sv?.v ?? 1;
    const fr = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("fr")); u.voice = (vN && fr.find((v) => v.name === vN)) || fr.find((v) => /premium|enhanced|amélie|thomas|audrey|google/i.test(v.name)) || fr[0] || null; // voix française la plus nette disponible
    curU = u;
    u.onend = u.onerror = () => { if (curU !== u) return; clearTimeout(speakEnd); speakEnd = setTimeout(() => quiet(false), 400); };
    const go = () => { if (curU !== u) return; try { speechSynthesis.resume(); } catch {} speechSynthesis.speak(u); };
    if (busy) setTimeout(go, 90); else if (music.single && !force) setTimeout(go, 70); else go(); // Safari avale parfois une phrase lancée juste après une annulation
  };
  // le texte du panneau de droite doit toujours tenir à l'écran (projecteur 16:9, iPad 4:3…) : on réduit tout jusqu'à ce que ça rentre
  const fitSide = (side, keep) => {
    if (!viewer && S?.stage === "lobby") { side.style.zoom = ""; return; } // attente : tailles fixes, prévues pour tenir
    if (viewer && side.closest(".dessin")) { side.style.zoom = ""; return; } // dessin sans télé : la feuille prend toute la largeur
    // keep : simple vérification, on ne touche à rien si tout tient déjà
    try {
      const gap = parseFloat(getComputedStyle(side).rowGap) || 0, pad = parseFloat(getComputedStyle(side).paddingTop) * 2 || 0;
      const need = () => [...side.children].reduce((n, c) => n + c.offsetHeight + gap, 0) - gap + pad;
      let f = parseFloat(side.style.zoom) || 1;
      if (keep && need() <= side.clientHeight + 2) return;
      if (!keep) { side.style.zoom = ""; f = 1; }
      let n = need(), h = side.clientHeight;
      if (n > h && h > 0) { f = Math.max(0.35, f * Math.sqrt(h / n)); side.style.zoom = f.toFixed(3); }
      for (let i = 0; i < 8 && need() > side.clientHeight + 2 && f > 0.35; i++) { f -= 0.05; side.style.zoom = f.toFixed(3); }
    } catch {}
  };
  const frNames = () => (window.speechSynthesis?.getVoices() || []).filter((v) => v.lang.startsWith("fr")).map((v) => v.name);
  let lastVL = "";
  const reportVoices = () => { if (viewer || (S?.spkLive && !spk)) return; const l = frNames().slice(0, 40), k = l.join("|"); if (k && k !== lastVL) { lastVL = k; send({ t: "voices", list: l }); } };
  window.__say = say; window.__baisse = (on) => quiet(on); window.__frNames = frNames; window.__started = () => started; window.__ding = () => jingle(true); window.__sndState = () => (!started ? "Son pas encore activé." : !music.single ? "" : music.wa ? "Son iPhone : musique continue." : music.wa === false ? "Son iPhone : mode simple (petite coupure entre deux morceaux)." : ""); window.__phoneSound = phoneSound; window.__sayTest = (n, any) => { if (S && (n || any)) S.vn = n; say("Bonjour, je suis votre présentateur. On joue ?", true); };
  try { reportVoices(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = reportVoices; setTimeout(reportVoices, 1500); setTimeout(reportVoices, 5000); } catch {}
  const perf = () => performance.now();
  let sceneT = 0; // un résultat tombe : la musique s'efface le temps des bruitages, sinon ils sont noyés
  const scene = (sec) => { sceneT = Math.max(sceneT, perf() + sec * 1000); mix(); setTimeout(mix, sec * 1000 + 60); };
  const sceneFin = () => { sceneT = 0; mix(); };
  const mix = () => {
    try { music.els.forEach((e) => { e.muted = off(); }); } catch {}
    try { if (audio) bus().gain.setTargetAtTime(off() ? 0 : (S?.sv?.s ?? 1) * (speaking ? (perf() < sceneT ? 0.55 : 0.3) : 1), audio.currentTime, 0.04); } catch {} // bruitages (fanfare, applaudissements, clacs) : curseur de l'animateur, et baissés pendant la voix
    // volume de la musique constant (réglé par − / + de l'animateur) : plus de hauts et de bas, la voix reste audible par-dessus
    music.level(micro || !S?.music || music.silent || (S.pause && over) ? 0 : (S.sv?.m ?? 1) * 0.4 * (S.mini?.type === "chaise" && S.mini.step === "music" ? 1.75 : 1) * (S.stage === "tirage" && tirT && tirE() < TO + 2000 ? 0.22 : 1) * (perf() < sceneT ? 0.18 : 1) * (S.vol ?? 1) * (visMic ? visVol : !viewer && !spk && S.vids?.length ? S.vmus ?? 0.55 : 1) * (speaking ? (music.single ? 0.14 : 0.06) : 1)); // chaise musicale : la musique est le jeu, elle passe plus fort
  };
  let settled = true, afterLand = null;

  let prev = performance.now();
  const step = (now) => {
    const dt = Math.min(50, now - prev) / 1000; prev = now;
    if (motion === "spin") angle += dt * 9;
    else if (motion === "brake") {
      const k = Math.min(1, (now - t0) / 6000);
      angle = from + (to - from) * (1 - Math.pow(1 - k, 3));
      if (k === 1) { motion = "rest"; settled = true; landed = true; if (S.stage === "photo" && S.cur?.photo && !S.show && !viewer) send({ t: "show", id: S.cur.photo }); jingle(true); announce(); panel(); if (afterLand) { const f = afterLand; afterLand = null; f(); } flash(...({ gage: ["Gage !", ["🎯", "😈"]], bonus: ["Joker !", ["🃏", "✨"]], photo: ["Photo !", ["📸", "✨"]], defi: ["Défi !", ["⚡", "🔥"]], mime: ["Mime !", ["🎭", "✨"]], draw: ["Dessin !", ["✏️", "🎨"]], mini: ["Mini-jeu !", ["🎲", "✨"]], quiz: ["Quiz !", ["🧠", "✨"]], duel: ["Duel !", ["⚡", "🧠"]], grimace: ["Grimace !", ["🤪", "😜"]] }[S.cur?.kind || (S.stage === "mime" ? (S.mime?.draw ? "draw" : "mime") : ["mini", "quiz", "duel", "grimace"].includes(S.stage) ? S.stage : "")] || ["Souvenir !", ["💬", "🤫"]])); }
    }
  };
  setInterval(() => { const now = performance.now(); if (motion === "brake" && now - prev > 700 && now - t0 > 6050) step(now); }, 500); // écran caché ou téléphone lent : l'annonce et la voix partent quand même
  (function loop(now) {
    step(now);
    const seg = Math.floor(angle / SEG);
    if (seg !== lastSeg && motion !== "rest") { lastSeg = seg; pv = -11; wheelClick(); }
    if (!spk) drawWheel(now);
    requestAnimationFrame(loop);
  })(prev);

  // attente sur la télé : photos en bas, aussi grandes que possible ; elles rétrécissent à chaque arrivée, le reste ne bouge pas
  const lobGrid = (st, gr, fl, count) => {
    if (!gr) { gr = Object.assign(document.createElement("div"), { className: "lobgrid", innerHTML: `<div class="chips lobbychips withfaces"></div>` }); st.appendChild(gr); }
    const box = gr.firstElementChild, old = new Map([...box.children].map((e) => [e.dataset.k, e])), more = count - fl.length;
    const L = fl.map((x) => [`${x.p}|${x.f}|${x.n}`, `${x.f ? `<img src="/api/face?r=${code}&p=${x.p}&v=${x.f}" alt="">` : `<i>${esc(x.n.slice(0, 1).toUpperCase())}</i>`}<b>${esc(x.n)}</b>`]);
    if (more > 0) L.push(["more" + more, `<i>+${more}</i><b>autres</b>`]);
    L.forEach(([k, h], i) => { // ceux qui sont déjà là restent en place, seul le nouveau apparaît
      let e = old.get(k); if (e) old.delete(k); else { e = Object.assign(document.createElement("span"), { className: "lp", innerHTML: h }); e.dataset.k = k; }
      if (box.children[i] !== e) box.insertBefore(e, box.children[i] || null);
    });
    old.forEach((e) => e.remove());
    box.classList.toggle("dense", L.length > 24); document.body.dataset.many = L.length > 14 ? "1" : ""; // grande soirée : les photos prennent la moitié de l'écran
    let a = 4, b = 44; // en demi-vh : la plus grande taille qui tient vraiment
    while (a < b) { const m = (a + b + 1) >> 1; box.style.setProperty("--ph", m / 2 + "vh"); if (box.offsetHeight <= gr.clientHeight) a = m; else b = m - 1; }
    box.style.setProperty("--ph", a / 2 + "vh");
  };
  if (!viewer && !spk) { const re = () => { if (S?.stage === "lobby") panel(); else if (S) fitBoard(); }; addEventListener("resize", () => setTimeout(re, 60)); document.fonts?.ready.then(re).catch(() => {}); }

  const fitBoard = () => { // le classement complet prend toute la place libre, sans jamais sortir de l'écran
    const b = header.querySelector(".board.tous"); if (!b || !b.offsetParent) return;
    const land = innerWidth > innerHeight, max = innerHeight * (land ? 0.56 : 0.3); let lo = 8, hi = Math.max(9, Math.round(Math.min(innerHeight * 0.044, innerWidth * (land ? 0.026 : 0.04))));
    while (lo < hi) { const m = (lo + hi + 1) >> 1; b.style.setProperty("--bf", m + "px"); if (b.offsetHeight <= max) lo = m; else hi = m - 1; }
    b.style.setProperty("--bf", lo + "px");
  };
  const alerteTv = (m) => { // l'animateur a rallongé la partie
    document.getElementById("alerte")?.remove(); if (m.stage !== "end") hideWinners();
    const e = Object.assign(document.createElement("div"), { id: "alerte", innerHTML: `<div class="alb"><h1>Alerte !</h1><p>${esc(m.al.why)}</p><strong>+${m.al.n} points à atteindre</strong><small>Nouvel objectif : ${m.al.t} points</small></div>` });
    document.body.append(e); setTimeout(() => e.remove(), 9000);
    if (!viewer) scene(3); if (!viewer) for (let i = 0; i < 6; i++) setTimeout(() => { try { beep(i % 2 ? 620 : 880, 0.32, "square", 0.3); } catch {} }, i * 330);
  };
  let seeK = null, suspK = "", suspT = 0;
  let tirK = "", tirT = 0, tirA = 0, tirL = 0, tirOn = false, tirSrc = null;
  const TO = 10620; // tirage : la ronde accélère (0 à 5 s), plongeon (5 à 7,6 s), suspense (8 à 10,6 s), puis la boîte s'ouvre. Calé sur le bruitage « boite »
  const tirE = () => (tirT ? performance.now() - tirT : 0);
  const tirLance = (m, deja) => { // un nouveau nom vient d'être tiré
    const w = m.tir.win; tirT = performance.now() - (deja ? 20000 : 0); if (deja) return;
    const cle = tirT, la = () => tirT === cle && S?.stage === "tirage";
    if (!son("boite")) drumroll(3); else tirSrc = son.src;
    mix(); setTimeout(mix, TO + 2200);
    setTimeout(() => { if (!la()) return; panel(); if (!viewer) { fanfare(); applause(3); confetti(); } }, TO);
    setTimeout(() => { if (la()) say(`Duel ! ${w.name} contre ${S.name}. Dites quand vous êtes prêts !`); }, TO + 2400);
  };
  const tirBoucle = (now) => { // carrousel : les visages passent devant la boîte, puis derrière
    const z = app.querySelector(".tirz"); if (!z || S?.stage !== "tirage") { tirOn = false; return; }
    requestAnimationFrame(tirBoucle);
    const dt = Math.min(0.05, (now - (tirL || now)) / 1000), out = S.tir?.step === "sorti", T = out ? tirE() / 1000 : 0, H = innerHeight, W = innerWidth; tirL = now;
    tirA += dt * (0.55 + (out ? 6.2 * Math.min(1, T / 4.4) ** 2 : 0));
    const F = z.querySelectorAll(".tf"), n = F.length, rx = Math.min(H * 0.72, W * 0.4), ry = Math.min(H * 0.2, W * 0.16);
    F.forEach((e, i) => {
      const a = tirA + (i * 2 * Math.PI) / n, k = out ? Math.max(0, Math.min(1, (T - 5.35 - i * (1.87 / n)) / 0.55)) : 0, q = 1 - k * k, p = Math.sin(a), s = (0.72 + 0.34 * p) * (1 - 0.9 * k);
      e.style.transform = `translate3d(${(Math.cos(a) * rx * q).toFixed(1)}px,${(p * ry * q - H * 0.16 * Math.sin(k * Math.PI)).toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      e.style.opacity = k >= 1 ? 0 : 1; const zi = p > 0 ? 3 : 1; if (e._z !== zi || !e.style.zIndex) e.style.zIndex = e._z = zi;
    });
    const bo = z.querySelector(".boite"), co = z.querySelector(".couv"), nu = z.querySelector(".nuit"), su = z.querySelector(".sus");
    let r = 0, ech = 1 + 0.02 * Math.sin(now / 320), dy = 0, op = 1;
    if (out) {
      if (T > 5.35 && T < 7.6) ech = 1 + 0.07 * Math.abs(Math.sin(T * 14));
      for (const [d, f] of [[8.25, 5], [9.05, 8], [9.75, 12]]) if (T > d && T < d + 0.55) { const g = f * (1 - (T - d) / 0.55); r = Math.sin(T * 62) * g; ech = 1 + 0.012 * g; }
      const ouv = Math.max(0, Math.min(1, (T - 10.5) / 0.22)); co.style.transform = `translate(0,${-46 * ouv}px) rotate(${58 * ouv}deg)`;
      const tb = Math.max(0, Math.min(1, (T - 10.75) / 0.45)); dy = tb * tb * H * 0.7; op = 1 - tb;
      nu.style.opacity = T < 5.3 ? 0 : T < 10.5 ? Math.min(0.8, (T - 5.3) / 3) : Math.max(0, 0.8 - (T - 10.5) * 4);
      su.style.opacity = T > 8 && T < 10.5 ? 1 : 0;
    } else { co.style.transform = ""; nu.style.opacity = su.style.opacity = 0; }
    bo.style.transform = `translate3d(0,${dy.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${ech.toFixed(3)})`; bo.style.opacity = op;
  };
  const tirTv = (s) => {
    const t = s.tir, l = t.faces || [], w = t.win, fini = t.step === "sorti" && w && tirE() >= TO - 40;
    if (!tirOn) { tirOn = true; tirL = 0; requestAnimationFrame(tirBoucle); }
    return `<div class="tir"><span class="tag">⚡ Qui va défier ${esc(s.name)} ?</span><div class="tirz"><div class="ronde">${l.map((x) => `<div class="tf">${av(x.n, x.p, x.f)}</div>`).join("")}</div><div class="nuit"></div>
      ${BOITE}
      <div class="sus">Et c'est…</div>
      ${fini ? `<div class="gagne">${av(w.name, w.pid, w.face, "vx")}<div class="bn"><p>C'est toi !</p><h1 class="${lenCls(w.name, 9, 15)}">${esc(w.name)}</h1></div></div>` : ""}</div></div>`;
  };
  let trioK = "", trioT = 0;
  const trioTv = (c) => { // 3 photos, dévoilées l'une après l'autre
    const k = c.photos.map((p) => p.id).join(), n = c.photos.length, D = 4500; // chaque photo passe en grand, puis toutes ensemble
    if (k !== trioK) { trioK = k; trioT = Date.now() + 900; if (n > 1) setTimeout(() => { if (trioK === k && S?.stage === "photo") panel(); }, 930 + n * D); for (let i = 0; i < n; i++) setTimeout(() => { if (trioK === k && S?.stage === "photo") { panel(); if (!viewer) { whoosh(); if (i === n - 1) setTimeout(() => { fanfare(); confetti(); }, 500); } } }, 920 + i * D); }
    const vu = Math.floor((Date.now() - trioT) / D), fin = vu >= n || n === 1 && vu >= 0;
    if (vu < 0) return `<span class="tag">📸 Photo mystère</span><div class="trio n1"><figure class="cachee"><b>?</b></figure></div>`;
    return `<span class="tag">📸 ${n > 1 && fin ? "Photos mystère" : `Photo mystère${n > 1 ? ` ${vu + 1} sur ${n}` : ""}`}</span><div class="trio n${fin ? n : 1}" data-k="${fin ? "fin" : vu}">${c.photos.filter((_, i) => fin || i === vu).map((p) => `<figure class="vue"><img src="${viewer ? (akey ? picUrl(code, akey, p.id) : `/api/album?r=${code}&id=${p.id}&t=${encodeURIComponent(store.get("btr-token") || "")}`) : picUrl(code, key, p.id)}" alt=""><figcaption>${esc(p.name)}</figcaption></figure>`).join("")}</div>`;
  };
  const ptsX = (s, n) => `<div class="ptsx ${n > 0 ? "plus" : "moins"}">${n > 0 ? "+" : "−"}${Math.abs(n)} point${Math.abs(n) > 1 ? "s" : ""} pour ${esc(s.name)}</div>`;
  const lenTxt = (t) => { const n = String(t || "").length; return n < 60 ? "t1" : n < 120 ? "t2" : n < 180 ? "t3" : "t4"; }; // plus le texte est court, plus il est gros
  const verdict = (ok) => `<svg class="vd ${ok ? "ok" : "ko"}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47"/><path d="${ok ? "M27 52l16 17 31-36" : "M32 32l36 36M68 32L32 68"}"/></svg>`;
  const verdMs = (r) => (r?.bonus ? 4200 : 2200); // durée du suspense avant le verdict, calée sur les bruitages « joker » et « suspense »
  let ptsAv = null, ptsT = 0, ptsPas = 300, revSrc = []; // le score monte ou descend point par point, sous les yeux de tous
  const ptsVu = (s) => { if (ptsAv == null || ptsAv === s.score) return s.score; const k = Math.max(0, Math.floor((perf() - ptsT) / ptsPas) + 1), d = s.score - ptsAv; return ptsAv + Math.sign(d) * Math.min(Math.abs(d), k); };
  const jauge = (s) => { const v = ptsVu(s), d = ptsAv == null ? 0 : s.score - ptsAv; return `<div class="jauge ${d < 0 ? "bas" : "haut"}"><span>Score</span><b data-v="${v}" class="${v !== s.score || !d ? "" : "fin"}">${v}</b><small>/ ${s.target}</small></div>`; };
  const pluie = (n, bas) => { for (let i = 0; i < n; i++) { const e = Object.assign(document.createElement("div"), { className: "ptv " + (bas ? "bas" : "haut"), textContent: bas ? "−1" : "+1" }); e.style.left = 12 + ((i * 37) % 76) + "%"; e.style.animationDelay = i * ptsPas + "ms"; document.body.append(e); setTimeout(() => e.remove(), i * ptsPas + 1900); } };
  const revele = (m, r, good, av) => { // la scène complète du résultat : suspense, verdict, puis les points un par un
    const ms = GROUP(m) ? 1600 : verdMs(r), cle = m.spins + "|" + m.stage, la = () => S?.stage === "reveal" && S.spins + "|" + S.stage === cle, malus = r.bonus === "malus", d = GROUP(m) ? 0 : m.score - av;
    ptsAv = GROUP(m) ? null : av; ptsPas = Math.min(300, 1800 / Math.max(1, Math.abs(d))); ptsT = perf() + ms + (malus ? 1750 : 900) + 120;
    scene(ms / 1000 + (malus ? 5 : 4.2)); revSrc = [];
    if (son(GROUP(m) ? "roulement" : r.bonus ? "joker" : "suspense")) revSrc.push(son.src); else drumroll(ms / 1000);
    if (GROUP(m)) flash("Alors… ?", ["🥁"]);
    setTimeout(() => {
      if (!la()) return;
      const nom = malus ? "piege" : good ? "gagne" : "perdu"; if (son(nom)) revSrc.push(son.src); else if (good) { fanfare(); applause(); } else { sonBuzz(); setTimeout(sadTrombone, 550); }
      if (good) confetti();
      if (GROUP(m) || r.bonus === "all") flash(r.bonus ? (good ? "Bonus !" : "Piégé !") : r.bank ? (good ? "Bravo !" : "Raté !") : good ? "Démasqué !" : "Raté !", good ? ["🎉", "👏"] : ["🙈", "😂"]);
      if (malus) { const e = Object.assign(document.createElement("div"), { className: "alarme" }); document.body.append(e); setTimeout(() => e.remove(), 1700); }
      if (d) setTimeout(() => { if (!la()) return; pluie(Math.abs(d), d < 0); for (let i = 0; i < Math.abs(d); i++) setTimeout(() => { if (!la()) return; panel(); if (!viewer) son(d < 0 ? "perte" : "trouve", { v: 0.9, r: d < 0 ? 1 - i * 0.03 : 1 + i * 0.05 }); }, i * ptsPas + 20); }, malus ? 1870 : 1020);
    }, ms);
    setTimeout(() => { if (la() && r.bonus !== "malus" && !(r.bonus === "gift" && r.n !== 2)) say(r.bonus === "gift" ? "Cadeau ! Deux points de plus !" : r.bonus ? "Gage collectif pour tous les invités !" : r.bank ? (good ? "Gage réussi, bravo !" : "Gage raté !") : good ? `Démasqué ! C'était ${r.author} !` : "Raté ! Le mystère reste entier."); }, ms + 1700);
  };
  const suspens = (c) => { const k = (c.id || c.text || "") + "|" + S.spins; if (k !== suspK) { suspK = k; suspT = Date.now() + verdMs(c.result); setTimeout(() => S?.stage === "reveal" && panel(), verdMs(c.result) + 40); } return suspT; };
  function panel() {
    const s = S, c = s.cur;
    if (viewer && Q.get("v")) { // l'écran de la télé affiché sur le téléphone d'un invité : dès qu'une épreuve commence, on le ramène sur SON jeu (sinon il ne peut pas répondre)
      const k = s.stage + "|" + (s.mini?.kind || "") + "|" + (s.mini?.step || "") + (s.mini?.rd ?? "") + "|" + (s.duel?.step || "");
      if (k !== seeK) { const first = seeK === null; seeK = k; if (!first && !["idle", "spinning", "lobby", "end", "bonus"].includes(s.stage)) { try { if (window.top !== window.self) window.top.document.getElementById("seeov")?.remove(); else location.href = `/?r=${code}`; } catch {} } }
    }
    initial = turnName(s).slice(0, 1).toUpperCase();
    const fid = GROUP(s) ? (s.turn?.face ? `${s.turn.pid}:${s.turn.face}` : 0) : s.photo;
    if (fid !== faceId) {
      faceId = fid;
      const src = !fid ? null : GROUP(s) ? `/api/face?r=${code}&p=${s.turn.pid}&v=${s.turn.face}` : `/api/photo?r=${code}&v=${s.photo}`;
      face = src ? Object.assign(new Image(), { src }) : null;
    }
    if (host === document.getElementById("app") || !document.body.classList.contains("combo")) decor(s);
    patch(header, `<h1 class="sign">${GROUP(s) || s.stage === "lobby" ? esc(titleOf(s)) : "Objectif champagne"}</h1><div class="scorebox">${GROUP(s) ? `<span class="goal">Premier à ${s.target} points</span>${s.stage === "lobby" ? "" : boardHtml(s, !viewer)}` : `<span class="goal">${s.score} / ${s.target} points${s.joker ? " · 1 joker" : ""}</span>${bottle(s)}`}</div>`);
    if (!viewer) { fitBoard(); requestAnimationFrame(fitBoard); }
    let h = "";
    document.body.classList.toggle("lobbyon", s.stage === "lobby");
    { // attente : plus il y a de joueurs, plus le logo rétrécit et plus leurs photos prennent la place
      const st = app.querySelector(".stage"), fl = s.stage === "lobby" && s.lobp ? s.lobp : [], n = fl.length;
      let gr = st?.querySelector(".lobgrid");
      if (!st || n < (viewer ? 3 : 1)) { gr?.remove(); document.body.dataset.lobn = ""; }
      else if (!viewer) lobGrid(st, gr, fl, s.count);
      else {
        document.body.dataset.lobn = n <= 5 ? "s" : n <= 12 ? "m" : n <= 24 ? "l" : "xl";
        if (!gr) { gr = document.createElement("div"); gr.className = "lobgrid"; st.appendChild(gr); }
        let ph = 22; { // plus grandes photos possibles sans rien couper, quel que soit le nombre de joueurs
          const m = Math.min(n, 60), W = innerWidth * 0.92 / innerHeight * 100, H = innerWidth > innerHeight ? 31 : 29;
          while (ph > 3 && Math.ceil(m / Math.max(1, Math.floor(W / (ph * 1.42 + 1.2)))) * (ph + Math.max(2.4, ph * 0.22) * 1.15 + 2.2) > H) ph -= 0.5; }
        const html = `<div class="chips lobbychips withfaces" style="--ph:${ph}vh">${fl.slice(0, 60).map((x) => `<span class="lp">${x.f ? `<img src="/api/face?r=${code}&p=${x.p}&v=${x.f}" alt="">` : `<i>${esc(x.n.slice(0, 1).toUpperCase())}</i>`}<b>${esc(x.n)}</b></span>`).join("")}</div>`;
        if (gr.dataset.h !== html) { gr.dataset.h = html; gr.innerHTML = html; }
      }
    } // avant le départ : le logo en très grand, la roue reste une surprise
    if (viewer && s.stage === "lobby") h = `<h2>⏳ En attente du lancement</h2><p>${s.count} joueur(s) · ${GROUP(s) ? "chacun pour soi ou en équipe" : "la partie va commencer"}</p>`;
    else if (s.stage === "lobby") h = `<h2>${s.bankOnly ? "Rejoins la partie" : "Scanne et balance !"}</h2><div class="qrrow"><div class="qr">${qr(link)}</div><div class="qrinfo"><p>Scanne, ou tape le code</p><div class="code">${code}</div>
      <p>${s.bankOnly ? `<b>${s.count} joueur${s.count > 1 ? "s" : ""}</b> sur le plateau` : `<b>${s.count} invité${s.count > 1 ? "s" : ""}</b> · ${s.total} surprise${s.total > 1 ? "s" : ""}`}</p></div></div>${s.teams ? `<div class="chips">${s.board.map((t) => `<span style="border-color:${t.color}">${t.ico} ${t.name} · ${t.n}</span>`).join("")}</div>` : ""}${lobbyChips(s)}${GROUP(s) ? "" : `<p class="votetv">📱 Gardez votre téléphone : vos votes décident !</p>`}${s.aKey ? `<div class="amini"><p>🎤 Pas encore d'animateur ? Scanne ici avec le téléphone qui pilote :</p><div class="qr small">${qr(`${link}&a=${s.aKey}`)}</div><button class="alt" id="meboss">📱 C'est moi l'animateur</button></div>` : ""}<small class="tvver">v${APP_VERSION}</small>`;
    else if (s.stage === "spinning") h = `<div class="bn"><p>${esc(turnName(s))}</p><h1>Appuie sur STOP !</h1></div>`;
    else if (!settled) h = `<div class="bn"><p>${esc(turnName(s))}</p><h1>La roue ralentit…</h1></div>`;
    else if (s.stage === "idle") h = `<div class="bn"><p>${GROUP(s) && s.turn ? (s.turn.teamName ? `Au tour de l'équipe ${esc(s.turn.teamName.replace(/^\S+ /, ""))}` : "Au tour de") : fete(s)}</p><h1 class="${lenCls(GROUP(s) && s.turn ? s.turn.name : s.name, 9, 14)}">${esc(GROUP(s) && s.turn ? s.turn.name : s.name)}</h1></div>${GROUP(s) ? "" : `<p class="accr">${accroche(s)}</p>`}<p class="dec">${s.minis ? "La roue choisit le jeu !" : s.bankOnly ? `${progTxt(s.content).length < 26 ? progTxt(s.content) + " : la roue décide !" : "La roue décide !"}` : s.left ? `${s.left} surprise${s.left > 1 ? "s" : ""} d'invités restante${s.left > 1 ? "s" : ""}` : "Place aux gages surprise de la maison !"}</p>${viewer || GROUP(s) ? "" : `<div class="joinrow"><div class="qr small">${qr(link)}</div><p>Encore des choses à balancer ?<br><b>${code}</b></p></div>`}`;
    else if (s.stage === "grimace" && s.grim) h = s.grim.step === "done"
      ? `<span class="tag">🤪 Quelle grimace !</span>${s.grim.hasPic ? `<img class="grimimg" src="/api/grim?r=${code}&p=${s.grim.pid}&v=${s.grim.v}" alt="">` : `<div class="bigico">😜</div>`}<h2>${esc(s.grim.name)} · +1 point</h2>`
      : `<span class="tag">🤪 Grimace !</span><h2>${esc(s.grim.name)}, fais la plus belle grimace de ta vie !</h2><p>Photo sur ton téléphone : 1 point dans tous les cas, et elle s'affiche en grand ici.</p>`;
    else if (s.stage === "tirage" && s.tir) h = tirTv(s);
    else if (s.stage === "photo") h = c.photos ? trioTv(c) : `<div class="author">📸 Photo mystère !</div><h2>Regardez l'écran…</h2>`;
    else if (s.stage === "bonus") h = `<div class="author">🃏 JOKER !</div><h2>${s.bankOnly ? esc(turnName(s)) + " choisit…" : "L'animateur choisit…"}</h2>`;
    else if (s.stage === "reveal" && !GROUP(s) && Date.now() < suspens(c)) h = c.result.bonus ? `<div class="jok"><span class="tag">🃏 Joker pour ${esc(s.name)}</span><h1>Cadeau… ou piège ?</h1><div class="jokb">${BOITE}</div></div>` : `<div class="susp">Alors…</div>`; // le verdict ne s'affiche qu'après le roulement de tambour
    else if (s.stage === "vote" && c.by) h = `<div class="gby"><div class="gbf">${av(c.by.name, c.by.pid, c.by.face, "vx")}<b>${esc(c.by.name)}</b></div><div class="gbt"><span class="tag">🎯 Le gage ${de(esc(prenom(c.by.name)))}</span><div class="card"><div class="quote ${lenTxt(c.text)}">${esc(c.text)}</div></div>${s.gt ? `<div class="mimetimer" id="gt"></div>` : ""}${barres(c)}<p>À vos téléphones, la majorité décide ! ${c.votes} vote${c.votes > 1 ? "s" : ""} sur ${c.nv}</p></div></div>`;
    else if (s.stage === "vote") h = `<span class="tag">🎯 Gage</span>${s.gt ? `<div class="mimetimer" id="gt"></div>` : ""}<div class="card"><div class="quote ${lenTxt(c.text)}">${esc(c.text)}</div></div>${barres(c)}<p>Votez sur vos téléphones : ${c.votes} vote${c.votes > 1 ? "s" : ""} sur ${c.nv}</p>`;
    else if (s.stage === "guess") h = `${c.gage ? `<p>Gage ${c.gage.ok ? "réussi ✅" : "raté ❌"} (${c.gage.yes} 👍 · ${c.gage.no} 👎)</p>` : `<span class="tag">💬 Rencontre ou souvenir</span>`}<div class="card"><div class="quote ${lenTxt(c.text)}">« ${esc(c.text)} »</div></div><h2>Qui a écrit ça ?</h2>`;
    else if (s.stage === "reveal" && c.result.bonus) h = c.result.bonus === "gift" ? `<div class="verd">${verdict(true)}<div class="bn"><p>Joker !</p><h1>Cadeau !</h1>${ptsX(s, c.result.n || 2)}${jauge(s)}</div></div>` : c.result.bonus === "malus" ? `<div class="verd piege">${verdict(false)}<div class="bn malus"><p>Piégé !</p><h1 class="xs">${esc(c.result.text)}</h1>${ptsX(s, -c.result.n)}${jauge(s)}</div></div>` : `<span class="tag">🙌 Gage collectif : tout le monde !</span><div class="card"><div class="quote ${lenTxt(c.result.text)}">${esc(c.result.text || `Une chanson pour ${turnName(s)} !`)}</div></div>`;
    else if (s.stage === "reveal" && c.result.bank) h = GROUP(s) ? `<div class="author">${c.result.ok ? "✅ Gage réussi !" : "❌ Gage raté"}</div>` : `<div class="verd">${verdict(c.result.ok)}<div class="bn"><h1>${c.result.ok ? "Gage réussi !" : "Gage raté !"}</h1>${ptsX(s, c.result.ok ? 2 : -1)}${jauge(s)}</div></div>${c.gage ? barres({ ov: c.gage.yes, votes: c.gage.yes + c.gage.no }) : ""}`;
    else if (s.stage === "reveal") h = c.result.ok
      ? `<div class="verd"><div class="vface">${av(c.result.author, c.result.pid, c.result.face, "vx")}${verdict(true)}</div><div class="bn"><p>Bonne réponse !</p><h1 class="${lenCls(c.result.author, 9, 15)}">${esc(c.result.author)}</h1>${ptsX(s, 3)}${jauge(s)}</div></div>`
      : `<div class="verd">${verdict(false)}<div class="bn"><p>${c.result.said ? `Ce n'était pas ${esc(c.result.said)}` : "Le mystère reste entier"}</p><h1>Erreur !</h1>${ptsX(s, -1)}${jauge(s)}</div></div>`;
    else if (s.stage === "duel" && s.duel.step === "ready") h = `<span class="tag">⚡ ${esc(s.duel.aName)} contre ${esc(s.duel.oppName)}</span><h2>Prêts ?</h2><p>Dès le top départ, la question s'affiche : buzzez le plus vite possible !</p>`;
    else if (s.stage === "duel") {
      const d = s.duel, nm = (w) => (w === "x" ? d.aName : d.oppName);
      h = `<span class="tag">${esc(d.aName)} contre ${esc(d.oppName)}</span>${qTv(d.q)}${d.choices.length ? ansTv(d.choices, d.removed, d.step === "done" ? d.good : null) : d.step === "answer" ? `<p>${d.mode === "type" ? "Réponse écrite sur le téléphone" : d.mode === "qcm" ? "Choisit parmi les 4 réponses, visibles seulement sur son téléphone" : "La réponse se donne sur le téléphone"}</p>` : ""}${d.hint ? `<div class="hintbox">${esc(d.hint)}</div>` : ""}`;
      if (d.step === "buzz") h += `<h2>Buzzez !</h2>`;
      else if (d.step === "answer") h += ltv(nm(d.who), d.tried.length ? "a la main" : `a buzzé en ${(d.ms / 1000).toFixed(2).replace(".", ",")} s`);
      else h += d.win ? ltv(nm(d.win), `gagne ! Réponse : ${esc(d.good)}`) : `<h2>Personne n'a trouvé</h2><p>Réponse : ${esc(d.good)}</p>`;
    } else if (s.stage === "quiz" && s.quiz.step === "ready") {
      h = `<span class="tag">${quizTitle(s.quiz, turnName(s))}</span>${av(turnName(s), s.turn?.pid, s.turn?.face, "xl")}<h2>${esc(turnName(s))}, tu es prêt ?</h2><p>${s.quiz.eq ? (s.quiz.solo ? "Question pour toute ton équipe : 20 s pour vous mettre d'accord. Le capitaine donne la réponse." : `Capitaines : ${(s.quiz.caps || []).map((x) => esc(prenom(x))).join(" contre ")}. Un seul essai par équipe !`) : s.quiz.solo ? "Dès le top départ, la question s'affiche : seul(e) face à la question, 10 s pour répondre !" : "Dès le top départ, la question s'affiche : buzzez le plus vite possible !"}</p>`;
    } else if (s.stage === "quiz") {
      const d = s.quiz;
      h = `<span class="tag">${quizTitle(d, turnName(s))} · ${CATS[d.cat] || esc(d.cat)}</span>${qTv(d.q)}${d.choices.length ? ansTv(d.choices, d.removed, d.step === "done" ? d.good : null) : d.step === "answer" ? `<p>${d.mode === "type" ? "Réponse écrite sur le téléphone" : d.mode === "qcm" ? "Choisit parmi les 4 réponses, visibles seulement sur son téléphone" : "La réponse se donne sur le téléphone"}</p>` : ""}${d.hint && d.step !== "done" ? `<div class="hintbox">${esc(d.hint)}</div>` : ""}`;
      if (d.step === "buzz") h += `<h2 id="bzt" data-l="${d.dans > 0 ? 1 : 0}">${d.dans > 0 ? `📖 Lisez la question… <b>${Math.ceil(d.dans / 1000)}</b>` : "Buzzez !"}</h2>${d.tried.length && !d.out?.length ? `<p class="sub">Déjà essayé : ${d.tried.map(esc).join(", ")}</p>` : ""}${d.locked?.length ? `<p class="sub">${d.locked.map(esc).join(", ")} passe${d.locked.length > 1 ? "nt" : ""} cette question</p>` : ""}${d.out?.length ? `<p class="sub">Raté pour l'équipe ${d.out.map(esc).join(", ")} : aux adversaires de répondre !</p>` : ""}`;
      else if (d.step === "answer") h += ltv(d.who, d.solo ? (d.eq ? `répond pour l'équipe ${esc(d.eqn)}` : "répond seul(e)") : d.tried.length ? "tente sa chance" : `a buzzé en ${(d.ms / 1000).toFixed(2).replace(".", ",")} s`, d.wp, d.wf, rond("qt"));
      else h += d.win ? ltv(d.win, `Bonne réponse : ${esc(d.good)}${d.we ? ` · +${d.gain} pour l'équipe ${esc(d.we)}` : ""}`, d.wp, d.wf) : `<h2>${d.solo ? "Raté !" : "Personne n'a trouvé"}</h2><p>Réponse : ${esc(d.good)}</p>`;
    } else if (s.stage === "mini") {
      const d = s.mini;
      h = `<span class="tag">${miniT(d)}</span>`;
      if (d.step === "ready") h += `<h2${d.chal || d.auto ? " hidden" : ""}>${d.chal ? "" : d.type === "fight" ? esc(d.a) + " 🥊 " + esc(d.b) : d.type === "calc" ? esc(d.a) + " " + ({ quiz: "❓", vf: "⚡" }[d.kind] || "🧮") + " " + esc(d.b) : d.type === "game" ? esc(d.a) + " ⚔️ " + esc(d.b) : esc(d.turnName)}</h2>${d.chal || d.auto ? `<div class="vs"><div>${av(d.a, d.aPid, d.aFace, "xl")}<b>${esc(d.a)}</b></div><h1 class="df">${d.chal ? "Défi !" : "Duel !"}</h1><div>${av(d.b, d.bPid, d.bFace, "xl")}<b>${esc(d.b)}</b></div></div><div class="eprow">${eprLogo(eprKey(d))}<div><b>${EPR[eprKey(d)][0]}${eprKey(d) === "calc" ? " · niveau " + esc(d.lvl) : ""}</b><span>${d.type === "fight" ? "" : EPR[eprKey(d)][2]}</span></div></div>` : ""}<p${(d.chal || d.auto) && d.type !== "fight" ? " hidden" : ""}>${{ calc: { quiz: "5 questions, chacun sur son écran, 20 s maximum par question. Celui qui a le plus de bonnes réponses gagne +2, le perdant perd 2 points !", vf: "5 phrases, chacun sur son écran, 10 s maximum par phrase. Celui qui a le plus de bonnes réponses gagne +2, le perdant perd 2 points !" }[d.kind] || "5 calculs : le plus rapide marque. Le meilleur gagne +2, le perdant perd 2 points !", game: GAMEHOW[d.kind], vf: "Vrai ou faux ? Répondez en 10 secondes sur vos téléphones !", chaise: "La musique va s'arrêter d'un coup : le premier à buzzer gagne !", pred: "Les autres parient : va-t-il trouver la réponse ?", dicton: "Des mots manquent dans le dicton : écris-les vite sur ton téléphone ! Le plus rapide gagne +2, les autres bonnes réponses +1.", fight: esc(d.text) }[d.type] || ""}</p>`;
      else if (d.type === "bac") h += d.step === "play" ? `<div class="bacletter big">${esc(d.letter)}</div><div class="dictbig">${esc(d.cat)}</div>${miniTimer}<p>${d.answered}/${d.total} ont répondu</p><div class="dsays live">${(d.says || []).map((r) => `<div class="dsay ${r.ok ? "ok" : "ko"}"><b>${esc(r.name)}</b><span>${r.ok ? "✅" : "❌"} « ${esc(r.a)} »${r.ok ? "" : r.bad === "lettre" ? " · pas la bonne lettre" : r.bad === "court" ? " · trop court" : r.bad === "invalide" ? " · mot invalide" : r.bad === "doublon" ? " · déjà dit" : ""}</span></div>`).join("")}</div>` : `<div class="bacletter">${esc(d.letter)}</div><div class="dictbig">${esc(d.cat)}</div><div class="dsays">${(d.res || []).map((r) => `<div class="dsay ${r.rej ? "ko" : "ok"}"><b>${esc(r.name)}</b><span>${r.rej ? "❌" : "✅"} « ${esc(r.w)} » · ${(r.ms / 1000).toFixed(1)} s${r.rej || !r.pts ? "" : " · " + pEq(r)}</span></div>`).join("") || "<p>Personne n'a trouvé 😅</p>"}</div>`;
      else if (d.type === "dicton") h += d.step === "play" ? `<div class="dictbig${d.text.length > 48 ? " dl" : ""}">${esc(d.text)}</div>${miniTimer}<p>${d.nb} mot${d.nb > 1 ? "s" : ""} à retrouver · ${d.answered}/${d.total} ont trouvé</p>` : `<div class="dictbig${d.full.length > 48 ? " dl" : ""}">${esc(d.full)}</div><p>${(d.res || []).map((r) => "✅ " + esc(r.name) + " (" + (r.ms / 1000).toFixed(1) + " s)" + (r.pts ? " " + pEq(r) : "")).join(" · ") || `Personne n'a ${d.nb > 1 ? "tout " : ""}trouvé 😅`}</p>${(d.says || []).length ? `<div class="dsays">${d.says.map((r) => `<div class="dsay ${r.ok ? "ok" : "ko"}"><b>${esc(r.name)}${!r.ok && r.nf ? ` · ${r.nf} bon${r.nf > 1 ? "s" : ""} sur ${d.nb}` : ""}</b><span>${r.ok ? "✅" : r.nf ? "🟡" : "❌"} « ${esc(r.a)} »</span></div>`).join("")}</div>` : ""}`;
      else if (d.type === "vf") h += d.step === "play" ? `<div class="card"><div class="quote">${esc(d.text)}</div></div>${rond("mit")}<p>${d.answered}/${d.total} ont répondu</p>` : `<div class="card"><div class="quote">${esc(d.text)}</div></div><div class="author">${d.truth ? "VRAI" : "FAUX"}</div><p>${(d.res || []).map((r) => (r.ok ? "✅ " : "❌ ") + esc(r.name) + " (" + (r.a ? "VRAI" : "FAUX") + ")" + (r.pts ? " " + pEq(r) : "")).join(" · ") || "Personne n'a répondu"}</p>`;
      else if (d.type === "game") h += gameTv(d);
      else if (d.type === "calc" && d.vfd) h += vfdUi(d, true);
      else if (d.type === "calc") h += scoreVs(d) + (d.step === "play" ? `<p>${d.o ? "Question" : "Calcul"} ${d.cur + 1} / ${d.n}</p><div class="calcq${d.o ? " txt" : ""}">${esc(d.q)}</div>${d.o ? `${ansTv(d.o)}` : ""}${miniTimer}${d.prev ? `<p>Avant : ${d.kind && d.kind !== "calc" ? "" : esc(d.prev.t) + " = "}${esc(String(d.prev.v))} · ${d.prev.who ? "✅ " + esc(d.prev.who) : "personne"}</p>` : ""}` : `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div><p>${d.win !== "tie" ? esc(d.win) + " +2 · " + esc(d.lose) + " −2" : "Personne ne perd de points"}</p>`);
      else if (d.type === "chaise") h += d.step === "music" ? `<div class="author">🎵 Ne buzzez pas…</div><p>${d.out.length ? "Faux départ : " + d.out.map(esc).join(", ") : "Attendez l'arrêt de la musique !"}</p>` : d.step === "buzz" ? `<div class="author">🛑 BUZZEZ !</div>${miniTimer}` : d.win ? `<div class="author">🏆 ${esc(d.win)}</div><p>+1 · ${(d.ms / 1000).toFixed(2)} s</p>` : `<div class="author">Personne !</div>`;
      else if (d.type === "pred") h += d.step === "bet" ? `<h2>${esc(d.turnName)} va-t-il trouver ?</h2><div class="card"><div class="quote">${esc(d.q)}</div></div>${miniTimer}<p>${d.bets}/${d.total} paris</p>` : d.step === "answer" ? `<h2>${esc(d.turnName)} répond…</h2><div class="card"><div class="quote">${esc(d.q)}</div></div>${miniTimer}<p>${d.choices.map(esc).join(" · ")}</p>` : `<div class="card"><div class="quote">${esc(d.q)}</div></div><div class="author">${d.ok ? "✅ " + esc(d.turnName) + " a trouvé !" : "❌ Raté !"}</div><p>Réponse : ${esc(d.good)}</p><p>${(d.list || []).filter((r) => r.right).map((r) => esc(r.name)).join(" · ") ? "Bons pronostics : " + (d.list || []).filter((r) => r.right).map((r) => esc(r.name)).join(" · ") : "Aucun bon pari"}</p>`;
      else h += `<div class="card"><div class="quote">${esc(d.text)}</div></div>` + (d.step === "play" ? `<p>En piste : ${esc(d.a)} et ${esc(d.b)} !</p>${d.chal ? miniTimer : ""}` : d.step === "vote" ? `<div class="author">🗳️ Votez !</div><p>Qui a gagné entre ${esc(d.a)} et ${esc(d.b)} ? (${d.nv}/${d.tv} votes)</p>${miniTimer}` : `<div class="author">${d.win === "tie" ? "🤝 Égalité" : "🏆 " + esc(d.win)}</div>`);
    } else if (s.stage === "mime") {
      const d = s.mime, fl = d.found || [];
      h = `<span class="tag">${d.draw ? "✏️ Dessine, c'est gagné !" : "🎭 Mime · " + esc(d.cat)}</span><h2>${esc(d.mimer)} ${d.draw ? "dessine" : "mime"} !</h2>`;
      if (d.step === "ready") h += `<p>Dès qu'il est prêt, c'est parti : ${d.draw ? durTxt(d.tot) : "1 minute"} au chrono${d.draw && d.lv === "h" ? " · 🔥 dessin difficile" : ""}. ${d.eq ? mimeQui(d) + "." : "Les autres écrivent leur réponse sur leur téléphone !"}</p>`;
      else if (d.step === "play") h += `<div class="mimetimer" id="mt"></div>${d.draw ? padHtml(false, true) : ""}<p${d.eq?.vol ? ' class="volbar"' : ""}>${mimeQui(d)}</p>${fl.length ? `<p>✅ ${fl.map((f) => esc(f.name)).join(" · ")}</p>` : ""}${d.half?.length ? `<p>🧩 ${d.half.map(esc).join(" · ")} : une partie trouvée, cherche le reste !</p>` : ""}`;
      else h += `<div class="quote">${esc(d.word)}</div>${d.eq?.vole ? `<div class="author">🔥 Réponse volée !</div>` : ""}${fl.length ? fl.map((f) => `<p>✅ ${esc(f.name)} · ${pEq(f)}</p>`).join("") : `<div class="author">Personne !</div>`}`;
    } else if (GROUP(s)) h = `<div class="author">${esc(s.winner?.name || "Fin de partie")} gagne !</div>
      <div class="card"><div class="quote">Les perdants : un gage collectif choisi par l'animateur !</div></div>
      ${s.board.filter((t) => !t.more).map((t, i) => `<div>${["🥇", "🥈", "🥉", "4️⃣"][i] || ""} ${t.ico || ""} ${esc(t.name)} · ${t.score ?? t.pts} pt(s)</div>`).join("")}<button onclick="location.href='/'">Nouvelle partie</button>`;
    else h = `<div class="author">${s.score >= s.target ? `🏆 ${esc(s.name)} gagne !` : "Fin de partie"}</div>
      <div class="card"><div class="quote">${s.score >= s.target ? "Gage collectif pour les invités : haie d'honneur et chanson !" : `Gage final pour ${esc(s.name)} : un discours en l'honneur des invités !`}</div></div>
      ${s.top.length ? `<h2>Les meilleurs piégeurs</h2>${s.top.map((p, i) => `<div>${["🥇", "🥈", "🥉"][i]} ${esc(p.name)} · ${p.pts} pt(s)</div>`).join("")}` : ""}<button onclick="location.href='/'">Nouvelle partie</button>`;
    let needFit = side.__f !== `${innerWidth}x${innerHeight}|${s.stage}|${settled}`; side.__f = `${innerWidth}x${innerHeight}|${s.stage}|${settled}`;
    if (side.__h !== h) { // rien n'a changé → on ne reconstruit pas l'écran (sinon ça clignote et ça « saute » à chaque mise à jour)
      side.__h = h;
      const pad0 = side.querySelector("canvas.tvpad");
      patch(side, sobre(h).replace(/(\sid="|url\(#)(k[jsg]|hb\w*|bomb\w*)(?=["\)])/g, "$1tv-$2")); // dégradés propres à la télé : sans télé, la même image existe deux fois dans la page
      const pad1 = side.querySelector("canvas.tvpad"); if (pad1 && pad1 !== pad0) paintPad(pad1);
      needFit = true;
    }
    { // plein écran dès qu'une épreuve commence ; la roue revient pour tourner
      const T = app.querySelector(".tv"), go = !(s.hold > 0) && settled, full = go && (["quiz", "duel", "mini", "mime", "end"].includes(s.stage) || (s.stage === "grimace" && s.grim?.step === "done" && !!s.grim.hasPic) || (!GROUP(s) && ["tirage", "guess", "reveal", "vote", "bonus"].includes(s.stage)) || (s.stage === "photo" && !!c?.photos));
      if (T && T.classList.contains("drawfull") !== full) { needFit = true; for (const ms of [80, 750]) setTimeout(() => fitSide(side), ms); } // on change de mise en page : on recalcule la taille une fois qu'elle est posée
      T?.classList.toggle("tirage", s.stage === "tirage"); T?.classList.toggle("minifull", s.stage === "mini" && s.mini?.step === "play"); T?.classList.toggle("drawfull", full); T?.classList.toggle("dessin", s.stage === "mime" && !!s.mime?.draw && s.mime.step === "play");
    }
    if (needFit) { fitSide(side); setTimeout(() => fitSide(side, true), 600); }
    const mb = side.querySelector("#meboss");
    if (mb) mb.onclick = () => { const u = `${link}&a=${S.aKey}`; const w = window.open(u, "_blank"); if (!w) location.href = u; }; // nouvel onglet : la musique d'attente continue
    const phase = s.stage + settled;
    if (phase !== shown) { shown = phase; side.classList.remove("in"); void side.offsetWidth; side.classList.add("in"); }
  }

  // photos : vignette en bas à droite, galerie à la souris, affichage en grand
  const fab = Object.assign(document.createElement("button"), { className: "tvfab", hidden: true });
  const gallery = Object.assign(document.createElement("div"), { className: "gallery", hidden: true });
  const big = Object.assign(document.createElement("div"), { className: "bigpic", hidden: true });
  document.body.append(fab, gallery, big);
  let slideTimer = null, slideAt = 0, shownPic = null, albKey = "";
  const display = (p) => {
    const id = p?.id || null;
    if (id === shownPic) return;
    shownPic = id; big.hidden = !p;
    if (p) { if (!S.slide) { fanfare(); confetti(); } big.classList.remove("rev"); void big.offsetWidth; big.classList.add("rev"); }
    big.innerHTML = p ? `<img src="${p.face ? `/api/face?r=${code}&p=${p.id.slice(2)}&v=${p.face}` : viewer ? (akey ? picUrl(code, akey, p.id) : `/api/album?r=${code}&id=${p.id}&t=${encodeURIComponent(store.get("btr-token") || "")}`) : picUrl(code, key, p.id)}" alt="">${p.name ? `<p>📸 ${esc(p.name)}</p>` : ""}<span class="shutter">📸</span>` : "";
  };
  const photosTv = (m) => {
    const list = m.album || [], last = list[list.length - 1], sig = list.map((p) => p.id + !!p.seen).join();
    fab.hidden = !list.length || !!viewer;
    if (sig !== albKey) {
      albKey = sig;
      fab.innerHTML = last ? `📸<b>${list.length}</b>` : "";
      // pas encore dévoilée : carte mystère, l'image n'est même pas chargée
      gallery.innerHTML = list.map((p, i) => p.seen ? `<img src="${picUrl(code, key, p.id)}" data-id="${p.id}" loading="lazy" alt="">` : `<button class="mystery" data-id="${p.id}">?<small>${i + 1}</small></button>`).join("");
      if (!list.length) gallery.hidden = true;
    }
    if (m.show || m.slide) gallery.hidden = true;
    if (m.slide && list.length) {
      if (!slideTimer) { const step = () => { const l = S.pause ? S.album.filter((p) => p.seen) : S.album; const p = l[slideAt++ % l.length]; display(p); if (p && !p.seen) send({ t: "seen", id: p.id }); }; step(); slideTimer = setInterval(step, 6000); }
    } else {
      clearInterval(slideTimer); slideTimer = null;
      display(m.showF || list.find((p) => p.id === m.show));
    }
  };
  fab.onclick = () => (gallery.hidden = !gallery.hidden);
  gallery.onclick = (e) => { const id = e.target.closest("[data-id]")?.dataset.id; if (id) send({ t: "show", id }); gallery.hidden = true; };
  big.onclick = () => { if (viewer) big.hidden = true; else send({ t: "show", id: null }); }; // sur un téléphone : on ferme seulement chez soi

  // pause : grand décompte, puis alarme jusqu'à la reprise par l'animateur
  const rest = Object.assign(document.createElement("div"), { className: "pause", hidden: true });
  document.body.append(rest);
  let pauseEnd = 0, over = false, alarm = null;
  const ring = () => [880, 1175, 880, 1175].forEach((f, i) => setTimeout(() => beep(f, 0.22, "square", 0.35), i * 260));
  const tick = () => {
    if (!S?.pause) return;
    const left = pauseEnd - Date.now(), done = left <= 0;
    rest.classList.toggle("mini", !done && !!(S.show || S.slide));
    rest.querySelector("b").textContent = clock(Math.max(0, left));
    rest.querySelector("i").style.width = `${Math.max(0, Math.min(100, (left / S.pause.total) * 100))}%`;
    if (done !== over) {
      over = done;
      rest.classList.toggle("over", done);
      rest.querySelector("h2").textContent = done ? "⏰ On reprend !" : "⏸ Pause";
      rest.querySelector("p").textContent = done ? "Tout le monde revient à la roue !" : "La roue reprend dans…";
      clearInterval(alarm);
      if (done) { ring(); alarm = setInterval(ring, 2500); setTimeout(() => say("La pause est finie ! Tout le monde revient à la roue !"), 1300); if (S.show || S.slide) send({ t: "show", id: null }); }
      mix();
    }
  };
  setInterval(tick, 250);
  // en fond : seulement les photos déjà montrées à l'écran
  let bgAt = 0;
  const backdrop = () => {
    const img = rest.querySelector("figure img"), list = (S?.album || []).filter((p) => p.seen);
    if (!img) return;
    img.hidden = !list.length;
    if (!list.length) return;
    const src = picUrl(code, key, list[bgAt++ % list.length].id);
    if (img.getAttribute("src") === src) return;
    img.src = src; img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
  };
  setInterval(backdrop, 7000);
  const pauseTv = (m) => {
    if (!m.pause) { rest.hidden = true; over = false; clearInterval(alarm); return; }
    pauseEnd = Date.now() + m.pause.left;
    if (rest.hidden) { rest.hidden = false; over = false; rest.className = "pause"; rest.innerHTML = `<figure><img alt="" hidden></figure><h2>⏸ Pause</h2><p>La roue reprend dans…</p><b></b><div><i></i></div>`; backdrop(); }
    tick();
  };

  const announce = () => {
    const c = S?.cur;
    if (!c) return;
    if (c.kind === "photo") say("Une photo mystère !");
    else if (c.kind === "bonus") say("Joker ! L'animateur choisit la suite.");
    else if (c.kind === "gage") say(`Gage ! ${c.text}`);
    else say(c.text ? `Un souvenir ! ${c.text} . Mais qui a écrit ça ?` : "Un souvenir ! Mais à qui est-il ?");
  };

  // joueurs à distance : l'appareil qui joue le son leur dit quel morceau passe et à quelle seconde ; eux le rejouent au même endroit
  let moi = "", mene = false; // à distance : « mene » = plus aucun appareil principal ne joue, c'est ce téléphone qui choisit la musique
  const musDit = () => { if (!S?.dist || !started || (dist && !mene) || viewer || off()) return; const t = music.now, p = music.silent || !music.live ? -1 : music.pos; if ((loc || dist) && window.__sonAvance === false) return; send({ t: "mus", on: p >= 0 && !!t, u: t?.url || "", ti: t?.title || "", ar: t?.artist || "", p: Math.max(0, p), nx: music.tracks[music.i % (music.tracks.length || 1)]?.url || "" }); };
  if (!viewer) { music.onnow = musDit; setInterval(musDit, 4000);
    let dit = null, n = 0, tA = 0, tW = 0, bon = 0; window.__reDit = () => { dit = null; }; setInterval(() => { let ok = started && !off(); if (ok && (loc || dist)) { const a = audio?.currentTime || 0, w = performance.now(), av = audio?.state === "running" && a - tA > (w - tW) / 1000 * 0.5; tA = a; tW = w; bon = av ? bon + 1 : 0; ok = dit ? av : bon >= 3; } // l'horloge du son doit vraiment avancer (en visio, l'iPhone peut la figer) ; après un blocage, on attend 3 mesures bonnes avant de reprendre la main
     window.__sonAvance = ok; if (ok !== dit || ++n % 6 === 0) { dit = ok; send({ t: "snd", ok }); } }, 1500); } // dit si le son sort vraiment d'ici
  let musLu = null, musCharge = "";
  const musSuit = async () => {
    const m = musLu; if (!m || !started || !audio || mene) return;
    if (!m.on || !m.u) { music.tok++; musCharge = ""; music.stopDeck(0.3); music.els[0].pause(); return; }
    const pos = () => musLu.p + (performance.now() - musLu.at) / 1000;
    if (music.deck?.u === m.u && Math.abs(audio.currentTime - music.deck.at - pos()) < 0.35) return;
    if (musCharge === m.u) return; musCharge = m.u; const tok = ++music.tok; let b = null;
    try { b = await music.buf(m.u); } catch {}
    if (musCharge === m.u) musCharge = ""; if (tok !== music.tok || musLu.u !== m.u || !musLu.on) return;
    if (!b) { const e = music.els[0]; if (e._u === m.u && !e.paused) return; e._u = m.u; e.src = m.u; e.onloadedmetadata = () => { try { e.currentTime = pos(); } catch {} }; e.play().catch(() => {}); return; } // secours : lecteur simple
    if (!music.out) { music.out = audio.createGain(); music.out.gain.value = music.vol; music.out.connect(audio.destination); }
    const p = pos(); if (p > b.duration - 0.3) return;
    const src = audio.createBufferSource(), g = audio.createGain(), t = audio.currentTime; src.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.4); src.connect(g).connect(music.out);
    music.els[0].pause(); music.stopDeck(0.4); src.start(t, p); music.deck = { src, g, at: t - p, len: b.duration, u: m.u }; music.wa = true;
    if (musLu.nx) music.buf(musLu.nx).catch(() => {});
  };
  const SUIT = { load: async () => {}, dj: async () => {}, next: () => {}, chaiseOn: async () => {}, chaiseOff: () => {}, start() { this.live = true; musSuit(); } }, MENE = Object.fromEntries(Object.keys(SUIT).map((k) => [k, music[k]]));
  if (dist) Object.assign(music, { single: true, wa: true }, SUIT);
  const roleMus = async () => {
    const l = dist && !!moi && S?.lead === moi; if (l === mene) return; mene = l;
    if (!l) { clearInterval(music.timer); music.timer = null; music.chaise = false; music.saved = null; Object.assign(music, SUIT); return; }
    Object.assign(music, MENE); musCharge = ""; music.special = false; music.silent = false; music.tracks = []; music.i = 0; music.live = false;
    await music.load(S.style); if (!mene) return; music.live = started; if (S.dj) await music.dj(S.dj); else music.next(); mix();
  };
  const feed = (m) => {
    if (m.t === "moi") { moi = m.lp; window.__reDit?.(); return; }
    if (m.t === "mus") { if (dist) { const v = musLu, at = performance.now(), dt = v ? (at - v.at) / 1000 : 0; musLu = { ...m, at };
        if (v && m.on && v.on && v.u === m.u && dt > 1 && m.p - v.p < dt * 0.5) { musLu.fige = true; if (v.fige !== true || Math.abs(m.p - v.p) < 0.3) return; } // position figée chez le meneur : on ne revient pas en arrière
        musSuit(); } return; }
    if (m.t === "react") return void (viewer ? floatE : floatTv)(m.e);
    if (m.t !== "state") return;
    if (!viewer && !spk && !shared && (m.vtv || window.Visio)) visio(m, () => "tv", (x) => x.vtv > 0, () => `/api/ice?r=${code}&key=${key}`);
    if (m.quiz?.dans != null) window.__bzTv = performance.now() + m.quiz.dans;
    const old = S; S = m; if (!shared) setGlobalS(m);
    photosTv(m);
    pauseTv(m);
    if (mute()) loading = loading || Promise.resolve();
    else if (!loading) loading = music.load(m.style);
    else if (old && old.style !== m.style) loading = music.load(m.style).then(() => { if (!music.special) { music.i = 0; music.next(); } });
    if (mute()) { /* pas de musique sur les téléphones des invités */ }
    else if ((old?.dj?.n || 0) !== (m.dj?.n || 0)) loading = loading.then(() => music.dj(m.dj)).then(mix);
    else if (old && old.skip !== m.skip) music.next();
    window.__curtainCheck?.(m.stage);
    if (viewer && !phoneSound() && !started) document.querySelector(".soundbtn")?.remove();
    if (viewer && phoneSound() && !started && !document.querySelector(".soundbtn")) { // bouton à toucher une fois : le navigateur exige un geste avant le son
      const b = Object.assign(document.createElement("button"), { className: "soundbtn", textContent: "🔊 Activer la musique et les sons" }); b.onclick = startShow; document.body.append(b);
    }
    if (!old) window.__autoSound?.();
    if (!old && m.stage === "end" && m.winner && !document.getElementById("winners")) showWinners(m, code);
    quizMode = !!m.bankOnly;
    if (quizMode && m.minis) wheelKinds = m.duelKinds?.length ? m.duelKinds : ["calc"];
    else if (quizMode) wheelKinds = ["gage", "quiz", "mime"].filter((k) => m.content?.[k] !== false).concat(m.content?.draw ? ["draw"] : []).concat(["vf", "chaise", "pred", "dicton", "bac"].some((k) => m.content?.[k] !== false) ? ["mini"] : []).concat(m.content && !m.content.draw && ["vf", "chaise", "pred", "dicton", "bac"].every((k) => m.content[k] === false) && !["gage", "quiz", "mime"].some((k) => m.content[k] !== false) ? ["gage"] : []);
    if (m.stage === "idle" || m.stage === "lobby") landed = false;
    if (m.stage === "spinning") { motion = "spin"; settled = true; landed = false; }
    else if (old?.stage === "spinning" && (m.cur || m.stage === "duel" || m.stage === "mime" || m.stage === "quiz" || m.stage === "grimace" || m.stage === "mini")) {
      const kind = m.stage === "mini" ? (m.minis && m.mini?.kind ? m.mini.kind : "mini") : m.cur?.kind || (m.stage === "mime" ? (m.mime?.draw ? "draw" : "mime") : "quiz");
      if (kind === "anec") noAnec = false;
      const cells = [...Array(N).keys()].filter((n) => (kind === "defi" ? DEFIC.includes(n) : kind === "bonus" ? JOK(n) : (kind === "photo" || kind === "grimace") ? PHOTOS.includes(n) : !JOK(n) && !(photoOn && PHOTOS.includes(n)) && !(defiOn && !quizMode && DEFIC.includes(n)) && (quizMode ? cellKind(n) === kind : n % 2 === (kind === "gage" ? 1 : 0))));
      const pool = cells.length ? cells : [...Array(N).keys()].filter((n) => !JOK(n)), i = pool[(m.land || Math.floor(Math.random() * 10000)) % pool.length];
      const target = -(i + 0.5) * SEG, // la flèche est à droite
         tau = Math.PI * 2;
      from = angle; to = angle + tau * 4 + ((((target - angle) % tau) + tau) % tau);
      t0 = performance.now(); motion = "brake"; settled = false; landed = false;
    }
    mix();
    applyBg(m, code);
    { // classement complet en grand (bouton de l'animateur)
      let ov = document.getElementById("rankov");
      if (!m.rankAll) ov?.remove();
      else {
        if (!ov) { ov = Object.assign(document.createElement("div"), { id: "rankov" }); document.body.append(ov); }
        const n = m.rankAll.length, cols = n > 16 ? 3 : n > 8 ? 2 : 1, rows = Math.ceil(n / cols);
        ov.style.setProperty("--cols", cols); ov.style.setProperty("--fs", Math.max(2.2, Math.min(6, 66 / rows / 1.5)) + "vh");
        ov.innerHTML = `<h1>🏆 Classement</h1><ol>${m.rankAll.map((r, i) => `<li><span class="rk">${["🥇", "🥈", "🥉"][i] || i + 1}</span><b>${esc(r.name)}${r.sub ? `<small>${esc(r.sub)}</small>` : ""}</b><em>${r.pts}</em></li>`).join("")}</ol>`;
      }
    }
    if (m.stage === "idle" || m.stage === "lobby") photoOn = m.bankOnly ? m.content?.grimace !== false : (m.album || []).some((p) => !p.seen);
    if (m.stage === "idle" || m.stage === "lobby") defiOn = !!m.xl;
    if (m.stage === "idle" || m.stage === "lobby") noAnec = !quizMode && m.stage === "idle" && m.anecLeft === 0; // jamais pendant la rotation
    if (old && m.mini?.type === "game" && old.mini?.type === "game" && old.mini.ph !== m.mini.ph) { // réflexe / penalty : signaux sonores
      const b = m.mini; if ((b.kind === "ref" || b.kind === "tap") && b.ph === "go") son("top") || beep(900, 0.3, "square", 0.45);
      else if (b.ph === "res") { if (b.kind === "pen") { const l = b.last; setTimeout(() => { l?.goal ? (applause(), say("But !")) : say(l?.shot == null ? "Pas de tir !" : "Arrêté !"); }, l?.shot == null ? 300 : 2300); } else if (b.last?.w) say(`${b.last.w} !`); }
    }
    if (music.chaise && !(m.mini?.type === "chaise" && (m.mini.step === "music" || m.mini.step === "buzz"))) music.chaiseOff(); // jeu annulé ou terminé : on remet la playlist
    if (old && m.mini) { // mini-jeux : annonces à chaque étape + musique coupée pour la chaise
      const a = old.mini, b = m.mini, tt = m.turn?.name || "";
      if (!a || a.step !== b.step || (a.type !== b.type && !b.chal)) {
        const sy = (t) => say(t);
        if (b.step === "ready") { const f = () => { fanfare(); sy(b.type === "fight" ? `Face à face ! ${b.a} contre ${b.b}. ${b.text}` : { bac: `Petit bac ! Une lettre et une catégorie vont s'afficher : écrivez vite un mot qui commence par la lettre. Le plus rapide gagne deux points, le deuxième un point. ${tt}, dis quand tu es prêt.`, dicton: `Le dicton à trous ! Des mots manquent dans une phrase : écrivez-les sur vos téléphones, le plus rapide gagne. ${tt}, dis quand tu es prêt.`, vf: `Vrai ou faux express ! ${tt}, dis quand tu es prêt.`, chaise: `Chaise musicale du buzz ! Je vais vous envoyer une musique. Dès qu'elle s'arrête, la personne qui buzze le plus rapidement gagne les points. Ne buzzez pas trop tôt ! ${tt}, dis quand vous êtes prêts.`, pred: `Le pari ! ${tt} va répondre à une question. Dis quand tu es prêt.`, game: b.chal ? `Attention ! ${b.a} lance un défi ! ${b.a}, choisis qui tu défies, puis dis quand tu es prêt.` : `${miniT(b).replace(/^\S+\s/, "")} ! ${tt}, choisis ton adversaire, puis dis quand tu es prêt.`, calc: b.chal ? `Attention ! ${b.a} lance un défi ! ${b.a}, choisis qui tu défies et le niveau, puis dis quand tu es prêt.` : `${miniT(b).replace(/^\S+\s/, "")} ! ${tt}, choisis qui tu provoques, puis dis quand tu es prêt.` }[b.type]); }; if (old.stage === "spinning") afterLand = f; else if (b.chal) { flash("ATTENTION !", ["⚠️", "⚔️"]); beep(1000, 0.25, "square", 0.35); setTimeout(() => beep(700, 0.25, "square", 0.35), 260); f(); } else { flash(miniT(b).slice(2), ["🎲", "✨"]); f(); } }
        else if (b.type === "vf" && b.step === "play") sy(`Vrai ou faux ? ${b.text}`);
        else if (b.type === "vf" && b.step === "done") { b.truth ? applause() : sadTrombone(); sy(b.truth ? "C'était vrai !" : "C'était faux !"); }
        else if (b.type === "chaise" && b.step === "music") { sy("Attention, soyez prêts ! Trois, deux, un… c'est parti !"); music.chaiseOn(); }
        else if (b.type === "chaise" && b.step === "buzz") { music.pause(); son("buzzer") || beep(880, 0.25, "square", 0.4); flash("STOP !", ["🛑"]); }
        else if (b.type === "chaise" && b.step === "done") sy(b.win ? `${b.win} a buzzé le premier !` : "Personne n'a buzzé !");
        else if (b.type === "pred" && b.step === "bet") sy(`Parions ! ${tt} va-t-il trouver ? ${b.q}`);
        else if (b.type === "pred" && b.step === "done") { b.ok ? applause() : sadTrombone(); sy(b.ok ? `Bravo ${tt}, c'est la bonne réponse !` : `Raté ! C'était ${b.good}.`); }
        else if (b.type === "calc" && b.step === "play") sy(b.kind === "calc" ? "Top départ ! Calculez vite !" : "Top départ ! Répondez vite !");
        else if (b.type === "game" && b.step === "play") sy({ hot: "Patate chaude ! Renvoyez la bombe vite !", arm: "Bras de fer ! Tapez, tapez, tapez !", s5: "Stop au chrono ! Visez le temps annoncé, puis arrêtez-le à l'aveugle.", simon: "Simon ! Regardez bien la suite de couleurs.", odd: "Trouve l'intrus ! Le plus rapide marque.", ttt: "Morpion ! Alignez trois symboles.", pendu: "Le pendu ! Une bonne lettre, tu rejoues. Une erreur, c'est à l'autre. Attention au bonhomme !", bat: "Bataille navale ! Placez vos bateaux.", ref: "Réflexe ! Attendez le vert…", tap: "Tape-tape ! Préparez vos doigts…", rps: "Pierre, feuille, ciseaux ! Choisissez en secret." }[b.kind] || "Penalty ! Tirez et plongez !");
        else if (b.type === "game" && b.step === "done") { b.win === "tie" ? sy("Égalité, personne ne perd de points !") : (applause(), sy(`${b.win} remporte le duel, et ${b.lose} perd 2 points !`)); }
        else if (b.type === "calc" && b.step === "done") { b.win === "tie" ? sy("Égalité, personne ne perd de points !") : (applause(), sy(`${b.win} remporte le duel, et ${b.lose} perd 2 points !`)); }
        else if (b.type === "fight" && b.chal && b.step === "vote") sy(`Place au vote ! Qui a gagné entre ${b.a} et ${b.b} ?`);
        else if (b.type === "fight" && b.step === "done") sy(b.win === "tie" ? "Égalité !" : `${b.win} remporte le face à face !`);
        if (a?.type === "chaise" && a.step === "buzz" && b.step !== "buzz") music.chaiseOff(); // fin du jeu : retour à la playlist
      }
    }
    { const mm = m.mini, gx = mm?.gx; // duels au tour par tour : la voix dit à qui c'est de jouer
      if (mm && mm.type === "game" && ["pendu", "ttt", "bat"].includes(mm.kind) && mm.step === "play" && gx?.tt && (mm.kind !== "pendu" || mm.ph === "play") && (mm.kind !== "bat" || mm.ph === "play")) {
        const key = `${mm.kind}:${mm.rd}:${gx.tt}`; if (window.__ttKey !== key) { const first = !window.__ttKey || !window.__ttKey.startsWith(mm.kind + ":" + mm.rd + ":"); window.__ttKey = key; if (loc && !first) { beep(784, 0.12, "sine", 0.2); setTimeout(() => beep(1047, 0.16, "sine", 0.2), 110); } /* sans télé : un petit son suffit, la voix ne coupe pas la musique à chaque coup */ else setTimeout(() => say(first && mm.kind === "pendu" ? `${gx.tt}, à toi de choisir une lettre !` : `${gx.tt}, à toi de jouer !`), 600); }
      } else if (!mm || mm.step !== "play") window.__ttKey = null; }
    if (old && old.rulesOpen && !m.rulesOpen && m.stage === "idle" && m.turn) say(`C'est parti ! Premier joueur : ${m.turn.name}${m.turn.teamName ? `, ${m.turn.teamName.replace(/^\S+ /, "équipe ")}` : ""} !`); // règles expliquées : on peut jouer
    if (old && old.stage === "reveal" && m.stage !== "reveal") { revSrc.forEach((x) => { try { x.stop(); } catch {} }); revSrc = []; ptsAv = null; document.querySelectorAll(".ptv,.alarme").forEach((e) => e.remove()); sceneFin(); }
    if (old && ["quiz", "duel", "mime", "mini", "grim"].some((k) => m[k]?.step === "done" && old[k] && old[k].step !== "done")) scene(3.4); // fin d'épreuve : bruitages bien audibles
    if (old && old.stage !== m.stage) {
      if (m.stage === "spinning") { if (!m.dj && !music.single) music.next(); /* iPhone : changer de morceau coupe le son, on laisse finir celui en cours */ flash("Ça tourne !", ["🎡", "✨"]); say("La roue tourne !"); }
      if (m.stage === "tirage" && old.stage !== "spinning") { flash("Défi !", ["⚡", "🔥"]); fanfare(); }
      if (m.stage === "photo" && old.stage !== "spinning") { flash("Photos !", ["📸", "✨"]); say("Une photo mystère !"); }
      if (m.stage === "vote" && old.stage !== "spinning") { flash("Gage !", ["🎯", "😈"]); fanfare(); announce(); }
      if (m.stage === "idle" && m.turn && old.stage !== "lobby") say(`Au tour de ${m.turn.name}${m.turn.teamName ? `, ${m.turn.teamName.replace(/^\S+ /, "équipe ")}` : ""} !`);
      if (old.stage === "end" && m.stage !== "end") hideWinners();
      if (old.stage === "lobby") { flash("C'est parti !", ["🎉", "🥳", "🎈"]); fanfare(); if (!m.rulesOpen) say(`C'est parti ! ${titleOf(m)} !${m.turn ? ` Premier joueur : ${m.turn.name}.` : ""}`); } // si les règles s'affichent, la voix ne désigne personne avant que l'animateur ait fini
      if (m.stage === "guess" && old.stage === "vote") say(`Gage ${m.cur.gage?.ok ? "réussi" : "raté"} ! Alors, qui l'a écrit ?`);
      if (m.stage === "quiz") { const f = () => { fanfare(); say(m.quiz.solo && m.turn ? `Quiz rien que pour ${m.turn.name} ! Dis quand tu es prêt.` : `Quiz pour tous ! ${m.turn ? m.turn.name + ", dis quand tu es prêt." : "Prêts ?"}`); }; if (old.stage === "spinning") afterLand = f; else { flash("Quiz !", ["❓", "🧠"]); f(); } }
      if (m.stage === "grimace" && old.stage !== "grimace") { const f = () => { fanfare(); say(`Grimace ! ${m.grim?.name || ""}, fais la plus belle grimace de ta vie !`); }; if (old.stage === "spinning") afterLand = f; else { flash("Grimace !", ["🤪", "😜"]); f(); } }
      if (m.stage === "mime") { const f = () => { fanfare(); say(m.mime.draw ? `Dessine, c'est gagné ! ${m.mime.mimer} va dessiner. Dis-nous quand tu es prêt !` : `Mime ! ${m.mime.mimer} va mimer. Dis-nous quand tu es prêt !`); }; if (old.stage === "spinning") afterLand = f; else { flash(m.mime.draw ? "Dessin !" : "Mime !", m.mime.draw ? ["✏️", "🎨"] : ["🎭", "✨"]); f(); } }
      if (m.stage === "duel") { flash("Duel !", ["⚡", "🔥"]); fanfare(); say(`Duel ! ${m.duel.aName} contre ${m.duel.oppName}. Dites quand vous êtes prêts !`); }
      if (m.stage === "reveal") {
        const r = m.cur.result, good = r.bonus ? r.bonus !== "malus" : r.ok;
        revele(m, r, good, old.score);
        music.next();
      }
      if (m.stage === "end") {
        const won = m.score >= m.target;
        music.next(); confetti(); flash("Bravo à tous !", ["🏆", "🎉", "🥂"]); if (!son("victoire")) { fanfare(); applause(4); }
        if (won) setTimeout(() => { burst(0, 0.12, 700, 1.4, 2); beep(130, 0.2, "sine", 0.5); }, 700); // le bouchon
        if (m.winner) showWinners(m, code);
        say(m.winner ? `${m.winner.name} gagne la partie !` : won ? `Victoire ! Bravo ${m.name} !` : "La partie est terminée. Bravo à tous !");
      }
    }
    if (old && (m.askP || 0) > (old.askP || 0)) { flash("Une photo !", ["📸", "🤳"]); fanfare(); say("Tout le monde, une photo ! Prenez votre téléphone et envoyez celle que vous voulez."); }
    if (old && m.pause && !old.pause) say(`C'est la pause ! On reprend dans ${Math.round(m.pause.total / 60000)} minutes.`);
    if (old && m.stage === "vote" && old.stage === "vote" && (m.cur?.votes || 0) > (old.cur?.votes || 0)) son("tic1", { v: 0.6 }); // un vote de plus
    if (m.stage === "tirage" && m.tir?.step === "sorti" && m.tir.win) { const k = m.tir.win.pid + "|" + m.tir.n; if (k !== tirK) { tirK = k; tirLance(m, m.tir.vu); } }
    else { tirK = ""; tirT = 0; if (tirSrc) { try { tirSrc.stop(); } catch {} tirSrc = null; } }
    if (old && m.al && m.al.k !== (old.al?.k || 0)) alerteTv(m);
    if (old && m.show && m.show !== old.show) whoosh();
    if (!m.rulesOpen) document.querySelector(".rules")?.remove(); // l'animateur a lancé la partie : les règles disparaissent
    if (m.bankOnly && !viewer && ((old && (m.rulesN || 0) !== (old.rulesN || 0)) || (!old && m.rulesOpen))) showRules(m);
    if (!viewer && JSON.stringify(m.vl || []) !== JSON.stringify(frNames().slice(0, 15)) && frNames().length) { lastVL = ""; reportVoices(); }
    if (dist) roleMus();
    if (m.dist && ((old?.dist || 0) !== m.dist || old?.lead !== m.lead)) setTimeout(musDit, 200); // quelqu'un vient d'arriver à distance
    if (old && (!!m.psnd !== !!old.psnd || !!m.spkLoc !== !!old.spkLoc || !!m.spkLive !== !!old.spkLive || !!m.noscreen !== !!old.noscreen)) mix();
    if (!old && m.spkLive) mix();
    if (old && (m.vtn || 0) !== (old.vtn || 0) && !viewer) setTimeout(() => say("Bonjour, je suis votre présentateur. On joue ?", true), 50);
    if (old && (m.testN || 0) !== (old.testN || 0) && !viewer && audio) { fanfare(); flash("🔊 Le son marche !", ["🎵", "🎉"]); }
    if (m.quiz && old?.quiz) {
      if (m.quiz.step === "answer" && old.quiz.step !== "answer" && !m.quiz.solo) { sonBuzz(); say(`${m.quiz.who} a buzzé !`); }
      if (m.quiz.step === "buzz" && old.quiz.step === "answer") { sadTrombone(); say(`${old.quiz.who} s'est trompé !`); }
      if (m.quiz.step === "done" && old.quiz.step !== "done") { jingle(!!m.quiz.win); if (m.quiz.win) applause(2); else sadTrombone(); say(m.quiz.win ? `${m.quiz.win} remporte la question ! C'était ${m.quiz.good}.` : m.quiz.solo ? `Raté ! C'était ${m.quiz.good}.` : `Personne n'a trouvé. C'était ${m.quiz.good}.`); }
    }
    if (old && m.stage === "grimace" && m.grim?.step === "done" && old.grim?.step !== "done") { jingle(true); applause(3); confetti(); say(`Quelle grimace ! Un point pour ${m.grim.name} !`); }
    if (m.mime && old?.mime && m.mime.step === "play" && old.mime.step === "ready") { flash("C'est parti !", ["⏱", "🎭"]); fanfare(); say(m.mime.draw ? "C'est parti ! Deux minutes. Devinez le dessin et écrivez vos réponses sur vos téléphones !" : "C'est parti ! Une minute. Écrivez vos réponses sur vos téléphones !"); }
    if (m.duel && old?.duel && m.duel.step === "buzz" && old.duel.step === "ready") { flash("C'est parti !", ["⚡", "🧠"]); fanfare(); say(`Question : ${m.duel.q || ""} Buzzez !`); }
    if (m.quiz && old?.quiz && (m.quiz.step === "buzz" || (m.quiz.solo && m.quiz.step === "answer")) && old.quiz.step === "ready") { flash("C'est parti !", ["❓", "🧠"]); fanfare(); say(`Question : ${m.quiz.q || ""}`); }
    if (m.mime && old?.mime) {
      if (m.mime.eq?.vol && !old.mime.eq?.vol && m.mime.step === "play") { flash("Vol possible !", ["🔥", "⚡"]); sonBuzz(); }
      if (m.mime.found.length > old.mime.found.length && m.mime.step === "play") { const f = m.mime.found[m.mime.found.length - 1]; if (!son("trouve")) { beep(880, 0.15); beep(1175, 0.25); } say(`${f.name} a trouvé !`); }
      if (m.mime.step === "done" && old.mime.step !== "done") { jingle(m.mime.found.length > 0); if (m.mime.found.length) applause(2); else sadTrombone(); say(m.mime.found.length ? `C'était ${m.mime.word}. Bravo à ${m.mime.found.map((f) => f.name).join(", ")} !` : `Personne n'a trouvé. C'était ${m.mime.word}.`); }
    }
    if (m.duel && old?.duel) {
      if (m.duel.step === "answer" && old.duel.step === "buzz") { sonBuzz(); say(`${m.duel.who === "x" ? m.duel.aName : m.duel.oppName} a buzzé !`); }
      if (m.duel.step === "done" && old.duel.step !== "done") { jingle(!!m.duel.win); if (m.duel.win) applause(2); else sadTrombone(); say(m.duel.win ? `${m.duel.win === "x" ? m.duel.aName : m.duel.oppName} remporte le duel !` : "Personne n'a trouvé !"); }
    }
    panel();
  };
  if (shared) return feed; // une seule connexion : la page joueur lui passe la vue « télé »
  connect(code, () => ({ t: "hello", role: "tv", key: viewer || spk ? "" : key, ptoken: viewer === "combo" || dist ? store.get("btr-token") : viewer, akey, ...(dist ? { dist: true } : {}), ...(spk ? { spk: true } : {}), ...(loc ? { loc: true } : {}) }), feed);
}

/* ---------- QR à imprimer (invités uniquement) ---------- */
function printPage(code) {
  const title = Q.get("n") || "Balance ta Roue", link = `${location.origin}/?r=${code}`;
  const card = `<div class="ticket"><h2>${esc(title)}</h2><div class="q">${qr(link)}</div><b>Scanne et balance !</b><p>Ton souvenir et ton gage, en secret.</p><small>Code : ${code}</small></div>`;
  let poster = false;
  const render = () => {
    app.innerHTML = `<div class="bar"><button id="print">🖨️ Imprimer</button><button class="alt" id="fmt">${poster ? "Cartes à distribuer" : "Affiche A4"}</button><button class="alt" id="back">Retour</button></div><div class="sheet ${poster ? "poster" : ""}">${card.repeat(poster ? 1 : 8)}</div>`;
    on("#print", () => window.print());
    on("#fmt", () => { poster = !poster; render(); });
    on("#back", () => history.back());
  };
  render();
}

/* ---------- versions : nouveautés à l'ouverture, mise à jour manuelle ---------- */
const verHtml = () => `<div class="ver"><button class="alt" id="news">📋 Nouveautés · v${APP_VERSION}</button><button class="alt" id="upd">🔄 Mettre à jour</button><p class="sub" id="updmsg"></p></div>`;
function newsModal() {
  document.getElementById("newsov")?.remove();
  const ov = Object.assign(document.createElement("div"), { id: "newsov", className: "newsov" });
  ov.innerHTML = `<div class="newsbox"><h2>🆕 Nouveautés</h2><p class="sub">Version ${APP_VERSION}</p><div class="newslist">${CHANGELOG.map((c, i) => `<section class="${i ? "" : "cur"}"><h3><span class="vno">v${c.v}</span> ${c.t} ${i ? "" : '<em>NOUVEAU</em>'}<small>${c.d}</small></h3><ul>${c.n.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>`).join("")}</div><button id="newsok">OK, c'est parti !</button></div>`;
  document.body.append(ov);
  ov.querySelector("#newsok").onclick = () => { try { localStorage.setItem("btr-ver", APP_VERSION); } catch {} ov.remove(); };
}
async function latestVersion() {
  const t = await (await fetch(`/changelog.js?_=${Date.now()}`, { cache: "no-store" })).text();
  return /APP_VERSION\s*=\s*"([^"]+)"/.exec(t)?.[1] || null;
}
async function reloadFresh() {
  try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch {}
  try { for (const r of (await navigator.serviceWorker?.getRegistrations?.()) || []) await r.unregister(); } catch {}
  location.reload();
}
async function checkUpdate(manual) {
  const msg = document.getElementById("updmsg");
  if (manual && msg) msg.textContent = "Recherche en cours…";
  try {
    const v = await latestVersion();
    if (v && v !== APP_VERSION) {
      document.getElementById("updbar")?.remove();
      const b = Object.assign(document.createElement("div"), { id: "updbar", className: "updbar" });
      b.innerHTML = `🆕 Nouvelle version ${esc(v)} disponible <button id="updgo">Mettre à jour</button><button class="x" id="updx">✕</button>`;
      document.body.append(b);
      b.querySelector("#updgo").onclick = reloadFresh;
      b.querySelector("#updx").onclick = () => { updDismissed = true; b.remove(); };
      if (manual && msg) msg.textContent = `Version ${v} disponible (tu as la ${APP_VERSION}).`;
    } else if (manual && msg) msg.textContent = `✅ Tu as la dernière version (v${APP_VERSION}).`;
  } catch { if (manual && msg) msg.textContent = "Impossible de vérifier (pas de connexion ?)."; }
}
let autoTried = false, updDismissed = false;
const appleUrls = {};
async function autoUpdate() { // mise à jour automatique quand la partie est au calme (écran, animateur, joueurs)
  try {
    const calm = !S || ["lobby", "idle", "end"].includes(S.stage);
    if (!calm) { if (!Q.get("tv") && !updDismissed && !document.getElementById("updbar")) checkUpdate(false); return; } // en pleine partie : pas de rechargement forcé, juste un bandeau (jamais sur la télé)
    if (autoTried) return;
    const v = await latestVersion();
    if (v && v !== APP_VERSION && sessionStorage.getItem("btr-auto") !== v) { autoTried = true; sessionStorage.setItem("btr-auto", v); await reloadFresh(); }
  } catch {}
}
setTimeout(autoUpdate, 4000); setInterval(autoUpdate, 90000);
function bindVer() {
  on("#news", newsModal);
  on("#upd", async () => { await checkUpdate(true); });
}
function versionStart() { // à l'ouverture : nouveautés une fois par version, puis vérification discrète
  let seen = null; try { seen = localStorage.getItem("btr-ver"); } catch {}
  if (seen !== APP_VERSION) newsModal();
  checkUpdate(false);
}

const code = (Q.get("tv") || Q.get("r") || Q.get("p") || Q.get("w") || "").toUpperCase();
if (Q.get("spk")) tv((Q.get("spk")).toUpperCase(), document.getElementById("app"), Q.get("a") || "");
else if (Q.get("tv")) tv(code);
else if (Q.get("p")) guest(code);
else if (Q.get("w")) { document.body.classList.add("wonly"); tv(code, app, Q.get("a")); }
else if (Q.get("r") && Q.get("a")) { remote(code, "a", Q.get("a")); versionStart(); }
else if (Q.get("r") && Q.get("x")) remote(code, "x", Q.get("x"));
else if (Q.get("r")) guest(code);
else if (Q.get("wait")) waitPage();
else if (Q.get("pair")) pairPage(Q.get("pair"));
else if (Q.get("print")) printPage(Q.get("print").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5));
else if (window.AndroidTTS && !Q.get("home")) waitPage();
else if (/\bAFT[A-Z0-9]+\b|Android TV|SMART-TV|BRAVIA|TV Build/i.test(navigator.userAgent) && !Q.get("home")) waitPage();
else { home(); versionStart(); }

// compte à rebours du mime (60 s, indicatif) sur la télé
setInterval(() => {
  document.querySelectorAll("#mt").forEach((e) => {
    const m = S?.mime;
    if (!m || m.step !== "play") return;
    const l = Math.max(0, Math.min(m.tot || 120, (m.tot || 120) - Math.floor((performance.now() - mimeT0) / 1000)));
    e.textContent = l ? `⏱ ${mmss(l)}` : "⏰ Temps écoulé !";
    e.classList.toggle("hot", l <= 15);
    if (l !== lastTick && l <= 10 && !document.body.classList.contains("viewer") && document.querySelector(".tv")) { // tic-tac des 10 dernières secondes, sur la télé seulement
      lastTick = l;
      if (l > 0) sonTic(l);
      else sonTemps();
    }
  });
}, 400);
const ringTick = (e, l) => { if (!e.classList.contains("ring")) return false; if (e._l === l) return true; if (!(l <= e._l)) e._m = l; e._l = l; e.textContent = l; e.style.setProperty("--p", (100 * l / (e._m || 1)).toFixed(1) + "%"); return true; };
setInterval(() => { // quiz : le buzzer s'ouvre après le temps de lecture
  const b = document.querySelector("#buzz.ferme"), t = document.querySelector('#bzt[data-l="1"]');
  if (b) { const l = Math.ceil((bzOuv - performance.now()) / 1000); if (l > 0) { const e = b.querySelector("#bz"); if (e && e.textContent !== String(l)) e.textContent = l; } else { b.classList.remove("ferme"); b.textContent = "BUZZ"; { const q = document.querySelector("#bzp"); if (q) q.textContent = "C'est ouvert, buzze !"; } navigator.vibrate?.(60); } }
  if (t) { const fin = window.__bzTv || 0, l = Math.ceil((fin - performance.now()) / 1000); if (l > 0) t.innerHTML = `📖 Lisez la question… <b>${l}</b>`; else { t.dataset.l = "0"; t.textContent = "Buzzez !"; if (document.querySelector(".tv") && !document.body.classList.contains("viewer")) beep(1320, 0.18, "square", 0.3); } }
}, 80);
let lastTick = -1, lastGT = -1, lastQT = -1;
setInterval(() => { // quiz : temps pour répondre après le buzz
  document.querySelectorAll("#qt").forEach((e) => {
    if (S?.quiz?.step !== "answer") return;
    const l = Math.max(0, Math.ceil((qEnd - performance.now()) / 1000));
    if (ringTick(e, l)) {} else e.textContent = l ? `⏱ ${l} s` : "⏰ Trop tard !";
    e.classList.toggle("hot", l <= 4);
    if (l !== lastQT && l <= 3 && !document.body.classList.contains("viewer") && document.querySelector(".tv")) { lastQT = l; if (l > 0) beep(1000 + (3 - l) * 200, 0.08, "square", 0.3); }
  });
}, 250);
setInterval(() => { // mini-jeux : compte à rebours
  document.querySelectorAll("#mit").forEach((e) => {
    if (!S?.mini || S.mini.left == null) return;
    const l = Math.max(0, Math.ceil((miniEnd - performance.now()) / 1000));
    if (ringTick(e, l)) {} else e.textContent = l ? `⏱ ${l} s` : "⏰ Temps écoulé !";
    e.classList.toggle("hot", l <= 4);
  });
}, 250);
setInterval(() => { // minuteur de gage : réglé par l'animateur
  document.querySelectorAll("#gt").forEach((e) => {
    const g = S?.gt;
    if (!g) return;
    const l = Math.max(0, g.tot - Math.floor((performance.now() - gtT0) / 1000));
    e.textContent = l ? `⏱ ${mmss(l)}` : "⏰ Temps écoulé !";
    e.classList.toggle("hot", l <= 10);
    if (l !== lastGT && l <= 10 && !document.body.classList.contains("viewer") && document.querySelector(".tv")) {
      lastGT = l;
      if (l > 0) sonTic(l);
      else sonTemps();
    }
  });
}, 400);

/* ---------- Écran en attente (Fire Stick, rétro, PC) ---------- */
async function waitPage() {
  document.body.classList.add("waitpage");
  try { localStorage.setItem("btr-screenmode", "1"); } catch {} // cet appareil est un écran : plus de retour vers l'appli
  let c = "";
  try { c = (await (await fetch("/api/pairopen", { method: "POST" })).json()).c || ""; } catch {}
  if (!c) { app.innerHTML = `<div class="waitscr"><h1>Pas de connexion</h1><button id="again">Réessayer</button></div>`; app.querySelector("#again").onclick = () => location.reload(); return; }
  app.innerHTML = `<div class="waitscr"><img class="logo" src="/img/logo.jpg" alt=""><h1>Écran prêt</h1><p>Sur le téléphone de l'animateur : ouvre la partie, touche « Connecter la télé » et tape ce code</p><div class="pincode">${c}</div><small class="tvver">v${APP_VERSION}</small></div>`;
  // musique d'attente pendant que l'animateur règle sa partie (un appui sur OK / l'écran suffit pour la lancer)
  let waitMusic = false;
  const startWait = async () => {
    if (waitMusic) return; waitMusic = true;
    document.querySelector(".soundbtn")?.remove();
    await music.load("fete"); music.start();
    const t = app.querySelector(".waitscr"); if (t && !t.querySelector(".track")) t.insertAdjacentHTML("beforeend", `<p class="track sub"></p>`);
  };
  const wb = Object.assign(document.createElement("button"), { className: "soundbtn", autofocus: true, textContent: "Appuie sur OK pour lancer la musique d'attente" });
  wb.onclick = startWait; document.body.append(wb); wb.focus();
  document.addEventListener("keydown", () => startWait(), { once: true });
  document.addEventListener("pointerdown", () => startWait(), { once: true });
  const poll = async () => {
    try {
      const r = await (await fetch("/api/pairget?c=" + c + "&t=" + Date.now(), { cache: "no-store" })).json();
      if (r.gone) return location.reload();
      if (r.tvKey) { store.set("btr-tv-" + r.code, r.tvKey); const h = app.querySelector("h1"); if (h) h.textContent = "✅ Connecté !"; return (location.href = `/?tv=${r.code}`); }
    } catch {}
    setTimeout(poll, 2000);
  };
  poll();
}
async function pairSend(pair, g) {
  const m = g.url.match(/[?&]r=([A-Za-z0-9]{5})/), k = g.url.match(/[?&]a=([^&]+)/);
  if (!m || !k) return "Partie illisible";
  try {
    const r = await (await fetch("/api/pairlink", { method: "POST", body: JSON.stringify({ pair, code: m[1].toUpperCase(), a: decodeURIComponent(k[1]) }) })).json();
    return r.ok ? "" : r.error || "Erreur";
  } catch { return "Erreur réseau"; }
}
function pairPage(pair) {
  const mine = games().filter((g) => g.role === "a" && /[?&]a=/.test(g.url));
  app.innerHTML = `<div class="home"><div class="card"><h2>📺 Connecter l'écran ${esc(pair)}</h2>${mine.length ? `<p class="sub">Choisis ta partie :</p>${mine.map((g, i) => `<button data-pg="${i}">${esc(g.title)} · ${esc(g.date || "")}</button>`).join("")}` : `<p class="sub">Aucune partie d'animateur sur ce téléphone. Ouvre ta partie, puis « Connecter l'écran ».</p>`}<p id="pmsg" class="sub"></p><button class="alt" onclick="location.href='/'">Accueil</button></div></div>`;
  on("[data-pg]", async (el) => {
    const err = await pairSend(pair, mine[+el.dataset.pg]);
    if (!err) { app.querySelector("#pmsg").textContent = "✅ Écran connecté !"; setTimeout(() => (location.href = mine[+el.dataset.pg].url), 800); }
    else app.querySelector("#pmsg").textContent = "❌ " + err;
  });
}

/* ---------- Règles de la partie (télé) ---------- */
/* lit la fiche des règles à voix haute, avec la voix française du téléphone (phrase par phrase : une longue lecture se coupe sur certains téléphones) */
function lireRegles(box, btn) {
  const sy = window.speechSynthesis; if (!sy) { btn.textContent = "Lecture impossible sur ce téléphone"; return; }
  if (btn.dataset.on) return lireRegles.stop();
  const net = (e) => e.textContent.replace(/[\p{Extended_Pictographic}\uFE0F\u200D🔤]/gu, " ").replace(/\+(\d+) s\b/g, "plus $1 secondes").replace(/(\d+) s\b/g, "$1 secondes").replace(/\((\d+) min\)/g, "$1 minute").replace(/[+](\d+)/g, (_, n) => `plus ${n} point${n > 1 ? "s" : ""}`).replace(/[−-](\d+)/g, (_, n) => `moins ${n} point${n > 1 ? "s" : ""}`).replace(/50\/50/g, "cinquante cinquante").replace(/\b1er\b/g, "premier").replace(/\b2e\b/g, "deuxième").replace(/\s+/g, " ").trim();
  const L = ["Voici les règles."]; box.querySelectorAll(".rgoal, .rrow > b, .rrow > span").forEach((e) => net(e).split(/ · |\. /).forEach((x) => x.trim() && L.push(x.trim())));
  const v = sy.getVoices().filter((x) => /^fr/i.test(x.lang)), voix = v.find((x) => /premium|enhanced|amélioré/i.test(x.name)) || v.find((x) => /amélie|audrey|thomas|google/i.test(x.name)) || v[0];
  sy.cancel(); btn.dataset.on = "1"; btn.textContent = "⏹ Arrêter la lecture"; const id = (lireRegles.id = (lireRegles.id || 0) + 1);
  try { distWin()?.__baisse?.(true); } catch {}
  L.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = "fr-FR"; if (voix) u.voice = voix; u.rate = 1; if (i === L.length - 1) u.onend = () => { if (id === lireRegles.id) lireRegles.stop(); }; sy.speak(u); });
}
lireRegles.stop = () => { lireRegles.id = (lireRegles.id || 0) + 1; try { window.speechSynthesis?.cancel(); } catch {} try { distWin()?.__baisse?.(false); } catch {} const b = document.querySelector("#ruleslire"); if (b) { delete b.dataset.on; b.textContent = "🔊 Écouter les règles"; } };

function showRules(m) {
  document.querySelector(".rules")?.remove();
  const c = m.content || {}, teams = m.mode === "teams";
  const rows = [`<p class="rgoal">🏁 Objectif : <b>${m.target} points</b>${teams ? " pour ton équipe" : ""}</p>`];
  if (teams) rows.push(`<div class="rrow"><b>👥 En équipe</b><span>Tous les points vont à l'équipe, personne ne marque pour soi. Aux mini-jeux, seul le meilleur de chaque équipe rapporte des points</span></div>`);
  if (c.quiz !== false && teams) rows.push(`<div class="rrow"><b>❓ Quiz</b><span>Équipe contre équipe : le plus rapide buzze. Ou pour une seule équipe, avec <b>20 s</b> pour se mettre d'accord. Un <b>capitaine</b> par équipe, différent à chaque fois, donne la réponse et les autres le conseillent. Un seul essai, puis les adversaires peuvent <b>voler</b> la question. Choix multiple <b class="pos">+2</b> · réponse écrite <b class="pos">+4</b> · faux ou trop lent <b class="neg">−1</b> · 2 jokers par joueur : 🔤 indice, ✂️ 50/50</span></div>`);
  else if (c.quiz !== false) rows.push(`<div class="rrow"><b>❓ Quiz pour tous</b><span>Lis la question, puis buzze quand le buzzer s'ouvre (appuyer trop tôt retarde de <b>1,5 s</b>) : réponse à choix <b class="pos">+2</b> · réponse écrite <b class="pos">+4</b> · <b>10 s</b> pour répondre (20 s si tu écris) · faux ou trop lent <b class="neg">−1</b> et tu passes la question suivante (à partir de 3 joueurs) · 2 jokers : 🔤 indice, ✂️ 50/50 (+5 s)</span></div>`);
  const MR = { bac: '🔤 <b>Petit bac</b> : un mot de la catégorie qui commence par la lettre, le plus rapide <b class="pos">+2</b>, le deuxième <b class="pos">+1</b>', dicton: '📜 <b>Dicton</b> : retrouve les mots cachés, le plus rapide <b class="pos">+2</b>, les autres bonnes réponses <b class="pos">+1</b>', vf: '⚡ <b>Vrai ou faux</b> : bonne réponse <b class="pos">+1</b>, la plus rapide <b class="pos">+2</b>', chaise: '🪑 <b>Chaise musicale</b> : le 1er à buzzer à l\'arrêt <b class="pos">+1</b>, trop tôt <b class="neg">−1</b>', pred: '🔮 <b>Pari</b> : bon pronostic <b class="pos">+1</b>, le joueur <b class="pos">+2</b> s\'il trouve' };
  const mr = Object.keys(MR).filter((k) => c[k] !== false);
  if (mr.length) rows.push(`<div class="rrow"><b>🎲 Mini-jeux</b><span>${mr.map((k) => MR[k]).join(" · ")}</span></div>`);
  if (m.minis) rows.push(`<div class="rrow"><b>🎮 Mini-jeux</b><span>La roue choisit un jeu (14 jeux : calcul, quiz, morpion, bataille navale, patate chaude…). Tu choisis ton adversaire. Le gagnant <b class="pos">+2</b>, le perdant <b class="neg">−2</b></span></div>`);
  else if (m.mode === "solo" || m.mode === "teams") rows.push(`<div class="rrow"><b>⚔️ Défi</b><span>Pendant une pause, chacun peut en lancer <b>2</b> dans la partie : tu choisis ton adversaire et l'épreuve (calcul, quiz, penalty, morpion…). Le gagnant <b class="pos">+2</b>, le perdant <b class="neg">−2</b></span></div>`);
  if (teams && (c.draw || c.mime !== false)) rows.push(`<div class="rrow"><b>${[c.mime !== false && "🎭 Mime (1 min)", c.draw && `✏️ Dessin (${durTxt(m.ds || 90)})`].filter(Boolean).join(" · ")}</b><span>Seule ton équipe cherche ton mot : trouvé, <b class="pos">+3</b> pour l'équipe. Dans le dernier tiers du temps, les adversaires peuvent <b>voler</b> la réponse : <b class="pos">+2</b> pour eux. Seul dans ton équipe : tout le monde cherche</span></div>`);
  if (c.draw && !teams) rows.push(`<div class="rrow"><b>✏️ Dessine, c'est gagné (${durTxt(m.ds || 90)})</b><span>Le dessinateur fait deviner un mot, les autres écrivent : 1er <b class="pos">+3</b> · 2e <b class="pos">+2</b> · puis <b class="pos">+1</b>. Le dessinateur gagne <b class="pos">+2</b> quand le 1er trouve, puis <b class="pos">+1</b> quand le 2e trouve</span></div>`);
  if (c.mime !== false && !teams) rows.push(`<div class="rrow"><b>🎭 Mime (1 min)</b><span>Le mimeur fait deviner un mot, les autres écrivent : 1er <b class="pos">+3</b> · 2e <b class="pos">+2</b> · puis <b class="pos">+1</b>. Le mimeur gagne <b class="pos">+1</b> si au moins une personne trouve</span></div>`);
  if (c.gage !== false) rows.push(`<div class="rrow"><b>🎯 Gage</b><span>Les autres votent : réussi <b class="pos">+2</b> · raté <b class="neg">−1</b></span></div>`);
  if (m.mode !== "solo" && m.mode !== "teams") rows.push(`<div class="rrow"><b>🃏 Case joker</b><span>2 points offerts ou une chanson pour tous</span></div><div class="rrow"><b>⚡ Case défi</b><span>Un invité tiré au sort choisit un mini-jeu et affronte ${esc(m.name)} : gagné <b class="pos">+2</b>, perdu <b class="neg">−2</b></span></div>`);
  const d = document.createElement("div");
  d.className = "rules";
  d.innerHTML = `<div class="rbox"><h1>Les règles</h1><div class="rgrid">${rows.join("")}</div><p class="sub">L'animateur vous explique les règles, la partie démarre ensuite !</p></div>`;
  document.body.append(d);
  { const b = d.querySelector(".rbox"), g = d.querySelector(".rgrid"); if (g && innerHeight > 680) { let f = 4; const max = innerHeight * 0.93; g.style.fontSize = f + "vh"; while (f > 1.6 && b.scrollHeight > max) { f -= 0.15; g.style.fontSize = f.toFixed(2) + "vh"; } } }
  try { window.__say?.("Voici les règles. Écoutez l'animateur : il va vous les expliquer."); } catch {}
}

/* la roue en direct (cadre) : si elle décroche de la partie, on la recharge toute seule */
(() => {
  const bad = new WeakMap();
  setInterval(() => {
    if (!S || document.hidden) return;
    document.querySelectorAll('iframe[src*="?w="]').forEach((f) => {
      try {
        const cw = f.contentWindow, n = (bad.get(f) || 0);
        const [stg, pid, rs] = cw.eval("[S && S.stage, S && S.turn && S.turn.pid, ws && ws.readyState]"); // S et ws sont des variables globales du cadre
        const off = !stg || stg !== S.stage || (pid || "") !== (S.turn?.pid || "") || rs !== 1;
        if (!off) return bad.set(f, 0);
        if (n >= 1) { bad.set(f, -3); cw.location.reload(); } else bad.set(f, n + 1);
      } catch {}
    });
  }, 2500);
})();
