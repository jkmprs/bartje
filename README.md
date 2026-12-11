<img src="icons/icon-192.png" width="96" alt="Bartje-logo: een kat die ligt te slapen in de letter B">

# Bartje

**Gratis rittenregistratie voor de auto van de zaak, op je iPhone.** Zonder account, zonder abonnement en zonder server. Je ritten, adressen en locaties verlaten je telefoon nooit.

**Open de app: [jkmprs.github.io/bartje](https://jkmprs.github.io/bartje/)**

<p>
  <img src="docs/ritten.png" width="200" alt="Ritten met de huidige kilometerstand, vaste routes en ritten om te controleren">
  <img src="docs/rit-controleren.png" width="200" alt="Een rit uit de ritlog controleren, met voorstel voor de eindstand">
  <img src="docs/fotoherkenning.png" width="200" alt="Kilometerstand herkend uit een foto van het dashboard">
  <img src="docs/overzicht.png" width="200" alt="Jaaroverzicht met de grens van 500 km privé">
</p>

## Wat het doet

- **Ritten vastleggen in twee tikken.** Bij vertrek "Rit starten", bij aankomst "Rit afronden". Kilometerstand en vertrekadres staan al ingevuld vanuit je vorige rit.
- **Kilometerstand lezen van een foto.** Maak een foto van je dashboard; de app leest de stand en herkent waar je bent aan je vaste adressen, zoals "Thuis", en aan plekken waar je eerder was.
- **Ritten die je auto zelf vastlegt.** Met twee automatiseringen in de app Opdrachten noteert je iPhone bij in- en uitstappen tijd en plek, alleen in jouw auto. Bartje maakt daar conceptritten van; jij vult de kilometerstand aan en bevestigt.
- **Altijd precies je vaste adres.** Parkeer je binnen de straal van een vast adres (standaard 200 meter, per adres instelbaar), dan vult de app dat adres in en niet een adres een paar huizen verderop.
- **Vaste routes met één tik.** Routes die je vaker reed, staan als knop klaar, met een voorstel voor de eindstand.
- **Een hele dag in één keer.** Kies de dashboardfoto's van een dag uit je fotobibliotheek; de app zet ze op volgorde en maakt er de ritten van.
- **Volgens het model van de Belastingdienst.** Per rit: datum, ritnummer, begin- en eindstand, begin- en eindadres, afwijkende route, zakelijk of privé, en bijzonderheden zoals privé-omrijkilometers.
- **Kilometerbudget voor je lease.** Vul optioneel je maximum aantal kilometers per jaar in. Overzicht laat zien of je op dit tempo binnen blijft en hoeveel kilometer per week je nog kunt rijden.
- **Controle terwijl je invult.** De app waarschuwt als kilometerstanden niet op elkaar aansluiten, en houdt bij hoeveel privékilometers je dit jaar hebt gereden ten opzichte van de grens van 500 km.
- **Export naar Excel of PDF** in de opbouw van het model van de Belastingdienst, om te delen met je werkgever of bewaren voor je administratie.
- **Werkt offline**, ook de fotoherkenning. Handig in een parkeergarage zonder bereik.

## Installeren

Bartje is een web-app: je installeert hem vanuit Safari op je beginscherm, niet via de App Store.

1. Open **[jkmprs.github.io/bartje](https://jkmprs.github.io/bartje/)** in **Safari** op je iPhone, het liefst met wifi (de eerste keer komt er ongeveer 15 MB binnen).
2. Tik op het **deelsymbool** (vierkantje met pijl omhoog) en kies **Zet op beginscherm**.
3. Open Bartje **vanaf je beginscherm**. Gebruik de app altijd zo, niet in Safari: alleen dan blijven je ritten bewaard.
4. Ga naar **Instellingen** en wacht tot **Klaar voor offline gebruik** op **Ja** staat.

## Eerste keer instellen

In **Instellingen**:

1. **Bestuurder en auto:** naam, merk, type, kenteken en vanaf wanneer de auto je ter beschikking staat. Deze gegevens komen bovenaan de export.
   **Andere auto?** Tik bij **Instellingen → Andere auto** op **Nieuwe auto** en vul de datum in waarop je hem kreeg. Je huidige auto gaat dan naar de lijst met eerdere auto's, met die datum als "tot". Elke rit hoort bij de auto van zijn datum (de wisseldag zelf bij de nieuwe), de kilometerstand loopt per auto, en de export en PDF maak je per auto. De privégrens van 500 km geldt voor alle auto's samen in dat jaar.
   Heb je de auto maar een deel van het jaar, zet dan **Privégrens naar rato** aan. De grens wordt dan maanden/12 × 500 km, berekend uit "ter beschikking sinds" en "tot" (een gedeeltelijke maand telt naar dagen, afgerond naar beneden). Bij "tot" vul je de inleverdatum in; die dag telt niet mee. Voorbeelden: sinds 1 oktober geeft 3/12 × 500 = 125 km, ingeleverd op 1 juni geeft 5/12 × 500 = 208 km. Alleen de privékilometers binnen die periode tellen mee. Nieuwe werkgever halverwege het jaar? Zet "sinds" op de startdatum: de kilometers met de auto van je oude werkgever tellen dan niet mee voor de nieuwe grens. Ben je alleen van auto gewisseld bij dezelfde werkgever, laat het dan uit: dan telt de 500 km voor alle auto's samen in dat jaar.
2. **Vaste adressen:** stel **Thuis** in en voeg adressen toe waar je vaak komt, zoals je kantoor. Sta je op zo'n adres, tik dan op **Ik ben hier nu**; dan legt de app de plek vast. Per adres stel je in binnen welke afstand de app het herkent (100, 200, 300 of 500 meter) en of ritten ernaartoe zakelijk of privé zijn.
3. **Back-up:** maak meteen een eerste back-up (zie hieronder).

Je burgerservicenummer vraagt en bewaart de app niet. Dat vul je zelf in op de export als je werkgever of de Belastingdienst erom vraagt.

## Dagelijks gebruik

**Met de knoppen**
- **Rit starten:** controleer de kilometerstand en het beginadres, kies zakelijk of privé, tik op **Start rit**.
- **Rit afronden:** vul de eindstand en het eindadres in. Heb je dezelfde route al eens gereden, dan stelt de app de eindstand voor.
- **Achteraf invoeren:** voor een rit die je vergeten bent. Tik op een rit in de lijst om hem te wijzigen of te verwijderen.
- **Gat in de kilometerstand?** Sluit een rit niet aan op de vorige, dan staat er in de lijst een rode melding met **Gat opvullen**. De app stelt de gemiste rit voor met de juiste begin- en eindstand, de datum van de vorige rit en de adressen ertussen. Jij kiest zakelijk of privé en past aan wat niet klopt.

**Met een foto van het dashboard** (cameraknop rechtsonder)
- **Foto maken:** snel, voor als je bij de auto staat. De app leest de stand en vergelijkt je locatie van dat moment met plekken die hij kent. Is de plek nieuw, dan typ je het adres één keer; daarna herkent de app hem zelf. Heb je geen rit open, dan start hij er een; heb je wel een rit open, dan rondt hij die af. Deze foto wordt niet in je fotobibliotheek bewaard.
- **Kies uit Foto's:** kies één of meer foto's die je met de gewone Camera-app hebt gemaakt. Bij meerdere foto's maakt de app de ritten ertussen. Tik in de fotokiezer op **Opties** en zet **Locatie** aan, anders weet de app niet waar de foto is gemaakt.
- Staat een stand in het **oranje**, dan is hij niet zeker herkend. Controleer het getal, of trek op de foto een kader rond de kilometerteller om alleen dat stuk opnieuw te laten lezen.

**Automatisch met je auto (CarPlay of Bluetooth)**

Bartje kan zelf niet zien wanneer je in de auto stapt; een web-app mag niet op de achtergrond draaien. De app Opdrachten op je iPhone kan dat wel. Die schrijft bij instappen en uitstappen een regel in een tekstbestand in iCloud Drive, en Bartje leest dat bestand als jij het kiest. De stappen staan in de app bij **Instellingen → Automatisch vastleggen met je auto**. Kort:

1. Maak in Opdrachten een automatisering met de trigger **Bluetooth**, kies als apparaat **alleen je eigen auto** en **Verbonden**, en zet **Bevestig vóór uitvoeren** uit. Zo telt een andere auto met CarPlay niet mee.
2. Acties: **Haal huidige locatie op**, dan **Tekst** met `start;` + huidige datum (notatie ISO 8601, met tijd; een Nederlandse of Engelse notatie zoals `10 dec 2026 om 22:34` lukt ook) + `;` + breedtegraad + `;` + lengtegraad, dan **Voeg toe aan tekstbestand**. Die actie staat er als "Achtervoegen tekst aan [map]": kies een map in iCloud Drive, vul bij **Bestandspad** `bartje/ritlog.txt` in en zet **Maak nieuwe regel** aan.
3. Een tweede automatisering, hetzelfde maar met **Geen verbinding** en `stop;`.
4. Test beide zonder auto: tik in de automatisering rechtsonder op ▶ en kies bij locatie en bestanden **Sta altijd toe**. Anders blijft de automatisering in de auto op die vraag hangen.

Een regel ziet er dan zo uit: `start;2026-12-10T08:12:03+01:00;52,37;4,89`.

Klaar met instellen? Tik op **Dit heb ik al gedaan**, dan verdwijnt de uitleg. Je vindt hem altijd terug onderaan Instellingen bij **Uitleg en tips**; dat geldt ook voor de andere tips.

Daarna, wanneer je wilt: **cameraknop → Ritlog inlezen** (of **Instellingen → Ritlog inlezen**) en kies `ritlog.txt`. Bovenaan **Ritten** verschijnen de ritten onder **Te controleren**:
- Begin- en eindadres zijn ingevuld als de plek bekend is. Een nieuwe plek typ je één keer; daarna herkent de app hem.
- De beginstand komt van je vorige rit. Voor de eindstand doet de app een voorstel: van dezelfde route als je die eerder reed, anders een schatting op basis van de afstand. **Controleer die altijd met je kilometerteller**, of kies **Eindstand uit foto**.
- Werk van oud naar nieuw. Een rit die niet van jou is, verwijder je met **Niet mijn rit**.
- Korter dan 5 minuten stilstaan, zoals tanken, blijft één rit. De auto even aanzetten zonder te rijden, telt niet.
- Elke rit wordt maar één keer ingelezen. Je kunt het bestand dus gewoon laten groeien, of het af en toe weggooien; Opdrachten maakt het dan opnieuw aan. Verplaats of hernoem het niet, want de automatiseringen schrijven naar dat vaste pad. Back-ups mogen in dezelfde map.

**Met Siri (optioneel).** Maak in Opdrachten ook gewone opdrachten met dezelfde acties: "Rit begint" (`start;`), "Rit klaar" (`stop;`) en "Privérit": dezelfde als "Rit begint" met `;prive` aan het eind van de tekst. Zeg dan "Hé Siri, privérit", ook in de auto via CarPlay. De rit staat dan als privé klaar om te controleren. Een regel ziet er dan zo uit: `start;2026-12-10T08:12:03+01:00;52,37;4,89;prive`. Met `;zakelijk` kan het ook.

Verbindt je iPhone alleen met een kabel met CarPlay, zonder Bluetooth, gebruik dan de trigger **CarPlay**. Die kan geen bepaalde auto kiezen, dus ritten in een andere auto verwijder je met **Niet mijn rit**.

**Tip:** maak je dashboardfoto's met de gewone Camera-app. Ze staan dan met tijd en locatie in je fotobibliotheek (en in iCloud Foto's als je dat gebruikt). Raak je ooit je app-gegevens kwijt, dan bouwt "Kies uit Foto's" je ritten er opnieuw uit op.

## Exporteren

In **Overzicht** kies je een jaar en tik je op **Deel als Excel-bestand**. Je kunt het bestand mailen, bewaren in Bestanden of openen in Excel of Numbers. **Kopieer als tabel** zet de gegevens op het klembord om te plakken. **Deel als PDF** maakt een nette PDF van het jaar, liggend A4, met dezelfde kolommen en totalen, om te mailen of te printen. De PDF wordt op je iPhone gemaakt; er gaat niets naar buiten. Het vak voor je burgerservicenummer blijft leeg: dat bewaart de app niet.

Bewaar elk jaar een export. De Belastingdienst kan tot zeven jaar terug gegevens opvragen. Na afloop van een jaar (en in december) staat in **Overzicht** onder **Jaar afsluiten** wat er nog moet: gaten in de kilometerstand, zakelijke ritten zonder adres, de export en een back-up. Met de knop ernaast los je het meteen op.

## Back-up en nieuwe iPhone

Je ritten staan alleen op je iPhone. Er is geen account en geen automatische sync, dus de back-up maak je zelf:

1. **Instellingen → Back-up → Maak nu een back-up.**
2. Kies in het deelmenu **Bewaar in Bestanden** en dan een map in **iCloud Drive**, bijvoorbeeld "Bartje".

De app herinnert je eraan: bij je eerste ritten, als je laatste back-up een week oud is en er iets is gewijzigd, en aan het begin van elke maand. Na een export biedt de app ook meteen een back-up aan.

**Nieuwe iPhone of app per ongeluk verwijderd?** Installeer Bartje opnieuw (zie Installeren), ga naar **Instellingen → Back-up → Zet een back-up terug** en kies je laatste back-upbestand uit iCloud Drive.

## Privacy

Bartje is gebouwd om **geen enkel gegeven** over jou of je ritten naar buiten te sturen.

- **Alles staat op je iPhone.** Ritten, adressen, locaties en foto's worden alleen in de opslag van je telefoon bewaard. Er is geen account, geen server, geen tracking en geen statistiek.
- **Plekken herkennen gebeurt lokaal.** Standaard zoekt de app nergens een adres op. Hij herkent een plek aan je vaste adressen en aan plekken waar je eerder een adres hebt ingetypt. Een nieuwe plek typ je één keer zelf.
- **Online adres opzoeken kan, als je dat wilt.** Zet je **Instellingen → Onbekend adres online opzoeken** aan, dan stuurt de app bij een plek die hij nog niet kent alleen de locatie (breedte- en lengtegraad) naar de [Locatieserver van PDOK](https://www.pdok.nl/) (Kadaster, de overheid). Die geeft het dichtstbijzijnde adres in Nederland terug; jij controleert het, en daarna herkent de app de plek zelf. PDOK ziet dan wel je IP-adres en welke locatie wordt opgevraagd. Je ritten, kilometerstanden en andere adressen gaan nooit mee. Standaard staat dit uit, en het gaat niet mee in een back-up.
- **Foto's worden op je telefoon gelezen** en nergens heen gestuurd. De app bewaart de foto's niet.
- **De ritlog blijft in jouw iCloud Drive.** Opdrachten schrijft het bestand op je eigen iPhone; Bartje leest het alleen als jij het kiest. Het bevat tijden en locaties, dus net als bij back-ups helpt **Geavanceerde gegevensbescherming** om het alleen voor jou leesbaar te maken.
- **Geen gegevens over het netwerk.** De app draait volledig uit zijn eigen opslag op je iPhone. Alleen bij installeren en bij een nieuwe versie haalt hij bestanden van deze website. Er gaan nooit ritten, adressen, locaties of foto's mee. De enige uitzondering is online adres opzoeken, als je dat zelf aanzet: dan gaat bij een onbekende plek alleen die locatie naar PDOK.
- **Beveiligd tegen per ongeluk lekken.** Een strikte beveiligingsregel (Content-Security-Policy) verbiedt de app om verbinding te maken met welke andere website dan ook, behalve de Locatieserver van PDOK voor het online opzoeken hierboven.

**Wat er technisch wél kan gebeuren, en wat dat betekent**
- Bij installeren en bij "Zoek naar update" ziet GitHub, dat deze website host, je IP-adres en welk type browser je gebruikt, zoals bij elk bezoek aan een website. Niet je ritten, adressen of locatie.
- Daarnaast vraagt je iPhone bij het openen van de app zelf even aan de website of er een nieuwe versie is, en haalt die dan op. Dat is standaardgedrag van iOS voor web-apps en de app kan het niet uitzetten. Het is één klein verzoek zonder gegevens van jou, maar GitHub kan daaraan zien vanaf welk IP-adres en wanneer de app wordt geopend. Gebruik je **iCloud Privé-doorgifte** (Instellingen → je naam → iCloud), dan ziet GitHub je echte IP-adres niet. Zonder internet gebeurt er niets, en de app werkt gewoon.
- **Back-ups en exports** gaan alleen waar jij ze naartoe stuurt. Een back-up in iCloud Drive is standaard versleuteld, maar Apple heeft daarbij de sleutel. Zet **Geavanceerde gegevensbescherming** aan (Instellingen → je naam → iCloud) als je wilt dat alleen jij hem kunt lezen.

## Goed om te weten

- **Geen officieel keurmerk.** Bartje is geen gecertificeerd ritregistratiesysteem. Een handmatige registratie mag, mits alle verplichte gegevens erin staan, maar jij blijft verantwoordelijk voor een sluitende registratie. Vraag je werkgever of deze vorm akkoord is. Dit is geen fiscaal advies.
- **Gemaakt voor de iPhone.** De app werkt in Safari op iOS. In andere browsers werkt veel ook, maar dat is niet getest.
- **De fotoherkenning is niet perfect.** Echte dashboards met schittering, schuine hoeken of segmentdisplays zijn lastiger dan een nette foto. Controleer de gelezen stand altijd.
- **Een foto via "Foto maken" heeft geen GPS.** Safari haalt de locatie uit een foto die je vanuit een website maakt. Daarom gebruikt de app dan je locatie van dat moment.

## Zelf hosten

De app bestaat uit statische bestanden zonder bouwstap. Wil je je eigen exemplaar:

1. Fork deze repository.
2. Zet **Settings → Pages → Deploy from a branch → `main` / `(root)`** aan.
3. Je exemplaar staat na een minuut op `https://<jouw-gebruikersnaam>.github.io/bartje/`.

Let op: ritten zijn gebonden aan het adres waar je de app installeert. Verhuis je naar een ander adres, zet dan je back-up terug.

### Een nieuwe versie uitbrengen

1. Pas de bestanden aan.
2. Verhoog in `sw.js` het versienummer in `const CACHE = 'bartje-v5';` (bijvoorbeeld naar `bartje-v6`). **Dit is verplicht:** de app draait uit zijn eigen opslag en haalt alleen een nieuwe versie op als `sw.js` is veranderd.
3. Voeg nieuwe bestanden ook toe aan de lijst `FILES` in `sw.js` en `OFFLINE_FILES` in `app.js`.
4. Zet het op GitHub. Gebruikers krijgen de nieuwe versie de eerstvolgende keer dat ze de app met internet openen, of direct via **Instellingen → Zoek naar update**. Ritten en instellingen blijven staan.

Verander nooit de naam van de opslag (`rittenregistratie` in `app.js`) of de manier waarop ritten zijn opgeslagen zonder een overgang voor bestaande gegevens: dan zien gebruikers hun ritten niet meer.

| Bestand | Wat het doet |
|---|---|
| `index.html` | De app: opmaak en beveiligingsregels |
| `app.js` | De werking van de app |
| `ocr.js` | Kilometerstand lezen en opnametijd en GPS uit de foto halen |
| `sw.js` | Offline-cache: bewaart bij installatie alle bestanden; daarna draait de app volledig daaruit, zonder verbinding |
| `manifest.webmanifest`, `icons/` | Naam en icoon op het beginscherm (`icons/logo.svg` is het bronbestand van het logo) |
| `lib/` | [Tesseract.js](https://github.com/naptha/tesseract.js) 7.0.0, tesseract.js-core 7.0.0 en Engelse taaldata voor de tekstherkenning (Apache 2.0, zie `lib/NOTICE.md`) |
| `docs/` | Afbeeldingen voor deze README (met verzonnen voorbeeldgegevens) |

## Licentie

Bartje valt onder de [MIT-licentie](LICENSE): je mag de code vrij gebruiken, aanpassen en delen, ook in je eigen versie, zolang de licentietekst erbij blijft. Er is geen garantie. De meegeleverde tekstherkenning in `lib/` valt onder de Apache License 2.0; zie [`lib/NOTICE.md`](lib/NOTICE.md).
