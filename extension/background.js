chrome.runtime.onInstalled.addListener(() => chrome.storage.local.set({ version: "0.1.0" }));
