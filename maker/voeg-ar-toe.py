#!/usr/bin/env python3
"""Zet een AR-moment in bestaande spellen, zonder iets anders te veranderen.
Gebruik: python3 maker/voeg-ar-toe.py [slug ...]   (zonder slug: alle spellen uit ar-spellen.json)
Leest maker/ar-spellen.json en img/ar/<img>.webp en zet vlak voor </body> van spellen/<slug>.html
een blok tussen <!--AR-MOMENT--> en <!--/AR-MOMENT-->: de gegevens + maker/ar.js.
Opnieuw draaien vervangt het blok. Testen: <spel>.html#ar (Gezin) of #ar-x (Expert) springt in testmodus naar de AR-opdracht. Na het opnieuw bouwen van een spel met de skill: dit script opnieuw draaien."""
import base64, json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
cfg = json.load(open(os.path.join(here, 'ar-spellen.json'), encoding='utf-8'))
ar = open(os.path.join(here, 'ar.js'), encoding='utf-8').read()
for slug in (sys.argv[1:] or list(cfg)):
    p = os.path.join(root, 'spellen', slug + '.html'); h = open(p, encoding='utf-8').read()
    h = re.sub(r'<!--AR-MOMENT-->.*?<!--/AR-MOMENT-->', '', h, flags=re.S)
    if cfg[slug].get('uit'):
        open(p, 'w', encoding='utf-8').write(h); print(slug, 'AR verwijderd'); continue
    c = dict(cfg[slug]); img = c.pop('img'); room = c.pop('room'); step = c.pop('step'); rt = c.pop('rolTijd', None)
    extra = ''
    if rt:  # rollen van deze stap maar even tonen (seconden per niveau), daarna niet meer openen
        extra = ('(()=>{const T=window.__TOUR,RT=%s,R=%s,ST=%s,used=new Set();let tm=0,cur=\'\',busy=false;const go=()=>{let S;try{S=JSON.parse(localStorage.getItem(\'cityescape-\'+T.id))}catch(e){}if(!S||S.phase!==\'room\')return;const r=T.rooms[S.i];if(!r||!r.name.includes(R)||!r.steps[S.step]||r.steps[S.step].title!==ST)return;const card=document.querySelector(\'#app .card.cur\');if(!card)return;const rl=card.querySelector(\'.roles\');if(!rl)return;if(!rl.dataset.rt){rl.dataset.rt=1;const q=document.createElement(\'p\');q.className=\'note\';q.textContent=\'Let op: elke helft is maar een paar seconden te lezen, en daarna niet meer.\';rl.after(q)}const bs=[...rl.querySelectorAll(\'[data-act=role]\')];bs.forEach((b,j)=>{if(used.has(S.i+\'/\'+j)&&!b.disabled){b.disabled=true;b.textContent+=\' (gelezen)\'}});const box=card.querySelector(\'.rolebox\'),on=rl.querySelector(\'.btn.gold\');if(!box||!on){cur=\'\';return}const key=S.i+\'/\'+bs.indexOf(on);if(cur===key)return;cur=key;clearTimeout(tm);const n=document.createElement(\'p\');n.className=\'note\';n.style.fontWeight=\'700\';box.appendChild(n);let t=RT[S.lvl]||RT.g;const tick=()=>{if(!box.isConnected){used.add(key);cur=\'\';return}n.textContent=\'Nog \'+t+\' seconden. Onthoud het goed!\'; if(t--<=0){used.add(key);cur=\'\';const v=box.querySelector(\'[data-j="-1"]\');if(v)v.click()}else tm=setTimeout(tick,1000)};tick()};new MutationObserver(()=>{if(busy)return;busy=true;try{go()}finally{busy=false}}).observe(document.getElementById(\'app\'),{childList:true,subtree:true});go()})();'
                 ) % (json.dumps(rt), json.dumps(room, ensure_ascii=False), json.dumps(step, ensure_ascii=False))
    b64 = base64.b64encode(open(os.path.join(root, 'img', 'ar', img + '.webp'), 'rb').read()).decode()
    c.update(img='data:image/webp;base64,' + b64, fig=True)
    zet = c.pop('zet', {})  # extra velden op de stap zelf; '@ar:bestand' = beeld uit img/ar
    for k, v in zet.items():
        if isinstance(v, str) and v.startswith('@ar:'):
            f = v[4:]; mime = 'jpeg' if f.endswith('.jpg') else f.rsplit('.', 1)[1]
            zet[k] = 'data:image/%s;base64,' % mime + base64.b64encode(open(os.path.join(root, 'img', 'ar', f), 'rb').read()).decode()
    data = json.dumps({'room': room, 'step': step, 'ar': c, 'zet': zet}, ensure_ascii=False).replace('</', '<\\/')
    patch = ("(()=>{const T=window.__TOUR,A=%s;if(!T)return;const r=T.rooms.find(r=>r.name.includes(A.room));"
             "const s=r&&r.steps.find(s=>s.title===A.step);if(s){s.ar=A.ar;if(Object.keys(A.zet).length){Object.assign(s,A.zet);if(!/^#ar(-x)?$/.test(location.hash))setTimeout(()=>dispatchEvent(new HashChangeEvent('hashchange')))}}else{console.warn('AR-moment: stap niet gevonden',A.room,A.step);return}"
             "const m=/^#ar(-x)?$/.exec(location.hash);if(m){const K='cityescape-'+T.id;let O={};try{O=JSON.parse(localStorage.getItem(K))||{}}catch(e){}"
             "localStorage.setItem(K,JSON.stringify({team:O.team||'Test',lvl:m[1]?'x':'g',phase:'room',i:T.rooms.indexOf(r),step:r.steps.indexOf(s),inv:[],found:{},h:{},w:{},ds:{},done:[],tags:[],choice:{},clues:[],struck:[],photos:{},wq:{},pick:{},wheel:0,rot:1,sel:'',cmb:'',t0:Date.now(),t1:0,test:true,flash:''}));"
             "history.replaceState(null,'',location.pathname+location.search);location.reload()}})();") % data
    blok = '<!--AR-MOMENT--><script>' + patch + extra + '</script><script>' + ar.replace('</script', '<\\/script') + '</script><!--/AR-MOMENT-->'
    i = h.rfind('</body>'); assert i > 0, slug
    h = h[:i] + blok + h[i:]
    open(p, 'w', encoding='utf-8').write(h); print(slug, 'ok', len(blok)//1024, 'kB')
