/* Voix enregistrées : découpe une phrase en morceaux déjà enregistrés (phrases, prénoms).
   Le même fichier sert au jeu et à la fabrication des enregistrements. */
(() => {
  const cle = (s) => String(s).toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const nom = (k) => { let a = 0x811c9dc5, b = 5381; for (const c of k) { a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; b = (Math.imul(b, 33) + c.charCodeAt(0)) >>> 0; } return a.toString(36) + (b % 1296).toString(36); }; // nom du fichier
  const phrases = (t) => { const o = []; for (const x of String(t).replace(/\s+/g, " ").replace(/(^|[ (])([A-Z])\.(?= ?[A-Z])/g, "$1$2").match(/[^.!?…]+[.!?…]*/g) || []) { const m = /^\s*(Question)\s*:\s*(.+)$/.exec(x); if (m) o.push(m[1] + " !", m[2]); else if (cle(x)) o.push(x.trim()); } return o; };
  // a(k) : ce morceau est-il enregistré ? noms : prénoms des joueurs présents
  const decoupe = (t, noms, a) => {
    const out = [], N = [...new Set(noms)].filter((n) => cle(n)).sort((x, y) => y.length - x.length);
    for (const p of phrases(t)) {
      if (a(cle(p))) { out.push({ k: cle(p) }); continue; }
      let L = [p];
      for (const n of N) L = L.flatMap((s) => { if (typeof s !== "string") return [s]; const r = [], re = new RegExp(`(^|[^\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u"); let q = s, m; while ((m = re.exec(q))) { const i = m.index + m[1].length; if (q.slice(0, i)) r.push(q.slice(0, i)); r.push({ n }); q = q.slice(i + n.length); } if (q) r.push(q); return r; });
      for (const s of L) if (typeof s !== "string") out.push(s); else if (cle(s)) out.push(a(cle(s)) ? { k: cle(s) } : { x: s.trim() });
    }
    return out;
  };
  globalThis.VoixPlan = { cle, nom, phrases, decoupe };
})();
