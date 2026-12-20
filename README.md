# Kalantra

Website for **Kalantra**, an upcoming AI-powered creative intelligence platform for image, video, audio, voice and music creation, with an AI assistant called Tantra. Kalantra is coming soon.

Live site: [Kalantra – All-in-One AI Creative Intelligence Platform](https://kalantra-website.onrender.com/)

## Pages

| URL | What it is |
| --- | --- |
| `/` | Home: logo entry, tagline, About, Capabilities, Who it is for, Tantra reveal, FAQ, Early access, Contact |
| `/about/` | About Kalantra, vision, planned capabilities, team |
| `/use-cases/` | Who Kalantra is for, one section per audience |
| `/careers/` | Careers and general application form |
| `/contact/` | Contact form and team contacts |
| `/insights/` | Blog placeholder with 5 categories (set to `noindex` until articles exist) |
| `/privacy/` | Privacy Policy (draft, please review before launch) |
| `/404.html` | Custom not-found page |

## Project structure

```
index.html          Home page
style.css           All styles (black and gold theme)
script.js           Scroll animation, Tantra section, forms
about/ use-cases/ careers/ contact/ insights/ privacy/   One index.html each (clean URLs)
404.html            Not-found page
assets/             Emblem (WebP), social preview image, logo
robots.txt          Crawler rules
sitemap.xml         Pages for Google
docs/               SEO checklist and blog article template
```

It is a plain static site. There is no build step and no dependencies.

## Run locally

Open a terminal in this folder and run:

```
python -m http.server 5500
```

Then open `http://localhost:5500` in a browser. Use a local server rather than double-clicking `index.html`, because the sub-pages need it.

## Forms

The contact, early access and careers forms open the visitor's email app with the message addressed to the team. Nothing is sent until the visitor presses send.

To receive submissions directly instead, set a form service URL in `script.js`:

- `ENDPOINTS` (early access and careers forms)
- `FORM_ENDPOINT` (contact form)

## Tantra section

Tantra is introduced by a scroll-driven reveal: a glowing aperture opens, a light wave crosses the screen and the letters of TANTRA appear. It is built with a canvas in `script.js` (the Tantra block) and the `.tantra-*` styles in `style.css`. It is a visual introduction only. There is no command box or AI endpoint on the site yet.

## SEO

The site includes a title and description, canonical URLs, Open Graph and Twitter cards, JSON-LD (Organization, WebSite, FAQ, About, Contact), a sitemap and robots.txt.

Steps that need outside access, such as Google Search Console and Analytics, are listed in [`docs/SEO-CHECKLIST.md`](docs/SEO-CHECKLIST.md). To publish a blog article, start from [`docs/ARTICLE-TEMPLATE.html`](docs/ARTICLE-TEMPLATE.html).

## Before launch

- Review the Privacy Policy.
- Replace placeholder content as real information is ready (team photos, story, open positions).
- Verify the site in Google Search Console and submit `sitemap.xml`.
- Set a launch date in the FAQ and in the FAQ structured data only once it is announced.

## Contact

- Dhanyasi Prem Sagar: dhanyasipremsagar@gmail.com
- Navneet Raj: navneetrajraghuvanshi@gmail.com

© Kalantra. All rights reserved.
