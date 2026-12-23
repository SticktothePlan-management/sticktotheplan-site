# Nieuwsbrief Stick to the Plan — installeren en gebruiken

Het nieuwsbriefsysteem draait als Google Apps Script in het **bandaccount** (sticktotheplan.management@gmail.com), vast aan een Google Sheet. De site praat met dat script.

```
Site (formulier) ──► Apps Script ──► Sheet "Nieuwsbrief STTP" (leden, archief)
                         │         ├─► Gmail (bevestiging, nieuwsbrieven, vanaf het bandadres)
                         │         ├─► Google Contacten (label "Nieuwsbrief")
                         │         └─► Drive-map "Nieuwsbrief-archief" (verstuurde nieuwsbrieven, afbeeldingen)
Site (archiefblok) ◄─────┘
```

## A. Eenmalig installeren (± 15 minuten, op de laptop)

1. Log in bij Google met het **bandaccount**.
2. Ga naar Google Drive → **Nieuw → Google Spreadsheets**. Noem de Sheet **Nieuwsbrief STTP**.
3. In de Sheet: **Extensies → Apps Script**. Noem het project bovenaan ook **Nieuwsbrief STTP**.
4. Vervang alles in **Code.gs** door de inhoud van het bestand `Code.gs`.
5. Klik links op het tandwiel (**Projectinstellingen**) en vink aan: **Manifestbestand appsscript.json weergeven in editor**. Ga terug naar de editor, open **appsscript.json** en vervang de inhoud door die van het bestand `appsscript.json`. (Daarmee staat de People API voor Contacten aan.)
6. Klik op **Opslaan** (schijfje).
7. Ga terug naar de Sheet en ververs de pagina. Bovenin verschijnt het menu **Nieuwsbrief**. Kies **Nieuwsbrief → 1. Opzetten (eenmalig)**.
   - Google vraagt toestemming voor Gmail, Contacten, Drive en Sheets. Omdat het jullie eigen script is, toont Google een waarschuwing: kies **Geavanceerd → Ga naar Nieuwsbrief STTP (niet veilig)** en daarna **Toestaan**. Dit is normaal voor een eigen script.
   - Er komen twee tabbladen (**Leden**, **Archief**), een Drive-map **Nieuwsbrief-archief** en een label **Nieuwsbrief** in Contacten.
8. Terug in Apps Script: **Implementeren → Nieuwe implementatie**.
   - Type (tandwiel): **Web-app**
   - Beschrijving: `Nieuwsbrief`
   - Uitvoeren als: **Ik (sticktotheplan.management@gmail.com)**
   - Wie heeft toegang: **Iedereen**
   - Klik **Implementeren** en kopieer de **web-app-URL** (eindigt op `/exec`).
9. Plak die URL in **Pages CMS → Startpagina** bij het veld **Webapp-adres (Apps Script)** van de blokken **Nieuwsbrief (aanmelden)** en **Nieuwsbrief-archief**, en sla op.
10. Test via **www.sticktotheplan.band/?preview**: schrijf je in met je eigen adres, klik op de bevestigingslink in de mail en kijk of je in de Sheet op **actief** staat en in Contacten het label **Nieuwsbrief** hebt.
11. Werkt het? Zet in Pages CMS bij beide blokken **Zichtbaar op de site** aan (en eventueel **In het menu**).

## B. Een nieuwsbrief versturen

1. Open **Gmail van het bandaccount** → **Opstellen**.
2. Onderwerp: begin met **[Nieuwsbrief]**, bijvoorbeeld `[Nieuwsbrief] Releaseparty videoclip`. Alles na [Nieuwsbrief] wordt de titel.
3. Schrijf je tekst. Vet, cursief, links en foto's mogen: plak of sleep de foto in de tekst (Gmail: Foto invoegen → Inline), niet als bijlage. De foto gaat in de mail zelf mee en komt voor het archief op de site in de Drive-map Nieuwsbrief-archief. Typ **{{naam}}** waar de voornaam moet komen, bijvoorbeeld `Hoi {{naam}},`. Elk lid krijgt zijn eigen voornaam; wie geen naam opgaf krijgt "Stick to the Plan-fan". In de testmail staat "Michiel", in het archief op de site "Stick to the Plan-fan".
   Links naar www.sticktotheplan.band (in het logo, de voettekst én links die je zelf in de tekst zet) krijgen automatisch `?ref=nieuwsbrief`, zodat je in Cloudflare Web Analytics ziet hoeveel bezoek de nieuwsbrief oplevert.
   Andere invulvelden: **{{nummer}}** (nummer van deze nieuwsbrief, bv. `[Nieuwsbrief] #{{nummer}} Releaseparty`) en **{{datum}}** (verzenddatum, bv. "23 december 2026"). In de testmail staat het nummer dat de volgende echte nieuwsbrief krijgt. **Vul geen ontvangers in.** Sluit het venster: het concept wordt bewaard.
4. Open de Sheet **Nieuwsbrief STTP** → **Nieuwsbrief → 2. Testmail naar mezelf**. De testmail komt **niet** in het archief en niet bij de leden; je kunt hem zo vaak sturen als je wilt. Een automatische Gmail-handtekening in het concept haalt het script er zelf uit. Je krijgt de nieuwsbrief in de huisstijl: logo bovenaan, je tekst in een wit kader met gele schaduw, links naar socials en een uitschrijflink onderaan.
5. Goed? **Nieuwsbrief → 3. Versturen naar alle leden**. Het script stuurt hem naar elk bevestigd lid apart, met een eigen uitschrijflink. Niemand ziet andermans adres.
6. De nieuwsbrief verschijnt automatisch in het archiefblok op de site (zonder persoonlijke gegevens). Verwijder daarna het concept in Gmail.
7. **Nummering opnieuw laten beginnen** (bijv. na een proefverzending naar alleen jezelf): verwijder in tab **Archief** de regels en in de Drive-map Nieuwsbrief-archief de html-bestanden. Het volgende nummer is altijd het hoogste nummer in de tab Archief plus 1; is de tab leeg, dan begint het bij 1.
8. **Een nieuwsbrief uit het archief halen:** zet in de Sheet, tab **Archief**, in de kolom **status** het woord `verborgen` (in plaats van `verstuurd`). Hij verdwijnt dan van de site en de link werkt niet meer. Definitief weg: verwijder ook de regel en het html-bestand in de Drive-map Nieuwsbrief-archief. Naar de leden verstuurde mails blijven natuurlijk in hun inbox.

Gmail heeft een daglimiet voor mail vanuit een script (bij een gewoon Gmail-account ongeveer 100 ontvangers per dag [controleren]). Is de limiet bereikt, dan meldt het script hoeveel er weg zijn. Kies de volgende dag opnieuw **Versturen**: het gaat verder waar het stopte.

## C. Leden en privacy

- Inschrijven gaat met **bevestiging per mail** (dubbele opt-in). Pas na de klik staat iemand op **actief** en in Contacten.
- **Uitschrijven** kan via de link in elke nieuwsbrief, of via **Uitschrijven?** in het formulier op de site (dan komt er een mail met een uitschrijflink). Het script zet de status op **uitgeschreven** en haalt het adres uit het label.
- De tab **Leden** bevat persoonsgegevens: deel de Sheet niet verder dan nodig. Verwijdert iemand op verzoek al zijn gegevens? Verwijder dan de regel in de Sheet en het contact.
- Het label **Nieuwsbrief** in Contacten is een overzicht. Gebruik het niet als ontvanger in een gewone Gmail-mail: dan ziet iedereen elkaars adres en ontbreekt de uitschrijflink.

## D. Later iets aanpassen

Na een wijziging in de code: **Implementeren → Implementaties beheren → potlood → Versie: Nieuwe versie → Implementeren**. De web-app-URL blijft gelijk. Welke code erin staat zie je bovenaan Code.gs (CODEVERSIE) en in de melding na een testmail; de versieteller van Implementeren loopt los daarvan.
