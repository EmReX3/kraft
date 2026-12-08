<p align="center">
  <img src="docs/hero.jpg" alt="Kraft template — hero with the ink drop" width="100%">
</p>

<h1 align="center">Kraft</h1>

<p align="center">
  A free, multilingual website template for local service businesses.<br>
  Plain HTML, CSS and JavaScript. No build step, no framework, no tracking.
</p>

<p align="center">
  <a href="https://emrex3.github.io/kraft/"><b>Live demo</b></a> ·
  <a href="https://github.com/EmReX3/kraft/archive/refs/heads/main.zip"><b>Download ZIP</b></a> ·
  <a href="#customize-it-in-10-minutes">Customize</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-1F3A6E?style=flat-square" alt="MIT license">
  <img src="https://img.shields.io/badge/languages-BS%20%C2%B7%20EN%20%C2%B7%20DE-1F3A6E?style=flat-square" alt="Bosnian, English, German">
  <img src="https://img.shields.io/badge/build%20step-none-A9782F?style=flat-square" alt="No build step">
</p>

---

Kraft is made for the businesses that get booked by phone and WhatsApp: repair and maintenance services, salons, workshops, cleaners, tradespeople. Swap the texts, set your phone number, upload it — done.

## What's inside

- **Three languages** — Bosnian, English and German, switchable without reloading. The choice is remembered, and `?lang=de` links straight to a language.
- **Work-order form** — sends through [FormSubmit](https://formsubmit.co) (free, no account) or [EmailJS](https://www.emailjs.com), with validation, a spam trap and a stamp when the order arrives.
- **WhatsApp** — a floating button, plus "Send via WhatsApp" that turns the filled-in form into a ready-to-send message.
- **Price list, process, FAQ** — the sections local customers actually look for.
- **Three.js ink drop** — a slow, liquid hero animation that follows the pointer. It pauses off screen, renders a still frame for visitors who prefer reduced motion, and falls back to an SVG when WebGL isn't available.
- **Privacy-friendly** — fonts and Three.js are bundled locally. No Google Fonts, no CDN, no cookies, no analytics. Handy if you're in the EU.
- **Accessible and responsive** — keyboard focus, labelled fields, a skip link, sensible contrast, and a layout tested from 375 px phones to wide desktops.

<p align="center">
  <img src="docs/prices.jpg" alt="Price list section" width="49%">
  <img src="docs/order.jpg" alt="Work-order form with the received stamp" width="49%">
</p>

## Customize it in 10 minutes

1. **Download** the [ZIP](https://github.com/EmReX3/kraft/archive/refs/heads/main.zip) (or *Use this template* on GitHub) and unzip it.
2. **Open `js/config.js`** and set your phone, email, address and WhatsApp number.
3. **Open `js/i18n.js`** and replace the texts. Each language is one block; the keys match the `data-i18n` attributes in `index.html`.
4. **Change the name** "Kraft & Co." in `index.html` (logo, footer, `<title>`) and in the stamp.
5. **Connect the form** (below), then upload the folder to your hosting.

To preview locally, run any static server in the folder — the ink drop uses JavaScript modules, which browsers won't load from `file://`:

```bash
npx serve .
# or
python -m http.server 8000
```

### Connect the form

In `js/config.js`, set `formProvider`:

| Value | What happens | Setup |
|---|---|---|
| `"demo"` | Nothing is sent; the form just shows the success state. | — |
| `"formsubmit"` | Orders arrive in your inbox. | Put your email in `formsubmit.email`. The first submission sends you a confirmation link — click it once. |
| `"emailjs"` | Orders go through your EmailJS template. | Fill in `publicKey`, `serviceId`, `templateId`. The template receives `name`, `phone`, `email`, `service`, `date`, `message`, `ticket`. |

### Change the look

Colors, fonts and spacing are CSS variables at the top of `css/style.css`. The ink drop's colors are at the top of `js/ink.js`.

### Add a language

Copy one block in `js/i18n.js`, translate it, and add a button to the switcher in `index.html`:

```html
<button type="button" data-lang="hr" aria-pressed="false">HR</button>
```

## Publish

- **cPanel / any shared hosting** — upload the folder contents to `public_html`.
- **GitHub Pages** — push to a repository, then *Settings → Pages → Deploy from branch → `main` / root*.
- **Netlify, Cloudflare Pages, Vercel** — drag and drop the folder; there is nothing to build.

## Files

```
index.html          page structure
css/style.css       design tokens and all styles
css/fonts.css       self-hosted fonts
js/config.js        your contact details and form settings   ← start here
js/i18n.js          all texts in BS / EN / DE                ← and here
js/main.js          language switch, menu, form, WhatsApp
js/ink.js           the Three.js ink drop
vendor/             Three.js (MIT)
assets/             fonts (OFL), favicon, social preview image
```

<details>
<summary><b>🇧🇦 Ukratko na bosanskom</b></summary>

<br>

Kraft je besplatan template za lokalne servise i male biznise: tri jezika (BS/EN/DE), cjenovnik, forma u obliku radnog naloga, WhatsApp i animirani Three.js hero. Nema buildanja ni frameworka.

1. Skini ZIP i raspakuj ga.
2. U `js/config.js` upiši svoj telefon, email, adresu i WhatsApp broj.
3. U `js/i18n.js` promijeni tekstove.
4. Poveži formu (`formsubmit` ili `emailjs`) i uploadaj folder na hosting (npr. u `public_html` na cPanelu).

</details>

<details>
<summary><b>🇩🇪 Kurz auf Deutsch</b></summary>

<br>

Kraft ist ein kostenloses Template für lokale Dienstleister und kleine Betriebe: drei Sprachen (BS/EN/DE), Preisliste, Formular im Stil eines Auftragsscheins, WhatsApp und ein animierter Three.js-Hero. Kein Build, kein Framework, keine externen Schriftarten.

1. ZIP herunterladen und entpacken.
2. In `js/config.js` Telefon, E-Mail, Adresse und WhatsApp-Nummer eintragen.
3. In `js/i18n.js` die Texte anpassen.
4. Formular verbinden (`formsubmit` oder `emailjs`) und den Ordner auf den Webspace hochladen.

</details>

## License

[MIT](LICENSE) — use it for yourself or for clients, commercially or not. Keep the copyright notice in the code; a link back is appreciated but not required.

Made by [EMREX](https://github.com/EmReX3) · [emrex.xyz](https://emrex.xyz)
