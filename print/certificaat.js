/* City Escape: certificaat voor wie een spel uitspeelt.
   - CERT.svg(o) tekent een certificaat (A4 liggend) als SVG, in de stijl van het thema van het spel.
     o = {id, titel, plaats, naam, niveau, punten, max, minuten, hints, einde, datum, beeld, leeg}
     leeg:true geeft lege lijnen om met de hand in te vullen (printpakket, klassenpagina).
   - CERT.thema(id) geeft het thema voor een spel-id (TOUR.id of id uit SPELLEN).
   - In een spel (window.__TOUR bestaat) komt op het eindscherm een knop "Mijn certificaat":
     naam invullen, afdrukken of bewaren als PDF, of bewaren als afbeelding.
   Staat in elk spel tussen <!--CERT--> en <!--/CERT--> (print/bouw-print.js zet het erin). */
(function () {
  'use strict';
  var THEMAS = {
    oorlog1: {paper: '#efe4cc', ink: '#2b2118', acc: '#8c1d18', acc2: '#a07a2c', kop: 'Eervolle vermelding',
      zin: 'Voor moed, speurzin en een goed geheugen voor wie er toen was.'},
    oorlog2: {paper: '#e9e3d1', ink: '#262a1e', acc: '#4d5a2c', acc2: '#9a3b2b', kop: 'Getuigschrift',
      zin: 'Voor wie de weg vond die anderen geheim moesten houden.'},
    antwerpen: {paper: '#f6efe2', ink: '#14233a', acc: '#1d3a6b', acc2: '#c39a3c', kop: 'Oorkonde',
      zin: 'Voor scherpe ogen en een slimme kop in de straten van Antwerpen.'},
    kleinbrabant: {paper: '#eef0e6', ink: '#1d2e2a', acc: '#2f6b5e', acc2: '#b58a2e', kop: 'Oorkonde van de polder',
      zin: 'Voor wie dijk, veer, wiel en Schelde trotseerde.'},
    lier: {paper: '#efe8dc', ink: '#1f1626', acc: '#5b2a6e', acc2: '#8f1f2a', kop: 'Bewijs van moed',
      zin: 'Voor wie durfde te luisteren naar wat nooit in de registers mocht.'},
    mechelen: {paper: '#eceff6', ink: '#121b33', acc: '#233a7a', acc2: '#c9962e', kop: 'Oorkonde',
      zin: 'Voor speurwerk bij maanlicht in Mechelen.'},
    leuven: {paper: '#f5efe6', ink: '#2a1418', acc: '#7a1f2b', acc2: '#b88a2e', kop: 'Diploma',
      zin: 'Met grote onderscheiding geslaagd voor speurzin en volharding.'},
    kids: {paper: '#fff7e3', ink: '#24303a', acc: '#d9542a', acc2: '#2a8cbf', kop: 'Diploma van Verhaaljager',
      zin: 'Alle verhalen zijn terug in het boek. Dankzij jou!'},
    natuur: {paper: '#eef2e6', ink: '#1c2b1c', acc: '#3d6b35', acc2: '#8a5a2b', kop: 'Oorkonde van het bos',
      zin: 'Voor wie luisterde naar de bomen en de dieren.'},
    poezie: {paper: '#f1f2f5', ink: '#1b2533', acc: '#3a5d84', acc2: '#a3803c', kop: 'Oorkonde',
      zin: 'Voor wie tegen de stroom in las, langs de Schelde van Verhaeren.'},
    standaard: {paper: '#f4f0e8', ink: '#10242a', acc: '#b81f33', acc2: '#c9962e', kop: 'Certificaat',
      zin: 'Voor speurzin, samenwerking en doorzetten.'}
  };
  var PREFIX = [['aalst-', 'oorlog1'], ['dendermonde-', 'oorlog1'], ['liezele-', 'oorlog1'], ['bornem-', 'oorlog1'], ['kortrijk-', 'oorlog1'],
    ['gierle-', 'oorlog2'], ['eilandje-', 'antwerpen'], ['vangogh-', 'antwerpen'], ['zurenborg-', 'antwerpen'], ['antwerpen-', 'antwerpen'], ['verhaeren-', 'poezie'],
    ['ruisbroek-', 'kleinbrabant'], ['wintam-', 'kleinbrabant'], ['wielen-', 'kleinbrabant'], ['weert-', 'kleinbrabant'], ['kleinbrabant-', 'kleinbrabant'],
    ['lier-', 'lier'], ['mechelen-', 'mechelen'], ['leuven-verhalenboek', 'kids'], ['leuven-', 'leuven'], ['meerdaal-', 'natuur']];
  function thema(id) {
    id = String(id || '');
    for (var i = 0; i < PREFIX.length; i++) if (id.indexOf(PREFIX[i][0]) === 0) return THEMAS[PREFIX[i][1]];
    return THEMAS.standaard;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function datumNu() { try { return new Date().toLocaleDateString('nl-BE', {day: 'numeric', month: 'long', year: 'numeric'}); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  // Lettergrootte zodat een tekst op een breedte past (ruwe schatting, werkt ook zonder lettertype).
  function past(tekst, breed, max, factor) { var n = String(tekst || '').length || 1; return Math.max(18, Math.min(max, Math.floor(breed / (n * factor)))); }

  // "95:12" (minuten:seconden uit het spel) of 95 -> "1 u 35 min"
  function tijd(v) {
    if (v == null || v === '') return '';
    var m = String(v).split(':'), min = Math.round(+m[0] + (m[1] ? +m[1] / 60 : 0));
    if (isNaN(min)) return String(v);
    return min >= 60 ? Math.floor(min / 60) + ' u ' + String(min % 60).padStart(2, '0') : min + ' min';
  }

  var SERIF = "Georgia,'Times New Roman',serif", SANS = "'Barlow Condensed','Arial Narrow',Arial,sans-serif";

  function svg(o) {
    o = o || {};
    var T = thema(o.id), W = 1123, H = 794, leeg = !!o.leeg, uid = 'c' + Math.random().toString(36).slice(2, 8);
    var s = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Certificaat ' + esc(o.titel) + '">';
    s += '<defs><clipPath id="' + uid + 'k"><rect x="60" y="60" width="' + (W - 120) + '" height="250" rx="6"/></clipPath>'
      + '<linearGradient id="' + uid + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.paper + '" stop-opacity="0"/><stop offset=".55" stop-color="' + T.paper + '" stop-opacity=".35"/><stop offset="1" stop-color="' + T.paper + '" stop-opacity="1"/></linearGradient></defs>';
    // papier en kaders
    s += '<rect width="' + W + '" height="' + H + '" fill="' + T.paper + '"/>';
    s += '<rect x="26" y="26" width="' + (W - 52) + '" height="' + (H - 52) + '" fill="none" stroke="' + T.acc + '" stroke-width="6"/>';
    s += '<rect x="40" y="40" width="' + (W - 80) + '" height="' + (H - 80) + '" fill="none" stroke="' + T.acc2 + '" stroke-width="2"/>';
    [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]].forEach(function (p) {
      s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(45)"><rect x="-11" y="-11" width="22" height="22" fill="' + T.paper + '" stroke="' + T.acc + '" stroke-width="3"/><rect x="-4" y="-4" width="8" height="8" fill="' + T.acc2 + '"/></g>';
    });
    // beeld van het spel bovenaan, zacht overvloeiend in het papier
    if (o.beeld) {
      if (/^\s*<svg/i.test(o.beeld)) {
        s += '<g clip-path="url(#' + uid + 'k)"><svg x="60" y="60" width="' + (W - 120) + '" height="250" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">' + o.beeld.replace(/^\s*<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '') + '</svg></g>';
      } else {
        s += '<image clip-path="url(#' + uid + 'k)" x="60" y="60" width="' + (W - 120) + '" height="250" preserveAspectRatio="xMidYMid slice" href="' + esc(o.beeld) + '" xlink:href="' + esc(o.beeld) + '"/>';
      }
      s += '<rect x="60" y="60" width="' + (W - 120) + '" height="250" fill="url(#' + uid + 'f)"/>';
    } else {
      s += '<rect x="60" y="60" width="' + (W - 120) + '" height="250" fill="' + T.acc + '" opacity=".08"/>';
    }
    var cx = W / 2;
    // kop
    s += '<text x="' + cx + '" y="300" text-anchor="middle" font-family="' + SANS + '" font-weight="800" font-size="24" letter-spacing="7" fill="' + T.acc + '">' + esc(T.kop.toUpperCase()) + '</text>';
    s += '<text x="' + cx + '" y="336" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="21" fill="' + T.ink + '">Dit certificaat is voor</text>';
    // naam
    if (leeg && !o.naam) {
      s += '<line x1="' + (cx - 330) + '" y1="398" x2="' + (cx + 330) + '" y2="398" stroke="' + T.ink + '" stroke-width="1.5" stroke-dasharray="2 5"/>';
    } else {
      var fn = past(o.naam, 860, 64, 0.52);
      s += '<text x="' + cx + '" y="392" text-anchor="middle" font-family="' + SERIF + '" font-weight="700" font-size="' + fn + '" fill="' + T.ink + '">' + esc(o.naam || 'Ons team') + '</text>';
    }
    s += '<line x1="' + (cx - 120) + '" y1="420" x2="' + (cx + 120) + '" y2="420" stroke="' + T.acc2 + '" stroke-width="2"/>';
    // spel
    s += '<text x="' + cx + '" y="456" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="20" fill="' + T.ink + '">voor het uitspelen van de City Escape</text>';
    var ft = past(o.titel, 900, 42, 0.5);
    s += '<text x="' + cx + '" y="' + (456 + 12 + ft) + '" text-anchor="middle" font-family="' + SANS + '" font-weight="800" font-size="' + ft + '" fill="' + T.acc + '">' + esc(o.titel || 'City Escape') + '</text>';
    var y = 468 + ft + 30;
    if (o.plaats) { s += '<text x="' + cx + '" y="' + y + '" text-anchor="middle" font-family="' + SANS + '" font-weight="600" font-size="20" letter-spacing="1" fill="' + T.ink + '" opacity=".8">' + esc(o.plaats) + '</text>'; }
    y += 30;
    s += '<text x="' + cx + '" y="' + y + '" text-anchor="middle" font-family="' + SERIF + '" font-style="italic" font-size="17" fill="' + T.ink + '" opacity=".85">' + esc(o.einde ? '“' + o.einde + '” · ' + T.zin : T.zin) + '</text>';
    // cijfers
    var vak = [['Niveau', o.niveau], ['Punten', o.punten != null && o.punten !== '' ? o.punten + (o.max ? ' / ' + o.max : '') : ''], ['Tijd', tijd(o.minuten)], ['Hints', o.hints]];
    var bw = 170, gap = 18, x0 = cx - (vak.length * bw + (vak.length - 1) * gap) / 2, by = 618;
    vak.forEach(function (v, i) {
      var x = x0 + i * (bw + gap);
      s += '<rect x="' + x + '" y="' + by + '" width="' + bw + '" height="64" rx="8" fill="none" stroke="' + T.acc2 + '" stroke-width="2"/>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (by + 20) + '" text-anchor="middle" font-family="' + SANS + '" font-weight="700" font-size="14" letter-spacing="2" fill="' + T.acc + '">' + v[0].toUpperCase() + '</text>';
      if (!leeg && v[1] != null && v[1] !== '') s += '<text x="' + (x + bw / 2) + '" y="' + (by + 51) + '" text-anchor="middle" font-family="' + SANS + '" font-weight="800" font-size="26" fill="' + T.ink + '">' + esc(v[1]) + '</text>';
    });
    // datum, handtekening, zegel
    var fy = H - 70;
    s += '<line x1="90" y1="' + fy + '" x2="330" y2="' + fy + '" stroke="' + T.ink + '" stroke-width="1"/>';
    if (!leeg || o.datum) s += '<text x="210" y="' + (fy - 8) + '" text-anchor="middle" font-family="' + SERIF + '" font-size="19" fill="' + T.ink + '">' + esc(o.datum || datumNu()) + '</text>';
    s += '<text x="210" y="' + (fy + 20) + '" text-anchor="middle" font-family="' + SANS + '" font-size="14" letter-spacing="2" fill="' + T.ink + '" opacity=".75">DATUM</text>';
    s += '<line x1="' + (W - 330) + '" y1="' + fy + '" x2="' + (W - 90) + '" y2="' + fy + '" stroke="' + T.ink + '" stroke-width="1"/>';
    s += '<text x="' + (W - 210) + '" y="' + (fy + 20) + '" text-anchor="middle" font-family="' + SANS + '" font-size="14" letter-spacing="2" fill="' + T.ink + '" opacity=".75">BEGELEIDER</text>';
    // zegel tussen datum en handtekening: kompasroos
    var zx = cx, zy = H - 84;
    s += '<g transform="translate(' + zx + ' ' + zy + ')"><circle r="40" fill="' + T.acc + '"/><circle r="34" fill="none" stroke="' + T.paper + '" stroke-width="1.5" stroke-dasharray="3 3"/>'
      + '<path d="M0 -27 L6 -6 L27 0 L6 6 L0 27 L-6 6 L-27 0 L-6 -6 Z" fill="' + T.acc2 + '" stroke="' + T.paper + '" stroke-width="1"/><circle r="4" fill="' + T.paper + '"/></g>';
    s += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" font-family="' + SANS + '" font-size="12" letter-spacing="1" fill="' + T.ink + '" opacity=".6">CITY ESCAPE · GVERMEIREN.GITHUB.IO/CITY-ESCAPE</text>';
    return s + '</svg>';
  }

  // SVG naar PNG (voor "Bewaar als afbeelding")
  function png(svgTekst, cb) {
    try {
      var url = URL.createObjectURL(new Blob([svgTekst], {type: 'image/svg+xml'})), im = new Image();
      im.onload = function () {
        try {
          var c = document.createElement('canvas'); c.width = 2246; c.height = 1588;
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
          c.toBlob(function (b) { cb(b); }, 'image/png');
        } catch (e) { cb(null); }
      };
      im.onerror = function () { cb(null); };
      im.src = url;
    } catch (e) { cb(null); }
  }

  // Afdrukken van één of meer certificaten: alles verbergen behalve het element met de certificaten, A4 liggend.
  function drukAf(el) {
    var st = document.getElementById('cert-pagina');
    if (!st) { st = document.createElement('style'); st.id = 'cert-pagina'; document.head.appendChild(st); }
    st.textContent = '@page{size:A4 landscape;margin:0}';
    document.documentElement.classList.add('cert-druk'); el.classList.add('cert-doel');
    var klaar = function () { document.documentElement.classList.remove('cert-druk'); el.classList.remove('cert-doel'); st.textContent = ''; removeEventListener('afterprint', klaar); };
    addEventListener('afterprint', klaar);
    setTimeout(function () { window.print(); setTimeout(klaar, 1500); }, 60);
  }

  window.CERT = {svg: svg, thema: thema, png: png, drukAf: drukAf, datum: datumNu};

  var CSS = '.cert-ov{position:fixed;inset:0;z-index:9999;background:#071518;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 12px 40px;color:#f3ede4;font:16px/1.45 Barlow,system-ui,sans-serif}'
    + '.cert-ov .cert-in{max-width:980px;margin:0 auto;display:grid;gap:12px}'
    + '.cert-ov h2{margin:0;font:800 30px/1.05 "Barlow Condensed",Barlow,sans-serif}'
    + '.cert-ov label{display:grid;gap:6px;font-weight:700}'
    + '.cert-ov input{min-height:48px;padding:8px 12px;border-radius:12px;border:2px solid #2b5560;background:#0a1e23;color:#f3ede4;font:inherit;font-size:18px;width:100%;box-sizing:border-box}'
    + '.cert-ov .cert-blad svg{display:block;width:100%;height:auto;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.5)}'
    + '.cert-ov .cert-rij{display:flex;flex-wrap:wrap;gap:10px}'
    + '.cert-ov button{min-height:48px;padding:10px 18px;border-radius:12px;border:2px solid #2b5560;background:transparent;color:#f3ede4;font:inherit;font-weight:700;cursor:pointer}'
    + '.cert-ov button.cert-hoofd{background:#e0283f;border-color:#e0283f;color:#fff}'
    + '.cert-ov .cert-tip{margin:0;color:#b6c8c8;font-size:15px}'
    + '.cert-knop{margin-top:12px}'
    + '@media print{html.cert-druk body>*:not(.cert-doel){display:none!important}html.cert-druk,html.cert-druk body{background:#fff!important;margin:0!important;padding:0!important}'
    + 'html.cert-druk .cert-doel{position:static!important;inset:auto!important;background:#fff!important;padding:0!important;overflow:visible!important;display:block!important}'
    + 'html.cert-druk .cert-doel .cert-ui{display:none!important}html.cert-druk .cert-doel .cert-in{max-width:none;display:block}'
    + 'html.cert-druk .cert-blad{width:297mm;height:209mm;overflow:hidden;break-after:page;page-break-after:always}html.cert-druk .cert-blad:last-child{break-after:auto;page-break-after:auto}'
    + 'html.cert-druk .cert-blad svg{width:297mm!important;height:209mm!important;box-shadow:none!important;border-radius:0!important}'
    + '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
  function css() { if (document.getElementById('cert-css')) return; var st = document.createElement('style'); st.id = 'cert-css'; st.textContent = CSS; document.head.appendChild(st); }
  window.CERT.css = css;

  // ---------- in een spel: knop op het eindscherm ----------
  function gegevens() {
    var app = document.getElementById('app'), T = window.__TOUR || {}, d = {id: T.id, titel: T.title, plaats: T.town};
    var st = app.querySelectorAll('.stats > div');
    var waarde = function (i) { var b = st[i] && st[i].querySelector('b'); return b ? b.textContent.trim() : ''; };
    d.punten = waarde(0); var m = st[0] && /van\s+(\d+)/.exec(st[0].textContent); d.max = m ? m[1] : '';
    d.minuten = waarde(1); d.hints = waarde(2);
    var h1 = app.querySelector('.scene h1'); d.einde = h1 ? h1.textContent.trim() : '';
    if (d.einde === d.titel) d.einde = '';
    var noot = Array.prototype.filter.call(app.querySelectorAll('.card.reward .note'), function (n) { return /niveau/.test(n.textContent); })[0];
    var t = noot && /Team\s+(.*?)\s+·\s+niveau\s+(\S+?)\./.exec(noot.textContent);
    d.naam = t ? t[1] : ''; d.niveau = t ? t[2] : '';
    if (d.naam === 'Team zonder naam') d.naam = '';
    // het eindbeeld, liefst de dagversie (mooier op papier)
    var im = app.querySelector('.scene img'), sv = app.querySelector('.scene svg');
    if (im) {
      d.beeld = im.getAttribute('src');
      var si = T.sceneImg || {};
      Object.keys(si).forEach(function (k) { var v = si[k]; if (v && typeof v === 'object' && v.avond === d.beeld && v.dag) d.beeld = v.dag; });
    } else if (sv) d.beeld = sv.outerHTML;
    d.datum = datumNu();
    return d;
  }

  // De City Escape-app (1.8+) geeft afdrukken, bewaren in Foto's en delen via window.CEApp.
  function ceApp() { return window.CEApp && typeof window.CEApp.printPage === 'function' ? window.CEApp : null; }
  function bestandsnaam(d) { return 'certificaat-' + (d.titel || 'city-escape').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function base64(blob, cb) { var f = new FileReader(); f.onload = function () { cb(String(f.result).split(',')[1] || ''); }; f.onerror = function () { cb(''); }; f.readAsDataURL(blob); }

  function open() {
    css();
    var d = gegevens(), ov = document.createElement('div'), CE = ceApp(), oudeApp = !CE && (/;\s*wv\)/.test(navigator.userAgent) || !!window.CEApp);
    var kanDelen = !!CE || (!!navigator.canShare && !!window.File && (function () { try { return navigator.canShare({files: [new File([''], 'x.png', {type: 'image/png'})]}); } catch (e) { return false; } })());
    var knoppen = (oudeApp ? '' : '<button type="button" class="cert-hoofd" data-c="print">' + (CE ? 'Afdrukken of PDF' : 'Afdrukken of bewaren als PDF') + '</button>')
      + (oudeApp ? '' : '<button type="button" data-c="png">' + (CE ? 'Bewaar in Foto\'s' : 'Bewaar als afbeelding') + '</button>')
      + (kanDelen ? '<button type="button" data-c="deel">Delen</button>' : '')
      + '<button type="button" data-c="dicht">Sluiten</button>';
    var tip = CE ? 'Afdrukken opent het printmenu van je gsm. Kies daar een printer, of <b>Opslaan als PDF</b>.'
      : oudeApp ? 'Afdrukken en bewaren kan vanaf versie 1.8 van de app (download ze op de website). Tot dan: maak een schermafbeelding, of open het spel in de browser.'
      : 'Kies bij het afdrukken voor <b>Opslaan als PDF</b> als je het wil bewaren of doorsturen. Zet het papier liggend.';
    ov.className = 'cert-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Certificaat');
    ov.innerHTML = '<div class="cert-in"><div class="cert-ui"><h2>Jullie certificaat</h2></div>'
      + '<label class="cert-ui">Naam op het certificaat<input type="text" maxlength="60" autocomplete="off" placeholder="Jouw naam of de naam van jullie team"></label>'
      + '<div class="cert-blad"></div>'
      + '<div class="cert-rij cert-ui">' + knoppen + '</div>'
      + '<p class="cert-tip cert-ui" role="status" aria-live="polite">' + tip + '</p></div>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('input'), blad = ov.querySelector('.cert-blad'), tipEl = ov.querySelector('.cert-tip');
    var opgeslagen = ''; try { opgeslagen = localStorage.getItem('cityescape-cert-naam-' + d.id) || ''; } catch (e) {}
    inp.value = opgeslagen || d.naam;
    var teken = function () { d.naam = inp.value.trim(); blad.innerHTML = svg(d); try { localStorage.setItem('cityescape-cert-naam-' + d.id, d.naam); } catch (e) {} };
    teken(); inp.addEventListener('input', teken);
    var vorige = document.activeElement;
    var sluit = function () {
      ov.remove(); document.removeEventListener('keydown', esc);
      document.documentElement.classList.remove('cert-druk'); var st = document.getElementById('cert-pagina'); if (st) st.textContent = '';
      if (vorige && vorige.focus) vorige.focus();
    };
    var esc = function (e) { if (e.key === 'Escape') sluit(); };
    document.addEventListener('keydown', esc);
    // maakt de PNG en geeft blob (en base64 als de app ze nodig heeft)
    var maak = function (b, label, cb) {
      b.disabled = true; b.textContent = 'Even geduld…';
      png(svg(d), function (blob) {
        b.disabled = false; b.textContent = label;
        if (!blob) { tipEl.textContent = 'Dat lukt niet op dit toestel. Maak een schermafbeelding van het certificaat.'; return; }
        cb(blob);
      });
    };
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      var c = b.dataset.c, label = b.textContent;
      if (c === 'dicht') sluit();
      if (c === 'print') {
        if (CE) {
          // print-CSS klaarzetten en laten staan tot het venster dicht gaat: het printmenu leest de pagina later in
          var st = document.getElementById('cert-pagina');
          if (!st) { st = document.createElement('style'); st.id = 'cert-pagina'; document.head.appendChild(st); }
          st.textContent = '@page{size:A4 landscape;margin:0}';
          document.documentElement.classList.add('cert-druk'); ov.classList.add('cert-doel');
          CE.printPage('Certificaat ' + (d.titel || ''), true);
        } else drukAf(ov);
      }
      if (c === 'png') maak(b, label, function (blob) {
        if (CE) base64(blob, function (b64) {
          var r = CE.savePng(b64, bestandsnaam(d));
          tipEl.textContent = r === 'ok' ? 'Bewaard in Foto\'s, in het album City Escape.' : r === 'delen' ? 'Kies in het deelmenu waar je het certificaat wil bewaren.' : 'Bewaren lukt niet. Maak een schermafbeelding van het certificaat.';
        });
        else {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = bestandsnaam(d) + '.png'; document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        }
      });
      if (c === 'deel') maak(b, label, function (blob) {
        if (CE) base64(blob, function (b64) { if (!CE.sharePng(b64, bestandsnaam(d))) tipEl.textContent = 'Delen lukt niet. Maak een schermafbeelding van het certificaat.'; });
        else navigator.share({files: [new File([blob], bestandsnaam(d) + '.png', {type: 'image/png'})], title: 'Certificaat ' + (d.titel || '')}).catch(function () {});
      });
    });
    inp.focus();
  }

  function knop() {
    var app = document.getElementById('app');
    if (!app || !app.querySelector('.stats') || app.querySelector('.cert-knop')) return;
    var kaart = app.querySelector('.stats').closest('.card') || app.querySelector('.stats').parentNode;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn cert-knop';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/></svg> Mijn certificaat';
    b.addEventListener('click', open);
    kaart.appendChild(b);
  }

  function start() {
    if (!window.__TOUR) return;
    css();
    var app = document.getElementById('app'); if (!app) return;
    new MutationObserver(knop).observe(app, {childList: true});
    knop();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
