#!/usr/bin/env node
/* Neue Version von AyDiosMio vorbereiten.
   Ändert in einem Schritt, damit nichts vergessen wird:
     - app-config.js   version: '0.X.Y'
     - sw.js           const CACHE = 'aydiosmio-v0.X.Y'  (neuer Name = Handys laden die neuen Dateien)
     - changelog.html  neuer Eintrag ganz oben (unter „Neue Versionen hier oben einfügen“)

   Aufruf (im Ordner der App, Node.js muss installiert sein):
     node tools/release.js funktion "Text" ["weiterer Punkt" ...]   neue Funktion:   0.X.Y -> 0.(X+1).0
     node tools/release.js fix      "Text" ["weiterer Punkt" ...]   Korrektur/Anpassung: 0.X.Y -> 0.X.(Y+1)
     node tools/release.js check                                    nur prüfen, ob alle drei Stellen zusammenpassen
   Optionen:
     --datum "5. Dezember 2026"   anderes Datum als heute
     --probe                      nur anzeigen, nichts speichern
   Die Texte dürfen HTML enthalten, z. B. "<b>Archiv:</b> schneller".
*/
'use strict';
const fs = require('fs');
const path = require('path');

const ORDNER = path.join(__dirname, '..');
const PFAD = {
  config: path.join(ORDNER, 'app-config.js'),
  sw: path.join(ORDNER, 'sw.js'),
  changelog: path.join(ORDNER, 'changelog.html'),
};
const MARKE = '<!-- Neue Versionen hier oben einfügen -->';
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

function fehler(text) { console.error('Fehler: ' + text); process.exit(1); }
function lesen(p) { return fs.readFileSync(p, 'utf8'); }

// Aktuellen Stand aus allen drei Dateien lesen
function stand() {
  const config = lesen(PFAD.config), sw = lesen(PFAD.sw), changelog = lesen(PFAD.changelog);
  const v = config.match(/version:\s*'(\d+\.\d+\.\d+)'/);
  if (!v) fehler("in app-config.js keine Zeile version: '0.X.Y' gefunden");
  const c = sw.match(/const CACHE = '([^']+)';/);
  if (!c) fehler("in sw.js keine Zeile const CACHE = '...'; gefunden");
  const l = changelog.match(/<h2>Version (\d+\.\d+\.\d+)/);
  if (!l) fehler('in changelog.html keine Überschrift „Version 0.X.Y“ gefunden');
  if (!changelog.includes(MARKE)) fehler('in changelog.html fehlt die Zeile ' + MARKE);
  return { config, sw, changelog, version: v[1], cache: c[1], changelogVersion: l[1] };
}

// Cache-Name zur Version: neu 'aydiosmio-v0.1.2'; alte Schreibweise 'aydiosmio-v011' wird beim Prüfen noch erkannt
function cacheName(version) { return 'aydiosmio-v' + version; }
function cachePasst(cache, version) { return cache === cacheName(version) || cache === 'aydiosmio-v' + version.replace(/\./g, ''); }

function pruefen(s) {
  const probleme = [];
  if (s.changelogVersion !== s.version) probleme.push(`changelog.html beginnt mit Version ${s.changelogVersion}, app-config.js hat ${s.version}`);
  if (!cachePasst(s.cache, s.version)) probleme.push(`sw.js hat CACHE '${s.cache}', erwartet '${cacheName(s.version)}'`);
  return probleme;
}

function naechste(version, art) {
  const [a, x, y] = version.split('.').map(Number);
  return art === 'funktion' ? `${a}.${x + 1}.0` : `${a}.${x}.${y + 1}`;
}

function heute() { const d = new Date(); return `${d.getDate()}. ${MONATE[d.getMonth()]} ${d.getFullYear()}`; }

function main() {
  const args = process.argv.slice(2);
  const probe = args.includes('--probe');
  let datum = heute();
  const texte = [];
  let art = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--probe') continue;
    if (a === '--datum') { datum = args[++i]; if (!datum) fehler('nach --datum fehlt das Datum'); continue; }
    if (art === null) art = a; else texte.push(a);
  }

  const s = stand();
  const probleme = pruefen(s);

  if (art === 'check') {
    if (probleme.length) { probleme.forEach((p) => console.log('✗ ' + p)); process.exit(1); }
    console.log(`✓ Version ${s.version}: app-config.js, sw.js (${s.cache}) und changelog.html passen zusammen.`);
    return;
  }
  if (art !== 'funktion' && art !== 'fix') {
    console.log('Aufruf: node tools/release.js funktion|fix "Text" ["weiterer Punkt" ...] [--datum "5. Dezember 2026"] [--probe]');
    console.log('        node tools/release.js check');
    process.exit(art === null ? 0 : 1);
  }
  if (!texte.length) fehler('bitte mindestens einen Text für den Changelog angeben');
  if (probleme.length) {
    probleme.forEach((p) => console.log('✗ ' + p));
    fehler('der jetzige Stand passt nicht zusammen. Bitte zuerst von Hand richten (node tools/release.js check).');
  }

  const neu = naechste(s.version, art);
  const eintrag = `${MARKE}\n\n<h2>Version ${neu} <span class="datum">${datum}</span></h2>\n<ul>\n`
    + texte.map((t) => `  <li>${t}</li>\n`).join('') + '</ul>';

  const config = s.config.replace(/version:\s*'\d+\.\d+\.\d+'/, `version: '${neu}'`);
  const sw = s.sw.replace(/const CACHE = '[^']+';/, `const CACHE = '${cacheName(neu)}';`);
  const changelog = s.changelog.replace(MARKE, eintrag);

  console.log(`Version ${s.version} → ${neu} (${art === 'funktion' ? 'neue Funktion' : 'Korrektur/Anpassung'}), Datum ${datum}`);
  console.log(`  app-config.js  version: '${neu}'`);
  console.log(`  sw.js          CACHE = '${cacheName(neu)}'`);
  console.log('  changelog.html neuer Eintrag:\n' + eintrag.replace(MARKE + '\n\n', '').split('\n').map((z) => '    ' + z).join('\n'));
  if (probe) { console.log('\n(--probe: nichts gespeichert)'); return; }

  fs.writeFileSync(PFAD.config, config);
  fs.writeFileSync(PFAD.sw, sw);
  fs.writeFileSync(PFAD.changelog, changelog);
  console.log('\nGespeichert. Jetzt die geänderten Dateien hochladen (siehe RELEASE.md).');
}

main();
