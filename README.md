# Rectify (web)

Two questions, answered: was this written by a human, and is any of it borrowed.

A lean web rebuild of [Rectify](https://github.com/yashahire/rectify) with the rewriting and grammar features intentionally removed. **AI authorship detection + plagiarism check, nothing else.**

**Live:** https://rectify.yashahire.com

## What it does

- **AI authorship detection** — Anthropic Claude renders a verdict (`human` / `mixed` / `ai`) with a probability score and concrete signals.
- **Plagiarism check** — distinct phrases from the sample are queried against DuckDuckGo's Instant Answer API; matches are surfaced with similarity scores.

## What it does not do

No grammar suggestions. No tone rewriting. No "Smart Review". No file uploads. No accounts. Two probes, two verdicts, one page.

## Stack

- React 19 · TypeScript · Vite 6
- Tailwind CSS v4 (CSS-native theme via `@theme`)
- Zustand (state, `apiKey` persisted to localStorage)
- Anthropic SDK (browser, `dangerouslyAllowBrowser: true`)
- Cloudflare Pages Functions (`functions/api/detect.ts`) for the shared-key proxy

## Two backends

| Mode | Path | Cost | Limits |
|---|---|---|---|
| **BYOK** | browser → Anthropic directly | user pays own usage | none |
| **Shared** | browser → `/api/detect` → Anthropic | site owner pays | 5/IP/day, 8000 char input |

The frontend uses BYOK if a key is stored, otherwise falls back to the shared key. When the shared quota is exhausted, the UI prompts the user to add their own key.

## Run locally

```bash
npm install
npm run dev
# http://localhost:5180
```

The shared-key path (`/api/detect`) requires Cloudflare Pages dev simulation:

```bash
npx wrangler pages dev -- npm run dev
```

…with `ANTHROPIC_API_KEY` and a `RATE_LIMIT_KV` namespace bound. For pure BYOK testing, the dev server alone is enough.

## Deploy

Pushing to GitHub auto-deploys via the Cloudflare Pages GitHub integration once the project is connected. Manual deploy:

```bash
npm run build
wrangler pages deploy dist --project-name=rectify --branch=main
```

After deployment, configure in Cloudflare dashboard → Pages → `rectify` → Settings → Environment variables / KV bindings:

- `ANTHROPIC_API_KEY` — secret, owner's Anthropic key
- `RATE_LIMIT_KV` — KV namespace binding, used for per-IP daily counters

## Privacy

The text you paste is sent to:

- Anthropic (always — that's how detection works)
- DuckDuckGo (always — that's how plagiarism works)
- This site's server **only** when you're using the shared key (BYOK skips the server entirely)

This site keeps no transcripts, no analytics on the text, no logs of what you paste.

## License

MIT — built by [Yash Ahire](https://yashahire.com).
