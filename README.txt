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
