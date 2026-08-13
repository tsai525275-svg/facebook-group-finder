const parseMembers = (text) => {
  const match = text.match(/([\d.,]+)\s*(萬|K|M)?\s*(?:位成員|members)/i);
  if (!match) return null;
  const base = Number(match[1].replace(/,/g, ""));
  return Math.round(base * (match[2] === "萬" ? 10000 : /k/i.test(match[2] || "") ? 1000 : /m/i.test(match[2] || "") ? 1000000 : 1));
};
const collect = () => Array.from(document.querySelectorAll('[role="article"]')).map(article => {
  const link = Array.from(article.querySelectorAll('a[href*="/groups/"]')).find(a => a.textContent.trim());
  if (!link) return null;
  return { originalName: link.textContent.trim(), facebookUrl: link.href.split("?")[0], memberCount: parseMembers(article.innerText), visibility: article.innerText.includes("私密") ? "私密" : article.innerText.includes("公開") ? "公開" : "" };
}).filter(Boolean);
setTimeout(async () => {
  const state = await chrome.storage.local.get(["endpoint", "terms", "index", "results"]);
  const results = [...(state.results || []), ...collect()];
  const unique = [...new Map(results.map(item => [item.facebookUrl, item])).values()];
  const index = (state.index || 0) + 1;
  if (index < state.terms.length) {
    await chrome.storage.local.set({ results: unique, index });
    location.href = `https://www.facebook.com/search/groups/?q=${encodeURIComponent(state.terms[index])}`;
  } else {
    try { await fetch(`${state.endpoint}/api/groups`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: unique }) }); } catch {}
    await chrome.storage.local.set({ results: unique, completedAt: Date.now() });
  }
}, 2500);
