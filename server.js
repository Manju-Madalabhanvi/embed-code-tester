// Serves index.html on http://localhost:8787. POST /embed writes the embed code
// (full <script> tag, or just a campaign code) into index.html between the
// EMBED START / EMBED END markers.
// Run: node server.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "index.html");
const PORT = 8787; // not 5500: VS Code Live Server uses that and can't save files
const SCRIPT_SRC = "https://cx-messaging-embedded-chatbot.adhkistaging.com/chatbot.js";
const MARKERS = /<!-- EMBED START -->[\s\S]*?<!-- EMBED END -->/;
const ALLOWED = (o) => o === `http://localhost:${PORT}` || o === `http://127.0.0.1:${PORT}` || o.startsWith("chrome-extension://");

// Full <script> tag passes through; a bare campaign code becomes the standard tag.
function toTag(input) {
  if (/<script[\s>]/i.test(input)) return input;
  if (/^[\w-]+$/.test(input)) return `<script src="${SCRIPT_SRC}" data-embed-token="${input}"></script>`;
  return null;
}

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/embed") {
    const origin = req.headers.origin || "";
    // Only this page or the extension may write the file, not any random website.
    if (!ALLOWED(origin)) { res.writeHead(403); return res.end("Forbidden"); }
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const tag = toTag(body.trim());
      if (!tag) { res.writeHead(400); return res.end("Paste a <script> tag or a campaign code (letters, numbers, - or _)"); }
      const html = fs.readFileSync(FILE, "utf8");
      fs.writeFileSync(FILE, html.replace(MARKERS, () => `<!-- EMBED START -->\n  ${tag}\n  <!-- EMBED END -->`));
      res.writeHead(200, { "Access-Control-Allow-Origin": origin });
      res.end("ok");
    });
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html", "Cache-Control": "no-store" });
  res.end(fs.readFileSync(FILE));
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}`));
