const $ = (id) => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let links = read("links", []);
$("embed").value = read("embed", "");

// Turn pasted HTML into [{ attrs, text }] for every <script> in it.
function parseScripts(html) {
  return [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("script")]
    .map(s => ({
      attrs: Object.fromEntries([...s.attributes].map(a => [a.name, a.value])),
      text: s.textContent
    }));
}

$("saveEmbed").onclick = () => {
  const embed = $("embed").value.trim();
  if (!parseScripts(embed).length) return alert("Paste a <script> tag");
  write("embed", embed);
  $("status").textContent = "Saved ✔";
  // Also write it into index.html via the local server (node server.js).
  fetch("http://localhost:8787/embed", { method: "POST", body: embed })
    .then(r => { if (!r.ok) throw 0; $("status").textContent = "Saved ✔ + written to index.html"; })
    .catch(() => { $("status").textContent = "Saved ✔ (index.html not updated: run node server.js)"; });
};

// Save + reload the active tab with the embed code injected.
$("runHere").onclick = async () => {
  $("saveEmbed").onclick();
  const scripts = parseScripts($("embed").value);
  if (!scripts.length) return; // saveEmbed already alerted
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https?:/.test(tab.url || "")) return alert("Open your project website in this tab first, then click the extension icon.");
  chrome.runtime.sendMessage({ type: "TEST_TAB", tabId: tab.id, scripts });
  window.close();
};

$("addLink").onclick = () => {
  const url = $("url").value.trim();
  try { new URL(url); } catch { return alert("Enter a valid URL"); }
  links.push({ id: Date.now(), url, env: $("env").value });
  write("links", links);
  $("url").value = "";
  render();
};

$("filter").onchange = render;

function render() {
  const f = $("filter").value;
  $("list").innerHTML = "";
  links.filter(l => f === "all" || l.env === f).forEach(l => {
    const li = document.createElement("li");
    const tag = document.createElement("span");
    tag.className = "tag " + l.env;
    tag.textContent = l.env;
    li.append(tag, l.url);
    li.onclick = () => test(l);
    $("list").appendChild(li);
  });
}

function test(link) {
  const scripts = parseScripts(read("embed", ""));
  if (!scripts.length) return alert("Save the embed code first");
  chrome.runtime.sendMessage({ type: "TEST_LINK", url: link.url, scripts });
}

render();
