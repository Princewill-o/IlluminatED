import { catalogue } from "./styles.mjs";
// Each note contributes at most eight short samples. Use whole words so
// "article" does not select an art theme.
const index = new Map();
catalogue.forEach((row, i) =>
  row.keywords.split(" ").forEach((word) => index.set(word, i)),
);
export function world(modules, override) {
  let seed = 2166136261,
    best = 0,
    choice = 24;
  const scores = catalogue.map(() => 0);
  function sample(s) {
    for (const word of s.toLowerCase().match(/[a-z]+/g) || []) {
      for (const c of word)
        seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0;
      const i = index.get(word) ?? index.get(word.replace(/s$/, ""));
      if (i !== undefined && ++scores[i] > best) {
        best = scores[i];
        choice = i;
      }
    }
  }
  for (const m of modules) {
    sample(m.name);
    for (const d of m.docs) {
      sample(d.name || "");
      for (const p of d.pages.slice(0, 8)) sample(p.slice(0, 600));
    }
  }
  if (!best && modules.length) choice = seed % catalogue.length;
  const row = catalogue.find((r) => r.id === override) || catalogue[choice];
  const hue = row.hue,
    variant = catalogue.indexOf(row);
  return {
    ...row,
    seed,
    variant,
    bg: `hsl(${hue} 51% 16%)`,
    a: `hsl(${hue} 92% 78%)`,
    b: `hsl(${hue + 45 + (variant % 5) * 20} 92% 75%)`,
    choice: variant % 6,
  };
}
export function setTheme(theme) {
  const { family, hue, variant, depth, id } = theme;
  const body = document.body;
  body.dataset.family = family;
  body.dataset.layout = depth ? "spatial" : "flat";
  body.dataset.design = id;
  body.style.setProperty("--h", hue);
  body.style.setProperty("--spacing", 14 + (variant % 7) * 3 + "px");
}
function drawFlat(canvas, ctx, t, rand) {
  const root = canvas.parentElement,
    tags = [...root.querySelectorAll("button")];
  const dots = Array.from({ length: 85 }, () => [rand(), rand()]);
  canvas.removeAttribute("tabindex");
  canvas.setAttribute("aria-label", "Study connections");
  root.querySelector("em").textContent = "2D map";
  function paint() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(devicePixelRatio, 2);
    canvas.width = w * d;
    canvas.height = h * d;
    ctx.scale(d, d);
    const { family, a, b, variant } = t;
    const r = Math.min(w * 0.24, h * 0.34),
      x = w / 2,
      y = h / 2;
    ctx.translate(x, y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const count = 5 + (variant % 6);
    const nodes = Array.from({ length: count }, (_, i) => {
      const v = (i / count) * Math.PI * 2 + variant;
      return [r * Math.cos(v), r * Math.sin(v)];
    });
    function path(points, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach(([u, v]) => ctx.lineTo(u, v));
      ctx.stroke();
    }
    const technical = ["plan", "survey", "screen"].includes(family);
    const ink = ["sketch", "print"].includes(family);
    ctx.globalAlpha = 0.32;
    for (let j = 1; j <= 5; j++) {
      ctx.beginPath();
      ctx.strokeStyle = j % 2 ? a : b;
      ctx.ellipse(0, 0, (r * j) / 4, (r * j) / 4, 0, 0, 7);
      ctx.stroke();
    }
    for (const [u, v] of dots) {
      ctx.fillStyle = a;
      ctx.fillRect((u - 0.5) * w, (v - 0.5) * h, 2, 2);
    }
    ctx.globalAlpha = 1;
    nodes.forEach(([u, v], i) => {
      const color = i % 2 ? a : b;
      const route = technical
        ? [
            [0, 0],
            [u, 0],
            [u, v],
          ]
        : [
            [0, 0],
            [u, v],
          ];
      path(route, color, technical ? 2 : 3);
      if (ink)
        for (const [dx, dy] of dots.slice(0, 5))
          path(
            [
              [0, 0],
              [u * 0.55 + dx * 9, v * 0.45 - dy * 12],
              [u, v],
            ],
            color,
            1,
          );
      ctx.fillStyle = color;
      ctx.beginPath();
      const radius = ((i % 3) + 2) * r * 0.049;
      if (technical || (family === "poster" && i % 2))
        ctx.rect(u - radius, v - radius, 2 * radius, 2 * radius);
      else ctx.arc(u, v, radius, 0, 7);
      ctx.fill();
      if (family === "comic") {
        ctx.lineWidth = 3;
        ctx.strokeStyle = "white";
        ctx.stroke();
      }
    });
    tags.forEach((tag, i) => {
      const u = (i % 2 ? w - tag.offsetWidth - 12 : 12 + tag.offsetWidth) - x,
        v = tag.offsetTop + tag.offsetHeight / 2 - y;
      path(
        [
          [u, v],
          [u * 0.46, v],
          [0, 0],
        ],
        tag.dataset.weak ? "#ffac77" : "#ffffffab",
        1.5,
      );
    });
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.31, 0, 7);
    ctx.fill();
    ctx.fillStyle = t.bg;
    ctx.font = "bold " + Math.round(r * 0.32) + "px DM";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("T", 0, 1);
  }
  const resize = new ResizeObserver(paint);
  resize.observe(root);
  paint();
  return () => resize.disconnect();
}
export function drawWorld(root, theme) {
  const { name, bg, a, b, seed, choice } = theme;
  root.style.setProperty("--sky", bg);
  root.style.setProperty("--light", a);
  root.dataset.style = String(choice);
  root.querySelector("small").textContent = name;
  const canvas = root.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  let random = seed;
  const rand = () =>
    (random = (Math.imul(random, 1664525) + 1013904223) >>> 0) / 4294967296;
  if (!theme.depth) return drawFlat(canvas, ctx, theme, rand);
  const { sin, cos, PI } = Math;
  // Two folded hemispheres sampled along latitude rings.
  const points = [],
    edges = [];
  for (const side of [-1, 1]) {
    const first = points.length;
    for (let i = 0; i <= 25; i++)
      for (let j = 0; j < 42; j++) {
        const u = ((i + 0.3) * PI) / 25.6,
          v = ((j + rand() * 0.45) * PI) / 21;
        const r =
          sin(u) *
          (1 +
            0.115 * sin(9 * v + 5 * u + sin(7 * u)) +
            0.063 * cos(17 * u - 4 * v + seed));
        const x = side * (0.425 + 0.44 * cos(v) * r ** 0.72),
          z = 0.87 * sin(v) * r,
          y = 0.76 * cos(u) + 0.14 * z + 0.16 * Math.max(0, z) * cos(u);
        const k = points.length;
        points.push({ x, y, z, bright: rand(), color: side < 0 ? a : b });
        if (i) edges.push([k, k - 42]);
        if (j) edges.push([k, k - 1]);
        else edges.push([k, k + 41]);
        if (i && j && rand() < 0.38) edges.push([k, k - 43]);
      }
    if (first)
      for (let i = 6; i < 19; i++)
        edges.push([i * 42 + 21, first + i * 42 + 21]);
  }
  let angle = 0.2,
    tilt = 0.72,
    drag,
    last = 0,
    frame,
    visible = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tags = [...root.querySelectorAll("button")];
  const anchors = tags.map(
    (_, i) =>
      points[
        (i % 2) * 1092 +
          (6 + Math.floor(i / 2) * 6) * 42 +
          Math.floor(rand() * 9)
      ],
  );
  function paint() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      d = Math.min(devicePixelRatio, 2),
      s = Math.min(w * 0.35, h * 0.49);
    if (!w) return;
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = w * d;
      canvas.height = h * d;
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const ca = cos(angle),
      sa = sin(angle),
      ct = cos(tilt),
      st = sin(tilt);
    for (const p of points) {
      const z = p.z * ca - p.x * sa;
      p.depth = z * ct + p.y * st;
      const f = s / (1 - 0.22 * p.depth);
      p.X = w / 2 + (p.x * ca + p.z * sa) * f;
      p.Y = h * 0.49 + (p.y * ct - z * st) * f;
    }
    ctx.lineWidth = choice === 3 ? 1.2 : 0.7;
    for (const color of [a, b]) {
      ctx.strokeStyle = ctx.fillStyle = color;
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        for (const [i, j] of edges) {
          const p = points[i],
            q = points[j];
          if (
            p.color !== color ||
            (p.depth < 0 ? 0 : p.depth < 0.54 ? 1 : 2) !== layer
          )
            continue;
          ctx.moveTo(p.X, p.Y);
          ctx.lineTo(q.X, q.Y);
          if (choice === 1 && j === i - 43) {
            ctx.lineTo(points[i - 1].X, points[i - 1].Y);
            ctx.closePath();
          }
        }
        ctx.globalAlpha = [0.095, 0.32, 0.67][layer];
        ctx.stroke();
        if (choice === 1) {
          ctx.globalAlpha = 0.09;
          ctx.fill();
        }
      }
      for (const p of points)
        if (p.color === color && p.bright > 0.58) {
          ctx.globalAlpha = 0.55 + 0.42 * p.depth;
          ctx.beginPath();
          ctx.arc(p.X, p.Y, 0.6 + (p.bright > 0.97 ? 2 : 0), 0, 2 * PI);
          ctx.fill();
        }
    }
    ctx.globalAlpha = 1;
    anchors.forEach((p, i) => {
      const tag = tags[i],
        x = i % 2 ? w - tag.offsetWidth - 12 : 12 + tag.offsetWidth,
        y = tag.offsetTop + tag.offsetHeight / 2;
      ctx.strokeStyle = "#ffffff90";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(p.X, p.Y);
      ctx.stroke();
      ctx.fillStyle = tag.dataset.weak ? "#ffac77" : "white";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 13;
      ctx.beginPath();
      ctx.arc(p.X, p.Y, 4, 0, 2 * PI);
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }
  function spin(t) {
    if (t - last >= 32) {
      if (drag == null) angle += Math.min(t - last, 60) * 0.00012;
      last = t;
      paint();
    }
    frame = requestAnimationFrame(spin);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    paint();
    if (visible && !reduced.matches) frame = requestAnimationFrame(spin);
  }
  canvas.onpointerdown = (e) => {
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag != null) {
      angle += (e.clientX - drag) * 0.014;
      drag = e.clientX;
      paint();
    }
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      angle += e.key === "ArrowLeft" ? -0.25 : 0.25;
      paint();
    }
  };
  const resize = new ResizeObserver(paint),
    view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
  resize.observe(root);
  view.observe(root);
  reduced.addEventListener("change", refresh);
  paint();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    reduced.removeEventListener("change", refresh);
  };
}
