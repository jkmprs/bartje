# Ritten

**Gratis rittenregistratie voor de auto van de zaak, op je iPhone.** Zonder account, zonder abonnement en zonder server: je ritten blijven op je eigen telefoon.

**Open de app: [jkmprs.github.io/ritten](https://jkmprs.github.io/ritten/)**

<p>
  <img src="docs/ritten.png" width="240" alt="Overzicht van ritten met de huidige kilometerstand">
  <img src="docs/fotoherkenning.png" width="240" alt="Kilometerstand herkend uit een foto van het dashboard">
  <img src="docs/overzicht.png" width="240" alt="Jaaroverzicht met de grens van 500 km privé">
</p>

## Wat het doet

- **Ritten vastleggen in twee tikken.** Bij vertrek "Rit starten", bij aankomst "Rit afronden". Kilometerstand en vertrekadres staan al ingevuld vanuit je vorige rit.
- **Kilometerstand lezen van een foto.** Maak een foto van je dashboard; de app leest de stand en bepaalt waar je bent. Bij "Thuis" of een ander vast adres herkent hij dat meteen.
- **Een hele dag in één keer.** Kies de dashboardfoto's van een dag uit je fotobibliotheek; de app zet ze op volgorde en maakt er de ritten van.
- **Volgens het model van de Belastingdienst.** Per rit: datum, ritnummer, begin- en eindstand, begin- en eindadres, afwijkende route, zakelijk of privé, en bijzonderheden zoals privé-omrijkilometers.
- **Controle terwijl je invult.** De app waarschuwt als kilometerstanden niet op elkaar aansluiten, en houdt bij hoeveel privékilometers je dit jaar hebt gereden ten opzichte van de grens van 500 km.
- **Export naar Excel** in de opbouw van het model van de Belastingdienst, om te delen met je werkgever of bewaren voor je administratie.
- **Werkt offline**, ook de fotoherkenning. Handig in een parkeergarage zonder bereik.

## Installeren

Ritten is een web-app: je installeert hem vanuit Safari op je beginscherm, niet via de App Store.

1. Open **[jkmprs.github.io/ritten](https://jkmprs.github.io/ritten/)** in **Safari** op je iPhone, het liefst met wifi (de eerste keer komt er ongeveer 15 MB binnen).
2. Tik op het **deelsymbool** (vierkantje met pijl omhoog) en kies **Zet op beginscherm**.
3. Open Ritten **vanaf je beginscherm**. Gebruik de app altijd zo, niet in Safari: alleen dan blijven je ritten bewaard.
4. Ga naar **Instellingen** en wacht tot **Klaar voor offline gebruik** op **Ja** staat.

## Eerste keer instellen

In **Instellingen**:

1. **Bestuurder en auto:** naam, merk, type, kenteken en vanaf wanneer de auto je ter beschikking staat. Deze gegevens komen bovenaan de export.
2. **Vaste adressen:** stel **Thuis** in en voeg adressen toe waar je vaak komt, zoals je kantoor. Sta je op zo'n adres, tik dan op **Ik ben hier nu**; dan herkent de app foto's die je daar maakt het best. Je kunt per adres instellen of ritten ernaartoe zakelijk of privé zijn.
3. **Back-up:** maak meteen een eerste back-up (zie hieronder).

Je burgerservicenummer vraagt en bewaart de app niet. Dat vul je zelf in op de export als je werkgever of de Belastingdienst erom vraagt.

## Dagelijks gebruik

**Met de knoppen**
- **Rit starten:** controleer de kilometerstand en het beginadres, kies zakelijk of privé, tik op **Start rit**.
- **Rit afronden:** vul de eindstand en het eindadres in. Heb je dezelfde route al eens gereden, dan stelt de app de eindstand voor.
- **Achteraf invoeren:** voor een rit die je vergeten bent. Tik op een rit in de lijst om hem te wijzigen of te verwijderen.

**Met een foto van het dashboard** (cameraknop rechtsonder)
- **Foto maken:** snel, voor als je bij de auto staat. De app leest de stand en gebruikt je locatie van dat moment. Heb je geen rit open, dan start hij er een; heb je wel een rit open, dan rondt hij die af. Deze foto wordt niet in je fotobibliotheek bewaard.
- **Kies uit Foto's:** kies één of meer foto's die je met de gewone Camera-app hebt gemaakt. Bij meerdere foto's maakt de app de ritten ertussen. Tik in de fotokiezer op **Opties** en zet **Locatie** aan, anders weet de app niet waar de foto is gemaakt.
- Staat een stand in het **oranje**, dan is hij niet zeker herkend. Controleer het getal, of trek op de foto een kader rond de kilometerteller om alleen dat stuk opnieuw te laten lezen.

**Tip:** maak je dashboardfoto's met de gewone Camera-app. Ze staan dan met tijd en locatie in je fotobibliotheek (en in iCloud Foto's als je dat gebruikt). Raak je ooit je app-gegevens kwijt, dan bouwt "Kies uit Foto's" je ritten er opnieuw uit op.

## Exporteren

In **Overzicht** kies je een jaar en tik je op **Deel als Excel-bestand**. Je kunt het bestand mailen, bewaren in Bestanden of openen in Excel of Numbers. **Kopieer als tabel** zet de gegevens op het klembord om te plakken.

Bewaar elk jaar een export. De Belastingdienst kan tot zeven jaar terug gegevens opvragen.

## Back-up en nieuwe iPhone

Je ritten staan alleen op je iPhone. Er is geen account en geen automatische sync, dus de back-up maak je zelf:

1. **Instellingen → Back-up → Maak nu een back-up.**
2. Kies in het deelmenu **Bewaar in Bestanden** en dan een map in **iCloud Drive**, bijvoorbeeld "Ritten".

De app herinnert je eraan: bij je eerste ritten, als je laatste back-up een week oud is en er iets is gewijzigd, en aan het begin van elke maand. Na een export biedt de app ook meteen een back-up aan.

**Nieuwe iPhone of app per ongeluk verwijderd?** Installeer Ritten opnieuw (zie Installeren), ga naar **Instellingen → Back-up → Zet een back-up terug** en kies je laatste back-upbestand uit iCloud Drive.

## Privacy

- Je ritten, adressen en foto's blijven op je iPhone. Er is geen account, geen server en geen tracking of statistieken.
- Foto's worden op je telefoon zelf gelezen; ze worden nergens heen gestuurd.
- Alleen als de app een adres bij een locatie moet opzoeken, gaan de coördinaten naar [OpenStreetMap](https://nominatim.openstreetmap.org/). Zonder internet, of als je dat niet wilt, typ je het adres zelf in of kies je een vast adres.

## Goed om te weten

- **Geen officieel keurmerk.** Ritten is geen gecertificeerd ritregistratiesysteem. Een handmatige registratie mag, mits alle verplichte gegevens erin staan, maar jij blijft verantwoordelijk voor een sluitende registratie. Vraag je werkgever of deze vorm akkoord is. Dit is geen fiscaal advies.
- **Gemaakt voor de iPhone.** De app werkt in Safari op iOS. In andere browsers werkt veel ook, maar dat is niet getest.
- **De fotoherkenning is niet perfect.** Echte dashboards met schittering, schuine hoeken of segmentdisplays zijn lastiger dan een nette foto. Controleer de gelezen stand altijd.
- **Een foto via "Foto maken" heeft geen GPS.** Safari haalt de locatie uit een foto die je vanuit een website maakt. Daarom gebruikt de app dan je locatie van dat moment.

## Zelf hosten

De app bestaat uit statische bestanden zonder bouwstap. Wil je je eigen exemplaar:

1. Fork deze repository.
2. Zet **Settings → Pages → Deploy from a branch → `main` / `(root)`** aan.
3. Je exemplaar staat na een minuut op `https://<jouw-gebruikersnaam>.github.io/ritten/`.

Let op: ritten zijn gebonden aan het adres waar je de app installeert. Verhuis je naar een ander adres, zet dan je back-up terug.

| Bestand | Wat het doet |
|---|---|
| `index.html` | De app |
| `ocr.js` | Kilometerstand lezen en opnametijd en GPS uit de foto halen |
| `sw.js` | Offline-cache: bewaart bij installatie alle bestanden, en valt terug op de bewaarde versie als de site niet bereikbaar is |
| `manifest.webmanifest`, `icons/` | Naam en icoon op het beginscherm |
| `lib/` | [Tesseract.js](https://github.com/naptha/tesseract.js) 7.0.0, tesseract.js-core 7.0.0 en Engelse taaldata voor de tekstherkenning (Apache 2.0, licenties in de map) |
| `docs/` | Afbeeldingen voor deze README (met verzonnen voorbeeldgegevens) |
