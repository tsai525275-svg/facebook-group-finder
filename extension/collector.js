let sent = false;
const sleep = (m) => new Promise((r) => setTimeout(r, m));
function members(t) {
  const m = t.match(/([\d.,]+)\s*(萬|千|K|M)?\s*(?:位成員|成員|members?)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ""));
  return Math.round(
    n *
      (m[2] === "萬"
        ? 1e4
        : m[2] === "千" || /k/i.test(m[2] || "")
          ? 1e3
          : /m/i.test(m[2] || "")
            ? 1e6
            : 1),
  );
}
function collect() {
  const out = [];
  for (const a of document.querySelectorAll('a[href*="/groups/"]')) {
    const name = (a.textContent || "").trim();
    if (!name || name.length < 2) continue;
    const card =
      a.closest('[role="article"]') || a.parentElement?.parentElement;
    const text = card?.innerText || "";
    out.push({
      originalName: name,
      facebookUrl: a.href.split("?")[0],
      memberCount: members(text),
      visibility: /私密|private/i.test(text)
        ? "私密"
        : /公開|public/i.test(text)
          ? "公開"
          : "",
      activity:
        (text.match(/每天[^\n]*貼文|\d+\s*posts? a day|每日[^\n]*貼文/i) ||
          [])[0] || "",
      sourceKeyword: new URL(location.href).searchParams.get("q") || "",
    });
  }
  return out;
}
(async () => {
  if (sent) return;
  sent = true;
  for (let i = 0; i < 6; i++) {
    window.scrollTo(0, document.body.scrollHeight);
    await sleep(900);
  }
  chrome.runtime.sendMessage({ type: "COLLECT", items: collect() });
})();
