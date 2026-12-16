// Run with Node 24 after the production build. Rendering the compiled SSR
// handler catches broken server chunks even when the bundler exits cleanly.
import assert from "node:assert/strict";
import app from "../.output/server/_ssr/ssr.mjs";

async function render(path) {
  const request = new Request(new URL(path, "https://nuvelistudio.com"), {
    headers: { accept: "text/html" },
  });
  const response = await app.fetch(request, {}, {});
  assert.equal(response.status, 200, path);
  const html = await response.text();
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, path);
  return main;
}

const home = await render("/");
assert.match(home, /href="\/home-dna"[^>]*>Brezplačno ocenite strošek opreme/);

for (const prefix of ["", "/hr", "/en"]) {
  const path = prefix + "/home-dna";
  const entry = await render(path);
  const start = entry.indexOf("<button");
  assert.ok(start >= 0 && start < entry.indexOf("<picture"), path);
  assert.ok(start < entry.indexOf("<ul"), path);
  if (!prefix) assert.match(entry, /Začnite izračun/);
}

for (const slug of [
  "koliko-stane-celovita-oprema-hise-stanovanja",
  "kako-nacrtovati-kuhinjo-po-meri",
  "notranje-oblikovanje-novogradnje-kdaj-vkljuciti-oblikovalca",
]) {
  const article = await render("/vsebine/" + slug);
  assert.equal(article.match(/href="\/home-dna"/g)?.length, 2, slug);
}

console.log("Home DNA entry and article links passed.");
