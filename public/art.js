// All the drawing. Everything is plain canvas, so there are no pictures to download.
(function () {
  const TAU = Math.PI * 2;
  const INK = '#14234f', CREAM = '#fff6e0', RED = '#d62033', GOLD = '#ffc83d', SNOW = '#ffffff';
  const FONT = '"Arial Rounded MT Bold",Nunito,Roboto,system-ui,"Segoe UI",Arial,sans-serif';

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  function shape(g, pts, fill, stroke, lw) {
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
    paint(g, fill, stroke, lw);
  }
  function paint(g, fill, stroke, lw) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.lineJoin = g.lineCap = 'round'; g.stroke(); }
  }
  function oval(g, x, y, rx, ry, fill, stroke, lw, rot) {
    g.beginPath(); g.ellipse(x, y, rx, ry || rx, rot || 0, 0, TAU); paint(g, fill, stroke, lw);
  }
  function box(g, x, y, w, h, r, fill, stroke, lw) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); paint(g, fill, stroke, lw);
  }
  function line(g, pts, stroke, lw) {
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); paint(g, null, stroke, lw);
  }

  // Fat, rounded lettering that always shrinks to fit its window pane.
  function text(g, str, cx, y, size, maxW, fill, edge) {
    g.font = `900 ${size}px ${FONT}`;
    const fat = 0.05, w = g.measureText(str).width + size * (edge ? 0.3 : fat);
    const s = Math.min(size, size * maxW / w);
    g.font = `900 ${s}px ${FONT}`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (edge) { g.strokeStyle = edge; g.lineWidth = s * 0.3; g.strokeText(str, cx, y); }
    g.strokeStyle = g.fillStyle = fill; g.lineWidth = s * fat;
    g.strokeText(str, cx, y); g.fillText(str, cx, y);
  }

  function snowCap(g, x, y, w, d) {
    g.beginPath(); g.moveTo(x, y + d * 0.6);
    g.quadraticCurveTo(x, y - d * 0.7, x + w * 0.12, y - d * 0.5);
    g.quadraticCurveTo(x + w * 0.5, y - d, x + w * 0.9, y - d * 0.5);
    g.quadraticCurveTo(x + w, y - d * 0.5, x + w, y + d * 0.6);
    const n = 5; for (let i = 0; i < n; i++) { const a = x + w - (i * w) / n, b = a - w / n; g.quadraticCurveTo((a + b) / 2, y + d * (i % 2 ? 1.5 : 1), b, y + d * 0.5); }
    g.closePath(); paint(g, SNOW);
  }

  // A sign that sits inside one pane. rows: [text, size, colour]
  function sign(g, x, y, w, h, rows) {
    box(g, x, y, w, h, 20, CREAM, RED, 9);
    snowCap(g, x - 5, y, w + 10, 15);
    const total = rows.reduce((n, r) => n + r[1] * 1.14, 0);
    let cy = y + 9 + (h - total) / 2;
    rows.forEach((r) => { text(g, r[0], x + w / 2, cy + r[1] * 0.6, r[1], w - 22, r[2] || INK); cy += r[1] * 1.14; });
  }

  // ---- Santa, his sleigh and the reindeer (facing right) ----
  function deer(g, x, y, t, rudolph) {
    g.save(); g.translate(x, y);
    const kick = (o) => Math.sin(t * TAU + o) * 13;
    [[-22, 0], [-14, 2.6], [20, 1.4], [28, 4]].forEach((l, i) => {
      const k = kick(l[1]);
      line(g, [[l[0], 14], [l[0] + k * 0.7 + 3, 30], [l[0] + k * 1.3 - 3, 45]], INK, 11);
      line(g, [[l[0], 14], [l[0] + k * 0.7 + 3, 30], [l[0] + k * 1.3 - 3, 45]], i % 2 ? '#8a4f24' : '#a5632f', 6);
    });
    oval(g, -36, -6, 8, 6, SNOW, INK, 3);
    oval(g, 2, 4, 36, 18, '#b06a34', INK, 4);
    shape(g, [[20, -4], [34, -36], [46, -30], [38, 10]], '#b06a34', INK, 4);
    g.fillStyle = '#b06a34'; g.fillRect(16, -4, 20, 14);
    [[36, -44, -1], [44, -46, 1]].forEach((a) => {
      const p = [[a[0], a[1]], [a[0] - 4 + a[2] * 5, a[1] - 18], [a[0] + a[2] * 11 - 4, a[1] - 30]];
      const q = [[a[0] - 4 + a[2] * 5, a[1] - 16], [a[0] - 12 + a[2] * 3, a[1] - 26]];
      line(g, p, INK, 9); line(g, q, INK, 9); line(g, p, '#ffe2a6', 4); line(g, q, '#ffe2a6', 4);
    });
    oval(g, 30, -44, 9, 5, '#8a4f24', INK, 3, 0.5);
    oval(g, 48, -36, 18, 12, '#b06a34', INK, 4, 0.35);
    oval(g, 60, -30, 8, 7, '#ffe2c0');
    if (rudolph) { oval(g, 66, -34, 15, 15, 'rgba(255,60,50,.35)'); oval(g, 66, -34, 8, 8, '#ff2d2d', INK, 2.5); } else oval(g, 65, -33, 5, 4, INK);
    oval(g, 47, -40, 3.2, 4, INK);
    line(g, [[25, -12], [41, -4]], RED, 8); oval(g, 36, 1, 5, 5, GOLD, INK, 2);
    g.restore();
  }

  function santa(g, x, y, t, asleepSafe) {
    g.save(); g.translate(x, y);
    const wave = Math.sin(t * TAU) * 0.25;
    g.save(); g.translate(20, -20); g.rotate(-0.7 + wave);
    box(g, 0, -8, 36, 16, 8, RED, INK, 4); box(g, 30, -10, 10, 20, 5, SNOW, INK, 3); oval(g, 46, 0, 9, 9, '#2f8f4e', INK, 3);
    g.restore();
    oval(g, 0, 0, 32, 34, RED, INK, 4);
    g.fillStyle = '#232323'; g.fillRect(-30, 6, 60, 9); box(g, -8, 3, 17, 15, 3, GOLD, INK, 2.5);
    oval(g, 6, -44, 22, 22, '#ffd2b0', INK, 4);
    g.beginPath(); g.moveTo(-17, -46); g.quadraticCurveTo(-22, -10, 8, -8); g.quadraticCurveTo(34, -12, 29, -44); g.quadraticCurveTo(18, -30, 7, -34); g.quadraticCurveTo(-6, -30, -17, -46); g.closePath(); paint(g, SNOW, INK, 3.5);
    oval(g, 4, -33, 9, 5, SNOW, null, 0, 0.3); oval(g, 17, -33, 9, 5, SNOW, null, 0, -0.3);
    oval(g, 11, -39, 6, 5, '#ff8f79'); oval(g, 3, -47, 2.8, 3.6, INK); oval(g, 18, -47, 2.8, 3.6, INK);
    g.beginPath(); g.moveTo(-17, -56); g.quadraticCurveTo(-8, -92, 14, -84); g.quadraticCurveTo(-20, -90 + wave * 12, -36, -58); g.quadraticCurveTo(-24, -72, -12, -68); g.lineTo(28, -56); g.quadraticCurveTo(26, -80, 6, -86); g.closePath(); paint(g, RED, INK, 4);
    box(g, -20, -63, 52, 13, 6.5, SNOW, INK, 3.5); oval(g, -36, -56, 9, 9, SNOW, INK, 3);
    g.restore();
  }

  function present(g, x, y, s, col, rib, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    box(g, -15, -13, 30, 27, 3, col, INK, 3); g.fillStyle = rib; g.fillRect(-3.5, -12, 7, 25); g.fillRect(-14, -3, 28, 6);
    oval(g, -7, -18, 7, 4.5, rib, INK, 2.5, 0.5); oval(g, 7, -18, 7, 4.5, rib, INK, 2.5, -0.5);
    g.restore();
  }

  function sleigh(g, x, y, t) {
    g.save(); g.translate(x, y);
    g.beginPath(); g.moveTo(-66, -30); g.quadraticCurveTo(-74, -88, -34, -86); g.quadraticCurveTo(0, -84, -6, -24); g.closePath(); paint(g, '#a8713e', INK, 4);
    present(g, -46, -88, 0.9, '#36b36b', GOLD, -0.3); present(g, -18, -84, 0.75, '#ff7fb0', SNOW, 0.3);
    santa(g, 26, -38, t);
    line(g, [[-52, 24], [-52, 36]], INK, 9); line(g, [[34, 24], [34, 36]], INK, 9);
    g.beginPath(); g.moveTo(-78, 36); g.lineTo(62, 36); g.quadraticCurveTo(88, 34, 82, 10); paint(g, null, INK, 13); paint(g, null, GOLD, 7);
    g.beginPath(); g.moveTo(-84, -40); g.quadraticCurveTo(-60, -40, -56, -12); g.quadraticCurveTo(-14, -2, 16, -10); g.quadraticCurveTo(48, -14, 56, -34); g.quadraticCurveTo(80, -34, 74, -8); g.quadraticCurveTo(66, 26, 26, 27); g.lineTo(-50, 27); g.quadraticCurveTo(-84, 16, -84, -40); g.closePath(); paint(g, RED, INK, 4.5);
    g.beginPath(); g.moveTo(-68, -10); g.quadraticCurveTo(-54, 16, -34, 15); g.lineTo(22, 15); g.quadraticCurveTo(52, 14, 62, -14); paint(g, null, GOLD, 5);
    g.restore();
  }

  // Moving pictures are drawn once into 8 frames, then stamped: easy work for a small projector.
  const FRAMES = 8, teams = {};
  function team(n) {
    if (teams[n]) return teams[n];
    const w = 210 + n * 118, h = 190, k = n > 1 ? 1.35 : 1.2;
    const frames = [];
    for (let i = 0; i < FRAMES; i++) {
      const c = canvas(w * k, h * k), g = c.getContext('2d'), t = i / FRAMES;
      g.scale(k, k);
      const y = 140;
      line(g, [[165, y - 30], [w - 60, y - 40]], GOLD, 4);
      for (let d = 0; d < n; d++) deer(g, 240 + d * 118, y - 32 + Math.sin(t * TAU + d) * 4, t + d * 0.3, d === n - 1);
      sleigh(g, 94, y, t);
      frames.push(c);
    }
    return (teams[n] = { frames, w, h });
  }
  function drawTeam(g, n, cx, cy, width, dir, t, tilt) {
    const s = team(n), k = width / s.w;
    g.save(); g.translate(cx, cy); g.scale(dir * k, k); g.rotate(tilt || 0);
    g.drawImage(s.frames[Math.floor(t * 9) % FRAMES], -s.w / 2, -s.h / 2, s.w, s.h);
    g.restore();
  }

  // ---- The world ----
  const PPD = 6, TOP = 84, BOTTOM = -62;
  let world;
  function worldMap() {
    if (world) return world;
    const c = canvas(360 * PPD, (TOP - BOTTOM) * PPD), g = c.getContext('2d'), r = rng(7);
    const X = (lon) => (lon + 180) * PPD, Y = (lat) => (TOP - lat) * PPD;
    const sea = g.createLinearGradient(0, 0, 0, c.height);
    sea.addColorStop(0, '#5fb4ec'); sea.addColorStop(0.3, '#2f86dc'); sea.addColorStop(1, '#1b5bb8');
    g.fillStyle = sea; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let i = 0; i < 170; i++) { const x = r() * c.width, y = r() * c.height; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 7, y - 9, x + 14, y); g.quadraticCurveTo(x + 21, y - 9, x + 28, y); g.stroke(); }
    const land = new Path2D();
    [0, -360].forEach((off) => window.WORLD.land.forEach((p) => {
      p.forEach((q, i) => (i ? land.lineTo(X(q[0] + off), Y(q[1])) : land.moveTo(X(q[0] + off), Y(q[1])))); land.closePath();
    }));
    window.Route.CITIES.forEach((q) => { const x = X(q.lon), y = Y(q.lat); land.moveTo(x + 5, y); land.arc(x, y, 5, 0, TAU); });
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 20; g.stroke(land);
    g.strokeStyle = INK; g.lineWidth = 9; g.stroke(land);
    g.fillStyle = '#6ccb63'; g.fill(land); g.strokeStyle = '#6ccb63'; g.lineWidth = 3; g.stroke(land);
    g.save(); g.clip(land);
    [[20, 24, 30, 9], [2, 24, 14, 8], [46, 23, 11, 8], [61, 31, 8, 5], [76, 27, 5, 4], [103, 42, 13, 4], [133, -25, 13, 7], [-112, 36, 6, 6], [18, -23, 5, 5]].forEach((d) => oval(g, X(d[0]), Y(d[1]), d[2] * PPD, d[3] * PPD, '#f7d774'));
    [[-60, -5, 13, 9], [20, 0, 11, 6], [113, 0, 8, 5], [102, 17, 7, 6], [-90, 15, 6, 4]].forEach((d) => oval(g, X(d[0]), Y(d[1]), d[2] * PPD, d[3] * PPD, '#3fae57'));
    g.fillStyle = SNOW; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= c.width; x += 24) g.lineTo(x, Y(57 + Math.sin(x / 50) * 2.5 + Math.sin(x / 17) * 1.3)); g.lineTo(c.width, 0); g.fill();
    g.fillRect(0, Y(-61), c.width, 99);
    g.restore();
    window.WORLD.water.forEach((p) => shape(g, p.map((q) => [X(q[0]), Y(q[1])]), '#2f86dc', INK, 3));
    for (let i = 0; i < 900; i++) { // little fir trees and mountains
      const lon = r() * 360 - 180, lat = r() * 130 - 50, x = X(lon), y = Y(lat);
      if (Math.abs(lat) < 14 || !g.isPointInPath(land, x - 9, y) || !g.isPointInPath(land, x + 9, y) || !g.isPointInPath(land, x, y - 12)) continue;
      if (Math.abs(lat) < 34) continue;
      if (i % 5) { shape(g, [[x - 7, y + 4], [x, y - 13], [x + 7, y + 4]], '#1f8a4c', INK, 1.5); if (lat > 45) shape(g, [[x - 3, y - 5], [x, y - 13], [x + 3, y - 5]], SNOW); } else { shape(g, [[x - 12, y + 5], [x, y - 15], [x + 12, y + 5]], '#8f97b8', INK, 1.5); shape(g, [[x - 5, y - 6], [x, y - 15], [x + 5, y - 6]], SNOW); }
    }
    return (world = c);
  }

  // ---- Night-time town ----
  const towns = {};
  function nightSky(g, w, h) {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#1a2a86'); s.addColorStop(0.6, '#4a4fc4'); s.addColorStop(1, '#9a72d8');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    const r = rng(11); for (let i = 0; i < 110; i++) oval(g, r() * w, r() * h * 0.7, 1 + r() * 2.2, 0, r() > 0.3 ? '#fff' : '#ffe58a');
  }
  function house(g, x, y, w, h, col, r, lit) {
    box(g, x + w * 0.66, y - h - w * 0.42, w * 0.16, w * 0.34, 2, '#a34a3a', INK, 3); box(g, x + w * 0.63, y - h - w * 0.46, w * 0.22, 9, 4, SNOW);
    box(g, x, y - h, w, h + 5, 3, col, INK, 3.5);
    shape(g, [[x - 8, y - h + 3], [x + w / 2, y - h - w * 0.45], [x + w + 8, y - h + 3]], SNOW, INK, 3.5);
    for (let i = 0; i < 2; i++) for (let j = 0; j < Math.floor(h / 38); j++) {
      const wx = x + w * (0.16 + i * 0.42), wy = y - h + 13 + j * 36;
      box(g, wx, wy, w * 0.26, 21, 3, lit && r() > 0.25 ? '#ffe27a' : '#33408f', INK, 2.5);
    }
  }
  function town(style, lit) {
    const key = style + lit;
    if (towns[key]) return towns[key];
    const W = 860, H = 640, c = canvas(W, H), g = c.getContext('2d'), r = rng(23);
    nightSky(g, W, H);
    oval(g, 170, 560, 330, 130, '#c5cdf6'); oval(g, 680, 570, 360, 150, '#c5cdf6');
    const win = (x, y, w, h, nx, ny) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { g.fillStyle = r() > (lit ? 0.35 : 0.8) ? '#ffe27a' : '#33408f'; g.fillRect(x + (i + 0.25) * w / nx, y + (j + 0.25) * h / ny, w / nx * 0.5, h / ny * 0.5); } };
    if (style === 'manchester') {
      box(g, 92, 208, 48, 250, 2, '#7e97dc', INK, 4); box(g, 84, 196, 64, 110, 2, '#93abe8', INK, 4); win(86, 200, 60, 100, 4, 7); win(94, 312, 44, 130, 3, 8); snowCap(g, 82, 197, 68, 8); // tall glass tower
      g.fillStyle = '#d9a566'; box(g, 330, 372, 230, 90, 2, '#d9a566', INK, 4); win(336, 384, 218, 60, 10, 2); // town hall
      box(g, 418, 270, 54, 190, 2, '#e3b478', INK, 4); shape(g, [[412, 272], [445, 176], [478, 272]], '#7a86b8', INK, 4); shape(g, [[432, 214], [445, 176], [458, 214]], SNOW);
      oval(g, 445, 300, 19, 19, SNOW, INK, 4); line(g, [[445, 300], [445, 288]], INK, 4); line(g, [[445, 300], [452, 304]], INK, 4); win(424, 330, 42, 60, 3, 2);
      [340, 550].forEach((x) => shape(g, [[x - 14, 373], [x, 332], [x + 14, 373]], '#7a86b8', INK, 4));
      box(g, 690, 250, 26, 200, 3, '#a34a3a', INK, 4); snowCap(g, 687, 250, 32, 7); box(g, 640, 350, 150, 110, 2, '#c05a44', INK, 4); win(646, 360, 138, 80, 6, 3); snowCap(g, 636, 350, 158, 9); // mill
    } else {
      box(g, 404, 330, 52, 130, 2, '#d9a566', INK, 4); shape(g, [[396, 332], [430, 214], [464, 332]], SNOW, INK, 4); oval(g, 430, 362, 15, 15, SNOW, INK, 4);
      [120, 200, 640, 740].forEach((x, i) => shape(g, [[x - 34, 450], [x, 330 + (i % 2) * 25], [x + 34, 450]], '#1f8a4c', INK, 4));
    }
    const cols = ['#e2674f', '#f0a24a', '#5fa8d8', '#d86a94', '#63b57c'];
    for (let x = -20, i = 0; x < W; i++) { const w = 66 + r() * 26, h = 58 + r() * 34; house(g, x, 520, w, h, cols[i % 5], r, lit); x += w + 14; }
    g.beginPath(); g.moveTo(0, 520); for (let x = 0; x <= W; x += 20) g.lineTo(x, 516 + Math.sin(x / 70) * 8); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); paint(g, SNOW, INK, 3);
    return (towns[key] = c);
  }

  let skyOnly;
  function sky() { if (!skyOnly) { skyOnly = canvas(860, 640); nightSky(skyOnly.getContext('2d'), 860, 640); } return skyOnly; }

  function moon(g, x, y, r, asleep, t) {
    oval(g, x, y, r * 1.35, 0, 'rgba(255,240,170,.18)'); oval(g, x, y, r, 0, '#ffe98f', INK, 4);
    if (!asleep) { oval(g, x - r * 0.3, y - r * 0.2, r * 0.15, 0, '#f3cf62'); oval(g, x + r * 0.35, y + r * 0.3, r * 0.2, 0, '#f3cf62'); return; }
    [-0.35, 0.35].forEach((k) => { g.beginPath(); g.arc(x + r * k, y, r * 0.17, 0.2, Math.PI - 0.2); paint(g, null, INK, 5); oval(g, x + r * k * 1.5, y + r * 0.3, r * 0.13, r * 0.09, '#ffab7a'); });
    oval(g, x, y + r * 0.45, r * 0.1, r * (0.1 + 0.05 * Math.sin(t * 2)), INK);
    g.beginPath(); g.moveTo(x - r * 0.9, y - r * 0.45); g.quadraticCurveTo(x - r * 0.3, y - r * 1.7, x + r * 1.15, y - r * 0.95); g.quadraticCurveTo(x + r * 0.7, y - r * 0.9, x + r * 0.9, y - r * 0.45); g.closePath(); paint(g, RED, INK, 4);
    box(g, x - r, y - r * 0.6, r * 2, r * 0.27, r * 0.13, SNOW, INK, 3.5); oval(g, x + r * 1.18, y - r * 0.9, r * 0.17, 0, SNOW, INK, 3);
    for (let i = 0; i < 3; i++) { const p = (t * 0.3 + i / 3) % 1; g.globalAlpha = Math.sin(p * Math.PI); text(g, 'Z', x + r * (0.98 + p * 0.22), y + r * (0.75 - p * 0.95), 16 + p * 14, 90, SNOW); g.globalAlpha = 1; }
  }

  // ---- Little pictures, each about 180 x 180, centred ----
  const pictures = {
    stocking(g, t) {
      g.rotate(Math.sin(t * 2) * 0.06); present(g, -28, -72, 1, '#36b36b', GOLD, -0.2); present(g, 8, -76, 0.9, '#ff7fb0', SNOW, 0.2);
      g.beginPath(); g.moveTo(-45, -55); g.lineTo(-45, 30); g.quadraticCurveTo(-48, 82, 0, 84); g.lineTo(45, 84); g.quadraticCurveTo(82, 78, 72, 48); g.quadraticCurveTo(60, 30, 25, 28); g.lineTo(25, -55); g.closePath(); paint(g, RED, INK, 5);
      oval(g, 56, 60, 18, 20, '#36b36b', INK, 3); box(g, -56, -66, 92, 32, 14, SNOW, INK, 5);
    },
    pie(g, t) {
      box(g, 22, -50, 56, 100, 8, '#e8f6ff', INK, 5); g.fillStyle = SNOW; g.fillRect(26, -24, 48, 70);
      oval(g, -8, 62, 88, 18, '#7fc4f2', INK, 5); shape(g, [[-72, 14], [-58, 56], [-2, 56], [12, 14]], '#c98a45', INK, 5);
      oval(g, -30, 14, 46, 15, '#f0c07a', INK, 5); shape(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 7 : 17; return [-30 + Math.cos(a) * r, 12 + Math.sin(a) * r * 0.5]; }), SNOW);
      for (let i = 0; i < 2; i++) { const o = Math.sin(t * 3 + i) * 6; g.beginPath(); g.moveTo(-42 + i * 24, -10); g.quadraticCurveTo(-52 + i * 24 + o, -28, -42 + i * 24, -44); paint(g, null, 'rgba(255,255,255,.8)', 6); }
    },
    carrot(g, t) {
      g.rotate(0.5 + Math.sin(t * 2.5) * 0.08);
      [-0.45, 0, 0.45].forEach((a) => { g.save(); g.translate(0, -44); g.rotate(a); oval(g, 0, -24, 10, 30, '#3fae57', INK, 4); g.restore(); });
      g.beginPath(); g.moveTo(-32, -42); g.quadraticCurveTo(0, -62, 32, -42); g.quadraticCurveTo(28, 40, 0, 88); g.quadraticCurveTo(-28, 40, -32, -42); paint(g, '#ff8a2a', INK, 5);
      [[-26, -14, -4], [4, 10, 22], [-15, 36, -1]].forEach((l) => line(g, [[l[0], l[1]], [l[2], l[1] + 3]], '#c65a10', 5));
    },
    elf(g, t) {
      const hit = Math.abs(Math.sin(t * 4));
      shape(g, [[-30, 70], [-22, 4], [22, 4], [30, 70]], '#36b36b', INK, 5); oval(g, -40, -20, 16, 8, '#ffd2b0', INK, 4, 0.5); oval(g, 40, -20, 16, 8, '#ffd2b0', INK, 4, -0.5);
      oval(g, 0, -20, 32, 29, '#ffd2b0', INK, 5); oval(g, -12, -20, 4, 5, INK); oval(g, 12, -20, 4, 5, INK); g.beginPath(); g.arc(0, -13, 13, 0.3, Math.PI - 0.3); paint(g, null, INK, 4);
      shape(g, [[-34, -36], [6, -92], [34, -36]], RED, INK, 5); box(g, -38, -46, 76, 14, 7, SNOW, INK, 4); oval(g, 6, -92, 9, 9, GOLD, INK, 3);
      present(g, 0, 70, 1.6, '#4aa3ff', GOLD); g.save(); g.translate(30, 26); g.rotate(-0.9 + hit); line(g, [[0, 0], [34, 0]], INK, 13); line(g, [[0, 0], [34, 0]], '#c98a45', 7); box(g, 30, -17, 18, 34, 4, '#aab4cc', INK, 4); g.restore();
    },
    bee(g, t) {
      g.translate(0, Math.sin(t * 5) * 6); const f = Math.sin(t * 30) * 0.2;
      oval(g, -20, -44, 17, 34, 'rgba(225,243,255,.95)', INK, 4, -0.5 + f); oval(g, 14, -46, 17, 34, 'rgba(225,243,255,.95)', INK, 4, 0.3 - f);
      shape(g, [[-58, 6], [-78, 12], [-56, 20]], INK); g.save(); g.beginPath(); g.ellipse(-6, 10, 56, 36, 0, 0, TAU); paint(g, GOLD, INK, 6); g.clip(); g.fillStyle = INK; g.fillRect(-46, -30, 16, 80); g.fillRect(-14, -30, 16, 80); g.restore();
      oval(g, 46, 4, 29, 28, GOLD, INK, 5); oval(g, 42, 2, 4, 5, INK); oval(g, 60, 2, 4, 5, INK); g.beginPath(); g.arc(51, 10, 9, 0.2, Math.PI - 0.2); paint(g, null, INK, 4);
      shape(g, [[20, -14], [34, -62], [70, -14]], RED, INK, 5); box(g, 16, -23, 60, 14, 7, SNOW, INK, 4); oval(g, 34, -62, 9, 9, SNOW, INK, 3);
    },
    presents(g, t) {
      const b = Math.abs(Math.sin(t * 3)) * 10; present(g, -36, 48, 2.1, '#4aa3ff', GOLD); present(g, 38, 52, 1.9, '#ff7fb0', SNOW); present(g, 0, -14 - b, 1.9, '#36b36b', RED);
    },
    tree(g, t) {
      box(g, -12, 62, 24, 26, 3, '#8a4f24', INK, 4); [[78, 70, 0], [62, 30, -34], [44, -8, -76]].forEach((l) => shape(g, [[-l[0], l[1]], [0, l[2]], [l[0], l[1]]], '#1f9a50', INK, 5));
      [[-44, 56], [0, 50], [42, 58], [-26, 18], [24, 16], [0, -20]].forEach((p, i) => oval(g, p[0], p[1], 8, 8, (Math.floor(t * 2) + i) % 2 ? GOLD : '#ff5a5a', INK, 2.5));
      star(g, 0, -78, 20);
    },
  };
  function star(g, x, y, r) { shape(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * TAU / 10 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), GOLD, INK, 3.5); }
  function picture(g, name, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); pictures[name](g, t); g.restore(); }

  window.Art = { INK, CREAM, RED, GOLD, SNOW, TAU, PPD, TOP, BOTTOM, canvas, rng, shape, oval, box, line, text, sign, drawTeam, team, worldMap, town, sky, moon, picture, present, star };
}());
