# Tests

Browsertests met [Playwright](https://playwright.dev/python/). Ze starten zelf een lokale webserver op poort 8765 en gebruiken alleen verzonnen gegevens. Wat de server ontvangt, komt in `tests/out/server.log`.

```
pip install playwright pillow
python -m playwright install chromium
python tests/test_privacy.py      # één test
python tests/run_all.py           # alle tests
```

Elke test print wat hij ziet en controleert de uitkomst met `check()` uit `_common.py`. Faalt er een controle, dan eindigt de test met exitcode 1. Bij elke push naar `main` draaien alle tests op GitHub Actions (`.github/workflows/tests.yml`).

Een eigen Chrome gebruiken kan met `CHROME=/pad/naar/chrome`. Een andere poort met `PORT=...`.

| Script | Wat het controleert |
|---|---|
| `test_privacy.py` | Offline installatie, plekken herkennen zonder netwerk, export tegen formules (`=HYPERLINK`), kwaadaardige back-up, welke verzoeken de app doet en naar welke hosts, CSP-meldingen |
| `test_ritlog.py` | Ritlog inlezen: vaste adressen binnen de straal, korte stops samenvoegen, datum als ISO of in het Nederlands of Engels, optioneel vijfde veld privé/zakelijk (Siri), nieuwe plekken leren, niet dubbel inlezen, back-up met concepten, vaste routes |
| `test_jaar.py` | Controle en jaarafsluiting in Overzicht: gat opvullen en ontbrekend adres aanvullen vanuit de controle, export en back-up afvinken (klok staat vast) |
| `test_naar_rato.py` | Privégrens naar rato: 1 okt geeft 125 km, 15 mrt 397 km, ingeleverd op 1 juni 208 km (de inleverdatum telt niet mee), alleen privékilometers binnen de periode, plus de regel in de export |
| `test_online.py` | Online adres opzoeken (PDOK nagebootst, de test gaat niet naar buiten): standaard uit zonder verzoeken, waarschuwing bij aanzetten, adres bij Huidige locatie en in een ritlogconcept, alleen lat/lon in het verzoek, kwaadaardig antwoord blijft tekst, weer uit is weer stil |
| `test_autos.py` | Meer auto's: wisselen, geen gat en geen overlap tussen auto's, beginstand per auto, export per auto met eigen kop, naar rato bij dezelfde werkgever, eerdere auto wijzigen en verwijderen, back-up (ook een oude zonder auto's) |
| `test_budget.py` | Kilometerbudget: prognose onder en boven het budget, budget al op, te kort voor een prognose, afgelopen jaar, ongeldige invoer, back-up (klok staat vast) |
| `test_gat.py` | Gat in de kilometerstand opvullen: voorstel met standen, datum en adressen, soort verplicht kiezen, daarna sluit alles aan |
| `test_pdf.py` | Export als PDF: geldige opbouw (xref, streamlengtes), meerdere pagina's met kopregel en paginanummers, accenten, haakjes, totalen, geen tekst buiten de pagina |
| `test_tips.py` | Tips in Instellingen verbergen ("Dit heb ik al gedaan"), blijft verborgen na herladen, terugvinden en weer tonen onder Uitleg en tips |
| `test_ocr.py` | Getallen kiezen uit de tekst van de fotoherkenning: voorloopnul (014953), O als 0, 55 055 als één getal maar schaalgetallen (120 140, 120.140) niet, met een verwachte stand de teller vinden in een lange cijferreeks of zonder tiendewiel, ODO boven TRIP |
| `test_update.py` | Een nieuwe versie (`CACHE` hoger in `sw.js`) komt bij openen binnen, de open rit blijft staan |
| `ocr_eval.py` | Meet de fotoherkenning op echte dashboardfoto's van Wikimedia Commons (lijst met juiste standen en licenties in `ocr_eval.json`). Haalt de foto's de eerste keer op naar `out/`, ze staan niet in de repo; daarom niet in `run_all.py` en CI |
| `screenshots.py` | Maakt de afbeeldingen in `docs/` opnieuw |
| `make_photos.py` | Maakt de nagemaakte dashboardfoto's in `photos/` (met verzonnen tijd en GPS) |

Een geslaagde run van `test_privacy.py` eindigt met `K. alle hosts ...: ['localhost:8765']` en `L. CSP-weigeringen: geen`. De tekstherkenning duurt de eerste keer even.
