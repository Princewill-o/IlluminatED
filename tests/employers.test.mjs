import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { projectData } from "../scripts/lib/project-data.mjs";

const { employers, employerBySlug, EMPLOYERS_WITHOUT_INFO } = projectData("src/lib/illum-world/employers.ts");
const { ROLE_CONTRACTS } = projectData("src/lib/illum-world/role-contracts.ts");

test("every workplace has a profile with a description, sector and official website", () => {
  assert.deepEqual([...EMPLOYERS_WITHOUT_INFO()], []);
  for (const e of employers()) {
    assert.ok(e.sector, `${e.name} has no sector`);
    assert.ok(e.districts.length, `${e.name} has no district`);
    assert.equal(new URL(e.website).protocol, "https:", `${e.name} needs an https website`);
  }
});

test("employer slugs are unique, URL-safe and resolve", () => {
  const slugs = employers().map((e) => e.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) {
    assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.equal(employerBySlug(slug).slug, slug);
  }
  assert.equal(employerBySlug("not-a-company"), null);
});

test("every role belongs to exactly one employer profile", () => {
  assert.deepEqual([...employers().flatMap((e) => e.roles.map((r) => r.id))].sort(), [...ROLE_CONTRACTS.map((r) => r.id)].sort());
});

test("employer pages say simulations are educational and not employment", () => {
  for (const file of ["src/app/world/employers/page.tsx", "src/app/world/employers/[slug]/page.tsx"]) {
    const source = fs.readFileSync(file, "utf8");
    assert.match(source, /educational/i);
    assert.match(source, /not employment/i);
  }
});
