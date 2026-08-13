window.addEventListener("message", (e) => {
  if (e.source !== window || e.data?.source !== "vietgroup-site") return;
  chrome.runtime.sendMessage(e.data, (response) =>
    window.postMessage(
      { source: "vietgroup-extension", requestId: e.data.requestId, response },
      "*",
    ),
  );
});
chrome.runtime.onMessage.addListener((m) => {
  window.postMessage(
    { source: "vietgroup-extension", event: m.type, payload: m },
    "*",
  );
});
window.postMessage(
  {
    source: "vietgroup-extension",
    event: "READY",
    payload: { version: "2.0.0" },
  },
  "*",
);
