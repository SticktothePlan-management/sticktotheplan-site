# Stick to the Plan — website

Website van de band op **www.sticktotheplan.band**: statisch, tweetalig (EN/NL), gehost op GitHub Pages, te beheren met Pages CMS.

| Pagina | Adres | Voor wie |
|---|---|---|
| Startpagina | www.sticktotheplan.band | fans; staat in het menu en op socials |
| Persmap (EPK) | www.sticktotheplan.band/epk | bookers; alleen via een link in mails, niet gelinkt vanaf de site |
| Technische rider | www.sticktotheplan.band/rider | geluidstechnici; alleen via een directe link |
| Beheer | www.sticktotheplan.band/admin | de band (stuurt door naar Pages CMS) |

---

## 1. Inloggen in het beheer

1. Ga naar **www.sticktotheplan.band/admin** (of app.pagescms.org).
2. Log in met het **GitHub-account van de band** (SticktothePlan-management). Zet op dat account tweestapsverificatie aan.
3. Kies de repository **sticktotheplan-site**. Je ziet drie onderdelen:
   - **Startpagina** — alle blokken van de homepage, ook de merchwinkel;
   - **EPK (persmap)** — de blokken van /epk;
   - **Rider** — de inhoud van de technische rider (geldt voor /epk én /rider) en de blokken van /rider.

Elke keer **Opslaan** maakt een nieuwe versie in GitHub. Na 1 à 3 minuten staat de wijziging live. Ververs de pagina of gebruik een privévenster als je het niet meteen ziet.

## 2. Blokken beheren

Een pagina bestaat uit **blokken** die over de achtergrondfoto schuiven. In het beheer zie je ze als lijst onder **Blokken**.

| Wat | Hoe |
|---|---|
| Volgorde wijzigen | blok verslepen in de lijst |
| Tijdelijk verbergen | **Zichtbaar op de site** uitzetten (blijft bewaard) |
| Weggooien | blok verwijderen (komt alleen terug via een oude versie) |
| Nieuw blok | **+ toevoegen** en een soort kiezen |
| In het menu | **In het menu** aanzetten en **Menutekst (EN/NL)** invullen |
| Menu-item geel | **Menu-item geel laten oplichten** aanzetten (bv. Contact) |
| Kleur | **Kleur blok** (zwart, geel, cyaan, blauw) en **Kleur schaduwrand** |

**Anker:** elk blok heeft een kort, uniek woord zonder spaties (bv. `merch`). Dat komt in de link: www.sticktotheplan.band/#merch. Twee blokken met hetzelfde anker werkt niet.

**Accentkleur in koppen:** zet woorden tussen sterretjes: `Caught *on camera*`.

**Teksten** staan steeds dubbel: **(EN)** en **(NL)**. Bezoekers zien de taal van hun browser en kunnen wisselen met de vlaggetjes. Laat je NL leeg, dan verschijnt de Engelse tekst.

### Soorten blokken

| Soort | Waarvoor |
|---|---|
| Opening | logo, tagline, intro, knoppen, sociale links (per link aan/uit) |
| Shows (Bandsintown) | komende shows, automatisch uit Bandsintown (artiest-ID `id_15632059`) |
| Tekstblok | nieuws of aankondiging: kop, tekst, optioneel afbeelding en knop |
| Quotes | persquotes met bron |
| Muziek (hoezen) | releases met hoes, jaar en link (bv. Spotify) |
| Video's (YouTube) | één of meer video's; plak de YouTube-link |
| Gigs (met foto's) | optredens met datum, podium, plaats en 2–4 foto's |
| Merch (winkel) | artikelen, winkelwagen, verzending en betaallink (zie §4) |
| Nieuwsbrief (aanmelden) | inschrijf- en uitschrijfformulier (zie §5b) |
| Nieuwsbrief-archief | lijst van verstuurde nieuwsbrieven (zie §5b) |
| Contact | kop, tekst, e-mailadres en knoptekst |
| Paginakop, Bio, Rider | alleen zinvol op de EPK en de riderpagina |

### Gedeelde blokken (gigs, muziek, quotes)
De blokken **Been there, played that** (gigs), **Spin these** (muziek) en **Word on the street** (quotes) staan maar één keer in het beheer: **Gedeelde blokken (startpagina + EPK)**. Pas je daar iets aan, zoals een gig, foto of single, dan is het op de startpagina én de EPK bijgewerkt.
- Op de pagina zelf staat zo'n blok als **Gedeeld blok**. Daar kies je alleen per pagina: zichtbaar of niet, in het menu of niet en de menutekst.
- Het **Anker** (`gigs`, `music`, `press`) in Gedeelde blokken niet wijzigen: daaraan herkent de pagina welk blok ze moet tonen.
- Een gedeeld blok toevoegen aan een pagina: Blok toevoegen → Gedeeld blok → kies welk.
- De rider deelt zijn inhoud al tussen EPK en riderpagina (Rider → Inhoud technische rider).

## 3. Veelvoorkomende klussen

**Nieuw optreden met foto's**
Startpagina → Gigs → Optredens → **+**. Vul datum (bv. `11.09.2026`), podium en plaats in en upload 2–4 foto's. Staande foto's (4:5) van maximaal ±1500 px breed werken het best; zware telefoonfoto's maken de site traag. Zet de fotograaf erbij als dat is afgesproken (bv. in Plaats: `Wateringen · foto's Ben Kruijt`). De nieuwste optredens zet je bovenaan.

**Nieuw optreden aankondigen**
Zet het in **Bandsintown**. Het Shows-blok neemt het vanzelf over; op de site hoef je niets te doen.

**Nieuwe single**
Startpagina → Muziek → Releases → **+**: titel, jaar, hoes (vierkant) en de Spotify-link van het nummer. Versleep hem naar voren.

**Nieuwe video**
Startpagina → Video's → **+**: plak de YouTube-link, vul titel en onderschrift in. Video's laden pas als iemand op play drukt (privacyvriendelijk).

**Rider gewijzigd**
Rider → Inhoud technische rider: upload de nieuwe pdf bij **Rider-pdf** (geef hem een naam met datum) en pas **Kanalen**, **Aandachtspunten** en eventueel de **Stageplot** aan. Dit verandert tegelijk op /epk en /rider. De pdf staat niet gekoppeld aan de Drive: na een wijziging altijd opnieuw uploaden.

## 4. Merchwinkel

Startpagina → **Merch (winkel)**. Het blok staat uit zolang de artikelen voorbeelden (mockups) zijn.

**Artikelen** — per artikel:
- **Tonen** (aan/uit), **Code** (kort en uniek, bv. `tshirt-zwart`; niet meer wijzigen), **Naam**, **Prijs** (bv. `25,00`);
- **Voorraad** — `0` = uitverkocht. De site telt niet zelf af: pas dit na elke verkoop aan;
- **Foto's** — de eerste is de hoofdfoto; bezoekers kunnen erop klikken om te vergroten;
- **Omschrijving (EN/NL)**, **Maten** (leeg laten als er geen maten zijn), **Past door de brievenbus**, optioneel een **YouTube-video**.

**Verzendwijzen** — naam, kosten (`0` = gratis), **Adres nodig**, en **Alleen als alles door de brievenbus past** (dan verschijnt die optie alleen als elk artikel in de winkelwagen door de brievenbus past).

**Bestellen en betalen** — er is geen webshop-server:
1. De klant kiest artikelen, maat, aantal en verzendwijze en vult naam, e-mail en (bij verzending) adres in.
2. **Bestelling versturen** opent een kant-en-klare mail met ordernummer (bv. `STTP-261223-K4QZ`), alle regels en het totaal, aan het adres bij **Bestellingen naar dit e-mailadres**.
3. Daarna ziet de klant een knop naar de **Betaallink** (ING-betaalverzoek of Tikkie met open bedrag) met het bedrag en het ordernummer.
4. Jullie controleren de betaling, versturen of geven het af bij een optreden, en passen de voorraad aan.

Let op: betaallinks kunnen na een tijd verlopen. Zet dan een nieuwe link in het beheer.

## 5. Voorvertonen vóór je iets aanzet

Zet een blok klaar met **Zichtbaar op de site** uit en sla op. Open daarna:

- **www.sticktotheplan.band/?preview** (startpagina)
- **www.sticktotheplan.band/epk/?preview** (EPK)

Je ziet de site zoals bezoekers hem zien, plus alle verborgen blokken met een roze gestippelde rand en het label *Verborgen blok*. Alles werkt, ook de winkelwagen. Tevreden? Zet het vinkje aan. Dit is geen beveiliging: wie het ?preview-adres kent, ziet de verborgen blokken ook.

## 5b. Nieuwsbrief

Inschrijven, uitschrijven, versturen en het archief lopen via een Google Apps Script in het bandaccount, vast aan de Sheet **Nieuwsbrief STTP**. De volledige installatie en het versturen staan in [`apps-script/HANDLEIDING.md`](apps-script/HANDLEIDING.md). Kort:

- **Blokken:** *Nieuwsbrief (aanmelden)* en *Nieuwsbrief-archief*. Beide hebben het veld **Webapp-adres (Apps Script)** nodig (eindigt op `/exec`).
- **Versturen:** Gmail-concept in het bandaccount met onderwerp `[Nieuwsbrief] …` (typ `{{naam}}` voor de voornaam van elk lid; zonder naam wordt het "Stick to the Plan-fan") → Sheet → menu **Nieuwsbrief** → *Testmail naar mezelf* → *Versturen naar alle leden*. De mail krijgt automatisch de huisstijl en een persoonlijke uitschrijflink; daarna staat hij in het archiefblok.
- **Leden** staan in de Sheet (tab Leden) en, na bevestiging, in Google Contacten met label **Nieuwsbrief**.

## 6. Iets misgegaan?

- Elke opslag is een versie. Op github.com → deze repository → **Commits** zie je alle wijzigingen; Claude (in het STTP-project) kan een eerdere versie terugzetten.
- **Actions** in GitHub laat per versie zien of de site goed is bijgewerkt (groen) of niet (rood).
- Grotere wijzigingen (nieuwe soort blok, opmaak, nieuwe pagina's): vraag het in de STTP-chat aan Claude.

---

## Technisch (voor wie verder bouwt)

- `index.html`, `epk/index.html`, `rider/index.html` — pagina's; de blokken worden door `assets/blocks.js` uit `content/*.json` opgebouwd.
- `content/home.json`, `content/epk.json`, `content/rider.json` — alle inhoud (bewerkt via Pages CMS, ingesteld in `.pages.yml`).
- `assets/site.js` — taal, menu, soepel scrollen, carrousels, foto's bladeren, YouTube-knop, voorvertoning.
- `assets/merch.js` — productvenster, vergroten, winkelwagen (bewaard in de browser), bestellen.
- `assets/newsletter.js` — aanmeld-/afmeldformulier en archieflijst; `apps-script/` — de code van het nieuwsbriefscript (wordt in Google geplakt, niet door de site gebruikt).
- `assets/text.js` — vaste teksten (menu, voettekst, EPK-kop) in EN/NL.
- `assets/site.css` — opmaak; kleuren: geel `#FFE600`, cyaan `#00E5FF`, blauw `#2D6BFF`, inkt `#0A0A0A`.
- Lettertypes Anton en Inter staan lokaal (geen Google Fonts). Bandsintown laadt zijn eigen widget-script.
- Versienummer `?v=…` achter site.css en de .js-bestanden in de html-pagina's: verhoog dat bij elke wijziging in die bestanden, anders kan een browser de oude versie uit zijn geheugen blijven gebruiken.
- Bezoekersstatistieken: Cloudflare Web Analytics (zonder cookies), script onderaan elke pagina. Cijfers bekijken: dash.cloudflare.com met het bandaccount → Web Analytics. Tip: geef links een kenmerk mee (`?ref=insta`, `?ref=nieuwsbrief`, `?ref=booking`) om per kanaal te zien wat het oplevert.
- Hosting: GitHub Pages vanaf `main`, eigen domein via `CNAME`; DNS bij Zonnet.
