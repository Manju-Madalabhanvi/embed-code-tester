# Embed Code Tester – Handover

A Chrome extension for QA testers to verify a chatbot **embed code** on Dev, Staging and Production links, using a saved **campaign code**.

---

## 0. Quick start: test website (no extension, no server)
`index.html` is a static page, so it runs on Netlify or any static host.

**Deploy on Netlify:** Add new site → Import from GitHub → pick this repo. Build command: empty. Publish directory: `/`. Every push to `main` redeploys.

**Run locally:** open `index.html` with VS Code Live Server (or any static server). Use a server, not `file://`.

**Use it:**
1. Pick the environment (Dev / Staging / Production), optionally a name.
2. Paste the full `<script>` embed tag, or just the campaign code, and click **Save & load chatbot**.
3. The page reloads with that `<script>` tag added to `<head>`; the chatbot appears bottom-right.
4. Saved embeds are listed per environment, with **Load**, **Copy link** and **Delete**.
5. **Copy link** gives `…/?code=TOKEN&env=staging`; anyone opening it gets that chatbot loaded directly.

Notes:
- Saved embeds live in each tester's browser (`localStorage`), not shared between people. Share with **Copy link**.
- A campaign code alone uses the per-environment script URL in `ENV_SRC` at the top of `index.html`. Production's URL is not set yet: paste the full tag, or add it there.
- Shared links only load scripts from hosts allowed by `LINK_HOST_OK` (`*.adhkistaging.com`). Add the production host there.
- The chatbot provider may only accept the token from approved domains: the Netlify domain may need to be allowed on their side.

## 1. Purpose
QA needs to confirm that the chatbot embed script loads correctly, with the right campaign code, on each environment. This tool lets a tester:
- Save a campaign code and the embed script URL template.
- Keep a list of Dev / Staging / Production links.
- Filter the list by environment.
- Click a link to open it in a new tab, inject the embed script into that real page, and see a pass/fail badge.

## 2. Features
| Feature | Details |
|---|---|
| Campaign code input + Save | Stored in `localStorage` (key: `campaign`) |
| Embed script URL template | Use `{{CODE}}` as the placeholder. Stored in `localStorage` (key: `template`) |
| Link list | Add URL + environment. Stored in `localStorage` (key: `links`) |
| Filter | All / Dev / Staging / Production |
| Inject on select | Opens the link in a new tab, then injects the script into the page (`world: "MAIN"`) |
| Result badge | `OK` (green) = script loaded, `ERR` (red) = failed to load or inject |

## 3. Project structure
```
embed-code-tester/
├── manifest.json     # Extension config (Manifest V3)
├── popup.html        # Popup UI
├── popup.js          # UI logic + localStorage
├── background.js     # Opens tab and injects the script
├── index.html        # Test website (static, Netlify-ready): saved embeds per environment
└── HANDOVER.md       # This file
```

## 4. How it works
1. Tester saves the campaign code and the embed URL template, e.g.
   `https://YOUR-CHATBOT-PROVIDER/widget.js?campaign={{CODE}}`
2. Tester adds links and tags each as Dev, Staging or Production.
3. Clicking a link: `popup.js` replaces `{{CODE}}` with the campaign code and sends a message to `background.js`.
4. `background.js` opens the link in a new tab, waits for the page to finish loading, then injects a `<script src="...">` tag into the page.
5. The script's `onload` / `onerror` result sets the badge to `OK` / `ERR`.

## 5. Setup
1. Clone the repo.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the project folder.
5. Pin the extension from the puzzle-piece icon.
6. After editing any file, click the refresh icon on the extension card.

## 6. How to use
1. Open the extension popup.
2. Enter the embed script URL template (with `{{CODE}}`) and the campaign code. Click **Save**.
3. Enter a URL, choose an environment, and click **Add link**.
4. Use the **Filter** dropdown to narrow the list.
5. Click a link. A new tab opens and the embed is injected.
6. Check the badge, and open DevTools (Console and Network) on that tab to verify behaviour.

## 7. Configuration to confirm (TODO)
- [ ] Replace `YOUR-CHATBOT-PROVIDER/widget.js` with the real embed script URL.
- [ ] Confirm how the campaign code is passed: as a URL parameter (supported now) or as a config object, e.g. `window.bot = { campaign: "..." }` (needs a small change in `background.js`).
- [ ] Confirm whether Dev, Staging and Production use different widget URLs (would need a per-environment template).

## 8. Known limitations and troubleshooting
| Symptom | Likely cause |
|---|---|
| Badge shows `ERR` | Wrong script URL, network or CORS issue, or the site's Content-Security-Policy blocks the chatbot domain. Check the tab's Console. |
| Nothing happens on `chrome://` pages or the Chrome Web Store | Chrome blocks extensions there. |
| `OK` but no chatbot visible | The script loaded but the widget did not render. Check the Console for widget errors, or the campaign code. |
| Saved data missing | `localStorage` was cleared, or the extension was reinstalled from a different folder. |

Note: `OK` only means the script file loaded, not that the chatbot UI rendered correctly.

## 9. Future improvements
- Re-inject on the current tab without opening a new one.
- Detect that the widget actually rendered (check for its DOM element or global).
- Per-environment embed templates and campaign codes.
- Delete / edit links, and prevent duplicates.
- Import / export links as JSON for sharing across the team.
- Capture and display console errors in the popup.
