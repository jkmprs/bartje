# Bartje: werkafspraken

Bartje is een rittenregistratie als web-app voor de iPhone (Zet op beginscherm), gehost op GitHub Pages: https://jkmprs.github.io/bartje/. Alles draait lokaal op de telefoon; er is geen server, geen account en geen build-stap. De interface en teksten zijn in het Nederlands, zonder em dashes.

## Harde regels

- **Anoniem.** De repo is openbaar. Geen namen, adressen, kentekens, automerken van echte gebruikers of andere persoonlijke gegevens in code, tests, issues of commits. Gebruik verzonnen voorbeelden: `Voorbeeldstraat 12, 1234 AB Dorp`, `XX-123-X`.
- **Commits** als `Ritten <ritten@noreply.invalid>` (staat in de lokale git-config). Geen andere naam, e-mail of sessielink in commits. Alleen de regel `Co-Authored-By: Claude ... <noreply@anthropic.com>` mag.
- **Er gaat niets naar buiten.** Geen externe scripts, fonts, API's, analytics of CDN's. De CSP in `index.html` (`default-src 'none'`, `connect-src 'self' https://api.pdok.nl`) blijft zo streng. Geen inline scripts. Plekken herkennen gebeurt standaard alleen lokaal.
- **Enige uitzondering: online adres opzoeken (opt-in).** Alleen als de gebruiker in Instellingen "Onbekend adres online opzoeken" aanzet (na een waarschuwing, standaard uit, niet in de back-up), stuurt `lookupAddr()` in `app.js` bij een onbekende plek alleen lat/lon naar de PDOK Locatieserver. Geen andere diensten, geen andere gegevens, geen bulkverzoeken (dus niet bij het inlezen van de ritlog of een reeks foto's). Met de schakelaar uit gaat er niets naar buiten; `test_privacy.py` en `test_online.py` bewaken dat.
- **De databasenaam `rittenregistratie` in `app.js` nooit wijzigen**, anders zijn bestaande ritten onzichtbaar.
- **Elke release:** `CACHE` in `sw.js` ophogen (`bartje-vN`), het versienummer onderaan Instellingen (`#ver` in `index.html`) bijwerken, en nieuwe bestanden toevoegen aan `FILES` in `sw.js` en `OFFLINE_FILES` in `app.js`. Zonder hogere `CACHE` krijgen gebruikers de update niet.
- **Back-ups** van oudere versies moeten blijven werken. Alles uit een back-up gaat door de strikte controle in `restore()`/`cleanRide()`/`cleanDraft()`.

## Bestanden

- `index.html`: opmaak, CSS, CSP en de schermen
- `app.js`: alle logica (opslag in IndexedDB, ritten, ritlog, export, back-up)
- Opslag: `rides` (ritten) en `kv` met `car` (huidige auto en bestuurder), `autos` (eerdere auto's, elk met `tot`), `favs`, `places`, `drafts`, `meta`. Een rit hoort bij de auto van zijn datum (`autoIdFor`); kilometerstanden alleen binnen één auto vergelijken.
- `ocr.js`: kilometerstand lezen met Tesseract.js, EXIF-tijd en GPS
- `sw.js`: offline-cache, cache-first
- `lib/`: meegeleverde Tesseract.js (Apache-2.0, zie `lib/NOTICE.md`); niet aanpassen
- `tests/`: Playwright-tests, zie `tests/README.md`

## Werkwijze

- Draai na een wijziging minstens `python tests/test_privacy.py` en de test die bij het onderdeel hoort, of alles met `python tests/run_all.py`. Nieuw gedrag krijgt een `check()` in een test; een test zonder controles telt niet.
- Na een push draaien alle tests op GitHub Actions. Kijk met `gh run list -R jkmprs/bartje -L 1` of ze slagen.
- `wait_for_function` werkt niet in tests (CSP verbiedt eval); gebruik `wait_text` uit `tests/_common.py`.
- Open werk staat in de GitHub-issues van deze repo. Verwijs in een commit naar het issue (`Closes #3`).
- Na een push: controleer dat de live site de nieuwe `sw.js` heeft (`curl -s https://jkmprs.github.io/bartje/sw.js | grep CACHE`).
