import {
  bus,
  cab,
  clockTower,
  college,
  hallArch,
  shop,
  student,
  underground,
  wheel,
} from "./london-art";
import { drawLion } from "./paper-lion";
let grain: HTMLCanvasElement | undefined;
function texture(ctx: CanvasRenderingContext2D) {
  if (!grain) {
    grain = document.createElement("canvas");
    grain.width = grain.height = 256;
    const g = grain.getContext("2d")!;
    const data = g.createImageData(256, 256);
    let seed = 123;
    for (let i = 0; i < data.data.length; i += 4) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      const tone = seed >>> 24;
      data.data[i] = tone;
      data.data[i + 1] = tone;
      data.data[i + 2] = tone;
      data.data[i + 3] = 38;
    }
    g.putImageData(data, 0, 0);
  }
  ctx.save();
  ctx.resetTransform();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = ctx.createPattern(grain, "repeat")!;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.globalCompositeOperation = "source-over";
  const radius = ctx.canvas.width * 0.67;
  const shade = ctx.createRadialGradient(
    ctx.canvas.width * 0.43,
    ctx.canvas.height * 0.43,
    radius * 0.18,
    ctx.canvas.width * 0.5,
    ctx.canvas.height * 0.5,
    radius,
  );
  shade.addColorStop(0, "#fff7da00");
  shade.addColorStop(1, "#42172c66");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
export function drawCampus(
  ctx: CanvasRenderingContext2D,
  progress: number,

  time = 0,
  portrait?: { action: string; mouth: number },
) {
  const scale = ctx.canvas.height / 260;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const w = ctx.canvas.width / scale,
    h = 260,
    c = w / 2,
    horizon = 128,
    focal = w < 460 ? 200 : 255;
  const camera = progress * 50 - 16,
    eye = 1.95 + 0.25 * Math.sin(progress * Math.PI * 2);
  const pan = Math.sin(progress * 2 * Math.PI) * 0.44;
  const { sin } = Math;
  const round = Math.round;
  ctx.imageSmoothingEnabled = true;
  const rect = (
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
  ) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  const ellipse = (
    x: number,
    y: number,
    r: number,
    b: number,
    color: string,
  ) => {
    ctx.beginPath();
    ctx.ellipse(x, y, r, b, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const gold = "#ffcc58",
    cream = "#ffedbc",
    ink = "#342751",
    plum = "#574485";
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  const dusk = Math.max(0, Math.min(1, (progress - 0.55) * 2.7));
  g.addColorStop(
    0,
    `rgb(${98 + 50 * dusk},${168 - 59 * dusk},${245 - 32 * dusk})`,
  );
  g.addColorStop(0.68, "#ffceba");
  g.addColorStop(1, "#ffe9aa");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const sun = c + 74 - progress * 110;
  for (const r of [60, 45, 32]) ellipse(sun, 38 + dusk * 40, r, r, "#ffe79c4d");
  ellipse(sun, 38 + dusk * 40, 26, 26, "#ffdf93");
  ellipse(sun, 38 + dusk * 40, 21, 21, cream);
  ctx.shadowColor = "#58273844";
  ctx.shadowOffsetY = 2 * scale;
  ctx.shadowBlur = scale * 1.6;
  for (let i = 0; i < 10; i++) {
    const x = ((67 * i + progress * 32 + time * (i % 2 ? 4 : 2)) % 670) - 45,
      y = 13 + ((i * 43) % 76);
    ctx.beginPath();
    ctx.moveTo(x - 33, y + 4);
    ctx.bezierCurveTo(x - 32, y - 5, x - 25, y - 7, x - 15, y - 5);
    ctx.bezierCurveTo(x - 9, y - 21, x + 11, y - 18, x + 14, y - 7);
    ctx.quadraticCurveTo(x + 30, y - 11, x + 35, y + 4);
    ctx.closePath();
    ctx.fillStyle = "#fff4df";
    ctx.fill();
  }
  ctx.shadowColor = "transparent";
  // A flock banks across the river. Wing beats are staggered along its arc.
  for (let i = 0; i < 6; i++) {
    const x = ((time * 20 + 185) % (w + 230)) - 100 + i * 14,
      y = 23 + 7 * sin(time * 0.78 + i * 0.57) + Math.abs(i - 3) * 2.8;
    const tip = sin(time * 5 + i) * 3;
    ctx.strokeStyle = "#49376b";
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(x - 5, y + tip);
    ctx.quadraticCurveTo(x - 2, y - 2, x, y + 1);
    ctx.quadraticCurveTo(x + 1, y - 2, x + 5, y + tip);
    ctx.stroke();
  }
  for (let i = 0; i < 21; i++) {
    const x = i * 34 - 22 - pan * 9;
    ellipse(x, 128, 45, 21 + 17 * Math.sin(i * 7), "#9d8bc6");
  }
  for (let i = 0; i < 23; i++) {
    const x = i * 32 - 25 - pan * 15,
      y = 113 + 13 * sin(i * 1.6);
    rect(x, y, 31, 42, "#6667a5");
    for (let j = 0; j < 4; j++) rect(x + 4 + j * 7, y + 4, 3, 6, cream);
  }
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = ctx.shadowOffsetY = 0;
  rect(0, horizon, w, h - horizon, "#509d85");
  // Project each row of the courtyard and the parquet library floor.
  for (let y = horizon + 1; y < h; y++) {
    const s = (y - horizon) / eye,
      z = camera + focal / s,
      library = z > 10 && z < 28;
    const x = c - pan * s;
    if (z < 0) {
      const road = z < -4.68 && z > -11.8;
      rect(0, y, w, 1.25, road ? "#45445c" : "#b78d79");
      if (road) {
        for (let i = -3; i <= 3; i++)
          rect(x + (i * 0.7 - 0.22) * s, y, 0.44 * s, 1, "#ffeacb");
        if ((z > -5.18 && z < -4.95) || (z > -5.48 && z < -5.35))
          rect(0, y, w, 1, gold);
        if ((z > -11.55 && z < -11.41) || (z > -11.27 && z < -11.15))
          rect(0, y, w, 1, gold);
        if (z > -8.35 && z < -8.2)
          for (let i = -5; i <= 5; i++)
            if (Math.abs(i) > 1) rect(x + i * 2.4 * s, y, 1.24 * s, 1, cream);
      } else {
        for (let i = -9; i <= 9; i++)
          rect(
            x + (i + (Math.floor(z) % 2) * 0.5) * s,
            y,
            0.03 * s,
            1,
            "#896761",
          );
        if (z % 1 > -0.06) rect(0, y, w, 1, "#7c6159");
      }
      continue;
    }
    rect(x - 4 * s, y, 8 * s, 1.25, library ? "#794451" : "#efbc87");
    rect(x - 2.86 * s, y, 5.72 * s, 1.25, library ? "#be7758" : "#f7d59f");
    for (const side of [-1, 1])
      rect(x + side * 2.66 * s, y, 0.075 * s, 1, library ? gold : "#cf886d");
    if (z % 1 < 0.032 && s > 12)
      rect(x - 3 * s, y, 6 * s, 1, library ? "#8d4852" : "#eab085");
  }
  const items: {
    z: number;
    paint: (s: number, x: number, y: number) => void;
  }[] = [];
  function put(
    z: number,
    x: number,
    paint: (s: number, x: number, y: number) => void,
  ) {
    items.push({ z, paint: (s, u, y) => paint(s, u + x * s, y) });
  }
  function sprite(
    z: number,
    x: number,
    width: number,
    image: HTMLCanvasElement,
    flip = false,
  ) {
    put(z, x, (s, u, y) => {
      const a = s * width,
        b = (a * image.height) / image.width;
      if (u + a / 2 < 0 || u - a / 2 > w) return;
      if (flip) {
        ctx.save();
        ctx.translate(u, 0);
        ctx.scale(-1, 1);
        u = 0;
      }
      // Offset card stock follows the same perspective as the printed face.
      ctx.shadowOffsetX = scale * 1.15;
      ctx.shadowOffsetY = scale * 1.75;
      ctx.shadowColor = "#35143375";
      ctx.shadowBlur = scale * 0.75;
      ctx.drawImage(image, u - a / 2, y - b, a, b);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
      if (flip) ctx.restore();
    });
  }
  // Westminster skyline and the university quadrangle beyond the library.
  sprite(60, 0, 42, college());

  sprite(8.9, 7.65, 5.3, shop("STUDENT HELP", false));
  sprite(8.9, -7.65, 5.3, shop("STUDY CENTRE", false));
  sprite(5, -13.8, 3.05, clockTower());
  put(6, 14.4, (s, x, y) => {
    if (x > w + s * 5) return;
    ctx.save();
    ctx.translate(x, y - 5.9 * s);
    ctx.lineWidth = 0.23 * s;
    ctx.strokeStyle = cream;
    ctx.beginPath();
    ctx.moveTo(-2.2 * s, 5.9 * s);
    ctx.lineTo(0, 0);
    ctx.lineTo(2.2 * s, 5.9 * s);
    ctx.stroke();
    ctx.rotate(time * 0.16);
    ctx.drawImage(wheel(), -4.8 * s, -4.8 * s, 9.6 * s, 9.6 * s);
    ctx.restore();
  });
  sprite(-2, -6.35, 5.65, shop("STARBUCKS", true));
  sprite(-2, 6.35, 5.65, shop("UNDERGROUND", false));
  sprite(-4.4, 2.55, 1.78, underground());
  const arrive = (t: number) => 1 - (1 - Math.min(1, t)) ** 3;
  sprite(-5.7, -13 + 3.6 * arrive((time + 0.6) / 3), 6.1, bus());
  sprite(-9.7, 9 - 4.3 * arrive((time + 1.2) / 4), 3.6, cab());
  sprite(-1.97, 12, 5.7, shop("BOOKS", false));
  sprite(-1.97, -12, 5.7, shop("BAKERY", false));
  sprite(-1.9, 17.6, 5.6, shop("CAFÉ", true));
  sprite(-1.9, -17.6, 5.6, shop("LIBRARY", false));
  // Belisha beacons on the crossing.
  for (const side of [-1, 1]) {
    put(-5.2, side * 2.55, (s, x, y) => {
      for (let i = 0; i < 10; i++)
        rect(
          x - 0.055 * s,
          y - (i + 1) * 0.23 * s,
          0.11 * s,
          0.24 * s,
          i % 2 ? ink : cream,
        );
      ellipse(x, y - 2.36 * s, 0.32 * s, 0.32 * s, "#ffde8759");
      ellipse(
        x,
        y - 2.36 * s,
        0.2 * s,
        0.2 * s,
        sin(time * 4) > 0 ? cream : gold,
      );
    });
    const z = -8.9 + side * sin(time * 0.48) * 2.45;
    sprite(
      z,
      side * 0.9,
      1.06,
      student(side + 3, Math.floor(time * 9) % 8),
      side < 0,
    );
  }
  sprite(34, 6.5, 5.4, shop("HELP CENTRE", false));
  for (const side of [-1, 1]) {
    for (const z of [-4, 1, 7, 30, 38]) {
      put(z, side * (z < 0 ? 7.15 : 3.94), (s, x, y) => {
        const r = (u: number, v: number, a: number, b: number, col: string) =>
          rect(x + u * s, y - v * s, a * s, b * s, col);
        r(-0.055, 3.26, 0.11, 3.26, ink);
        r(-0.13, 0.6, 0.26, 0.6, ink);
        r(-0.23, 3.65, 0.46, 0.6, ink);
        r(-0.17, 3.56, 0.34, 0.4, cream);
        r(-0.025, 3.6, 0.05, 0.52, ink);
        r(-0.33, 3.73, 0.66, 0.09, ink);
        r(-0.14, 3.87, 0.28, 0.18, ink);
        r(-0.05, 3.97, 0.1, 0.15, gold);
      });
    }
  }
  // Paths stay to either side of the camera so the walkers never fill the lens.
  for (const [i, z] of [
    -4.3, -4, -3.4, -2.9, 2, 3, 5, 8, 13, 17, 20, 25, 30, 33, 36, 38, 42, 43,
    46, 47,
  ].entries()) {
    const phase = time * (0.45 + (i % 3) * 0.07) + i * 7.2;
    const side = i % 2 ? 1 : -1;
    const lane = z < 0 ? 2.25 : z < 10 ? 2.72 : z < 28 ? 2.68 : 3.18;
    const x = side * (lane + (z < 0 ? 1.26 : 0.53) * sin(phase));
    const step = Math.floor((time * 12 + i * 4) % 8);
    const height = 1.62 + 0.13 * (i % 3);
    put(z + 0.1, x, (s, u, y) =>
      ellipse(u, y, s * 0.34, 0.062 * s, "#4b264568"),
    );
    sprite(
      z,
      x,
      (height * 34) / 54,
      student(i % 10, step),
      side * Math.cos(phase) < 0,
    );
  }
  for (const z of [12, 16, 20, 24, 27.8]) sprite(z, 0, 7.94, hallArch());
  function gate(z: number) {
    put(z, 0, (s, x, y) => {
      const r = (u: number, v: number, a: number, b: number, col: string) =>
        rect(x + u * s, y - v * s, a * s, b * s, col);
      for (const side of [-1, 1]) {
        const start = side < 0 ? -13 : 2.3;
        r(start, 5.4, 10.7, 5.4, "#ad5261");
        r(start, 5.6, 10.7, 0.46, ink);
        for (let k = 0; k < 6; k++) {
          const u = side * (3.8 + 1.6 * k);
          r(u - 0.49, 4.39, 0.98, 3.7, plum);
          r(u - 0.4, 4.3, 0.8, 3.5, cream);
          r(u - 0.05, 4.4, 0.1, 3.7, ink);
          r(u - 0.48, 3.3, 0.96, 0.13, ink);
        }
        const u = side * 2.42;
        r(u - 0.39, 4.96, 0.78, 5, cream);
        r(u + 0.16, 5, 0.22, 5, "#d88d65");
        for (const v of [0.45, 4.56]) r(u - 0.55, v, 1.1, 0.46, ink);
        r(u - 0.54, 4.48, 1.08, 0.17, gold);
      }
      r(-3, 6, 6, 1.6, ink);
      r(-2.88, 5.92, 5.76, 1.36, plum);
      for (let j = 0; j < 16; j++) {
        const a = 3.4 - j * 0.2;
        r(-a, 6.11 + j * 0.067, 2 * a, 0.11, j < 3 ? ink : "#60519b");
      }
      r(-1.8, 5.69, 3.6, 0.91, ink);
      ctx.fillStyle = cream;
      ctx.textAlign = "center";
      ctx.font = "bold " + Math.max(5, round(s * 0.45)) + "px monospace";
      ctx.fillText(
        z === 10 ? "GREAT HALL" : "QUAD",
        round(x),
        round(y - 5.07 * s),
      );
    });
  }
  gate(10);
  gate(28);
  for (const side of [-1, 1]) {
    for (const z of [32, 36, 40, 44, 48, 52]) {
      put(z, side * (4.5 + 0.48 * sin(z * 2)), (s, x, y) => {
        if (x < -2 * s || x > w + 2 * s) return;
        ellipse(x, y, 1.2 * s, 0.19 * s, "#36776d");
        rect(x - 0.18 * s, y - 2.9 * s, 0.36 * s, 2.9 * s, "#713e47");
        for (let i = 0; i < 3; i++) {
          const u =
              x + 0.39 * s * sin(i * 4) + 0.055 * s * sin(time * 1.9 + i + z),
            v = y - (2.4 + 0.55 * i) * s;
          ellipse(u, v, 1.16 * s, 1.1 * s, "#225b65");
          ellipse(u - 0.15 * s, v - 0.27 * s, s, 0.86 * s, "#368c74");
          ellipse(u - 0.28 * s, v - 0.65 * s, 0.67 * s, 0.48 * s, "#83c776");
        }
      });
    }
    for (let i = 0; i < 48; i++) {
      const z = 10.12 + i * 0.375;
      put(z, 3.65 * side, (s, x, y) => {
        const left = side < 0 ? x - 0.65 * s : x;
        rect(left, y - 5.6 * s, 0.7 * s, 5.6 * s, ink);
        for (let shelf = 0; shelf < 6; shelf++) {
          const v = y - (0.25 + shelf * 0.88) * s;
          const size = (0.48 + 0.24 * (0.5 + 0.5 * sin(i * 28 + shelf))) * s;
          rect(
            left,
            v - size,
            0.63 * s,
            size,
            ["#cd6770", "#5796a1", "#8764aa", "#ea8859", "#567aba"][
              (i + shelf * 3) % 5
            ],
          );
          rect(left, v - size + 0.12 * s, 0.65 * s, 0.052 * s, cream);
          rect(left, v, 0.8 * s, 0.12 * s, "#df966b");
        }
        if (i % 8 === 0) {
          rect(x - 0.12 * s, y - 5.55 * s, 0.24 * s, 5.55 * s, "#69384c");
          rect(x - 0.06 * s, y - 5.55 * s, 0.07 * s, 5.55 * s, gold);
          const u = x - side * 0.65 * s;
          rect(u - 0.18 * s, y - 4.2 * s, 0.36 * s, 0.76 * s, ink);
          rect(u - 0.13 * s, y - 4.1 * s, 0.26 * s, 0.54 * s, cream);
          rect(u - 0.04 * s, y - 5.6 * s, 0.08 * s, 1.42 * s, ink);
        }
      });
    }
  }
  // Ceiling beams retreat toward the open courtyard.
  for (let i = 0; i < 36; i++)
    put(10.15 + i * 0.5, 0, (s, x, y) => {
      rect(
        x - 4.1 * s,
        y - 5.86 * s,
        8.2 * s,
        0.64 * s,
        i % 6 === 0 ? ink : "#824353",
      );
      if (i % 6 === 0) rect(x - 4 * s, y - 5.29 * s, 8 * s, 0.08 * s, gold);
      for (const dx of [-2, -1, 0, 1, 2])
        rect(x + dx * s, y - 5.37 * s, 0.06 * s, 0.15 * s, "#e4a35c");
    });
  for (const [i, z] of [6, 22, 40].entries()) {
    put(z, [-2.04, 2.18, 0][i], (s, x, y) => {
      if (portrait || x < -2 * s || x > w + 2 * s) return;
      ellipse(x, y, s * 1.08, s * 0.18, "#51213e50");
      drawLion(ctx, x, y, s * 3.13, ["wave", "read", "graduate"][i], time);
    });
  }
  for (let i = 0; i < 66; i++) {
    const z = 37 + (i % 7) * 0.86;
    put(z, Math.sin(i * 73) * 5, (s, x, y) => {
      const v =
        y - (5.55 - ((i * 1.9 + time * (0.55 + 0.08 * (i % 4))) % 5.5)) * s;
      x += 0.37 * s * sin(i + time * 2);
      if (Math.abs(x - c) < 1.38 * s) return;
      rect(x, v, 0.12 * s, 0.18 * s, [gold, "#ff6191", plum, "#fffbea"][i % 4]);
    });
  }
  for (const { z, paint } of items.sort((a, b) => b.z - a.z)) {
    const d = z - camera;
    if (d <= 0.62 || d > 90) continue;
    const s = focal / d;
    paint(s, c - pan * s, horizon + eye * s);
  }
  if (camera > 10 && camera < 28) {
    // Warm cut-paper beams and motes over the library aisle.
    ctx.save();
    ctx.globalAlpha = Math.min(1, camera - 10, 28 - camera);
    for (let i = 0; i < 3; i++) {
      const x = w * (i * 0.32 + 0.08);
      ctx.fillStyle = "#ffedb218";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 26, 0);
      ctx.lineTo(x + 145, 260);
      ctx.lineTo(x + 58, 260);
      ctx.fill();
    }
    for (let i = 0; i < 36; i++)
      ellipse(
        (i * 127 + time * 5) % w,
        18 + ((i * 113) % 215) + 4 * sin(i + time),
        0.85,
        0.85,
        "#ffefc5bd",
      );
    ctx.restore();
  }
  if (portrait) {
    ctx.fillStyle = "#ffdfa451";
    ctx.fillRect(0, 0, w, h);
    ellipse(
      c + (portrait.action === "feeding" ? 42 : 0),
      241,
      67,
      10,
      "#46214068",
    );
    drawLion(
      ctx,
      c,
      241,
      portrait.action === "graduate" ? 203 : 218,
      portrait.action,
      time,
      portrait.mouth,
    );
  }
  texture(ctx);
}
