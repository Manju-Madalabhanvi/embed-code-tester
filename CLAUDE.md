# CLAUDE.md

Chatbot embed tester for QA. Two independent parts, no build step, no dependencies.

## Parts
- `index.html`: the test website (main product). Static, one file, deployed on Netlify (publish dir `/`, no build command). Testers paste a chatbot `<script>` embed tag or a campaign code, tag it Dev/Staging/Production, and the page loads the chatbot.
- `manifest.json`, `popup.html`, `popup.js`, `background.js`: optional Chrome extension (MV3) that injects the embed into real Dev/Staging/Production sites. Details in `HANDOVER.md`.
- `README.md`: tester + maintainer guide. `HANDOVER.md`: extension handover.

## How index.html works
- Inline `<script>` in `<head>` runs before the body: picks the active embed (`?code=` share link wins, else `localStorage.active`), then appends the `<script>` tags to `<head>` with all pasted attributes (`src`, `data-embed-token`, ...). It must stay in `<head>` so the chatbot loads like a real embed (before DOMContentLoaded/load).
- Second script at the end of `<body>`: UI (add form, per-environment lists, Load / Copy link / Delete, Unload).
- Storage: `localStorage` keys `embeds` (array of `{id, env, name, input}`) and `active` (id). Per browser only; no backend.
- Switching chatbot = set `active` + reload. Chatbots can't be cleanly unloaded in place.

## Config (top of index.html)
- `ENV_SRC`: script URL per env, used when only a campaign code is pasted. Dev = `cx-messaging-embedded-chatbot.dev.adhkistaging.com`, Staging = `cx-messaging-embedded-chatbot.adhkistaging.com`, Production unknown (empty).
- `LINK_HOST_OK`: hosts that share links (`?code=&env=&src=`) may load. Security boundary: anyone can craft a link, so never loosen it to arbitrary hosts. Pasted input is trusted (the tester typed it); URL params are not.

## Rules
- Never commit a real embed token. Use `YOUR-EMBED-TOKEN` as placeholder.
- No server. Netlify is static; don't reintroduce `server.js` or anything that writes files.
- Keep it one static file, no framework, no npm dependencies.
- Build DOM with `textContent` / `createElement`, never `innerHTML` with user input.
- Wrap `localStorage` access in try/catch (the `store` helper does this).
- Port 5500 is VS Code Live Server on this machine. Use another port for ad-hoc servers.

## Testing
No test suite. Check in headless Chrome against a local static server, e.g.:
```bash
node -e "const h=require('http'),f=require('fs');h.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(f.readFileSync('index.html'))}).listen(8799)" &
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --virtual-time-budget=3000 \
  --dump-dom "http://localhost:8799/?code=ABC123&env=staging" | grep -o 'data-embed-token="[^"]*"\|id="state">[^<]*'
```
Expect the injected `<script ... data-embed-token="ABC123">` and `Script loaded ✔`. A share link with `&src=https://evil.test/x.js` must show "Shared link not loaded".

## Repo
GitHub: https://github.com/Manju-Madalabhanvi/embed-code-tester (branch `main`; pushes redeploy Netlify).
