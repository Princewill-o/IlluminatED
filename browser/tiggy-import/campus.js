(async () => {
  const isCanvas = !!document.querySelector(
    "#global_nav_courses_link, #ic-app, .ic-app-header",
  );
  const isMoodle = !!document.querySelector(
    "body#page-my-index, body#page-my-courses, body#page-course-view-topics, body.path-my",
  );
  if (!isCanvas && !isMoodle)
    return alert(
      "Open your signed-in Canvas dashboard or Moodle My courses page first.",
    );
  const platform = isCanvas ? "Canvas" : "Moodle";
  if (
    !confirm(
      "Send your own accessible courses, study documents and published marks from " +
        location.hostname +
        " to your open Tiggy dashboard? Only continue if your university allows this.",
    )
  )
    return;
  const port = chrome.runtime.connect({ name: "campus" });
  const courses = new Map(),
    files = new Map();
  const controller = new AbortController();
  port.onDisconnect.addListener(() => controller.abort());
  const get = async (path) => {
    const url = new URL(path, location.origin);
    if (url.origin !== location.origin) throw Error();
    const res = await fetch(url, {
      credentials: "same-origin",
      signal: controller.signal,
      redirect: "follow",
      referrerPolicy: "same-origin",
    });
    if (!res.ok || new URL(res.url).origin !== location.origin) throw Error();
    return res;
  };
  const readJson = async (path) => {
    const res = await get(path);
    const rows = JSON.parse((await res.text()).replace(/^while\(1\);/, ""));
    if (!Array.isArray(rows)) throw Error();
    return { rows, next: res.headers.get("link")?.includes('rel="next"') };
  };
  const remember = (url, name, version) => {
    const path = new URL(url, location.origin);
    if (path.origin !== location.origin) return null;
    const key = path.pathname + ":" + (path.searchParams.get("id") || "");
    files.set(key, path.href);
    return { key, name, version };
  };
  const eligible = (name) => /\.(pdf|docx|pptx|md|txt)$/i.test(name);
  const doc = async (url) =>
    new DOMParser().parseFromString(await (await get(url)).text(), "text/html");
  async function list({ course, page }) {
    if (!Number.isInteger(page) || page < 1 || page > 100) throw Error();
    if (course && !courses.has(course)) throw Error();
    if (isCanvas) {
      const suffix = course ? "/" + course + "/files" : "";
      const { rows, next } = await readJson(
        "/api/v1/courses" + suffix + "?per_page=100&page=" + page,
      );
      const items = [];
      for (const r of rows) {
        if (!/^\d+$/.test(String(r.id))) continue;
        if (course) {
          const name = r.display_name || r.filename;
          if (eligible(name))
            items.push(
              remember(
                "/courses/" + course + "/files/" + r.id + "/download",
                name,
                r.updated_at,
              ),
            );
        } else if (r.name) {
          const id = String(r.id);
          courses.set(id, r.name);
          items.push({ id, name: r.name });
        }
      }
      return { items: items.filter(Boolean), next };
    }
    const items = [];
    if (!course) {
      for (const a of document.querySelectorAll(
        'a[href*="/course/view.php?"]',
      )) {
        const u = new URL(a.href),
          id = u.searchParams.get("id"),
          name = (
            a.innerText ||
            a.title ||
            a.getAttribute("aria-label") ||
            ""
          ).trim();
        if (
          u.origin === location.origin &&
          /^\d+$/.test(id) &&
          name &&
          !courses.has(id)
        ) {
          courses.set(id, u.pathname + "?id=" + id);
          items.push({ id, name: name.slice(0, 160) });
        }
      }
    } else {
      const root = await doc(courses.get(course));
      for (const a of root.querySelectorAll("a[href]")) {
        const u = new URL(
          a.getAttribute("href"),
          new URL(courses.get(course), location.origin),
        );
        if (
          u.origin !== location.origin ||
          !/(\/pluginfile\.php\/|\/mod\/resource\/view\.php$)/.test(u.pathname)
        )
          continue;
        const file = decodeURIComponent(u.pathname.split("/").pop());
        const name = eligible(file)
          ? file
          : a.textContent.trim().replace(/\s+/g, " ");
        const item = remember(u.href, name);
        if (item && !items.some((f) => f.key === item.key)) items.push(item);
      }
    }
    return { items };
  }
  async function grades(course) {
    if (!courses.has(course)) throw Error();
    if (!isCanvas) {
      const url =
        courses.get(course).split("/course/view.php")[0] +
        "/grade/report/user/index.php?id=" +
        course;
      const sheet = await doc(url);
      const rows = Array.from(
        sheet.querySelectorAll("table.user-grade tr, .user-report-table tr"),
      );
      if (!rows.length) throw Error();
      return rows.flatMap((r) => {
        const name = r
          .querySelector(".column-itemname,.itemname")
          ?.textContent.trim();
        const score = r
          .querySelector(".column-percentage,.column-grade")
          ?.textContent.trim();
        return name && score && /\d/.test(score) ? [{ name, score }] : [];
      });
    }
    const result = [];
    for (let page = 1; page <= 100; page++) {
      const { rows, next } = await readJson(
        "/api/v1/courses/" +
          course +
          "/students/submissions?student_ids[]=self&include[]=assignment&per_page=100&page=" +
          page,
      );
      for (const v of rows)
        if (v.score != null && v.posted_at !== null && !v.excused)
          result.push({
            name: v.assignment?.name || "Assessment " + v.assignment_id,
            score:
              String(v.score) +
              (v.assignment?.points_possible
                ? " / " + v.assignment.points_possible
                : ""),
          });
      if (!next) return result;
    }
    throw Error();
  }
  async function download(key) {
    if (!files.has(key)) throw Error();
    const res = await get(files.get(key));
    const type = res.headers.get("content-type")?.split(";")[0];
    if (
      !type ||
      type === "text/html" ||
      Number(res.headers.get("content-length")) > 12000000
    )
      throw Error();
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.length > 12000000) throw Error();
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return {
      data: btoa(binary),
      name: decodeURIComponent(new URL(res.url).pathname.split("/").pop()),
      type,
    };
  }
  port.onMessage.addListener(async (msg) => {
    if (msg.error) {
      alert(msg.error);
      port.disconnect();
      return;
    }
    try {
      const result =
        msg.op === "list"
          ? await list(msg.args)
          : msg.op === "grades"
            ? await grades(msg.args)
            : await download(msg.args);
      port.postMessage({ id: msg.id, result });
    } catch {
      if (!controller.signal.aborted)
        port.postMessage({
          id: msg.id,
          error: "The portal did not provide this item.",
        });
    }
  });
  port.postMessage({ ready: platform });
  alert("Return to Tiggy to confirm the import. Leave this portal tab open.");
})();
