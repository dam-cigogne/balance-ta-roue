import { DurableObject } from "cloudflare:workers";
import { BANK } from "./questions.js";
import { MIMES, DRAWS, DRAWS_HARD } from "./mimes.js";
import { VF, DEFIS, DICTONS, BAC_LETTERS, BAC_CATS, PENDU_WORDS } from "./minis.js";
const BGS = ["plage", "neige", "foret", "espace", "fete", "ocean", "automne", "luxe", "noel", "nouvelan"]; // arrière-plans animés de la télé
const MINIS = ["vf", "chaise", "pred", "dicton", "bac"]; // les mini-jeux de la roue, activables un par un (face à face et calcul : réservés aux défis)
const CALC_L = ["facile", "moyen", "dur"];
const DUEL_KEYS = { calc: "dc", quiz: "dq", vf: "dv", pen: "dp", ref: "dr", tap: "dt", rps: "ds", hot: "dh", arm: "da", s5: "d5", simon: "dm", odd: "do", ttt: "dx", bat: "db", pendu: "dj" }; // épreuves des défis et de la partie Mini-jeux
const GAME_K = ["pen", "ref", "tap", "rps", "hot", "arm", "s5", "simon", "odd", "ttt", "bat", "pendu"];
const ODD_PAIRS = [["😀", "😃"], ["🍎", "🍏"], ["🐶", "🐕"], ["⚽", "🏀"], ["🔴", "🟠"], ["🌕", "🌝"], ["😠", "😡"], ["🐱", "🐈"], ["⭐", "🌟"], ["🍋", "🍊"], ["🚗", "🚙"], ["🕐", "🕑"], ["🙂", "🙃"], ["❤️", "🧡"], ["🔵", "🟦"], ["🦆", "🐥"]];
const TTT_L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const DUEL_MS = { calc: 15000, quiz: 20000, vf: 10000 };
const SOLO_K = ["vf", "quiz"]; // duels où chacun répond sur son écran, à son rythme
const MEMK = ["usedQ", "usedG", "usedM", "usedD", "usedVF", "usedDI", "usedBAC", "usedPD"]; // tout ce qui a déjà été posé, gardé d'une partie à l'autre
const NBQ = Object.values(BANK).reduce((n, a) => n + a.length, 0);
const nuQ = (x) => (typeof x === "string" ? x.replace(/^(general|sport|cuisine|cine|musique|monde)(?=[^a-zà-ÿ])/, "") : x); // ancienne mémoire : le thème était collé devant la question
const mel = (o) => { for (let i = o.length - 1; i > 0; i--) { const j = rnd(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
function calcQs(lvl = "moyen") { // 5 calculs de plus en plus durs, selon le niveau choisi
  const r = (a, b) => a + rnd(b - a + 1), q = (t, v) => ({ t, v });
  const L = {
    facile: [() => { const a = r(2, 9), b = r(2, 9); return q(`${a} + ${b}`, a + b); }, () => { const a = r(11, 20), b = r(11, 20); return q(`${a} + ${b}`, a + b); }, () => { const a = r(12, 30), b = r(2, 11); return q(`${a} − ${b}`, a - b); }, () => { const a = r(2, 5), b = r(2, 9); return q(`${a} × ${b}`, a * b); }, () => { const a = r(3, 6), b = r(3, 6), c = r(2, 10); return q(`${a} × ${b} + ${c}`, a * b + c); }],
    moyen: [() => { const a = r(6, 19), b = r(6, 19); return q(`${a} + ${b}`, a + b); }, () => { const a = r(25, 60), b = r(6, 24); return q(`${a} − ${b}`, a - b); }, () => { const a = r(3, 9), b = r(3, 9); return q(`${a} × ${b}`, a * b); }, () => { const a = r(11, 19), b = r(3, 9); return q(`${a} × ${b}`, a * b); }, () => { const a = r(2, 9), b = r(2, 9), c = r(5, 30); return q(`${a} × ${b} + ${c}`, a * b + c); }],
    dur: [() => { const a = r(15, 49), b = r(15, 39); return q(`${a} + ${b}`, a + b); }, () => { const a = r(45, 99), b = r(15, 39); return q(`${a} − ${b}`, a - b); }, () => { const a = r(12, 19), b = r(3, 6); return q(`${a} × ${b}`, a * b); }, () => { const a = r(11, 15), b = r(5, 9); return q(`${a} × ${b}`, a * b); }, () => { const a = r(3, 6), b = r(11, 15), c = r(5, 20); return q(`${a} × ${b} + ${c}`, a * b + c); }],
  };
  return (L[lvl] || L.moyen).map((f) => f());
}
import "../public/gages.js";

const TEAMS = [
  { name: "Rouge", ico: "🔴", color: "#ff4d5e" }, { name: "Bleue", ico: "🔵", color: "#3aa0ff" },
  { name: "Verte", ico: "🟢", color: "#2fd68f" }, { name: "Jaune", ico: "🟡", color: "#f5c542" },
];
const botFace = (name) => { // visage dessiné des faux joueurs, pour voir l'écran comme avec de vrais selfies
  let h = 7; for (const c of name) h = (h * 33 + c.charCodeAt(0)) >>> 0; const p = (a, k) => a[(h >>> k) % a.length];
  const f = /^(Léa|Inès|Zoé|Jade|Sarah|Manon|Chloé|Camille|Emma|Clara|Alice|Laura|Lola|Marie|Sonia) /.test(name), sk = p(["#f7d3b0", "#eab98f", "#cf9666", "#9a6440", "#f3c6a0"], 3), hr = p(["#2a1a12", "#5b3420", "#a9672c", "#d9a94a", "#8c2f1b", "#171717"], 7), bg = p(["#f2a65a", "#5ab0f2", "#7fd18b", "#f27f7f", "#ffd166", "#6ee0d5"], 11), sh = p(["#12407a", "#0d5a55", "#7a3b12", "#14502a", "#a3261c", "#16213f"], 5), gl = (h >>> 13) % 4 === 0, bd = !f && (h >>> 9) % 3 === 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/>${f ? `<path d="M92 190C80 60 320 60 308 190L322 335H78Z" fill="${hr}"/>` : ""}<ellipse cx="200" cy="420" rx="160" ry="112" fill="${sh}"/><rect x="172" y="262" width="56" height="66" rx="24" fill="${sk}"/><ellipse cx="200" cy="200" rx="84" ry="98" fill="${sk}"/>${bd ? `<path d="M118 215C122 325 278 325 282 215C262 252 138 252 118 215Z" fill="${hr}"/>` : ""}<path d="${f ? "M114 192C112 82 288 82 286 192C262 150 222 140 190 138C162 146 128 160 114 192Z" : "M114 178C104 84 296 84 286 178C270 142 250 132 200 134C150 132 130 142 114 178Z"}" fill="${hr}"/><circle cx="168" cy="200" r="10" fill="#1b1b1b"/><circle cx="232" cy="200" r="10" fill="#1b1b1b"/>${gl ? `<g fill="none" stroke="#1b1b1b" stroke-width="6"><circle cx="168" cy="200" r="27"/><circle cx="232" cy="200" r="27"/><path d="M195 200h10"/></g>` : ""}<path d="M164 240Q200 ${(h >>> 4) % 2 ? 292 : 272} 236 240Z" fill="#fff" stroke="#8c3a2a" stroke-width="5" stroke-linejoin="round"/></svg>`;
};
const botPhoto = (name, id) => { // photo de soirée dessinée, pour essayer sans vraies photos
  let h = 3; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const N = ["Tom", "Zoé", "Hugo", "Emma", "Louis", "Clara", "Enzo", "Sarah"], C = ["#F0482E", "#1C74E0", "#0F9E93", "#FFC42E", "#3FA535", "#FF8A1F"];
  const f = (n, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 400 400">${botFace(n).replace(/^<svg[^>]*>/, "").replace(/<rect[^>]*\/>/, "").replace(/<\/svg>$/, "")}</svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${["#0D2A6B", "#5b2f14", "#0b4a45", "#3b4a14"][h % 4]}"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${90 + i * 170} ${170 + ((h >>> i) % 5) * 18}V800" stroke="#ffffff55" stroke-width="3"/><ellipse cx="${90 + i * 170}" cy="${120 + ((h >>> i) % 5) * 18}" rx="52" ry="64" fill="${C[(h + i) % 6]}"/>`).join("")}${f(name, 120, 230, 570)}${f(N[h % 8] + " (test)", 560, 270, 530)}<text x="600" y="770" text-anchor="middle" font-family="sans-serif" font-size="34" fill="#fff">Photo fictive</text></svg>`;
};
const RESERVE = Object.values(globalThis.GAGES).flat();
const tune = (t) => globalThis.TUNES.find(([k]) => t.includes(k))?.[1];

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json" } });
const rid = () => crypto.randomUUID().replace(/-/g, "").slice(0, 16);
const rnd = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const vrPin = (pid) => { let h = 7; for (const c of pid + "vr") h = (h * 31 + c.charCodeAt(0)) >>> 0; return String(1000 + (h % 9000)); }; // code à 4 chiffres affiché sur le téléphone du joueur, pour entrer dans le casque
const norm = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/['’\-]/g, " ").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const STOP = new Set(["un", "une", "le", "la", "les", "l", "d", "de", "des", "du", "au", "aux", "en", "a", "et", "sur", "se", "s", "faire", "passer", "prendre", "jouer", "avoir", "etre"]);
// nombres écrits en lettres → chiffres (« quatre » = « 4 », « quatre vingt dix sept » = « 97 ») pour les réponses des quiz
const NUMW = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100, mille: 1000, milles: 1000 };
const numFr = (str) => {
  const tk = str.split(" "), out = []; let i = 0;
  while (i < tk.length) {
    if (!(tk[i] in NUMW)) { out.push(tk[i++]); continue; }
    let tot = 0, cur = 0, n = 0, j = i;
    while (j < tk.length && (tk[j] in NUMW || (tk[j] === "et" && n && tk[j + 1] in NUMW))) {
      const w = tk[j++]; if (w === "et") continue; const v = NUMW[w]; n++;
      if (v === 100) cur = (cur || 1) * 100; else if (v === 1000) { tot += (cur || 1) * 1000; cur = 0; }
      else if ((w === "vingt" || w === "vingts") && cur % 10 === 4 && cur >= 4) cur = cur - 4 + 80; // quatre-vingt
      else cur += v;
    }
    out.push(String(tot + cur)); i = j;
  }
  return out.join(" ");
};
// réponse du mime : tolère majuscules, accents, petites fautes et articles
const mimeMatch = (typed, word) => {
  const t = numFr(norm(typed)), w = numFr(norm(word));
  if (!t) return false;
  const near = (a, b) => lev(a, b) <= (b.length >= 9 ? 2 : b.length >= 4 ? 1 : 0);
  if (near(t.replace(/ /g, ""), w.replace(/ /g, ""))) return true;
  const keys = (x) => x.split(" ").filter((k) => k && !STOP.has(k));
  const wk = keys(w), tk = keys(t);
  if (!wk.length || !tk.length) return false;
  const total = wk.reduce((n, k) => n + k.length, 0), tc = t.replace(/ /g, "");
  const got = wk.filter((k) => tk.some((x) => near(x, k)) || (k.length >= 4 && tc.includes(k))).reduce((n, k) => n + k.length, 0); // « cow boy », « cowboy sur un cheval »… comptent aussi
  return got / total >= 0.5; // indulgent : l'essentiel du mot suffit
};
// phrases à plusieurs morceaux (« Plage avec un parasol ») : [mot affiché, mot comparé] de chaque morceau à trouver
const PETITS = new Set(["avec", "dans", "entre", "ses", "son", "sa", "qui", "deux", "trois", "sous", "decore", "retourne"]);
const morceaux = (word) => { const vu = new Set(); return String(word).split(/[\s'’\-]+/).map((x) => [x, norm(x)]).filter(([, k]) => k && !STOP.has(k) && !PETITS.has(k) && !vu.has(k) && vu.add(k)); };
const trouves = (typed, M) => { const t = norm(typed), tk = t.split(" "), tc = t.replace(/ /g, ""); return M.filter(([, k]) => tk.some((x) => lev(x, k) <= (k.length >= 9 ? 2 : k.length >= 4 ? 1 : 0)) || (k.length >= 4 && tc.includes(k))).map(([x]) => x); };
const clean = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/ecran" || url.pathname === "/tv") return Response.redirect(url.origin + "/?wait=1", 302); // adresse courte : ouvre directement l'écran en attente
    if (url.pathname === "/apk") return Response.redirect("https://github.com/dam-cigogne/balance-ta-roue/releases/download/apk/balance-ta-roue.apk", 302);
    if (url.pathname === "/api/apple") {
      const term = clean(url.searchParams.get("q"), 120);
      try {
        const d = await (await fetch(`https://itunes.apple.com/search?media=music&entity=song&limit=1&country=fr&term=${encodeURIComponent(term)}`)).json();
        return json({ url: d.results?.[0]?.trackViewUrl || "" });
      } catch { return json({ url: "" }); }
    }
    if (url.pathname === "/api/music") {
      const search = clean(url.searchParams.get("q"), 120);
      if (search) {
        try {
          const d = await (await fetch(`https://api.deezer.com/search?limit=10&q=${encodeURIComponent(search)}`)).json();
          return json({ tracks: (d.data || []).filter((x) => x.preview).map((x) => ({ url: x.preview, title: x.title_short || x.title, artist: x.artist?.name || "" })) });
        } catch { return json({ tracks: [] }); }
      }
      // extraits gratuits de 30 s de l'API publique Deezer
      const lists = {
        fete: ["Magic System", "Claude François", "Gala", "Kendji Girac", "Daft Punk", "Patrick Sébastien", "Gims", "Maître Gims", "Black Eyed Peas", "Bruno Mars", "Les Négresses Vertes", "Gloria Gaynor", "Village People", "Los del Rio", "Soprano", "Alvaro Soler"],
        vrac: ["Magic System", "Claude François", "Gala", "Kendji Girac", "Daft Punk", "Patrick Sébastien", "Gims", "Black Eyed Peas", "Bruno Mars", "Les Négresses Vertes",
          "Johnny Hallyday", "Jean-Jacques Goldman", "Michel Sardou", "Céline Dion", "Indochine", "Téléphone", "Mylène Farmer", "Francis Cabrel", "Stromae", "Angèle", "Aya Nakamura", "Jul", "Soprano", "Maître Gims", "Vianney", "Louane", "Orelsan", "PNL",
          "ABBA", "Queen", "Michael Jackson", "Madonna", "Prince", "Whitney Houston", "Elton John", "AC/DC", "Europe", "Survivor", "Bon Jovi", "Rihanna", "Beyoncé", "Lady Gaga", "Dua Lipa", "The Weeknd", "Ed Sheeran", "Coldplay", "Mark Ronson", "Pharrell Williams", "Justin Timberlake", "Shakira", "Maroon 5", "Taylor Swift",
          "Les Rita Mitsouko", "Joe Dassin", "Dalida", "Gloria Gaynor", "Boney M", "Village People", "Kool & The Gang", "Earth, Wind & Fire", "Chic", "Bee Gees", "Scorpions", "Oasis", "Mika", "David Guetta", "Martin Solveig", "Alvaro Soler", "Los del Rio", "Gipsy Kings", "Lorie", "Alizée", "Vitaa", "Slimane"],
        gims: ["Gims", "Maître Gims", "Sexion d'Assaut"], // lui et son groupe, personne d'autre (voir « seul »)
        rapold: ["IAM", "NTM", "MC Solaar", "Doc Gynéco", "Ménélik", "Passi", "Ministère A.M.E.R.", "Assassin", "Oxmo Puccino", "Booba", "Sexion d'Assaut", "Diam's", "Kery James", "Lunatic", "Fonky Family", "113", "2Pac", "The Notorious B.I.G.", "Dr. Dre", "Snoop Dogg", "Eminem", "50 Cent", "Ice Cube", "Run-DMC", "Public Enemy", "Coolio", "Missy Elliott", "Nelly", "Ludacris", "Jay-Z"],
        disco: ["Earth, Wind & Fire", "Boney M", "Kool & The Gang", "Chic", "Gloria Gaynor", "Bee Gees"],
        annees80: ["Indochine", "Jeanne Mas", "Images", "Wham!", "Cyndi Lauper", "Début de Soirée", "Michael Jackson"],
        annees2000: ["Black Eyed Peas", "Shakira", "Tragédie", "Sean Paul", "Rihanna", "David Guetta"],
        chaise: ["Boots Randolph", "Los del Rio", "Vengaboys", "Village People", "Aqua", "Mr. President"], // chaise musicale : musique très différente des playlists
        latino: ["Daddy Yankee", "Shakira", "Luis Fonsi", "Gipsy Kings", "Enrique Iglesias", "J Balvin"],
      };
      const seul = url.searchParams.get("style") === "gims"; // ambiance d'un seul artiste : beaucoup de ses titres, et aucun morceau où il n'est qu'invité
      const names = [...(lists[url.searchParams.get("style")] || lists.fete)].sort(() => Math.random() - 0.5).slice(0, 14); // beaucoup d'artistes différents = un vrai mélange
      try {
        // la recherche "artist:…" de Deezer mélange n'importe quoi : on passe par la fiche de l'artiste
        const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const get = async (u) => (await (await fetch("https://api.deezer.com" + u)).json()).data || [];
        const found = await Promise.all(names.map(async (n) => {
          const hit = (await get(`/search/artist?limit=5&q=${encodeURIComponent(n)}`))
            .filter((x) => norm(x.name) === norm(n)).sort((x, y) => y.nb_fan - x.nb_fan)[0];
          if (!hit) return [];
          const top = await get(`/artist/${hit.id}/top?limit=${seul ? 60 : 20}`);
          return seul ? top.filter((x) => names.some((k) => norm(k) === norm(x.artist?.name))) : top.sort(() => Math.random() - 0.5).slice(0, 3); // 3 titres au hasard par artiste
        }));
        if (seul) { const vu = new Set(); found.splice(0, found.length, found.flat().filter((x) => { const k = norm(x.title_short || x.title); return !vu.has(k) && vu.add(k); })); } // pas deux fois le même titre
        const t = found.flat().filter((x) => x.preview).map((x) => ({ url: x.preview, title: x.title_short || x.title, artist: x.artist?.name || "" }));
        for (let i = t.length - 1; i > 0; i--) { const j = rnd(i + 1); [t[i], t[j]] = [t[j], t[i]]; }
        return json({ tracks: t });
      } catch { return json({ tracks: [] }); }
    }
    if (url.pathname === "/api/create" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const memId = /^[A-Za-z0-9]{8,32}$/.test(String(body.mem || "")) ? String(body.mem) : ""; // mémoire des questions déjà posées, propre à l'appareil de l'animateur
      body.mem = memId;
      body.seed = memId ? await env.ROOMS.get(env.ROOMS.idFromName("mem-" + memId)).memGet().catch(() => null) : null;
      for (let i = 0; i < 5; i++) {
        const code = Array.from({ length: 5 }, () => A[rnd(A.length)]).join("");
        const res = await env.ROOMS.get(env.ROOMS.idFromName(code)).create(body);
        if (res) return json({ code, ...res });
      }
      return json({ error: "réessayez" }, 500);
    }
    if (url.pathname === "/vr") return Response.redirect(url.origin + "/vr.html", 302);
    if (url.pathname === "/api/vrclaim" || url.pathname === "/api/photo" || url.pathname === "/api/album" || url.pathname === "/api/face" || url.pathname === "/api/nom" || url.pathname === "/api/ice" || url.pathname === "/api/grim" || url.pathname === "/api/bg" || url.pathname === "/api/catalog") {
      const code = (url.searchParams.get("r") || "").toUpperCase();
      if (!/^[A-Z0-9]{5}$/.test(code)) return json({ error: "bad" }, 400);
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
    }
    if (url.pathname === "/api/screen" && req.method === "POST") {
      const { code, pin } = await req.json().catch(() => ({}));
      const c = String(code || "").toUpperCase();
      if (!/^[A-Z0-9]{5}$/.test(c)) return json({ error: "Code inconnu" }, 400);
      const res = await env.ROOMS.get(env.ROOMS.idFromName(c)).screen(String(pin || ""));
      return json(res, res.tvKey ? 200 : 403);
    }
    // jumelage inversé : la télé affiche un code à 4 chiffres, le téléphone animateur le saisit (ou scanne le QR)
    if (url.pathname === "/api/pairopen" && req.method === "POST") {
      for (let i = 0; i < 8; i++) {
        const c = String(1000 + rnd(9000));
        if (await env.ROOMS.get(env.ROOMS.idFromName("pair-" + c)).pairOpen()) return json({ c });
      }
      return json({ error: "réessayez" }, 500);
    }
    if (url.pathname === "/api/pairget") {
      const c = (url.searchParams.get("c") || "").replace(/\D/g, "").slice(0, 4);
      if (c.length !== 4) return json({ error: "bad" }, 400);
      return json(await env.ROOMS.get(env.ROOMS.idFromName("pair-" + c)).pairGet());
    }
    if (url.pathname === "/api/pairlink" && req.method === "POST") {
      const { pair, code, a } = await req.json().catch(() => ({}));
      const c = String(code || "").toUpperCase(), pc = String(pair || "").replace(/\D/g, "").slice(0, 4);
      if (!/^[A-Z0-9]{5}$/.test(c) || pc.length !== 4) return json({ error: "Code incorrect" }, 400);
      const tvKey = await env.ROOMS.get(env.ROOMS.idFromName(c)).tvFor(String(a || ""));
      if (!tvKey) return json({ error: "Partie introuvable" }, 403);
      const ok = await env.ROOMS.get(env.ROOMS.idFromName("pair-" + pc)).pairSet(c, tvKey);
      return ok ? json({ ok: true }) : json({ error: "Aucun écran avec ce code" }, 404);
    }
    if (url.pathname === "/ws") {
      const code = (url.searchParams.get("r") || "").toUpperCase();
      if (req.headers.get("Upgrade") !== "websocket" || !/^[A-Z0-9]{5}$/.test(code)) return json({ error: "bad" }, 400);
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
    }
    const res = await env.ASSETS.fetch(req); // les fichiers de l'appli se revérifient à chaque ouverture : une mise à jour arrive tout de suite
    if (/\.(js|css|html|webmanifest)$/.test(url.pathname) || url.pathname === "/") { const r = new Response(res.body, res); r.headers.set("cache-control", "no-cache"); return r; }
    return res;
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.last = new WeakMap(); // dernier état envoyé à chaque écran
    ctx.blockConcurrencyWhile(async () => { this.g = await ctx.storage.get("g"); });
  }

  async create({ mode, name, target, style, teams, noscreen, far, minis, mem, seed }) {
    if (this.g) return null;
    this.g = {
      mode: ["evg", "teams", "solo"].includes(mode) ? mode : "anniv",
      name: clean(name, 30) || (minis && mode === "solo" ? "Mini-jeux" : { teams: "Soirée par équipes", solo: "Chacun pour sa peau" }[mode] || "X"),
      minis: !!minis && mode === "solo", // partie « Mini-jeux » : la roue ne contient que les jeux de défi
      content: minis && mode === "solo" ? { gage: false, quiz: false, mime: false, draw: false, vf: false, chaise: false, pred: false, dicton: false, bac: false, fight: false, calc: false, auto: false } : undefined,
      noscreen: !!noscreen, far: !!far, bankOnly: mode === "solo" || mode === "teams", // solo et équipes : uniquement gages et quiz de l'appli
       nt: Math.min(4, Math.max(2, parseInt(teams) || 2)), ts: [0, 0, 0, 0], tn: {}, turn: null,
      target: Math.min(100, Math.max(5, parseInt(target) || 20)),
      tvKey: rid(), xKey: rid(), xToken: null, aKey: rid(), aToken: null,
      style: clean(style, 20) || "fete", music: true,
      stage: "lobby", score: 0, joker: true,
      players: {}, entries: {}, cur: null, duel: null, usedQ: [], spins: 0,
    };
    if (mem) { // les questions, gages, mimes et défis déjà vus aux parties précédentes ne reviennent pas
      this.g.mem = mem;
      for (const k of MEMK) this.g[k] = Array.isArray(seed?.[k]) ? seed[k].map(k === "usedQ" ? nuQ : (x) => x) : [];
    }
    await this.save();
    return { tvKey: this.g.tvKey, aKey: this.g.aKey };
  }

  // ----- mémoire des contenus déjà posés (une « salle » spéciale par appareil d'animateur) -----
  async memGet() { return (await this.ctx.storage.get("memo")) || {}; }
  async memPut(o) {
    const out = {};
    for (const k of MEMK) out[k] = (Array.isArray(o?.[k]) ? o[k] : []).slice(-4000).map((x) => (typeof x === "number" ? x : String(x).slice(0, 400)));
    await this.ctx.storage.put("memo", out);
    await this.ctx.storage.setAlarm(Date.now() + 365 * 86400e3); // oubliée après un an sans partie
  }
  async memReset() { await this.ctx.storage.delete("memo"); }
  tire(k, items, id = (x) => x) { // file d'attente : d'abord ce qui n'est jamais passé ; quand tout est passé, ce qui est passé il y a le plus longtemps
    const g = this.g, u = (g[k] ||= []), vu = new Map(u.map((v, i) => [v, i])); let free = items.filter((x) => !vu.has(id(x)));
    if (!free.length) free = [...items].sort((a, b) => vu.get(id(a)) - vu.get(id(b))).slice(0, Math.max(1, Math.ceil(items.length / 5)));
    const x = free[rnd(free.length)], v = id(x); g[k] = u.filter((y) => y !== v); g[k].push(v); return x;
  }
  tireQ(cat = "") { // une question de quiz : jamais une déjà posée tant qu'il en reste, tous thèmes confondus
    const g = this.g, ban = new Set(g.qban || []), l = []; if ((g.usedQ ||= []).length && !g.qnu) g.usedQ = g.usedQ.map(nuQ); g.qnu = true;
    for (const [c, a] of Object.entries(BANK)) for (const r of a) if (!ban.has(r[0])) l.push([c, r]); for (const x of g.qmine || []) l.push([x.c, x.i]);
    const dans = cat ? l.filter((x) => x[0] === cat) : l, p = dans.length ? dans : l; if (!p.length) return null;
    const [c, item] = this.tire("usedQ", p, (x) => x[1][0]); return { cat: c, item };
  }
  quizQs() { return [...Array(5)].map(() => this.tireQ()).filter(Boolean).map(({ item: [t, good, ...bad] }) => { const o = mel([good, ...bad.slice(0, 3)]); return { t, o, v: o.indexOf(good) }; }); } // défi : 5 questions, même file d'attente que la roue
  vfQs() { return [...Array(5)].map(() => VF[this.tire("usedVF", VF.map((_, i) => i))]).map(([t, ok]) => ({ t, o: ["Vrai", "Faux"], v: ok ? 0 : 1 })); }
  memPush() {
    const g = this.g; if (!g?.mem) return;
    const sig = MEMK.map((k) => (g[k] || []).length + ":" + ((g[k] || []).at(-1) ?? "")).join(",");
    if (sig === this._msig) return;
    this._msig = sig;
    this.ctx.waitUntil(this.env.ROOMS.get(this.env.ROOMS.idFromName("mem-" + g.mem)).memPut(Object.fromEntries(MEMK.map((k) => [k, g[k]]))).catch(() => {}));
  }

  async pairOpen() { // salle de jumelage : un écran attend qu'un animateur le relie à sa partie
    if (this.g || await this.ctx.storage.get("pair")) return false;
    await this.ctx.storage.put("pair", { t: Date.now() });
    await this.ctx.storage.setAlarm(Date.now() + 3600e3);
    return true;
  }

  async pairGet() {
    const p = await this.ctx.storage.get("pair");
    if (!p) return { gone: true };
    if (!p.tv) return { wait: true };
    await this.ctx.storage.delete("pair"); // la clé n'est remise qu'une fois
    return { code: p.code, tvKey: p.tv };
  }

  async pairSet(code, tvKey) {
    const p = await this.ctx.storage.get("pair");
    if (!p || p.tv) return false;
    await this.ctx.storage.put("pair", { ...p, code, tv: tvKey });
    return true;
  }

  tvFor(key) { // la clé écran d'une partie, seulement contre la clé animateur
    return this.g && key && key === this.g.aKey ? this.g.tvKey : null;
  }

  // relier un rétro ou un PC à une partie avec le code affiché chez l'animateur
  async screen(pin) {
    const g = this.g;
    if (!g?.pin) return { error: "Code inconnu" };
    if (g.lock > Date.now()) return { error: "Trop d'essais, attends 10 minutes" };
    if (pin !== g.pin) {
      g.fails = (g.fails || 0) + 1;
      if (g.fails >= 10) { g.fails = 0; g.lock = Date.now() + 600e3; }
      await this.save();
      return { error: "Code écran incorrect" };
    }
    g.fails = 0;
    await this.save();
    return { tvKey: g.tvKey };
  }

  async save() {
    this.sansFete();
    // gardée 90 jours après la dernière activité
    if (!this.g.kept || Date.now() - this.g.kept > 86400e3) {
      this.g.kept = Date.now();
      if (this.g.mime?.step !== "play") await this.ctx.storage.setAlarm(Date.now() + 90 * 86400e3);
    }
    await this.ctx.storage.put("g", this.g);
    this.memPush();
  }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/api/photo") return this.photo(req, url);
    if (url.pathname === "/api/vrclaim") return this.vrClaim(url);
    if (url.pathname === "/api/face") return this.face(req, url);
    if (url.pathname === "/api/nom") return this.nom(req, url);
    if (url.pathname === "/api/ice") return this.ice(url);
    if (url.pathname === "/api/grim") return this.grimPhoto(req, url);
    if (url.pathname === "/api/bg") return this.bgFile(req, url);
    if (url.pathname === "/api/album") return this.album(req, url);
    if (url.pathname === "/api/catalog") { // liste complète des gages et quiz (réponses comprises) : animateur uniquement
      const g = this.g, key = url.searchParams.get("key");
      if (!g || !key || key !== g.aKey) return json({ error: "refusé" }, 403);
      return json({ gages: globalThis.GAGES, quiz: BANK, draws: { easy: DRAWS, hard: DRAWS_HARD } });
    }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({});
    return new Response(null, { status: 101, webSocket: client });
  }

  // photo de la personne fêtée, au centre de la roue
  async photo(req, url) {
    const g = this.g;
    if (!g) return json({ error: "absente" }, 404);
    if (req.method === "POST") {
      const key = url.searchParams.get("key");
      if (key !== g.aKey && key !== g.tvKey) return json({ error: "refusé" }, 403);
      if (Number(req.headers.get("content-length")) > 300000) return json({ error: "trop grande" }, 413);
      const bytes = new Uint8Array(await req.arrayBuffer());
      if (bytes.length > 300000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return json({ error: "image refusée" }, 400);
      await this.ctx.storage.put("photo", bytes);
      g.photo = Date.now();
      await this.save();
      this.broadcast();
      return json({ ok: true });
    }
    const bytes = await this.ctx.storage.get("photo");
    if (!bytes) return json({ error: "absente" }, 404);
    return new Response(bytes, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400" } });
  }

  // arrière-plan de la télé : photo choisie par l'animateur (le téléphone la réduit avant l'envoi)
  async bgFile(req, url) {
    const g = this.g;
    if (!g) return json({ error: "absente" }, 404);
    if (req.method === "POST") {
      if (url.searchParams.get("key") !== g.aKey) return json({ error: "refusé" }, 403);
      if (Number(req.headers.get("content-length")) > 500000) return json({ error: "trop grande" }, 413);
      const bytes = new Uint8Array(await req.arrayBuffer());
      if (bytes.length > 500000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return json({ error: "image refusée" }, 400);
      await this.ctx.storage.put("bg", bytes);
      g.bg = "photo"; g.bgv = Date.now();
      await this.save();
      this.broadcast();
      return json({ ok: true });
    }
    const bytes = g.bgv ? await this.ctx.storage.get("bg") : null;
    if (!bytes) return json({ error: "absente" }, 404);
    return new Response(bytes, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400" } });
  }

  // case GRIMACE (solo / équipes) : le joueur dont c'est le tour envoie sa plus belle grimace, +1 point dans tous les cas, affichée en grand
  async grimPhoto(req, url) {
    const g = this.g;
    if (!g) return json({ error: "absente" }, 404);
    if (req.method === "POST") {
      const token = url.searchParams.get("t");
      const pid = token ? Object.keys(g.players).find((id) => g.players[id].token === token) : null;
      if (!pid || g.stage !== "grimace" || g.grim?.pid !== pid || g.grim.step !== "shot") return json({ error: "refusé" }, 403);
      if (Number(req.headers.get("content-length")) > 300000) return json({ error: "trop grande" }, 413);
      const bytes = new Uint8Array(await req.arrayBuffer());
      if (bytes.length > 300000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return json({ error: "image refusée" }, 400);
      await this.ctx.storage.put("gr:" + pid, bytes);
      g.grim = { pid, step: "done", v: Date.now() };
      this.ptsTo(pid, 1);
      await this.save();
      this.broadcast();
      return json({ ok: true });
    }
    const pid = url.searchParams.get("p") || "";
    const bytes = g.grim?.pid === pid && g.grim.v ? await this.ctx.storage.get("gr:" + pid) : null;
    if (!bytes) return json({ error: "absente" }, 404);
    return new Response(bytes, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=3600" } });
  }

  // prénom ou surnom dit au micro : le joueur enregistre le sien, l'animateur peut enregistrer, écouter ou effacer
  async nom(req, url) {
    const g = this.g; if (!g) return json({ error: "absente" }, 404);
    const cle = (s) => String(s || "").trim().split(/\s+/)[0].toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
    const key = url.searchParams.get("key"), boss = !!key && key === g.aKey, tok = url.searchParams.get("t");
    const me = tok ? Object.values(g.players).find((p) => p.token === tok) : null;
    if (req.method === "GET") {
      const k = cle(url.searchParams.get("n")); if (!boss && !me && (!key || key !== g.tvKey)) return json({ error: "refusé" }, 403);
      const b = g.nomv?.[k] ? await this.ctx.storage.get("nm:" + k) : null; if (!b) return json({ error: "absent" }, 404);
      return new Response(b, { headers: { "content-type": "audio/wav", "cache-control": "private, max-age=86400" } });
    }
    const k = boss ? cle(url.searchParams.get("n")) : me ? cle(me.name) : ""; if (!k) return json({ error: "refusé" }, 403);
    if (![g.name, ...Object.values(g.players).map((p) => p.name)].some((n) => cle(n) === k)) return json({ error: "inconnu" }, 400);
    if (req.method === "DELETE" && boss) { delete g.nomv?.[k]; await this.ctx.storage.delete("nm:" + k); await this.save(); this.broadcast(); return json({ ok: true }); }
    if (req.method !== "POST") return json({ error: "non" }, 405);
    if (Number(req.headers.get("content-length")) > 125000) return json({ error: "trop long" }, 413);
    const b = new Uint8Array(await req.arrayBuffer()); if (b.length > 125000 || b.length < 2000 || String.fromCharCode(...b.slice(0, 4)) !== "RIFF") return json({ error: "son refusé" }, 400);
    await this.ctx.storage.put("nm:" + k, b); (g.nomv ||= {})[k] = Date.now(); await this.save(); this.broadcast(); return json({ ok: true });
  }

  // selfie d'un joueur (modes équipes et solo) : au centre de la roue pendant son tour
  vrClaim(url) { // le casque donne le code de la partie + le code casque affiché sur le téléphone : il reçoit l'identité du joueur
    const g = this.g, now = Date.now();
    if (!g) return json({ error: "absente" }, 404);
    this.vrF = (this.vrF || []).filter((t) => now - t < 60000);
    if (this.vrF.length >= 10) return json({ error: "trop d'essais, attends une minute" }, 429);
    const pin = (url.searchParams.get("pin") || "").trim(), ids = Object.keys(g.players).filter((id) => vrPin(id) === pin);
    if (ids.length !== 1) { this.vrF.push(now); return json({ error: "code casque inconnu" }, 404); }
    return json({ token: g.players[ids[0]].token, name: g.players[ids[0]].name });
  }
  async face(req, url) {
    const g = this.g;
    if (!g) return json({ error: "absente" }, 404);
    if (req.method === "POST") {
      const token = url.searchParams.get("t");
      const pid = token ? Object.keys(g.players).find((id) => g.players[id].token === token) : null;
      if (!pid) return json({ error: "refusé" }, 403);
      if (Number(req.headers.get("content-length")) > 300000) return json({ error: "trop grande" }, 413);
      const bytes = new Uint8Array(await req.arrayBuffer());
      if (bytes.length > 300000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return json({ error: "image refusée" }, 400);
      await this.ctx.storage.put("fc:" + pid, bytes);
      g.players[pid].face = Date.now();
      await this.save();
      this.broadcast();
      return json({ ok: true });
    }
    const pid = url.searchParams.get("p") || "";
    if (pid === "fete") { const b = await this.ctx.storage.get("photo"); return b ? new Response(b, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400" } }) : json({ error: "absente" }, 404); }
    if (g.players[pid]?.bot) return new Response(botFace(g.players[pid].name), { headers: { "content-type": "image/svg+xml", "cache-control": "private, max-age=86400" } });
    const bytes = g.players[pid]?.face ? await this.ctx.storage.get("fc:" + pid) : null;
    if (!bytes) return json({ error: "absente" }, 404);
    return new Response(bytes, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400" } });
  }

  // album de la soirée : visible seulement par l'animateur et la télé
  async album(req, url) {
    const g = this.g;
    if (!g) return json({ error: "absente" }, 404);
    const key = url.searchParams.get("key"), boss = !!key && (key === g.aKey || key === g.tvKey);
    if (req.method === "POST") {
      const token = url.searchParams.get("t");
      const pid = token ? Object.keys(g.players).find((id) => g.players[id].token === token) : null;
      if (!boss && !pid) return json({ error: "refusé" }, 403);
      if (Number(req.headers.get("content-length")) > 400000) return json({ error: "trop grande" }, 413);
      const bytes = new Uint8Array(await req.arrayBuffer());
      if (bytes.length > 400000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return json({ error: "image refusée" }, 400);
      g.album ||= {};
      const by = boss ? null : pid;
      if (by && Object.values(g.album).filter((a) => a.by === by).length >= 3 + (g.askP || 0)) return json({ error: "nombre de photos atteint" }, 409); // 3 photos par invité
      if (Object.keys(g.album).length >= 300) return json({ error: "album plein" }, 409);
      const id = rid().slice(0, 8);
      await this.ctx.storage.put("al:" + id, bytes);
      g.album[id] = { by };
      await this.save();
      this.broadcast();
      return json({ ok: true });
    }
    const id = url.searchParams.get("id");
    // un invité ne peut charger que la photo que l'animateur est en train de montrer (parties sans télé)
    const tk = url.searchParams.get("t"), seeing = !boss && g.noscreen && (g.slide || g.show === id || (g.stage === "photo" && !!g.cur?.photos?.includes(id))) && !!tk && Object.values(g.players).some((p) => p.token === tk);
    if ((boss || seeing) && g.album?.[id]?.fake) return new Response(botPhoto(g.players[g.album[id].by]?.name || "Léa (test)", id), { headers: { "content-type": "image/svg+xml", "cache-control": "private, max-age=86400" } });
    const bytes = (boss || seeing) && g.album?.[id] ? await this.ctx.storage.get("al:" + id) : null;
    if (!bytes) return json({ error: "absente" }, 404);
    return new Response(bytes, { headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=86400" } });
  }

  async dropPhoto(id) {
    delete this.g.album[id];
    if (this.g.show === id) this.g.show = null;
    await this.ctx.storage.delete("al:" + id);
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 30000) return;
    if (raw === "ping") return ws.send("pong");
    let m; try { m = JSON.parse(raw); } catch { return; }
    const g = this.g;
    if (!g) return ws.send(JSON.stringify({ t: "gone" }));
    const me = ws.deserializeAttachment() || {};

    if (m.t === "hello") return this.hello(ws, m);
    if (m.t === "sync") { // resynchronisation : l'appareil redemande l'état complet (il avait pris du retard ou raté un message)
      this.last.delete(ws);
      if (me.role && !(me.role === "p" && !g.players[me.pid])) try { const v = JSON.stringify(this.view(me.role, me.pid, me.tv)); this.last.set(ws, v); ws.send(v); } catch {}
      return;
    }
    if (m.t === "vidno" && me.role === "p") { const p = this.g.players[me.pid]; if (p?.vid) { p.vid = false; p.vidx = true; await this.save(); this.broadcast(); } return; } // « pas maintenant »
    const scr = me.role === "tv" && !me.ro && !me.spk;
    if (m.t === "vdiag" && scr) { const d = JSON.stringify({ t: "vdiag", ms: Math.round(+m.ms || 0), ips: Math.round(+m.ips || 0), eco: !!m.eco }); for (const s of this.ctx.getWebSockets()) try { if (s.deserializeAttachment()?.role === "a") s.send(d); } catch {} return; } // l'écran dit à l'animateur s'il suit bien // l'écran reçoit les vidéos, il n'en envoie pas
    if ((m.t === "vid" || m.t === "rtc") && (me.role === "a" || me.role === "p" || scr)) { // vidéo entre maisons : le serveur met seulement les téléphones en relation
      const qui = (a) => (a.role === "a" ? "*" : a.role === "tv" ? "tv" : a.pid), id = qui(me);
      if (m.t === "vid") {
        const ok = !!m.on && this.vidOk(id) && (scr || this.vids().some((v) => v.id === id) || this.vids().length < 4);
        for (const s of this.ctx.getWebSockets()) try { const a = s.deserializeAttachment(); if (s !== ws && a?.vid && qui(a) === id) s.serializeAttachment({ ...a, vid: "" }); } catch {} // un seul téléphone par personne
        ws.serializeAttachment({ ...me, vid: ok ? clean(m.s, 12) : "", vn: clean(m.n, 20) }); this.broadcast(); return;
      }
      if (!me.vid || me.vid !== m.m) return;
      for (const s of this.ctx.getWebSockets()) try { const a = s.deserializeAttachment(); if (a?.vid && a.vid === m.s && qui(a) === m.to) s.send(JSON.stringify({ t: "rtc", from: id, m: me.vid, s: a.vid, d: m.d })); } catch {}
      return;
    }
    if (me.role === "p" && m.t === "react") { // applaudissements des invités, envoyés seulement à la télé
      const now = Date.now();
      this.reacted ||= new WeakMap();
      if (!(m.e >= 0 && m.e < 5) || now - (this.reacted.get(ws) || 0) < 700) return;
      this.reacted.set(ws, now);
      for (const s of this.ctx.getWebSockets()) if (s !== ws && ((r) => r === "tv" || (g.noscreen && (r === "p" || r === "a")))(s.deserializeAttachment()?.role)) try { s.send(JSON.stringify({ t: "react", e: m.e | 0 })); } catch {}
      return;
    }
    if (me.role === "tv" && m.t === "snd") { // l'appareil dit si le son sort vraiment de lui (un appel ou une visio peut le bloquer)
      if ((me.ok !== false) !== !!m.ok || me.ok === undefined) { ws.serializeAttachment({ ...me, ok: !!m.ok }); this.broadcast(); }
      return;
    }
    if (me.role === "tv" && m.t === "mus") { // l'appareil qui joue le son dit quel morceau passe et où il en est : relayé aux joueurs à distance
      const lead = this.meneur(); if (me.dist ? lead !== me.lp : lead || (me.ro && !me.spk)) return; // un seul appareil mène la musique
      const now = Date.now(); if (this.musLead !== lead) { this.musLead = lead; this.musBy = null; } // le meneur vient de changer
      if (!me.dist && this.musBy && this.musBy !== ws && now - this.musAt < 12000) return; // deux écrans : un seul mène
      this.musBy = ws; this.musAt = now;
      const u = (x) => (typeof x === "string" && /^https:\/\//.test(x) ? x.slice(0, 900) : ""), out = JSON.stringify({ t: "mus", on: !!m.on, u: u(m.u), nx: u(m.nx), p: Math.max(0, Math.min(3600, Number(m.p) || 0)), ti: clean(m.ti, 120), ar: clean(m.ar, 80) });
      for (const s of this.ctx.getWebSockets()) try { if (s !== ws && s.deserializeAttachment()?.dist) s.send(out); } catch {}
      return;
    }
    let changed = false;
    if (me.role === "a" && m.t === "delete") {
      for (const s of this.ctx.getWebSockets()) { s.send(JSON.stringify({ t: "gone" })); s.close(1000, "effacée"); }
      await this.ctx.storage.deleteAlarm();
      await this.ctx.storage.deleteAll();
      this.g = undefined;
      return;
    }
    const stage = g.stage;
    if (me.role === "a" && m.t === "pdel") { changed = !!g.album?.[m.id]; if (changed) await this.dropPhoto(m.id); }
    else if (me.role === "tv" && m.t === "audio") { if (!me.ro && g.tvAudio !== !!m.on) { g.tvAudio = !!m.on; changed = true; } } // l'écran dit si son son est débloqué
    else if (me.role === "tv" && m.t === "vko") { if (!me.ro || me.spk) { const w = String(m.why || "").slice(0, 160); if (w !== (g.vko || "")) { g.vko = w; changed = true; } } } // l'écran n'arrive pas à lire la voix naturelle : l'animateur voit pourquoi
    else if (me.role === "tv" && m.t === "voices") { if ((!me.ro || me.spk) && Array.isArray(m.list)) { const l = m.list.filter((x) => typeof x === "string").map((x) => x.slice(0, 60)).slice(0, 40); if (JSON.stringify(l) !== JSON.stringify(g.vlist || [])) { g.vlist = l; changed = true; } } } // l'écran liste ses voix françaises
    else if (me.role === "tv") changed = !me.ro && ["show", "slide", "seen"].includes(m.t) && this.command(m);
    else if (me.role === "a") changed = m.t !== "buzz" && m.t !== "answer" && this.command(m);
    else if (me.role === "x" && m.t === "devine") changed = this.devine(m.pid);
    else if (me.role === "x" && g.stage === "mini" && g.players.fete) changed = ["mg", "mcalc", "mb", "mfend"].includes(m.t) && this.guest(ws, "fete", m);
    else if (me.role === "x") changed = ["spin", "stop", "buzz", "answer", "next", "go"].includes(m.t) && (m.t !== "next" || g.stage === "duel") && (m.t !== "go" || g.stage === "duel") && this.command(m);
    else if (me.role === "p") changed = (this.group() && me.pid === g.turn?.pid && ["spin", "stop"].includes(m.t) && this.command(m)) || this.guest(ws, me.pid, m);
    if (g.stage !== stage && g.stage !== "photo") { g.show = null; g.slide = false; } // le jeu reprend la main sur les photos
    if (changed) { await this.save(); this.broadcast(); this.botTick(); }
  }

  async hello(ws, m) {
    const g = this.g;
    const deny = (why) => ws.send(JSON.stringify({ t: "denied", why }));
    let att;
    if (m.role === "tv") {
      const viewer = (m.ptoken && Object.values(g.players).some((p) => p.token === clean(m.ptoken, 40))) || (m.akey && m.akey === g.aKey);
      if (m.key !== g.tvKey && !viewer) return deny("Écran non autorisé");
      if (m.dist) { const lp = Object.keys(g.players).find((id) => g.players[id].token === clean(m.ptoken, 40)) || ""; att = { role: "tv", ro: true, dist: true, lp, ok: false }; ws.send(JSON.stringify({ t: "moi", lp })); } // joueur à distance : il écoute le même son, sans rien commander
      else att = { role: "tv", ro: m.key !== g.tvKey, ...(m.spk && m.akey && m.akey === g.aKey ? { spk: true, ...(m.loc ? { loc: true } : {}) } : {}) }; // écran sur téléphone d'invité : lecture seule ; « haut-parleur » : un appareil branché à l'enceinte qui joue le son à la place de l'écran
      if (att.spk && !att.loc) g.spkOff = false;
      if (!att.ro && !att.spk && g.psnd === "auto") g.psnd = false; // une vraie télé arrive : elle reprend le son
    } else if (m.role === "a") {
      if (m.key !== g.aKey || (g.aToken && g.aToken !== m.token)) return deny("Un animateur est déjà connecté");
      g.aToken = clean(m.token, 40);
      g.pin ||= String(1000 + rnd(9000));
      att = { role: "a" };
    } else if (m.role === "x") {
      // le premier téléphone qui scanne le QR télécommande la garde
      if (m.key !== g.xKey || (g.xToken && g.xToken !== m.token)) return deny("La télécommande est déjà prise");
      g.xToken = clean(m.token, 40);
      att = { role: "x" };
    } else {
      let pid = Object.keys(g.players).find((id) => g.players[id].token === m.token);
      if (!pid) {
        const first = clean(m.first, 20), last = clean(m.last, 20);
        const needLast = g.mode !== "solo" && g.mode !== "teams"; // nom facultatif en solo / équipes
        if (!first || (needLast && !last)) return ws.send(JSON.stringify({ t: "needName", name: g.name, mode: g.mode, teams: g.mode === "teams" ? TEAMS.slice(0, g.nt) : null }));
        // même prénom et nom déjà inscrits (autre téléphone, navigateur vidé) : on propose de retrouver sa place
        const norm = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
        const twin = Object.keys(g.players).find((id) => !g.players[id].bot && norm(g.players[id].name) === norm(`${first} ${last}`.trim()));
        if (twin && !m.reclaim) return ws.send(JSON.stringify({ t: "exists", who: g.players[twin].name }));
        if (twin && m.loin) { g.players[twin].loin = true; g.far = true; }
        if (twin) { g.players[twin].token = clean(m.token, 40); att = { role: "p", pid: twin, ...(m.embed ? { tv: false } : m.wantTv ? { tv: true } : {}), ...(m.ov ? { ov: true } : {}) }; ws.serializeAttachment(att); this.last.delete(ws); await this.save(); this.broadcast(); return; }
        if (Object.keys(g.players).length >= 600) return deny("La partie est complète");
        pid = rid().slice(0, 8);
        let team = 0;
        if (g.mode === "teams") {
          const size = (t) => Object.values(g.players).filter((p) => p.team === t).length;
          team = Number.isInteger(m.team) && m.team >= 0 && m.team < g.nt ? m.team : [...Array(g.nt).keys()].sort((a, b) => size(a) - size(b))[0];
        }
        g.players[pid] = { token: clean(m.token, 40), name: `${first} ${last}`.trim(), pts: 0, team, ...(m.loin ? { loin: true } : {}) }; if (m.loin) g.far = true;
      }
      att = { role: "p", pid, ...(m.embed ? { tv: false } : m.wantTv ? { tv: true } : {}), ...(m.ov ? { ov: true } : {}) };
    }
    ws.serializeAttachment(att);
    this.last.delete(ws);
    await this.save();
    this.broadcast();
  }

  guest(ws, pid, m) {
    const g = this.g;
    if (!g.players[pid]) return false;
    if (m.t === "add" && g.stage !== "end") {
      const kind = m.kind === "gage" ? "gage" : "anec";
      const text = clean(m.text, 240);
      const mine = Object.values(g.entries).filter((e) => e.by === pid && e.kind === kind).length;
      if (text.length < 4 || mine >= 1 || Object.keys(g.entries).length >= 1500) return false;
      g.entries[rid().slice(0, 8)] = { by: pid, kind, text, used: false };
      ws.send(JSON.stringify({ t: "added" }));
      return true;
    }
    if (m.t === "leave" && g.stage === "lobby") { // se retirer avant le début (ex. l'animateur qui ne veut finalement pas jouer)
      delete g.players[pid];
      for (const [id, e] of Object.entries(g.entries)) if (e.by === pid) delete g.entries[id];
      return true;
    }
    if (m.t === "team" && g.mode === "teams" && g.stage === "lobby" && Number.isInteger(m.team) && m.team >= 0 && m.team < g.nt) {
      g.players[pid].team = m.team; return true;
    }
    if (m.t === "vote" && g.stage === "vote" && pid !== g.turn?.pid) {
      g.cur.votes[pid] = !!m.ok;
      return true;
    }
    if (m.t === "tgo") return g.tir?.pid === pid && this.defiGo();
    if (m.t === "mysnd") { (g.snd ||= {})[pid] = !!m.on; return true; } // le joueur active ou coupe le son sur son téléphone
    if (m.t === "chal") return this.calcStart(pid); // défi de calcul lancé par n'importe quel joueur, à un moment calme
    if (m.t === "go" && ((g.stage === "mime" && g.mime?.pid === pid) || (g.stage === "quiz" && g.turn?.pid === pid) || (g.stage === "mini" && (g.mini?.chal || g.turn?.pid) === pid) || (g.stage === "duel" && (g.duel?.opp === pid || g.duel?.a === pid)))) return this.command({ t: "go" }); // « prêt, c'est parti » : le joueur dont c'est le tour
    if (m.t === "jk" && g.stage === "bonus" && g.bankOnly && g.turn?.pid === pid) return this.jokerPick(pid, m); // solo / équipes : le joueur choisit lui-même son joker
    if ((m.t === "dr" || m.t === "drclear") && g.stage === "mime" && g.mime?.draw && g.mime.pid === pid && g.mime.step === "play") { // le dessinateur : les traits sont relayés aussitôt aux autres
      const st = g.mime.strokes;
      if (m.t === "drclear") st.length = 0;
      else {
        if (Array.isArray(m.p) && !m.p.every((n) => Number.isFinite(n))) return false; // un point invalide ne doit jamais devenir (0,0)
        const pts = (Array.isArray(m.p) ? m.p : []).slice(0, 80).map((n) => Math.max(0, Math.min(1000, n | 0)));
        if (!pts.length || st.reduce((a, x) => a + x.p.length, 0) > 12000) return false;
        if (m.n || !st.length) st.push({ c: /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : "#111111", w: Math.max(2, Math.min(60, m.w | 0 || 8)), p: pts });
        else st[st.length - 1].p.push(...pts);
      }
      for (const w of this.ctx.getWebSockets()) if (w !== ws) try { w.send(JSON.stringify({ t: m.t, n: m.n ? 1 : 0, c: m.c, w: m.w, p: m.p })); } catch {}
      return false;
    }
    if (g.stage === "quiz") return this.quizAction(pid, m);
    if (g.stage === "mini" && g.mini && g.players[pid]) { // mini-jeux
      const d = g.mini, now = Date.now();
      if (m.t === "mbac" && d.type === "bac" && d.step === "play" && !d.ans[pid]) {
        const t = String(m.s || "").replace(/\s+/g, " ").trim().slice(0, 40), w = norm(t).replace(/ /g, "");
        if (!t) return true;
        d.said ||= {}; d.said[pid] = t;
        const bad = w[0] !== d.letter.toLowerCase() ? "lettre" : w.length < 3 ? "court" : !/^[\p{L}\s'’-]+$/u.test(t) ? "invalide" : d.used[w] ? "doublon" : null; // chiffres et symboles refusés
        if (bad) { d.bad[pid] = bad; d.tries[pid] = (d.tries[pid] || 0) + 1; return true; }
        d.bad[pid] = null; d.ans[pid] = { ms: now - d.at, w: t }; d.used[w] = pid;
        if (this.parEquipe(Object.keys(d.ans)).length >= 2 || Object.keys(g.players).every((id) => d.ans[id])) this.bacFinish();
        return true;
      }
      if (m.t === "mdi" && d.type === "dicton" && d.step === "play" && !d.ans[pid]) {
        d.tries ||= {}; d.said ||= {}; const t = String(m.s || "").replace(/\s+/g, " ").trim().slice(0, 60); if (t) d.said[pid] = t; // on garde la dernière réponse de chacun : affichée à la télé à la fin
        // chaque mot juste est gardé, même s'il manque les autres ; petites fautes tolérées, « n'est » ou « est » acceptés
        const fd = ((d.fnd ||= {})[pid] ||= d.hidden.map(() => false)), tk = norm(t).split(" ").filter(Boolean), pris = new Set();
        d.hidden.forEach((h, i) => {
          if (fd[i]) return; const w = norm(h).replace(/ /g, ""), n = norm(h).split(" ").length, near = (a) => lev(a, w) <= (w.length >= 9 ? 2 : w.length >= 5 ? 1 : 0);
          for (let k = 0; k < tk.length && !fd[i]; k++) for (const l of new Set([1, n])) { const z = [...Array(l).keys()].map((x) => k + x); if (z[l - 1] < tk.length && z.every((x) => !pris.has(x)) && near(z.map((x) => tk[x]).join(""))) { fd[i] = true; z.forEach((x) => pris.add(x)); break; } }
        });
        if (norm(t).replace(/ /g, "") === d.good || fd.every(Boolean)) { fd.fill(true); d.ans[pid] = { ms: now - d.at }; d.tries[pid] = null; if (Object.keys(g.players).every((id) => d.ans[id])) this.dictonFinish(); }
        else d.tries[pid] = (d.tries[pid] || 0) + 1;
        return true;
      }
      if (m.t === "mv" && d.type === "vf" && d.step === "play" && !d.ans[pid]) {
        d.ans[pid] = { a: !!m.a, ms: now - d.at };
        if (Object.keys(g.players).every((id) => d.ans[id])) this.vfFinish();
        return true;
      }
      if (m.t === "mfend" && d.type === "fight" && d.chal && d.step === "play" && (pid === d.a || pid === d.b)) return this.fightVoteStart();
      if (m.t === "mfv" && d.type === "fight" && d.chal && d.step === "vote" && d.voters.includes(pid) && !(pid in d.vt)) { d.vt[pid] = m.w === d.a || m.w === d.b ? m.w : "tie"; return d.voters.every((id) => id in d.vt) ? this.fightTally() : true; }
      if (m.t === "next" && d.chal === pid && d.step === "done") return this.command({ t: "next" });
      if (m.t === "mg" && d.type === "game" && d.step === "play" && (pid === d.a || pid === d.b)) return this.gameTap(pid, m.v);
      if (m.t === "mcalc" && d.type === "calc" && d.step === "play" && (pid === d.a || pid === d.b) && (d.wrong[pid] || 0) < 1) return SOLO_K.includes(d.kind) ? this.vfdAnswer(pid, m.v, m.i) : this.calcAnswer(pid, m.v);
      if (m.t === "mcvs" && pid === (d.chal || g.turn?.pid)) return this.calcVs(m.pid);
      if (m.t === "mcl" && pid === (d.chal || g.turn?.pid)) return this.calcLvl(m.l);
      if (m.t === "mct" && pid === d.chal) return this.calcType(m.t2);
      if (m.t === "mb" && d.type === "chaise" && !d.out.includes(pid)) {
        if (d.step === "music") { d.out.push(pid); this.ptsTo(pid, -1); return true; } // faux départ
        if (d.step === "buzz") { d.win = pid; d.ms = now - d.t0; d.step = "done"; this.ptsTo(pid, 1); return true; }
      }
      if (m.t === "mbet" && d.type === "pred" && d.step === "bet" && pid !== g.turn?.pid && !(pid in d.bets)) {
        d.bets[pid] = !!m.a;
        if (Object.keys(g.players).every((id) => id === g.turn.pid || id in d.bets)) this.predAnswerStart();
        return true;
      }
      if (m.t === "mans" && d.type === "pred" && d.step === "answer" && pid === g.turn?.pid && Number.isInteger(m.i) && m.i >= 0 && m.i < d.choices.length) return this.predFinish(m.i);
      return false;
    }
    if (m.t === "mimeanswer" && g.stage === "mime") return this.mimeAnswer(pid, clean(m.text, 60));
    if (g.stage === "mime" && g.mime?.pid === pid && m.t === "mimeok") return this.mimeValidate(m.i | 0);
    if (g.stage === "mime" && g.mime?.pid === pid && m.t === "mimenone") return this.command({ t: "mimenone" });
    if (g.duel && g.duel.opp === pid) return this.duelAction("opp", m);
    if (g.duel && g.duel.a === pid) return this.duelAction("x", m);
    return false;
  }

  // équipes et solo : à chaque tour, un joueur précis joue pour lui ou son équipe
  group() { return this.g.mode === "teams" || this.g.mode === "solo"; }

  nextTurn() {
    const g = this.g;
    if (!this.group()) return;
    const on = new Set(this.ctx.getWebSockets().map((s) => s.deserializeAttachment()?.pid));
    const now = Date.now(); // un téléphone qui se met en veille quelques instants garde sa place dans l'ordre des tours
    let pool = Object.keys(g.players).filter((id) => on.has(id) || g.players[id].bot || now - (g.gone?.[id] || 0) < 1800000);
    if (g.minis) pool = Object.keys(g.players); // partie Mini-jeux : tout le monde tourne la roue chacun son tour
    if (!pool.length) pool = Object.keys(g.players);
    if (!pool.length) { g.turn = null; return; }
    let team = null;
    if (g.mode === "teams") {
      for (let i = 1; i <= g.nt && team === null; i++) {
        const t = ((g.turn?.team ?? -1) + i) % g.nt;
        if (pool.some((id) => g.players[id].team === t)) team = t;
      }
      if (team === null) team = g.players[pool[0]].team;
      pool = pool.filter((id) => g.players[id].team === team);
    }
    const plays = (id) => g.tn[id] || 0, min = Math.min(...pool.map(plays));
    const c = g.mode === "solo" ? pool : pool.filter((id) => plays(id) === min); // solo : chacun son tour, strictement dans l'ordre d'inscription (pas de rattrapage)
    // ordre fixe et lisible : l'ordre d'inscription, en partant du joueur qui vient de jouer
    const all = Object.keys(g.players), from = Math.max(-1, all.indexOf(g.turn?.pid));
    const pid = all.slice(from + 1).concat(all.slice(0, from + 1)).find((id) => c.includes(id)) || c[0];
    g.tn[pid] = plays(pid) + 1;
    g.turn = { pid, team };
  }

  add(n) { // points du tour en cours
    const g = this.g;
    if (!this.group()) { g.score = Math.max(0, g.score + n); return; }
    if (!g.turn) return;
    const p = g.players[g.turn.pid];
    if (g.mode === "teams") g.ts[g.turn.team] = Math.max(0, g.ts[g.turn.team] + n);
    else if (p) p.pts = Math.max(0, p.pts + n);
  }

  // ÉQUIPES : les points vont seulement à l'équipe, jamais à un joueur
  capitaines() { // quiz : un seul téléphone répond par équipe. Celui dont c'est le tour ; dans les autres équipes, chacun à son tour
    const g = this.g, c = {}, la = this.presents(); g.capn ||= {};
    for (let t = 0; t < g.nt; t++) {
      if (g.turn && this.eqDe(g.turn.pid) === t) { c[t] = g.turn.pid; continue; }
      const m = la.filter((id) => this.eqDe(id) === t), v = m.filter((id) => !g.players[id].bot), l = v.length ? v : m; // un vrai joueur passe avant un faux
      if (l.length) { c[t] = l[(g.capn[t] || 0) % l.length]; g.capn[t] = (g.capn[t] || 0) + 1; }
    }
    return c;
  }
  eqNom(i) { return `${TEAMS[i].ico} ${TEAMS[i].name}`; }
  eqDe(pid) { return this.g.players[pid]?.team; }
  parEquipe(ids) { // équipes : seul le premier de chaque équipe rapporte des points (une équipe plus nombreuse n'est pas avantagée)
    if (this.g.mode !== "teams") return ids;
    const vu = new Set(); return ids.filter((id) => { const t = this.eqDe(id); if (vu.has(t)) return false; vu.add(t); return true; });
  }
  eqMembres(i) { const g = this.g; return Object.entries(g.players).filter(([, p]) => p.team === i).map(([id, p]) => ({ n: p.name, p: id, f: p.face || 0, on: g.turn?.pid === id })); }
  mimeReserve(pid) { const g = this.g, d = g.mime; return d?.eq != null && !d.vol && this.eqDe(pid) !== d.eq; } // mime en équipes : les adversaires attendent le « vol »
  quizRate(pid, x2) { // mauvaise réponse ou trop lent : la main passe
    const g = this.g, d = g.quiz, eq = g.mode === "teams" && !d.x2 && !d.steal;
    d.tried.push(pid); this.ptsTo(pid, x2 ? -2 : -1);
    if (d.solo && !eq) { d.step = "done"; return true; } // quiz pour le joueur seul : fini, sans pénalité de tour
    if (eq) { // toute l'équipe a joué sa chance : aux adversaires
      d.vole = !!(d.solo || d.vole); d.solo = false; d.out = [...(d.out || []), this.eqDe(pid)];
      d.locked = Object.keys(g.players).filter((id) => d.out.includes(this.eqDe(id)));
    } else if (g.players[pid]) g.players[pid].pen = true;
    d.who = null; d.mode = null; d.hint = null; d.removed = []; d.at = Date.now(); d.ouvre = d.at; d.tot = {}; // le suivant repart de zéro
    d.step = this.presents().every((id) => d.tried.includes(id) || (d.locked || []).includes(id)) ? "done" : "buzz";
    return true;
  }

  bonusTo(pid, n) { // l'auteur marque quand on ne le démasque pas
    const g = this.g, p = g.players[pid];
    if (!p) return;
    if (g.mode === "teams") g.ts[p.team] += n; else p.pts += n;
  }

  nomsPhotos() { const g = this.g; return (g.cur?.photos || []).filter((id) => g.album?.[id]).map((id) => ({ id, name: g.album[id].by ? g.players[g.album[id].by]?.name || "" : "" })); }
  troisPhotos() { // dévoile jusqu'à 3 photos jamais montrées, de préférence d'invités différents
    const g = this.g, l = Object.keys(g.album || {}).filter((id) => !g.album[id].seen); if (!l.length) return false;
    for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    const vu = new Set(), un = l.filter((id) => { const b = g.album[id].by || id; if (vu.has(b)) return false; vu.add(b); return true; });
    const photos = [...un, ...l.filter((id) => !un.includes(id))].slice(0, g.phN || 3);
    for (const id of photos) g.album[id].seen = true;
    g.phAt = g.spins; g.cur = { kind: "photo", photos, votes: {} }; g.show = null; g.slide = false; g.stage = "photo"; return true;
  }
  devine(pid) { // la personne fêtée touche la photo de celui qui, d'après elle, a écrit le souvenir : le verdict est automatique
    const g = this.g, e = g.cur && g.entries[g.cur.id];
    if (g.stage !== "guess" || !e || !g.players[pid] || Date.now() < (g.holdUntil || 0) - 200) return false;
    if (!this.command({ t: "judge", ok: pid === e.by })) return false;
    g.cur.result.said = g.players[pid].name; return true;
  }

  duelPts(side, n) { // points d'un duel (solo / équipes), jamais sous zéro
    const g = this.g, d = g.duel;
    const p = g.players[side === "x" ? (d.a || g.turn?.pid) : d.opp];
    if (!p) return;
    if (g.mode === "teams") g.ts[p.team] = Math.max(0, g.ts[p.team] + n); else p.pts = Math.max(0, p.pts + n);
  }

  duels() { const c = this.cont(), l = []; for (const [k, f] of Object.entries(DUEL_KEYS)) if (c[f] !== false) l.push(k); if (c.df === true && !this.g.minis) l.push("fight"); return l.length ? l : ["calc"]; }
  vidOk(id) { const g = this.g; return !!g.far && (id === "*" || (id === "tv" && g.vtv > 0) || (!!g.players[id]?.loin && g.players[id].vid === true)); } // l'animateur, et les joueurs à distance qu'il a invités
  vids() { const g = this.g, l = []; for (const w of this.ctx.getWebSockets()) { let a; try { a = w.deserializeAttachment(); } catch {} if (!a?.vid || a.role === "tv") continue; const id = a.role === "a" ? "*" : a.pid; if (!this.vidOk(id) || l.some((v) => v.id === id)) continue; l.push({ id, s: a.vid, n: id === "*" ? a.vn || "Animateur" : g.players[id].name }); } return l; }
  vscr() { if (!this.vidOk("tv")) return null; for (const w of this.ctx.getWebSockets()) try { const a = w.deserializeAttachment(); if (a?.role === "tv" && a.vid) return { id: "tv", s: a.vid, n: "Écran" }; } catch {} return null; }
  async ice(url) { // adresses de mise en relation ; avec une clé Cloudflare TURN, un relais aide les réseaux qui bloquent
    const g = this.g, k = url.searchParams.get("key"), t = url.searchParams.get("t"), base = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
    if (!g || !((k && (k === g.aKey || k === g.tvKey)) || (t && Object.values(g.players).some((p) => p.token === t)))) return json({ error: "refusé" }, 403);
    const { TURN_KEY_ID: id, TURN_KEY_API_TOKEN: tok } = this.env || {};
    if (id && tok && g.far) try { const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${id}/credentials/generate-ice-servers`, { method: "POST", headers: { Authorization: `Bearer ${tok}`, "Content-Type": "application/json" }, body: JSON.stringify({ ttl: 21600 }) }); if (r.ok) { const d = await r.json(); if (Array.isArray(d.iceServers)) return json({ ice: d.iceServers, relais: true }); } } catch {}
    return json({ ice: base, relais: false });
  }
  aDistance() { const g = this.g; return Object.values(g.players).some((p) => p.loin && !p.bot); } // seulement les joueurs marqués « à distance » (par le lien, ou par l'animateur qui touche leur photo)
  contV() { // programme réellement joué : pas de chaise musicale à distance (avec le décalage de la visio, le plus rapide n'est pas le bon)
    const c = this.cont(); if (c.chaise === false || !this.aDistance()) return c;
    const v = { ...c, chaise: false }; return v.gage || v.quiz || v.mime || v.draw || MINIS.some((k) => v[k] !== false) ? v : c;
  }
  cont() { return this.g.content || { gage: true, quiz: true, mime: true, vf: true, chaise: true, pred: true, dicton: true, bac: true, grimace: true, fight: true, calc: true, auto: false }; }

  ptsTo(pid, n) { // points d'un joueur (et de son équipe), jamais sous zéro
    const g = this.g, p = g.players[pid];
    if (!p) return;
    if (pid === "fete") { g.score = Math.max(0, g.score + n); return; }
    if (g.mode === "teams") g.ts[p.team] = Math.max(0, g.ts[p.team] + n); else p.pts = Math.max(0, p.pts + n);
  }

  // joker choisi par le joueur : cadeau, gage collectif, défi (duel), quitte ou double, vol de points
  jokerPick(pid, m) {
    const g = this.g, p = g.players[pid];
    const okTarget = (id) => id && id !== pid && g.players[id] && !(g.mode === "teams" && g.players[id].team === p.team);
    if (m.pick === "gift" || m.pick === "all") return this.command({ t: "bonus", pick: m.pick });
    if (m.pick === "duel") return okTarget(m.opp) && this.command({ t: "duel", pid: m.opp, joker: true });
    if (m.pick === "double") { if (!this.command({ t: "quiz" })) return false; g.quiz.solo = true; g.quiz.x2 = true; return true; }
    if (m.pick === "steal") { if (!okTarget(m.opp) || !this.command({ t: "quiz" })) return false; g.quiz.solo = true; g.quiz.steal = m.opp; return true; }
    return false;
  }
  qWin(pid, typed) { // points d'une bonne réponse (quitte ou double / vol compris)
    const d = this.g.quiz;
    if (d.steal && this.g.players[d.steal]) { const t = this.g.players[d.steal], take = Math.min(3, t.pts); this.ptsTo(d.steal, -take); this.ptsTo(pid, 3); return; }
    d.gain = (typed ? 4 : 2) * (d.x2 ? 2 : 1); this.ptsTo(pid, d.gain);
  }

  // quiz ouvert à tous : buzz, choix multiple (+2) ou réponse écrite (+4), 2 jokers par joueur
  // anti « je buzze d'abord, je lis après » : temps de lecture pour tous, retard pour celui qui vient de buzzer, et pour celui qui tape trop tôt
  buzzOuvre(pid) { const g = this.g, d = g.quiz; return (d.ouvre || 0) + (d.tried.length ? 0 : Math.min(3, g.players[pid]?.bz || 0) * 1500) + (d.tot?.[pid] || 0) * 1500; }
  quizAction(pid, m) {
    const g = this.g, d = g.quiz, p = g.players[pid];
    if (g.stage !== "quiz" || !d || !p) return false;
    if (m.t === "buzz" && d.step === "buzz" && !d.tried.includes(pid) && !(d.locked || []).includes(pid) && (!d.cap || d.cap[p.team] === pid) && Date.now() >= d.at) {
      if (Date.now() < this.buzzOuvre(pid) - 80) { // buzzer encore fermé : 1,5 s de plus, deux fois au maximum
        if (p.bot || ((d.tot ||= {})[pid] || 0) >= 2) return false;
        d.tot[pid] = (d.tot[pid] || 0) + 1; return true;
      }
      if (!d.tried.length) for (const id of Object.keys(g.players)) g.players[id].bz = id === pid ? (p.bz || 0) + 1 : 0; // premier à buzzer : il partira un peu après les autres la prochaine fois
      d.who = pid; d.ms = Math.max(0, Date.now() - (d.ouvre || d.at)); d.step = "answer"; d.mode = null;
      d.until = Date.now() + (g.mode === "teams" ? 15000 : 10000); this.ctx.storage.setAlarm(d.until); // 10 s pour répondre : on ne buzze plus « pour réfléchir après »
      return true;
    }
    if (d.step !== "answer" || d.who !== pid) return false;
    if (Date.now() > d.until + 1500) return this.quizTimeout();
    if (m.t === "mode" && ["qcm", "type"].includes(m.mode) && !d.mode) { d.mode = m.mode; d.until = Math.max(d.solo && g.mode === "teams" ? d.until : 0, Date.now() + (m.mode === "type" ? 20000 : g.mode === "teams" ? 15000 : 10000)); this.ctx.storage.setAlarm(d.until); return true; } // écrire demande plus de temps (+4 pts)
    if (m.t === "joker" && (p.jk ?? 2) > 0) {
      if (m.k === "hint" && !d.hint) {
        const ans = String(d.item[1]), letters = ans.replace(/[^\p{L}\p{N}]/gu, "").length, show = Math.max(1, Math.ceil(letters / 3));
        let n = 0;
        d.hint = [...ans].map((ch) => (/[\p{L}\p{N}]/u.test(ch) ? (n++ < show ? ch : "_") : ch)).join("");
      } else if (m.k === "fifty" && d.mode !== "type" && !d.removed.length && d.choices.length > 2) {
        const right = d.choices.indexOf(d.item[1]), wrong = d.choices.map((_, i) => i).filter((i) => i !== right);
        for (let i = wrong.length - 1; i > 0; i--) { const j = rnd(i + 1); [wrong[i], wrong[j]] = [wrong[j], wrong[i]]; }
        d.removed = wrong.slice(0, 2);
      } else return false;
      p.jk = (p.jk ?? 2) - 1; d.until += 5000; this.ctx.storage.setAlarm(d.until); return true; // un joker coûte aussi du temps
    }
    const typed = m.t === "type" && d.mode === "type" && String(m.text || "").trim();
    if (m.t !== "answer" && !typed) return false;
    let good;
    if (typed) { d.said = clean(m.text, 60); good = mimeMatch(m.text, d.item[1]); }
    else { if (d.mode === "type" || d.removed.includes(m.i | 0)) return false; good = d.choices[m.i | 0] === d.item[1]; d.mode = "qcm"; }
    if (good) { d.tried.push(pid); d.win = pid; d.step = "done"; this.qWin(pid, !!typed); return true; }
    return this.quizRate(pid, d.x2); // on perd 1 point, et le buzz se rouvre pour les autres
  }
  meneur() { // qui choisit la musique : la télé ou le téléphone de l'animateur ; s'ils sont muets, le premier joueur dont le son marche
    let d = "";
    for (const w of this.ctx.getWebSockets()) { let a; try { a = w.deserializeAttachment(); } catch {} if (a?.role !== "tv") continue; if (a.dist) { if (a.ok && a.lp && (!d || a.lp < d)) d = a.lp; } else if ((!a.ro || a.spk) && a.ok !== false) return ""; }
    return d;
  }
  presents() { // joueurs vraiment là (téléphone connecté, ou faux joueur) : on n'attend pas la réponse d'un absent
    const g = this.g, on = new Set(this.ctx.getWebSockets().map((s) => { try { return s.deserializeAttachment()?.pid; } catch { return null; } })), l = Object.keys(g.players).filter((id) => g.players[id].bot || on.has(id));
    return l.length ? l : Object.keys(g.players);
  }
  quizTimeout() { // buzzé mais pas répondu à temps : même sanction qu'une mauvaise réponse
    const g = this.g, d = g.quiz;
    if (!d || d.step !== "answer" || !d.who) return false;
    return this.quizRate(d.who, d.x2);
  }

  // mime : le mimeur voit le mot sur son téléphone, tous les autres écrivent leur réponse pendant 1 minute
  mimeWin(pid) {
    const g = this.g, d = g.mime;
    if (d.found.includes(pid)) return false;
    d.found.push(pid);
    if (d.eq != null) { // équipes : la première bonne réponse termine l'épreuve
      const vol = this.eqDe(pid) !== d.eq, n = vol ? 2 : 3;
      this.ptsTo(pid, n); d.pts = { [pid]: n }; d.vole = vol; d.step = "done"; return true;
    }
    const rank = d.found.length, pts = rank === 1 ? 3 : rank === 2 ? 2 : 1; // le plus rapide gagne le plus
    this.ptsTo(pid, pts - (d.part?.[pid] || 0)); // le demi-point déjà gagné est déduit
    if (d.draw) { if (rank <= 2) this.ptsTo(d.pid, rank === 1 ? 2 : 1); } // dessin : le dessinateur gagne +2 quand le 1er trouve, +1 au 2e, puis plus rien
    else if (rank === 1) this.ptsTo(d.pid, 1); // le mimeur marque 1 point s'il fait trouver au moins une personne (anti-triche)
    d.pts = { ...(d.pts || {}), [pid]: pts };
    if (Object.keys(g.players).every((id) => id === d.pid || d.found.includes(id))) d.step = "done";
    return true;
  }

  volSec(d) { return Math.round((d.sec || (d.draw ? 120 : 60)) / 3); }
  mimeAnswer(pid, text) {
    const g = this.g, d = g.mime;
    if (g.stage !== "mime" || !d || d.step !== "play" || pid === d.pid || !g.players[pid] || d.found.includes(pid) || !String(text).trim()) return false;
    if (Date.now() > d.end + 1500 || Date.now() < d.at || this.mimeReserve(pid)) return false;
    const M = morceaux(d.word), multi = M.length >= 2, fk = ((d.fk ||= {})[pid] ||= []), neufs = multi ? trouves(text, M).filter((x) => !fk.includes(x)) : [];
    fk.push(...neufs); // les morceaux déjà trouvés restent acquis : il ne reste qu'à trouver la suite
    if (multi && d.draw ? fk.length >= M.length : mimeMatch(text, d.word) || (multi && fk.length >= M.length)) { d.answers.push({ pid, text: clean(text, 60), ok: true }); return this.mimeWin(pid); }
    if (neufs.length) { // une partie de la phrase : +1 (une seule fois), et on continue à chercher
      d.part ||= {}; if (!d.part[pid]) { d.part[pid] = 1; if (d.eq == null) this.ptsTo(pid, 1); }
      d.answers.push({ pid, text: clean(text, 60), ok: false, part: true }); return true;
    }
    if (d.answers.filter((x) => x.pid === pid && !x.part).length >= 12) return false;
    d.answers.push({ pid, text: clean(text, 60), ok: false }); return true;
  }

  mimeValidate(i) { // le mimeur (ou l'animateur) valide une réponse que l'appli n'a pas reconnue
    const g = this.g, d = g.mime, x = d?.answers[i];
    if (g.stage !== "mime" || !d || d.step !== "play" || !x || x.ok) return false;
    x.ok = true;
    return this.mimeWin(x.pid);
  }

  podium(tm, players) { // fin de partie : tous les ex æquo gagnent, puis les suivants
    const g = this.g, all = (tm ? tm.map((t, i) => ({ name: `${t.ico} Équipe ${t.name}`, v: g.ts[i], team: true, color: t.color, mb: this.eqMembres(i) })) : players.map(([id, p]) => ({ name: p.name, v: p.pts, pid: id, face: p.face || 0 }))).sort((a, b) => b.v - a.v);
    all.forEach((x) => (x.rank = 1 + all.filter((y) => y.v > x.v).length));
    return { winners: all.filter((x) => x.rank === 1), podium: all.filter((x) => x.rank > 1).slice(0, 3) };
  }
  rangs() { const g = this.g, l = Object.entries(g.players).map(([id, p]) => ({ name: p.name, pid: id, face: p.face || 0, pts: p.pts, active: g.turn?.pid === id })).sort((a, b) => b.pts - a.pts); return l.map((x) => ({ ...x, rank: 1 + l.filter((y) => y.pts > x.pts).length })); } // tous les joueurs, ex æquo au même rang
  soloBoard() { // tableau solo : tous si 4 joueurs ou moins, sinon les 3 premiers (le classement complet = bouton de l'animateur), le joueur du moment s'il est plus loin, et « +N autres » (lisible même à 15 joueurs)
    const g = this.g;
    const all = Object.entries(g.players).map(([id, p]) => ({ name: p.name, pid: id, face: p.face || 0, pts: p.pts, active: g.turn?.pid === id })).sort((a, b) => b.pts - a.pts).map((x, i) => ({ ...x, rank: i + 1 }));
    const lim = all.length <= 4 ? 4 : 3, top = all.slice(0, lim), act = all.find((x) => x.active && x.rank > lim);
    if (act) top.push(act);
    if (all.length > top.length) top.push({ more: all.length - top.length });
    return top;
  }

  dictonFinish() { // dicton : le plus rapide à retrouver les mots gagne 2, les autres bonnes réponses 1
    const d = this.g.mini; d.step = "done"; d.res = {};
    let first = true;
    for (const id of this.parEquipe(Object.entries(d.ans).sort((x, y) => x[1].ms - y[1].ms).map(([id]) => id))) { const n = first ? 2 : 1; first = false; this.ptsTo(id, n); d.res[id] = n; }
    return true;
  }
  bacFinish() { // petit bac : le plus rapide gagne 2, le deuxième 1 ; l'animateur peut refuser un mot
    const d = this.g.mini; d.step = "done"; d.res = {};
    this.parEquipe(Object.entries(d.ans).sort((x, y) => x[1].ms - y[1].ms).map(([id]) => id)).slice(0, 2).forEach((id, i) => { const n = i === 0 ? 2 : 1; this.ptsTo(id, n); d.res[id] = n; });
    return true;
  }
  vfFinish() { // vrai ou faux : le plus rapide parmi les bonnes réponses gagne 2, les autres bonnes réponses 1
    const g = this.g, d = g.mini;
    d.step = "done"; d.res = {};
    let first = true;
    for (const id of this.parEquipe(Object.entries(d.ans).filter(([, a]) => a.a === d.item[1]).sort((x, y) => x[1].ms - y[1].ms).map(([id]) => id))) { const n = first ? 2 : 1; first = false; this.ptsTo(id, n); d.res[id] = n; }
    return true;
  }

  predAnswerStart() { // pari : les paris sont faits, le joueur dont c'est le tour répond
    const d = this.g.mini;
    d.step = "answer"; d.until = Date.now() + 15000; this.ctx.storage.setAlarm(d.until);
    return true;
  }

  predFinish(i) { // le joueur gagne 2 s'il a bon, chaque parieur qui avait vu juste gagne 1
    const g = this.g, d = g.mini;
    d.pick = i; d.ok = i != null && d.choices[i] === d.item[1]; d.step = "done";
    if (d.ok) this.ptsTo(g.turn.pid, 2);
    for (const id of this.parEquipe(Object.keys(d.bets).filter((id) => g.players[id] && d.bets[id] === d.ok))) this.ptsTo(id, 1);
    return true;
  }

  miniDl() { // prochaine échéance d'un mini-jeu en cours
    const d = this.g.stage === "mini" ? this.g.mini : null;
    if (!d) return 0;
    if ((d.chal || d.auto) && d.step === "done") return d.autoAt || 0;
    if (d.type === "chaise") return d.step === "music" ? d.stopAt : d.step === "buzz" ? d.until : 0;
    return ["play", "bet", "answer", "vote"].includes(d.step) && d.until ? d.until : 0;
  }

  calcStart(cid) { // défi : un joueur provoque quelqu'un, 2 fois par partie. Après le duel, le tour reprend là où il en était
    const g = this.g, p = g.players[cid];
    if (!p || g.minis || g.stage !== "idle" || !this.group() || g.rulesOpen || g.pause || (p.dfl ?? 2) < 1) return false;
    const others = Object.keys(g.players).filter((id) => id !== cid && !(g.mode === "teams" && g.players[id].team === p.team));
    if (!others.length) return false;
    const top = Math.max(...others.map((id) => g.players[id].pts)), lead = others.filter((id) => g.players[id].pts === top);
    p.dfl = (p.dfl ?? 2) - 1;
    g.cur = null; g.duel = null; g.mime = null; g.quiz = null;
    g.mini = { type: "calc", kind: "calc", step: "ready", at: 0, until: 0, chal: cid, a: cid, b: lead[rnd(lead.length)], opts: others, lvl: "moyen", qs: calcQs("moyen"), text: this.pickDefi(), win: null, cur: 0, sc: {}, wrong: {}, prev: null, qat: 0 };
    g.stage = "mini"; this.calcType(this.duels()[0]); return true;
  }

  minisDuel() { // partie Mini-jeux : un jeu tiré au hasard, le joueur du moment choisit son adversaire (le mieux classé est présélectionné)
    const g = this.g, cid = g.turn?.pid;
    if (!g.players[cid]) return false;
    const others = Object.keys(g.players).filter((id) => id !== cid);
    if (!others.length) return false;
    const top = Math.max(...others.map((id) => g.players[id].pts)), lead = others.filter((id) => g.players[id].pts === top);
    g.cur = null; g.duel = null; g.mime = null; g.quiz = null;
    g.mini = { type: "calc", kind: "calc", step: "ready", at: 0, until: 0, auto: true, a: cid, b: lead[rnd(lead.length)], opts: others, lvl: "moyen", qs: calcQs("moyen"), text: "", win: null, cur: 0, sc: {}, wrong: {}, prev: null, qat: 0 };
    g.stage = "mini"; const l = this.duels(); this.calcType(l[rnd(l.length)]); return true;
  }

  fightVoteStart() { // défi face à face : les autres joueurs votent pour le gagnant (pas d'animateur)
    const g = this.g, d = g.mini, others = Object.keys(g.players).filter((id) => id !== d.a && id !== d.b);
    d.step = "vote"; d.vt = {}; d.voters = others.length ? others : [d.a, d.b];
    d.until = Date.now() + 25000; this.ctx.storage.setAlarm(d.until); return true;
  }

  fightTally() {
    const d = this.g.mini, v = Object.values(d.vt), ca = v.filter((x) => x === d.a).length, cb = v.filter((x) => x === d.b).length;
    d.step = "done"; d.win = ca > cb ? d.a : cb > ca ? d.b : "tie";
    if (d.win !== "tie") { d.lose = d.win === d.a ? d.b : d.a; this.ptsTo(d.win, 2); this.ptsTo(d.lose, -2); }
    d.autoAt = Date.now() + 9000; this.ctx.storage.setAlarm(d.autoAt); return true;
  }

  pickDefi() {
    const g = this.g; g.usedD ||= [];
    return this.tire("usedD", DEFIS);
  }

  adminDuel(k, a, b) { // l'animateur lance n'importe quel jeu entre deux joueurs au choix (sans toucher aux défis restants)
    const g = this.g;
    if (g.stage !== "idle" || !g.players[a] || !g.players[b] || a === b || !(k === "fight" || k in DUEL_KEYS)) return false;
    g.rulesOpen = false; g.cur = null; g.duel = null; g.mime = null; g.quiz = null;
    g.mini = { type: "calc", kind: "calc", step: "ready", at: 0, until: 0, chal: a, adm: true, a, b, opts: Object.keys(g.players).filter((id) => id !== a), lvl: "moyen", qs: calcQs("moyen"), text: this.pickDefi(), win: null, cur: 0, sc: {}, wrong: {}, prev: null, qat: 0 };
    g.stage = "mini"; return this.calcType(k, true);
  }
  calcType(t, force) { // le joueur qui défie choisit l'épreuve : calcul ou face à face
    const d = this.g.mini;
    if (this.g.stage !== "mini" || !d || !(d.chal || d.auto) || d.step !== "ready" || !(force || this.duels().includes(t))) return false;
    if (t === "fight") { d.type = "fight"; return true; }
    if (GAME_K.includes(t)) { d.type = "game"; d.kind = t; d.sc = {}; return true; }
    d.type = "calc"; d.kind = t; d.qs = (d.pris ||= {})[t] || (t === "quiz" ? this.quizQs() : t === "vf" ? this.vfQs() : calcQs(d.lvl || "moyen")); if (t === "quiz" || t === "vf") d.pris[t] = d.qs; return true;
  }

  calcVs(id) { // le joueur (ou l'animateur) choisit qui il provoque
    const d = this.g.mini;
    if (this.g.stage !== "mini" || !d || !d.opts || d.step !== "ready" || !d.opts.includes(id)) return false;
    d.b = id; return true;
  }

  calcLvl(l) { // le joueur au feu règle la difficulté
    const d = this.g.mini;
    if (this.g.stage !== "mini" || !d || d.type !== "calc" || (d.kind || "calc") !== "calc" || d.step !== "ready" || !CALC_L.includes(l)) return false;
    d.lvl = l; d.qs = calcQs(l); return true;
  }

  // duel vrai ou faux / quiz : les mêmes questions pour les deux, mais chacun avance à son rythme (10 s ou 20 s maximum par question)
  vfdBegin() { const d = this.g.mini, now = Date.now(), u = () => ({ i: 0, ok: 0, ms: 0, rep: [], at: now, until: now + DUEL_MS[d.kind] }); d.vfd = { [d.a]: u(), [d.b]: u() }; d.sc = {}; return this.vfdArm(); }
  vfdArm() { // réveil sur la première phrase qui arrive au bout de son temps
    const d = this.g.mini, l = [d.a, d.b].map((id) => d.vfd[id]).filter((u) => u.i < d.qs.length);
    if (l.length) { d.until = Math.min(...l.map((u) => u.until)); this.ctx.storage.setAlarm(d.until); return true; }
    const A = d.vfd[d.a], B = d.vfd[d.b], now = Date.now();
    d.sc = { [d.a]: A.ok, [d.b]: B.ok }; d.step = "done"; d.until = 0;
    const w = A.ok !== B.ok ? (A.ok > B.ok ? d.a : d.b) : A.ok && A.ms !== B.ms ? (A.ms < B.ms ? d.a : d.b) : null; // autant de justes : le plus rapide l'emporte
    if (!w) d.win = "tie"; else { d.win = w; d.lose = w === d.a ? d.b : d.a; d.fast = A.ok === B.ok; this.ptsTo(d.win, 2); this.ptsTo(d.lose, -2); }
    if (d.chal || d.auto) { d.autoAt = now + 14000; this.ctx.storage.setAlarm(d.autoAt); }
    return true;
  }
  vfdNote(pid, v) { const d = this.g.mini, u = d.vfd[pid], now = Date.now(), ok = v === d.qs[u.i].v; u.rep.push(v == null ? null : ok); if (ok) u.ok++; u.ms += Math.min(DUEL_MS[d.kind], now - u.at); u.i++; u.at = now; u.until = now + DUEL_MS[d.kind]; }
  vfdAnswer(pid, v, i) {
    const d = this.g.mini, u = d.vfd?.[pid], n = Number(v);
    if (!u || u.i >= d.qs.length || !Number.isInteger(n) || n < 0 || n >= d.qs[u.i].o.length || (i != null && i !== u.i)) return false; // i : la phrase vue par le joueur, un double appui ne répond pas à la suivante
    this.vfdNote(pid, n); return this.vfdArm();
  }
  vfdTick() { const d = this.g.mini, now = Date.now(); if (!d.vfd) return this.vfdBegin(); for (const id of [d.a, d.b]) if (d.vfd[id].i < d.qs.length && now >= d.vfd[id].until - 150) this.vfdNote(id, null); return this.vfdArm(); }

  calcAnswer(pid, v) {
    if (SOLO_K.includes(this.g.mini.kind)) return false;
    const d = this.g.mini, q = d.qs[d.cur], txt = String(v ?? "").trim().replace(",", "."), n = Number(txt);
    if (!txt || !Number.isFinite(n)) return false;
    if (n === q.v) { d.sc[pid] = (d.sc[pid] || 0) + 1; d.lastWin = pid; return this.calcNext(); }
    d.wrong[pid] = 1; // un seul essai par calcul
    if (d.wrong[d.a] && d.wrong[d.b]) { d.lastWin = null; return this.calcNext(); }
    return true;
  }

  // ---- petits jeux de défi sur téléphone : Réflexe (premier à taper quand ça passe au vert) et Penalty (tir / plongeon) ----
  gameBegin() {
    const d = this.g.mini; d.step = "play"; d.sc = {}; d.rd = 0; d.last = null; d.fin = false;
    const f = { ref: "refRound", tap: "tapBegin", rps: "rpsRound", pen: "penRound", hot: "hotBegin", arm: "armBegin", s5: "s5Begin", simon: "simonRound", odd: "oddRound", ttt: "tttRound", bat: "batBegin", pendu: "penduRound" }[d.kind];
    return this[f]();
  }
  // ---- nouveaux jeux : patate chaude, bras de fer, stop à 5 s, Simon, intrus, morpion, bataille navale ----
  otherOf(id) { const d = this.g.mini; return id === d.a ? d.b : d.a; }
  hotBegin() { const d = this.g.mini, now = Date.now(); d.ph = "play"; d.holder = rnd(2) ? d.a : d.b; d.passes = 0; d.boomed = null; d.tot = 8000 + rnd(9000); d.until = now + d.tot; this.ctx.storage.setAlarm(d.until); return true; }
  hotTap(pid) { const d = this.g.mini; if (d.ph !== "play" || pid !== d.holder) return false; d.holder = this.otherOf(pid); d.passes++; return true; }
  armBegin() { const d = this.g.mini; d.ph = "wait"; d.pos = 0; d.until = Date.now() + 3000; this.ctx.storage.setAlarm(d.until); return true; }
  armTap(pid, v) {
    const d = this.g.mini, n = Math.min(10, Math.max(0, Math.floor(Number(v) || 0)));
    if (d.ph !== "go" || !n) return false;
    d.pos = Math.max(-50, Math.min(50, d.pos + (pid === d.a ? n : -n)));
    if (Math.abs(d.pos) >= 50) return this.armEnd();
    return true;
  }
  armEnd() { const d = this.g.mini; d.sc = { [d.a]: d.pos > 0 ? 1 : 0, [d.b]: d.pos < 0 ? 1 : 0 }; return this.gameFinish(); }
  s5Begin() { const d = this.g.mini; d.tg = [4, 5, 6, 7, 8, 9, 10, 12, 15][rnd(9)]; d.ph = "wait"; d.st = {}; d.until = Date.now() + 3000; this.ctx.storage.setAlarm(d.until); return true; }
  s5Tap(pid) {
    const d = this.g.mini, now = Date.now();
    if (d.ph !== "go" || pid in d.st) return false;
    d.st[pid] = now - d.t0;
    return d.a in d.st && d.b in d.st ? this.s5End() : true;
  }
  s5End() {
    const d = this.g.mini, df = (id) => (id in d.st ? Math.abs(d.st[id] - (d.tg || 5) * 1000) : Infinity), x = df(d.a), y = df(d.b);
    d.sc = { [d.a]: x < y ? 1 : 0, [d.b]: y < x ? 1 : 0 }; return this.gameFinish();
  }
  simonRound() {
    const d = this.g.mini, now = Date.now(); d.len = Math.min(9, 3 + (d.rd || 0));
    d.seq = Array.from({ length: d.len }, () => rnd(4)); d.ph = "show"; d.prog = {}; d.fail = {}; d.done = {}; d.last = null;
    d.until = now + 3000 + d.len * 800 + 1800; this.ctx.storage.setAlarm(d.until); return true; // 3 s pour se préparer avant que les couleurs s'allument
  }
  simonTap(pid, v) {
    const d = this.g.mini;
    if (d.ph !== "in" || d.done[pid] || d.fail[pid] || !Number.isInteger(v) || v < 0 || v > 3) return false;
    const i = d.prog[pid] || 0;
    if (v === d.seq[i]) { d.prog[pid] = i + 1; if (i + 1 >= d.len) d.done[pid] = true; } else d.fail[pid] = true;
    const fin = (id) => d.done[id] || d.fail[id];
    return fin(d.a) && fin(d.b) ? this.simonResolve() : true;
  }
  simonResolve() { const d = this.g.mini, da = !!d.done[d.a], db = !!d.done[d.b]; return this.gameRes(da && !db ? d.a : db && !da ? d.b : null, { len: d.len }); }
  oddRound() {
    const d = this.g.mini, [x, y] = ODD_PAIRS[rnd(ODD_PAIRS.length)], sw = rnd(2);
    d.og = { b: sw ? x : y, o: sw ? y : x, p: rnd(30) }; d.ph = "play"; d.wrong = {}; d.last = null; d.until = Date.now() + 12000; this.ctx.storage.setAlarm(d.until); return true;
  }
  oddTap(pid, v) {
    const d = this.g.mini;
    if (d.ph !== "play" || d.wrong[pid] || !Number.isInteger(v) || v < 0 || v > 29) return false;
    if (v === d.og.p) return this.gameRes(pid, {});
    d.wrong[pid] = 1;
    return d.wrong[d.a] && d.wrong[d.b] ? this.gameRes(null, {}) : true;
  }
  penduRound() { // pendu : un mot caché, chacun son tour une lettre ; une erreur = une partie du bonhomme (7 = pendu)
    const d = this.g.mini, g = this.g; g.usedPD ||= [];
    const i = this.tire("usedPD", PENDU_WORDS.map((_, i) => i));
    d.w = PENDU_WORDS[i]; d.g = []; d.err = 0; d.ph = "play"; d.tt = (d.rd || 0) % 2 === 0 ? d.a : d.b; d.last = null; d.until = Date.now() + 15000; this.ctx.storage.setAlarm(d.until); return true;
  }
  penduTap(pid, v) {
    const d = this.g.mini;
    if (d.ph !== "play" || pid !== d.tt || !Number.isInteger(v) || v < 0 || v > 25) return false;
    const L = String.fromCharCode(65 + v); if (d.g.includes(L)) return false;
    d.g.push(L);
    if (d.w.includes(L)) { if (d.w.split("").every((c) => d.g.includes(c))) return this.gameRes(pid, { word: d.w }); d.until = Date.now() + 15000; this.ctx.storage.setAlarm(d.until); return true; } // bonne lettre : on rejoue, la main ne passe qu'après une erreur
    else if (++d.err >= 7) return this.gameRes(this.otherOf(pid), { word: d.w, hung: true });
    d.tt = this.otherOf(pid); d.until = Date.now() + 15000; this.ctx.storage.setAlarm(d.until); return true;
  }
  penduBot(mn) { const f = "EAISNRTOLUDCMPVGBFHQJXYZKW".split("").filter((c) => !mn.g.includes(c)); return f[Math.min(f.length - 1, rnd(3))].charCodeAt(0) - 65; }
  tttRound() { const d = this.g.mini; d.bd = Array(9).fill(0); d.ph = "play"; d.tt = (d.rd || 0) % 2 === 0 ? d.a : d.b; d.last = null; d.until = Date.now() + 10000; this.ctx.storage.setAlarm(d.until); return true; }
  tttTap(pid, v) {
    const d = this.g.mini;
    if (d.ph !== "play" || pid !== d.tt || !Number.isInteger(v) || v < 0 || v > 8 || d.bd[v]) return false;
    const mk = pid === d.a ? 1 : 2; d.bd[v] = mk;
    const line = TTT_L.find((l) => l.every((i) => d.bd[i] === mk));
    if (line) return this.gameRes(pid, { line });
    if (d.bd.every((x) => x)) return this.gameRes(null, { draw: true });
    d.tt = this.otherOf(pid); d.until = Date.now() + 10000; this.ctx.storage.setAlarm(d.until); return true;
  }
  tttBot(mn) { // un faux joueur : gagne s'il peut, bloque sinon, sinon au hasard
    const me = mn.tt === mn.a ? 1 : 2, op = 3 - me, free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !mn.bd[i]);
    const win = (m) => free.find((i) => TTT_L.some((l) => l.includes(i) && l.every((j) => (j === i ? true : mn.bd[j] === m))));
    return win(me) ?? win(op) ?? free[rnd(free.length)];
  }
  batBegin() { const d = this.g.mini; d.ph = "place"; d.ships = { [d.a]: [], [d.b]: [] }; d.sh = { [d.a]: [], [d.b]: [] }; d.until = Date.now() + 25000; this.ctx.storage.setAlarm(d.until); return true; }
  batStart() { const d = this.g.mini; d.ph = "play"; d.tt = rnd(2) ? d.a : d.b; d.until = Date.now() + 8000; this.ctx.storage.setAlarm(d.until); return true; }
  batFree(id) { const d = this.g.mini, f = []; for (let i = 0; i < 16; i++) if (!d.ships[id].includes(i)) f.push(i); return f; }
  batTap(pid, v) {
    const d = this.g.mini;
    if (!Number.isInteger(v) || v < 0 || v > 15) return false;
    if (d.ph === "place") {
      const l = d.ships[pid], i = l.indexOf(v);
      if (i >= 0) l.splice(i, 1); else if (l.length < 3) l.push(v); else return false;
      return d.ships[d.a].length === 3 && d.ships[d.b].length === 3 ? this.batStart() : true;
    }
    if (d.ph !== "play" || pid !== d.tt || d.sh[pid].includes(v)) return false;
    const opp = this.otherOf(pid); d.sh[pid].push(v);
    if (d.ships[opp].every((c) => d.sh[pid].includes(c))) { d.sc = { [pid]: 1, [opp]: 0 }; return this.gameFinish(); }
    d.tt = opp; d.until = Date.now() + 8000; this.ctx.storage.setAlarm(d.until); return true;
  }
  gamePlan(mn) { // ce que font les faux joueurs dans chaque jeu : qui agit, après combien de temps, et quoi
    const g = this.g, k = mn.kind, ph = mn.ph, bots = [mn.a, mn.b].filter((id) => g.players[id]?.bot);
    let act = [], delay = 1500 + rnd(3500), val = () => rnd(3);
    if (k === "ref") { act = ph === "go" ? bots : []; delay = 450 + rnd(700); val = () => 0; }
    else if (k === "tap" || k === "arm") { act = ph === "go" ? bots : []; delay = 300; val = () => 1 + rnd(3); }
    else if (k === "rps") act = bots.filter((id) => (id === mn.a ? mn.pa == null : mn.pb == null));
    else if (k === "pen") act = ph !== "pick" ? [] : bots.filter((id) => (id === mn.shooter ? mn.shot == null : mn.dive == null));
    else if (k === "hot") { act = ph === "play" && bots.includes(mn.holder) ? [mn.holder] : []; delay = 400 + rnd(900); val = () => 0; }
    else if (k === "s5") { act = ph === "go" ? bots.filter((id) => !(id in mn.st)) : []; delay = (mn.tg || 5) * 1000 - 500 + rnd(1000); val = () => 0; }
    else if (k === "simon") { act = ph === "in" ? bots.filter((id) => !mn.done[id] && !mn.fail[id]) : []; delay = 500 + rnd(500); val = (id) => { const c = mn.seq[mn.prog[id] || 0]; return rnd(100) < 88 ? c : (c + 1) % 4; }; }
    else if (k === "odd") { act = ph === "play" ? bots.filter((id) => !mn.wrong[id]) : []; val = () => (rnd(100) < 70 ? mn.og.p : (mn.og.p + 1 + rnd(29)) % 30); }
    else if (k === "pendu") { act = ph === "play" && bots.includes(mn.tt) ? [mn.tt] : []; delay = 1500 + rnd(1500); val = () => this.penduBot(mn); }
    else if (k === "ttt") { act = ph === "play" && bots.includes(mn.tt) ? [mn.tt] : []; delay = 700 + rnd(1300); val = () => this.tttBot(mn); }
    else if (k === "bat") { if (ph === "place") act = bots.filter((id) => mn.ships[id].length < 3); else if (ph === "play" && bots.includes(mn.tt)) act = [mn.tt]; delay = 700 + rnd(1000); val = (id) => this.batBotCell(mn, id); }
    return { act, delay, val };
  }
  batBotCell(mn, id) {
    if (mn.ph === "place") { const f = this.batFree(id); return f[rnd(f.length)]; }
    const f = []; for (let i = 0; i < 16; i++) if (!mn.sh[id].includes(i)) f.push(i); return f[rnd(f.length)];
  }
  tapBegin() { const d = this.g.mini; d.ph = "wait"; d.until = Date.now() + 3000; this.ctx.storage.setAlarm(d.until); return true; } // 3 s pour se préparer, puis 10 s de tape-tape
  rpsRound() { const d = this.g.mini; d.ph = "pick"; d.pa = null; d.pb = null; d.last = null; d.until = Date.now() + 10000; this.ctx.storage.setAlarm(d.until); return true; }
  rpsResolve() { // 0 pierre, 1 feuille, 2 ciseaux
    const d = this.g.mini, { pa, pb } = d;
    const w = pa == null && pb == null ? null : pa == null ? d.b : pb == null ? d.a : pa === pb ? null : (pa - pb + 3) % 3 === 1 ? d.a : d.b;
    return this.gameRes(w, { pa, pb });
  }
  gameTick() {
    const d = this.g.mini;
    if (d.ph === "res") return d.fin ? this.gameFinish() : this[{ ref: "refRound", rps: "rpsRound", simon: "simonRound", odd: "oddRound", ttt: "tttRound", pendu: "penduRound" }[d.kind] || "penRound"]();
    if (d.kind === "hot") { const l = d.holder; d.boomed = l; d.sc = { [this.otherOf(l)]: 1, [l]: 0 }; return this.gameFinish(); }
    if (d.kind === "arm") { if (d.ph === "wait") { d.ph = "go"; d.until = Date.now() + 20000; this.ctx.storage.setAlarm(d.until); return true; } return this.armEnd(); }
    if (d.kind === "s5") { if (d.ph === "wait") { d.ph = "go"; d.t0 = Date.now(); d.until = d.t0 + ((d.tg || 5) + 4) * 1000; this.ctx.storage.setAlarm(d.until); return true; } return this.s5End(); }
    if (d.kind === "simon") { if (d.ph === "show") { d.ph = "in"; d.until = Date.now() + 8000 + d.len * 1500; this.ctx.storage.setAlarm(d.until); return true; } return this.simonResolve(); }
    if (d.kind === "odd") return this.gameRes(null, {});
    if (d.kind === "pendu") { const f = []; for (let i = 0; i < 26; i++) if (!d.g.includes(String.fromCharCode(65 + i))) f.push(i); return this.penduTap(d.tt, f[rnd(f.length)]); }
    if (d.kind === "ttt") { const f = d.bd.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0); return this.tttTap(d.tt, f[rnd(f.length)]); }
    if (d.kind === "bat") { if (d.ph === "place") { for (const id of [d.a, d.b]) while (d.ships[id].length < 3) { const f = this.batFree(id); d.ships[id].push(f[rnd(f.length)]); } return this.batStart(); } const f = []; for (let i = 0; i < 16; i++) if (!d.sh[d.tt].includes(i)) f.push(i); return this.batTap(d.tt, f[rnd(f.length)]); }
    if (d.kind === "tap") { if (d.ph === "wait") { d.ph = "go"; d.until = Date.now() + 10000; this.ctx.storage.setAlarm(d.until); return true; } return this.gameFinish(); }
    if (d.kind === "rps") return this.rpsResolve();
    if (d.kind === "ref") { if (d.ph === "wait") { d.ph = "go"; d.goReal = Date.now(); d.until = d.goReal + 5000; this.ctx.storage.setAlarm(d.until); return true; } return this.gameRes(null); } // personne n'a tapé : manche nulle
    if (d.ph === "role") { d.ph = "pick"; d.until = Date.now() + 12000; this.ctx.storage.setAlarm(d.until); return true; } // 3 s pour voir son rôle, puis 12 s pour choisir
    return this.penResolve();
  }
  refRound() { const d = this.g.mini, now = Date.now(); d.ph = "wait"; d.goAt = now + 2000 + rnd(4000); d.until = d.goAt; d.last = null; this.ctx.storage.setAlarm(d.until); return true; }
  gameRes(w, extra = {}) { // fin d'une manche / d'un tir : on montre le résultat 2,5 s puis on enchaîne
    const d = this.g.mini, now = Date.now();
    if (w) d.sc[w] = (d.sc[w] || 0) + 1;
    d.rd = (d.rd || 0) + 1; d.ph = "res"; d.until = now + (d.kind === "ref" ? 2500 : d.kind === "pen" ? 7000 : d.kind === "pendu" ? 5500 : 3500); this.ctx.storage.setAlarm(d.until);
    const sa = d.sc[d.a] || 0, sb = d.sc[d.b] || 0;
    const need = { ref: 2, rps: 2, simon: 2, odd: 3, ttt: 2, pendu: 1 }[d.kind], cap = { ref: 5, rps: 7, simon: 5, odd: 5, ttt: 5, pendu: 1 }[d.kind];
    d.fin = need ? sa >= need || sb >= need || d.rd >= cap : d.rd >= 10 || (d.rd >= 6 && d.rd % 2 === 0 && sa !== sb);
    d.last = { w, ...extra }; return true;
  }
  gameFinish() {
    const d = this.g.mini, sa = d.sc[d.a] || 0, sb = d.sc[d.b] || 0;
    d.step = "done"; d.ph = null;
    if (sa === sb) d.win = "tie";
    else { d.win = sa > sb ? d.a : d.b; d.lose = sa > sb ? d.b : d.a; this.ptsTo(d.win, 2); this.ptsTo(d.lose, -2); }
    d.autoAt = Date.now() + 9000; this.ctx.storage.setAlarm(d.autoAt); return true;
  }
  penRound() { const d = this.g.mini, now = Date.now(); d.ph = "role"; d.shooter = d.rd % 2 === 0 ? d.a : d.b; d.keeper = d.shooter === d.a ? d.b : d.a; d.shot = null; d.dive = null; d.last = null; d.until = now + (d.rd ? 3000 : 6000); /* premier tir : la bannière du défi cache le rôle au début */ this.ctx.storage.setAlarm(d.until); return true; }
  penResolve() {
    const d = this.g.mini, goal = d.shot != null && d.shot !== d.dive;
    return this.gameRes(goal ? d.shooter : null, { shooter: d.shooter, keeper: d.keeper, shot: d.shot, dive: d.dive, goal });
  }
  gameTap(pid, v) {
    const d = this.g.mini, now = Date.now();
    if (["hot", "arm", "s5", "simon", "odd", "ttt", "bat", "pendu"].includes(d.kind)) return this[d.kind + "Tap"](pid, v);
    if (d.kind === "ref") {
      const other = pid === d.a ? d.b : d.a;
      if (d.ph === "wait") return this.gameRes(other, { fs: pid });
      if (d.ph === "go") return this.gameRes(pid, { ms: now - d.goReal });
      return false;
    }
    if (d.kind === "tap") { // tape-tape : le téléphone envoie ses taps par paquets
      const n = Math.min(10, Math.max(0, Math.floor(Number(v) || 0)));
      if (d.ph !== "go" || !n) return false;
      d.sc[pid] = (d.sc[pid] || 0) + n; return true;
    }
    if (d.kind === "rps") {
      if (d.ph !== "pick" || !Number.isInteger(v) || v < 0 || v > 2) return false;
      const k = pid === d.a ? "pa" : "pb"; if (d[k] != null) return false; d[k] = v;
      return d.pa != null && d.pb != null ? this.rpsResolve() : true;
    }
    if (d.ph !== "pick" || !Number.isInteger(v) || v < 0 || v > 2) return false;
    if (pid === d.shooter && d.shot == null) d.shot = v; else if (pid === d.keeper && d.dive == null) d.dive = v; else return false;
    return d.shot != null && d.dive != null ? this.penResolve() : true;
  }

  calcNext() {
    const g = this.g, d = g.mini, now = Date.now();
    d.prev = { t: d.qs[d.cur].t, v: d.qs[d.cur].o ? d.qs[d.cur].o[d.qs[d.cur].v] : d.qs[d.cur].v, who: d.lastWin || null }; d.lastWin = null; d.wrong = {};
    if (++d.cur >= d.qs.length) { // fin : le meilleur gagne +2, l'autre perd 2
      const sa = d.sc[d.a] || 0, sb = d.sc[d.b] || 0;
      d.step = "done";
      if (sa === sb) d.win = "tie";
      else { d.win = sa > sb ? d.a : d.b; d.lose = sa > sb ? d.b : d.a; this.ptsTo(d.win, 2); this.ptsTo(d.lose, -2); }
      if (d.chal || d.auto) { d.autoAt = now + 9000; this.ctx.storage.setAlarm(d.autoAt); } // le défi est fini : la partie reprend toute seule
      return true;
    }
    d.qat = now; d.until = now + (DUEL_MS[d.kind] || 15000); this.ctx.storage.setAlarm(d.until);
    return true;
  }

  miniTick() {
    const g = this.g, d = g.mini, now = Date.now();
    if (g.stage !== "mini" || !d) return false;
    if (d.type === "vf" && d.step === "play" && now >= d.until - 300) return this.vfFinish();
    if (d.type === "dicton" && d.step === "play" && now >= d.until - 300) return this.dictonFinish();
    if (d.type === "bac" && d.step === "play" && now >= d.until - 300) return this.bacFinish();
    if ((d.chal || d.auto) && d.step === "done" && d.autoAt && now >= d.autoAt - 300) { this.command({ t: "next" }); return true; }
    if (d.type === "calc" && SOLO_K.includes(d.kind) && d.step === "play") return now >= d.until - 150 ? this.vfdTick() : false;
    if (d.type === "calc" && d.step === "play" && now >= d.until - 300) return this.calcNext();
    if (d.type === "game" && d.step === "play" && now >= d.until - 150) return this.gameTick();
    if (d.type === "fight" && d.chal && d.step === "play" && now >= d.until - 300) return this.fightVoteStart();
    if (d.type === "fight" && d.chal && d.step === "vote" && now >= d.until - 300) return this.fightTally();
    if (d.type === "chaise") {
      if (d.step === "music" && now >= d.stopAt - 300) { d.step = "buzz"; d.t0 = now; d.until = now + 8000; this.ctx.storage.setAlarm(d.until); return true; }
      if (d.step === "buzz" && now >= d.until - 300) { d.step = "done"; return true; }
    }
    if (d.type === "pred") {
      if (d.step === "bet" && now >= d.until - 300) return this.predAnswerStart();
      if (d.step === "answer" && now >= d.until - 300) return this.predFinish(null);
    }
    return false;
  }

  async alarm() {
    const g = this.g;
    if (g) {
      if (g.mime?.step === "play" && Date.now() >= g.mime.end - 1500) { // le temps du mime est écoulé
        g.mime.step = "done";
        await this.save(); this.broadcast();
      } else if (g.mime?.step === "play" && g.mime.volAt && !g.mime.vol && Date.now() >= g.mime.volAt - 300) { g.mime.vol = true; await this.save(); this.broadcast(); this.botTick(); } // équipes : les adversaires peuvent voler
      if (g.stage === "mini" && this.miniTick()) { await this.save(); this.broadcast(); this.botTick(); }
      if (g.stage === "quiz" && g.quiz?.step === "answer" && Date.now() >= g.quiz.until - 300 && this.quizTimeout()) { await this.save(); this.broadcast(); this.botTick(); }
      const keep = (g.kept || 0) + 90 * 86400e3; // l'alarme sert aussi à effacer la partie 90 jours après
      if (Date.now() < keep - 3600e3) {
        let at = g.mime?.step === "play" ? Math.min(keep, g.mime.volAt && !g.mime.vol ? g.mime.volAt : g.mime.end) : keep;
        if (g.stage === "quiz" && g.quiz?.step === "answer") at = Math.min(at, g.quiz.until);
        const md = this.miniDl(); if (md) at = Math.min(at, md);
        await this.ctx.storage.setAlarm(at);
        return;
      }
    }
    for (const ws of this.ctx.getWebSockets()) ws.close(1000, "expirée");
    await this.ctx.storage.deleteAll();
    this.g = undefined;
  }

  best() {
    const g = this.g;
    if (g.mode === "teams") return Math.max(...g.ts.slice(0, g.nt));
    if (g.mode === "solo") return Math.max(0, ...Object.values(g.players).map((p) => p.pts));
    return g.score;
  }

  dj(o) {
    this.g.djn = (this.g.djn || 0) + 1;
    return { n: this.g.djn, ...o };
  }

  command(m) {
    const g = this.g;
    const left = () => Object.entries(g.entries).filter(([, e]) => !e.used);
    if (g.pause && ["spin", "gage", "duel", "mime", "quiz", "mini"].includes(m.t)) return false; // le jeu attend la fin de la pause
    if (["spin", "next", "go", "start", "end"].includes(m.t)) g.showRank = false; // le classement géant se ferme dès que le jeu reprend
    switch (m.t) {
      case "bg": // thème d'arrière-plan animé (ou photo déjà envoyée) ; « none » = fond habituel
        if (m.id !== "none" && !BGS.includes(m.id) && !(m.id === "photo" && g.bgv)) return false;
        g.bg = m.id; return true;
      case "ranking": // classement complet en grand sur la télé (bouton de l'animateur)
        if (!g.bankOnly || g.stage === "lobby") return false;
        g.showRank = !g.showRank; return true;
      case "reserve": // gages ajoutés ou retirés par l'animateur
        if (Array.isArray(m.dmine)) g.dmine = m.dmine.slice(0, 300).map((x) => ({ t: clean(x?.t, 60), l: x?.l === "h" ? "h" : "e" })).filter((x) => x.t);
        if (Array.isArray(m.dban)) g.dban = m.dban.slice(0, 400).map((t) => clean(t, 60));
        if (Array.isArray(m.ban)) g.ban = (m.ban).slice(0, 400).map((t) => clean(t, 240));
        if (Array.isArray(m.qban)) g.qban = (m.qban).slice(0, 400).map((t) => clean(t, 300));
        if (Array.isArray(m.qmine)) g.qmine = (m.qmine).slice(0, 300).filter((x) => x && Array.isArray(x.i) && x.i.length >= 4).map((x) => ({ c: clean(x.c || "general", 30).toLowerCase(), i: x.i.slice(0, 5).map((t) => clean(t, 200)) })).filter((x) => x.i.every(Boolean));
        if (Array.isArray(m.mine)) g.mine = (m.mine).slice(0, 300).map((x) => ({ text: clean(x.text, 240), q: typeof x.q === "string" ? clean(x.q, 120) : undefined })).filter((x) => x.text);
        return true;
      case "extra": // objectif atteint mais il reste des idées d'invités à montrer
        if (g.stage !== "end" || !left().length) return false;
        g.free = true; g.cur = null; g.stage = "idle"; this.nextTurn(); return true;
      case "pause": { // anniversaire : la soirée continue, le jeu reprend après le décompte
        const min = Math.round(Number(m.min));
        if (g.mode !== "anniv" || !["idle", "reveal"].includes(g.stage) || !(min >= 1 && min <= 180)) return false;
        g.pause = { end: Date.now() + min * 60e3, total: min * 60e3 }; return true;
      }
      case "more": {
        if (!g.pause) return false;
        g.pause = { end: Math.max(g.pause.end, Date.now()) + 5 * 60e3, total: g.pause.total + 5 * 60e3 }; return true;
      }
      case "resume":
        if (!g.pause) return false;
        g.pause = null; g.show = null; g.slide = false; return true;
      case "noscreen": // choix « avec écran / sans écran » (avant le départ) : décide d'où sort le son
        if (g.stage !== "lobby") return false;
        g.noscreen = !!m.on; return true;
      case "contentset": { // pop-up de départ (solo / équipes) : on choisit gages, quiz, mime à chaque partie
        if (!g.bankOnly || g.minis || g.stage !== "lobby") return false;
        const c = { gage: !!m.gage, quiz: !!m.quiz, mime: !!m.mime, draw: !!m.draw, vf: !!m.vf, chaise: !!m.chaise, pred: !!m.pred, dicton: m.dicton === undefined ? true : !!m.dicton, bac: m.bac === undefined ? true : !!m.bac, fight: !!m.fight, calc: m.calc === undefined ? true : !!m.calc, grimace: m.grimace === undefined ? true : !!m.grimace };
        if (!c.gage && !c.quiz && !c.mime && !c.draw && !c.vf && !c.chaise && !c.pred && !c.dicton && !c.bac && !c.fight && !c.calc && !c.grimace) return false;
        g.content = c; g.contentOk = true; return true;
      }
      case "start":
        if (g.bankOnly && !g.contentOk && !g.minis) return false;
        if (g.stage !== "lobby" || (!left().length && !(g.bankOnly && Object.keys(g.players).length >= 2))) return false;
        g.stage = "idle"; this.nextTurn();
        if (g.bankOnly) { g.rulesN = (g.rulesN || 0) + 1; g.rulesOpen = true; } // les règles s'affichent sur la télé jusqu'à ce que l'animateur les ait expliquées
        return true;
      case "rules": // rappel des règles sur la télé
        if (!g.bankOnly || g.stage === "lobby") return false;
        g.rulesN = (g.rulesN || 0) + 1; g.rulesOpen = true; return true;
      case "rulesclose": // l'animateur a expliqué les règles : la télé les retire, la roue est libre
        if (!g.rulesOpen) return false;
        g.rulesOpen = false; return true;
      case "spin":
        if (g.stage !== "idle" || g.rulesOpen) return false; // roue des invités vide : la réserve prend le relais
        g.stage = "spinning"; return true;
      case "stop": {
        if (g.stage !== "spinning") return false;
        g.gtimer = null;
        g.holdUntil = Date.now() + 6500; // la roue freine ~6 s : rien n'est dévoilé ni chronométré avant
        g.land = rnd(10000); // même case d'arrêt sur tous les écrans (télé, téléphones)
        const l = left();
        // case joker : 2 fois maximum par partie
        if ((g.bonus || 0) < 2 && g.spins > 0 && rnd(8) === 0 && !g.bankOnly) { // solo / équipes : pas de case joker, les défis entre joueurs la remplacent
          g.bonus = (g.bonus || 0) + 1;
          g.cur = { kind: "bonus", votes: {} };
          g.stage = "bonus";
          return true;
        }
        // case PHOTO : une photo de l'album pas encore montrée, dévoilée toute seule sur la télé
        const unseen = Object.keys(g.album || {}).filter((id) => !g.album[id].seen);
        if (!g.bankOnly && unseen.length && g.spins > 0 && (rnd(5) === 0 || g.spins - (g.phAt || 0) >= 5)) { // de temps en temps, et au plus tard tous les 5 tours
          g.spins++; return this.troisPhotos();
        }
        if (!g.bankOnly && g.spins > 0 && this.defiOk() && (rnd(6) === 0 || g.spins - (g.dfAt || 0) >= 6)) { g.spins++; return this.tirage(); } // case DÉFI
        if (g.minis && g.turn) { // partie Mini-jeux : la roue tombe toujours sur un jeu de défi pour le joueur du moment
          g.stage = "idle";
          if (this.minisDuel()) { g.spins++; return true; }
          g.stage = "spinning";
        }
        if (g.bankOnly) { // solo / équipes : au hasard parmi ce que l'animateur a activé (gages, quiz, mime)
          const c = this.contV(), kinds = ["gage", "quiz", "mime", "draw"].filter((k) => c[k]).concat(MINIS.some((k) => c[k] !== false) ? ["mini"] : []).concat(c.grimace !== false && g.turn && (g.spins || 0) - (g.grimAt ?? -99) >= 6 ? ["grimace"] : []); // grimace : au plus une fois tous les 6 tours de roue
          const fresh = kinds.filter((x) => x !== g.lastK); // jamais deux fois de suite la même case
          const k = (fresh.length ? fresh : kinds)[rnd((fresh.length ? fresh : kinds).length)] || "gage";
          g.lastK = k; if (k === "grimace") g.grimAt = g.spins || 0;
          if (k === "grimace") { // case GRIMACE : le joueur du moment fait sa plus belle grimace en photo
            g.spins++;
            g.cur = { kind: "grimace", votes: {} };
            g.grim = { pid: g.turn.pid, step: "shot", v: 0 };
            g.stage = "grimace";
            return true;
          }
          if (k === "quiz" || k === "mime" || k === "draw" || k === "mini") {
            g.stage = "idle";
            if (this.command(k === "quiz" ? { t: "quiz" } : k === "mini" ? { t: "mini" } : { t: "mime", draw: k === "draw" })) {
              g.spins++;
              return true;
            }
            g.stage = "spinning";
          }
        }
        if (!l.length) { // toutes les idées des invités sont passées
          const ban = new Set(g.ban || []), mine = g.mine || [];
          g.usedG ||= [];
          const all = [...mine, ...RESERVE.filter((t) => !ban.has(t)).map((text) => ({ text, q: tune(text) }))];
          const pick = all.length ? this.tire("usedG", all, (x) => x.text) : { text: RESERVE[0] };
          g.spins++;
          g.cur = { kind: "gage", bank: true, text: pick.text, votes: {} };
          g.dj = typeof pick.q === "string" ? this.dj({ q: pick.q }) : null;
          g.stage = "vote";
          return true;
        }
        let pool = l;
        if (this.group() && g.turn) { // on ne fait pas deviner ses propres écrits (ni ceux de son équipe)
          const own = ([, e]) => (g.mode === "teams" ? g.players[e.by]?.team === g.turn.team : e.by === g.turn.pid);
          const others = l.filter((x) => !own(x));
          if (others.length) pool = others;
        }
        const [id, e] = pool[rnd(pool.length)];
        e.used = true;
        g.spins++;
        g.cur = { id, kind: e.kind, votes: {}, result: null };
        g.stage = e.kind === "gage" ? "vote" : "guess";
        return true;
      }
      case "gage": { // gage de la banque de l'animateur, sans auteur
        const text = clean(m.text, 240);
        if ((g.stage !== "idle" && g.stage !== "bonus") || text.length < 4) return false;
        g.cur = { kind: "gage", bank: true, text, votes: {} };
        g.dj = typeof m.q === "string" ? this.dj({ q: clean(m.q, 120) }) : null;
        g.stage = "vote"; return true;
      }
      case "bonus":
        if (g.stage !== "bonus" || !["gift", "all", "malus"].includes(m.pick)) return false;
        const nb = Math.max(1, Math.min(10, (m.n | 0) || 2));
        if (m.pick !== "all") this.add(m.pick === "gift" ? nb : -nb);
        g.cur.result = { bonus: m.pick, n: nb, text: clean(m.text, 120) }; g.stage = "reveal"; return true;
      case "bots": { // partie test : de faux joueurs qui votent, buzzent et répondent tout seuls
        if (g.stage !== "lobby") return false;
        const NAMES = ["Léa", "Tom", "Inès", "Hugo", "Zoé", "Maxime", "Jade", "Noah", "Sarah", "Lucas", "Manon", "Enzo", "Chloé", "Nathan", "Camille", "Louis", "Emma", "Théo", "Clara", "Adrien", "Alice", "Yanis", "Laura", "Mathis", "Lola", "Kevin", "Marie", "Antoine", "Sonia", "Paul"];
        const SOUV = ["J'ai mangé douze crêpes d'un coup devant toi, et tu as tout filmé.", "Tu t'es endormi(e) sur mon épaule au cinéma, en plein film d'action.", "On a chanté faux au karaoké pendant deux heures et le patron a coupé le son.", "Tu as oublié mon anniversaire, puis tu m'as offert un pot de moutarde.", "Notre première rencontre : tu m'as pris pour le serveur et tu m'as commandé une limonade.", "On a cherché ta voiture une heure sur le parking. On était venus à pied.", "Tu as pleuré devant un dessin animé et tu as accusé les oignons.", "Au camping, la tente s'est envolée. Avec le pique-nique dedans.", "Tu as dansé sur la table au mariage du cousin, puis la table a cédé.", "Tu m'as envoyé un message d'amour par erreur. Il était pour ton chat.", "On s'est trompés de maison et on a salué des inconnus pendant dix minutes.", "Tu as voulu nous faire une raclette et tu as fait sauter tout l'immeuble : plus de courant jusqu'au matin.", "En vacances, tu as demandé ton chemin à une statue.", "Tu m'as appris à nager. Enfin, surtout à boire la tasse.", "On a couru après le bus pendant trois arrêts, et ce n'était pas le bon numéro.", "Tu as goûté la nourriture du chien en croyant que c'était l'apéro.", "On devait partir à huit heures. À onze heures, tu cherchais encore ton passeport, qui était dans ta main.", "Tu as perdu tes clés dans la neige, puis tu les as retrouvées dans ta propre poche deux heures plus tard, devant toute la famille réunie.", "Notre selfie avec une célébrité : c'était juste un monsieur très gentil.", "Tu as fait un discours magnifique, au mauvais mariage.", "On a gagné un concours de pétanque grâce à un pigeon.", "Tu as teint tes cheveux la veille de la photo de classe. Ils étaient verts.", "Le jour du déménagement, tu as eu mal au dos à la seconde où le camion est arrivé.", "On a mangé des glaces à minuit sous la pluie, et c'était parfait.", "Tu as essayé de réparer ma chaise. Je n'ai plus de chaise.", "Tu m'as fait croire pendant un an que tu parlais italien.", "On a raté l'avion parce que tu voulais un dernier croissant.", "Tu as crié si fort dans la maison hantée que l'acteur a eu peur.", "Tu as mis du sel dans le gâteau, et tout le monde a dit que c'était très bon.", "Un jour, tu m'as consolé avec une chanson inventée. Je la connais encore par cœur."];
        const n = Math.min(30 - Object.values(g.players).filter((p) => p.bot).length, Math.max(1, Math.min(30, m.n | 0 || 3)));
        for (let i = 0; i < n; i++) {
          const name = NAMES.find((x) => !Object.values(g.players).some((p) => p.name === `${x} (test)`));
          if (!name) break;
          const id = rid().slice(0, 8);
          const size = (t) => Object.values(g.players).filter((p) => p.team === t).length;
          const team = g.mode === "teams" ? [...Array(g.nt).keys()].sort((a, b) => size(a) - size(b))[0] : 0;
          g.players[id] = { token: null, name: `${name} (test)`, pts: 0, team, bot: true, face: 1 };
          if (!g.bankOnly) {
            g.entries[rid().slice(0, 8)] = { by: id, kind: "anec", text: SOUV[(NAMES.indexOf(name) * 7) % SOUV.length], used: false };
            g.entries[rid().slice(0, 8)] = { by: id, kind: "gage", text: RESERVE[rnd(RESERVE.length)], used: false };
            (g.album ||= {})[rid().slice(0, 8)] = { by: id, fake: true };
          }
        }
        return true;
      }
      case "unbots": {
        if (g.stage !== "lobby") return false;
        for (const [id, p] of Object.entries(g.players)) if (p.bot) {
          delete g.players[id];
          for (const [k, a] of Object.entries(g.album || {})) if (a.by === id) delete g.album[k];
          for (const [eid, e] of Object.entries(g.entries)) if (e.by === id) delete g.entries[eid];
        }
        return true;
      }
      case "shuffle": { // équipes tirées au hasard, à effectifs égaux
        if (g.mode !== "teams" || g.stage !== "lobby") return false;
        const ids = Object.keys(g.players);
        for (let i = ids.length - 1; i > 0; i--) { const j = rnd(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
        ids.forEach((id, i) => (g.players[id].team = i % g.nt));
        return true;
      }
      case "joker":
        if (g.stage !== "vote" || !g.joker) return false;
        g.joker = false; g.dj = null; g.cur = null; g.stage = "idle"; return true;
      case "closeVote": {
        if (g.stage !== "vote") return false;
        const v = Object.values(g.cur.votes);
        const yes = v.filter(Boolean).length;
        const ok = yes >= v.length - yes; // égalité ou aucun vote : réussi
        g.cur.gage = { ok, yes, no: v.length - yes };
        this.add(ok ? 2 : -1);
        g.dj = null;
        g.cur.result = { bank: true, ok }; g.stage = "reveal"; // un gage ne se devine pas : son auteur est affiché dès le départ
        return true;
      }
      case "tirage": return ["idle", "bonus"].includes(g.stage) && !g.rulesOpen && this.defiOk() && ((g.holdUntil = 0), this.tirage());
      case "tirer": return Date.now() >= (g.holdUntil || 0) - 200 && !(g.tir?.step === "sorti" && !this.tirVu()) && this.tirer();
      case "tgo": return this.defiGo();
      case "photos3": // l'animateur choisit le moment : 3 photos, sans changer le tour
        if (g.stage !== "idle" || g.rulesOpen) return false;
        if ([1, 3, 5].includes(m.n)) g.phN = m.n;
        if (!this.troisPhotos()) return false;
        g.holdUntil = 0; g.cur.libre = true; return true;
      case "plus": { // l'animateur rallonge (ou raccourcit) la partie ; avec une excuse, une alerte s'affiche sur l'écran
        const n = Math.round(Number(m.n)); if (!n || Math.abs(n) > 200 || g.stage === "lobby") return false;
        const t = Math.max(this.best() + 1, Math.min(2000, g.target + n)); if (t === g.target) return false;
        const d = t - g.target; g.target = t;
        if (d > 0) g.al = { k: (g.al?.k || 0) + 1, n: d, why: clean(m.why, 120), t };
        if (g.stage === "end" && this.best() < t) { g.stage = "idle"; if (this.group()) this.nextTurn(); } // la partie venait de finir : elle repart
        return true;
      }
      case "xreset": // changer l'appareil de la personne fêtée
        g.xToken = null; for (const w of this.ctx.getWebSockets()) try { if (w.deserializeAttachment()?.role === "x") w.close(1000, "changé"); } catch {}
        return true;
      case "judge": {
        if (g.stage !== "guess") return false;
        const author = g.entries[g.cur.id].by;
        const ok = !!m.ok;
        this.add(ok ? 3 : -1);
        if (!ok) this.bonusTo(author, 1);
        // le nom n'est montré à tous que si X a trouvé
        g.cur.result = { ok, author: ok ? g.players[author].name : null, ...(ok ? { pid: author, face: g.players[author].face || 0 } : {}) };
        g.stage = "reveal"; return true;
      }
      case "replay": // mêmes invités, mêmes surprises, scores à zéro
        Object.values(g.entries).forEach((e) => (e.used = false));
        Object.values(g.players).forEach((p) => { p.pts = 0; p.jk = 2; p.dfl = 2; p.pen = false; });
        g.ts = [0, 0, 0, 0]; g.tn = {}; g.turn = null;
        Object.assign(g, { contentOk: false, score: 0, joker: true, bonus: 0, spins: 0, dj: null, pause: null, free: false, ...(g.mem ? {} : { usedG: [], usedM: [] }), cur: null, duel: null, mime: null, quiz: null, stage: "lobby" });
        return true;
      case "query": // musique demandée par l'animateur
        if (!clean(m.q, 120)) return false;
        g.dj = this.dj({ q: clean(m.q, 120) }); g.music = true; return true;
      case "play": {
        const u = String(m.track?.url || "");
        if (!/^https:\/\/[a-z0-9.-]+\.dzcdn\.net\//.test(u) || u.length > 600) return false;
        g.dj = this.dj({ url: u, title: clean(m.track.title, 80), artist: clean(m.track.artist, 80) }); g.music = true; return true;
      }
      case "show": // une photo en grand sur la télé (ou rien)
        g.show = g.album?.[m.id] || (/^f:/.test(m.id || "") && g.players[m.id.slice(2)]?.face) ? m.id : null; g.slide = false; // « f:… » : le selfie d'un invité
        if (g.album?.[g.show]) g.album[g.show].seen = true;
        return true;
      case "seen": // photo passée dans le diaporama
        if (!g.album?.[m.id] || g.album[m.id].seen) return false;
        g.album[m.id].seen = true; return true;
      case "slide":
        if (!Object.keys(g.album || {}).length) return false;
        g.slide = !g.slide; g.show = null; return true;
      case "mute": // le morceau entier est joué par le téléphone de l'animateur
        g.dj = this.dj({ q: "" }); return true;
      case "djoff":
        g.dj = null; return true;
      case "skip":
        g.skip = (g.skip || 0) + 1; return true;
      case "style":
        g.style = clean(m.style, 20) || "fete"; g.dj = null; g.music = true; return true;
      case "vol":
        g.vol = Math.min(1, Math.max(0.2, (g.vol ?? 1) + (m.d > 0 ? 0.2 : -0.2))); return true;
      case "soundset": { // curseurs de l'animateur : musique, voix, bruitages (0 à 100 %)
        const c = (v, d) => (Number.isFinite(+v) ? Math.min(1, Math.max(0, Math.round(+v * 20) / 20)) : d), o = g.sv || { m: 1, v: 1, s: 1 };
        g.sv = { m: c(m.m, o.m), v: c(m.v, o.v), s: c(m.s, o.s) }; return true;
      }
      case "drawset": { // réglages du dessin : durée et part de dessins difficiles
        if (m.sec != null) g.dsec = Math.min(300, Math.max(45, Math.round(+m.sec / 15) * 15 || 90));
        if (m.hard != null) g.dhard = Math.min(100, Math.max(0, Math.round(+m.hard) || 0));
        return true;
      }
      case "tvreload": // l'animateur demande aux écrans de vérifier s'il y a une nouvelle version
        for (const w of this.ctx.getWebSockets()) { try { if (w.deserializeAttachment()?.role === "tv") w.send(JSON.stringify({ t: "reload" })); } catch {} }
        return false;
      case "voice":
        g.mute = !g.mute; return true;
      case "music":
        g.music = !g.music; return true;
      case "askpic": // l'animateur demande une photo à tout le monde (une photo de plus autorisée à chaque demande)
        g.askP = (g.askP || 0) + 1; return true;
      case "sondev": // l'animateur choisit quels téléphones font le son (« * » : le sien, partie sans télé)
        if (m.id === "*") { g.mOff = !m.on; return true; }
        if (!g.players[m.id]) return false;
        (g.snd ||= {})[m.id] = !!m.on; return true;
      case "far": // la soirée se joue-t-elle avec des gens à distance ? Non : tout ce qui concerne la distance disparaît
        g.far = !!m.on; if (!g.far) { for (const p of Object.values(g.players)) { delete p.loin; delete p.vid; delete p.vidx; } g.snd = Object.fromEntries(Object.keys(g.snd || {}).map((id) => [id, false])); g.mOff = false; } return true;
      case "vtv": g.vtv = [0, 1, 2].includes(m.m) ? m.m : 0; return true; // vidéos sur l'écran : non, à côté du jeu, en grand
      case "vmoi": g.vmoi = !!m.on; return true; // la caméra de l'animateur aussi sur l'écran
      case "vtvs": g.vtvs = !!m.on; return true; // les voix sortent aussi de l'écran
      case "vmus": g.vmus = Math.min(1, Math.max(0, +m.v || 0)); return true; // musique de l'écran pendant la vidéo
      case "vvol": if (!g.players[m.id]) return false; (g.vvol ||= {})[m.id] = Math.min(1, Math.max(0, +m.v || 0)); return true;
      case "vidok": { // l'animateur invite un joueur à distance en vidéo (ou le rappelle), ou coupe sa vidéo ; lui + 3 maisons
        const p = g.players[m.id]; if (!p?.loin) return false;
        if (m.on && p.vid !== true && Object.values(g.players).filter((x) => x.loin && x.vid === true).length >= 3) return false;
        p.vid = !!m.on; p.vidx = false; if (m.on) p.vidn = (p.vidn || 0) + 1; return true;
      }
      case "loin": // l'animateur touche la photo d'un joueur : à distance (son téléphone fait le son) ou dans la pièce (il se tait)
        if (!g.players[m.id] || g.players[m.id].bot) return false;
        if (!m.on) g.players[m.id].vid = false; g.players[m.id].loin = !!m.on; (g.snd ||= {})[m.id] = !!m.on; return true;
      case "psnd": // avec télé : le son sort du téléphone de l'animateur, la télé se tait
        g.psnd = m.on ? (m.auto ? "auto" : true) : false; return true; // « auto » : aucune télé branchée, le téléphone prend le relais
      case "spkoff": // retour du son sur l'écran
        g.spkOff = true; return true;
      case "memreset": // l'animateur remet à zéro la mémoire des questions, gages, mimes et défis déjà posés
        for (const k of MEMK) g[k] = [];
        if (g.mem) { this._msig = ""; this.ctx.waitUntil(this.env.ROOMS.get(this.env.ROOMS.idFromName("mem-" + g.mem)).memReset().catch(() => {})); }
        return true;
      case "voicepick": // voix du présentateur choisie par l'animateur (nom exact d'une voix de l'appareil qui parle)
        g.vname = typeof m.name === "string" ? m.name.slice(0, 80) : ""; return true;
      case "voicetest":
        g.vtestN = (g.vtestN || 0) + 1; return true;
      case "soundtest": // l'écran joue une fanfare pour vérifier le son
        g.testN = (g.testN || 0) + 1; return true;
      case "next":
        if (g.stage !== "reveal" && g.stage !== "photo" && g.stage !== "grimace" && !(g.stage === "duel" && g.duel.step === "done") && !(g.stage === "mime" && g.mime?.step === "done") && !(g.stage === "mini" && g.mini?.step === "done") && !(g.stage === "quiz" && g.quiz?.step === "done")) return false;
        const wasChal = (g.stage === "mini" && !!g.mini?.chal) || (g.stage === "photo" && !!g.cur?.libre);
        g.cur = null; g.duel = null; g.mime = null; g.quiz = null; g.mini = null; g.dj = null; g.grim = null;
        g.stage = (g.free ? !left().length : this.best() >= g.target) ? "end" : "idle";
        if (g.stage === "idle" && !wasChal) this.nextTurn(); // après un défi, c'est toujours au même joueur de tourner la roue
        return true;
      case "duel": {
        if (g.bankOnly && !m.joker) return this.command({ t: "quiz", cat: m.cat }); // solo / équipes : quiz ouvert à tous
        if (g.stage !== "idle" && g.stage !== "bonus") return false;
        // n'importe quel invité inscrit ; au hasard, seulement parmi les connectés
        const online = new Set(this.ctx.getWebSockets().map((s) => s.deserializeAttachment()?.pid));
        const me = this.group() ? g.turn?.pid : null;
        if (this.group() && !me) return false;
        const allowed = (id) => id !== me && !(g.mode === "teams" && g.players[id].team === g.turn.team);
        let pool = Object.keys(g.players).filter((id) => (online.has(id) || g.players[id].bot) && allowed(id));
        if (!pool.length) pool = Object.keys(g.players).filter(allowed);
        if (m.pid && g.players[m.pid] && !allowed(m.pid)) return false;
        const opp = m.pid && g.players[m.pid] ? m.pid : pool[rnd(pool.length || 1)];
        if (!opp) return false;
        const tq = this.tireQ(String(m.cat || "")); if (!tq) return false; const { cat, item } = tq;
        const choices = item.slice(1);
        for (let i = choices.length - 1; i > 0; i--) { const j = rnd(i + 1); [choices[i], choices[j]] = [choices[j], choices[i]]; }
        g.cur = null;
        g.duel = { a: this.group() ? g.turn.pid : null, opp, cat, item, choices, step: "ready", at: 0, who: null, ms: 0, tried: [], win: null };
        g.stage = "duel"; return true;
      }
      case "content": { // ce qu'on veut jouer : gages, quiz, mime (au moins un) ; « auto » : l'appli juge le mime quand l'animateur joue
        if (g.bankOnly && [...Object.values(DUEL_KEYS), "df"].includes(m.k)) { // épreuves proposées dans les défis (au moins une)
          const c = { ...this.cont() }; c[m.k] = m.k === "df" ? c.df !== true : c[m.k] === false;
          if (![...Object.values(DUEL_KEYS), "df"].some((k) => (k === "df" ? c.df === true : c[k] !== false))) return false;
          g.content = c; return true;
        }
        if (g.minis || !g.bankOnly || !["gage", "quiz", "mime", "draw", "grimace", ...MINIS].includes(m.k)) return false;
        const c = { ...this.cont() };
        c[m.k] = [...MINIS, "grimace"].includes(m.k) ? c[m.k] === false : !c[m.k];
        if (!c.gage && !c.quiz && !c.mime && !c.draw && c.grimace === false && MINIS.every((k) => c[k] === false)) return false;
        g.content = c; return true;
      }
      case "bacrej": { // l'animateur refuse un mot du petit bac : le joueur perd ses points
        const d = g.mini; if (g.stage !== "mini" || !d || d.type !== "bac" || d.step !== "done" || !d.res?.[m.pid]) return false;
        this.ptsTo(m.pid, -d.res[m.pid]); d.res[m.pid] = 0; (d.rej ||= {})[m.pid] = true; return true;
      }
      case "adefi": return this.adminDuel(m.k, m.a, m.b);
      case "mime": { // un joueur mime un mot secret, le premier qui trouve buzze
        if ((g.stage !== "idle" && g.stage !== "bonus") || !this.group() || !g.turn) return false;
        const cats = Object.keys(MIMES), draw = !!m.draw, cat = draw ? "✏️ Dessin" : cats.includes(m.cat) ? m.cat : cats[rnd(cats.length)];
        g.usedM ||= [];
        let list = MIMES[cat], lv = "e";
        if (draw) { // dessin facile ou difficile : la part de difficiles se règle (1 sur 2 par défaut)
          const ban = new Set(g.dban || []), mine = g.dmine || [], ok = (w) => !ban.has(w);
          const easy = [...DRAWS, ...mine.filter((x) => x.l !== "h").map((x) => x.t)].filter(ok), hard = [...DRAWS_HARD, ...mine.filter((x) => x.l === "h").map((x) => x.t)].filter(ok);
          const wantHard = hard.length > 0 && (!easy.length || rnd(100) < (g.dhard ?? 50));
          list = wantHard ? hard : easy.length ? easy : DRAWS; lv = wantHard ? "h" : "e";
        }
        const word = this.tire("usedM", list);
        g.cur = null; g.duel = null;
        g.mime = { pid: g.turn.pid, cat, word, draw, lv, sec: draw ? (g.dsec || 90) : 60, strokes: [], at: 0, end: 0, step: "ready", found: [], answers: [], pts: {} }; // le chrono d'1 minute ne part qu'au « prêt »
        g.stage = "mime"; return true;
      }
      case "quiz": { // question de culture G ouverte à tous : le plus rapide à buzzer répond
        if ((g.stage !== "idle" && g.stage !== "bonus") || !this.group() || Object.keys(g.players).length < 1) return false;
        const tq = this.tireQ(String(m.cat || "")); if (!tq) return false; const { cat, item } = tq;
        const choices = item.slice(1);
        for (let i = choices.length - 1; i > 0; i--) { const j = rnd(i + 1); [choices[i], choices[j]] = [choices[j], choices[i]]; }
        g.cur = null; g.duel = null;
        let locked = Object.keys(g.players).filter((id) => g.players[id].pen); // a raté ou laissé filer la question d'avant : passe son tour
        for (const id of locked) g.players[id].pen = false;
        const la = this.presents(); locked = locked.filter((id) => id !== g.turn?.pid); // jamais celui dont c'est le tour
        if (la.length < 3 || la.filter((id) => !locked.includes(id)).length < 2) locked = []; // à deux, ou s'il ne restait qu'un joueur pour buzzer : personne ne passe son tour
        // sur 3 quiz : 2 pour tous, 1 pour le joueur seul ; jamais deux « seul » de suite, et chacun en a autant que les autres
        let solo = false; const tp = g.turn && g.players[g.turn.pid];
        if (this.group() && tp) {
          if (!(g.qbag ||= []).length) { g.qbag = [false, false, true]; for (let i = 2; i > 0; i--) { const j = rnd(i + 1); [g.qbag[i], g.qbag[j]] = [g.qbag[j], g.qbag[i]]; } if (g.qseul) g.qbag = [true, false, false]; } // on tire par la fin : le premier est « pour tous »
          solo = g.qbag.pop();
          if (solo && (tp.qs || 0) > Math.min(...la.map((id) => g.players[id].qs || 0))) { solo = false; g.qbag.unshift(true); } // déjà servi : gardé pour quelqu'un d'autre
          if (solo) tp.qs = (tp.qs || 0) + 1;
          g.qseul = solo;
        }
        g.quiz = { solo, locked, cat, item, choices, step: "ready", who: null, tried: [], win: null, at: 0, ms: 0, mode: null, hint: null, removed: [], said: null };
        if (g.mode === "teams") g.quiz.cap = this.capitaines();
        g.stage = "quiz"; return true;
      }
      case "mini": { // mini-jeux : vrai ou faux, chaise musicale du buzz, pari, face à face
        if ((g.stage !== "idle" && g.stage !== "bonus") || !this.group() || !g.turn) return false;
        const ids = Object.keys(g.players), tid = g.turn.pid;
        const others = ids.filter((id) => id !== tid && !(g.mode === "teams" && g.players[id].team === g.turn.team));
        const on = (k) => this.contV()[k] !== false, types = [];
        if (on("vf")) types.push("vf");
        if (on("chaise")) types.push("chaise");
        if (on("dicton")) types.push("dicton");
        if (on("bac") && ids.length >= 2) types.push("bac");
        if (on("pred") && ids.length >= 2) types.push("pred");
        if (!types.length) return false;
        let pool = types.filter((t) => t !== g.lastMini);
        if (!pool.length) pool = types;
        const type = types.includes(m.type) ? m.type : pool[rnd(pool.length)];
        g.lastMini = type;
        const d = { type, step: "ready", at: 0, until: 0 };
        if (type === "vf") {
          g.usedVF ||= [];
          const i = this.tire("usedVF", VF.map((_, i) => i));
          d.item = VF[i]; d.ans = {};
        } else if (type === "dicton") {
          g.usedDI ||= [];
          const i = this.tire("usedDI", DICTONS.map((_, i) => i));
          const words = DICTONS[i].split(" "), cut = (w) => { const m = w.match(/^([A-Za-zÀ-ÿ]{1,2}['’])(.+)$/); return m ? [m[1], m[2]] : ["", w]; }, len = (k) => norm(cut(words[k])[1]).replace(/ /g, "").length, all = words.map((w, k) => k).filter((k) => len(k) >= 4); // « l'argent » : on montre « l' », on cache « argent »
          const easy = all.filter((k) => len(k) <= 8), cand = easy.length >= 1 ? easy : all; // mots courts de préférence (plus faciles à écrire)
          const r3 = rnd(20), nb = Math.min(cand.length, r3 < 11 ? 1 : r3 < 19 ? 2 : 3), hid = []; // surtout 1 mot (55 %), parfois 2 (40 %), rarement 3 (5 %)
          while (hid.length < nb) { const k = cand[rnd(cand.length)]; if (!hid.includes(k)) hid.push(k); }
          hid.sort((x, y) => x - y);
          d.full = DICTONS[i]; d.hid = hid; d.show = words.map((w, k) => { if (!hid.includes(k)) return w; const [p, r] = cut(w); return p + r.replace(/[A-Za-zÀ-ÿœŒ]+/g, (x) => "_".repeat(Math.max(3, x.length))); }).join(" ");
          d.hidden = hid.map((k) => cut(words[k])[1].replace(/[,.;!?]/g, "")); d.good = norm(d.hidden.join(" ")).replace(/ /g, ""); d.ans = {};
        } else if (type === "bac") {
          g.usedBAC ||= [];
          const i = this.tire("usedBAC", BAC_CATS.map((_, i) => i));
          d.cat = BAC_CATS[i]; d.letter = BAC_LETTERS[rnd(BAC_LETTERS.length)]; d.ans = {}; d.used = {}; d.tries = {}; d.bad = {};
        } else if (type === "chaise") d.out = [];
        else if (type === "calc") { // duel de calcul : on provoque un adversaire (par défaut, le mieux classé)
          const top = Math.max(...others.map((id) => g.players[id].pts)), lead = others.filter((id) => g.players[id].pts === top);
          Object.assign(d, { a: tid, b: lead[rnd(lead.length)], opts: others, lvl: "moyen", qs: calcQs("moyen"), cur: 0, sc: {}, wrong: {}, prev: null, qat: 0 });
        }
        else if (type === "pred") {
          const tq = this.tireQ(); if (!tq) return false; const { cat, item } = tq;
          const choices = item.slice(1);
          for (let i = choices.length - 1; i > 0; i--) { const j = rnd(i + 1); [choices[i], choices[j]] = [choices[j], choices[i]]; }
          d.item = item; d.choices = choices; d.bets = {}; d.cat = cat;
        } else {
          g.usedD ||= [];
          d.text = this.tire("usedD", DEFIS);
          d.a = tid; d.b = others[rnd(others.length)]; d.win = null;
        }
        g.cur = null; g.duel = null; g.mime = null; g.quiz = null;
        g.mini = d; g.stage = "mini"; return true;
      }
      case "mcvs": return this.calcVs(m.pid);
      case "mcl": return this.calcLvl(m.l);
      case "mct": return this.calcType(m.t2);
      case "minifight": { // face à face : l'animateur désigne le gagnant (+2) ou l'égalité
        const d = g.mini;
        if (g.stage !== "mini" || !d || d.type !== "fight" || d.step !== "play") return false;
        if (m.pid === d.a || m.pid === d.b) { d.win = m.pid; this.ptsTo(m.pid, 2); if (d.chal) { d.lose = m.pid === d.a ? d.b : d.a; this.ptsTo(d.lose, -2); } } else d.win = "tie";
        d.step = "done"; return true;
      }
      case "gtimer": { // minuteur de gage, réglé par l'animateur (0 = arrêt)
        if (g.stage !== "vote") return false;
        const sec = Math.max(0, Math.min(3600, m.sec | 0));
        g.gtimer = sec >= 5 ? { at: Date.now(), tot: sec } : null; return true;
      }
      case "go": { // top départ : le mime ou le quiz commence vraiment
        const d = g.stage === "mime" ? g.mime : g.stage === "quiz" ? g.quiz : g.stage === "duel" ? g.duel : g.stage === "mini" ? g.mini : null;
        if (!d || d.step !== "ready" || Date.now() < (g.holdUntil || 0) - 200) return false;
        d.at = Date.now();
        if (g.stage === "mini") {
          if (d.type === "vf") { d.step = "play"; d.until = d.at + 10000; this.ctx.storage.setAlarm(d.until); }
          else if (d.type === "dicton") { d.step = "play"; d.until = d.at + 25000; this.ctx.storage.setAlarm(d.until); }
          else if (d.type === "bac") { d.step = "play"; d.until = d.at + 30000; this.ctx.storage.setAlarm(d.until); }
          else if (d.type === "chaise") { d.step = "music"; d.stopAt = d.at + 8000 + rnd(7000); this.ctx.storage.setAlarm(d.stopAt); } // 8 s min : le temps de dire « 3, 2, 1, c'est parti », puis la musique joue 3 à 10 s
          else if (d.type === "pred") { d.step = "bet"; d.until = d.at + 8000; this.ctx.storage.setAlarm(d.until); }
          else if (d.type === "fight" && d.chal) { d.step = "play"; d.until = d.at + 60000; this.ctx.storage.setAlarm(d.until); }
          else if (d.type === "game") this.gameBegin();
          else if (d.type === "calc" && SOLO_K.includes(d.kind)) { d.step = "play"; d.cur = 0; this.vfdBegin(); }
          else if (d.type === "calc") { d.step = "play"; d.cur = 0; d.qat = d.at; d.until = d.at + (DUEL_MS[d.kind] || 15000); this.ctx.storage.setAlarm(d.until); }
          else d.step = "play";
          return true;
        }
        if (g.stage === "mime") { d.step = "play"; d.end = d.at + (d.sec || (d.draw ? 120 : 60)) * 1000;
          if (g.mode === "teams") { const t = this.eqDe(d.pid), la = this.presents(); // équipes : ses coéquipiers cherchent, les autres peuvent voler dans le dernier tiers
            if (la.some((id) => id !== d.pid && this.eqDe(id) === t)) { d.eq = t; if (la.some((id) => this.eqDe(id) !== t)) d.volAt = d.end - this.volSec(d) * 1000; } }
          this.ctx.storage.setAlarm(d.volAt || d.end); }
        else if (g.stage === "quiz" && d.solo && g.turn) { d.who = g.turn.pid; d.ms = 0; d.mode = null; d.step = "answer"; d.until = d.at + (g.mode === "teams" && !d.x2 && !d.steal ? 20000 : 10000); this.ctx.storage.setAlarm(d.until); } // quiz pour le joueur seul : pas de buzz, il répond direct
        else { d.step = "buzz"; if (g.stage === "quiz") { d.ouvre = d.at + Math.max(5000, Math.min(9000, 3500 + d.item[0].length * 45)); d.tot = {}; } } // quiz : le temps de lire, puis les buzzers s'ouvrent ; duel : tout de suite
        return true;
      }
      case "mimeok": return this.mimeValidate(m.i | 0);
      case "mimenone": // personne ne trouve : on révèle le mot
        if (g.stage !== "mime" || !g.mime || g.mime.step === "done") return false;
        g.mime.step = "done"; return true;
      case "cancel":
        if (g.stage === "tirage") { g.cur = null; g.tir = null; g.stage = "idle"; return true; }
        if (g.stage === "mime") { g.mime = null; g.stage = "idle"; return true; }
        if (g.stage === "mini") { const c = g.mini?.chal; if (c && !g.mini.adm && g.mini.step === "ready" && g.players[c]) g.players[c].dfl = (g.players[c].dfl ?? 2) + 1; g.mini = null; g.stage = "idle"; return true; } // un défi annulé avant le départ est rendu
        if (g.stage === "quiz") { g.quiz = null; g.stage = "idle"; return true; }
        if (g.stage !== "duel") return false;
        g.duel = null; g.stage = "idle"; return true;
      case "end":
        if (g.stage === "lobby") return false;
        g.stage = "end"; g.cur = null; g.duel = null; g.mime = null; g.quiz = null; g.mini = null; g.pause = null; return true;
      default:
        return g.stage === "duel" ? this.duelAction("x", m) : false;
    }
  }

  // faux joueurs : votent, buzzent et répondent seuls, avec un petit délai pour que ça paraisse naturel
  botTick() {
    const g = this.g;
    if (!g || !Object.values(g.players).some((p) => p.bot)) return;
    const later = (ms, fn) => setTimeout(async () => { try { if (this.g === g && fn()) { await this.save(); this.broadcast(); this.botTick(); } } catch {} }, ms);
    if (g.stage === "grimace" && g.grim?.step === "shot" && g.players[g.grim.pid]?.bot && !g.grim.botBusy) { // faux joueur : grimace « imaginaire »
      g.grim.botBusy = true; const gr = g.grim;
      later(3500, () => { if (g.grim !== gr || gr.step !== "shot") return false; gr.step = "done"; gr.v = 0; this.ptsTo(gr.pid, 1); return true; });
    }
    if (g.stage === "vote" && g.cur && !g.botVoted?.includes(g.cur.id ?? g.spins)) {
      const key = g.cur.id ?? g.spins;
      (g.botVoted ||= []).push(key);
      const cur = g.cur;
      for (const [id, p] of Object.entries(g.players)) if (p.bot && id !== g.turn?.pid) later(2500 + rnd(9000), () => { // chacun vote à son rythme : on voit les barres monter
        if (g.stage !== "vote" || g.cur !== cur) return false;
        cur.votes[id] = rnd(4) > 0; return true;
      });
    }
    if (g.stage === "spinning" && g.turn && g.players[g.turn.pid]?.bot && !g.botSpin) { // le faux joueur dont c'est le tour arrête la roue
      g.botSpin = true;
      later(2500 + rnd(2500), () => { g.botSpin = false; return g.stage === "spinning" && this.command({ t: "stop" }); });
    }
    if (g.stage === "tirage" && this.tirVu() && g.players[g.tir.pid]?.bot && !g.tir.bot) { const t = g.tir; t.bot = true; later(3500, () => g.tir === t && this.defiGo()); }
    const mn = g.stage === "mini" ? g.mini : null;
    if (mn && !mn.botBusy) { // mini-jeux : les faux joueurs participent
      const bots = Object.keys(g.players).filter((id) => g.players[id].bot);
      const humansIn = Object.values(g.players).some((p) => !p.bot);
      if (mn.type === "bac" && mn.step === "play") {
        const todo = bots.filter((id) => !mn.ans[id]);
        if (todo.length) { mn.botBusy = true; later(3000 + rnd(9000), () => { mn.botBusy = false; const id = todo[0]; if (g.mini !== mn || mn.step !== "play" || mn.ans[id]) return false; return this.guest({ deserializeAttachment: () => ({}) }, id, { t: "mbac", s: mn.letter + "oto" + String.fromCharCode(97 + rnd(26)) + String.fromCharCode(97 + rnd(26)) }); }); }
      } else if (mn.type === "dicton" && mn.step === "play") {
        const todo = bots.filter((id) => !mn.ans[id]);
        if (todo.length) { mn.botBusy = true; later(3000 + rnd(12000), () => { mn.botBusy = false; const id = todo[0]; if (g.mini !== mn || mn.step !== "play" || mn.ans[id]) return false; return this.guest({ deserializeAttachment: () => ({}) }, id, { t: "mdi", s: rnd(10) < 7 ? mn.hidden.join(" ") : "euh" }); });}
      } else if (mn.type === "vf" && mn.step === "play") {
        const todo = bots.filter((id) => !mn.ans[id]);
        if (todo.length) { mn.botBusy = true; later(1500 + rnd(5000), () => { mn.botBusy = false; const id = todo[0]; if (g.mini !== mn || mn.step !== "play" || mn.ans[id]) return false; return this.guest({ deserializeAttachment: () => ({}) }, id, { t: "mv", a: rnd(10) < 6 ? mn.item[1] : !mn.item[1] }); }); }
      } else if (mn.type === "chaise" && mn.step === "buzz" && bots.some((id) => !mn.out.includes(id))) {
        mn.botBusy = true;
        later((humansIn ? 1500 : 300) + rnd(2500), () => { const id = bots.find((b) => !mn.out.includes(b)); if (g.mini !== mn || mn.step !== "buzz" || !id) return false; return this.guest({ deserializeAttachment: () => ({}) }, id, { t: "mb" }); });
      } else if (mn.type === "pred" && mn.step === "bet") {
        const todo = bots.filter((id) => id !== g.turn?.pid && !(id in mn.bets));
        if (todo.length) { mn.botBusy = true; later(1200 + rnd(3000), () => { mn.botBusy = false; if (g.mini !== mn || mn.step !== "bet") return false; return this.guest({ deserializeAttachment: () => ({}) }, todo[0], { t: "mbet", a: rnd(2) === 0 }); }); }
      } else if (mn.type === "pred" && mn.step === "answer" && g.players[g.turn?.pid]?.bot) {
        mn.botBusy = true;
        later(2500 + rnd(4000), () => { if (g.mini !== mn || mn.step !== "answer") return false; const good = mn.choices.indexOf(mn.item[1]); return this.predFinish(rnd(2) === 0 ? good : rnd(mn.choices.length)); });
      } else if (mn.type === "game" && mn.step === "play" && mn.ph !== "res") {
        const ph = mn.ph, rd = mn.rd, plan = () => this.gamePlan(mn), pl = plan();
        if (pl.act.length) { mn.botBusy = true; later(pl.delay, () => { mn.botBusy = false; if (g.mini !== mn || mn.step !== "play" || mn.ph !== ph || mn.rd !== rd) return false; const q = plan(); if (!q.act.length) return false; const id = q.act[rnd(q.act.length)]; return this.guest({ deserializeAttachment: () => ({}) }, id, { t: "mg", v: q.val(id) }); }); }
      } else if (mn.type === "calc" && SOLO_K.includes(mn.kind) && mn.step === "play") {
        const id = [mn.a, mn.b].find((x) => g.players[x]?.bot && mn.vfd && mn.vfd[x].i < mn.qs.length), i = id && mn.vfd[id].i;
        if (id) { mn.botBusy = true; later(1800 + rnd(3200), () => { mn.botBusy = false; if (g.mini !== mn || mn.step !== "play" || mn.vfd[id].i !== i) return false; const v = mn.qs[i].v, no = mn.qs[i].o.length; return this.guest({ deserializeAttachment: () => ({}) }, id, { t: "mcalc", v: rnd(100) < 70 ? v : (v + 1) % no, i }); }); }
      } else if (mn.type === "calc" && mn.step === "play") {
        const bs = [mn.a, mn.b].filter((id) => g.players[id]?.bot && !mn.wrong[id]), cur = mn.cur;
        if (bs.length) { mn.botBusy = true; later(2500 + rnd(5500), () => { mn.botBusy = false; if (g.mini !== mn || mn.step !== "play" || mn.cur !== cur) return false; const id = bs[rnd(bs.length)], qq = mn.qs[cur], v = qq.v; return this.guest({ deserializeAttachment: () => ({}) }, id, { t: "mcalc", v: rnd(100) < 70 ? v : qq.o ? (v + 1) % qq.o.length : v + 1 + rnd(9) }); }); }
      } else if (mn.type === "fight" && mn.chal && mn.step === "play" && (g.players[mn.a]?.bot || g.players[mn.b]?.bot) && !Object.values(g.players).some((p) => !p.bot && p !== g.players[mn.a] && p !== g.players[mn.b])) {
        mn.botBusy = true;
        later(4000, () => { mn.botBusy = false; if (g.mini !== mn) return false; return mn.step === "play" ? this.fightVoteStart() : mn.step === "vote"; });
      } else if (mn.type === "fight" && mn.chal && mn.step === "vote") {
        const todo = (mn.voters || []).filter((id) => g.players[id]?.bot && !(id in mn.vt));
        if (todo.length) { mn.botBusy = true; later(1500 + rnd(3000), () => { mn.botBusy = false; if (g.mini !== mn || mn.step !== "vote") return false; return this.guest({ deserializeAttachment: () => ({}) }, todo[0], { t: "mfv", w: [mn.a, mn.b, "tie"][rnd(3)] }); }); }
      } else if (mn.type === "fight" && !mn.chal && mn.step === "play" && g.players[mn.a]?.bot && g.players[mn.b]?.bot) {
        mn.botBusy = true;
        later(3500, () => { if (g.mini !== mn || mn.step !== "play") return false; return this.command({ t: "minifight", pid: rnd(3) === 0 ? "tie" : rnd(2) ? mn.a : mn.b }); });
      }
    }
    const rd = g.stage === "mime" ? g.mime : g.stage === "quiz" ? g.quiz : g.stage === "mini" ? g.mini : null;
    if (rd && rd.step === "ready" && !g.botGo && g.players[g.stage === "mime" ? rd.pid : (rd.chal || g.turn?.pid)]?.bot) { // un faux joueur dont c'est le tour dit « prêt » tout seul
      g.botGo = true;
      later(Math.max(0, (g.holdUntil || 0) - Date.now()) + 2000 + rnd(2500), () => { g.botGo = false; return this.command({ t: "go" }); });
    }
    const humans = Object.values(g.players).some((p) => !p.bot); // si un vrai joueur participe, les faux lui laissent le temps de buzzer
    const qz = g.quiz;
    if (g.stage === "quiz" && qz && !qz.botBusy) {
      if (qz.step === "buzz") {
        const bots = Object.keys(g.players).filter((id) => g.players[id].bot && !qz.tried.includes(id) && !(qz.locked || []).includes(id) && (!qz.cap || qz.cap[g.players[id].team] === id));
        if (bots.length) {
          qz.botBusy = true;
          later(Math.max(0, (qz.ouvre || 0) - Date.now()) + (humans ? 9000 + rnd(9000) : 5000 + rnd(4000)), () => { qz.botBusy = false; return g.quiz === qz && qz.step === "buzz" && this.quizAction(bots[rnd(bots.length)], { t: "buzz" }); });
        }
      } else if (qz.step === "answer" && g.players[qz.who]?.bot) {
        qz.botBusy = true;
        const id = qz.who;
        later(1500 + rnd(2000), () => {
          qz.botBusy = false;
          if (g.quiz !== qz || qz.step !== "answer" || qz.who !== id) return false;
          const right = qz.choices.indexOf(qz.item[1]), wrong = qz.choices.map((_, i) => i).filter((i) => i !== right);
          return this.quizAction(id, { t: "answer", i: rnd(100) < 65 ? right : wrong[rnd(wrong.length)] });
        });
      }
    }
    const mm = g.mime;
    if (g.stage === "mime" && mm && mm.step === "play") { // faux joueurs : ils trouvent (ou pas) à des moments variés
      mm.botSched ||= [];
      for (const id of Object.keys(g.players)) {
        if (!g.players[id].bot || id === mm.pid || mm.botSched.includes(id) || this.mimeReserve(id)) continue;
        mm.botSched.push(id);
        const good = rnd(100) < 70;
        later(mm.vol ? 3000 + rnd(12000) : 5000 + rnd(30000), () => g.mime === mm && mm.step === "play" && this.mimeAnswer(id, good ? mm.word : "aucune idée"));
      }
    }
    const d = g.duel;
    if (g.stage === "duel" && d && !d.botBusy) {
      const botSide = (side) => g.players[side === "x" ? d.a : d.opp]?.bot;
      if (d.step === "buzz" && (botSide("x") || botSide("opp"))) {
        d.botBusy = true;
        later(1800 + rnd(2500), () => {
          d.botBusy = false;
          if (g.duel !== d || d.step !== "buzz") return false;
          const sides = ["x", "opp"].filter(botSide);
          return this.duelAction(sides[rnd(sides.length)], { t: "buzz" });
        });
      } else if (d.step === "answer" && botSide(d.who)) {
        d.botBusy = true;
        const side = d.who;
        later(1500 + rnd(2000), () => {
          d.botBusy = false;
          if (g.duel !== d || d.step !== "answer" || d.who !== side) return false;
          const ok = rnd(100) < 65, right = d.choices.indexOf(d.item[1]);
          const wrong = d.choices.map((_, i) => i).filter((i) => i !== right);
          return this.duelAction(side, { t: "answer", i: ok ? right : wrong[rnd(wrong.length)] });
        });
      }
    }
  }

  duelAction(side, m) {
    const g = this.g, d = g.duel;
    if (g.stage !== "duel") return false;
    const who = (sd) => (sd === "x" ? d.a : d.opp);
    if (m.t === "buzz" && d.step === "buzz") {
      d.who = side; d.ms = Date.now() - d.at; d.step = "answer"; d.mode = null; return true;
    }
    if (d.step === "answer" && d.who === side && g.bankOnly) {
      const p = g.players[who(side)];
      if (m.t === "mode" && ["qcm", "type"].includes(m.mode) && !d.mode) { d.mode = m.mode; return true; }
      if (m.t === "joker" && p && (p.jk ?? 2) > 0) { // 2 jokers par joueur et par partie
        if (m.k === "hint" && !d.hint) {
          const ans = String(d.item[1]), letters = ans.replace(/[^\p{L}\p{N}]/gu, "").length, show = Math.max(1, Math.ceil(letters / 3));
          let n = 0;
          d.hint = [...ans].map((ch) => (/[\p{L}\p{N}]/u.test(ch) ? (n++ < show ? ch : "_") : ch)).join("");
        } else if (m.k === "fifty" && d.mode !== "type" && !(d.removed || []).length && d.choices.length > 2) {
          const right = d.choices.indexOf(d.item[1]), wrong = d.choices.map((_, i) => i).filter((i) => i !== right);
          for (let i = wrong.length - 1; i > 0; i--) { const j = rnd(i + 1); [wrong[i], wrong[j]] = [wrong[j], wrong[i]]; }
          d.removed = wrong.slice(0, 2);
        } else return false;
        p.jk = (p.jk ?? 2) - 1; return true;
      }
    }
    const typed = m.t === "type" && g.bankOnly && d.mode === "type" && String(m.text || "").trim();
    if ((m.t === "answer" || typed) && d.step === "answer" && d.who === side) {
      let good;
      if (typed) { d.said = clean(m.text, 60); good = mimeMatch(m.text, d.item[1]); }
      else { if (d.mode === "type") return false; good = d.choices[m.i] === d.item[1]; if (g.bankOnly) d.mode = "qcm"; }
      d.tried.push(side);
      if (good) {
        d.win = side; d.step = "done";
        if (g.bankOnly) this.duelPts(side, typed ? 4 : 2); // solo / équipes : le bon répondeur marque (écrit = plus de points)
        else if (side === "x") this.add(2);
        else { this.add(-1); this.bonusTo(d.opp, 1); }
      } else if (g.bankOnly) { this.duelPts(side, -1); // mauvaise réponse : on perd, l'autre peut répondre
        if (d.tried.length < 2) { d.who = side === "x" ? "opp" : "x"; d.mode = null; d.hint = null; d.removed = []; } else d.step = "done";
      } else if (d.tried.length < 2) d.who = side === "x" ? "opp" : "x";
      else d.step = "done";
      return true;
    }
    return false;
  }

  view(role, pid, tvWant) { // téléphone « sans écran » : la vue de la télé est jointe à la vue du joueur, une seule connexion suffit
    const v = this.view0(role, pid);
    if (role === "p" && (tvWant || (this.g.noscreen && tvWant !== false))) v.tv = this.view0("tv");
    return v;
  }
  view0(role, pid) {
    const g = this.g;
    const all = Object.values(g.entries);
    const players = Object.entries(g.players).filter(([id]) => id !== "fete");
    const base = { t: "state", role, mode: g.mode, name: g.name, stage: g.stage, style: g.style, music: g.music, photo: g.photo || 0, dj: g.dj || null, skip: g.skip || 0, ds: g.dsec || 90, dh: g.dhard ?? 50, vol: g.vol ?? 1, sv: g.sv || { m: 1, v: 1, s: 1 }, voice: !g.mute,
      pause: g.pause ? { left: Math.max(0, g.pause.end - Date.now()), total: g.pause.total } : null };
    const tm = g.mode === "teams" ? TEAMS.slice(0, g.nt) : null;
    const tp = g.turn && g.players[g.turn.pid];
    base.turn = tp ? { pid: g.turn.pid, face: tp.face || 0, name: tp.name, team: g.turn.team, teamName: tm && g.turn.team != null ? `${tm[g.turn.team].ico} ${tm[g.turn.team].name}` : null } : null;
    base.teams = tm; base.bankOnly = !!g.bankOnly; base.minis = !!g.minis; base.duelKinds = g.minis ? this.duels() : null; base.mode = g.mode; base.noscreen = !!g.noscreen; base.psnd = !g.noscreen && !!g.psnd; base.mOff = !!g.noscreen && !!g.mOff; base.lead = this.meneur(); base.dist = this.ctx.getWebSockets().filter((w) => { try { return !!w.deserializeAttachment()?.dist; } catch { return false; } }).length; // joueurs à distance qui écoutent
    base.nomv = g.nomv || {}; base.nat = /^(jeu:|##|$)/.test(g.vname || "") ? !/^jeu:robot/.test(g.vname || "") : !!g.noscreen; // voix naturelle : elle ne sait dire que les prénoms enregistrés
    base.content = this.contV(); base.far = g.far ?? Object.values(g.snd || {}).some(Boolean); base.vids = g.far ? this.vids() : []; if (g.far) { base.vtv = g.vtv || 0; base.vtvs = !!g.vtvs; base.vmoi = !!g.vmoi; base.vscr = this.vscr(); base.vmus = g.vmus ?? 0.55; base.vvol = g.vvol || {}; } base.noCh = this.cont().chaise !== false && this.contV().chaise === false; base.rulesN = g.rulesN || 0; base.rulesOpen = !!g.rulesOpen; base.testN = g.testN || 0; base.memQ = [(g.usedQ || []).length, NBQ + (g.qmine || []).length]; base.memN = g.mem ? MEMK.reduce((n, k) => n + (g[k] || []).length, 0) : -1; base.spkLive = !g.spkOff && this.ctx.getWebSockets().some((w) => { try { const a = w.deserializeAttachment(); return !!a?.spk && !a.loc; } catch { return false; } }); base.spkLoc = this.ctx.getWebSockets().some((w) => { try { return !!w.deserializeAttachment()?.loc; } catch { return false; } }); base.vl = g.vlist || []; base.vko = g.vko || ""; base.askP = g.askP || 0; base.picMax = 3 + (g.askP || 0); base.vn = g.vname || ""; base.vtn = g.vtestN || 0; base.tvAudio = g.tvAudio ?? null;
    base.rankAll = g.showRank && g.bankOnly ? (tm ? tm.map((t, i) => ({ name: `${t.ico} ${t.name}`, pts: g.ts[i], sub: players.filter(([, p]) => p.team === i).map(([, p]) => p.name).join(", ") })) : players.map(([, p]) => ({ name: p.name, pts: p.pts }))).sort((a, b) => b.pts - a.pts) : null;
    base.phN = g.phN || 3; base.xl = !g.bankOnly && this.xLa();
    if (g.stage === "tirage" && g.tir) { const t = g.tir, vu = this.tirVu(), w = g.players[t.pid]; base.tir = { step: t.step, vu, me: role === "p" && vu && t.pid === pid, win: w && (vu || role === "tv") ? { name: w.name, pid: t.pid, face: w.face || 0 } : null, n: (g.tires || []).length, faces: role === "tv" ? players.slice(0, 30).map(([id, p]) => ({ n: p.name, p: id, f: p.face || 0 })) : null }; }
    base.al = g.al || null; base.bg = g.bg || "none"; base.bgv = g.bgv || 0;
    base.grim = g.grim ? { name: g.players[g.grim.pid]?.name || "", pid: g.grim.pid, step: g.grim.step, v: g.grim.v, hasPic: g.grim.v > 0 } : null;
    base.gt = g.stage === "vote" && g.gtimer ? { at: g.gtimer.at, el: Date.now() - g.gtimer.at, tot: g.gtimer.tot } : null;
    base.hold = ["spinning", "idle", "lobby", "end"].includes(g.stage) ? 0 : Math.max(0, (g.holdUntil || 0) - Date.now()); // la roue freine encore
    base.tvLive = !g.noscreen && this.ctx.getWebSockets().some((w) => { const a = w.deserializeAttachment(); return a?.role === "tv" && !a.ro; });
    const aPid = Object.keys(g.players).find((id) => g.aToken && g.players[id].token === g.aToken); // l'animateur joue aussi : il ne voit que ce que voient les joueurs base.land = g.land || 0; base.target = g.target;
    let mime = null;
    if (g.mime) {
      const d = g.mime, nm = (id) => g.players[id]?.name || "";
      const secret = role !== "a" ? false : !aPid || aPid === d.pid ? false : d.step !== "done"; // animateur-joueur : ni mot ni réponses des autres
      mime = { cat: d.cat, step: d.step, at: d.at, el: d.step === "ready" ? 0 : Date.now() - d.at, tot: d.sec || (d.draw ? 120 : 60), draw: !!d.draw, lv: d.lv || "e", strokes: d.draw ? d.strokes : undefined, mimer: nm(d.pid), found: d.found.map((id) => ({ name: nm(id), pts: d.pts?.[id] || 0 })),
        word: d.step === "done" || (role === "a" && !secret) ? d.word : null, secret,
        half: d.step === "play" ? Object.keys(d.part || {}).filter((id) => !d.found.includes(id)).map(nm) : [] }; // qui a trouvé une partie (sans dire laquelle)
      if (tm && (d.eq != null || d.step === "ready")) { const t = d.eq ?? this.eqDe(d.pid), la = this.presents(), seul = !la.some((id) => id !== d.pid && this.eqDe(id) === t); if (d.eq != null || !seul) mime.eq = { n: tm[t].name, c: tm[t].color, vol: !!d.vol, sec: this.volSec(d), av: d.step === "ready" ? la.some((id) => this.eqDe(id) !== t) : !!d.volAt, vole: !!d.vole, me: role === "p" ? this.eqDe(pid) === t : null, attend: role === "p" && this.mimeReserve(pid) }; }
      if (tm && d.step === "done") mime.found = Object.entries(d.pts || {}).map(([id, n]) => ({ name: nm(id), pts: n, tn: tm[this.eqDe(id)].name }));
      if (role === "p" && d.step === "play" && d.fk?.[pid]?.length) { mime.fk = d.fk[pid]; mime.reste = morceaux(d.word).length - d.fk[pid].length; }
      if ((role === "a" && !secret) || (role === "p" && d.pid === pid)) mime.answers = d.answers.map((x, i) => ({ i, name: nm(x.pid), text: x.text, ok: x.ok, part: !!x.part })); // les réponses ne vont qu'au mimeur et à l'animateur
    }
    let mini = null;
    if (g.mini) {
      const d = g.mini, nm = (id) => g.players[id]?.name || "", n = Object.keys(g.players).length, fin = d.step === "done";
      mini = { type: d.type, step: d.step, at: d.at, auto: !!d.auto, kinds: d.chal || d.auto ? this.duels() : null, left: d.until && d.kind !== "hot" && ["play", "bet", "answer", "buzz", "vote"].includes(d.step) ? Math.max(0, d.until - Date.now()) : null, turnName: tp?.name || "" };
      if (d.type === "bac") {
        Object.assign(mini, { letter: d.letter, cat: d.cat, answered: Object.keys(d.ans).length, total: n,
          res: fin ? Object.entries(d.ans).sort((x, y) => x[1].ms - y[1].ms).map(([id, a]) => ({ pid: id, name: nm(id), w: a.w, ms: a.ms, pts: d.res?.[id] || 0, rej: !!d.rej?.[id] })) : null });
        mini.says = d.step === "play" ? Object.keys(g.players).map((id) => ({ name: nm(id), a: d.ans[id]?.w || d.said?.[id] || "", ok: !!d.ans[id], bad: d.ans[id] ? null : d.bad?.[id] || null })).filter((r) => r.a) : null; // mots tentés, affichés en direct à la télé
        if (role === "p") { mini.meOk = !!d.ans[pid]; mini.meW = d.ans[pid]?.w || ""; mini.meBad = d.bad?.[pid] || null; mini.meTries = d.tries?.[pid] || 0; }
      } else if (d.type === "dicton") {
        Object.assign(mini, { text: d.step === "ready" ? "" : d.show, nb: d.hidden.length, answered: Object.keys(d.ans).length, total: n, full: fin ? d.full : null,
          res: fin ? Object.keys(g.players).map((id) => ({ name: nm(id), ok: !!d.ans[id], pts: d.res?.[id] || 0, ms: d.ans[id]?.ms || 0 })).filter((r) => r.ok) : null,
          says: fin ? Object.keys(g.players).map((id) => ({ name: nm(id), a: d.said?.[id] || "", ok: !!d.ans[id], nf: (d.fnd?.[id] || []).filter(Boolean).length })).filter((r) => r.a) : null });
        if (role === "p") { mini.meOk = !!d.ans[pid]; mini.meTries = d.tries?.[pid] || 0; const f = d.fnd?.[pid] || []; mini.meF = d.hidden.filter((_, i) => f[i]); mini.meA = d.said?.[pid] || "";
          if (d.step === "play" && mini.meF.length && d.hid) { let i = -1; mini.meTxt = d.show.split(" ").map((w, k) => (d.hid.includes(k) && f[++i] ? d.full.split(" ")[k] : w)).join(" "); } } // ses bons mots se posent dans sa phrase
      } else if (d.type === "vf") {
        Object.assign(mini, { text: d.step === "ready" ? "" : d.item[0], truth: fin ? d.item[1] : null, answered: Object.keys(d.ans).length, total: n,
          res: fin ? Object.entries(d.ans).map(([id, a]) => ({ name: nm(id), a: a.a, ok: a.a === d.item[1], pts: d.res?.[id] || 0 })) : null });
        if (role === "p") mini.meA = d.ans[pid] ? d.ans[pid].a : null;
      } else if (d.type === "chaise") {
        Object.assign(mini, { out: d.out.map(nm), win: d.win ? nm(d.win) : null, ms: d.ms || 0 });
        if (role === "p") mini.meOut = d.out.includes(pid);
      } else if (d.type === "pred") {
        Object.assign(mini, { q: d.step === "ready" ? "" : d.item[0], choices: d.step === "ready" || d.step === "bet" ? [] : d.choices, bets: Object.keys(d.bets).length, total: n - 1, good: fin ? d.item[1] : null, ok: fin ? d.ok : null,
          pick: fin && d.pick != null ? d.choices[d.pick] : null, list: fin ? Object.entries(d.bets).map(([id, b]) => ({ name: nm(id), bet: b, right: b === d.ok })) : null });
        if (role === "p") { mini.myTurn = g.turn?.pid === pid; mini.meBet = pid in d.bets ? d.bets[pid] : null; }
      } else if (d.type === "game") {
        const nmk = (id) => id ? nm(id) : null;
        Object.assign(mini, { kind: d.kind, chal: !!d.chal, aFace: g.players[d.a]?.face || 0, bFace: g.players[d.b]?.face || 0, a: nm(d.a), b: nm(d.b), aPid: d.a, bPid: d.b, sa: d.sc?.[d.a] || 0, sb: d.sc?.[d.b] || 0, rd: d.rd || 0, ph: d.ph || null,
          last: d.last ? { w: nmk(d.last.w), fs: nmk(d.last.fs), ms: d.last.ms || 0, shooter: nmk(d.last.shooter), keeper: nmk(d.last.keeper), len: d.last.len || 0, draw: !!d.last.draw, word: d.last.word || null, hung: !!d.last.hung, pa: d.last.pa ?? null, pb: d.last.pb ?? null, shot: d.last.shot ?? null, dive: d.last.dive ?? null, goal: !!d.last.goal } : null,
          shooter: d.step === "play" && d.kind === "pen" ? nmk(d.shooter) : null, win: d.step !== "done" ? null : d.win === "tie" ? "tie" : nm(d.win), lose: d.lose ? nm(d.lose) : null });
        const k = d.kind, x = {}, fin = d.step === "done";
        if (k === "hot") Object.assign(x, { holder: nm(d.holder), meHold: pid === d.holder, passes: d.passes || 0, fl: d.ph === "play" && d.until ? Math.max(0, d.until - Date.now()) : 0, ft: d.tot || 1, boom: fin && d.boomed ? nm(d.boomed) : null });
        else if (k === "arm") x.pos = d.pos || 0;
        else if (k === "pen") Object.assign(x, { ps: d.shot != null, pk: d.dive != null, kp: nm(d.keeper) });
        else if (k === "s5") Object.assign(x, { tg: d.tg || 5, sa: d.a in (d.st || {}), sb: d.b in (d.st || {}), meStopped: pid in (d.st || {}), ta: fin || d.ph === "res" ? d.st?.[d.a] ?? null : null, tb: fin || d.ph === "res" ? d.st?.[d.b] ?? null : null });
        else if (k === "simon") Object.assign(x, { len: d.len, seq: d.ph === "show" ? d.seq : null, pa: d.prog?.[d.a] || 0, pb: d.prog?.[d.b] || 0, da: !!d.done?.[d.a], db: !!d.done?.[d.b], fa: !!d.fail?.[d.a], fb: !!d.fail?.[d.b], meFin: !!(d.done?.[pid] || d.fail?.[pid]) });
        else if (k === "odd") Object.assign(x, { og: d.og || null, meWrong: !!d.wrong?.[pid] });
        else if (k === "pendu") Object.assign(x, { mask: d.w ? d.w.split("").map((c) => (d.g.includes(c) ? c : "_")) : [], g: d.g || [], bad: (d.g || []).filter((c) => !(d.w || "").includes(c)), err: d.err || 0, tt: d.tt ? nm(d.tt) : null, meTurn: pid === d.tt, word: d.w && (d.ph === "res" || fin) ? d.w : null, won: d.last ? (pid === d.last.w ? 1 : pid === d.a || pid === d.b ? -1 : 0) : 0, winN: d.last ? nm(d.last.w) : null, loseN: d.last ? nm(d.last.w === d.a ? d.b : d.a) : null, hung: !!d.last?.hung });
        else if (k === "ttt") Object.assign(x, { bd: d.bd || null, tt: d.tt ? nm(d.tt) : null, meTurn: pid === d.tt, line: d.last?.line || null });
        else if (k === "bat" && d.ships) {
          const hit = (shooter, opp) => (d.sh[shooter] || []).map((i) => [i, d.ships[opp].includes(i)]);
          Object.assign(x, { tt: d.tt ? nm(d.tt) : null, meTurn: pid === d.tt, ra: d.ships[d.a].length, rb: d.ships[d.b].length, sa: hit(d.a, d.b), sb: hit(d.b, d.a), side: pid === d.a ? "a" : pid === d.b ? "b" : null,
            mine: role === "p" && (pid === d.a || pid === d.b) ? d.ships[pid] : null, shipsA: fin ? d.ships[d.a] : null, shipsB: fin ? d.ships[d.b] : null });
        }
        mini.gx = x;
        if (d.step === "ready") mini.opts = d.opts.map((id) => ({ pid: id, name: nm(id), pts: g.players[id]?.pts || 0, face: g.players[id]?.face || 0, cur: id === d.b }));
        if (role === "p") { mini.meIn = pid === d.a || pid === d.b; mini.myChal = d.chal === pid; mini.role = d.kind === "pen" ? (pid === d.shooter ? "shoot" : pid === d.keeper ? "keep" : null) : null; mini.picked = d.kind === "rps" ? (pid === d.a ? d.pa != null : pid === d.b ? d.pb != null : false) : pid === d.shooter ? d.shot != null : pid === d.keeper ? d.dive != null : false; }
      } else if (d.type === "calc") {
        Object.assign(mini, { kind: d.kind || "calc", o: d.step === "play" ? d.qs[d.cur].o || null : null, chal: !!d.chal, aFace: g.players[d.a]?.face || 0, bFace: g.players[d.b]?.face || 0, lvl: d.lvl, a: nm(d.a), b: nm(d.b), aPid: d.a, bPid: d.b, sa: d.sc[d.a] || 0, sb: d.sc[d.b] || 0, cur: d.cur, n: d.qs.length, q: d.step === "play" ? d.qs[d.cur].t : "",
          prev: d.prev ? { t: d.prev.t, v: d.prev.v, who: d.prev.who ? nm(d.prev.who) : null } : null, win: d.step !== "done" ? null : d.win === "tie" ? "tie" : nm(d.win), lose: d.lose ? nm(d.lose) : null });
        if (d.step === "ready") mini.opts = d.opts.map((id) => ({ pid: id, name: nm(id), pts: g.players[id]?.pts || 0, face: g.players[id]?.face || 0, cur: id === d.b }));
        if (role === "p") { mini.meIn = pid === d.a || pid === d.b; mini.myChal = d.chal === pid; mini.meLocked = !!d.wrong[pid]; }
        if (SOLO_K.includes(d.kind) && d.vfd) {
          const u = d.vfd[pid], uA = d.vfd[d.a], uB = d.vfd[d.b], n = d.qs.length, play = d.step === "play";
          mini.sa = play ? 0 : uA.ok; mini.sb = play ? 0 : uB.ok; mini.prev = null; mini.q = ""; mini.o = null; mini.left = null; // rien ne fuite chez l'autre : on ne montre que l'avancement
          mini.vfd = { ia: uA.i, ib: uB.i };
          if (play && role === "p" && u) { const last = u.rep.length ? u.rep[u.rep.length - 1] : undefined; Object.assign(mini, { cur: u.i, meFin: u.i >= n, q: u.i < n ? d.qs[u.i].t : "", o: u.i < n ? d.qs[u.i].o : null, left: u.i < n ? Math.max(0, u.until - Date.now()) : null, meLast: last === undefined ? null : { ok: last, v: d.qs[u.i - 1].o[d.qs[u.i - 1].v] } }); }
          if (!play) Object.assign(mini, { fast: !!d.fast, res: [[d.a, uA], [d.b, uB]].map(([id, z]) => ({ name: nm(id), ok: z.ok, n, ms: z.ms, rep: z.rep })), sol: d.qs.map((z) => ({ t: z.t, v: z.o[z.v] })) });
        }
      } else Object.assign(mini, { lose: d.lose ? nm(d.lose) : null, text: d.text, a: nm(d.a), b: nm(d.b), aPid: d.a, bPid: d.b, win: d.win === "tie" ? "tie" : d.win ? nm(d.win) : null });
    }
    if (mini && (g.mini?.chal || g.mini?.auto)) { const d = g.mini; if (d.type === "fight") Object.assign(mini, { nv: Object.keys(d.vt || {}).length, tv: (d.voters || []).length }); if (role === "p") { mini.meIn = pid === d.a || pid === d.b; mini.meVoter = (d.voters || []).includes(pid); mini.meVoted = pid in (d.vt || {}); }
      Object.assign(mini, { chal: !!d.chal, text: d.text, lvl: d.lvl, aFace: g.players[d.a]?.face || 0, bFace: g.players[d.b]?.face || 0 }); if (d.step === "ready") mini.opts = d.opts.map((id) => ({ pid: id, name: g.players[id]?.name || "", pts: g.players[id]?.pts || 0, face: g.players[id]?.face || 0, cur: id === d.b })); if (role === "p") mini.myChal = d.chal === pid; }
    if (mini && tm) { const de = Object.fromEntries(players.map(([, p]) => [p.name, tm[p.team].name])); (mini.res || []).forEach((r) => (r.tn = de[r.name])); mini.eq = true; } // résultats : à quelle équipe vont les points
    let quiz = null;
    if (g.quiz) {
      const d = g.quiz, nm = (id) => g.players[id]?.name || "";
      const mien = role === "p" && (d.who === pid || (!!d.cap && !!d.who && this.eqDe(d.who) === this.eqDe(pid))), voit = d.step === "done" || (d.step === "answer" && d.mode === "qcm" && (mien || d.solo)); // les 4 réponses et l'indice : seulement pour celui qui a la main, sinon le suivant en profite
      quiz = { q: d.step === "ready" ? "" : d.item[0], cat: d.cat, choices: voit ? d.choices : [], step: d.step, who: d.who ? nm(d.who) : null, wp: d.win || d.who || null, wf: g.players[d.win || d.who]?.face || 0, tried: d.tried.map(nm), win: d.win ? nm(d.win) : null, ms: d.ms,
        good: d.step === "done" ? d.item[1] : null, mode: d.mode, hint: mien || d.solo || d.step === "done" ? d.hint : null, removed: voit ? d.removed : [], said: d.said, canType: true,
        solo: !!d.solo, x2: !!d.x2, steal: d.steal ? g.players[d.steal]?.name || null : null, left: d.step === "answer" ? Math.max(0, d.until - Date.now()) : null, locked: tm ? [] : (d.locked || []).map(nm) };
      if (tm && !d.x2 && !d.steal) Object.assign(quiz, { eq: true, eqn: tm[g.turn?.team ?? 0].name, out: (d.out || []).map((t) => tm[t].name), vole: !!d.vole, gain: d.gain || 0, caps: d.cap ? Object.values(d.cap).map(nm) : null, wn: d.who ? tm[this.eqDe(d.who)]?.name : null, we: d.win ? tm[this.eqDe(d.win)]?.name : null }); // équipes : un essai par équipe, puis la main passe
      if (d.step === "buzz") quiz.dans = Math.max(0, (d.ouvre || 0) - Date.now());
      if (role === "p") { if (d.step === "buzz") { quiz.dans = Math.max(0, this.buzzOuvre(pid) - Date.now()); quiz.lent = d.tried.length ? 0 : Math.min(3, g.players[pid].bz || 0) * 1.5; quiz.tot = d.tot?.[pid] || 0; } quiz.meLocked = (d.locked || []).includes(pid); quiz.myTurn = g.turn?.pid === pid; quiz.turnName = tp?.name || ""; quiz.meWho = d.who === pid; if (d.cap) { const c = d.cap[this.eqDe(pid)]; Object.assign(quiz, { meCap: c === pid, cap: c ? nm(c) : "", capP: c, capF: g.players[c]?.face || 0, mate: !!d.who && d.who !== pid && this.eqDe(d.who) === this.eqDe(pid), nbEq: this.eqMembres(this.eqDe(pid)).length }); } quiz.meTried = d.tried.includes(pid); quiz.jk = g.players[pid].jk ?? 2; quiz.passe = this.presents().length >= 3; }
    }
    let duel = null;
    if (g.duel) {
      const d = g.duel, main = d.step === "answer" && (role === "p" ? (d.who === "opp" && d.opp === pid) || (d.who === "x" && d.a === pid) : (role === "x" || role === "a") && d.who === "x" && !d.a);
      const voit = d.step === "done" || (main && (d.mode === "qcm" || !g.bankOnly)); // réponses visibles seulement par celui qui a la main
      duel = {
        q: d.step === "ready" ? "" : d.item[0], cat: d.cat, choices: voit ? d.choices : [], step: d.step, who: d.who, ms: d.ms, win: d.win, tried: d.tried,
        oppName: g.players[d.opp].name, aName: d.a ? g.players[d.a].name : g.name,
        good: d.step === "done" ? d.item[1] : null,
        mode: d.mode || null, hint: main || d.step === "done" ? d.hint || null : null, removed: voit ? d.removed || [] : [], said: d.said || null, canType: !!g.bankOnly,
      };
    }
    if (role === "p") {
      const mine = all.filter((e) => e.by === pid);
      const inDuel = g.duel?.opp === pid;
      return {
        ...base, jokerOthers: g.stage === "bonus" && g.bankOnly && g.turn?.pid === pid ? Object.entries(g.players).filter(([id, q]) => id !== pid && !(g.mode === "teams" && q.team === g.players[pid].team)).map(([id, q]) => ({ id, name: q.name })) : null,
        vidOk: this.vidOk(pid), vidn: g.players[pid].vidn || 0, son: g.snd?.[pid] ?? null, vpin: vrPin(pid), dfl: g.players[pid].dfl ?? 2, canChal: !g.minis && g.stage === "idle" && this.group() && !g.rulesOpen && !g.pause && (g.players[pid].dfl ?? 2) > 0 && Object.keys(g.players).some((id) => id !== pid && !(g.mode === "teams" && g.players[id].team === g.players[pid].team)), me: g.players[pid].name, mePid: pid, np: players.length, rk: g.mode === "solo" ? 1 + players.filter(([, q]) => q.pts > g.players[pid].pts).length : 0, pts: g.players[pid].pts, myTurn: g.turn?.pid === pid, myFace: g.players[pid].face || 0, noscreen: !!g.noscreen, bankOnly: !!g.bankOnly,
        // mini-écran pour les parties sans télé : la carte du moment, jamais l'auteur avant la révélation
        live: g.noscreen && g.cur && g.stage !== "lobby" && !(base.hold > 0) ? {
          kind: g.cur.kind, text: g.cur.id ? g.entries[g.cur.id].text : g.cur.text || null,
          result: g.stage === "reveal" ? g.cur.result : null,
          author: g.stage === "reveal" && g.cur.result?.ok ? g.players[g.entries[g.cur.id]?.by]?.name || null : null,
        } : null,
        board: tm ? tm.map((t, i) => ({ ...t, score: g.ts[i], n: this.eqMembres(i).length, mb: this.eqMembres(i), active: g.turn?.team === i }))
          : g.mode === "solo" ? this.soloBoard() : null,
        score: this.best(), target: g.target,
        team: tm ? { i: g.players[pid].team, ...tm[g.players[pid].team], score: g.ts[g.players[pid].team] } : null,
        pic: Object.values(g.album || {}).some((a) => a.by === pid), pics: Object.values(g.album || {}).filter((a) => a.by === pid).length,
        anec: mine.filter((e) => e.kind === "anec").length, gage: mine.filter((e) => e.kind === "gage").length,
        voted: g.cur?.votes[pid] ?? null, phs: g.noscreen && g.stage === "photo" ? this.nomsPhotos() : null,
        text: g.stage === "vote" ? g.cur.text || g.entries[g.cur.id].text : null,
        duel: inDuel || g.duel?.a === pid ? { ...duel, side: g.duel.a === pid ? "x" : "opp", jk: g.players[pid].jk ?? 2 } : null,
        quiz,
        mini,
        mime: mime && { ...mime, word: g.mime.pid === pid || g.mime.step === "done" ? g.mime.word : null, me: g.mime.pid === pid, iFound: g.mime.found.includes(pid), myPts: g.mime.pts?.[pid] || 0, tries: g.mime.answers.filter((x) => x.pid === pid && !x.ok && !x.part).length },
      };
    }
    // le nom de l'auteur ne part jamais avant la révélation
    const cur = g.cur && {
      id: g.cur.id || null, photo: g.cur.photo || null, photos: g.cur.photos ? this.nomsPhotos() : null, kind: g.cur.kind, bank: !!g.cur.bank, text: g.cur.id ? g.entries[g.cur.id].text : g.cur.text || null, gage: g.cur.gage || null, by: g.cur.kind === "gage" && g.cur.id && ["vote", "reveal"].includes(g.stage) ? ((e) => e && g.players[e.by] ? { name: g.players[e.by].name, pid: e.by, face: g.players[e.by].face || 0 } : null)(g.entries[g.cur.id]) : null,
      result: g.stage === "reveal" ? g.cur.result : null, votes: Object.keys(g.cur.votes).length, ov: Object.values(g.cur.votes).filter(Boolean).length, nv: Math.max(Object.keys(g.cur.votes).length, this.presents().filter((id) => id !== g.turn?.pid).length),
    };
    const online = new Set(this.ctx.getWebSockets().map((w) => w.deserializeAttachment()?.pid));
    const shared = {
      ...base, cur, duel, mime, quiz, mini, score: this.best(), target: g.target,
      board: tm ? tm.map((t, i) => ({ ...t, score: g.ts[i], n: this.eqMembres(i).length, mb: this.eqMembres(i), active: g.turn?.team === i }))
        : g.mode === "solo" ? this.soloBoard() : null,
      winner: g.stage === "end" && tm ? tm.map((t, i) => ({ name: `${t.ico} Équipe ${t.name}`, v: g.ts[i], team: true })).sort((a, b) => b.v - a.v)[0]
        : g.stage === "end" && g.mode === "solo" ? players.map(([id, p]) => ({ name: p.name, v: p.pts, pid: id, face: p.face || 0 })).sort((a, b) => b.v - a.v)[0] || null : null, joker: g.joker, spins: g.spins, ...(g.stage === "end" && g.bankOnly ? this.podium(tm, players) : {}),
      full: g.mode === "solo" && g.stage !== "lobby" ? this.rangs().slice(0, 60) : undefined, // classement complet, pour l'écran de la roue
      names: g.stage === "lobby" ? players.map(([, p]) => p.name) : undefined,
      lobp: g.stage === "lobby" ? players.slice(-48).map(([id, p]) => ({ n: p.name, p: id, f: p.face || 0 })) : undefined,
      count: players.length, left: all.filter((e) => !e.used).length, total: all.length,
      anecLeft: all.filter((e) => !e.used && e.kind === "anec").length,
    };
    // la liste des photos ne part que vers l'animateur et la télé
    const album = Object.entries(g.album || {}).map(([id, a]) => ({ id, name: a.by ? g.players[a.by]?.name || "" : "", seen: !!a.seen }));
    const pics = { album, show: g.show || null, showF: /^f:/.test(g.show || "") && g.players[g.show.slice(2)] ? { id: g.show, name: g.players[g.show.slice(2)].name, face: g.players[g.show.slice(2)].face } : null, slide: !!g.slide };
    if (role === "x") return { ...shared, ...(g.stage === "mini" && g.players.fete ? { mini: this.view("p", "fete").mini, mePid: "fete" } : {}), players: players.map(([id, p]) => ({ id, name: p.name, face: p.face || 0, on: online.has(id) })).sort((a, b) => a.name.localeCompare(b.name, "fr")) };
    if (role === "a") {
      const se = {}, ovs = new Set(); for (const w of this.ctx.getWebSockets()) { let a; try { a = w.deserializeAttachment(); } catch {} if (a?.dist && a.lp) se[a.lp] = Math.max(se[a.lp] || 0, a.ok ? 2 : 1); if (a?.ov) ovs.add(a.pid); } // son de chaque téléphone : 2 = joue, 1 = attend un appui
      return {
        ...shared, ...pics, pin: g.pin, xKey: g.xKey, xOn: !!g.xToken, xLive: this.ctx.getWebSockets().some((w) => { try { return w.deserializeAttachment()?.role === "x"; } catch { return false; } }),
        author: g.cur?.id ? g.players[g.entries[g.cur.id].by].name : null,
        players: players.map(([id, p]) => ({ id, name: p.name, pts: p.pts, face: p.face || 0, on: online.has(id), bot: !!p.bot, loin: !!p.loin, vid: !!p.loin && p.vid === true, vidx: !!p.vidx, son: !!g.snd?.[id], ov: ovs.has(id), se: se[id] || 0 })).sort((a, b) => a.name.localeCompare(b.name, "fr")),
      };
    }
    return {
      ...shared, ...pics, aKey: g.aToken ? null : g.aKey,
      last: players.slice(-12).map(([, p]) => p.name), noms: players.map(([, p]) => p.name),
      top: g.stage === "end" ? players.map(([, p]) => p).filter((p) => p.pts).sort((a, b) => b.pts - a.pts).slice(0, 3).map((p) => ({ name: p.name, pts: p.pts })) : [],
    };
  }

  // DÉFI (anniversaire / EVG) : un invité tiré au sort affronte la personne fêtée, qui joue sur son propre écran.
  // Le temps du jeu, elle devient un joueur nommé « fete » ; ses points vont au score de la partie.
  sansFete() { const g = this.g; if (g?.players?.fete && g.stage !== "mini") delete g.players.fete; }
  xLa() { return this.ctx.getWebSockets().some((w) => { try { return w.deserializeAttachment()?.role === "x"; } catch { return false; } }); }
  defiOk() { return !this.g.bankOnly && this.xLa() && this.presents().length > 0; }
  tirage() { const g = this.g; g.dfAt = g.spins; g.cur = { kind: "defi", votes: {} }; g.tir = { step: "boite" }; g.stage = "tirage"; return true; }
  tirer() { // jamais deux fois la même personne tant que tout le monde n'est pas passé
    const g = this.g, la = this.presents(), seul = la.length > 1 ? la.filter((id) => id !== g.tir?.pid) : la; if (g.stage !== "tirage" || !seul.length) return false;
    let l = seul.filter((id) => !(g.tires || []).includes(id)); if (!l.length) { g.tires = []; l = seul; }
    const pid = l[rnd(l.length)]; (g.tires ||= []).push(pid); const t = (g.tir = { step: "sorti", pid, at: Date.now() });
    setTimeout(() => { if (this.g?.tir === t && g.stage === "tirage") { this.broadcast(); this.botTick(); } }, 10800); // le temps que la boîte s'ouvre à l'écran
    return true;
  }
  tirVu() { const t = this.g.tir; return t?.step === "sorti" && Date.now() - t.at > 10600; }
  defiGo() {
    const g = this.g, a = g.tir?.pid; if (g.stage !== "tirage" || !this.tirVu() || !g.players[a]) return false;
    g.players.fete = { token: null, name: g.name, pts: g.score, team: 0, face: g.photo || 0 };
    g.holdUntil = 0; g.cur = null; g.duel = g.mime = g.quiz = null;
    g.mini = { type: "calc", kind: "calc", step: "ready", at: 0, until: 0, chal: a, adm: true, a, b: "fete", opts: ["fete"], lvl: "moyen", qs: calcQs("moyen"), text: this.pickDefi(), win: null, cur: 0, sc: {}, wrong: {}, prev: null, qat: 0 };
    g.stage = "mini"; const k = this.duels(); return this.calcType(g.players[a].bot ? k[rnd(k.length)] : k[0]);
  }

  broadcast() {
    if (!this.g) return;
    this.sansFete();
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (!a?.role || (a.role === "p" && !this.g.players[a.pid])) continue;
      const msg = JSON.stringify(this.view(a.role, a.pid, a.tv));
      if (this.last.get(ws) === msg) continue;
      this.last.set(ws, msg);
      try { ws.send(msg); } catch {}
    }
  }

  webSocketClose(ws, code) { try { const pid = ws.deserializeAttachment()?.pid; if (pid && this.g) (this.g.gone ||= {})[pid] = Date.now(); } catch {} try { ws.close(1000); } catch {} this.broadcast(); }
}
