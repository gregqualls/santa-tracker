// Santa Tracker server. No dependencies: just run `node server.js`.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT) || 2412;
const PUBLIC = path.join(__dirname, 'public');
const SETTINGS = path.join(__dirname, 'settings.json');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mp4': 'video/mp4' };

const readSettings = () => JSON.parse(fs.readFileSync(SETTINGS, 'utf8'));

// Changes whenever a page file changes, so the projector knows to reload itself.
const version = () => String(Math.max(...fs.readdirSync(PUBLIC).map((f) => fs.statSync(path.join(PUBLIC, f)).mtimeMs)));

function clean(input) {
  const s = readSettings();
  const text = (k) => {
    if (input[k] === undefined) return;
    const v = String(input[k]).trim().slice(0, 40);
    if (!v) throw new Error(k + ' cannot be empty');
    s[k] = v;
  };
  const num = (from, to, k, lo, hi) => {
    if (from[k] === undefined) return;
    const v = Number(from[k]);
    if (from[k] === '' || !(v >= lo && v <= hi)) throw new Error(`${k} must be between ${lo} and ${hi}`);
    to[k] = v;
  };
  const clock = (k) => {
    if (input[k] === undefined) return;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input[k])) throw new Error(k + ' must look like 19:30');
    s[k] = input[k];
  };
  text('town'); text('country');
  num(input, s, 'lat', -60, 80); num(input, s, 'lon', -180, 180);
  ['bedtime', 'windowStart', 'windowEnd', 'landing'].forEach(clock);
  if (input.timezone !== undefined) {
    try { new Intl.DateTimeFormat('en', { timeZone: input.timezone }); s.timezone = String(input.timezone); }
    catch (e) { throw new Error('Unknown timezone'); }
  }
  if (input.skyline !== undefined) s.skyline = input.skyline === 'manchester' ? 'manchester' : 'village';
  if (input.mirror !== undefined) s.mirror = input.mirror === true;
  if (input.frame) {
    num(input.frame, s.frame, 'x', 0, 100); num(input.frame, s.frame, 'y', 0, 100);
    num(input.frame, s.frame, 'w', 10, 150); num(input.frame, s.frame, 'h', 10, 150);
  }
  return s;
}

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function sendFile(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const head = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // video players ask for ranges
    if (m && Number(m[1]) < st.size) {
      const start = Number(m[1]);
      const end = Math.max(start, m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1);
      head['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
      head['Content-Length'] = end - start + 1;
      res.writeHead(206, head);
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    head['Content-Length'] = st.size;
    res.writeHead(200, head);
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/api/state' && req.method === 'GET') {
    try { return json(res, 200, { now: Date.now(), version: version(), settings: readSettings() }); }
    catch (e) { return json(res, 500, { error: 'settings.json could not be read: ' + e.message }); }
  }
  if (url === '/api/settings' && req.method === 'POST') {
    // Requiring JSON stops other websites from posting here behind your back.
    if (!/^application\/json/.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'JSON only' });
    let body = '';
    req.on('data', (d) => { body += d; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      try {
        const s = clean(JSON.parse(body));
        fs.writeFileSync(SETTINGS, JSON.stringify(s, null, 2) + '\n');
        json(res, 200, s);
      } catch (e) { json(res, 400, { error: e.message }); }
    });
    return;
  }
  const name = url === '/' ? 'index.html' : url === '/setup' ? 'setup.html' : url.slice(1);
  if (!/^[\w-]+\.(html|js|mp4)$/.test(name)) { res.writeHead(404); return res.end('Not found'); }
  sendFile(req, res, path.join(PUBLIC, name));
});

// Stop this computer going to sleep while Santa is flying (the monitor may still turn off).
function keepComputerAwake() {
  let child;
  if (process.platform === 'win32') {
    const ps = `$t = Add-Type -Name P -Namespace W -PassThru -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'
      while (Get-Process -Id ${process.pid} -ErrorAction SilentlyContinue) { [void]$t::SetThreadExecutionState(1); Start-Sleep 30 }`;
    child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { stdio: 'ignore', windowsHide: true });
  } else if (process.platform === 'darwin') {
    child = spawn('caffeinate', ['-i', '-w', String(process.pid)], { stdio: 'ignore' });
  }
  if (child) child.on('error', () => console.log('Could not hold off sleep mode: please turn it off yourself tonight.'));
}

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Santa Tracker is already running (port ${PORT} is busy).` : e.message);
  process.exit(1);
});
server.listen(PORT, () => {
  console.log('\n  Santa Tracker is running!  Open one of these on the projector:\n');
  Object.entries(os.networkInterfaces()).forEach(([name, list]) => list
    .filter((a) => a.family === 'IPv4' && !a.internal)
    .forEach((a) => console.log(`    http://${a.address}:${PORT}   (${name})`)));
  console.log('\n  To line it up with your window, open the same address with /setup on your phone.\n');
  keepComputerAwake();
});
