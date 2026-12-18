#!/usr/bin/env node
/* Zet de klassenmodus (klas/klas.js) in de spellen en maakt klas/spellen.json voor de leerkrachtpagina.
   Gebruik: node klas/bouw-klas.js [slug ...]   (zonder slug: alle spellen in spellen/)
   - Zet klas.js tussen <!--KLAS--> en <!--/KLAS--> vlak voor </head> (opnieuw draaien vervangt het blok).
   - Zet na "window.__TOUR=TOUR;" de oproep KLAS.zet(TOUR), zodat de motor de volgorde van de groep leest.
   - Leest elk spel in met Playwright en schrijft per spel de posten, vondsten en afstanden naar klas/spellen.json.
   Na een nieuw of opnieuw gebouwd spel: dit script opnieuw draaien. eigen.html krijgt de klassenmodus, maar staat niet in spellen.json. */
const fs = require('fs'), path = require('path');
const root = path.dirname(__dirname), dir = path.join(root, 'spellen');
const klas = fs.readFileSync(path.join(__dirname, 'klas.js'), 'utf8').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const HOOK = 'window.__TOUR=TOUR;', CALL = 'if(window.KLAS)KLAS.zet(TOUR);';
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));

for (const slug of slugs) {
  const p = path.join(dir, slug + '.html');
  let h = fs.readFileSync(p, 'utf8');
  h = h.replace(/<!--KLAS-->[\s\S]*?<!--\/KLAS-->\n?/, '');
  const i = h.indexOf('</head>');
  if (i < 0 || h.indexOf(HOOK) < 0) { console.log(slug, 'OVERGESLAGEN: geen </head> of geen ' + HOOK); continue; }
  h = h.slice(0, i) + '<!--KLAS--><script>\n' + klas + '</script><!--/KLAS-->\n' + h.slice(i);
  if (h.indexOf(HOOK + CALL) < 0) h = h.replace(HOOK, HOOK + CALL);
  fs.writeFileSync(p, h);
  console.log(slug, 'klassenmodus erin');
}
// certificaat op het eindscherm (print/certificaat.js) meteen mee
require(path.join(root, 'print', 'bouw-print.js'))(slugs);

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { console.log('Geen Playwright: klas/spellen.json niet bijgewerkt.'); return; }
  const out = path.join(__dirname, 'spellen.json');
  let data = {};
  try { data = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) {}
  const b = await chromium.launch();
  for (const slug of slugs) {
    if (slug === 'eigen') continue;
    const pg = await b.newPage();
    await pg.route(/^https?:/, r => r.abort());
    await pg.goto('file://' + path.join(dir, slug + '.html')).catch(() => {});
    const A = await pg.evaluate(() => window.__TOUR && window.KLAS ? window.KLAS.analyse(window.__TOUR) : null);
    await pg.close();
    if (!A) { console.log(slug, 'GEEN analyse'); continue; }
    A.rooms.forEach(r => { r.lat = r.lat == null ? null : +(+r.lat).toFixed(6); r.lon = r.lon == null ? null : +(+r.lon).toFixed(6); });
    data[slug] = A;
  }
  await b.close();
  const sorted = {};
  Object.keys(data).sort().forEach(k => { sorted[k] = data[k]; });
  fs.writeFileSync(out, JSON.stringify(sorted));
  console.log('klas/spellen.json:', Object.keys(sorted).length, 'spellen');
})();
