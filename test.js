const assert = require('assert');
const { Route: R } = require('./public/route.js');
const uk = Object.assign({}, require('./settings.json'), { town: 'Manchester', country: 'UK', lat: 53.48, lon: -2.24, timezone: 'Europe/London', bedtime: '19:00', windowStart: '00:00', landing: '00:30' });
const at = (iso, s = uk) => R.moment(s, Date.parse(iso));

[['2026-07-01T12:00Z', 'waiting'], ['2026-12-24T09:00Z', 'waiting'], ['2026-12-24T15:30Z', 'eve'], ['2026-12-24T19:00Z', 'bedtime'],
  ['2026-12-25T00:10Z', 'close'], ['2026-12-25T00:35Z', 'here'], ['2026-12-25T02:00Z', 'been'], ['2026-12-25T07:00Z', 'christmas'],
  ['2026-12-26T12:00Z', 'christmas'], ['2026-12-27T12:00Z', 'waiting']].forEach(([t, want]) => assert.strictEqual(at(t).part, want, t));
assert.strictEqual(at('2026-12-23T12:00Z').sleeps, 2);
assert.strictEqual(at('2026-12-27T12:00Z').sleeps, 363);

// Every home town: Santa lands at the right local time, and never jumps around the map.
const towns = [uk].concat(R.CITIES.map((c) => Object.assign({}, uk, { town: c.name, lat: c.lat, lon: c.lon, timezone: c.tz })));
towns.forEach((s) => {
  const r = R.build(s, 2026);
  const l = R.local(r.home.arrive, s.timezone);
  assert.deepStrictEqual([l.day, l.hour, l.minute], [25, 0, 30], s.town);
  assert.strictEqual(R.whereIs(r, r.home.arrive + 60000).stop.home, true, s.town);
  r.stops.forEach((x, i) => { if (i) assert(x.arrive > r.stops[i - 1].leave, s.town + ' order at ' + x.name); });
  let prev;
  for (let t = r.start; t <= r.end; t += 60000) {
    const p = R.whereIs(r, t);
    assert(isFinite(p.lat) && isFinite(p.lon));
    if (prev) assert(Math.abs(R.wrap(p.lon - prev.lon)) < 60 && Math.abs(p.lat - prev.lat) < 60, s.town + ' jumped near ' + p.stop.name);
    prev = p;
  }
});
console.log('All good:', towns.length, 'home towns checked');
if (process.argv[2]) R.build(uk, 2026).stops.forEach((s) => console.log(new Date(s.arrive).toISOString().slice(5, 16), s.name));
