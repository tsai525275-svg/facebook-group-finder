import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
}

test("renders the branded VietGroup Radar application", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /VietGroup/);
  assert.match(html, /從社群訊號/);
  assert.match(html, /歡迎回來/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|react-loading-skeleton/);
});

test("ships a privacy-preserving browser helper", async () => {
  const [manifest, content] = await Promise.all([
    readFile(new URL("../extension/manifest.json", root), "utf8"),
    readFile(new URL("../extension/content.js", root), "utf8"),
  ]);
  assert.match(manifest, /VietGroup Radar Search Assistant/);
  assert.match(content, /\/groups\//);
  assert.doesNotMatch(content, /cookie|password|localStorage/i);
});
