import test from "node:test";
import assert from "node:assert/strict";
import { buildCatalogue } from "../src/lib/catalogue/model";
import {
  publicationHref,
  publicationTarget,
} from "../src/lib/catalogue/publication-links";

test("all registered publications have internal links and valid redirect targets", () => {
  for (const publication of buildCatalogue().publications) {
    const href = publicationHref(publication.id);
    assert.ok(href.startsWith("/go/"));
    assert.ok(!href.includes("dzen.ru"));
    assert.equal(publicationTarget(publication), publication.url);
  }
  assert.equal(
    publicationHref("id/with?query#hash"),
    "/go/id%2Fwith%3Fquery%23hash",
  );
});

test("publication redirects reject unsafe destinations and platform mismatches", () => {
  const publication = buildCatalogue().publications.find(
    (item) => item.platform === "Дзен",
  )!;
  for (const url of [
    "javascript:alert(1)",
    "http://dzen.ru/a/test",
    "https://dzen.ru.evil.example/a/test",
    "https://evil.example/?next=https://dzen.ru",
    "https://user:password@dzen.ru/a/test",
    "https://dzen.ru:8443/a/test",
    "https://t.me/example",
    "//dzen.ru/a/test",
  ]) {
    assert.equal(publicationTarget({ ...publication, url }), null, url);
  }
  assert.equal(
    publicationTarget({ ...publication, platform: "unknown" }),
    null,
  );
});
