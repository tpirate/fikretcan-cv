# Fikret Can Gürbüz — CV

Personal CV website with a Gemini-powered chatbot that answers questions about the CV.

- `cv.json` — single source of truth for the page and the bot
- `server.js` — Express server, serves `public/` and `POST /api/chat`
- `public/` — static dark/minimal frontend

## Run locally
```bash
echo "GEMINI_API_KEY=..." > .env
npm install
npm run dev   # http://localhost:3000
```

## Env vars
| Name | Required | Default |
|---|---|---|
| `GEMINI_API_KEY` | yes | — |
| `GEMINI_MODELS` | no | `gemini-3.8-flash,gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite` (fallback order) |

Deployed on Render (Node web service: `npm install` / `npm start`).
