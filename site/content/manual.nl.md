## Voordat je begint {#start}

Je hebt drie dingen nodig:

- Een **Mitsubishi i-MiEV, Peugeot iOn of Citroën C-Zero**.
- Een **telefoon, tablet of autoradio** met Android 10 of nieuwer.
- Een **Bluetooth OBD-dongle** die bij deze auto past. Dat doet niet elke dongle, dus lees [Een dongle kiezen](#adapter) voordat je er een koopt.

!!! TripletDash is een testversie, gemaakt door een eigenaar. De app is ontwikkeld op één i-MiEV uit 2011. Andere auto's zouden moeten werken, maar nog niet alles is daarop geprobeerd. Vertrouw tijdens het rijden altijd op het dashboard van de auto en laat de app met rust zolang de auto rijdt.

De app luistert mee met berichten die de auto toch al verstuurt. Alleen de pagina met foutcodes vraagt iets aan de auto.

## Installeren {#install}

1. Open deze pagina op je telefoon of radio en tik op **Download**.
2. Open het gedownloade bestand. Android vraagt of je browser apps mag installeren: sta dat toe, ga terug en tik op **Installeren**.
3. Android kan waarschuwen dat de maker onbekend is. Dat is normaal bij een app die niet uit de Play Store komt. Met de SHA-256-code onder de downloadknop kun je het bestand controleren.
4. Open TripletDash en sta toe wat hij vraagt. Op Android 12 en nieuwer is dat **Apparaten in de buurt**. Op Android 10 en 11 is het **Locatie**: die versies staan zonder die toestemming geen Bluetooth-zoekactie toe. De app leest je locatie nooit uit.

**Bijwerken** kan vanuit de app: **Meer → Verbinding → Updates → Zoek naar updates**. De app legt eerst uit wat er gebeurt en gaat pas online als jij op **Doorgaan** tikt. Je kunt de nieuwe versie ook hier downloaden en over de oude heen installeren. Je ritten en instellingen blijven bewaard.

### Terug naar de vorige versie {#previous}

Elke nieuwe versie heeft een kopie van de vorige bij zich. Werkt er na een update iets niet meer? Ga dan naar **Meer → Verbinding → Vorige versie** en tik op de knop. Je hebt geen internet nodig en houdt je ritten en instellingen. Bovenaan dezelfde pagina staat dan een knop om terug te gaan naar de nieuwe versie.

Start een nieuwe versie helemaal niet, dan biedt de app zelf de vorige aan. Het Bluetooth-deel hoort altijd bij de nieuwe versie. Na de volgende update start de app weer met de nieuwste versie.

### Je hebt nog i-MiEV Connect of een oudere testversie {#old}

TripletDash heeft een nieuwe interne naam. Android zet hem daarom naast de oude app.

1. Ga in de oude app naar **Meer → Instellingen → Reservekopie** en tik op **Kopie maken**. Heel oude versies hebben dit nog niet.
2. Installeer TripletDash en kies op dezelfde plek **Kopie terugzetten**.
3. Verwijder de oude app. Anders willen ze allebei de dongle gebruiken.
4. Verbind je dongle opnieuw en controleer de taal en de accucapaciteit.

## Voor het eerst verbinden {#connect}

{shots connect "De verbindingspagina" | adapter-good "Een geschikte dongle"}

1. Steek de dongle in de OBD-aansluiting onder het dashboard en zet het **contact aan**.
2. Open **Meer → Verbinding** en tik op **BLE**.
3. Kies je dongle in de lijst. De naam lijkt vaak op *Vlink*, *OBDLink* of *OBDII*.
4. Tik op **Verbind**. Na een paar seconden wordt het bolletje bovenaan groen en verschijnen de eerste getallen.

**Staat hij niet in de lijst?** Koppel de dongle in de Bluetooth-instellingen van Android (de code is meestal 1234 of 0000), ga terug en tik op **Classic SPP**. Veel autoradio's werken alleen zo.

Voortaan verbindt de app vanzelf. Met **Verbinding vrijgeven** maak je de dongle vrij voor een andere telefoon of app. Er kan er maar één tegelijk mee verbonden zijn.

### Cellen en capaciteit {#capacity}

Onder de dongle zie je twee waarden:

- **Cellen**: 88 bij de meeste auto's. Sommige latere auto's hebben er 80. Op **Automatisch** meet de app het zelf, uit de accuspanning.
- **Capaciteit**: wordt vanzelf ingevuld met wat de auto doorgeeft. Heb je een andere accu en weet je hoe groot die echt is, vul dat dan in. Maak het vak leeg om terug te gaan naar automatisch.

## Een dongle kiezen {#adapter}

De auto verstuurt honderden berichten per seconde. Bij een goede dongle kan de app kiezen welke hij wil horen. Veel goedkope kopieën kunnen dat niet, wat er ook op de doos staat.

| Dongle | Ervaring |
|---|---|
| Vgate iCar Pro | Getest, werkt goed via BLE en Classic |
| Vgate iCar Pro BT 3.0 | Werkt via Classic, volgens een eigenaar |
| Veepeak OBDCheck BLE | Werkt sinds beta.2, volgens een eigenaar |
| Vgate vLinker MC+ | Werkt, volgens een eigenaar van een i-MiEV en een C-Zero |
| Vgate iCar 2 | Werkt, volgens een eigenaar van een iOn uit 2019. Er zijn verschillende uitvoeringen |
| OBDLink LX | Werkt, volgens een eigenaar. Alleen via Classic SPP |
| OBDLink MX+ | Nog niet getest met TripletDash |
| Blauwe "ELM327 mini" | Het exemplaar dat wij testten werkt **niet** |
| Wifi-dongles | Werken niet: de app verbindt alleen via Bluetooth |

{shots adapter-bad "Een dongle die het niet kan"}

Met **Dongle testen** op de verbindingspagina weet je het binnen een halve minuut. Zet eerst het contact aan. Is de dongle geschikt, dan zoekt de app daarna ook de beste snelheid.

- **Geschikt**: alles werkt en de app verbindt meteen.
- **Beperkt**: de tekst vertelt wat wel en niet werkt.
- **Ongeschikt**: deze dongle kan deze auto niet uitlezen.
- **De auto stuurt niets**: zet het contact aan en test opnieuw.

### Snelheid van je dongle {#speed}

Verbind je een dongle die de app nog niet kent, dan vraagt hij of je hem wilt testen. Blijf stilstaan met het contact aan. De app gaat in ongeveer een minuut stap voor stap sneller, kiest de hoogste snelheid die betrouwbaar blijft en laat een kort rapport zien.

De app onthoudt dit per dongle, ook na een update. BLE en Classic worden apart getest, omdat ze niet even snel zijn. Gaat het later toch eens mis, dan gaat hij vanzelf een stapje terug. Opnieuw testen kan altijd met **Dongle testen**.

## Het dashboard {#dashboard}

{shots dashboard "Rijden met navigatie" | radio "Op een autoradio"}

Bovenaan zie je de stand van de keuzehendel, de verbinding en de spanning van de 12V-accu. Daaronder:

- **Snelheid en vermogen.** De ring vult zich naar de ene kant als je vermogen gebruikt en naar de andere als je energie terugwint.
- **Haal ik het?** Met een route zie je hoeveel lading er bij aankomst over is. Zonder route tik je, als de auto in P staat, op **Afstand invullen**. Tijdens het rijden telt de app zelf af. Loopt er nog een route in OsmAnd, tik dan eerst op **Navigatie stoppen**.
- **Lading en bereik.** Het grote getal is het bereik van de auto zelf. "Eigen verbruik" is berekend uit je laatste ritten.
- **De auto** met verlichting, richtingaanwijzers, remlichten en stuurstand.
- **Klimaat, verbruik en rit.** Het verbruik is het gemiddelde over de laatste 5 km, ook van je vorige rit. Klimaat kun je alleen bekijken, niet bedienen. Verwarming en airco werken pas als de auto op READY staat.
- **Muziek.** Vorige, pauze, volgende, volume en dempen. Bij **Instellingen → Muziek** kies je zelf welke muziek- of radio-app opent. Titels van Spotify komen vanzelf als Spotify dat uitzendt. Voor titels van andere apps vraagt Android toegang tot meldingen; dat staat uit tot jij het aanzet. Doen de volumeknoppen niets op jouw radio, zet ze dan uit.
- **Meer gegevens** opent kaarten met de fijnere details.

Bij **Instellingen** kun je alles uitzetten of verplaatsen.

### Waarschuwingen {#warnings}

Vanaf ongeveer 8 km/u waarschuwt de app als je **gordel** los is, als er een **deur of de achterklep** open staat en als de **gevarenlichten** nog aan staan. Tik op de melding om hem te sluiten. De gordel en de deur komen uit de berichten van de auto en zijn getest op een i-MiEV uit 2011. Vertrouw altijd op de lampjes van de auto zelf.

Elke melding kun je apart uitzetten bij **Instellingen → Meldingen en lampjes**. Daar staan ook de lampjes voor de ruitenwissers en de achterruitverwarming.

- **Handrem staat nog aan** terwijl je rijdt. Deze blijft altijd aan.
- **Verlichting staat nog aan** nadat je hebt geparkeerd.
- **12V-accu is laag**: zet het contact uit of start naar READY.
- **Accu is erg warm** of **koud**. Rijd dan rustig, en wacht met snelladen als hij heet is.

Tik op een waarschuwing om hem te sluiten.

## De accu {#battery}

{shots battery "Temperatuur per module" | cells "Spanning per cel"}

De accu heeft twaalf modules. Tik er een aan om de sensoren en cellen te zien. Wat afwijkt, krijgt een oranje markering.

De tekst onder **Celspanning** geeft een snel oordeel, op basis van het verschil tussen de laagste en de hoogste cel:

| Verschil | Oordeel |
|---|---|
| tot 30 mV | Goed |
| 30 tot 80 mV | Houd het in de gaten en kijk nog eens na volledig laden |
| meer dan 80 mV | Laat er beter naar kijken |

Beoordeel dit **als de auto stilstaat**. Onder belasting zakken zwakke cellen verder weg. De app geeft dan geen oordeel. Eén meting zegt weinig. Dezelfde cel die telkens opvalt, zegt meer.

**Capaciteit door de tijd** bewaart één keer per maand wat de auto doorgeeft. Met een extra accumodule kan dit een vast getal zijn dat niets zegt over veroudering.

!!! Op de accu staat meer dan 300 volt. De app helpt je kijken, niet repareren. Laat werk aan de accu over aan iemand die bevoegd is voor hoogspanning.

## Laden {#charging}

{shots charging "Tijden per stap" | charging-details "Vermogen en details" | charging-radio "Op een autoradio"}

Als het laden begint, opent het laadscherm vanzelf. Bij gewoon laden mag het **contact uit blijven**.

- **Hoelang het nog duurt** en hoe laat het klaar is, per 10%, op basis van het huidige vermogen. Aan het eind gaat laden vaak langzamer, dus zie het als een schatting.
- **Erbij geladen** in deze beurt, in kWh en procenten. De **kosten** verschijnen zodra je bij **Meer → Ritten** je stroomprijs invult.
- **Bereik erbij per uur** en een grafiek van het vermogen.
- **Seintje bij** geeft een geluid bij het percentage dat je kiest. De app moet open blijven en het toestel wakker.
- **Meer details** toont de netspanning, de lader, de temperatuur daarvan en het geschatte verlies.

De app **kan het laden niet stoppen**. Ga je zelf terug naar het Dashboard, dan laat de app je daar. Snelladen (CHAdeMO) is nog niet getest.

## Ritten {#trips}

{shots trips "Laatste ritten"}

**Meer → Ritten** bewaart elke rit en laadbeurt zolang de app verbonden is. Na een pauze van een kwartier begint een nieuwe rit. Vul hier je stroomprijs in om kosten te zien. De energie wordt aan de accu gemeten, dus de meter thuis geeft iets meer aan.

## Navigatie {#navigation}

TripletDash werkt samen met **OsmAnd**, een gratis navigatie-app met kaarten die ook zonder internet werken.

1. Installeer OsmAnd uit de Play Store of F-Droid en download daarin de kaart van je land.
2. Open OsmAnd één keer en sta locatie toe.
3. Tik in TripletDash op **Toestaan** in het navigatieblok. OsmAnd vraagt één keer toestemming: zet zoeken, locatie en navigatie aan.
4. Tik op **Zoek**, typ een adres, kies een resultaat en tik op **Start**.

Je kunt **Thuis** en **Werk** bewaren. Een adres typen kan alleen als je stilstaat. Valt een route weg, dan haal je hem terug met **Hervat route**.

**Onze menubalk over de kaart** zet een knop op de kaart om terug te gaan. Android vraagt daarvoor om "weergeven over andere apps" toe te staan.

Gebruik je liever een andere navigatie-app? Zet het navigatieblok dan uit bij Instellingen.

## Foutcodes {#faults}

{shots faults "Uitslag per module" | faults-clear "Voor het wissen"}

### Uitlezen

1. Zet de auto in **P**, handrem aan, **laadkabel los** en contact aan. READY is niet nodig.
2. Open **Diagnose** en tik op **Foutcodes uitlezen**. Dat kan een minuut duren.
3. Tik op een module voor de codes en de **Uitleg**.

- **Geen foutcodes**: de module gaf antwoord en heeft niets opgeslagen.
- **Geen antwoord – toestand onbekend**: de module zei niets. Dat komt vaak voor. Het betekent niet dat er een storing is, maar ook niet dat alles goed is. Storingen van de lader staan bijvoorbeeld in de EV-ECU.
- **Nu aanwezig** of **opgeslagen**: of de storing er op dit moment is.

Sommige codes zijn onschuldig, zoals een ontbrekend bericht van iets dat jouw auto nooit heeft gehad. De app zegt dat er dan bij.

### Wissen

Wissen repareert niets. Een storing die er nog is, komt terug. De app bewaart eerst een rapport, vraagt om bevestiging, wist één module en leest die opnieuw uit. Remmen, stuurbekrachtiging en de celmodules kun je niet wissen. De airbags worden helemaal niet uitgelezen.

!!! Wis nooit zomaar een code over hoogspanning, isolatie of de accu. Laat hem eerst nakijken.

**Foutcode opzoeken** werkt ook zonder auto.

## Uiterlijk en instellingen {#settings}

{shots look-light "Licht" | look-eighties "Jaren 80" | look-future "Futuristisch" | look-classic "Klassiek"}

Alles staat bij **Meer → Instellingen**.

- **Uiterlijk**: Modern in drie kleuren, Jaren 80, Futuristisch en Klassiek. Het app-icoon kan meeveranderen.
- **Wat wil je zien?** Zet uit wat je niet gebruikt. De rest ververst dan ook iets sneller.
- **Eenheden**: kilometers of mijlen, °C of °F.
- **Het dashboard van de auto toont** km of mijlen: alleen voor het bereik. Klopt het bereik duidelijk niet, kies dan de andere.
- **Snelheid gelijk maken aan de teller**: normaal 0.
- **Nachtstand**: uit, altijd, of als het dimlicht brandt.
- **Kleur van de auto**, de volgorde van de kaarten en het scherm aan laten.

De **taal** staat op de verbindingspagina. Je kunt kiezen uit 29 talen.

## Op een autoradio {#radio}

{shots settings-radio "Instellingen voor een autoradio"}

1. Installeer de app op dezelfde manier op de radio, bijvoorbeeld vanaf een USB-stick.
2. Koppel de dongle in de Bluetooth-instellingen van de radio en verbind via **Classic SPP**. Lukt dat niet, probeer dan BLE.
3. Zet bij **Instellingen → Verbinden en autoradio** aan: **Openen als de autoradio start**. Gaat de radio alleen in slaapstand, zet dan ook **Openen als het scherm aangaat** aan.
4. Android vraagt of de app zelf naar voren mag komen. Staat er "toegang geweigerd"? Open **App-info**, tik op de drie puntjes, kies **Beperkte instellingen toestaan** en probeer het opnieuw.

Sommige radio's hebben zelf een lijst met apps die mogen starten. Zet TripletDash daar aan. Ziet de app er vreemd uit, werk dan [Android System WebView](https://play.google.com/store/apps/details?id=com.google.android.webview) bij via de Play Store. Vindt de radio de dongle niet via BLE, gebruik dan Classic SPP.

## Reservekopie {#backup}

**Instellingen → Reservekopie → Kopie maken** bewaart ritten, laadbeurten, instellingen en opgeslagen adressen in één bestand. Jij kiest waar het naartoe gaat. Met **Kopie terugzetten** lees je het weer in, ook op een ander toestel. De dongle zit er niet bij.

In het bestand staan je thuis- en werkadres. Zet het dus niet openbaar online.

## Als iets niet werkt {#problems}

| Wat je ziet | Wat je kunt doen |
|---|---|
| De dongle staat niet in de lijst | Staan contact en Bluetooth aan en is er toestemming? Koppel hem dan in Android en probeer Classic SPP |
| Hij verbindt, maar er komen geen getallen | Draai de sleutel naar **ON**, niet naar ACC. Sluit andere apps die de dongle gebruiken. Doe **Dongle testen** |
| Het werkte en nu niet meer | Haal de dongle eruit, wacht tien seconden en steek hem er weer in |
| Classic verbindt niet | Sluit de app op je andere telefoon of radio: de dongle kan maar één verbinding tegelijk aan. Haal hem tien seconden uit de auto en koppel hem opnieuw in Android. BLE is net zo goed |
| Hij stopt na tien minuten | De auto slaapt. De app verbreekt dan expres de verbinding om de 12V-accu te sparen |
| De schermen blijven leeg | Werk **Android System WebView** bij in de Play Store |
| Na een update werkt er iets niet meer | Ga [terug naar de vorige versie](#previous) en meld het ons |
| Alles gaat traag | Doe **Dongle testen**, dan kiest de app opnieuw de beste snelheid. Zet onderdelen uit die je niet gebruikt |
| Het bereik klopt helemaal niet | Instellingen → Eenheden → het dashboard van de auto |
| De resterende kWh klopt niet | Controleer de capaciteit op de verbindingspagina |
| Geen geluid bij het laadseintje | De app moet open zijn en het mediavolume aan |
| OsmAnd antwoordt niet | Open OsmAnd één keer en ga terug |

Staat de auto lang stil? Haal de dongle er dan uit. Hij verbruikt altijd een beetje stroom.

### Hulp vragen {#help}

Open **Meer → Verbinding**, schrijf bij **Hulp bij problemen** wat er gebeurde en tik op **Logbestand delen**. Doe dit **terwijl het misgaat** of vlak daarna. Stuur het naar [tripletdash@proton.me](mailto:tripletdash@proton.me). Zonder log kan het via de pagina [Probleem melden]({{report}}). Vermeld graag je auto, het bouwjaar, de dongle en je toestel.

In het log staan technische gegevens en soms de kilometerstand. Er staan geen locatie, contacten of adressen in en het chassisnummer wordt weggelaten. Kijk het even door voordat je het openbaar plaatst. De app bewaart op je toestel één regel per minuut, tot 25 uur terug. **Wis ritten en laadbeurten** op de pagina Ritten wist die ook.

Met **Analyseren** maakt de app zelf een rapport van het log, met een kort oordeel en uitleg bij fouten. Met **Ander logbestand openen** kan dat ook met het log van iemand anders. Alles gebeurt op je eigen toestel. De app herkent alleen bekende problemen.

## Techniek voor liefhebbers {#live}

**Meer → Techniek** toont ruwe signalen met een grafiek en de formule. Voor dagelijks gebruik heb je dit niet nodig. Wat elk bericht betekent, staat in de Engelstalige [signalenlijst]({{repo}}/blob/main/docs/SIGNALS.md).

## Privacy {#privacy}

De app gaat **alleen online als jij naar updates zoekt** en dat bevestigt. Hij haalt dan de lijst met versies op bij GitHub. Er gaan geen gegevens van je auto, ritten of telefoon mee; GitHub ziet wel je internetadres, net als bij deze website. Er is geen account, geen reclame en geen statistiek, en er wordt niets vanzelf verstuurd. Ritten, adressen en instellingen blijven op je toestel totdat je zelf een bestand deelt.

Deze website plaatst geen cookies en laadt niets van andere bedrijven. Hij staat bij GitHub. Voor je bezoek en je download geldt daar de privacyverklaring van GitHub.
