import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { projectData } from "../scripts/lib/project-data.mjs";

const { isPublicPath } = projectData("src/lib/public-paths.ts");
const { PATHWAYS } = projectData("src/lib/illum-world/pathways/index.ts");

test("certificate checks and pathway overviews open without an account", () => {
  for (const p of ["/verify", "/verify/", "/verify/IW-11111111-1111-1111-1111-111111111111", "/verify/IP-abc", "/pathways", "/careers", "/careers/ST0001", "/next-steps", "/premium"])
    assert.ok(isPublicPath(p), p);
  for (const p of PATHWAYS) {
    assert.ok(isPublicPath(`/pathways/${p.id}`), p.id);
    assert.ok(!isPublicPath(`/pathways/${p.id}/${p.modules[0].id}`), `${p.id} modules need an account`);
  }
});

test("account pages stay private", () => {
  for (const p of ["/ask-tiggy", "/dashboard", "/billing", "/premium/success", "/admin", "/admin/launch", "/messages", "/account/password", "/onboarding", "/getting-started", "/world/my-work", "/world/my-work/data-analyst", "/games", "/games/world", "/homework", "/school", "/companies", "/companies/x", "/social/moderation", "/employers/office", "/verify/a/b", "/pathwaysx", "/verifyx"])
    assert.ok(!isPublicPath(p), p);
  assert.ok(!isPublicPath("/dev/characters"));
  assert.ok(isPublicPath("/dev/characters", true));
});

test("every sitemap page opens without an account", () => {
  const sitemap = projectData("src/app/sitemap.ts").default();
  assert.ok(sitemap.length > 40);
  for (const { url } of sitemap) assert.ok(isPublicPath(new URL(url).pathname), url);
});

test("header and footer links are public unless they are about your own account", () => {
  // Personal, school-only or in-game pages. Adding a link here is a decision, not a default.
  const needsAccount = new Set(["/ask-tiggy", "/dashboard", "/world/my-work", "/games/world", "/companies", "/school", "/school/careers", "/employers/join", "/employers/office", "/learn"]);
  const source = fs.readFileSync("src/components/products/learning-chrome.tsx", "utf8");
  const links = [...source.matchAll(/href[:=]\s*\{?"(\/[^"]*)"/g)].map((m) => m[1].split(/[?#]/)[0]);
  assert.ok(links.length > 40);
  for (const link of new Set(links)) assert.ok(isPublicPath(link) || needsAccount.has(link), link);
});

test("visitors can read walkthrough captions while study data stays private", () => {
  assert.ok(isPublicPath("/tiggy-study/walkthrough.vtt"));
  assert.ok(!isPublicPath("/tiggy-study/index.html"));
});
