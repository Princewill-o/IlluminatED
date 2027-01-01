// Original Tiggy study loop. Style references: Lemomo's HD-2D and Pixel RPG
// https://github.com/lemomo-ai/lemo-opuscar/tree/main/styles
// Regenerate with node scripts/draw-tiggy.mjs using sharp 0.35+.
import sharp from "sharp";
const W = 176,
  H = 132,
  N = 150,
  frames = Buffer.alloc(W * H * 4 * N),
  pi = Math.PI;
const ink = 0x301f3d,
  brown = 0x743638,
  chestnut = 0xa74a2e,
  copper = 0xd16c2c,
  gold = 0xffb840,
  light = 0xffdf78,
  cream = 0xffefb9,
  white = 0xfffcf2,
  shade = 0xe9882a;
const round = Math.round;
function render(frame, action) {
  const f = (frame * 60) / N,
    feeding = action === "feeding";
  const time = (frame / N) * 2 * pi,
    wind = Math.sin(time);
  const pixel = (x, y, c) => {
    x = round(x);
    y = round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const o = ((frame * H + y) * W + x) * 4;
    frames[o] = c >> 16;
    frames[o + 1] = c >> 8;
    frames[o + 2] = c;
    frames[o + 3] = 255;
  };
  const rect = (x, y, w, h, c) => {
    for (let i = 0; i < h; i++)
      for (let j = 0; j < w; j++) pixel(x + j, y + i, c);
  };
  const oval = (x, y, w, h, c) => {
    for (let i = -h; i <= h; i++) {
      const r = round(w * Math.sqrt(1 - (i * i) / (h * h)));
      rect(x - r, y + i, r * 2 + 1, 1, c);
    }
  };
  const line = (x, y, u, v, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y)));
    for (let i = 0; i <= n; i++)
      pixel(x + ((u - x) * i) / n, y + ((v - y) * i) / n, c);
  };
  const star = (x, y, s, c) => {
    rect(x - s, y, 2 * s + 1, 1, c);
    rect(x, y - s, 1, 2 * s + 1, c);
    if (s > 2) rect(x - 1, y - 1, 3, 3, white);
  };
  if (feeding) {
    // Layered campus at golden hour.
    [0x8189e1, 0x999fec, 0xb6b5f5, 0xe1c6f2, 0xffd7cb, 0xffe5b6].forEach(
      (c, i) => rect(0, i * 10, W, 11, c),
    );
    oval(56, 33, 21, 21, 0xffdfab);
    oval(56, 33, 17, 17, 0xfff4c7);
    for (const [x, y] of [
      [11, 15],
      [71, 12],
      [131, 17],
      [37, 27],
      [153, 35],
    ]) {
      const u = x + wind * 3;
      rect(u - 15, y, 30, 2, 0xffe4d8);
      oval(u - 3, y - 2, 7, 3, 0xffe4d8);
      rect(u + 19, y, 5, 1, white);
    }
    for (let i = 0; i < 10; i++)
      oval(i * 20 + wind, 58, 24, 15 + round(7 * Math.cos(i * 2)), 0xb192cb);
    for (const [x, y] of [
      [1, 35],
      [13, 21],
      [25, 37],
      [72, 38],
      [142, 33],
    ]) {
      const a = x + wind;
      rect(a, y, 11, 65 - y, 0x7366a6);
      rect(a, y, 3, 65 - y, 0x9686c6);
      for (let i = 0; i < 9; i++)
        rect(a + 5 - i * 0.7, y - 9 + i, 1 + round(i * 1.5), 1, 0x62598f);
      for (let i = y + 3; i < 55; i += 6)
        for (let j = 2; j <= 8; j += 4) rect(a + j, i, 2, 3, 0xffda96);
    }
    for (let i = 0; i < 19; i++) {
      const x = i * 11 + 2 * wind,
        y = 55 + round(5 * Math.cos(i * 3));
      oval(x, y, 10, 9, 0x565484);
      oval(x, y - 3, 9, 6, 0x7574a6);
    }
    rect(0, 59, W, 73, 0x515275);
    rect(0, 60, W, 15, 0x818092);
    for (let i = 0; i < 82; i++)
      rect(
        ((i * 43) % W) + wind,
        60 + (i % 13),
        3,
        1,
        i % 2 ? 0xffca79 : 0xf6ac80,
      );
    rect(0, 75, W, 57, 0x53605f);
    for (let i = 0; i < 55; i++)
      oval(i * 4, 80, 6, 5 + round(3 * Math.cos(i)), 0x4b5960);
    for (let i = 0; i < 180; i++)
      rect((i * 97) % W, 77 + (i % 55), 3, 1, i % 2 ? 0x789368 : 0x354864);
    rect(0, 98, W, 27, 0xcf8463);
    for (let i = 0; i < 3; i++) {
      rect(0, 98 + i * 9, W, 2, 0x975666);
      for (let j = -1; j < 7; j++)
        rect(j * 35 + i * 16, 99 + i * 9, 2, 8, 0x975666);
    }
    for (let i = 0; i < 80; i++)
      rect((i * 23) % W, 100 + (i % 23), 4, 1, i % 2 ? 0xe69967 : 0xb36960);
    for (let i = 0; i < 18; i++) {
      const x = i * 11 - 6,
        y = 124 + round(4 * Math.sin(i));
      oval(x, y + 9, 12, 8, 0x29364a);
      line(x, y + 9, x + 3 * wind, y - 2, 0x516045);
      if (i % 3 === 0) star(x + 3 * wind, y - 2, 2, light);
    }
    rect(0, 91, 62, 11, ink);
    rect(0, 92, 61, 3, 0xffb565);
    rect(0, 95, 61, 5, 0x99454a);
    rect(39, 102, 12, 23, ink);
    rect(41, 102, 6, 22, 0x7e3846);
    for (const [x, y, w, c] of [
      [8, 83, 37, 0x7254b4],
      [5, 76, 36, 0x37868c],
      [10, 69, 28, 0xcc5366],
    ]) {
      rect(x, y, w, 8, ink);
      rect(x + 1, y + 1, w - 2, 6, c);
      rect(x + 4, y + 2, w - 5, 4, cream);
      rect(x + 6, y + 4, w - 7, 1, 0xe6b57a);
    }
    oval(108, 119, 34, 4, 0x894354);
  } else {
    const night = ["think", "search", "celebrate"].includes(action);
    const sky = night
      ? [0x242457, 0x393579, 0x524892, 0x8065af, 0xbe8eca]
      : action === "time"
        ? [0xde7588, 0xff947c, 0xffbf85, 0xffd897, cream]
        : [0x629eed, 0x82bcff, 0xa5d8ff, 0xc5edff, cream];
    sky.forEach((c, i) => rect(50, i * 15, 116, 16, c));
    oval(140 + wind, 16, 11, 11, night ? 0x938ed8 : 0xffdb87);
    oval(140 + wind, 16, 9, 9, cream);
    if (night) {
      oval(137 + wind, 13, 8, 8, sky[0]);
      for (let i = 0; i < 39; i++)
        star(
          56 + ((i * 31) % 104),
          2 + ((i * 17) % 62),
          Math.sin(time + i) > 0.82 ? 1 : 0,
          white,
        );
    } else {
      for (let i = 0; i < 4; i++) {
        const x = 61 + i * 26 + 4 * wind,
          y = 10 + ((i * 17) % 35);
        oval(x, y, 7, 3, white);
        rect(x - 14, y, 26, 2, white);
        rect(x + 14, y + 3, 7, 1, cream);
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = 48 + 15 * i + 2 * wind,
        y = 55 - round(11 * Math.cos(i * 5));
      rect(x, y, 16, 50, night ? 0x433c79 : 0x839bcc);
      for (let k = 1; k < 14; k += 5) rect(x + k, y + 4, 2, 5, cream);
    }
    if (action === "think") {
      oval(74 + wind * 2, 18, 10, 10, 0xdb78a1);
      oval(76 + wind * 2, 16, 8, 8, 0xffbf8c);
      line(59 + wind * 2, 24, 90 + wind * 2, 11, white);
      line(60 + wind * 2, 25, 91 + wind * 2, 12, light);
    }
    if (action === "celebrate") {
      for (let j = 0; j < 3; j++) {
        const r = 2 + ((frame + j * 50) % 150) / 8;
        for (let i = 0; i < 14; i++) {
          const a = (i * pi) / 7;
          star(
            68 + j * 37 + r * Math.cos(a),
            [20, 8, 30][j] + r * Math.sin(a),
            r < 14 ? 1 : 0,
            [light, 0xff98bb, 0x80ffed][j],
          );
        }
      }
    }
    if (action === "time" || action === "graduate") {
      for (const x of [68 + 2 * wind, 148 + 2 * wind]) {
        rect(x - 11, 25, 22, 72, 0xb35458);
        for (let i = 0; i < 16; i++)
          rect(x - i, 10 + i, 1 + 2 * i, 1, 0x47467b);
        rect(x - 12, 26, 24, 2, light);
        for (let i = 0; i < 3; i++) rect(x - 8 + i * 6, 54, 4, 29, 0xffd895);
        if (action === "time") {
          oval(x, 39, 9, 9, ink);
          oval(x, 39, 8, 8, cream);
          line(x, 39, x, 34, brown);
          line(x, 39, x + 5 * Math.cos(time), 39 + 5 * Math.sin(time), brown);
        } else {
          rect(x - 6, 29, 13, 20, 0x5c3892);
          star(x, 38, 4, light);
        }
      }
    }
    for (let i = 0; i < 11; i++) {
      const x = 46 + i * 12 + 3 * wind,
        y = 83 - round(8 * Math.sin(i));
      if (action === "search") {
        for (let k = 0; k < 3; k++)
          for (let n = 0; n < 28; n++)
            rect(
              x - n / 2,
              y - 58 + k * 18 + n,
              n,
              1,
              [0x377982, 0x246775, 0x1d4566][k],
            );
      }
      oval(x, y, 14, 14, night ? 0x245276 : 0x36847b);
      oval(x + 2, y - 6, 11, 8, night ? 0x417299 : 0x7ec675);
    }
    if (action === "read") {
      for (const x of [48 + wind * 2, 131 + wind * 2]) {
        rect(x, 0, 38, 102, 0x532f49);
        for (let j = 0; j < 4; j++) {
          const y = 21 + j * 25;
          for (let i = 0; i < 6; i++) {
            const h = 13 + ((i * 7 + j * 3) % 9),
              u = x + 1 + i * 6;
            rect(
              u,
              y - h,
              5,
              h,
              [0xbf5470, 0x509497, 0x8866ac, 0xde8460][(i + j) % 4],
            );
            rect(u, y - h + 3, 5, 1, light);
            rect(u, y - 3, 5, 1, cream);
          }
          rect(x, y, 38, 4, 0x9e4f43);
          rect(x, y, 38, 1, 0xffb96e);
        }
      }
    }
    rect(50, 96, 120, 36, night ? 0x63508b : 0xe99769);
    for (let i = 0; i < 4; i++) {
      rect(50, 96 + 9 * i, 120, 1, night ? 0x9b81cb : 0xffcb84);
      rect(50, 104 + 9 * i, 120, 1, night ? 0x413768 : 0xac5c54);
      for (let j = 0; j < 4; j++)
        rect(
          52 + j * 41 + (i % 2) * 18 + 4 * wind,
          97 + 9 * i,
          1,
          7,
          night ? 0x413768 : 0xac5c54,
        );
    }
    oval(108, 119, 35, 5, night ? 0x392957 : 0x954354);
  }
  const chew = feeding && f >= 38 && f <= 48,
    blink =
      (f >= 8 && f < 10) ||
      chew ||
      (feeding && f >= 51) ||
      action === "celebrate",
    open = feeding && f >= 29 && f <= 38;
  const lift =
    action === "celebrate" ? round(10 * Math.max(0, Math.sin(time * 2))) : 0;
  const bob = round(1.6 * Math.sin(time * 2)) - lift;
  const reach = open ? Math.sin(((f - 29) / 9) * pi) : 0;
  const x = 108 + round(wind * 2 - 8 * reach),
    y = 45 + bob + (chew ? round(2 * Math.cos(((f - 38) * pi) / 2)) : 0);
  const hip = 108 + round(wind * 2),
    waist = 92 + round(bob * 0.7);
  const limb = (a, b, c, d, r, color) => {
    for (let pass = 0; pass < 2; pass++)
      for (let k = 0; k <= 24; k++)
        oval(
          a + ((c - a) * k) / 24,
          b + ((d - b) * k) / 24,
          r - pass,
          r - pass,
          pass ? color : ink,
        );
  };
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i <= 40; i++) {
      const tx =
          hip +
          15 +
          26 * Math.sin(i / 21) +
          (Math.sin(time * 2 + i / 14) * i) / 8,
        ty = waist + 9 - i * 0.7 + (Math.sin(time * 2 + i / 16) * i) / 7;
      oval(tx, ty, 3 - pass, 3 - pass, pass ? gold : ink);
      if (i === 40) {
        oval(tx, ty, 5, 6, ink);
        oval(tx, ty - 1, 4, 5, chestnut);
        oval(tx - 1, ty - 3, 2, 2, copper);
      }
    }
  for (const side of [-1, 1]) {
    const foot = 108 + side * 13,
      base = 114 - lift;
    limb(hip + side * 9, waist, foot, base - 6, 7, 0x4d429c);
    rect(foot - 7, base - 8, 14, 3, 0x9488ed);
    oval(foot + side * 2, base, 10, 5, ink);
    oval(foot + side * 2, base - 1, 9, 4, 0x7055c8);
    rect(foot - 6, base - 3, 12, 2, white);
    rect(foot + side * 2 - 8, base + 1, 17, 2, cream);
  }
  // Short sleeves, animated elbows and paws.
  for (const side of [-1, 1]) {
    const waving = side === -1 && action === "wave",
      raised = waving || action === "celebrate";
    const px =
      hip +
      side * (raised ? 38 + (waving ? round(6 * Math.sin(time * 3)) : 0) : 26);
    const py = raised
      ? 46 + bob + round(4 * wind)
      : waist - 2 + (chew ? round(2 * Math.sin(f * 2)) : 0);
    limb(hip + side * 18, waist - 19, hip + side * 27, waist - 13, 8, 0xd9d9f9);
    limb(hip + side * 28, waist - 12, px, py, 5, shade);
    oval(px, py, 7, 7, ink);
    oval(px, py - 1, 6, 6, gold);
    if (raised) {
      oval(px, py, 3, 3, 0xc76347);
      for (let dx = -3; dx <= 3; dx += 3)
        rect(px + dx - 1, py - 5, 2, 2, 0xc76347);
    } else for (const dx of [-2, 2]) rect(px + dx, py + 2, 1, 3, shade);
  }
  rect(hip - 22, waist - 26, 45, 30, ink);
  rect(hip - 20, waist - 25, 41, 27, 0xbbb9ea);
  rect(hip - 20, waist - 23, 41, 22, white);
  const letters = {
    I: [7, 2, 2, 2, 7],
    l: [1, 1, 1, 1, 1],
    u: [0, 5, 5, 5, 7],
    m: [0, 31, 21, 21, 21],
    i: [1, 0, 1, 1, 1],
    n: [0, 6, 5, 5, 5],
    a: [2, 1, 7, 5, 7],
    t: [2, 7, 2, 2, 3],
    E: [7, 4, 7, 4, 7],
    D: [6, 5, 5, 5, 6],
  };
  let left = hip - 19;
  for (const ch of "IlluminatED") {
    const rows = letters[ch],
      width = Math.max(...rows).toString(2).length;
    rows.forEach((bits, j) => {
      for (let k = 0; k < width; k++)
        if (bits & (1 << (width - 1 - k)))
          pixel(left + k, waist - 12 + j, 0x202266);
    });
    left += width + 1;
  }
  // Mane silhouette with scalloped edges, shaded from the lower right.
  for (let layer = 0; layer < 3; layer++) {
    const c = [ink, brown, chestnut][layer];
    for (let i = 0; i < 13; i++) {
      const a = (i * 2 * pi) / 13;
      oval(
        x + 22 * Math.cos(a) - layer * 0.6,
        y + 21 * Math.sin(a) - layer * 1.3,
        9 - layer,
        9 - layer,
        c,
      );
    }
    oval(x, y - layer, 24, 24, c);
  }
  for (const s of [-1, 1]) {
    oval(x + s * 20, y - 16, 8, 8, ink);
    oval(x + s * 20, y - 16, 6, 6, gold);
    oval(x + s * 20, y - 15, 4, 4, brown);
    oval(x + s * 23, y - 2, 3, 6, copper);
  }
  oval(x - 2, y, 20, 21, brown);
  oval(x - 2, y, 19, 20, shade);
  oval(x - 3, y - 1, 18, 18, gold);
  oval(x - 8, y - 8, 10, 8, light);
  oval(x + 4, y - 8, 9, 8, light);
  for (let i = 0; i < 9; i++) rect(x - 10 + i, y - 21 + i, 16 - i, 1, chestnut);
  rect(x - 8, y - 22, 9, 2, copper);
  rect(x - 11, y - 20, 4, 2, copper);
  for (const s of [-1, 1]) {
    const u = x - 3 + s * 9 + (action === "read" ? round(1.6 * wind) : 0);
    if (blink) {
      rect(u - 3, y - 3, 7, 2, ink);
      pixel(u - 3, y - 1, ink);
      pixel(u + 3, y - 1, ink);
    } else {
      oval(u - 1, y - 3, 3, 5, ink);
      rect(u - 3, y - 6, 2, 3, white);
      pixel(u, y - 1, white);
    }
    rect(u - 3, y - 12, 6, 2, brown);
    rect(x - 5 + s * 14, y + 4, 5, 2, 0xf68e5e);
  }
  const mx = x - 4,
    my = y + 10;
  oval(mx, my, 12, 9, cream);
  if (!chew) {
    oval(mx, my, open ? 10 : 6, open ? 8 : 4, ink);
    oval(mx, my + (open ? 5 : 2), open ? 6 : 3, open ? 2 : 1, 0xfa6773);
    if (open) for (const s of [-1, 1]) rect(mx + s * 6, my - 4, 2, 3, white);
  }
  for (const s of [-1, 1]) oval(mx + s * 5, my - 5, 6, 4, cream);
  oval(mx, my - 8, 4, 2, ink);
  rect(mx - 1, my - 7, 3, 2, ink);
  rect(mx - 2, my - 9, 2, 1, white);
  if (chew) line(mx - 5, my, mx + 5, my, brown);
  if (action === "graduate") {
    rect(x - 18, y - 28, 36, 10, ink);
    rect(x - 16, y - 27, 32, 7, 0x48469c);
    for (let j = -6; j <= 6; j++) {
      const r = 25 - 3 * Math.abs(j);
      rect(x - r, y - 28 + j, 2 * r, 1, 0x282549);
    }
    line(x, y - 28, x + 22, y - 25, gold);
    rect(x + 22, y - 25, 1, 12 + round(wind * 3), gold);
    rect(x + 21, y - 14 + wind * 3, 3, 5, light);
  }
  if (action === "celebrate")
    for (let i = 0; i < 15; i++) {
      const u = 60 + ((i * 83) % 94),
        v = (i * 47 + (frame / N) * 132) % 132;
      if (Math.abs(u - x) > 27 || v < 20)
        rect(u + 3 * wind, v, 3, 4, [gold, 0xf34169, 0x7b6eed][i % 3]);
    }
  if (action === "read") {
    for (let j = 0; j < 18; j++) {
      const h = waist - 3 + round(j / 6);
      for (const side of [-1, 1]) {
        rect(hip + side * (18 - j), h, 1, 14, ink);
        rect(hip + side * (18 - j), h + 1, 1, 10, 0x6354bf);
        rect(hip + side * (18 - j), h, 1, 3, cream);
      }
      line(
        hip,
        waist,
        hip + 18 * Math.cos(time),
        waist - 3 - 4 * Math.abs(wind),
        white,
      );
    }
  }
  if (action === "read")
    for (const side of [-1, 1]) {
      oval(hip + side * 20, waist + 3, 5, 5, ink);
      oval(hip + side * 20, waist + 2, 4, 4, gold);
    }
  if (action === "think") {
    const h = 29 + wind * 4;
    oval(70, h, 8, 9, ink);
    oval(70, h, 7, 8, light);
    rect(67, h + 6, 7, 6, ink);
    star(69, h - 2, 3, white);
    for (let j = 0; j < 6; j++)
      star(
        70 + 13 * Math.cos((pi * j) / 3),
        h + 13 * Math.sin((pi * j) / 3),
        1,
        gold,
      );
  }
  if (action === "time" || action === "search") {
    const u = 72 + wind * 4,
      v = 64 + 5 * Math.cos(time);
    limb(83, waist - 3, u, v + 6, 3, brown);
    if (action === "time") rect(u - 3, v - 15, 7, 5, ink);
    oval(u, v, 12, 12, ink);
    oval(u, v, 10, 10, 0x86ceff);
    oval(u, v, 8, 8, white);
    if (action === "time") {
      line(u, v, u, v - 6, ink);
      line(u, v, u + 8 * Math.sin(time), v - 8 * Math.cos(time), 0xe14b52);
    } else {
      oval(u, v, 7, 7, 0xc2f4ff);
      line(u - 5, v, u, v - 5, white);
    }
  }
  if (!feeding) {
    for (const x of [55, 161]) {
      for (let i = -3; i <= 3; i++) {
        const y = 116 + round(6 * Math.cos(i * 2 + time));
        line(x, 132, x + i * 5 + wind * 4, y, 0x195269);
        oval(x + i * 4 + wind * 4, y, 4, 5, i % 2 ? 0x257577 : 0x62ae80);
      }
      star(
        x + (x < 100 ? 8 : -8) + 4 * wind,
        115 + 3 * Math.cos(time),
        3,
        light,
      );
    }
    for (let i = 0; i < 8; i++)
      star(
        (i % 2 ? 149 : 65) + 7 * Math.cos(time + i),
        6 + ((i * 17 + frame * 0.8) % 120),
        1,
        cream,
      );
    return;
  }
  // Notes write themselves, fold into a flash, then become a sizzling steak.
  const a = Math.max(0, Math.min(1, (f - 26) / 12));
  const u = 46 + (mx - 46) * a,
    v = 42 + 3 * Math.sin(time * 2) - 7 * Math.sin(a * pi) + a * 13;
  if (f <= 15) {
    const w = f > 12 ? 12 - (f - 12) * 3 : 12;
    rect(u - w, v - 15, 2 * w, 31, ink);
    rect(u - w + 2, v - 13, 2 * w - 4, 27, white);
    if (w >= 9) {
      rect(u - 8, v - 10, 9, 3, 0x685bc0);
      for (let i = 0; i < 5; i++)
        rect(
          u - 8,
          v - 4 + i * 3,
          Math.max(0, Math.min(15 - (i % 2) * 5, (f + 2 - i * 2) * 4)),
          1,
          0x746896,
        );
    }
  }
  if (f >= 15 && f <= 37) {
    const r = Math.min(1, (f - 13) / 4, (38 - f) / 5);
    function cut(dx, dy, w, h, c) {
      oval(u + dx * r, v + dy * r, round(w * r), Math.max(1, round(h * r)), c);
    }
    for (const [h, c] of [
      [3, ink],
      [1, 0x8d344b],
      [0, ink],
      [-1, cream],
      [-3, 0xf35951],
    ]) {
      cut(-5, 2, 12 + h, 9 + h, c);
      cut(6, -2, 10 + h, 10 + h, c);
    }
    cut(6, -2, 5, 5, cream);
    cut(6, -2, 3, 3, 0xffc083);
    if (r === 1) {
      for (let i = 0; i < 3; i++)
        line(u - 12 + i * 4, v + 2 - i, u - 9 + i * 4, v + 5 - i, 0xab3344);
      rect(u + 3, v - 10, 6, 1, white);
    }
  }
  if (f >= 12 && f < 20)
    for (let i = 0; i < 8; i++) {
      const q = (i * pi) / 4,
        d = (f - 11) * 3;
      star(u + Math.cos(q) * d, v + Math.sin(q) * d, 2, 0xfff984);
    }
  if (f >= 15 && f < 17) star(u, v, 17, white);
  if (f > 37 && f < 45)
    for (let i = 0; i < 6; i++)
      rect(
        mx - 7 - (f - 37) * (1 + (i % 3)),
        my - 6 + i * 2 + (f - 41) ** 2 * 0.5,
        2,
        2,
        i % 2 ? cream : 0xea6145,
      );
  if (f >= 46 && f < 59) {
    const b = round((f - 46) * 1.5);
    for (const [i, row] of [
      "01100110",
      "11111111",
      "11111111",
      "01111110",
      "00111100",
      "00011000",
    ].entries())
      for (const [j, p] of [...row].entries())
        if (p === "1") rect(66 + j * 2, 35 - b + i * 2, 2, 2, 0xf34169);
    rect(68, 37 - b, 2, 2, white);
  }
  for (let i = 0; i < 7; i++)
    star(
      (12 + i * 37) % 76,
      12 + ((i * 33) % 72) + wind * 2,
      Math.sin(time * 2 + i) > 0.6 ? 2 : 0,
      white,
    );
}
for (const name of [
  "feeding",
  "wave",
  "read",
  "graduate",
  "celebrate",
  "time",
  "think",
  "search",
]) {
  frames.fill(0);
  for (let i = 0; i < N; i++) render(i, name);
  const width = name === "feeding" ? W : 104;
  const buffer = width === W ? frames : Buffer.alloc(width * H * 4 * N);
  if (buffer !== frames)
    for (let i = 0; i < N * H; i++)
      frames.copy(
        buffer,
        i * width * 4,
        (i * W + 56) * 4,
        (i * W + 56 + width) * 4,
      );
  const path = "public/tiggy-study/" + name;
  await sharp(buffer, {
    raw: { width, height: H * N, channels: 4, pageHeight: H },
  })
    .webp({ lossless: true, loop: 0, delay: Array(N).fill(20), effort: 3 })
    .toFile(path + ".webp");
  await sharp(buffer.subarray(0, width * H * 4), {
    raw: { width, height: H, channels: 4 },
  })
    .png()
    .toFile(path + ".png");
}
