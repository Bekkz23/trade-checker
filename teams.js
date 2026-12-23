// Teams der Liga: 'User' = von einem User gesteuert, leer = CPU-Team.
// Übernimmt oder verlässt jemand ein Team, reicht es, das hier zu ändern.
const TEAMS = [
  ['49ers', 'User'],
  ['Bengals', ''],
  ['Bills', 'User'],
  ['Broncos', 'User'],
  ['Browns', 'User'],
  ['Buccaneers', ''],
  ['Cardinals', 'User'],
  ['Chargers', ''],
  ['Chicago Caps', 'User'],
  ['Chiefs', 'User'],
  ['Colts', ''],
  ['Commanders', ''],
  ['Cowboys', 'User'],
  ['Dolphins', ''],
  ['Eagles', 'User'],
  ['Falcons', 'User'],
  ['Giants', 'User'],
  ['Jaguars', 'User'],
  ['Jets', 'User'],
  ['Lions', 'User'],
  ['Oilers', 'User'],
  ['Packers', 'User'],
  ['Panthers', 'User'],
  ['Patriots', 'User'],
  ['Raiders', 'User'],
  ['Rams', ''],
  ['Ravens', 'User'],
  ['Saints', 'User'],
  ['Seahawks', 'User'],
  ['Steelers', 'User'],
  ['Titans', ''],
  ['Vikings', '']
];

// Adresse der gemeinsamen Liga-Daten (Google Apps Script, siehe einrichtung/anleitung.md).
// Leer = Testmodus: Phase und CPU-Trades werden nur auf dem jeweiligen Gerät gespeichert.
const LIGA_URL = 'https://script.google.com/macros/s/AKfycbwjjkPbRnGpg90Qvg2khNfq7R4KvtCF0XBAMBEp-uLwZMaDBLTmc-EK54jToKWZJbAv/exec';
