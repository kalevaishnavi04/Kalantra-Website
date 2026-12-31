# Kalantra server

Serves the website, receives job applications from `/careers/` and answers the KALANTRA AI Assistant. No dependencies, Node 20 or newer.

```
npm start
```

## What happens to an application

Each one is saved in its own folder, outside the website folder, readable only by the server's user:

```
<DATA_DIR>/KAL-20261230-1A2B3C4D5E/
    application.json    applicant details, resume checksum, HR status
    resume.pdf          or .doc / .docx
```

Nothing is publicly downloadable. The server checks every field, the file extension, the file's first bytes and the 5 MB limit, and limits each address to 5 attempts per 10 minutes. It does not scan for viruses, so scan resumes before opening them.

## Settings (environment variables)

| Name | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5500` | Port to listen on |
| `DATA_DIR` | `../kalantra-applications` | Where applications are stored. Must be outside the website folder |
| `TRUST_PROXY` | off | Set to `1` behind a hosting proxy, so the rate limit sees the visitor's address |
| `ALLOWED_ORIGINS` | none | Only if the website is on another address than this server, for example `https://www.kalantra.com` |
| `RATE_LIMIT` | `5` | Attempts per address per 10 minutes |

## Turning it on for the live site (Render)

A static site cannot receive applications. Until this server is running, the form tells applicants that nothing was sent and offers email instead.

1. Create a **Web Service** from this repository. Build command `npm install`, start command `npm start`.
2. Add a **persistent disk** (needs a paid instance), mounted for example at `/var/data`.
3. Set `DATA_DIR=/var/data/applications` and `TRUST_PROXY=1`.

Without the disk, applications are **lost** at every redeploy or restart.

To keep the current static site and run this server separately, set `ALLOWED_ORIGINS` on the server, and change `data-endpoint` in `careers/index.html` to the server's full `https://.../api/applications` address.

## AI assistant

The chat button is on every page. It works in one of two ways:

- **Built-in answers** (now): approved text from `assistant-kb.js`, matched in the browser. No key, no cost. The chat says that live AI is not connected.
- **Live AI**: set `ANTHROPIC_API_KEY` on this server. Questions go to `/api/chat`, which calls the Claude API with the approved information. The key never reaches the browser.

| Name | Default | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | none | Required for live AI. Create it in the Claude Console and add it in the host's secret settings, never in the code |
| `ASSISTANT_MODEL` | `claude-haiku-5-5` | Model used |
| `ASSISTANT_RATE_LIMIT` | `20` | Messages per visitor address per 10 minutes |
| `ASSISTANT_DAILY_LIMIT` | `500` | Messages per day for all visitors, to cap cost |

Each live answer is billed by the provider, so also set a spending limit in the Console. The daily count resets if the server restarts. Messages are not stored or logged by this server; they are sent to the AI provider to produce the answer. If the website is on a different address from this server, set `ALLOWED_ORIGINS` and change `data-endpoint` on the `assistant.js` tag of each page.

## HR integration

Not connected. `hr.js` is the single place to add it. It needs the HR system's endpoint, authentication method and expected data format.
