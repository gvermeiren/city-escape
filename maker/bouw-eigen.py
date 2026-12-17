#!/usr/bin/env python3
"""Bouw spellen/eigen.html: de spelmotor van de city-escape-maker-skill met maker/eigen-tour.js.

Gebruik: python3 maker/bouw-eigen.py <pad/naar/city-escape-maker>
(de map van de skill, met scripts/build.py en assets/engine.html)

eigen.html speelt het spel uit de link (#spel=…) of uit het blok
<script type="application/json" id="eigen-data"> dat maker.html bij een download op de plek
van <!--EIGEN-DATA--> zet.
"""
import os, subprocess, sys, tempfile

if len(sys.argv) != 2:
    sys.exit(__doc__)
skill = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.dirname(here)
tour = open(os.path.join(here, 'eigen-tour.js'), encoding='utf-8').read()
lz = open(os.path.join(here, 'lz-string.min.js'), encoding='utf-8').read().strip()
tour = tour.replace('/*@@LZ@@*/', '/* lz-string 1.5.0, (c) 2013 pieroxy, MIT-licentie */\n' + lz)
with tempfile.TemporaryDirectory() as tmp:
    src = os.path.join(tmp, 'tour.js')
    out = os.path.join(tmp, 'eigen.html')
    open(src, 'w', encoding='utf-8').write(tour)
    subprocess.run([sys.executable, os.path.join(skill, 'scripts', 'build.py'), src, out], check=True)
    page = open(out, encoding='utf-8').read()
extra = ('<style>.een-niveau .lvl{display:none}</style>\n'
         '<!--EIGEN-DATA-->\n')
page = page.replace('</head>', extra + '</head>', 1)
ar = open(os.path.join(here, 'ar.js'), encoding='utf-8').read()
page = page[:page.rindex('</body>')] + '<script>\n' + ar + '</script>\n' + page[page.rindex('</body>'):]
page = page.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
dst = os.path.join(repo, 'spellen', 'eigen.html')
open(dst, 'w', encoding='utf-8').write(page)
print(f'Gebouwd: {dst} ({len(page)//1024} KB)')
# klassenmodus (?klas=g-G) erin zetten
subprocess.run(['node', os.path.join(repo, 'klas', 'bouw-klas.js'), 'eigen'], check=False)
