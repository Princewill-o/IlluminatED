// Print each set piece once, with a cream cutting margin and a dark cardboard back.
const tiles = new Map<string, HTMLCanvasElement>();
const navy = "#26243f",
  slate = "#454566",
  gold = "#ffcc60",
  ivory = "#fff1c7",
  red = "#e72e43",
  mint = "#a4ded4";
function brush(ctx: CanvasRenderingContext2D) {
  function box(x: number, y: number, w: number, h: number, col: string) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }
  function disk(x: number, y: number, r: number, col: string) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  }
  function line(
    x: number,
    y: number,
    a: number,
    b: number,
    col: string,
    size = 1,
  ) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.strokeStyle = col;
    ctx.lineCap = "round";
    ctx.lineWidth = size;
    ctx.stroke();
  }
  function text(s: string, x: number, y: number, size: number, col = ivory) {
    ctx.font = "900 " + size + "px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = col;
    ctx.fillText(s, x, y);
  }
  return { box, disk, line, text };
}
function tile(
  key: string,
  w: number,
  h: number,
  paint: (b: ReturnType<typeof brush>) => void,
) {
  const found = tiles.get(key);
  if (found) return found;
  const canvas = document.createElement("canvas");
  const person = key.startsWith("person");
  const scale = person ? 4 : w > 500 ? 2 : 3,
    edge = person ? 1.45 : 2.35,
    pad = 4;
  const face = document.createElement("canvas");
  face.width = canvas.width = (w + pad * 2) * scale;
  face.height = canvas.height = (h + pad * 2) * scale;
  const front = face.getContext("2d")!;
  front.scale(scale, scale);
  front.translate(pad, pad);
  paint(brush(front));
  const ctx = canvas.getContext("2d")!;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.drawImage(face, Math.cos(a) * edge * scale, Math.sin(a) * edge * scale);
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#fff7df";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(face, 0, 0);
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = "#42133519";
  ctx.beginPath();
  ctx.moveTo(canvas.width * 0.95, 0);
  ctx.lineTo(canvas.width, 0);
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(canvas.width * 0.38, canvas.height);
  ctx.fill();
  face.width = 0;
  tiles.set(key, canvas);
  return canvas;
}
export function shop(title: string, green: boolean) {
  const station = title === "UNDERGROUND",
    sign = station ? "#22388c" : green ? "#006548" : "#5c3997";
  return tile(title, 230, 238, ({ box, disk, line, text }) => {
    box(2, 14, 226, 224, navy);
    box(6, 19, 218, 210, green ? "#994650" : "#c27053");
    for (let y = 20; y < 141; y += 5)
      for (let x = 7 + (y % 2) * 7; x < 218; x += 14)
        box(x, y, 12, 4, (x * y) % 13 < 6 ? "#ffffff14" : "#36152b17");
    for (const y of [10, 70, 132]) {
      box(0, y, 230, 8, navy);
      box(0, y, 230, 4, "#efbe8c");
      box(2, y, 226, 1, ivory);
    }
    for (const x of [15, 62, 139, 186]) {
      box(x, 0, 16, 10, navy);
      box(x - 2, 0, 20, 3, "#d78669");
    }
    for (const y of [26, 86])
      for (let x = 18; x < 211; x += 41) {
        box(x - 3, y - 4, 32, 44, "#622f41");
        box(x - 2, y - 2, 30, 42, "#e9b584");
        box(x, y, 26, 38, navy);
        for (const dx of [3, 14])
          for (const dy of [3, 19]) {
            box(x + dx, y + dy, 9, 14, dy === 3 ? "#7b95bb" : gold);
            box(x + dx, y + dy, 9, 3, dy === 3 ? "#596184" : "#efa455");
          }
        box(x - 4, y + 37, 34, 3, ivory);
        if (x % 2 === 0) {
          box(x, y + 34, 26, 4, "#357663");
          for (let i = 0; i < 7; i++)
            box(
              x + 4 * i,
              y + 31 + (i % 3),
              3,
              3,
              i % 2 ? "#f47783" : "#69ab71",
            );
        }
      }
    box(5, 138, 220, 98, navy);
    box(10, 141, 210, 26, sign);
    text(title, 115, 160, title.length > 13 ? 15 : 20);
    for (const x of [10, 83, 156]) {
      box(x, 171, 64, 64, sign);
      box(x + 4, 175, 56, 58, navy);
      for (const dx of [8, 34]) {
        box(x + dx, 179, 22, 49, station ? slate : "#f9a759");
        box(x + dx, 181, 22, 18, station ? navy : ivory);
        box(x + dx, 202, 22, 17, station ? "#69668c" : "#cf6251");
        line(x + dx, 193, x + dx + 16, 179, "#ffffff90", 2);
      }
      box(x + 6, 212, 52, 4, navy);
    }
    if (station) {
      for (let i = 0; i < 6; i++)
        box(76 - i * 2, 211 + i * 5, 78 + i * 4, 3, "#a3949a");
      box(80, 172, 70, 39, navy);
      text("TRAINS ↓", 115, 191, 11);
    } else
      for (let i = 0; i < 18; i++) {
        box(7 + i * 12, 168, 12, 10, i % 2 ? sign : ivory);
        disk(13 + i * 12, 178, 6, i % 2 ? sign : ivory);
      }
    for (const x of [12, 216]) {
      box(x - 7, 217, 14, 21, "#963f45");
      disk(x, 210, 12, "#194d51");
      disk(x - 3, 206, 9, "#429363");
    }
  });
}
export function underground() {
  return tile("tube", 120, 182, ({ box, disk, text }) => {
    box(56, 51, 8, 131, navy);
    box(57, 51, 2, 131, "#9095a9");
    disk(60, 47, 45, "#a72241");
    disk(60, 45, 44, red);
    disk(60, 45, 28, "#fffbef");
    box(0, 34, 120, 23, "#172978");
    text("UNDERGROUND", 60, 50, 13, "white");
  });
}
export function bus() {
  return tile("bus", 246, 112, ({ box, disk, text }) => {
    box(3, 7, 238, 94, navy);
    box(6, 2, 231, 99, "#a61f39");
    box(2, 6, 231, 89, red);
    box(7, 4, 223, 4, "#ff7966");
    for (const y of [12, 60]) {
      box(4, y, 228, 30, navy);
      for (let i = 0; i < 9; i++) {
        const x = 8 + i * 25;
        box(x, y + 3, 21, 22, "#557393");
        box(x, y + 3, 21, 7, "#9cc7da");
        if (i % 3) {
          disk(x + 9, y + 16, 5, i % 2 ? "#452940" : "#e69469");
          box(x + 4, y + 20, 12, 5, navy);
        }
      }
    }
    box(10, 44, 155, 14, ivory);
    text("LONDON   •   STUDENT TRAVEL", 87, 54, 8, navy);
    box(173, 44, 59, 14, navy);
    text("73   CITY", 202, 55, 11, gold);
    for (const x of [30, 179]) {
      box(x, 60, 22, 40, navy);
      box(x + 3, 63, 6, 30, "#78acba");
      box(x + 13, 63, 6, 30, "#78acba");
    }
    for (const x of [64, 211]) {
      disk(x, 99, 12, navy);
      disk(x, 99, 7, "#9e8797");
      disk(x, 99, 3, slate);
    }
    box(230, 90, 10, 5, ivory);
  });
}
export function clockTower() {
  return tile("westminster", 86, 350, ({ box, disk, line }) => {
    box(14, 109, 58, 241, "#9b5748");
    box(18, 111, 40, 239, "#e69f58");
    for (let x = 18; x < 72; x += 8) {
      box(x, 176, 3, 174, "#643d4d");
      box(x + 3, 176, 2, 174, ivory);
    }
    for (const y of [103, 170, 214, 265, 310]) {
      box(9, y, 68, 8, navy);
      box(10, y, 66, 4, gold);
    }
    for (let i = 0; i < 53; i++) {
      const a = Math.floor(i * 0.54);
      box(43 - a, 12 + i, 2 * a + 1, 1, slate);
      box(43 - a, 12 + i, 3, 1, navy);
    }
    box(42, 1, 3, 50, gold);
    box(17, 63, 52, 33, "#a9684c");
    for (let i = 0; i < 6; i++) box(20 + i * 8, 68, 4, 23, navy);
    for (let i = 0; i < 9; i++) box(15 - i, 94 + i, 56 + 2 * i, 1, slate);
    for (const x of [9, 70]) {
      box(x, 77, 7, 94, gold);
      box(x + 2, 70, 3, 20, navy);
    }
    disk(43, 140, 29, navy);
    disk(43, 140, 25, ivory);
    for (let i = 0; i < 12; i++)
      disk(
        43 + 21 * Math.cos((i * Math.PI) / 6),
        140 + 21 * Math.sin((i * Math.PI) / 6),
        1,
        navy,
      );
    line(43, 140, 33, 129, navy, 3);
    line(43, 140, 57, 130, navy, 2);
  });
}
export function wheel() {
  return tile("eye", 212, 212, ({ line, disk }) => {
    for (let n = 0; n < 32; n++) {
      const angle = (n * Math.PI) / 16;
      const x = 106 + 98 * Math.cos(angle),
        y = 106 + 98 * Math.sin(angle);
      line(106, 106, x, y, "#ffe5ce");
      line(
        x,
        y,
        106 + 98 * Math.cos(angle + 0.197),
        106 + 98 * Math.sin(angle + 0.197),
        ivory,
        3,
      );
      disk(x, y, 4, slate);
      disk(x, y - 1, 3, mint);
    }

    disk(106, 106, 7, navy);
  });
}
export function student(id: number, step: number) {
  return tile("person" + id + "-" + step, 34, 54, ({ box, disk, line }) => {
    const skin = ["#874b37", "#f2bd8a", "#ad6347", "#ffce9b"][id % 4],
      shirt = ["#f6a41d", "#ac68da", "#4eb6bb", "#df4e52", "#365198"][id % 5];
    const stride = Math.round(Math.sin((step * Math.PI) / 4) * 7),
      y = step % 4 === 0 ? 3 : 2;
    for (const d of [-1, 1]) {
      const foot = 15 + d * (stride + 2);
      line(15, 32, foot, 48, navy, 4);
      box(foot - 1, 49, 8, 3, ivory);
    }
    line(17, y + 20, 17, y + 29, navy, 15);
    line(17, y + 20, 17, y + 28, shirt, 13);
    line(10, y + 19, 10, y + 28, "#522f48", 7);
    line(16, y + 17, 16 - stride, y + 27, shirt, 5);
    box(16 - stride, y + 28, 4, 4, skin);
    disk(17, y + 8, 8, navy);
    disk(19, y + 9, 6, skin);
    disk(15, y + 5, 4, navy);
    box(23, y + 8, 2, 2, navy);
    if (id % 2) {
      box(8, y + 1, 19, 5, shirt);
      box(12, y - 1, 11, 4, shirt);
    } else {
      disk(11, y + 5, 5, navy);
      box(10, y + 6, 6, 10, navy);
    }
  });
}
export function college() {
  return tile("college", 660, 254, ({ box, line, disk, text }) => {
    const stone = "#dd9962",
      light = "#ffdb92",
      shade = "#8a4c48";
    function gothic(x: number, y: number) {
      box(x - 1, y - 1, 22, 42, shade);
      for (let i = 0; i <= 10; i++) box(x + i, y - i, 20 - 2 * i, 2, light);
      box(x, y, 20, 40, light);
      box(x + 2, y + 1, 16, 37, navy);
      for (let i = 0; i < 3; i++) {
        box(x + 4 + i * 5, y + 6, 3, 28, i === 1 ? gold : "#89bfbf");
        box(x + 4 + i * 5, y + 18, 3, 2, shade);
      }
      box(x - 2, y + 39, 24, 3, ivory);
      disk(x + 10, y, 4, navy);
      disk(x + 10, y, 2, gold);
    }
    for (let i = 0; i < 30; i++) box(38 - i, 97 + i, 584 + i * 2, 1, slate);
    box(11, 127, 638, 127, stone);
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 2; j++) gothic(20 + 26 * i, 144 + j * 58);
    for (const x of [24, 151, 433, 560]) {
      box(x, 76, 76, 178, shade);
      box(x + 3, 76, 63, 178, stone);
      for (let i = 0; i < 52; i++)
        box(x + 37 - i * 0.74, 25 + i, i * 1.48, 1, navy);
      for (const dx of [0, 64]) {
        box(x + dx, 55, 11, 199, shade);
        box(x + dx + 1, 55, 6, 199, light);
        line(x + dx + 5, 32, x + dx + 5, 55, navy, 2);
      }
      for (let i = 0; i < 7; i++) box(x + i * 11, 68, 9, 10, light);
      for (const y of [83, 148, 207]) box(x - 3, y, 80, 5, ivory);
      for (const y of [99, 160]) for (const dx of [15, 40]) gothic(x + dx, y);
      box(x + 36, 10, 2, 45, navy);
      box(x + 38, 10, 20, 12, red);
      box(x + 38, 14, 20, 2, ivory);
      box(x + 43, 10, 2, 12, ivory);
    }
    // Domed reading room, classical portico and a glazed central entry.
    disk(330, 81, 65, "#37606c");
    disk(325, 79, 62, "#4b8785");
    for (let i = -3; i <= 3; i++)
      line(330 + i * 5, 20, 330 + i * 19, 80, mint, 2);
    box(316, 8, 28, 16, light);
    box(311, 5, 38, 6, navy);
    box(329, 0, 2, 9, gold);
    box(258, 78, 144, 170, shade);
    box(250, 75, 160, 7, ivory);
    for (let i = 0; i < 10; i++) box(262 + 14 * i, 86, 9, 21, navy);
    for (let i = 0; i < 37; i++) {
      box(330 - i * 3, 95 + i, i * 6, 1, i < 31 ? light : shade);
      if (i > 7) box(330 - (i - 7) * 3, 95 + i, (i - 7) * 6, 1, stone);
    }
    box(221, 132, 218, 21, light);
    text("UNIVERSITY HALL", 330, 146, 12, navy);
    box(232, 153, 196, 95, navy);
    for (let i = 0; i < 8; i++) {
      const x = 231 + i * 26;
      box(x, 151, 15, 89, stone);
      box(x, 151, 9, 89, ivory);
      box(x - 3, 152, 21, 6, light);
      box(x - 2, 232, 19, 9, light);
    }
    for (let i = 0; i < 4; i++)
      box(218 - 3 * i, 238 + i * 4, 224 + i * 6, 4, i % 2 ? light : stone);
  });
}
export function hallArch() {
  return tile("arch", 384, 292, ({ box, line, disk, text }) => {
    for (const side of [-1, 1]) {
      const x = 192 + side * 164;
      for (let i = 0; i < 5; i++)
        box(
          x - 10 + 4 * i,
          91,
          4,
          201,
          ["#4f2936", "#cc7843", "#ffcb75", "#a75433", "#542739"][i],
        );
      for (const y of [88, 105, 259, 281]) box(x - 16, y, 32, 7, gold);
      for (let i = 0; i < 164; i++) {
        const y = 9 + Math.round(96 * (1 - Math.sqrt(1 - (i / 164) ** 1.35)));
        box(192 + i * side, y, 2, 14, "#512637");
        box(192 + i * side, y + 4, 2, 3, gold);
        box(192 + i * side, y + 12, 2, 2, "#d1844b");
      }
      const u = x - side * 31;
      box(u - 17, 75, 34, 78, navy);
      box(u - 15, 77, 30, 74, side < 0 ? "#972547" : "#244786");
      for (let i = 0; i < 15; i++)
        box(u - 15 + i, 151 + i, 30 - i * 2, 1, gold);
      disk(u, 107, 10, gold);
      text("I", u, 112, 14, navy);
    }
    line(192, 16, 192, 71, navy, 2);
    for (let i = -2; i <= 2; i++) {
      const x = 192 + i * 13;
      line(192, 76, x, 70, gold, 3);
      box(x - 2, 61, 5, 11, ivory);
      disk(x, 58, 3, gold);
      box(x, 53, 1, 7, ivory);
    }
    disk(192, 79, 5, gold);
  });
}

export function cab() {
  return tile("cab", 162, 88, ({ box, disk, line, text }) => {
    box(26, 28, 125, 44, navy);
    box(44, 9, 77, 36, navy);
    line(40, 22, 17, 48, navy, 19);
    line(126, 22, 146, 51, navy, 18);
    box(3, 44, 153, 29, navy);
    box(1, 65, 160, 5, "#78829b");
    box(52, 16, 34, 23, mint);
    box(91, 16, 28, 23, "#739db4");
    box(126, 29, 5, 10, ivory);
    box(65, 1, 30, 10, gold);
    text("TAXI", 80, 9, 8, navy);
    disk(30, 70, 15, "#241b34");
    disk(129, 70, 15, "#241b34");
    for (const u of [30, 129]) {
      disk(u, 70, 8, "#9bafbe");
      disk(u, 70, 4, slate);
    }
    box(5, 48, 9, 9, ivory);
    box(149, 49, 6, 9, red);
    box(62, 47, 14, 3, ivory);
    box(100, 47, 14, 3, ivory);
  });
}
