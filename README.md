# Kalantra

Website for **Kalantra**, an upcoming AI-powered creative intelligence platform for image, video, audio, voice and music creation, with an AI assistant called Tantra. Kalantra is a Lens and Logic company. Kalantra is coming soon.

Live site: [Kalantra – All-in-One AI Creative Intelligence Platform](https://kalantra-website.onrender.com/)

## Pages

| URL | What it is |
| --- | --- |
| `/` | Home: welcome and early access, Our Vision, Platform, Explore Studios, how it works, Creative Ecosystem, TANTRA animation, FAQ, Contact |
| `/about/` | Our Vision and the team |
| `/use-cases/` | Creative Ecosystem: who Kalantra is for |
| `/careers/` | Career page and job application form with resume upload |
| `/contact/` | Contact form and team contacts |
| `/capabilities/*/` | One page for each studio |
| `/faq/`, `/insights/` | Questions and articles |
| `/404.html` | Custom not-found page |

## Project structure

```
index.html          Home page
style.css           All styles (black, gold and royal blue)
script.js           Navigation, scroll motion, TANTRA animation, studio previews, forms
careers.js          Job application form
server/             Node server that serves the site and receives applications
assets/             Emblem, social images, team photos
docs/               SEO checklist and blog article template
```

No build step and no dependencies.

## Run locally

```
npm start        # http://localhost:5500, job applications work (Node 20 or newer)
npm test         # server tests
```

`python -m http.server 5500` still serves the pages, but it cannot receive job applications.

## Forms

**Job applications** are sent to `server/server.js`. See [`server/README.md`](server/README.md) to make this work on the live site.

**Contact and early access** open the visitor's email app with the message addressed to the team. To receive them directly, set `FORM_ENDPOINT` (contact) and `ENDPOINTS` (early access) in `script.js`.

## Waiting on the team

- The company address is written directly into each page's footer (`.footer-address`).
- Official social media URLs: LinkedIn is set. Add Instagram, X and YouTube in `COMPANY` at the top of `script.js`; until then those buttons say the link has not been added. Icons: Font Awesome Free (CC BY 4.0).
- Videos and images. The TANTRA section has a commented media slot in `index.html`.
- HR system endpoint and credentials.
- The Privacy Policy was removed on the team's instruction. Decide on a privacy notice before collecting applications on the live site.

## Tantra section

Tantra is introduced by a scroll-driven reveal: a glowing aperture opens, a light wave crosses the screen and the letters of TANTRA appear. It is built with a canvas in `script.js` (the Tantra block) and the `.tantra-*` styles in `style.css`. It is a visual introduction only. There is no command box or AI endpoint on the site yet.

## SEO

The site includes a title and description, canonical URLs, Open Graph and Twitter cards, JSON-LD (Organization, WebSite, FAQ, About, Contact), a sitemap and robots.txt.

Steps that need outside access, such as Google Search Console and Analytics, are listed in [`docs/SEO-CHECKLIST.md`](docs/SEO-CHECKLIST.md). To publish a blog article, start from [`docs/ARTICLE-TEMPLATE.html`](docs/ARTICLE-TEMPLATE.html).

## Before launch

- Fill in the items under "Waiting on the team".
- Verify the site in Google Search Console and submit `sitemap.xml`.
- Set a launch date in the FAQ and FAQ structured data only once it is announced.

## Contact

- Dhanyasi Prem Sagar: dhanyasipremsagar@gmail.com
- Navneet Raj: navneetrajraghuvanshi@gmail.com

© Kalantra. All rights reserved.
