// Alle Begrüßungen und Sprüche. {name} wird durch den User-Namen aus teams.js ersetzt.
// Es wird jedes Mal zufällig einer ausgesucht.
const SPRUECHE = {
  gruss: [
    'Moin {name}.',
    'Servus {name}, was liegt an?',
    'Na {name}, wieder am Verhandeln?',
    'Huddle up, {name}.',
    'Willkommen im Front Office, {name}.',
    '{name}, dein Telefon klingelt.'
  ],
  ok: [
    'Touchdown, {name}.',
    'Handschlag drauf, {name}.',
    'Auch nach dem Videobeweis: alles sauber.',
    'First Down, {name}. Weiter geht’s.',
    'Dein Front Office hat heute ausgeschlafen, {name}.'
  ],
  no: [
    'Netter Versuch, {name}.',
    'Flagge auf dem Feld, {name}.',
    'Da hat wohl jemand das Regelbuch als Untersetzer benutzt.',
    'Incomplete, {name}. Zurück ins Huddle.',
    'Den Zettel kannst du wieder einstecken, {name}.'
  ],
  ask: [
    'Timeout, {name}.',
    'Die Refs stecken noch die Köpfe zusammen.'
  ]
};

// Eigene Texte für einzelne User. Wer hier Sprüche hat, bekommt nur noch diese.
// Was fehlt, kommt weiter aus der Liste oben. Der Name muss genau wie in teams.js geschrieben sein.
// Beispiel:
//   'Ben': { gruss: ['Moin Chef.'], no: ['Ben, die Regeln sind doch von dir.'] },
const PERSOENLICH = {
};

// Sucht einen Spruch aus: spruch('no', 'Luis')
const spruch = (art, name) => {
  const eigene = PERSOENLICH[name]?.[art], liste = eigene?.length ? eigene : SPRUECHE[art] || [];
  const passend = name ? liste : liste.filter(t => !t.includes('{name}'));
  return (passend[Math.floor(Math.random() * passend.length)] || '').replaceAll('{name}', name);
};
