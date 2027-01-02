import { NextResponse } from "next/server";

import { EncryptJWT, jwtDecrypt } from "jose";
import { createHash, randomBytes } from "node:crypto";

import { getAccount } from "@/lib/account/server";
import {
  configs,
  endpoints,
  contents,
  gradeRows,
} from "@/lib/tiggy-portals.mjs";

const path = "/api/tiggy-study/portal";
const headers = { "Cache-Control": "private, no-store" };
const reply = (data, status = 200) =>
  NextResponse.json(data, { status, headers });
const safeId = (value) => {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(String(value)) || value == null)
    throw Error();
  return String(value);
};
const request = (url, init = {}) =>
  fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(18000),
    ...init,
  });
async function json(res) {
  if (!res.ok) throw Error();
  const data = await res.json();
  if (data.exception || data.error) throw Error();
  return data;
}

export async function GET(req) {
  const query = req.nextUrl.searchParams;
  // The system authentication browser has no WKWebView cookies. Hand only
  // the one-time code back to the app; the web session still checks state.
  if (
    /^ios-[a-f0-9]{64}$/.test(query.get("state") || "") &&
    !query.has("resume") &&
    (query.has("code") || query.has("error"))
  ) {
    const callback = new URL("illumed-tutor://portal/return");
    for (const key of ["state", "code", "error"])
      if (query.has(key)) callback.searchParams.set(key, query.get(key));
    return NextResponse.redirect(callback, { headers });
  }
  const user = await getAccount();
  if (!user || user.profile?.banned) return reply([], 401);
  const site = process.env.TIGGY_ORIGIN;
  const list =
    site && /^https:\/\/[a-z0-9.-]+$/i.test(site)
      ? configs(process.env.TIGGY_PORTALS)
      : [];
  if (
    site &&
    /^https:\/\/[a-z0-9.-]+$/i.test(site) &&
    process.env.CANVAS_CLIENT_ID &&
    !list.some((c) => c.type === "canvas")
  ) {
    list.push(
      ...configs(
        JSON.stringify([
          {
            id: "legacy-canvas",
            name: "Canvas",
            type: "canvas",
            origin: process.env.CANVAS_ORIGIN,
            clientId: process.env.CANVAS_CLIENT_ID,
            secret: process.env.CANVAS_CLIENT_SECRET,
            fileHosts: process.env.CANVAS_FILE_HOSTS?.split(","),
          },
        ]),
      ),
    );
  }
  if (query.has("list"))
    return reply(list.map(({ id, name, type }) => ({ id, name, type })));
  const id = query.get("id") || req.cookies.get("tiggy-provider")?.value;
  const c = list.find((item) => item.id === id);
  if (!c) return reply([], 404);
  const cookie = {
    path,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
  };
  const key = createHash("sha256")
    .update(JSON.stringify([site, id, c.origin, c.clientId, c.secret]))
    .digest();
  const seal = (value, aud, ttl = 600) =>
    new EncryptJWT({ value })
      .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
      .setSubject(user.id)
      .setAudience(aud)
      .setExpirationTime(Math.floor(Date.now() / 1000) + ttl)
      .encrypt(key);
  const read = async (aud, raw = req.cookies.get("tiggy-" + aud)?.value) => {
    const { payload } = await jwtDecrypt(raw || "", key, {
      subject: user.id,
      audience: aud,
    });
    return payload.value;
  };
  const { auth, token: exchange } = endpoints(c);
  const redirect_uri = site + path;
  const returnTo = (result) =>
    NextResponse.redirect(
      site + "/tiggy-study/index.html?portal=" + encodeURIComponent(result),
      { headers },
    );
  try {
    if (query.has("start")) {
      const native = /IlluminatED-iOS\/3\b/.test(
        req.headers.get("user-agent") || "",
      );
      const state = (native ? "ios-" : "") + randomBytes(32).toString("hex");
      const verifier = randomBytes(48).toString("base64url");
      const params = new URLSearchParams({
        client_id: c.clientId,
        response_type: "code",
        state,
        redirect_uri,
      });
      if (c.scope) params.set("scope", c.scope);
      else if (c.type === "brightspace")
        params.set(
          "scope",
          "enrollment:own_enrollment:read content:toc:read content:file:read grades:own_grades:read",
        );
      if (c.type === "moodle" || c.pkce) {
        params.set("code_challenge_method", "S256");
        params.set(
          "code_challenge",
          createHash("sha256").update(verifier).digest("base64url"),
        );
      }
      const res = NextResponse.redirect(auth + "?" + params, { headers });
      res.cookies.set("tiggy-provider", id, cookie);
      res.cookies.set(
        "tiggy-auth",
        await seal(
          { state, verifier, sync: query.get("sync") === "1" },
          "auth",
        ),
        cookie,
      );
      return res;
    }
    if (query.has("error")) return returnTo("cancelled");
    if (query.has("code")) {
      const pending = await read("auth");
      if (!pending || pending.state !== query.get("state"))
        return reply([], 403);
      const body = new URLSearchParams({
        grant_type: "authorization_code",
        redirect_uri,
        code: query.get("code"),
      });
      if (c.type === "moodle" || c.pkce)
        body.set("code_verifier", pending.verifier);
      const h = {};
      if (c.type === "blackboard")
        h.Authorization =
          "Basic " +
          Buffer.from(c.clientId + ":" + c.secret).toString("base64");
      else {
        body.set("client_id", c.clientId);
        body.set("client_secret", c.secret);
      }
      const result = await json(
        await request(exchange, { method: "POST", headers: h, body }),
      );
      if (!result.access_token || typeof result.access_token !== "string")
        throw Error();
      const out = returnTo(pending.sync ? "sync-" + id : id);
      const ttl = Math.min(600, Number(result.expires_in) || 600);
      out.cookies.set("tiggy-auth", "", { ...cookie, maxAge: 0 });
      out.cookies.set(
        "tiggy-access",
        await seal(result.access_token, "access", ttl),
        { ...cookie, maxAge: ttl },
      );
      return out;
    }
    const token = await read("access");
    const bearer = { Authorization: "Bearer " + token };
    const get = async (suffix) =>
      json(await request(c.origin + suffix, { headers: bearer }));
    const moodle = async (fn, args = {}) =>
      json(
        await request(c.origin + "/webservice/rest/server.php", {
          method: "POST",
          body: new URLSearchParams({
            wstoken: token,
            wsfunction: fn,
            moodlewsrestformat: "json",
            ...args,
          }),
        }),
      );
    const le = c.leVersion || "1.91",
      lp = c.lpVersion || "1.47";
    const page = Number(query.get("page") || 1);
    if (!Number.isInteger(page) || page < 1 || page > 100)
      return reply([], 400);
    const course = query.has("course") ? safeId(query.get("course")) : null;
    const bb = "/learn/api/public/v1";
    if (query.has("grades")) {
      if (!course) return reply([], 400);
      let grades;
      if (c.type === "moodle") {
        const me = await moodle("core_webservice_get_site_info");
        grades = await moodle("gradereport_user_get_grade_items", {
          courseid: course,
          userid: safeId(me.userid),
        });
      } else if (c.type === "brightspace") {
        grades = await get(
          "/d2l/api/le/" + le + "/" + course + "/grades/values/myGradeValues/",
        );
      } else if (c.type === "blackboard") {
        const me = await get(bb + "/users/me");
        grades = await get(
          bb +
            "/courses/" +
            course +
            "/gradebook/users/" +
            safeId(me.id) +
            "?limit=100&offset=" +
            (page - 1) * 100,
        );
        return reply({
          items: gradeRows(c.type, grades),
          next: !!grades.paging?.nextPage,
        });
      } else {
        const r = await request(
          c.origin +
            "/api/v1/courses/" +
            course +
            "/students/submissions?student_ids[]=self&include[]=assignment&per_page=100&page=" +
            page,
          { headers: bearer },
        );
        return reply({
          items: gradeRows(c.type, await json(r)),
          next: r.headers.get("link")?.includes('rel="next"'),
        });
      }
      return reply({ items: gradeRows(c.type, grades) });
    }
    if (query.has("file")) {
      const file = await read("file", query.get("file"));
      let url = new URL(file.path, c.origin);
      if (url.origin !== c.origin || url.username || url.password)
        throw Error();
      if (c.type === "moodle") {
        if (!url.pathname.startsWith("/webservice/pluginfile.php/"))
          throw Error();
        url.searchParams.set("token", token);
      }
      if (c.type === "canvas") {
        const info = await get("/api/v1/files/" + safeId(file.id));
        url = new URL(info.url);
        if (
          url.origin !== c.origin ||
          !url.pathname.endsWith("/files/" + file.id + "/download")
        )
          throw Error();
      }
      let res = await request(url, {
        headers: ["moodle", "canvas"].includes(c.type) ? {} : bearer,
        redirect: "manual",
      });
      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const to = new URL(res.headers.get("location"), url);
        if (
          to.protocol !== "https:" ||
          !Array.isArray(c.fileHosts) ||
          !c.fileHosts.includes(to.host)
        )
          throw Error();
        res = await request(to);
      }
      if (
        !res.ok ||
        !res.body ||
        /text\/html/i.test(res.headers.get("content-type") || "")
      )
        throw Error();
      const reader = res.body.getReader(),
        chunks = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        if (total > 12000000) {
          await reader.cancel();
          return reply([], 413);
        }
        chunks.push(value);
      }
      return new Response(new Blob(chunks), {
        headers: {
          ...headers,
          "Content-Type": "application/octet-stream",
          "Content-Disposition": "attachment",
        },
      });
    }
    const items = [];
    let next;
    const add = async (name, path, id, version) => {
      if (/\.(pdf|docx|pptx|md|txt)$/i.test(name))
        items.push({
          name,
          key: createHash("sha256")
            .update(JSON.stringify([course, path, id]))
            .digest("hex"),
          version,
          id: await seal({ path, id }, "file"),
        });
    };
    if (c.type === "moodle") {
      if (!course) {
        const info = await moodle("core_webservice_get_site_info");
        const courses = await moodle("core_enrol_get_users_courses", {
          userid: safeId(info.userid),
        });
        for (const v of courses)
          items.push({ id: safeId(v.id), name: v.fullname });
      } else {
        const data = await moodle("core_course_get_contents", {
          courseid: course,
        });
        for (const f of contents("moodle", data)) await add(f.name, f.id);
      }
    } else if (c.type === "brightspace") {
      if (!course) {
        const bookmark = query.get("cursor");
        const data = await get(
          "/d2l/api/lp/" +
            lp +
            "/enrollments/myenrollments/?canAccess=true" +
            (bookmark ? "&bookmark=" + encodeURIComponent(bookmark) : ""),
        );
        for (const { OrgUnit: v } of data.Items)
          items.push({ id: safeId(v.Id), name: v.Name });
        if (data.PagingInfo?.HasMoreItems) next = data.PagingInfo.Bookmark;
      } else {
        const root = "/d2l/api/le/" + le + "/" + course + "/content/";
        for (const f of contents(c.type, await get(root + "toc")))
          await add(f.name, root + "topics/" + safeId(f.id) + "/file");
      }
    } else if (c.type === "blackboard") {
      const offset = (page - 1) * 100;
      if (!course) {
        const data = await get(
          bb + "/users/me/courses?expand=course&limit=100&offset=" + offset,
        );
        for (const row of data.results)
          items.push({
            id: safeId(row.courseId),
            name: row.course?.name || row.courseId,
          });
        next = data.paging?.nextPage ? String(page + 1) : null;
      } else {
        const root = bb + "/courses/" + course + "/contents";
        const folder = query.get("folder"),
          item = query.get("item");
        const suffix = item
          ? "/" + safeId(item) + "/attachments"
          : folder
            ? "/" + safeId(folder) + "/children"
            : "";
        const data = await get(root + suffix + "?limit=100&offset=" + offset);
        for (const row of data.results) {
          const key = safeId(row.id);
          if (item)
            await add(
              row.fileName || row.name,
              root + suffix + "/" + key + "/download",
            );
          else
            items.push({
              id: key,
              name: row.title || key,
              kind: row.hasChildren ? "folder" : "item",
            });
        }
        next = data.paging?.nextPage ? String(page + 1) : null;
      }
    } else {
      const r = await request(
        c.origin +
          "/api/v1/courses" +
          (course ? "/" + course + "/files" : "") +
          "?per_page=100&page=" +
          page,
        { headers: bearer },
      );
      for (const row of await json(r)) {
        if (course)
          await add(
            row.display_name || row.filename,
            "/",
            safeId(row.id),
            row.updated_at,
          );
        else items.push({ id: safeId(row.id), name: row.name });
      }
      next = r.headers.get("link")?.includes('rel="next"')
        ? String(page + 1)
        : null;
    }
    return reply({ items, next });
  } catch {
    return query.has("code")
      ? returnTo("failed")
      : reply({ error: "Reconnect or check course permissions." }, 403);
  }
}
