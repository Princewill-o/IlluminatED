import {catalogue} from "./styles.mjs";
import {drawWorld,world,setTheme} from "./world.mjs";
import { loadStudy, saveStudy } from "./workspace.mjs";
import { syncCourses } from "./sync.mjs";
import { findUniversities } from "./universities.mjs";
import { grade, degree, readiness, plan } from "./core.mjs";
import { extract, recall, lessonCards, paperPractice } from "./import.mjs";
import { mark, teach } from "./tutor.mjs";
const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  api = "/api/tiggy-study";
const preview = location.protocol === "file:" || window.previewMode;
const theme=localStorage.getItem("theme");
document.documentElement.classList.toggle("dark", theme==="dark" || (theme!=="light" && matchMedia("(prefers-color-scheme: dark)").matches));
async function loadWorkspace(){
 if(preview)return {id:"preview"};
 const panel=$(".boot > div");
 try{
   const response=await fetch(api,{cache:"no-store",signal:AbortSignal.timeout(15000)});
   if(response.status===401 || response.redirected){
     panel.innerHTML='<h2>Sign in to study with Tiggy</h2><a class="primary" href="/sign-in?next=/tiggy-study/index.html">Sign in</a>';
     return null;
   }
   if(!response.ok)throw Error();
   const account=await response.json();
   if(!account?.id)throw Error();
   return account;
 }catch{
   panel.innerHTML='<h2>Couldn’t open your dashboard</h2><p>Check your connection and try again.</p><button class="primary">Try again</button>';
   panel.querySelector("button").onclick=()=>location.reload();
   return null;
 }
}
const user=await loadWorkspace();
if(user)startWorkspace(user).catch(()=>{
  $("main").textContent="Could not read your study workspace. Check browser storage and reload.";
});
async function startWorkspace(user){
const key = "study.v1." + user.id,
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;")
      .replaceAll(">", "&gt;");
const paths = {
  home: "M3 10 12 3l9 7v11h-7v-7h-4v7H3Z",
  book: "M4 19V5q0-2 3-2h13v18H6q-4-1-1-5h15M9 3v13",
  plus: "M5 12h14M12 5v14",
  chart: "M4 3v17h17M8 16v-4m5 4V6m5 10V9",
  feed: "M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",
  star: "M12 2Q11 11 2 12q9 1 10 10 1-9 10-10Q13 11 12 2Z",
  menu: "M3 5h18M3 12h18M3 19h18",
  close: "M6 6l12 12M18 6 6 18",
  play: "M6 4v16l14-8Z",
  link: "M10 14l4-4M8 10l-3 3q-6 8 4 7l4-4m-2-8 4-4q10-1 4 7l-3 3",
  clock: "M12 3a9 9 0 1 0 .01 0M12 7v5l3 2",
  search: "M10 3a7 7 0 1 0 .01 0M15 15l6 6",
};
const icon = (k) =>
  paths[k]
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
    : "";
const btn = (action, label, k = "", cls = "") =>
  `<button type="button" data-act="${action}" class="${cls}" ${label ? "" : 'aria-label="' + (action === "menu" ? "Menu" : action === "drop" ? "Remove assessment" : "Close") + '"'}>${icon(k)}${label}</button>`;
const pct = (x) => (x == null ? "Unmarked" : Number(x.toFixed(1)) + "%");
const needed = (g) =>
  g.need === null
    ? "Complete"
    : g.need > 100.000001
      ? "Out of reach"
      : pct(Math.ceil(g.need * 10 - 1e-7) / 10);
const colours = ["#8c9fd3", "#e4a563", "#80bca1", "#cc92ab", "#b29cd5"];
const dot = (i) => `<i style="background:${colours[i % 5]}"></i>`;
const tiger = (pose) =>
  `<picture><source media="(prefers-reduced-motion: reduce)" srcset="./${pose}.png"><img class="pixel ${pose}" src="./${pose}.webp" alt="${pose === "feeding" ? "Tiggy turns notes into a steak and eats it" : "Tiggy"}"></picture>`;
const blank = () => ({ modules: [], previous: 0, share: 0, target: 70 });
function sample() {
  const rows = [
    [
      "Operating Systems",
      64,
      "Deadlocks",
      "What is circular wait?",
      "Each process waits for a resource held by the next process in a cycle.",
      "A holds X and needs Y. B holds Y and needs X. How could ordering prevent this?",
      "Require both to acquire X before Y. B cannot hold Y while waiting for X.",
      "Explain why removing one Coffman condition prevents deadlock.",
      "Identify a necessary condition, show how it is removed and explain why a deadlock now cannot occur.",
    ],
    [
      "Database Systems",
      82,
      "Normalisation",
      "What is a partial dependency?",
      "A non-key attribute depends on only part of a composite candidate key.",
      "Enrolment(student, course, courseTitle) uses the first two columns as its key. What should move?",
      "Move courseTitle to Course with course as its key.",
      "Explain the update anomaly in the original table.",
      "Repeated course titles require multiple changes. Partial updates lead to inconsistent titles.",
    ],
    [
      "Computer Networks",
      73,
      "TCP",
      "Why does TCP use sequence numbers?",
      "They identify byte positions so a receiver can reorder data and detect gaps.",
      "A segment starts at 100 and carries 40 bytes. What is the next expected byte?",
      "140, assuming no gaps or control flags.",
      "Explain how a sender can recover a lost segment.",
      "Mention acknowledgement, timeout and retransmission of missing bytes.",
    ],
    [
      "Artificial Intelligence",
      68,
      "Overfitting",
      "What is overfitting?",
      "A model learns training-specific patterns that generalise poorly.",
      "Training loss falls but validation loss rises. What could help?",
      "Stop training earlier using validation performance.",
      "Explain why a final test set should be held out.",
      "Using test results for tuning leaks information and biases performance estimates.",
    ],
  ];
  return {
    ...blank(),
    demo: true,
    modules: rows.map(
      ([name, score, topic, q, a, apply, solution, exam, rubric], i) => ({
        name,
        credits: 20,
        marks: [
          { name: "Coursework", score, weight: 40 },
          { name: "Exam", weight: 60, score: null },
        ],
        docs: [],
        cards: [
          {
            topic,
            q,
            a,
            lesson: a,
            apply,
            solution,
            exam,
            rubric,
            source: "Example lesson",
            tries: 1,
            correct: i !== 0,
          },
          {
            topic: topic + " · application",
            q: apply,
            a: solution,
            lesson: a,
            apply: exam,
            solution: rubric,
            exam: q,
            rubric: a,
            source: "Example lesson",
            tries: i === 1 ? 1 : 0,
            correct: i === 1,
          },
        ],
      }),
    ),
  };
}
let data =
    await loadStudy(key) ||
    (preview ? sample() : blank()),
  page = "home",
  index = 0,
  timer;
const current = () => data.modules[index];
async function save() {
  try {
    await saveStudy(key, data);
  } catch {
    throw Error(
      "Browser storage full. Remove a source or use a smaller document.",
    );
  }
}
function popup(title, body) {
  modal.innerHTML = `<div class="row"><h2>${title}</h2>${btn("close", "", "close", "right")}</div><hr>${body}<p role="alert" style="color:#9b432d"></p>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function notify(t) {
  $("#status").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#status").textContent = ""), 3600);
}
const field = (label, id, v = "", type = "text", attrs = "") =>
  `<label>${label}<input name="${id}" value="${esc(v)}" type="${type}" ${attrs} required></label>`;
const number = (label, id, v, max = 100) =>
  field(label, id, v, "number", `min="0" max="${max}" step="any"`);
function form(title, body, submit, handler) {
  popup(
    title,
    `<form>${body}<button class="primary">${submit}</button></form>`,
  );
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target,
      b = f.querySelector("button.primary");
    if (b.disabled) return;
    b.disabled = true;
    f.closest("dialog").querySelector("[role=alert]").textContent = "";
    try {
      await handler(Object.fromEntries(new FormData(f)), f);
    } catch (err) {
      f.closest("dialog")
        ?.querySelector("[role=alert]")
        ?.replaceChildren(err.message);
    } finally {
      b.disabled = false;
    }
  };
}
const selected = () =>
  `<label>Module<select name="module">${data.modules.map((m, i) => `<option value="${i}" ${i === index ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select></label>`;
async function finish() {
  await save();
  modal.close();
  render();
}
function summary() {
  if(data.modules.some(m=>!m.credits))return '<div class="box">Add module credits in Edit marks to calculate your degree target.</div>';
  const g = degree(data.modules, data.target, data.previous, data.share);
  return `<div class="box"><div class="row">${icon("chart")}<strong>Degree target · ${pct(data.target)}</strong>${btn("target", "Edit", "", "right")}</div><div class="big">${needed(g)}</div><p class="muted">${g.need === null ? "Final weighted result " + pct(g.current) : "Average needed on remaining work"}</p>Weighted average so far <strong>${pct(g.current)}</strong></div>`;
}
function table() {
  return `<div class="table"><table><thead><tr><th>Module</th><th>Current mark</th><th>For ${pct(data.target)}</th><th>Practice readiness</th><th></th></tr></thead><tbody>${data.modules
    .map((m, i) => {
      const g = grade(m, data.target),
        r = readiness(m);
      return `<tr><td>${btn("module:" + i, dot(i) + esc(m.name))}</td><td>${pct(g.current)}${m.portalGrades?.length ? "<small>"+m.portalGrades.length+" portal marks</small>" : ""}</td><td><span class="tag ${g.need > 100 ? "red" : g.need > data.target ? "amber" : "green"}">${needed(g)}</span></td><td><div class="row">${r === null ? "Untested" : `<div class="track"><div style="width:${r}%;background:${r < 60 ? "#e9ad68" : "#72ad95"}"></div></div>${pct(r)}`}</div></td><td>${btn("edit:" + i, "Edit")}</td></tr>`;
    })
    .join(
      "",
    )}</tbody></table></div><small>Practice readiness counts cards last marked correct across the whole deck. Unseen cards count towards the total. This is not a grade forecast.</small>`;
}
let stopMap;
function atlas(ms){
 const pins=ms.map((m,i)=>{
 const k=m.cards.findIndex(c=>c.tries&&!c.correct);
 return {i,k,label:k<0?m.name:m.cards[k].topic}
 }).sort((a,b)=>Number(b.k>=0)-Number(a.k>=0)).slice(0,6);
 return `<div class="atlas"><canvas tabindex="0" aria-label="3D brain. Drag or use arrow keys to rotate."></canvas><strong>My study world</strong><small></small>
 ${pins.map(({i,k,label},n)=>`<button type="button" data-act="${k<0?'module:'+i:'retry:'+i+':'+k}" ${k<0?'':'data-weak="yes"'} title="${esc(ms[i].name)}" style="top:${[24,34,49,59,74,81][n]}%">${k<0?'':'↻ '}${esc(label)}</button>`).join("")}
 <span>${!pins.length?"Add notes to shape your world":pins.some(p=>p.k>=0)?"↻ Revisit a missed question":"Open a module"}</span><em>↔ Drag to rotate</em></div>`;
}
function render() {
 stopMap?.();
  const ms = data.modules,
    m = current(),
    all = ms.flatMap((m, i) => m.cards.map((c, k) => ({ ...c, i, k }))),
    weak = all.filter((c) => c.tries && !c.correct),
    next = plan({ cards: all })[0];
  const names = {
    home: "Home",
    grades: "Grade tracker",
    library: "My sources",
    module: m?.name,
  };
  $("aside").innerHTML = `<a class="brand" href="/"><img src="../brand/lion-head.webp" width="32" height="32" alt="">IlluminatED</a>${[
    ["search", "Search", "search"],
    ["home", "Home", "home"],
    ["ask", "Ask Tiggy", "star"],
    ["grades", "Grade tracker", "chart"],
    ["library", "My sources", "book"],
  ]
    .map(([k, l, i]) => btn(k, l, i, k === page ? "active" : ""))
    .join(
      "",
    )}<small>My modules</small>${ms.map((v, i) => btn("module:" + i, dot(i) + esc(v.name), "", page === "module" && index === i ? "active" : "")).join("")}${btn("add", "New module", "plus")}<div class="bottom">${btn("connect", "University portal", "link")}${btn("reset", data.demo ? "Start my workspace" : "Clear workspace", "close")}<hr><small>Saved in this browser</small></div>`;
  const theme=world(ms,data.design);
  setTheme(theme);
  const title = page === "home" ? "Study dashboard" : names[page];
  let html = `<header>${btn("menu", "", "menu", "menu")}<span class="crumb">IlluminatED &nbsp; /</span> <span class="page-name">${esc(names[page])}</span>${data.demo ? '<span class="tag amber">Sample data</span>' : ""}${preview?"":btn("ask","Ask Tiggy","star","right chat-link")}${btn("feed","Feed Tiggy","feed",preview?"right border":"border")}</header><article><small>${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</small><h1>${esc(title)}</h1>`;
  if (page === "home") {
    html += `<div class="design-row">${btn("design",esc(theme.name)+" · "+(theme.depth?"3D":"2D")+" ▾","star","border")}</div><div class="world-layout">`+atlas(ms)+`<div class="hero">${tiger(next?"read":"wave")}<div><h2>${next ? (weak.length ? "Let’s revisit " : "Up next · ") + esc(next.topic) : "Feed Tiggy your first lecture"}</h2><p>${next ? esc(ms[next.i].name) + " · " + (weak.length ? "You marked this as tricky. Try a fresh attempt." : "Work through your next study card.") : "Choose a module and add your slides or a past paper. Tiggy will make practice cards from your notes."}</p>${next ? btn("study:" + next.i, "Start studying", "play", "primary") : btn("feed", "Feed Tiggy", "plus", "primary")}</div></div></div>`;
  }
  if (page === "home" || page === "grades") {
    if (page === "grades")
      html += `<section>${summary()}<p>Enter every current-year module, including ungraded ones. Each module target assumes the same percentage. Your degree target combines credits and previous years using a simple weighted mean. Check your course rules for exclusions and rounding.</p></section>`;
    html += `<div class="row modules"><h2>My modules</h2>${btn("add", "New module", "plus", "right")}</div>${ms.length ? table() : '<p class="empty">Add a module to start tracking marks.</p>'}`;
    if (page === "home" && ms.length)
      html += `<div class="grid">${summary()}<div class="box"><div class="row">${icon("star")}<strong>Needs practice</strong></div>${
        weak.length
          ? weak
              .slice(0, 4)
              .map(
                (c) =>
                  `<hr>${btn("retry:" + c.i + ":" + c.k, dot(c.i) + esc(c.topic) + " ↗")}<small>${esc(ms[c.i].name)}</small>`,
              )
              .join("")
          : "<p>No missed cards yet.</p>"
      }</div></div>`;
  }
  if (page === "module") {
    const g = grade(m, data.target);
    html += portalMarks(m) + `<p>${m.credits ?? "Unconfirmed"} credits · ${m.cards.length} study cards</p><div class="row wrap">${btn("study:" + index, "Study with Tiggy", "play", "primary")}${btn("edit:" + index, "Edit marks", "chart", "border")}${btn("delete", "Remove module")}</div><section class="box"><h2>${pct(g.current)} current mark</h2>${m.marks.map((a) => `<p>${esc(a.name)} · ${a.weight}% weight · ${pct(a.score)}</p>`).join("")}<strong>${needed(g)} ${g.need === null ? "" : "needed on remaining work for " + pct(data.target)}</strong></section><h2>Study cards</h2>${m.cards.map((c, i) => btn("retry:" + index + ":" + i, `<span class="tag">${!c.tries ? "New" : (c.lastScore != null ? c.lastScore + "/2 · " : "") + (c.correct ? "Recalled" : "Retry")}</span> ${esc(c.topic)}`)).join("")}`;
  }
  if (page === "library" || page === "module") {
    html += `<section><h2>Sources</h2><p class="muted">PDF, PowerPoint, Word or text. Use material you have permission to share.</p>${ms.map((v, i) => (page === "module" && i !== index ? "" : v.docs.map((d, j) => `<div class="row">${btn("doc:" + i + ":" + j, esc(d.name), "book")}${!v.cards.some(c=>c.id===d.id && c.exam) ? btn("practice:" + i + ":" + j, "Build practice", "play") : ""}${btn("remove:" + i + ":" + j, "Remove", "", "right")}</div>`).join(""))).join("")}${btn("feed", "Feed Tiggy", "feed", "border")}</section>`;
  }
  $("main").innerHTML = html + "</article>";
  if(page==="home")stopMap=drawWorld($(".atlas"),theme);
}
function edit(i) {
  const m = data.modules[i] || {
    name: "",
    credits: 20,
    marks: [],
    cards: [],
    docs: [],
  };
  const line = (a) =>
    `<div class="row">${field("Assessment", "title", a.name)}${number("Weight %", "weight", a.weight)}${number("Mark %", "score", a.score ?? "").replace("required", "")}${btn("drop", "", "close")}</div>`;
  form(
    i < 0 ? "New module" : "Edit module",
    field("Module name", "name", m.name) +
      number("Credits", "credits", m.credits ?? "", 600) +
      `<hr><p>Leave pending marks blank. Unallocated weight counts as remaining work.</p><div id="marks">${m.marks.map(line).join("")}</div>${btn("more", "Add assessment", "plus")}<hr>`,
    "Save module",
    (v, f) => {
      const updated = {
        ...m,
        name: v.name.trim(),
        credits: +v.credits,
        marks: [...f.querySelectorAll("#marks .row")].map((row) => {
          const [n, w, s] = row.querySelectorAll("input");
          return {
            name: n.value,
            weight: +w.value,
            score: s.value === "" ? null : +s.value,
          };
        }),
      };
      if (!updated.name || !updated.credits)
        throw Error("Enter a name and positive credits.");
      grade(updated, data.target);
      index = i < 0 ? data.modules.length : i;
      data.modules[index] = updated;
      page = "module";
      return finish();
    },
  );
  $("[data-act=more]").onclick = () =>
    $("#marks").insertAdjacentHTML("beforeend", line({ name: "", weight: "" }));
}
async function ai(source, question = "", signal) {
  if (source.length > 16000)
    throw Error("Select a shorter excerpt, up to 16,000 characters.");
  const res = await fetch(api, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source, question }),
  });
  const text = await res.text();
  if (!res.ok) throw Error(text);
  return text;
}
const consent = `<p><small>AI sends selected text to the configured Hugging Face provider and uses Tiggy credits. Remove personal data first.</small></p>`;
// Show the same scene while reading documents and building AI lessons.
// Keep the original form mounted so a failed request never clears student input.
function processing(f, message) {
  const panel = document.createElement("section");
  panel.className = "progress";
  panel.innerHTML = tiger("feeding") + '<p role="status"></p>';
  panel.querySelector("p").textContent = message;
  f.before(panel);
  f.hidden = true;
  modal.scrollTop = 0;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  modal.addEventListener("close", cancel, { once: true });
  return {
    signal: controller.signal,
    active: () => f.isConnected && modal.open && !controller.signal.aborted,
    done(title, details, actions) {
      modal.querySelector("h2").textContent = title;
      panel.querySelector("p").textContent = details;
      panel.insertAdjacentHTML(
        "beforeend",
        '<div class="row wrap">' + actions + "</div>",
      );
      panel.querySelector("button")?.focus({ preventScroll: true });
      f.remove();
    },
    end() {
      modal.removeEventListener("close", cancel);
      if (f.isConnected) {
        panel.remove();
        f.hidden = false;
      }
    },
  };
}
async function saveModule(i, m) {
  const previous = data.modules;
  const updated = previous.slice();
  updated[i] = m;
  data.modules = updated;
  try {
    await save();
  } catch (error) {
    data.modules = previous;
    throw error;
  }
  index = i;
  page = "module";
  render();
}
function localPractice(doc, m) {
  if (doc.kind === "Past paper") {
    const ids = new Set(m.docs.filter(d => d.kind === "Lecture").map(d => d.id));
    return paperPractice(doc, m.cards.filter(c => c.exam && ids.has(c.id)));
  }
  return recall(doc.pages, doc.name).map(c => ({ ...c, id: doc.id }));
}
function feed(remote = []) {
  const setup = data.modules.length
    ? selected()
    : field("First module", "name") + number("Credits", "credits", 20, 600);
  form(
    "Feed Tiggy",
    '<div class="feed">' +
      tiger("wave") +
      "</div>" +
      setup +
      '<label>Material<select name="kind"><option>Lecture</option><option>Past paper</option><option>Mark scheme</option></select></label>' +
      (remote.length
        ? esc(remote.map((f) => f.name).join(", "))
        : '<label>PDF, PPTX, DOCX, TXT or Markdown · up to 12 MB each<input type="file" name="files" multiple accept=".pdf,.pptx,.docx,.txt,.md"></label><textarea name="notes" placeholder="Or paste your notes here"></textarea>') +
      "<p>Tiggy builds four-stage practice from readable notes in this browser. For past papers, add the lecture first.</p>" +
      (user.ai ? '<label><input type="checkbox" name="enhance"> Also generate an AI lesson from the first file (up to 12,000 characters)</label>' + consent : ""),
    "Feed Tiggy",
    async (v, f) => {
      const files = remote.length
        ? [...remote]
        : Array.from(f.elements.namedItem("files").files);
      if (v.notes?.trim()) files.push(new File([v.notes], "Notes.txt"));
      if (!files.length) throw Error("Add a document or paste notes.");
      const i = Number(v.module ?? 0);
      const m = data.modules[i] ?? {
        name: v.name.trim(),
        credits: +v.credits,
        marks: [],
        docs: [],
        cards: [],
      };
      if (!m.name || !m.credits)
        throw Error("Enter a module name and positive credits.");
      const progress = processing(f, "Tiggy is reading your material…");
      try {
        const docs = [],
          cards = [];
        for (const file of files) {
          const pages = (await extract(file)).map((t) => t.trim());
          if (!progress.active()) return;
          if (!pages.some(Boolean))
            throw Error(file.name + ": no readable text. Try pasting notes.");
          const id = crypto.randomUUID();
          docs.push({ id, pages, name: file.name, kind: v.kind });
          cards.push(...localPractice(docs.at(-1), m));
        }
        let aiStatus = "";
        if (user.ai && v.enhance) {
          const doc = docs[0];
          const excerpt = doc.pages.map((p,k)=> "Page " + (k+1) + ": " + p).join("\n").slice(0,12000);
          modal.querySelector("[role=status]").textContent = "Tiggy is writing your AI lesson…";
          try {
            const answer = await ai(excerpt, "", AbortSignal.any([progress.signal, AbortSignal.timeout(60000)]));
            if (!progress.active()) return;
            const extra = lessonCards(answer, doc);
            cards.unshift(...extra);
            aiStatus = " Includes " + extra.length + (extra.length === 1 ? " AI-generated card." : " AI-generated cards.");
          } catch {
            if (!progress.active()) return;
            aiStatus = " AI lesson unavailable. Your local results are saved.";
          }
        }
        await saveModule(i, {
          ...m,
          docs: m.docs.concat(docs),
          cards: m.cards.concat(cards),
        });
        const first = m.docs.length;
        const lecture = m.docs.findIndex((d) => d.kind === "Lecture");
        const paired = v.kind === "Past paper" && lecture >= 0;
        progress.done(
          "Saved to " + m.name,
          docs.length + (docs.length === 1 ? " source saved. " : " sources saved. ") +
            (cards.length ? cards.length + (cards.length === 1 ? " lesson ready. " : " lessons ready. ") +
              "Each has recall, application and a timed exam question."
              : v.kind === "Past paper" ? "No matching lecture found. Add related lecture notes, then select Build practice beside the paper."
              : "No usable statements found. Try pasting definitions or complete sentences.") + aiStatus,
          (cards.length ? btn("retry:" + i + ":" + m.cards.length, "Practise now", "play", "primary") : "") +
            (user.ai && !v.enhance ? btn("lesson:" + i + ":" + (paired ? lecture : first) + ":" + (paired ? first : ""), "Create AI lesson", "star", "border") : "") +
            btn("close", "View module"),
        );
      } finally {
        progress.end();
      }
    },
  );
}
function source(i, j, ask = false, paperIndex = "") {
  index = i;
  const m = current(),
    d = m.docs[j];
  const lines = m.docs.map(
    (doc, k) =>
      `<option value="${k}" ${k === j ? "selected" : ""}>${esc(doc.kind + " · " + doc.name)}</option>`,
  );
  if (!user.ai)
    return popup(
      esc(d.name),
      `<p>Select a study card to learn and check answers on your device.</p><div class="copy">${esc(d.pages.join("\n\n"))}</div>`,
    );
  form(
    ask ? "Ask Tiggy" : "Make a lesson",
    `<label>Source<select name="file">${lines.join("")}</select></label><label>Source excerpt (first 12,000 characters by default)<textarea name="excerpt" required></textarea></label>${ask ? field("Your question", "question") : `<label>Optional past paper (first 3,500 characters)<select name="paper"><option value="">None</option>${m.docs.map((p, k) => (p.kind === "Past paper" ? `<option value="${k}" ${String(k) === paperIndex ? "selected" : ""}>${esc(p.name)}</option>` : "")).join("")}</select></label>`}${consent}<div class="copy" id="answer"></div>`,
    ask ? "Ask Tiggy" : "Generate four-stage cards",
    async (v, f) => {
      const doc = m.docs[v.file],
        paper = v.paper ? m.docs[v.paper] : null;
      const progress = processing(
        f,
        ask
          ? "Tiggy is checking your source…"
          : "Tiggy is building your four-stage lesson…",
      );
      try {
        const text = await ai(
          v.excerpt +
            (paper
              ? "\nPractice style only:\n" +
                paper.pages.join("\n").slice(0, 3500)
              : ""),
          v.question,
          progress.signal,
        );
        if (!progress.active()) return;
        if (ask) {
          $("#answer").textContent = text;
          return;
        }
        const cards = lessonCards(text, doc);
        await saveModule(i, { ...m, cards: [...cards, ...m.cards] });
        progress.done(
          "Lesson ready",
          cards.length +
            " four-stage " +
            (cards.length === 1 ? "card" : "cards") +
            " from " +
            doc.name,
          btn("retry:" + i + ":0", "Start lesson", "play", "primary") +
            btn("close", "View module"),
        );
      } finally {
        progress.end();
      }
    },
  );
  const choose = () => {
    $("#answer").textContent = "";
    $("textarea").value = m.docs[$("select").value].pages
      .map((p, k) => "Page " + (k + 1) + ": " + p)
      .join("\n")
      .slice(0, 12000);
  };
  $("select").onchange = choose;
  choose();
}
let card, stage, deadline, interval, suggestion;
function study(c, s = 0) {
  clearInterval(interval);
  if (!c) return feed();
  card = c;
  stage = s;
  suggestion = null;
  const full = !!c.exam;
  const steps = full
    ? ["Understand", "Recall", "Apply", "Examine"]
    : ["Review", "Recall"];
  const question = [c.lesson, c.q, c.apply, c.exam][s],
    answer = [null, c.a, c.solution, c.rubric][s];
  popup(
    s === 1 ? "Recall" : esc(c.topic),
    `<div class="row wrap">${tiger(["read", "think", "search", "time"][s])}${steps.map((name, k) => `<span class="tag ${k === s ? "amber" : ""}">${name}</span>`).join("")}</div><p><small>${esc(c.source)}</small></p><h3 class="copy">${esc(question)}</h3>${s ? `<div id="time"></div><textarea placeholder="Write your answer before checking"></textarea>${btn("reveal", "Check answer", "", "primary")}<p id="feedback" role="status"></p><div hidden id="solution"><p class="copy">${esc(answer)}</p>${s === steps.length - 1 ? `<p>Save your result or adjust it after checking the guidance.</p><div id="accept"></div><div class="row">${btn("miss", "Needs practice", "", "border")}${btn("pass", "Got it", "", "primary")}</div>` : btn("next", "Continue", "", "primary")}</div>` : btn("next", "Try recall", "play", "primary") + btn("teach", "Teach me", "star", "border") + '<div class="copy" role="status" id="teaching"></div><small>Teaching and practice marks run on this device. First use downloads about 34 MB. No credits.</small>'}`,
  );
  if (s === 3) {
    deadline = Date.now() + 120000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      $("#time").textContent = "Timed question · " + left + "s";
      if (!left) {
        $("textarea").disabled = true;
        reveal();
      }
    };
    tick();
    interval = setInterval(tick, 1000);
  }
}
async function reveal() {
  clearInterval(interval);
  const output = $("#feedback"), input = $("dialog textarea");
  const button = $("[data-act=reveal]");
  if (!button || button.disabled) return;
  button.disabled = true;
  input.disabled = true;
  output.textContent = "Checking your answer on this device…";
  try {
    const result = await mark(card,stage,input.value);
    if (!output.isConnected || !modal.open) return;
    suggestion = result.score;
    output.textContent = (suggestion === null ? "" : result.method + " · " + suggestion + "/2 practice mark. ") + result.feedback;
    if ($("#accept") && suggestion !== null) {
      $("#accept").innerHTML = btn("accept", "Save " + suggestion + "/2", "star", "primary");
    }
  } catch {
    output.textContent = "Couldn’t estimate a mark. Check your answer against the source.";
  } finally {
    if (output.isConnected) {
      $("#solution").hidden = false;
      button.style.display = "none";
      output.scrollIntoView({block:"nearest"});
    }
  }
}
modal.onclose = () => clearInterval(interval);
document.addEventListener("keydown",event=>{
 if(event.key==="Escape" && $("aside").classList.contains("open")){
   $("aside").classList.remove("open");
   $(".menu").focus();
 }
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-act]");
  if (!b) {
    if (e.target.closest("main")) $("aside").classList.remove("open");
    return;
  }
  const [a, x, y] = b.dataset.act.split(":"),
    i = Number(x),
    j = Number(y),
    ms = data.modules;
  if(a==="design"){
    const options=[false,true].map(depth=>`<optgroup label="${depth?'3D':'2D'}">${catalogue.filter(t=>t.depth===depth).sort((x,y)=>x.name.localeCompare(y.name)).map(t=>`<option value="${t.id}" ${data.design===t.id?'selected':''}>${esc(t.name)}</option>`).join("")}</optgroup>`).join("");
    return form("Study world",`<label>Dashboard style<select name="design"><option value="">Automatic · ${esc(world(ms).name)}</option>${options}</select></label><p>Automatic uses your module names and notes on this device. Choose a style to keep it as your notes change.</p>`,"Apply style",async v=>{
      const old=data.design;data.design=v.design;
      try{await finish()}catch(e){data.design=old;throw e}
    });
  }
  if (a === "menu") {
    $("aside").classList.add("open");
    $("aside button").focus();
    return;
  }
  $("aside").classList.remove("open");
  if (a === "close") return modal.close();
  if (["home", "library", "grades", "module"].includes(a)) {
    if (a === "module") index = i;
    page = a;
    modal.close();
    render();
    window.scrollTo(0, 0);
    $("main").focus({preventScroll:true});
    $("article").classList.add("arrive");
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      $(".page-flash")?.remove();
      const title=document.createElement("div");
      title.className="page-flash";
      title.setAttribute("aria-hidden","true");
      title.textContent=$("article h1").textContent;
      document.body.append(title);
      title.animate([{opacity:0,transform:"translateY(12%)"},{opacity:1,transform:"translateY(0)",offset:.18},{opacity:1,offset:.64},{opacity:0,transform:"translateY(-8%)"}],{duration:710,easing:"ease-out"}).finished.finally(()=>title.remove());
    }
    return;
  }
  if (a === "add" || a === "edit") return edit(a === "add" ? -1 : i);
  if (a === "drop") return b.closest(".row").remove();
  if (a === "target")
    return form(
      "Degree target",
      number("Target %", "target", data.target) +
        number("Previous years combined mark %", "previous", data.previous) +
        number(
          "Previous years weight % (0 for current year only)",
          "share",
          data.share,
          99.99,
        ),
      "Save target",
      (v) => {
        data.target = +v.target;
        data.previous = +v.previous;
        data.share = +v.share;
        return finish();
      },
    );
  if (a === "feed") return feed();
  if (a === "practice") {
    const m = ms[i], doc = m.docs[j];
    const added = localPractice(doc, m);
    if (!added.length) return popup("No questions yet", "<p>Try complete sentences or add matching lecture notes for this past paper.</p>");
    try {
      await saveModule(i, {...m, cards:[...m.cards, ...added]});
      return study(added[0]);
    } catch(error) {
      return popup("Could not save", esc(error.message));
    }
  }
  if (a === "lesson") return source(i, j, false, b.dataset.act.split(":")[3]);
  if (a === "doc") return source(i, j);
  if (a === "ask") {
    if(!preview)return openChat();
    const m = ms.findIndex((m) => m.docs.length);
    if (!user.ai || m === -1)
      return popup(
        "Ask Tiggy",
        `<p>${user.ai ? "Feed Tiggy a source first." : "Live AI needs a signed-in account and an enabled model. You can practise locally here."}</p>${btn("feed", "Feed Tiggy", "feed", "primary")}`,
      );
    return source(current()?.docs.length ? index : m, 0, true);
  }
  if (a === "study" || a === "retry") {
    index = i;
    return study(a === "retry" ? current().cards[j] : plan(current())[0]);
  }
  if (a === "teach") {
    const output = $("#teaching");
    output.textContent = "Finding related points on this device…";
    b.disabled = true;
    try {
      const others = current().cards.filter(c=>c!==card && c.id===card.id);
      const result = await teach(card.lesson, [card,...others]);
      output.textContent = result.answer;
    } catch {
      output.textContent = "Try recalling this point in your own words. " + card.q;
    } finally {
      b.disabled = false;
    }
    return;
  }
  if (a === "next") return study(card, stage + 1);
  if (a === "reveal") return reveal();
  if (a === "pass" || a === "miss" || (a === "accept" && suggestion !== null)) {
    card.tries++;
    card.lastScore = a === "accept" ? suggestion : a === "pass" ? 2 : 0;
    card.correct = card.lastScore === 2;
    card.due = Date.now() + (card.correct ? 86400000 : 600000);
    try { await finish(); } catch(error) { notify(error.message); return; }
    const other = current().cards.find(c => c.id === card.id && !c.tries) || plan(current()).find(c => c !== card && !c.tries);
    popup(
      card.correct ? "Nice work" : "Saved for practice",
      `${tiger(card.correct ? "celebrate" : "think")}<p>${esc(card.topic)} · ${card.correct ? "Review tomorrow" : "Revisit in 10 minutes"}</p>${other ? btn("retry:" + index + ":" + current().cards.indexOf(other), "Next card", "play", "primary") : btn("close", "Done")}`,
    );
    return;
  }
  if (a === "search") {
    popup(
      "Search",
      '<input placeholder="Find modules and cards"><div id="results"></div>',
    );
    const search = () => {
      $("#results").innerHTML = ms
        .map((m, k) =>
          [
            [m.name, "module:" + k],
            ...m.cards.map((c, n) => [c.topic, "retry:" + k + ":" + n]),
          ]
            .filter(([t]) =>
              t.toLowerCase().includes($("input").value.toLowerCase()),
            )
            .map(([t, id]) => btn(id, esc(t), "book"))
            .join(""),
        )
        .join("");
    };
    $("input").oninput = search;
    search();
    return;
  }
  if (a === "connect") return connect();
  if (a === "course") return canvas(i);
  if (["reset", "delete", "remove"].includes(a))
    return form(
      "Confirm removal",
      `<p>${a === "reset" ? "Remove every module, including any added to the sample workspace?" : a === "delete" ? "Delete this module and its marks?" : "Delete this source and its cards?"} This cannot be undone.</p>`,
      "Remove",
      () => {
        if (a === "reset") data = blank();
        if (a === "delete") ms.splice(index, 1);
        if (a === "remove") {
          const [doc] = ms[i].docs.splice(j, 1);
          ms[i].cards = ms[i].cards.filter((c) => c.id !== doc.id && c.lectureId !== doc.id);
        }
        index = 0;
        page = "home";
        return finish();
      },
    );
});
render();
function portalMarks(m){
  if(!m.portalKey)return "";
  const marks=(m.portalGrades||[]).map(g=>'<p>'+esc(g.name)+' · <strong>'+esc(g.score)+'</strong></p>').join("");
  return '<section class="box"><h3>Portal marks</h3>'+(m.gradesStale?'<p>Could not refresh grades. Any marks below are from the last sync.</p>':"")+
    (marks||'<p>No published marks available.</p>')+
    '<small>To calculate your target, enter confirmed credits and assessment weights in Edit marks. Portal scores stay separate.</small></section>';
}

async function synchronise(provider,bridge){
 const abort=new AbortController(),signal=abort.signal;
 popup("Syncing university courses",'<p id="syncProgress" role="status">Looking for your modules…</p>'+btn("close","Stop sync"));
 const status=$("#syncProgress");
 const cancel=()=>abort.abort();
 modal.addEventListener("close",cancel,{once:true});
 const request=async params=>{
   const q=new URLSearchParams({id:provider});
   for(const [k,v] of Object.entries(params))if(v!=null)q.set(k,v);
   const r=await fetch(portalAPI+"?"+q,{cache:"no-store",signal});
   if(!r.ok)throw Error("University access expired or a permission is missing. Please reconnect.");
   return r;
 };
 try{
   const result=await syncCourses({
    provider,modules:data.modules,signal,
    list:bridge?.list|| (async params=>(await request(params)).json()),
    grades:bridge?.grades|| (async course=>{
      const rows=[];
      for(let page=1;page<=100;page++){
       const result=await (await request({course,page,grades:1})).json();
       rows.push(...result.items);
       if(!result.next)return rows;
      }
      throw Error("Grade list incomplete");
    }),
    read:async file=>{
      const blob=bridge?await bridge.file(file):await (await request({file:file.id})).blob();
      return extract(new File([blob],file.name));
    },
    progress:text=>{status.textContent=text},
    save:async modules=>{
      const previous=data.modules;
      data.modules=modules;
      try{await save()}catch(err){data.modules=previous;throw err}
    }
   });
   if(!signal.aborted)popup("Sync results",'<p>'+[["Modules",result.courses],["Imported files",result.imported],["Unchanged",result.unchanged],["Published marks",result.marks]].map(([label,count])=>label+" · "+count).join("<br>")+"</p>"+
     (result.failed||result.gradeErrors?'<p>'+result.failed+' file or folder errors. Grades unavailable for '+result.gradeErrors+' modules. Reconnect to retry.</p>':"")+
     "<p>Open a module to check portal marks and start practice.</p>"+btn("home","Show modules","book","primary"));
 }catch(error){
   if(!signal.aborted)popup("Sync interrupted","<p>"+esc(error.message)+" Completed imports are saved.</p>"+btn("connect","Reconnect"));
 }finally{
   modal.removeEventListener("close",cancel);
   bridge?.close();
   render();
 }
}

function openChat(){
 const panel=document.createElement("dialog");
 panel.className="chat-drawer";
 panel.innerHTML='<button type="button" class="border" aria-label="Close tutor">Close chat</button><iframe title="Ask Tiggy" src="/ask-tiggy" allow="microphone \'self\'"></iframe>';
 document.body.append(panel);
 const frame=panel.querySelector("iframe");
 const back=e=>{
   if(e.origin===location.origin && e.source===frame.contentWindow && e.data==="tiggy:close")panel.close();
 };
 window.addEventListener("message",back);
 panel.querySelector("button").onclick=()=>panel.close();
 panel.onclose=()=>{window.removeEventListener("message",back);panel.remove()};
 panel.showModal();
}

if(!preview)window.addEventListener("message",event=>{
 if(event.source!==window || event.origin!==location.origin || event.data?.type!=="tiggy:import" || !event.ports[0])return;
 const port=event.ports[0];
 const {origin,platform}=event.data;
 const close=()=>{port.postMessage({done:true});port.close()};
 if(!["Canvas","Moodle"].includes(platform)||!/^https:\/\/[a-z0-9.-]+$/i.test(origin)||modal.open&&$("#syncProgress"))return close();
 let n=0,stopped=false;
 const pending=new Map();
 port.onmessage=({data})=>{
   if(!data.id&&data.error){
     stopped=true;
     for(const fn of pending.values())fn(data);
   }else pending.get(data.id)?.(data);
 };
 const call=(op,args)=>new Promise((resolve,reject)=>{
   if(stopped)return reject(Error("Portal tab disconnected."));
   const id=++n;
   const timer=setTimeout(()=>{stopped=true;pending.get(id)?.({error:"Portal response timed out."})},45000);
   pending.set(id,data=>{
      clearTimeout(timer);
      pending.delete(id);
      if(data.error)reject(Error(data.error));else resolve(data.result);
   });
   port.postMessage({id,op,args});
 });
 popup("Import from "+platform,"<p>Sync modules, supported files and published marks from <strong>"+esc(origin)+"</strong> into this account on this device?</p><p>Keep both tabs open until the sync finishes.</p>"+btn("import-all","Sync now","feed","primary")+btn("close","Cancel"));
 modal.addEventListener("close",close,{once:true});
 $('[data-act="import-all"]').onclick=()=>{
   modal.removeEventListener("close",close);
   synchronise("browser:"+origin,{
    list:args=>call("list",args),grades:course=>call("grades",course),
    file:async f=>{
      const {data,name,type}=await call("file",f.key);
      const allowed=/\.(pdf|docx|pptx|md|txt)$/i;
      if(!allowed.test(f.name)){
        if(allowed.test(name))f.name=name;
        else {
          const extension={"application/pdf":".pdf","application/vnd.openxmlformats-officedocument.presentationml.presentation":".pptx","application/vnd.openxmlformats-officedocument.wordprocessingml.document":".docx","text/plain":".txt"}[type];
          if(!extension)throw Error("Unsupported file.");
          f.name+=extension;
        }
      }
      return new Blob([Uint8Array.from(atob(data),x=>x.charCodeAt(0))],{type});
    },close
   });
 };
});

const portalAPI=api+"/portal";
async function connect(message="") {
  popup("University portal", `
    <div id="integrations"></div>
    <p role="status" id="portal-note">${esc(message)}</p>
    <h3>Find your university</h3>
    <p>Sign in on your university’s website. Opening it does not give Tiggy access to your account.</p>
    <label>UK university or abbreviation<input id="campus" type="search" placeholder="Search by name, e.g. UCL" autocomplete="off"></label>
    <div id="campuses"></div>
    <hr><details><summary>Desktop helper for Canvas and Moodle</summary><p>Install the <a href="/tiggy-study/tiggy-import.zip" download>Chrome or Edge helper</a> using the included guide. Leave this dashboard open. Sign in to your course dashboard in another tab, then click Tiggy in the extensions menu. Use it only where permitted.</p></details>
    <hr><h3>Import course materials</h3>
    <p>For Moodle, Canvas, Blackboard, Brightspace or another system, download permitted files first. If your university isn’t listed, use your usual student portal.</p>
    <div class="row wrap">${btn("feed","Choose documents","feed","primary")}<label class="border folder">Select folder<input id="folder" type="file" multiple webkitdirectory hidden></label></div>
    <label>Course ZIP<input id="archive" type="file" accept=".zip"></label><p id="zip" role="status"></p>`);
  const box=$("#integrations"), input=$("#campus"),results=$("#campuses");
  const search=()=>{
    const matches=findUniversities(input.value);
    results.innerHTML=matches.map(([name,site,,portal])=>`<a href="${esc(portal||site)}" target="_blank" rel="noopener noreferrer"><strong>${esc(name)} ↗</strong><small>${portal?"Student access":"University website"} · ${esc(new URL(portal||site).hostname)}</small></a>`).join("") || "<p>Use your university’s normal sign-in, then choose your downloaded files below.</p>";
  };
  input.oninput=search;
  search();
  if(!preview){
    fetch(portalAPI+"?list=1",{cache:"no-store"}).then(r=>r.ok?r.json():[]).then(rows=>{
      if(!box.isConnected)return;
      const links=rows.map(c=>`<h4>${esc(c.name)} · ${esc(c.type)}</h4><a href="${portalAPI}?start=1&sync=1&id=${encodeURIComponent(c.id)}">Sign in &amp; sync all modules</a><a href="${portalAPI}?start=1&id=${encodeURIComponent(c.id)}">Choose files manually</a>`);
      if(user.canvas && !rows.some(c=>c.type==="canvas"))links.push('<a href="/api/tiggy-study/canvas?start=1">Sign in with Canvas</a>');
      box.innerHTML=links.length?"<h3>Direct course import</h3><p>Sync saves accessible modules, supported documents and published marks in this browser after sign-in. Choose files manually to skip grades.</p>"+links.join("")+"<hr>":"<small>No university has enabled direct import here. Use the file options below.</small>";
    }).catch(()=>{box.textContent="Direct import unavailable. You can still select files."});
  }
  $("#folder").onchange=e=>{
    const files=Array.from(e.target.files).filter(f=>/\.(pdf|pptx|docx|md|txt)$/i.test(f.name)&&!f.name.startsWith("."));
    if(!files.length){$("#zip").textContent="No supported files found.";return;}
    pick(files,async f=>f);
  };
  $("#archive").onchange = async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 30e6) throw Error("Use an archive under 30 MB.");
      let total = 0;
      const entries = fflate.unzipSync(
        new Uint8Array(await file.arrayBuffer()),
        {
          filter: (f) => {
            if (
              !/\.(pdf|pptx|docx|md|txt)$/i.test(f.name) ||
              f.name.includes("__MACOSX")
            )
              return false;
            if ((total += f.originalSize) > 50e6)
              throw Error("Extract a smaller group of files first.");
            return true;
          },
        },
      );
      const files = Object.entries(entries).map(
        ([path, v]) => new File([v], path.split("/").pop()),
      );
      if (!files.length) throw Error("No supported files found.");
      pick(files, async (f) => f);
    } catch (err) {
      $("#zip").textContent = err.message;
    }
  };
}
function pick(files, read) {
  form(
    "Select documents",
    files
      .map(
        (f, i) =>
          '<label><input type="checkbox" name="' +
          i +
          '"> ' +
          esc(f.webkitRelativePath || f.name) +
          "</label>",
      )
      .join("") + "<hr>",
    "Continue",
    async (v, f) => {
      const result = [];
      for (const i of Object.keys(v)) {
        if (!f.isConnected || !modal.open) return;
        result.push(await read(files[i]));
      }
      if (!result.length) throw Error("Choose at least one document.");
      if (f.isConnected && modal.open) feed(result);
    },
  );
}
async function canvas(course) {
  try {
    const files = [];
    let page = 1;
    while (true) {
      const r = await fetch(
        api +
          "/canvas?" +
          (course ? "course=" + course + "&" : "") +
          "page=" +
          page++,
      );
      if (!r.ok) throw Error("Check your Canvas connection.");
      const { more, items } = await r.json();
      files.push(...items);
      if (!more) break;
    }
    if (!course) {
      popup(
        "Canvas courses",
        files
          .map((f) => btn("course:" + Number(f.id), esc(f.name), "book"))
          .join("") || "No available courses.",
      );
      return;
    }
    pick(
      files.filter((f) => /\.(pdf|pptx|docx|md|txt)$/i.test(f.name)),
      async (f) => {
        const res = await fetch(api + "/canvas?file=" + Number(f.id));
        if (!res.ok)
          throw Error(
            "Could not download " + f.name + ". Check file access and size.",
          );
        return new File([await res.blob()], f.name);
      },
    );
  } catch (err) {
    popup("Canvas", esc(err.message));
  }
}
async function browsePortal(id,course,section) {
  popup("University portal",'<p id="loading-portal" role="status">Checking your course access…</p>');
  const loading=$("#loading-portal");
  const active=()=>loading.isConnected && modal.open;
  try {
    const params=new URLSearchParams({id});
    if(course)params.set("course",course);
    if(section)params.set(section.kind,section.id);
    const rows=[];
    for(let page=1;page<=100;page++){
      params.set("page",String(page));
      const response=await fetch(portalAPI+"?"+params,{cache:"no-store"});
      if(!active())return;
      if(!response.ok)throw Error();
      const {items,next}=await response.json();
      rows.push(...items);
      if(!next)break;
      if(page===100)throw Error();
      params.set("cursor",next);
    }
    if(!active())return;
    if(!rows.length){
      popup("No available materials","<p>No accessible courses or supported documents were returned.</p>"+btn("connect","Back to portals"));
      return;
    }
    if(!course || rows[0].kind) {
      popup(course?"Course content":"Your courses",'<p>Connected for this import. Select what you want to open.</p>'+rows.map((r,i)=>btn("portal-row:"+i,esc(r.name),"book")).join("")+btn("connect","Back to portals"));
      modal.querySelectorAll('[data-act^="portal-row:"]').forEach((b,i)=>b.onclick=()=>browsePortal(id,course||rows[i].id,course?rows[i]:null));
      return;
    }
    pick(rows,async row=>{
      const response=await fetch(portalAPI+"?"+new URLSearchParams({id,file:row.id}),{cache:"no-store"});
      if(!response.ok)throw Error("Could not download "+row.name+". Check permissions or reconnect.");
      return new File([await response.blob()],row.name);
    });
  } catch {
    if(active())connect("Couldn’t read your courses. Check university access or reconnect.");
  }
}
const portal=new URLSearchParams(location.search).get("portal");
if(portal) {
  history.replaceState(null,"",location.pathname);
  if(portal==="open")connect();
  else if(["failed","cancelled"].includes(portal))connect("Sign-in did not complete. Try again or import your files below.");
  else if(portal.startsWith("sync-"))synchronise(portal.slice(5));
  else browsePortal(portal);
}
if (user.canvas && location.search === "?canvas=1") {
  history.replaceState(null, "", location.pathname);
  canvas();
}

}
