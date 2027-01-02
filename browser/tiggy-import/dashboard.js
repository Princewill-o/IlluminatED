const connection = chrome.runtime.connect({ name: "dashboard" });
let channel;
connection.onMessage.addListener((data) => {
  if (data.ready) {
    channel = new MessageChannel();
    channel.port1.onmessage = (e) => connection.postMessage(e.data);
    window.postMessage(
      { type: "tiggy:import", origin: data.origin, platform: data.ready },
      location.origin,
      [channel.port2],
    );
  } else channel?.port1.postMessage(data);
});
connection.onDisconnect.addListener(() =>
  channel?.port1.postMessage({
    error: "Import stopped. Refresh the dashboard.",
  }),
);
// Keep the MV3 worker connected while the student signs in.
const heartbeat = setInterval(() => connection.postMessage({ ping: true }), 20000);
connection.onDisconnect.addListener(() => clearInterval(heartbeat));
