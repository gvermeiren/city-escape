#!/usr/bin/env node
/* Zet het certificaat (print/certificaat.js) in de spellen, tussen <!--CERT--> en <!--/CERT--> vlak voor </head>.
   Gebruik: node print/bouw-print.js [slug ...]   (zonder slug: alle spellen in spellen/, ook eigen.html)
   klas/bouw-klas.js roept dit zelf op, dus na een nieuw of herbouwd spel volstaat: node klas/bouw-klas.js <slug> */
const fs = require('fs'), path = require('path');
const root = path.dirname(__dirname), dir = path.join(root, 'spellen');
function zet(slugs) {
  const js = fs.readFileSync(path.join(__dirname, 'certificaat.js'), 'utf8').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  if (!slugs || !slugs.length) slugs = fs.readdirSync(dir).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
  for (const slug of slugs) {
    const p = path.join(dir, slug + '.html');
    if (!fs.existsSync(p)) { console.log(slug, 'bestaat niet'); continue; }
    let h = fs.readFileSync(p, 'utf8');
    h = h.replace(/<!--CERT-->[\s\S]*?<!--\/CERT-->\n?/, '');
    const i = h.indexOf('</head>');
    if (i < 0) { console.log(slug, 'OVERGESLAGEN: geen </head>'); continue; }
    h = h.slice(0, i) + '<!--CERT--><script>\n' + js + '</script><!--/CERT-->\n' + h.slice(i);
    fs.writeFileSync(p, h);
    console.log(slug, 'certificaat erin');
  }
}
module.exports = zet;
if (require.main === module) zet(process.argv.slice(2));
