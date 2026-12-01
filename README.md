# Chatbot Embed Tester

A small website for testing the chatbot embed code on Dev, Staging and Production.
Paste an embed code (or just a campaign code), and the chatbot loads on the page so you can check it works.

**Live site:** `https://<your-site>.netlify.app` ← replace with the real Netlify link

No install needed. Open the link in Chrome (or any modern browser).

---

## For testers

### Test a chatbot
1. Open the site.
2. Choose the **Environment**: Dev, Staging or Production.
3. Optionally give it a **Name** (e.g. "Spring campaign").
4. Paste one of these into the big box:
   - the full embed code from the chatbot admin, e.g.
     ```html
     <script src="https://cx-messaging-embedded-chatbot.adhkistaging.com/chatbot.js"
             data-embed-token="YOUR-TOKEN"></script>
     ```
   - or just the campaign code / token, e.g. `AbC123xYz` (Dev and Staging only; see notes below)
5. Click **Save & load chatbot**.
6. The page reloads and the chatbot appears, usually bottom-right.
   The box at the top shows what is loaded and whether the script loaded:
   - **Script loaded ✔**: the chatbot script was downloaded.
   - **Script failed to load ✖**: wrong URL, network problem, or the script is blocked.

### Saved embeds
Everything you save is listed under **Dev**, **Staging** and **Production**, separately.
Each saved embed has:
- **Load**: switch the page to that chatbot.
- **Copy link**: copy a link that opens the site with that chatbot already loaded.
- **Delete**: remove it from your list.

The one currently loaded is highlighted and marked **ACTIVE**. Click **Unload** at the top to remove the chatbot from the page.

### Share a chatbot with someone
Click **Copy link** and send it. The link looks like:
```
https://<your-site>.netlify.app/?code=YOUR-TOKEN&env=staging
```
Anyone who opens it sees that chatbot straight away. The link never changes, so it can be bookmarked.

### Good to know
- **Your saved list is only in your browser.** Other people don't see it, and it's gone if you clear browser data or use a private window. Use **Copy link** to share.
- **Campaign code alone only works for Dev and Staging.** For Production, paste the full `<script>` tag.
- **"Script loaded ✔" means the script downloaded**, not that the chatbot works. Always check the chatbot actually opens and replies.

### Troubleshooting
| What you see | What to do |
|---|---|
| Script loaded ✔ but no chatbot | Press **F12 → Console** and look for red errors. The chatbot provider may not accept the token from this site's domain; ask them to allow the Netlify domain. Also double-check the token. |
| Script failed to load ✖ | Check the `src` URL in the pasted code is correct and opens in the browser. |
| "Paste a full &lt;script&gt; tag, or a campaign code" | The pasted text isn't a `<script>` tag or a plain code. Copy the embed code again. |
| "No Production script URL is set" | Paste the full `<script>` tag for Production instead of just the code. |
| Shared link says "not loaded" | The link was edited or uses a script from a site that isn't allowed. Copy the link again from **Copy link**. |
| Saved list is empty | Different browser, private window, or browser data was cleared. Add the embed again. |

---

## For maintainers

### Deploy on Netlify (one time)
1. netlify.com → **Add new site → Import from Git → GitHub** → pick this repo.
2. Build command: *empty*. Publish directory: `/`. Click **Deploy**.
3. Optional: **Site settings → Change site name** for a nicer link (e.g. `embed-tester.netlify.app`). Renaming breaks the old link.
4. Every push to `main` redeploys automatically. The link stays the same.

Then put the real link at the top of this README.

### Run locally
Open `index.html` with VS Code **Live Server** (right-click → *Open with Live Server*) or any static server.
Don't open it as a `file://` path.

### Configuration (top of `index.html`)
- `ENV_SRC`: chatbot script URL per environment, used when only a campaign code is pasted.
  Production is empty because its URL isn't known yet. Add it there.
- `LINK_HOST_OK`: which script hosts shared links may load (currently `*.adhkistaging.com`).
  Add the Production host here too, or Production share links won't load.
  This stops someone crafting a link that loads a script from an arbitrary site.

### Files
| File | What it is |
|---|---|
| `index.html` | The test website (everything is in this one file). |
| `manifest.json`, `popup.html`, `popup.js`, `background.js` | Optional Chrome extension that injects the embed into real Dev/Staging/Production sites. See `HANDOVER.md`. |
| `HANDOVER.md` | Details on the Chrome extension. |

### Known limitations / possible next steps
- Saved lists are per browser. A shared team list would need a small backend (e.g. Netlify Functions + a store).
- Only checks that the script loaded, not that the chatbot rendered.
