#!/usr/bin/env python3
"""Zet een AR-moment in bestaande spellen, zonder iets anders te veranderen.
Gebruik: python3 maker/voeg-ar-toe.py [slug ...]   (zonder slug: alle spellen uit ar-spellen.json)
Leest maker/ar-spellen.json en img/ar/<img>.webp en zet vlak voor </body> van spellen/<slug>.html
een blok tussen <!--AR-MOMENT--> en <!--/AR-MOMENT-->: de gegevens + maker/ar.js.
Opnieuw draaien vervangt het blok. Na het opnieuw bouwen van een spel met de skill: dit script opnieuw draaien."""
import base64, json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
cfg = json.load(open(os.path.join(here, 'ar-spellen.json'), encoding='utf-8'))
ar = open(os.path.join(here, 'ar.js'), encoding='utf-8').read()
for slug in (sys.argv[1:] or list(cfg)):
    c = dict(cfg[slug]); img = c.pop('img'); room = c.pop('room'); step = c.pop('step')
    b64 = base64.b64encode(open(os.path.join(root, 'img', 'ar', img + '.webp'), 'rb').read()).decode()
    c.update(img='data:image/webp;base64,' + b64, fig=True)
    data = json.dumps({'room': room, 'step': step, 'ar': c}, ensure_ascii=False).replace('</', '<\\/')
    patch = ("(()=>{const T=window.__TOUR,A=%s;if(!T)return;const r=T.rooms.find(r=>r.name.includes(A.room));"
             "const s=r&&r.steps.find(s=>s.title===A.step);if(s)s.ar=A.ar;else console.warn('AR-moment: stap niet gevonden',A.room,A.step)})();") % data
    blok = '<!--AR-MOMENT--><script>' + patch + '</script><script>' + ar.replace('</script', '<\\/script') + '</script><!--/AR-MOMENT-->'
    p = os.path.join(root, 'spellen', slug + '.html'); h = open(p, encoding='utf-8').read()
    h = re.sub(r'<!--AR-MOMENT-->.*?<!--/AR-MOMENT-->', '', h, flags=re.S)
    i = h.rfind('</body>'); assert i > 0, slug
    h = h[:i] + blok + h[i:]
    open(p, 'w', encoding='utf-8').write(h); print(slug, 'ok', len(blok)//1024, 'kB')
