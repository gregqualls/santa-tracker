(function () {
  const A = window.Art, R = window.Route;
  const W = 820, H = 610;                     // the picture, in window units
  const PANES = [[0, 213], [303, 213], [607, 213]]; // left edge and width of each glass pane
  const MID = PANES.map((p) => p[0] + p[1] / 2);
  const q = {};
  location.search.slice(1).split('&').forEach((p) => { const kv = p.split('='); q[kv[0]] = decodeURIComponent(kv[1] || ''); });

  const screen = document.getElementById('c'), g = screen.getContext('2d', { alpha: false });
  let settings, version, offset = 0, quality = 720;
  const opened = Date.now();
  // For testing: ?at=2026-12-24T23:50Z pretends it is that time.  &scene=map holds one scene.
  const clock = () => (q.at ? Date.parse(q.at) + (Date.now() - opened) * (Number(q.speed) || 1) : Date.now() + offset);

  function sync() {
    const sent = Date.now();
    return fetch('api/state', { cache: 'no-store' }).then((r) => r.json()).then((s) => {
      if (s.error) throw new Error(s.error);
      offset = s.now - (sent + Date.now()) / 2; // use the server's clock: projector clocks are often wrong
      if (version && version !== s.version) return location.reload();
      version = s.version; settings = s.settings; checked = 0;
    }).catch(() => {}); // Wi-Fi hiccup: keep flying with what we have
  }

  // ---- What to show, and for how long (seconds) ----
  const SHOWS = {
    waiting: [['sleeps', 14], ['workshop', 10]],
    eve: [['map', 22], ['fly', 15], ['treats', 10], ['map', 22], ['fly', 15], ['bedsoon', 9]],
    bedtime: [['map', 20], ['bed', 11], ['fly', 14], ['asleep', 11]],
    close: [['close', 11], ['map', 14], ['asleep', 11]],
    here: [['here', 25], ['shh', 9]],
    been: [['been', 12], ['map', 16], ['back', 10], ['fly', 14]],
    christmas: [['merry', 14], ['thanks', 10], ['map', 16]],
  };
  let now, m, santa, checked = 0;
  function currentScene() {
    const list = SHOWS[m.part].filter((s) => m.tracking || (s[0] !== 'map' && s[0] !== 'fly'));
    if (q.scene) return { name: q.scene, t: (Date.now() - opened) / 1000, len: 1e9 };
    const total = list.reduce((n, s) => n + s[1], 0);
    let t = (Date.now() / 1000) % total, i = 0;
    while (t >= list[i][1]) { t -= list[i][1]; i++; }
    return { name: list[i][0], t, len: list[i][1] };
  }

  const up = (s) => String(s).toUpperCase();
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 'S');
  const hour = (hhmm) => { const h = +hhmm.slice(0, 2), mi = hhmm.slice(3); return (h % 12 || 12) + (mi === '00' ? '' : ':' + mi); };
  // Lettering waits in this list and goes on top of the snow, so it is always easy to read.
  let late = [];
  function sign(x, y, w, h, rows) { late.push(() => A.sign(g, x, y, w, h, rows)); }
  const where = (c, big, small) => [[up(c.name), big]].concat(c.country === c.name ? [] : [[up(c.country), small]]);
  function placeSign(p, y, h) {
    const place = santa.phase === 'flying' ? santa.next : santa.stop;
    sign(PANES[p][0] + 8, y, 197, h, [[santa.phase === 'flying' ? 'FLYING TO' : 'SANTA IS IN', 25, A.RED], ...where(place, 50, 25)]);
  }
  function homeSign(p, y, h) {
    const rows = [[up(settings.town), 32, A.RED]];
    const mins = Math.ceil((m.open - now) / 60000);
    if (m.part === 'been' || m.part === 'christmas') rows.push(['ALL', 44], ['DONE!', 44]);
    else if (m.part === 'here') rows.push(['HE IS', 44], ['HERE!', 44]);
    else if (mins <= 0) rows.push(['ANY', 44], ['MINUTE!', 44]);
    else if (mins >= 60) rows.push([plural(Math.floor(mins / 60), 'HOUR'), 42], [plural(mins % 60, 'MIN'), 42]);
    else rows.push([String(mins), 78], [mins === 1 ? 'MINUTE' : 'MINUTES', 34]);
    sign(PANES[p][0] + 8, y, 197, h, rows);
  }
  // One word per pane, so window bars never cut a word in half.
  function words(list, y, size, fill) { late.push(() => list.forEach((w, i) => A.text(g, w, MID[i], y, size, 203, fill || A.SNOW, A.INK))); }
  function signs(list, y, h) { list.forEach((r, i) => sign(PANES[i][0] + 8, y, 197, h, r)); }
  const backdrop = (lit) => g.drawImage(A.town(settings.skyline, lit), -20, -15);

  function sparkle(x, y, r) { A.shape(g, [[x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25], [x - r, y], [x - r * 0.25, y - r * 0.25]], '#fff3b0'); }

  function mapScene(t) {
    const map = A.worldMap(), z = 7.2 - 2.4 * Math.cos(Math.min(1, t / 14) * Math.PI * 2 + Math.PI) - 0.6;
    const cx = MID[1], h = (A.TOP - A.BOTTOM) * z;
    let top = 225 - (A.TOP - santa.lat) * z;
    top = Math.min(0, Math.max(H - h, top));
    const X = (lon) => cx + R.wrap(lon - santa.lon) * z, Y = (lat) => top + (A.TOP - lat) * z;
    const w = 360 * z;
    for (let x = cx - (santa.lon + 180) * z - w; x < W + 40; x += w) if (x + w > -40) g.drawImage(map, x, top, w + 1, h);
    // Everywhere he has been lights up behind him.
    const s = m.route.stops;
    g.lineCap = 'round'; g.setLineDash([1, 13]); g.lineWidth = 6; g.strokeStyle = '#fff3b0'; g.beginPath();
    for (let i = Math.max(0, santa.index - 12); i <= santa.index; i++) {
      const b = i === santa.index ? santa : s[i + 1], x1 = X(s[i].lon), x2 = x1 + R.wrap(b.lon - s[i].lon) * z;
      g.moveTo(x1, Y(s[i].lat)); g.lineTo(x2, Y(b.lat));
    }
    g.stroke(); g.setLineDash([]);
    s.forEach((c, i) => {
      if (c.pole || c.home) return;
      const x = X(c.lon), y = Y(c.lat); if (x < -20 || x > W + 20) return;
      const done = i <= santa.index;
      if (done) { sparkle(x, y, 11 + Math.sin(t * 3 + i) * 3); A.oval(g, x, y, 4, 4, A.GOLD, A.INK, 2); } else A.oval(g, x, y, 4.5, 4.5, '#ff6b6b', A.INK, 2);
    });
    const hx = X(settings.lon), hy = Y(settings.lat);
    A.star(g, hx, hy, 17 + Math.sin(t * 4) * 4);
    const sy = Y(santa.lat), bob = Math.sin(t * 2.2) * 6;
    if (santa.phase === 'stopped' && !santa.stop.pole) for (let i = 0; i < 5; i++) {
      const p = (t * 0.35 + i / 5) % 1; g.globalAlpha = Math.min(1, (1 - p) * 3);
      A.present(g, cx + Math.sin(i * 2.4) * 70 * p, sy + 10 + p * 105, 0.95, ['#ff5a5a', '#36b36b', '#4aa3ff', '#ff7fb0', '#b26bff'][i], A.GOLD, Math.sin(t * 2 + i) * 0.4);
    }
    g.globalAlpha = 1;
    A.drawTeam(g, 1, cx, sy + bob - 14, 206, santa.dir, t, -0.05);
    placeSign(0, 372, 190); homeSign(2, 372, 190);
  }

  function flyScene(t) {
    backdrop(true); A.moon(g, 700, 95, 48, false, t);
    const lap = 7, k = Math.floor(t / lap), p = (t % lap) / lap, dir = k % 2 ? -1 : 1;
    const x = dir > 0 ? -330 + p * 1480 : 1150 - p * 1480, y = 195 - Math.sin(p * Math.PI) * 60 + Math.sin(t * 3) * 6;
    for (let i = 0; i < 18; i++) { const b = i / 18, tx = x - dir * (190 + b * 330); sparkle(tx, y + 45 + Math.sin(i * 2.1 + t * 4) * 22 * (0.4 + b) + b * 26, (1 - b) * 13 + 2); }
    A.drawTeam(g, 3, x, y, 500, dir, t, Math.cos(p * Math.PI) * -0.1);
    const n = santa.presents, big = n >= 1e9 ? [(n / 1e9).toFixed(2), 'BILLION'] : n >= 1e6 ? [String(Math.floor(n / 1e6)), 'MILLION'] : [n.toLocaleString('en-GB'), 'SO FAR'];
    sign(8, 372, 197, 190, [['PRESENTS', 27, A.RED], [big[0], 58], [big[1], 34], ['DELIVERED', 25, A.RED]]);
    homeSign(2, 372, 190);
    const next = santa.phase === 'flying' ? santa.next : m.route.stops[Math.min(santa.index + 1, m.route.stops.length - 1)];
    sign(PANES[1][0] + 8, 412, 197, 150, [['NEXT STOP', 25, A.RED], ...where(next, 42, 23)]);
  }

  function pictures(names, t, size) { names.forEach((n, i) => A.picture(g, n, MID[i], 275, size || 1.02, t + i * 0.7)); }
  function starry() { g.drawImage(A.sky(), -20, -15); }
  const hello = (list) => list.map((l) => l.map((w, i) => [w, l.length > 2 ? 36 : 40, i === 0 ? A.RED : A.INK]));

  const SCENES = {
    map: mapScene,
    fly: flyScene,
    treats(t) { starry(); pictures(['stocking', 'pie', 'carrot'], t); signs(hello([['HANG UP', 'STOCKINGS'], ['LEAVE A', 'MINCE PIE'], ['AND A', 'CARROT']]), 425, 135); },
    bedsoon(t) {
      backdrop(true); A.moon(g, MID[1], 135, 68, true, t); words(['BED BY', up(hour(settings.bedtime)), 'TONIGHT!'], 330, 74, A.GOLD);
      signs(hello([['SANTA', 'ONLY'], ['STOPS IF', 'YOU ARE'], ['FAST', 'ASLEEP!']]), 425, 135);
    },
    bed(t) {
      backdrop(false); A.moon(g, MID[1], 135, 68, true, t); words(['TIME', 'FOR', 'BED!'], 325, 96, A.GOLD);
      signs(hello([['SANTA', 'ONLY'], ['STOPS IF', 'YOU ARE'], ['FAST', 'ASLEEP!']]), 425, 135);
    },
    asleep(t) {
      backdrop(false); A.moon(g, MID[1], 135, 68, true, t); words(['ARE', 'YOU', 'ASLEEP?'], 325, 90);
      signs(hello([['SANTA', 'COMES'], ['BETWEEN', hour(settings.windowStart) + ' AND ' + hour(settings.windowEnd)], ['NO', 'PEEKING!']]), 425, 135);
    },
    close(t) {
      backdrop(false); A.drawTeam(g, 3, W + 200 - (t % 11) * 110, 150 + Math.sin(t * 2) * 10, 300, -1, t, 0);
      words(['SANTA', 'IS', 'CLOSE!'], 325, 90, A.GOLD); signs(hello([['QUICK!', 'QUICK!'], ['CLOSE', 'YOUR EYES'], ['GO TO', 'SLEEP!']]), 425, 135);
    },
    here(t) {
      backdrop(false); A.moon(g, 100, 90, 44, false, t);
      const land = Math.min(1, t / 4), e = 1 - Math.pow(1 - land, 3), y = 60 + e * 145 + (land === 1 ? Math.sin(t * 2) * 3 : 0);
      A.drawTeam(g, 3, W + 300 - e * 867, y, 540, -1, land === 1 ? 0 : t, 0);
      if (land === 1) for (let i = 0; i < 12; i++) { const p = (t * 0.22 + i / 12) % 1; A.present(g, 40 + i * 67, 250 + p * 270, 1.05, ['#ff5a5a', '#36b36b', '#4aa3ff', '#ff7fb0'][i % 4], A.GOLD, Math.sin(t * 2 + i) * 0.5); }
      words(['SANTA', 'IS', 'HERE!'], 365, 96, A.GOLD); signs([[[up(settings.town), 36, A.RED]], [['SHHH!', 48, A.RED]], [['NO PEEKING', 32, A.RED]]], 455, 90);
    },
    shh(t) { backdrop(false); A.moon(g, MID[1], 135, 68, true, t); words(['SHHH!', 'STAY', 'ASLEEP'], 325, 88); signs(hello([['SANTA'], ['IS ON'], ['THE ROOF']]), 440, 100); },
    been(t) { backdrop(false); A.picture(g, 'tree', MID[1], 150, 1.05, t); A.picture(g, 'presents', MID[0], 170, 0.95, t); A.picture(g, 'presents', MID[2], 170, 0.95, t + 1); words(['SANTA', 'HAS', 'BEEN!'], 335, 94, A.GOLD); signs(hello([['THANK YOU'], [up(settings.town)], ['HO HO HO!']]), 440, 100); },
    back(t) { backdrop(false); A.moon(g, MID[1], 135, 68, true, t); words(['BACK', 'TO', 'SLEEP!'], 325, 94); signs(hello([['NO'], ['PRESENTS'], ['TILL MORNING']]), 440, 100); },
    merry(t) { starry(); A.picture(g, 'tree', MID[0], 180, 1.1, t); A.picture(g, settings.skyline === 'manchester' ? 'bee' : 'elf', MID[1], 190, 1.1, t); A.picture(g, 'presents', MID[2], 180, 1.1, t); words(['HAPPY', 'CHRISTMAS', up(settings.town)], 370, 78, A.GOLD); signs(hello([['HO'], ['HO'], ['HO!']]), 455, 90); },
    thanks(t) { starry(); pictures(['pie', 'carrot', 'presents'], t); signs(hello([['YUMMY', 'PIE!'], ['THANK YOU', 'FROM'], ['SANTA AND', 'RUDOLPH']]), 425, 135); },
    sleeps(t) { backdrop(true); A.drawTeam(g, 3, -250 + (t % 14) * 100, 110, 380, 1, t, 0); words([String(m.sleeps), m.sleeps === 1 ? 'SLEEP' : 'SLEEPS', 'TO GO!'], 310, 110, A.GOLD); signs(hello([['SANTA'], ['IS COMING'], ['TO TOWN']]), 440, 100); },
    workshop(t) { starry(); pictures(['elf', 'elf', 'elf'], t); signs(hello([['THE ELVES', 'ARE BUSY'], ['MAKING', 'PRESENTS'], ['JUST', 'FOR YOU']]), 425, 135); },
  };

  // ---- Snow over everything ----
  const r = A.rng(5), flakes = [];
  for (let i = 0; i < 55; i++) flakes.push([r() * 860, r() * 640, 1.5 + r() * 3, 18 + r() * 30, r() * 6]);
  function snow(t) {
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath();
    flakes.forEach((f) => { const x = f[0] - 20 + Math.sin(t * 0.7 + f[4]) * 14, y = (f[1] + t * f[3]) % 640 - 15; g.moveTo(x + f[2], y); g.arc(x, y, f[2], 0, A.TAU); });
    g.fill();
  }

  // ?preview shows the window frame, the way it looks from the street.
  function windowFrame() {
    g.fillStyle = '#f4f4f4'; g.fillRect(213, -30, 90, H + 60); g.fillRect(516, -30, 91, H + 60);
    g.strokeStyle = '#c9ccd2'; g.lineWidth = 3; PANES.forEach((p) => g.strokeRect(p[0], 0, p[1], H));
    PANES.forEach((p) => ['#c9ccd2', '#fff'].forEach((c, i) => {
      g.strokeStyle = c; g.lineWidth = i ? 10 : 14; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(p[0], 12); g.quadraticCurveTo(p[0] + 150, 80, p[0] + 213, 240); g.moveTo(p[0] + 213, 12); g.quadraticCurveTo(p[0] + 63, 80, p[0], 240); g.stroke();
    }));
  }

  let last = 0, slow = 0, count = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!settings || ts - last < 30) return; // about 30 pictures a second is plenty
    const gap = ts - last; last = ts;
    // Struggling projector? Draw fewer pixels.
    if (gap < 1000) { count++; if (gap > 75) slow++; if (count > 90) { if (slow > 45 && quality > 400) quality -= 120; count = slow = 0; } }
    const sw = window.innerWidth, sh = window.innerHeight, k = Math.min(1, quality / sh);
    const cw = Math.round(sw * k), ch = Math.round(sh * k);
    if (screen.width !== cw || screen.height !== ch) { screen.width = cw; screen.height = ch; }
    now = clock();
    if (!m || Date.now() - checked > 1000) { m = R.moment(settings, now); checked = Date.now(); }
    santa = R.whereIs(m.route, now);
    if (santa.index === undefined) santa.index = 0;
    const f = settings.frame, s = currentScene(), t = Date.now() / 1000 % 100000;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
    if (settings.mirror) g.setTransform(-1, 0, 0, 1, cw, 0);
    g.save();
    g.translate((f.x - f.w / 2) / 100 * cw, (f.y - f.h / 2) / 100 * ch); g.scale(f.w / 100 * cw / W, f.h / 100 * ch / H);
    g.beginPath(); g.rect(-15, -12, W + 30, H + 24); g.clip(); // a little extra, hidden behind the frame
    (SCENES[s.name] || mapScene)(s.t);
    snow(t);
    late.forEach((draw) => draw()); late = [];
    const fade = Math.max(0, 1 - s.t / 0.5, 1 - (s.len - s.t) / 0.5);
    if (fade > 0 && !q.scene) { g.globalAlpha = Math.min(1, fade); g.fillStyle = '#1a2a86'; g.fillRect(-20, -20, W + 40, H + 40); g.globalAlpha = 1; }
    if ('preview' in q) windowFrame();
    g.restore();
  }

  // ---- Staying awake and full screen ----
  const video = document.getElementById('awake'), tip = document.getElementById('tip');
  let lock;
  function stayAwake() {
    const p = video.play();
    if (p) p.catch(() => { video.muted = true; const again = video.play(); if (again) again.catch(() => {}); });
    if (navigator.wakeLock && !lock && !document.hidden) navigator.wakeLock.request('screen').then((l) => { lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => {});
  }
  function start() {
    tip.style.display = 'none'; video.muted = false; stayAwake();
    const el = document.documentElement, full = el.requestFullscreen || el.webkitRequestFullscreen;
    if (full && !document.fullscreenElement && !document.webkitFullscreenElement) { const p = full.call(el); if (p && p.catch) p.catch(() => {}); }
  }
  if ('preview' in q) tip.style.display = 'none';
  else {
    document.addEventListener('click', start);
    document.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); } });
    tip.focus(); setTimeout(() => { tip.style.display = 'none'; }, 20000);
    stayAwake(); setInterval(() => { if (video.paused || !lock) stayAwake(); }, 15000);
    document.addEventListener('visibilitychange', stayAwake);
  }

  sync(); setInterval(sync, 3000);
  requestAnimationFrame(frame);
}());
