# City Escape

Startpagina met digitale city escapes voor op de gsm: https://gvermeiren.github.io/city-escape/

- `index.html`: de startpagina met alle spellen
- `spellen/`: de spellen, één html-bestand per spel
- `img/kaft/`: kaft per spel (startscène, dag en avond)

Oplossingenbladen staan bewust niet in deze repo.

## Galerij met ingestuurde spellen

- `galerij.html` toont de spellen uit `galerij.json`. Elk item bewaart het spel zelf (`spel` = het stuk na `#spel=` in de link).
- In de maker stuurt iemand een spel in met **Insturen met GitHub**: dat opent een ingevuld issue (formulier `.github/ISSUE_TEMPLATE/galerij.yml`, label `galerij`).
- Goedkeuren: zet op het issue het label **goedgekeurd**. De workflow `.github/workflows/galerij.yml` zet het spel in `galerij.json`, antwoordt op het issue en sluit het. Teksten aanpassen kan door eerst het issue te bewerken.
- Weghalen: label **uit-galerij** op hetzelfde issue, of het item uit `galerij.json` wissen.
- Een spel dat per mail binnenkomt: maak zelf een issue met het formulier, plak de link, en zet het label goedgekeurd.
