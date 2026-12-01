chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "TEST_LINK") {
    // Open blank first so the listener is in place before the real page commits.
    chrome.tabs.create({ url: "about:blank" }, (tab) =>
      injectOnNextLoad(tab.id, msg.scripts, () => chrome.tabs.update(tab.id, { url: msg.url })));
  }
  if (msg.type === "TEST_TAB") {
    injectOnNextLoad(msg.tabId, msg.scripts, () => chrome.tabs.reload(msg.tabId));
  }
});

// Inject as soon as the tab's next page commits, so the tags behave like they're in index.html.
function injectOnNextLoad(tabId, scripts, go) {
  const listener = (d) => {
    if (d.tabId !== tabId || d.frameId !== 0 || d.url === "about:blank") return;
    chrome.webNavigation.onCommitted.removeListener(listener);
    inject(tabId, scripts);
  };
  chrome.webNavigation.onCommitted.addListener(listener);
  go();
}

async function inject(tabId, scripts) {
  let ok = false;
  try {
    const [res] = await chrome.scripting.executeScript({
      target: { tabId },
      world: "MAIN",            // run in the page itself, like a real embed
      injectImmediately: true,  // document_start: tags are in place before the page's own HTML, like in index.html
      args: [scripts],
      func: async (scripts) => {
        for (const { attrs, text } of scripts) {
          const s = document.createElement("script");
          for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v); // src, data-embed-token, etc.
          const parent = document.head || document.documentElement;
          if (!attrs.src) { s.textContent = text; parent.appendChild(s); continue; } // inline script
          const loaded = await new Promise((resolve) => {
            s.onload = () => resolve(true);
            s.onerror = () => resolve(false);
            parent.appendChild(s);
          });
          if (!loaded) return false;
        }
        return true;
      }
    });
    ok = res.result === true;
  } catch (e) { /* e.g. restricted page */ }

  chrome.action.setBadgeBackgroundColor({ tabId, color: ok ? "#2e7d32" : "#c62828" });
  chrome.action.setBadgeText({ tabId, text: ok ? "OK" : "ERR" });
}
