# Stick to the Plan — website

Statische site voor www.sticktotheplan.band (GitHub Pages).

- `index.html` — landingspagina voor fans (EN/NL, taal via knop of browser)
- `epk/index.html` — press kit + technische rider; alleen via directe link, niet gelinkt vanaf de landingspagina
- `assets/text.js` — alle teksten in het Engels en Nederlands
- `assets/site.css`, `assets/site.js` — opmaak en gedrag
- `assets/img/` — logo, hoezen, gig-foto's, achtergrond

Video's laden pas na een klik, via youtube-nocookie. Lettertypes (Anton, Inter, SIL OFL) staan lokaal, zonder Google Fonts.

## Beheer (Pages CMS)

- De blokken van de startpagina staan in `content/home.json` en worden door `assets/blocks.js` op de pagina gezet.
- Bewerken: ga naar www.sticktotheplan.band/admin (of app.pagescms.org), log in met het GitHub-account van de band en kies deze repository → *Startpagina*.
- Wat je daar kunt aanpassen, staat in `.pages.yml`.
- Elke opslag is een nieuwe versie (commit); de site staat binnen een paar minuten bij.
