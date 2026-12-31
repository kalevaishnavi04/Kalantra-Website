KALANTRA — Supreme Superintelligence

A responsive, animated static landing-page concept.

Files:
- index.html: page structure and copy
- style.css: black-and-gold visual system, responsive layout and animations
- script.js: reveal-on-scroll and mobile navigation
- assets/kalantra-logo.webp: supplied Kalantra logo

To preview: open index.html in a browser.
To publish: upload the complete folder to a static host such as GitHub Pages, Netlify or Vercel.

Notes:
- This is a frontend design prototype; no backend, forms, authentication or AI APIs are connected.
- The contact CTA currently opens an email draft to hello@kalantra.ai. Confirm the official contact email before publishing.
- The six capability descriptions are introductory website copy based on the project areas discussed; confirm final wording with the team.

v2 changes: transparent emblem (assets/kalantra-emblem.png), scrolling capability marquee, scroll progress bar, sticky header that darkens on scroll, focus styles and reduced-motion support.
Run: python -m http.server 5500, then open http://localhost:5500

v3: gold particle-network background that reacts to the cursor; contact form (name, phone, message). Set FORM_ENDPOINT in script.js to receive messages directly; otherwise the form opens the visitor's email app.

v4: minimal redesign.
- Entry: big Kalantra emblem + brand name; on scroll the logo zooms out and the tagline zooms in (pinned scroll scene, see script.js).
- Section 2 (capabilities) removed, plus the marquee, vision/approach sections and the contact form. One tagline replaces them: "Beyond Intelligence. Beyond Imagination. Welcome to Kalantra."
- Coming Soon section at the end with animated letter-by-letter text, glow wave and loading bar.
- "Let's connect" now opens an email to hello@kalantra.ai (confirm the address before publishing).

v4.1: "Speak. It answers." section between the tagline and Coming Soon. A command triggers a gold vortex ritual and the answer fades in word by word. The engine is never named on the page.
- To connect the real thing, set MAGIC_ENDPOINT in script.js to a URL on your own server. It receives POST {"command": "..."} and returns {"text": "..."}. Keep API keys and provider details on that server.
- While MAGIC_ENDPOINT is empty, the page shows four placeholder lines (not real answers). Connect the endpoint before launch.

v4.2: contact.html added (Dhanyasi Prem Sagar, Navneet Raj) with email and copy buttons. The header Contact button now opens it.

v4.3: contact block (both emails, Email + Copy buttons) added at the bottom of the main page; header Contact button scrolls to it. contact.html is still included.

v4.4: inquiry form (name, phone number, message) in the bottom contact block and on contact.html. Set FORM_ENDPOINT in script.js to receive messages directly; otherwise the visitor's email app opens with the message addressed to both contacts.

v5: SEO release.
- index.html: SEO title and description, canonical, Open Graph, Twitter Card, JSON-LD (Organization, WebSite, FAQPage), one H1, semantic sections.
- New sections: About, AI Creative Capabilities, Who Is Kalantra For, Upcoming Plans, FAQ. Tantra section now has its heading.
- Clean URLs: /contact/ and /insights/ (the old contact.html is replaced by contact/index.html).
- robots.txt, sitemap.xml, favicons, 1200x630 social image, optimized WebP emblem (about 120 KB instead of 570 KB).
- /insights/ is a noindex placeholder with the 5 blog categories until real articles exist.
- docs/SEO-CHECKLIST.md lists the steps that need Google Search Console, Analytics and hosting access.
- To run locally: python -m http.server 5500 inside this folder, then open http://localhost:5500

v6: more company pages.
- New pages: /about/, /use-cases/, /careers/, /privacy/, and a custom 404.html. Early access (waitlist) section added to the homepage.
- Forms: contact, early access and careers all open the visitor's email app addressed to both contacts. To receive them directly instead, set FORM_ENDPOINT / ENDPOINTS in script.js.
- The Privacy Policy is a plain draft. Please have it reviewed before launch.
- Careers shows "no open positions" until you add real jobs. About has no story text or team photos yet because none were provided.

v7: removed the Plans and Coming soon sections (and all links to them). Rewrote the page copy in a more descriptive voice. Wording is still careful: everything is described as planned, and no launch date is stated.

v8: built on the founder's updated code. His scroll-driven TANTRA reveal (aperture, light wave, title letters), smoother scroll and blue/gold particles are kept exactly as he wrote them. On top: SEO head, About, Capabilities, Use cases, FAQ, Waitlist, Careers, Privacy, 404. The Vercel analytics line was removed (this site runs on Render).

v9: redesign. Centred navigation, new hero with the single early access form, unified Platform section, 3D cards, scroll motion, Career page with resume upload and a small Node server (server/), Lens and Logic footer, Privacy Policy and Ask Tantra box removed. See README.md.
