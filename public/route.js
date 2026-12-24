// Where is Santa? He reaches every place just after midnight, local time, on 25 December.
(function (root) {
  const CITIES = `Kiritimati|Kiribati|1.9|-157.4|Pacific/Kiritimati
Nuku'alofa|Tonga|-21.1|-175.2|Pacific/Tongatapu
Apia|Samoa|-13.8|-171.8|Pacific/Apia
Auckland|New Zealand|-36.8|174.8|Pacific/Auckland
Wellington|New Zealand|-41.3|174.8|Pacific/Auckland
Queenstown|New Zealand|-45|168.7|Pacific/Auckland
Suva|Fiji|-18.1|178.4|Pacific/Fiji
Funafuti|Tuvalu|-8.5|179.2|Pacific/Funafuti
Honiara|Solomon Islands|-9.4|160|Pacific/Guadalcanal
Port Vila|Vanuatu|-17.7|168.3|Pacific/Efate
Noumea|New Caledonia|-22.3|166.5|Pacific/Noumea
Sydney|Australia|-33.9|151.2|Australia/Sydney
Melbourne|Australia|-37.8|145|Australia/Melbourne
Hobart|Australia|-42.9|147.3|Australia/Hobart
Adelaide|Australia|-34.9|138.6|Australia/Adelaide
Brisbane|Australia|-27.5|153|Australia/Brisbane
Cairns|Australia|-16.9|145.8|Australia/Brisbane
Port Moresby|Papua New Guinea|-9.4|147.2|Pacific/Port_Moresby
Darwin|Australia|-12.5|130.8|Australia/Darwin
Tokyo|Japan|35.7|139.7|Asia/Tokyo
Sapporo|Japan|43.1|141.4|Asia/Tokyo
Osaka|Japan|34.7|135.5|Asia/Tokyo
Seoul|South Korea|37.6|127|Asia/Seoul
Beijing|China|39.9|116.4|Asia/Shanghai
Shanghai|China|31.2|121.5|Asia/Shanghai
Taipei|Taiwan|25|121.6|Asia/Taipei
Hong Kong|Hong Kong|22.3|114.2|Asia/Hong_Kong
Manila|Philippines|14.6|121|Asia/Manila
Singapore|Singapore|1.35|103.8|Asia/Singapore
Kuala Lumpur|Malaysia|3.1|101.7|Asia/Kuala_Lumpur
Perth|Australia|-31.95|115.9|Australia/Perth
Bangkok|Thailand|13.8|100.5|Asia/Bangkok
Hanoi|Vietnam|21|105.8|Asia/Bangkok
Phnom Penh|Cambodia|11.6|104.9|Asia/Phnom_Penh
Jakarta|Indonesia|-6.2|106.8|Asia/Jakarta
Yangon|Myanmar|16.8|96.2|Asia/Yangon
Dhaka|Bangladesh|23.8|90.4|Asia/Dhaka
Thimphu|Bhutan|27.5|89.6|Asia/Thimphu
Kathmandu|Nepal|27.7|85.3|Asia/Kathmandu
Colombo|Sri Lanka|6.9|79.9|Asia/Colombo
Chennai|India|13.1|80.3|Asia/Kolkata
Mumbai|India|19.1|72.9|Asia/Kolkata
Delhi|India|28.6|77.2|Asia/Kolkata
Lahore|Pakistan|31.5|74.3|Asia/Karachi
Karachi|Pakistan|24.9|67|Asia/Karachi
Tashkent|Uzbekistan|41.3|69.2|Asia/Tashkent
Male|Maldives|4.2|73.5|Indian/Maldives
Kabul|Afghanistan|34.5|69.2|Asia/Kabul
Dubai|UAE|25.2|55.3|Asia/Dubai
Muscat|Oman|23.6|58.4|Asia/Muscat
Tbilisi|Georgia|41.7|44.8|Asia/Tbilisi
Port Louis|Mauritius|-20.2|57.5|Indian/Mauritius
Tehran|Iran|35.7|51.4|Asia/Tehran
Istanbul|Turkey|41|29|Europe/Istanbul
Baghdad|Iraq|33.3|44.4|Asia/Baghdad
Riyadh|Saudi Arabia|24.7|46.7|Asia/Riyadh
Addis Ababa|Ethiopia|9|38.7|Africa/Addis_Ababa
Nairobi|Kenya|-1.3|36.8|Africa/Nairobi
Antananarivo|Madagascar|-18.9|47.5|Indian/Antananarivo
Helsinki|Finland|60.2|24.9|Europe/Helsinki
Kyiv|Ukraine|50.4|30.5|Europe/Kiev
Athens|Greece|38|23.7|Europe/Athens
Bethlehem|Holy Land|31.7|35.2|Asia/Jerusalem
Cairo|Egypt|30|31.2|Africa/Cairo
Victoria Falls|Zimbabwe|-17.9|25.8|Africa/Harare
Cape Town|South Africa|-33.9|18.4|Africa/Johannesburg
Stockholm|Sweden|59.3|18.1|Europe/Stockholm
Oslo|Norway|59.9|10.8|Europe/Oslo
Warsaw|Poland|52.2|21|Europe/Warsaw
Berlin|Germany|52.5|13.4|Europe/Berlin
Vienna|Austria|48.2|16.4|Europe/Vienna
Rome|Italy|41.9|12.5|Europe/Rome
Paris|France|48.9|2.4|Europe/Paris
Amsterdam|Netherlands|52.4|4.9|Europe/Amsterdam
Madrid|Spain|40.4|-3.7|Europe/Madrid
Lagos|Nigeria|6.5|3.4|Africa/Lagos
Reykjavik|Iceland|64.1|-21.9|Atlantic/Reykjavik
Edinburgh|Scotland|55.95|-3.2|Europe/London
Belfast|Northern Ireland|54.6|-5.9|Europe/London
Dublin|Ireland|53.3|-6.3|Europe/Dublin
Cardiff|Wales|51.5|-3.2|Europe/London
London|England|51.5|-0.1|Europe/London
Lisbon|Portugal|38.7|-9.1|Europe/Lisbon
Dakar|Senegal|14.7|-17.4|Africa/Dakar
Accra|Ghana|5.6|-0.2|Africa/Accra
Azores|Portugal|37.7|-25.7|Atlantic/Azores
Praia|Cape Verde|14.9|-23.5|Atlantic/Cape_Verde
Nuuk|Greenland|64.2|-51.7|America/Nuuk
Rio|Brazil|-22.9|-43.2|America/Sao_Paulo
Salvador|Brazil|-13|-38.5|America/Bahia
Buenos Aires|Argentina|-34.6|-58.4|America/Argentina/Buenos_Aires
Santiago|Chile|-33.4|-70.7|America/Santiago
St John's|Canada|47.6|-52.7|America/St_Johns
Halifax|Canada|44.6|-63.6|America/Halifax
Bridgetown|Barbados|13.1|-59.6|America/Barbados
Caracas|Venezuela|10.5|-66.9|America/Caracas
La Paz|Bolivia|-16.5|-68.1|America/La_Paz
New York|USA|40.7|-74|America/New_York
Toronto|Canada|43.7|-79.4|America/Toronto
Miami|USA|25.8|-80.2|America/New_York
Kingston|Jamaica|18|-76.8|America/Jamaica
Bogota|Colombia|4.7|-74.1|America/Bogota
Lima|Peru|-12|-77|America/Lima
Chicago|USA|41.9|-87.6|America/Chicago
Winnipeg|Canada|49.9|-97.1|America/Winnipeg
Houston|USA|29.8|-95.4|America/Chicago
Mexico City|Mexico|19.4|-99.1|America/Mexico_City
Guatemala|Guatemala|14.6|-90.5|America/Guatemala
Galapagos|Ecuador|-0.7|-90.3|Pacific/Galapagos
Denver|USA|39.7|-105|America/Denver
Phoenix|USA|33.4|-112.1|America/Phoenix
Calgary|Canada|51|-114.1|America/Edmonton
Los Angeles|USA|34.1|-118.2|America/Los_Angeles
San Francisco|USA|37.8|-122.4|America/Los_Angeles
Vancouver|Canada|49.3|-123.1|America/Vancouver
Anchorage|Alaska|61.2|-149.9|America/Anchorage
Honolulu|Hawaii|21.3|-157.9|Pacific/Honolulu`.split('\n').map((l) => {
    const p = l.split('|');
    return { name: p[0], country: p[1], lat: +p[2], lon: +p[3], tz: p[4] };
  });
  const POLE = { name: 'North Pole', country: 'Santa\'s home', lat: 78, lon: 10 };
  const MIN = 60000;
  const PRESENTS = 2400e6;

  const formats = {};
  function local(ms, tz) { // wall-clock parts in a timezone
    const f = formats[tz] || (formats[tz] = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hour12: false, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    }));
    const o = {};
    f.formatToParts(new Date(ms)).forEach((p) => { o[p.type] = +p.value; });
    o.hour %= 24;
    return o;
  }
  function toUtc(y, mo, d, h, mi, tz) {
    const want = Date.UTC(y, mo - 1, d, h, mi);
    let t = want;
    for (let i = 0; i < 3; i++) {
      const l = local(t, tz);
      t += want - Date.UTC(l.year, l.month - 1, l.day, l.hour, l.minute);
    }
    return t;
  }
  // "00:30" means Christmas morning; "23:30" means Christmas Eve.
  function nightTime(year, hhmm, tz) {
    const p = hhmm.split(':').map(Number);
    return toUtc(year, 12, p[0] >= 12 ? 24 : 25, p[0], p[1], tz);
  }
  const wrap = (d) => ((d + 540) % 360 + 360) % 360 - 180;
  function km(a, b) {
    const r = Math.PI / 180;
    const c = Math.sin(a.lat * r) * Math.sin(b.lat * r) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.cos((a.lon - b.lon) * r);
    return 6371 * Math.acos(Math.min(1, Math.max(-1, c)));
  }

  function build(settings, year) {
    const groups = {};
    CITIES.forEach((c) => {
      let base;
      try { base = toUtc(year, 12, 25, 0, 0, c.tz); } catch (e) { return; } // timezone unknown to an old browser
      if (km(c, settings) > 40) (groups[base] = groups[base] || []).push(c);
    });
    const bases = Object.keys(groups).map(Number).sort((a, b) => a - b);
    let stops = [];
    let at = POLE;
    bases.forEach((base, i) => {
      const span = Math.min(60 * MIN, (bases[i + 1] || base + 60 * MIN) - base);
      const left = groups[base].slice();
      for (let k = 0, n = left.length; k < n; k++) { // always fly to the nearest one next
        left.sort((a, b) => km(at, a) - km(at, b));
        at = left.shift();
        stops.push(Object.assign({ arrive: base + span * (k + 0.3) / n }, at));
      }
    });
    const home = {
      name: settings.town, country: settings.country, lat: settings.lat, lon: settings.lon, home: true,
      arrive: nightTime(year, settings.landing, settings.timezone),
    };
    home.leave = home.arrive + 10 * MIN;
    stops = stops.filter((s) => s.arrive < home.arrive - 4 * MIN || s.arrive > home.leave + 3 * MIN);
    stops.push(home);
    stops.sort((a, b) => a.arrive - b.arrive);
    const start = Object.assign({ arrive: stops[0].arrive - 45 * MIN, leave: stops[0].arrive - 40 * MIN, pole: true }, POLE);
    const end = Object.assign({ arrive: stops[stops.length - 1].arrive + 60 * MIN, pole: true }, POLE);
    end.leave = end.arrive;
    stops = [start].concat(stops, [end]);
    stops.forEach((s, i) => { if (!s.leave) s.leave = s.arrive + (stops[i + 1].arrive - s.arrive) * 0.5; });
    return { stops, home, start: start.arrive, end: end.arrive };
  }

  function whereIs(route, now) {
    const s = route.stops;
    const done = Math.min(1, Math.max(0, (now - s[0].leave) / (route.end - s[0].leave)));
    const presents = Math.floor(PRESENTS * done);
    if (now < route.start) return { phase: 'before', lat: s[0].lat, lon: s[0].lon, stop: s[0], next: s[1], presents, dir: 1 };
    if (now >= route.end) return { phase: 'after', lat: s[0].lat, lon: s[0].lon, stop: s[0], next: s[0], presents, dir: 1 };
    let i = 0;
    while (i < s.length - 2 && now >= s[i + 1].arrive) i++;
    const a = s[i], b = s[i + 1];
    const dLon = wrap(b.lon - a.lon);
    const f = now <= a.leave ? 0 : (now - a.leave) / (b.arrive - a.leave);
    const e = f * f * (3 - 2 * f);
    return {
      phase: f ? 'flying' : 'stopped', stop: a, next: b, index: i, presents, dir: dLon < 0 ? -1 : 1,
      lat: a.lat + (b.lat - a.lat) * e, lon: wrap(a.lon + dLon * e),
    };
  }

  // Which part of the Christmas story are we in, for this town?
  function moment(settings, now) {
    const tz = settings.timezone;
    const l = local(now, tz);
    const year = l.month === 12 && l.day >= 27 ? l.year + 1 : l.year;
    const sleeps = Math.round((Date.UTC(year, 11, 25) - Date.UTC(l.year, l.month - 1, l.day)) / 86400000);
    const route = build(settings, year);
    const open = Math.min(nightTime(year, settings.windowStart, tz), route.home.arrive);
    const bed = toUtc(year, 12, 24, +settings.bedtime.slice(0, 2), +settings.bedtime.slice(3), tz);
    const morning = toUtc(year, 12, 25, 6, 0, tz);
    let part;
    if (now < route.start && now < bed) part = 'waiting';
    else if (now >= morning) part = 'christmas';
    else if (now >= route.home.leave) part = 'been';
    else if (now >= route.home.arrive) part = 'here';
    else if (now >= open) part = 'close';
    else if (now >= bed) part = 'bedtime';
    else part = 'eve';
    return { part, sleeps, route, open, morning, tracking: now >= route.start && now < route.end };
  }

  root.Route = { CITIES, build, whereIs, moment, wrap, local, toUtc, km };
}(typeof module === 'object' ? module.exports : window));
