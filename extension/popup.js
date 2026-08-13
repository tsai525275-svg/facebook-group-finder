const endpoint = document.getElementById("endpoint");
const keywords = document.getElementById("keywords");
const message = document.getElementById("message");
chrome.storage.local.get(["endpoint"], (data) => endpoint.value = data.endpoint || "");
document.getElementById("start").addEventListener("click", async () => {
  const terms = keywords.value.split(/\n|,/).map(v => v.trim()).filter(Boolean);
  if (!endpoint.value || !terms.length) return message.textContent = "請填寫網址與至少一個關鍵字。";
  await chrome.storage.local.set({ endpoint: endpoint.value.replace(/\/$/, ""), terms, index: 0, results: [] });
  await chrome.tabs.create({ url: `https://www.facebook.com/search/groups/?q=${encodeURIComponent(terms[0])}` });
  message.textContent = "任務已開始，請保持 Chrome 開啟。";
});
