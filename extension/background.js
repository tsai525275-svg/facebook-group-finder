const S = { IDLE: "idle", RUNNING: "running", DONE: "done", ERROR: "error" };
chrome.runtime.onInstalled.addListener(() =>
  chrome.storage.local.set({ version: "2.0.0", status: S.IDLE }),
);
chrome.runtime.onMessage.addListener((m, s, reply) => {
  (async () => {
    try {
      if (m.type === "PING") return reply({ ok: true, version: "2.0.0" });
      if (m.type === "STATUS") {
        const x = await chrome.storage.local.get([
          "status",
          "index",
          "terms",
          "results",
          "error",
        ]);
        return reply({ ok: true, ...x });
      }
      if (m.type === "START") {
        const p = m.payload;
        if (!p?.terms?.length) throw Error("沒有搜尋關鍵字");
        const job = {
          status: S.RUNNING,
          terms: p.terms,
          index: 0,
          results: [],
          taskId: p.taskId,
          endpoint: p.endpoint,
          target: p.target || 100,
          secondPass: false,
          startedAt: Date.now(),
        };
        await chrome.storage.local.set(job);
        chrome.runtime.sendMessage({
          type: "STATUS",
          status: S.RUNNING,
          index: 0,
          terms: job.terms,
          results: [],
          taskId: job.taskId,
        });
        await openTerm(job, 0);
        return reply({ ok: true });
      }
      if (m.type === "COLLECT") {
        const st = await chrome.storage.local.get();
        if (st.status !== S.RUNNING) return reply({ ok: false });
        const merged = [...(st.results || []), ...(m.items || [])];
        const unique = [
          ...new Map(merged.map((x) => [canonical(x.facebookUrl), x])).values(),
        ].filter((x) => x.facebookUrl);
        let next = (st.index || 0) + 1;
        if (next >= st.terms.length && !st.secondPass && unique.length < st.target) {
          const discovered = unique.map(x => x.originalName).filter(Boolean).slice(0, 30);
          const terms = [...new Set([
            ...(st.terms || []),
            ...discovered,
            ...discovered.flatMap((name) => [
              `${name} Việt Nam`,
              `${name} Việt`,
              `${name} group`,
              `${name} cộng đồng`,
            ]),
          ])];
          if (terms.length > st.terms.length) {
            await chrome.storage.local.set({
              results: unique,
              terms,
              secondPass: true,
              index: next,
              status: S.RUNNING,
            });
            chrome.runtime.sendMessage({
              type: "STATUS",
              status: S.RUNNING,
              index: next,
              terms,
              results: unique,
              taskId: st.taskId,
            });
            await openTerm({ ...st, terms }, next);
            return reply({ ok: true, secondPass: true, count: unique.length });
          }
        }
        if (unique.length >= st.target || next >= st.terms.length) {
          await chrome.storage.local.set({
            results: unique,
            status: S.DONE,
            completedAt: Date.now(),
          });
          chrome.runtime.sendMessage({
            type: "STATUS",
            status: S.DONE,
            index: next,
            terms: st.terms,
            results: unique,
            taskId: st.taskId,
          });
          await sendResults(st, unique);
          return reply({ ok: true, done: true, count: unique.length });
        }
        await chrome.storage.local.set({ results: unique, index: next, status: S.RUNNING });
        chrome.runtime.sendMessage({
          type: "STATUS",
          status: S.RUNNING,
          index: next,
          terms: st.terms,
          results: unique,
          taskId: st.taskId,
        });
        await openTerm(st, next);
        return reply({ ok: true, count: unique.length });
      }
    } catch (e) {
      await chrome.storage.local.set({ status: S.ERROR, error: String(e) });
      reply({ ok: false, error: String(e) });
    }
  })();
  return true;
});
function canonical(v) {
  try {
    const u = new URL(v);
    const m = u.pathname.match(/\/groups\/([^/?]+)/);
    return m ? `https://www.facebook.com/groups/${m[1]}/` : "";
  } catch {
    return "";
  }
}
async function openTerm(st, i) {
  const q = encodeURIComponent(st.terms[i]);
  const url = `https://www.facebook.com/search/groups/?q=${q}`;
  const tabs = await chrome.tabs.query({
    url: [
      "https://www.facebook.com/search/groups/*",
      "https://m.facebook.com/search/groups/*",
    ],
  });
  if (tabs[0]) await chrome.tabs.update(tabs[0].id, { url, active: true });
  else await chrome.tabs.create({ url, active: true });
}
async function sendResults(st, items) {
  const tabs = await chrome.tabs.query({
    url: [
      "https://*.chatgpt.site/*",
      "https://*.facebook-group-finder.pages.dev/*",
    ],
  });
  for (const tab of tabs) {
    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: "RESULTS",
        taskId: st.taskId,
        items,
      });
    } catch {
      // The matching site tab may still be loading; another open tab can accept it.
    }
  }
}
