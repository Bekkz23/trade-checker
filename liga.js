/* Phase, Draftjahr und eingetragene CPU-Trades. Mit LIGA_URL gemeinsam für alle, sonst nur auf diesem Gerät (Testmodus). */
const Liga = {
  test: !LIGA_URL, stand: null,
  saison(s = Liga.stand) { return s?.phase ? (s.phase === 'draft' ? s.dj : s.dj - 1) : null; },
  async hole(daten) {
    const r = await fetch(LIGA_URL, { method: daten ? 'POST' : 'GET', body: daten && JSON.stringify(daten), cache: 'no-store', signal: AbortSignal.timeout(12000) });
    const o = await r.json();
    if (o.phase && o.dj) Liga.stand = o;
    return o;
  },
  lokal() { try { return JSON.parse(localStorage.getItem('liga')) || {}; } catch { return Liga.speicher || {}; } },
  setzeLokal(o) { Liga.speicher = o; try { localStorage.setItem('liga', JSON.stringify(o)); } catch {} },
  async lade() {
    if (!Liga.test) return (await Liga.hole());
    const o = Liga.lokal(); if (!o.phase) return Liga.stand = null;
    const z = String(Liga.saison(o));
    return Liga.stand = { ok: true, phase: o.phase, dj: o.dj, zeitraum: z, trades: (o.trades || []).filter(t => t.zeitraum === z) };
  },
  async sende(daten) { // {a:'trade'|'setze'|'loesche', ...}
    if (!Liga.test) return Liga.hole(daten);
    const o = Liga.lokal(); o.trades ??= [];
    if (daten.a === 'setze') { o.phase = daten.phase; o.dj = daten.dj; }
    if (daten.a === 'loesche') o.trades = o.trades.filter(t => t.id !== daten.id);
    if (daten.a === 'trade' && !Liga.stand.trades.some(t => t.team === daten.team)) o.trades.push({ id: daten.id, zeitraum: Liga.stand.zeitraum, team: daten.team, zeit: new Date().toISOString(), text: daten.text });
    Liga.setzeLokal(o); await Liga.lade(); return { ok: true };
  }
};
/* Spielersuche in SPIELER */
const Suche = (() => {
  const norm = t => t.normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '');
  const ohne = n => n.replace(/ (Jr|Sr|II|III|IV|V)\.?$/i, '');
  const L = SPIELER.map(p => { const w = ohne(p.n).split(' '), v = norm(w[0]), l = norm(w.slice(1).join('')); return { p, voll: v + l, kurz: v[0] + l, nach: l }; });
  const dist = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return 99; let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1])); v = n; } return v[b.length]; };
  return {
    tippe(t, max = 8) {
      const q = norm(t); if (q.length < 2) return [];
      const r = x => x.nach.startsWith(q) ? 0 : x.voll.startsWith(q) || x.kurz.startsWith(q) ? 1 : q.length > 2 && x.nach.includes(q) ? 2 : 9;
      return L.map(x => [r(x) + (x.nach === q ? -1 : 0), x.p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].n.localeCompare(b[1].n)).slice(0, max).map(x => x[1]);
    },
    // gelesener Name -> passende Spieler; mehrere, wenn es nicht eindeutig ist
    finde(roh, team) {
      const q = norm(ohne(roh)); if (q.length < 4) return [];
      const m = Math.floor(q.length / 4);
      const e = L.map(x => ({ x, d: x.nach === q ? .5 : Math.min(dist(q, x.voll, m), dist(q, x.kurz, m)) })).filter(o => o.d <= m);
      const b = Math.min(...e.map(o => o.d)), a = e.filter(o => o.d === b).map(o => o.x.p), i = a.filter(p => p.t === team);
      return i.length === 1 ? i : a;
    }
  };
})();
