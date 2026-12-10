# Ritten

Rittenregistratie voor een auto van de zaak, volgens het model van de Belastingdienst. Een web-app voor het beginscherm van de iPhone. Gratis, zonder App Store en zonder server.

**Alles blijft op de iPhone.** De ritten staan in de opslag van de telefoon. De website is alleen nodig om de app één keer te installeren (en later voor updates). Daarna mag de website offline: de app draait dan volledig vanaf de iPhone, inclusief de fotoherkenning.

## Eenmalig installeren

### 1. Tijdelijk online zetten via GitHub Pages

GitHub Pages is op een gratis account alleen beschikbaar voor openbare repositories. Zet de repository dus even openbaar; er staat alleen code in, geen ritten.

1. Maak op GitHub een nieuwe **openbare** repository, bijvoorbeeld `ritten`.
2. Upload de inhoud van deze map (alles, inclusief `lib/` en `icons/`).
3. Ga naar Settings → Pages, kies Branch `main` en map `/ (root)`, en bewaar.
4. Na een minuut staat de app op `https://<gebruikersnaam>.github.io/ritten/`.

### 2. De app installeren op de iPhone

Doe dit met wifi; de app haalt bij de eerste keer ongeveer 15 MB binnen.

1. Open de link in Safari, tik op het deelsymbool en kies "Zet op beginscherm".
2. Open Ritten vanaf het beginscherm (niet in Safari).
3. Ga naar Instellingen en wacht tot **Klaar voor offline gebruik** op **Ja** staat. Laat de app zo lang open.
4. Vul naam en auto in, stel "Thuis" in en voeg vaste adressen toe.
5. Maak meteen een back-up naar iCloud Drive (Instellingen → Back-up).

### 3. Website offline halen

Pas als **Klaar voor offline gebruik** op **Ja** staat:

- Maak de repository **privé** (Settings → General → Danger Zone → Change visibility). GitHub haalt de site dan offline.
- **Verwijder de repository niet.** Je hebt hem nodig voor updates en herinstallatie, op precies hetzelfde adres.

De app merkt dat de site weg is en gebruikt zijn bewaarde versie. Getest: met een server die alleen "niet gevonden" teruggeeft, blijven de app, de ritten en de fotoherkenning werken.

## Een update installeren

1. Pas de bestanden aan in de repository.
2. Zet de repository tijdelijk weer **openbaar** en controleer onder Settings → Pages dat de site aan staat. Het adres moet hetzelfde blijven.
3. Open Ritten met wifi, sluit de app daarna één keer helemaal af en open hem opnieuw. Dan draait de nieuwe versie.
4. Wacht tot **Klaar voor offline gebruik** weer op **Ja** staat en zet de repository terug op privé.

Gebruik nooit een ander adres (andere repository-naam of ander account). De iPhone ziet dat als een nieuwe app met lege opslag.

## Nieuwe iPhone, of het icoon per ongeluk verwijderd

De app is dan weg, de back-up in iCloud Drive niet.

1. Zet de repository tijdelijk openbaar (zie "Een update installeren", stap 2).
2. Installeer de app opnieuw (stap 2 hierboven).
3. Instellingen → Back-up → "Zet een back-up terug" en kies het laatste back-upbestand uit iCloud Drive.
4. Repository weer privé.

## Back-up

Er is geen server en geen automatische sync. De back-up is een bestand in iCloud Drive:

- Instellingen → Back-up → "Maak nu een back-up" → "Bewaar in Bestanden" → een map in iCloud Drive, bijvoorbeeld "Ritten".
- De app geeft een herinnering als er nog geen back-up is, als de laatste een week oud is en er iets is gewijzigd, en aan het begin van elke maand. Na elke export biedt de app ook een back-up aan.
- Tweede vangnet: maak dashboardfoto's met de gewone Camera-app. Die staan met tijd en locatie in iCloud Foto's, en "Kies uit Foto's" bouwt er de ritten opnieuw uit op.

## Dashboardfoto's

- **Cameraknop, Foto maken**: leest de kilometerstand en gebruikt de locatie van dat moment. Zonder open rit start de app een rit, met een open rit rondt hij die af. Deze foto wordt niet in Foto's bewaard.
- **Cameraknop, Kies uit Foto's**: kies de dashboardfoto's van een dag. De app sorteert ze op tijd, leest de standen, haalt de locatie uit elke foto en maakt de ritten. Tik in de fotokiezer op "Opties" en zet Locatie aan.
- Is een stand niet zeker herkend, dan staat hij in het oranje. Op de foto kun je een kader rond de teller trekken om alleen dat stuk opnieuw te lezen.

De tekstherkenning (Tesseract) draait op de iPhone zelf, ook zonder bereik. Alleen voor het opzoeken van een adres bij een locatie gaat er een verzoek naar OpenStreetMap, met alleen de coördinaten. Zonder internet typ je het adres zelf in of kies je een vast adres.

## Bestanden

- `index.html`: de app
- `ocr.js`: kilometerstand lezen en EXIF (tijd, GPS) uitlezen
- `sw.js`: offline-cache; bewaart bij installatie alle bestanden, en valt terug op de bewaarde versie als de site weg is
- `manifest.webmanifest`, `icons/`: naam en icoon op het beginscherm
- `lib/`: Tesseract.js 7.0.0, tesseract.js-core 7.0.0 en Engelse taaldata (Apache 2.0, licenties in de map)
