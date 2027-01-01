// Cut-card lion rig. The head, arms and muzzle each move about their own pivot.
export function drawLion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  action: string,
  t: number,
  mouth = 0,
) {
  const ink = "#422440",
    paper = "#fff6dc",
    fur = "#ffbf42",
    shade = "#e47932",
    mane = "#a3402c",
    cream = "#ffebad",
    purple = "#5952ac";
  const { sin, cos, PI } = Math;
  const wave = action === "wave",
    listen = action === "listen",
    book = action === "read",
    party = action === "celebrate",
    hat = action === "graduate";
  const feed = action === "feeding",
    cycle = t % 3.5;
  if (feed && cycle > 1.85 && cycle < 2.46) mouth = 2;
  const bounce = sin(t * 4),
    nod = listen ? sin(t * 5) * 3 : 2 * bounce;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height / 240, height / 240);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const shape = (fill: string, stroke = ink, width = 3) => {
    ctx.fillStyle = fill;
    ctx.fill();
    if (width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };
  function oval(
    a: number,
    b: number,
    r: number,
    h: number,
    color: string,
    width = 3,
  ) {
    ctx.beginPath();
    ctx.ellipse(a, b, r, h, 0, 0, 2 * PI);
    shape(color, ink, width);
  }
  function path(d: string, color: string, width = 3) {
    const p = new Path2D(d);
    ctx.fillStyle = color;
    ctx.fill(p);
    if (width) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.stroke(p);
    }
  }
  function line(
    a: number,
    b: number,
    u: number,
    v: number,
    width: number,
    col: string,
  ) {
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(u, v);
    ctx.lineWidth = width;
    ctx.strokeStyle = col;
    ctx.stroke();
  }
  function paw(a: number, b: number) {
    oval(a, b, 15, 15, fur);
    oval(a, b + 3, 7, 5, shade, 0);
    for (const i of [-1, 0, 1])
      oval(a + i * 7, b - 5 + Math.abs(i) * 2, 2.6, 3.2, mane, 0);
  }
  // Outline and offset paper backing.
  const arms = [-1, 1].map((d) => {
    const up = party || (d < 0 && wave) || (d > 0 && listen);
    return {
      d,
      u: d * (up ? 82 : 49) + (up && !listen ? 9 * sin(t * 6) : 0),
      v: up ? (listen ? -157 + nod : -147 + 10 * cos(t * 6)) : -62 + nod,
    };
  });
  const lift = party ? Math.max(0, sin(t * 5)) * 18 : 0;
  ctx.translate(feed ? 46 : 0, -lift);
  for (const [back, dy] of [
    ["#955f53", 4],
    [paper, 0],
  ] as const) {
    for (const d of [-1, 1]) {
      line(0, -84, d * 28, -15, 39, back);
      line(d * 17, -13, d * 41, -13, 34, back);
    }
    for (const { d, u, v } of arms) line(30 * d, -93, u, v, 43, back);
    line(0, -110, 0, -63, 92, back);
    line(35, -60, 75, -48, 21, back);
    line(75, -48, 90, -84 + 7 * bounce, 20, back);
    line(90, -84 + 7 * bounce, 90, -84 + 7 * bounce, 36, back);
    line(0, -160 + nod + dy, 0, -159 + nod + dy, 164, back);
  }
  const tail = -84 + 7 * bounce;
  for (const color of [ink, fur]) {
    ctx.beginPath();
    ctx.moveTo(36, -58);
    ctx.quadraticCurveTo(86, -18, 90, tail);
    ctx.strokeStyle = color;
    ctx.lineWidth = color === ink ? 15 : 9;
    ctx.stroke();
  }
  oval(90, tail, 12, 16, mane);
  for (const d of [-1, 1]) {
    line(19 * d, -55, 25 * d, -15, 31, ink);
    line(19 * d, -55, 25 * d, -15, 24, purple);
    oval(29 * d, -13, 23, 12, ink);
    oval(29 * d, -16, 21, 10, "#8775dc");
    line(14 * d, -9, 47 * d, -9, 5, paper);
  }
  for (const { d, u, v } of arms) {
    line(32 * d, -92, u, v, 24, ink);
    line(32 * d, -92, u, v, 18, fur);
  }
  path(
    "M-29 -112 Q-49 -112 -57 -86 L-40 -80 L-40 -50 Q0 -42 40 -50 L40 -80 L57 -86 Q49 -112 29 -112 Z",
    "#dfdcf7",
  );
  path("M-31 -109 L-35 -59 Q-5 -49 38 -58 L38 -108 Z", "#fffefa", 0);
  ctx.fillStyle = "#352f71";
  ctx.font = "bold 12px Arial";
  ctx.textAlign = "center";
  ctx.fillText("IlluminatED", 0, -65, 73);
  ctx.save();
  ctx.translate(listen ? 4 : 0, -161 + nod);
  ctx.rotate(listen ? 0.105 + 0.038 * sin(t * 4) : 0.026 * sin(t * 3));
  // Lobed mane and curved highlights.
  ctx.beginPath();
  for (let i = 0; i <= 160; i++) {
    const a = (PI * i) / 80,
      r = 72 + 5 * sin(a * 11) + 2 * cos(a * 6);
    ctx.lineTo(r * cos(a), r * sin(a));
  }
  ctx.closePath();
  shape(mane, ink, 4);
  oval(0, -5, 63, 62, "#cc5828", 0);
  for (const d of [-1, 1]) {
    oval(d * 47, -37, 17, 18, fur);
    oval(d * 47, -37, 10, 11, mane, 2);
  }
  oval(0, 1, 54, 55, shade);
  oval(-2, -3, 51, 50, fur, 0);
  path(
    "M-25 -46 Q-12 -61 7 -49 L2 -56 Q27 -54 28 -37 Q18 -45 9 -35 Q-9 -23 -25 -46",
    mane,
    2,
  );
  for (const d of [-1, 1]) {
    const a = d * 21;
    line(a - 5, -20, a + 5, -21, 4, mane);
    if (t % 3.8 > 3.63 || party) line(a - 6, -3, a + 6, -4, 4, ink);
    else {
      oval(a, -5, 6, 10, ink, 0);
      oval(a - 2, -10, 2.8, 3.2, "white", 0);
    }
    oval(d * 35, 10, 9, 4, "#f38550", 0);
  }
  oval(0, 22, 27, 21, cream, 0);
  if (!mouth) {
    ctx.beginPath();
    ctx.moveTo(-10, 23);
    ctx.quadraticCurveTo(0, 32, 10, 23);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    const w = [0, 15, 13, 7][mouth],
      h = [0, 5, 10, 9][mouth];
    oval(0, 25, w, h, ink, 2);
    oval(0, 25 + h * 0.5, w * 0.68, h * 0.35, "#fb7773", 0);
    if (mouth !== 3) oval(0, 25 - h * 0.66, w * 0.72, 2, paper, 0);
  }
  for (const d of [-1, 1]) oval(d * 10, 14, 13, 8, cream, 0);
  path("M-10 7 Q0 1 10 7 Q0 23 -10 7", ink);
  oval(-3, 7, 3, 1.5, paper, 0);
  if (hat) {
    path("M-36 -75 H36 V-51 Q0 -61 -36 -51 Z", purple);
    path("M-65 -79 L0 -101 L65 -79 L0 -58 Z", "#393669");
    line(0, -79, 52, -77, 3, fur);
    line(52, -77, 55, -48, 3, fur);
    oval(55, -46, 4, 6, fur, 1);
  }
  ctx.restore();
  for (const { u, v } of arms) paw(u, v);
  if (book) {
    path("M0 -56 L-40 -63 L-42 -34 L0 -26 L42 -34 L40 -63 Z", purple);
    for (const d of [-1, 1]) {
      line(0, -60, d * 35, -66, 6, paper);
      paw(d * 42, -48);
    }
  }
  if (listen)
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(80, -160, 23 + 8 * i + 3 * sin(t * 6), -0.74, 0.74);
      ctx.lineWidth = 5;
      ctx.strokeStyle = i === 1 ? "#ffcc58" : paper;
      ctx.stroke();
    }
  if (feed && cycle < 2.45) {
    const phase = Math.min(1, Math.max(0, (cycle - 1.35) / 1.1));
    ctx.save();
    ctx.translate(-158 * (1 - phase), -95 - 41 * phase - 61 * sin(phase * PI));
    ctx.rotate(-0.18 + phase * PI * 2);
    const size = Math.min(1, 0.36 + cycle * 2, (1 - phase) * 4);
    ctx.scale(size, size);
    if (cycle < 1.1) {
      for (let i = 0; i < 3; i++) {
        ctx.rotate(0.16);
        path("M-30 -40 H18 L30 -28 V40 H-30 Z", paper);
        path("M18 -40 L30 -28 H18 Z", fur, 1);
      }
      for (let i = 0; i < 5; i++)
        line(-20, -23 + i * 12, i === 4 ? 6 : 17, -23 + i * 12, 3, purple);
    } else {
      path(
        "M-32 6 C-45 -28 -4 -36 13 -18 Q54 9 27 22 Q-23 42 -32 6",
        "#bd4843",
        5,
      );
      oval(-8, -4, 13, 12, cream, 2);
      oval(-8, -4, 7, 6, "#b34c39", 1);
      line(9, 10, 21, 4, 4, "#ffb6a1");
    }
    if (Math.abs(cycle - 1.1) < 0.22)
      for (let j = 0; j < 8; j++) {
        ctx.rotate(PI / 4);
        line(0, 45, 0, 57, 5, fur);
      }
    ctx.restore();
  }
  if (action === "think") {
    ctx.fillStyle = ink;
    ctx.font = "bold 52px Arial";
    ctx.fillText("?", 87, -199 + nod);
  }
  ctx.restore();
}
