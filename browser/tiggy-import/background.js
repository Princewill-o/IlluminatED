// A user click grants access to one tab. No persistent access to campus sites.
chrome.action.onClicked.addListener(async (tab) => {
  const badge = (text) => chrome.action.setBadgeText({ tabId: tab.id, text });
  try {
    if (!tab.url?.startsWith("https://")) throw Error();
    await badge("");
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["campus.js"],
    });
  } catch {
    await badge("!");
  }
});
const dashboards = new Map();
chrome.runtime.onConnect.addListener((port) => {
  const url = new URL(port.sender.url);
  if (
    port.name === "dashboard" &&
    ["https://www.illumed.co.uk", "https://illumed.co.uk"].includes(
      url.origin,
    ) &&
    url.pathname === "/tiggy-study/index.html" &&
    port.sender.frameId === 0
  ) {
    dashboards.set(port, false);
    port.onDisconnect.addListener(() => dashboards.delete(port));
    return;
  }
  if (
    port.name !== "campus" ||
    url.protocol !== "https:" ||
    port.sender.frameId !== 0
  )
    return port.disconnect();
  const available = [...dashboards.keys()];
  if (available.length !== 1 || dashboards.get(available[0])) {
    port.postMessage({
      error:
        "Open exactly one signed-in Tiggy study dashboard before clicking Import.",
    });
    return;
  }
  const dashboard = available[0];
  dashboards.set(dashboard, true);
  const toCampus = (message) => {
    if (message.ping) return;
    if (message.done) port.disconnect();
    else port.postMessage(message);
    if (message.done) cleanup();
  };
  const toDashboard = (message) =>
    dashboard.postMessage({ ...message, origin: url.origin });
  function cleanup() {
    dashboard.onMessage.removeListener(toCampus);
    dashboard.onDisconnect.removeListener(cancel);
    if (dashboards.has(dashboard)) dashboards.set(dashboard, false);
  }
  function cancel() {
    port.disconnect();
    cleanup();
  }
  dashboard.onMessage.addListener(toCampus);
  dashboard.onDisconnect.addListener(cancel);
  port.onDisconnect.addListener(() => {
    cleanup();
    try {
      dashboard.postMessage({ error: "Portal tab disconnected." });
    } catch {}
  });
  port.onMessage.addListener(toDashboard);
});
