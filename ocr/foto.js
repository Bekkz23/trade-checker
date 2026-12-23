/* Liest ein Foto des Trade-Bildschirms im Browser. Das Bild verlässt das Gerät nicht.
   leseFoto(datei, melde, teams) -> { links:{team,items}, rechts:{team,items}, sicher }.
   Jede Spalte zeigt, was das genannte Team BEKOMMT (Spiel: „Send to the …“, Post: „… receive“). */
{
const base = new URL('.', document.currentScript.src).href;
const skript = u => new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => no(Error('laden')); document.head.append(e); });
const mitte = a => a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : null;
const haeufig = a => { const z = {}; a.forEach(x => z[x] = (z[x] || 0) + 1); return Object.entries(z).sort((x, y) => y[1] - x[1])[0]?.[0] ?? ''; };
// Zwei Leser arbeiten parallel, wenn das Gerät genug Kerne hat
let worker;
const starte = () => worker ??= (async () => {
  await Promise.all([skript(base + 'tesseract.min.js'), skript(base + 'eng.js')]);
  const data = Uint8Array.from(atob(self.OCR_ENG), c => c.charCodeAt()); self.OCR_ENG = null;
  const neu = () => Tesseract.createWorker([{ code: 'eng', data }], 1, { workerPath: base + 'worker.min.js', corePath: base + 'tesseract-core-simd-lstm.wasm.js', cacheMethod: 'none' });
  return Promise.all(Array.from({ length: (navigator.hardwareConcurrency || 2) >= 4 ? 2 : 1 }, neu));
})().catch(e => { worker = null; throw e; });

self.ladeOCR = starte;
const male = (bild, w, h, grad, sx) => { // weiße Schrift hervorgehoben (kleinster Farbkanal), invertiert, gedreht, in die Breite gezogen (die Spielschrift ist sehr schmal)
  const c = document.createElement('canvas'); c.width = Math.round(w * sx); c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, h);
  g.setTransform(sx, 0, 0, 1, c.width / 2, h / 2); g.rotate(grad * Math.PI / 180); g.drawImage(bild, -w / 2, -h / 2, w, h);
  const d = g.getImageData(0, 0, c.width, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = 255 - Math.min(p[i], p[i + 1], p[i + 2]);
  g.putImageData(d, 0, 0); return c;
};
const NEIN = /SEND|TRAD|INTEREST|LEVEL|ACCEPT|DECLIN|REJECT|LEAGUE|OFFICE|OFFICIAL|DEAL|PLAYER|DRAFT|ROUND|PICK|ROSTER|CAP|HIT|AGE|NEEDS|ROOM|TBD|OVR|ALERT|NEWS|BREAKING|ESPN|RECEIV/;
const POS = /^(QB|HB|RB|FB|WR|TE|LT|LG|C|RG|RT|OL|OT|OG|DL|DE|DT|LE|RE|EDGE|LB|MLB|LOLB|ROLB|MIKE|WILL|SAM|CB|FS|SS|S|DB|K|P)\s+/;
const abstand = (a, b) => { let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1])); v = n; } return v[b.length]; };
const welchesTeam = (roh, teams) => { // bestes Team, wenn höchstens etwa jeder vierte Buchstabe falsch ist
  let best = '', wert = .27;
  const anfang = roh.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (anfang.length > 4) for (const t of teams) if (t.toUpperCase().startsWith(anfang)) return t;
  for (const wort of roh.toUpperCase().split(/[^A-Z0-9]+/)) if (wort.length > 3) for (const t of teams) {
    const n = t.toUpperCase().split(' ').at(-1), d = abstand(wort, n) / n.length;
    if (d < wert) { wert = d; best = t; }
  }
  return best;
};
const pick = roh => { // -> null, wenn die Zeile kein Pick ist; unsichere Teile bleiben leer
  const t = roh.toUpperCase().replace(/\s/g, '');
  if (!/(ROUND|ROUN|RDUND|RUUND|OUND|RIND|RUND).{0,3}P|.PICK$|NDPI|DPICK/.test(t) || /ADD|PLAYER|TBD|DRAFT.?PICK/.test(t)) return null;
  const j = t.match(/20[2-4]\d/), r = t.match(/([1-7])A?(ST|ND|RD|TH)/), o = t.match(/(ST|ND|RD)R[O0U]/);
  return { year: j ? j[0] : '', round: r ? r[1] : o ? { ST: '1', ND: '2', RD: '3' }[o[1]] : '' };
};

self.leseFoto = async (datei, melde = () => {}, teams = []) => {
  melde('Texterkennung wird geladen', .06);
  const bild = await createImageBitmap(datei), leser = await starte();
  const f = Math.min(2, 2048 / bild.width), w = Math.round(bild.width * f), h = Math.round(bild.height * f);
  const segs = [], heads = []; let grad = 0, nr = 0;
  const lauf = async (w0, g, sx, psm) => {
    const c = male(bild, w, h, g, sx);
    await w0.setParameters({ tessedit_pageseg_mode: psm, user_defined_dpi: '300' });
    const { data } = await w0.recognize(c, {}, { blocks: true });
    c.width = 0; melde(`Schritt ${++nr} von 6`, nr / 6);
    const lines = (data.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines));
    return { lines, sx, g };
  };
  const nimm = ({ lines, sx, g }, lauf) => {
    const a = (grad - g) * Math.PI / 180;
    for (const l of lines) {
      let akt = [];
      const fertig = () => {
        if (!akt.length) return;
        const x0 = akt[0].bbox.x0, x1 = akt.at(-1).bbox.x1, hh = mitte(akt.map(o => o.bbox.y1 - o.bbox.y0));
        const punkt = x => { const X = (x / sx) - w / 2, Y = mitte(akt.map(o => (o.bbox.y0 + o.bbox.y1) / 2)) - h / 2; return [X * Math.cos(a) - Y * Math.sin(a) + w / 2, X * Math.sin(a) + Y * Math.cos(a) + h / 2]; };
        const [xm, y] = punkt((x0 + x1) / 2), s = { t: akt.map(o => o.text).join(' ').trim(), x: xm, y, h: hh, lauf };
        segs.push(s); if (/S?END.?.?T[O0]|RECEIV|ECEIVE/i.test(s.t.replace(/\s/g, '')) && s.t.length < 34) heads.push(s); akt = [];
      };
      for (const o of l.words) {
        if (!/[A-Za-z0-9]/.test(o.text)) continue;
        if (akt.length && (o.bbox.x0 - akt.at(-1).bbox.x1) / sx > w * .035) fertig();
        akt.push(o);
      }
      fertig();
    }
  };
  // Durchgang 1 bestimmt die Schräglage
  melde('Schritt 0 von 6', .08);
  const erst = await lauf(leser[0], 0, 1.6, '11');
  const winkel = erst.lines.filter(l => l.confidence > 50 && l.bbox.x1 - l.bbox.x0 > w * .12 && l.baseline.x1 > l.baseline.x0)
    .map(l => Math.atan((l.baseline.y1 - l.baseline.y0) / ((l.baseline.x1 - l.baseline.x0) / 1.6)) * 180 / Math.PI).filter(x => Math.abs(x) < 20);
  grad = -(mitte(winkel) ?? 0);
  nimm(erst, 0);
  const offen = [[0, 1.6, '6'], [0, 1.6, '11'], [1, 1.6, '6'], [-1, 1.5, '6'], [0, 1.8, '11']].map((x, i) => [...x, i + 1]);
  await Promise.all(leser.map(async w0 => { for (let x; (x = offen.shift());) nimm(await lauf(w0, grad + x[0], x[1], x[2]), x[3]); }));

  // linke und rechte Spalte trennen
  const hx = heads.map(s => s.x).sort((x, y) => x - y);
  let grenze = w * .5;
  const sicher = hx.length > 1 && hx.at(-1) - hx[0] > w * .2;
  if (hx.length > 1 && hx.at(-1) - hx[0] > w * .2) grenze = (hx[0] + hx.at(-1)) / 2;
  const oben = mitte(heads.map(s => s.y)) ?? 0;

  const picks = segs.map(s => ({ ...s, p: pick(s.t) })).filter(s => s.p && s.y > oben - h * .05);
  const ph = mitte(picks.map(s => s.h)) ?? mitte(heads.map(s => s.h)) ?? h * .03;
  const namen = segs.filter(s => { const t = s.t.toUpperCase().replace(/[^A-Z]/g, '');
    return !pick(s.t) && s.y > oben + ph && t.length >= 4 && t.length <= 22 && s.t.replace(/[^A-Z]/g, '').length >= t.length * .8 && !NEIN.test(t) && !/^.{0,3}(QB|HB|FB|WR|TE|OL|DL|LB|CB|FS|SS)$/.test(t) && !(s.y < oben + ph * 5 && welchesTeam(s.t, teams)) && s.h > ph * .5 && s.h < ph * 1.6; });
  const gruppen = (liste, min, nachX) => { const g = [];
    for (const s of [...liste].sort((x, y) => x.y - y.y)) {
      const z = g.find(q => q.links === (s.x < grenze) && Math.abs(mitte(q.s.map(o => o.y)) - s.y) < ph * 1.1 && (min === 1 || !nachX || Math.abs(mitte(q.s.map(o => o.x)) - s.x) < w * .1));
      z ? z.s.push(s) : g.push({ links: s.x < grenze, s: [s] });
    }
    return g.filter(q => new Set(q.s.map(o => o.lauf)).size >= min).map(q => ({ ...q, y: mitte(q.s.map(o => o.y)) })); };
  const P = gruppen(picks, 2), unten = P.length ? Math.max(...P.map(q => q.y)) : h;
  const S = gruppen(namen, 2, true).filter(q => !P.some(p => p.links === q.links && Math.abs(p.y - q.y) < ph));
  // Mehrheit über alle Durchgänge; ohne klare Mehrheit bleibt das Feld leer
  const wahl = a => { const v = a.filter(Boolean), m = haeufig(v); return v.filter(x => x === m).length >= Math.max(2, v.length * .6) ? m : ''; };
  const alle = [...P.map(q => ({ y: q.y, links: q.links, t: 'pick', year: wahl(q.s.map(o => o.p.year)), round: wahl(q.s.map(o => o.p.round)) })),
    ...S.map(q => ({ y: q.y, links: q.links, t: 'player', rookie: '', name: haeufig(q.s.map(o => o.t.toUpperCase().replace(/[^A-Z.' -]/g, '').replace(/^\W+|\W+$/g, '').replace(POS, '').replace(/^[A-Z]{1,2}\s+(?=[A-Z.'-]+\s+[A-Z])/, ''))) }))].sort((x, y) => x.y - y.y);
  const spalte = l => ({
    team: haeufig(segs.filter(s => (s.x < grenze) === l && s.y > oben - ph * .7 && s.y < oben + ph * 4).map(s => welchesTeam(s.t, teams)).filter(Boolean)),
    items: alle.filter(o => o.links === l).map(({ y, links, ...o }) => o) });
  return { links: spalte(true), rechts: spalte(false), sicher, grad };
};
}
