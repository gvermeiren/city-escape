/* Klassenmodus: groepjes spelen tegelijk hetzelfde spel.
   Link: spellen/<slug>.html?klas=2-5  = groep 2 van 5 (optioneel &vertrek=10:20).
   Alleen spellen met order:'vrij' (het verhaal hangt niet aan de volgorde) krijgen per groep een andere volgorde.
   Spellen met een vaste verhaallijn houden hun volgorde: de leerkracht laat de groepen dan na elkaar vertrekken.
   Bij een andere volgorde geldt:
   - Post 1 (de start) speelt iedereen samen; de finale (weer bij de start) ook.
   - De posten daartussen schuiven per groep een stuk op (groep 1 = de gewone volgorde).
   - Een post die een vondst van een andere post nodig heeft (cijferschijf, seintabel, tekensleutel,
     een vondst die in de opdracht genoemd wordt), komt altijd na die post.
   Dit bestand staat in elk spel (gezet door klas/bouw-klas.js)
   en wordt ook door klas.html gebruikt. De motor roept KLAS.zet(TOUR) op vóór hij de posten leest. */
(function () {
  var arr = function (x) { return x == null ? [] : [].concat(x); };
  var lv = function (o) { return o ? [o, o.g, o.x].filter(Boolean) : []; };

  /* Compacte beschrijving van een spel: per post naam, plek, wat ze oplevert en wat ze nodig heeft */
  function analyse(T) {
    var items = T.items || {}, R = T.rooms || [];
    var naam = {};
    Object.keys(items).forEach(function (id) {
      lv(items[id]).forEach(function (v) { if (v.n && v.n.length >= 4) (naam[id] = naam[id] || []).push(v.n.toLowerCase()); });
    });
    var metArt = function (f) { return Object.keys(items).filter(function (id) { return lv(items[id]).some(f); }); };
    var wiel = metArt(function (v) { return v.art === 'wheel'; });
    var sein = metArt(function (v) { return v.art === 'morse'; });
    var rooms = R.map(function (r, i) {
      var prod = [];
      lv(r).forEach(function (v) { prod = prod.concat(arr(v.find), arr(v.gives)); });
      var need = [];
      var add = function (l) { l.forEach(function (id) { if (need.indexOf(id) < 0) need.push(id); }); };
      (r.steps || []).forEach(function (st) {
        lv(st).forEach(function (v) {
          var type = v.type || st.type;
          if (v.cipher && !(v.hidecipher || st.hidecipher)) add(wiel);
          if (v.sym) {
            var set = v.symset || st.symset || 'tralie';
            add(metArt(function (it) { return it.art === 'symkey' && (it.symset || 'tralie') === set; }));
          }
          if (type === 'morse') add(sein);
          if (v.show) add(metArt(function (it) { return it.art === v.show; }));
        });
        var tekst = JSON.stringify(st, function (k, v) { return typeof v === 'string' && v.slice(0, 5) === 'data:' ? '' : v; }).toLowerCase();
        Object.keys(naam).forEach(function (id) {
          if (naam[id].some(function (n) { return tekst.indexOf(n) >= 0; })) add([id]);
        });
      });
      need = need.filter(function (id) { return prod.indexOf(id) < 0; });
      return { n: r.name, lat: r.lat, lon: r.lon, final: !!r.final, opt: !!r.optional, prod: prod, need: need };
    });
    var legs = (T.legs || []).map(function (l) { return l && l.m ? l.m : 0; });
    return { id: T.id, title: T.title, vrij: T.order === 'vrij', start: arr(T.start), recipes: T.recipes || [], rooms: rooms, legs: legs };
  }

  /* Wat je bezit na het samenvoegen volgens de recepten */
  function samen(have, recipes) {
    var meer = true;
    while (meer) {
      meer = false;
      recipes.forEach(function (rc) {
        var uit = rc[rc.length - 1], in_ = rc.slice(0, -1);
        if (have.indexOf(uit) < 0 && in_.every(function (id) { return have.indexOf(id) >= 0; })) { have.push(uit); meer = true; }
      });
    }
    return have;
  }

  /* Volgorde van de posten als de middenposten opschuiven vanaf plaats k. sprong = posten die later moesten dan gepland */
  function schuif(A, k) {
    var R = A.rooms, F = -1;
    R.forEach(function (r, i) { if (r.final && F < 0) F = i; });
    var mid = [];
    R.forEach(function (r, i) { if (i > 0 && !r.final && !(A.vrij && r.opt)) mid.push(i); });
    /* wat in het hele spel te vinden is: een vondst die nergens te krijgen is, telt niet als voorwaarde */
    var alles = samen([].concat.apply(A.start.slice(), R.map(function (r) { return r.prod; })), A.recipes);
    k = k % (mid.length || 1);
    var pend = mid.slice(k).concat(mid.slice(0, k));
    var have = samen(A.start.concat(R.length ? R[0].prod : []), A.recipes);
    var ok = function (i) { return R[i].need.every(function (id) { return alles.indexOf(id) < 0 || have.indexOf(id) >= 0; }); };
    var uit = R.length ? [0] : [], over = {};
    while (pend.length) {
      var j = 0;
      for (; j < pend.length; j++) if (ok(pend[j])) break;
      if (j === pend.length) j = 0; /* vastgelopen: dan maar in de gewone volgorde */
      for (var q = 0; q < j; q++) over[pend[q]] = 1;
      var i = pend.splice(j, 1)[0];
      uit.push(i);
      have = samen(have.concat(R[i].prod), A.recipes);
    }
    R.forEach(function (r, i) { if (i !== F && uit.indexOf(i) < 0 && !(A.vrij && r.opt)) uit.push(i); });
    if (F > 0) uit.push(F);
    return { k: k, order: uit, sprong: Object.keys(over).length, n: mid.length, mid: mid };
  }

  /* De volgordes voor G groepen: elke groep een andere eerste post, mooi gespreid over de lus,
     liefst zonder posten die later moeten omdat ze een vondst van elders nodig hebben */
  function plan(A, G) {
    var M = Math.max(1, schuif(A, 0).n), alle = [];
    for (var k = 0; k < M; k++) alle.push(schuif(A, k));
    var bezet = {}, kies = [];
    for (var j = 0; j < G; j++) {
      var doel = j * M / G, best = null, bs = Infinity;
      alle.forEach(function (s) {
        var d = Math.abs(s.mid.indexOf(s.order[1]) - doel); d = Math.min(d, M - d);
        var score = d + s.sprong + (bezet[s.order[1]] ? 1000 : 0);
        if (score < bs) { bs = score; best = s; }
      });
      bezet[best.order[1]] = 1;
      kies.push(best);
    }
    return kies.map(function (s) { return s.order; });
  }

  /* Hoeveel groepen kunnen elk bij een andere post beginnen */
  function maxGroepen(A) {
    var M = Math.max(1, schuif(A, 0).n), e = {};
    for (var k = 0; k < M; k++) e[schuif(A, k).order[1]] = 1;
    return Object.keys(e).length;
  }

  /* Volgorde van de posten (indexen) voor groep g van G */
  function route(A, g, G) { return plan(A, G)[g - 1]; }

  /* Ongeveer aantal meter voor een volgorde (echte wandelmeters waar de etappe ook in het spel bestaat) */
  function meters(A, order) {
    var R = A.rooms, d = 0;
    var vlucht = function (a, b) {
      var r = Math.PI / 180, x = (b.lat - a.lat) * r, y = (b.lon - a.lon) * r;
      var h = Math.pow(Math.sin(x / 2), 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.pow(Math.sin(y / 2), 2);
      return 2 * 6371e3 * Math.asin(Math.sqrt(h));
    };
    var vorige = null;
    order.forEach(function (i) {
      var r = R[i];
      if (r.lat == null) return;
      if (vorige != null) d += vorige + 1 === i && A.legs[i] ? A.legs[i] : vlucht(R[vorige], r) * 1.3;
      vorige = i;
    });
    return d;
  }

  function lees() {
    var m = /(?:^|[?&])klas=(\d+)-(\d+)/.exec(location.search || '');
    if (!m) return null;
    var g = +m[1], G = +m[2];
    var v = /(?:^|[?&])vertrek=(\d{1,2})[:.h]?(\d{2})/.exec(location.search || '');
    return g >= 1 && G >= 2 && g <= G && G <= 30 ? { g: g, G: G, vertrek: v ? (+v[1]) + ':' + v[2] : '' } : null;
  }

  var NOOT_ROUTE = 'Klassenmodus: jullie komen van een andere post dan in het verhaal. Volg vooral het kompas en de kaart. ';
  var NOOT_VERDER = 'Klassenmodus: jullie volgende post is niet altijd de plek waar het verhaal naar verwijst. Volg de route op het volgende scherm.';

  /* Zet de volgorde van deze groep in TOUR, vóór de motor de posten leest */
  function zet(T) {
    var k = lees();
    if (!k || !T || !T.rooms || T.rooms.length < 4) return;
    /* Een spel met een vaste verhaallijn houdt zijn volgorde: de groepen vertrekken dan na elkaar (gespreide start) */
    if (T.order !== 'vrij') {
      T.id = T.id + '-groep' + k.g + 'v' + k.G;
      T.klas = { g: k.g, G: k.G, gespreid: true, vertrek: k.vertrek };
      window.addEventListener('DOMContentLoaded', toon);
      if (document.readyState !== 'loading') setTimeout(toon);
      return;
    }
    var R = T.rooms, A = analyse(T), order = route(A, k.g, k.G);
    var nieuw = order.map(function (i) { return R[i]; });
    var waar = {};
    order.forEach(function (o, j) { waar[o] = j; });
    var vast = T.order !== 'vrij';
    /* meter: de stand volgt de plaats in de route, niet de post */
    var stand = R.map(function (r) { return r.meter; });
    nieuw.forEach(function (r, j) { if (stand[j] !== undefined) r.meter = stand[j]; else delete r.meter; });
    /* looproutes per etappe: alleen waar de etappe ook in het spel bestaat, anders een rechte lijn */
    if (T.legs && R.every(function (r) { return r.lat != null; })) {
      var L = T.legs;
      T.legs = order.map(function (o, j) {
        if (j === 0) return L[0] || null;
        var p = order[j - 1];
        if (p + 1 === o) return L[o] || null;
        if (o + 1 === p && L[p] && L[p].path) return { m: L[p].m, path: L[p].path.slice().reverse() };
        return null;
      });
    } else if (T.legs) T.legs = [];
    /* gesproken tekst hangt aan het postnummer */
    if (T.voice) {
      var V = {};
      Object.keys(T.voice).forEach(function (key) {
        var m = /^(post|keuze)-(\d+)(.*)$/.exec(key);
        if (m && waar[+m[2] - 1] !== undefined) V[m[1] + '-' + (waar[+m[2] - 1] + 1) + m[3]] = T.voice[key];
        else if (!m) V[key] = T.voice[key];
      });
      T.voice = V;
    }
    /* vondsten die naar een stap verwijzen */
    Object.keys(T.items || {}).forEach(function (id) {
      lv(T.items[id]).forEach(function (v) {
        if (v.cipherStep && waar[v.cipherStep[0]] !== undefined) v.cipherStep = [waar[v.cipherStep[0]], v.cipherStep[1]];
      });
    });
    /* routezinnen en de aanzet naar de volgende plek kloppen niet meer als de volgorde anders is */
    nieuw.forEach(function (r, j) {
      if (vast && j > 0 && order[j - 1] + 1 !== order[j]) {
        lv(r).forEach(function (v) { if (typeof v.route === 'string') v.route = NOOT_ROUTE + v.route; });
        if (!r.route) r.route = NOOT_ROUTE;
      }
      if (vast && j < nieuw.length - 1 && order[j] + 1 !== order[j + 1]) {
        lv(r).forEach(function (v) { if (v.reward) v.reward = arr(v.reward).concat(NOOT_VERDER); });
      }
    });
    T.rooms = nieuw;
    if (T.order === 'vrij') delete T.order;
    T.id = T.id + '-groep' + k.g + 'v' + k.G;
    T.klas = { g: k.g, G: k.G, eerste: nieuw[1] ? nieuw[1].name : '' };
    window.addEventListener('DOMContentLoaded', toon);
    if (document.readyState !== 'loading') setTimeout(toon);
  }

  /* Op het startscherm: wie je bent en een teamnaam die al ingevuld is */
  function toon() {
    var app = document.getElementById('app'), T = window.__TOUR;
    if (!app || !T || !T.klas || toon.on) return;
    toon.on = true;
    var css = document.createElement('style');
    css.textContent = '.klasband{margin:0 0 14px;padding:12px 14px;border-radius:12px;border:2px solid var(--brass,#d9a441);background:rgba(217,164,65,.12)}.klasband b{font-family:"Barlow Condensed",sans-serif;font-size:22px;display:block}';
    document.head.appendChild(css);
    var zetBand = function () {
      var team = document.getElementById('team');
      if (!team || document.querySelector('.klasband')) return;
      if (!team.value) team.value = 'Groep ' + T.klas.g;
      var d = document.createElement('div');
      d.className = 'klasband';
      d.innerHTML = '<b></b><span></span>';
      d.firstChild.textContent = 'Klassenmodus · groep ' + T.klas.g + ' van ' + T.klas.G;
      d.lastChild.textContent = T.klas.gespreid
        ? (T.klas.vertrek ? 'Jullie vertrekken om ' + T.klas.vertrek + '. ' : '') + 'De groepen vertrekken na elkaar en volgen hetzelfde verhaal. Haal je een andere groep in? Loop dan gewoon door naar de volgende post. De finale is voor iedereen op dezelfde plek.'
        : 'Iedereen begint samen bij de start. Daarna volgt elke groep een eigen volgorde van de posten, zodat jullie elkaar niet achternalopen. De finale is voor iedereen op dezelfde plek.';
      var sec = app.querySelector('.sec .wrap, .sec') || app;
      sec.insertBefore(d, sec.firstChild);
    };
    new MutationObserver(zetBand).observe(app, { childList: true });
    zetBand();
  }

  window.KLAS = { analyse: analyse, plan: plan, route: route, maxGroepen: maxGroepen, meters: meters, zet: zet, lees: lees };
})();
