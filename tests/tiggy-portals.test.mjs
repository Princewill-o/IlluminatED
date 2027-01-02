import test from "node:test";
import assert from "node:assert/strict";
import {
  institutions,
  findUniversities,
} from "../public/tiggy-study/universities.mjs";
import { configs, endpoints, contents } from "../src/lib/tiggy-portals.mjs";
test("search covers the four nations and only returns HTTPS destinations", () => {
  for (const q of [
    "UCL",
    "Queen's University Belfast",
    "Cardiff University",
    "University of Glasgow",
    "Manchester",
    "Ulster",
  ])
    assert.ok(findUniversities(q).length, q);
  assert.ok(institutions.length > 140);
  for (const [, url] of institutions)
    assert.equal(new URL(url).protocol, "https:");
});
test("only registered institutions are available, no unsafe origins", () => {
  const entry = {
    id: "sample",
    name: "Sample",
    type: "moodle",
    origin: "https://example.ac.uk",
    clientId: "client",
    secret: "private",
  };
  assert.deepEqual(configs("bad"), []);
  assert.equal(
    configs(
      JSON.stringify([
        entry,
        { ...entry, id: "bad", origin: "http://localhost" },
      ]),
    ).length,
    1,
  );
  assert.match(endpoints(entry).auth, /local\/oauth2\/login.php$/);
  assert.match(
    endpoints({ ...entry, type: "brightspace" }).auth,
    /^https:\/\/auth.brightspace.com/,
  );
  assert.match(
    endpoints({ ...entry, type: "blackboard" }).auth,
    /authorizationcode$/,
  );
});
test("Brightspace nested files and Moodle resource permissions", () => {
  assert.deepEqual(
    contents("brightspace", {
      Modules: [
        { Modules: [{ Topics: [{ TopicId: 7, Url: "/a/intro.pdf" }] }] },
      ],
    }),
    [{ id: "7", name: "intro.pdf" }],
  );
  const section = {
    modules: [
      {
        contents: [
          {
            type: "file",
            filename: "file.docx",
            fileurl:
              "https://example.ac.uk/webservice/pluginfile.php/1/file.docx",
          },
        ],
      },
    ],
  };
  assert.equal(
    contents("moodle", [section, { ...section, uservisible: false }]).length,
    1,
  );
});

import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";
import { NextRequest } from "next/server.js";
import * as portals from "../src/lib/tiggy-portals.mjs";
const require = createRequire(import.meta.url);
const source = readFileSync("src/app/api/tiggy-study/portal/route.js", "utf8");
for (const type of ["canvas", "moodle", "brightspace", "blackboard"]) {
  test(
    type + " OAuth binds sign-in to account and institution and lists courses",
    async () => {
      const origin = "https://campus.example",
        site = "https://study.example";
      let account = null,
        exchanges = 0;
      const exports = {};
      const config = {
        id: "campus",
        name: "Campus",
        origin,
        type,
        clientId: "client",
        secret: "sample-app-secret",
      };
      runInNewContext(
        ts.transpileModule(source, {
          compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
          },
        }).outputText,
        {
          exports,
          URL,
          URLSearchParams,
          AbortSignal,
          Response,
          Blob,
          Buffer,
          require: (n) =>
            n.includes("account/server")
              ? { getAccount: async () => account }
              : n.includes("tiggy-portals")
                ? portals
                : require(n),
          process: {
            env: {
              TIGGY_ORIGIN: site,
              TIGGY_PORTALS: JSON.stringify([config]),
            },
          },
          fetch: async (url, init) => {
            if (url === endpoints(config).token) {
              exchanges++;
              return Response.json({ access_token: "test-access" });
            }
            assert.equal(new URL(url).origin, origin);
            if (type === "moodle") {
              assert.equal(init.body.get("wstoken"), "test-access");
              return Response.json(
                init.body.get("wsfunction") === "core_webservice_get_site_info"
                  ? { userid: 8 }
                  : [{ id: 7, fullname: "Law" }],
              );
            }
            assert.equal(init.headers.Authorization, "Bearer test-access");
            return Response.json(
              type === "canvas"
                ? [{ id: 7, name: "Law" }]
                : type === "brightspace"
                  ? { Items: [{ OrgUnit: { Id: 7, Name: "Law" } }] }
                  : { results: [{ courseId: 7, course: { name: "Law" } }] },
            );
          },
        },
      );
      let cookies = {};
      async function get(search, native = false) {
        const req = new NextRequest(site + "/api/tiggy-study/portal?" + search);
        if (native) req.headers.set("user-agent", "IlluminatED-iOS/3");
        for (const [k, v] of Object.entries(cookies)) req.cookies.set(k, v);
        const response = await exports.GET(req);
        for (const c of response.cookies.getAll()) cookies[c.name] = c.value;
        return response;
      }
      assert.equal((await get("list=1")).status, 401);
      account = { id: "alice" };
      assert.equal((await get("id=other&start=1")).status, 404);
      assert.ok(!(await (await get("list=1")).text()).includes(config.secret));
      const start = await get("id=campus&start=1");
      const params = new URL(start.headers.get("location")).searchParams;
      assert.equal(
        params.get("redirect_uri"),
        site + "/api/tiggy-study/portal",
      );
      assert.equal((await get("code=abc&state=bad")).status, 403);
      assert.equal(exchanges, 0);
      const callback = await get("code=abc&state=" + params.get("state"));
      assert.match(callback.headers.get("location"), /portal=campus/);
      assert.equal(exchanges, 1);
      assert.equal(
        (await (await get("id=campus")).json()).items[0].name,
        "Law",
      );
      const ios = await get("id=campus&start=1&sync=1", true);
      const state = new URL(ios.headers.get("location")).searchParams.get(
        "state",
      );
      assert.match(state, /^ios-/);
      account = null;
      const redirect = await get("state=" + state + "&code=abc");
      assert.match(
        redirect.headers.get("location"),
        /^illumed-tutor:\/\/portal\/return/,
      );
      assert.equal(exchanges, 1);
      account = { id: "alice" };
      const resumed = await get("state=" + state + "&code=abc&resume=1", true);
      assert.match(resumed.headers.get("location"), /portal=sync-campus/);
      assert.equal(exchanges, 2);
      account = { id: "bob" };
      assert.equal((await get("id=campus")).status, 403);
    },
  );
}
