// Teams der Liga: ['Team', 'User']. Ohne User-Namen gilt das Team als CPU-Team.
// Übernimmt oder verlässt jemand ein Team, reicht es, hier den Namen zu ändern.
const TEAMS = [
  ['49ers', 'Michi'],
  ['Bengals', ''],
  ['Bills', 'Zunki'],
  ['Broncos', 'Filip'],
  ['Browns', 'Leon'],
  ['Buccaneers', ''],
  ['Cardinals', 'Josh'],
  ['Chargers', ''],
  ['Chicago Caps', 'Hannes'],
  ['Chiefs', 'Dominik'],
  ['Colts', ''],
  ['Commanders', ''],
  ['Cowboys', 'Scholle'],
  ['Dolphins', ''],
  ['Eagles', 'Tim'],
  ['Falcons', 'Luis'],
  ['Giants', 'Gromotka'],
  ['Jaguars', 'Ben'],
  ['Jets', 'Luca'],
  ['Lions', 'Bobby'],
  ['Oilers', 'Grelly'],
  ['Packers', 'Till'],
  ['Panthers', 'Basti'],
  ['Patriots', 'Kilian'],
  ['Raiders', 'Krücke'],
  ['Rams', ''],
  ['Ravens', 'Zorni'],
  ['Saints', 'Philipp'],
  ['Seahawks', 'Storm'],
  ['Steelers', 'Kevo'],
  ['Titans', ''],
  ['Vikings', '']
];

// Adresse der gemeinsamen Liga-Daten (Google Apps Script, siehe einrichtung/anleitung.md).
// Leer = Testmodus: Phase und CPU-Trades werden nur auf dem jeweiligen Gerät gespeichert.
const LIGA_URL = 'https://script.google.com/macros/s/AKfycbwjjkPbRnGpg90Qvg2khNfq7R4KvtCF0XBAMBEp-uLwZMaDBLTmc-EK54jToKWZJbAv/exec';
