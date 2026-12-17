// Leest een ingestuurd spel uit het issue en zet het in galerij.json (of haalt het eruit).
// Wordt gestart door .github/workflows/galerij.yml.
const fs = require('fs');
const path = require('path');
const LZ = require(path.join(__dirname, '..', 'maker', 'lz-string.min.js'));

const BESTAND = path.join(__dirname, '..', 'galerij.json');
const actie = process.env.ACTIE;
const nr = Number(process.env.NR);
const body = String(process.env.BODY || '').replace(/\r/g, '');
const tmp = process.env.RUNNER_TEMP || '/tmp';

const uit = (k, v) => { if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`); };
const antwoord = (tekst, ok) => {
  fs.writeFileSync(path.join(tmp, 'antwoord.md'), tekst + '\n');
  uit('antwoord', 'ja'); uit('ok', ok ? 'true' : 'false');
  console.log(tekst);
};

// "### Label\n\nwaarde" uit een issue-formulier
const veld = label => {
  const m = body.match(new RegExp('^###\\s*' + label + '\\s*\\n([\\s\\S]*?)(?=^###\\s|$(?![\\s\\S]))', 'm'));
  const v = m ? m[1].trim() : '';
  return v === '_No response_' ? '' : v;
};
const kort = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

let lijst = [];
try { lijst = JSON.parse(fs.readFileSync(BESTAND, 'utf8')); } catch (e) { lijst = []; }
if (!Array.isArray(lijst)) lijst = [];
const schrijf = () => fs.writeFileSync(BESTAND, '[\n' + lijst.map(x => '  ' + JSON.stringify(x)).join(',\n') + (lijst.length ? '\n' : '') + ']\n');

if (actie === 'uit-galerij') {
  const voor = lijst.length;
  lijst = lijst.filter(x => x.nr !== nr);
  schrijf();
  antwoord(voor === lijst.length ? 'Dit spel stond niet in de galerij.' : 'Dit spel is uit de galerij gehaald.', true);
  process.exit(0);
}

// zoek de spel-link: eerst in het vak "Link van je spel", anders ergens in het issue
const bron = veld('Link van je spel') || body;
const m = bron.match(/[#&]spel=([A-Za-z0-9+\-_$]+)/);
if (!m) { antwoord('Ik vind geen link naar een spel in dit issue (een link met `#spel=`). Pas het issue aan en zet het label opnieuw.', false); process.exit(0); }
const spel = m[1];
let data = null;
try { data = JSON.parse(LZ.decompressFromEncodedURIComponent(spel)); } catch (e) { data = null; }
if (!data || !Array.isArray(data.p) || data.p.length < 2 || !data.p.every(p => typeof p.la === 'number' && typeof p.lo === 'number')) {
  antwoord('De link lijkt onvolledig of beschadigd: het spel kan niet gelezen worden. Vraag de maker om de link opnieuw te kopiëren.', false);
  process.exit(0);
}

const item = {
  nr,
  datum: new Date().toISOString().slice(0, 10),
  maker: kort(veld('Je naam in de galerij'), 40),
  plaats: kort(veld('Plaats'), 60),
  over: kort(veld('Over je spel'), 240),
  spel,
};
const oud = lijst.find(x => x.nr === nr);
if (oud) item.datum = oud.datum;
lijst = lijst.filter(x => x.nr !== nr);
lijst.unshift(item);
schrijf();
antwoord(`${oud ? 'Bijgewerkt' : 'Goedgekeurd'}: **${kort(data.t, 60).replace(/[<>*_`\[\]]/g, '') || 'Mijn city escape'}** staat nu in de [galerij](https://gvermeiren.github.io/city-escape/galerij.html). Het kan een paar minuten duren voor het verschijnt. Bedankt!`, true);
