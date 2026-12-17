export function calculate(az, el, face, horizon, temp, threshold) {
  if (
    ![az, el, face, horizon, threshold].every(Number.isFinite) ||
    face < 0 ||
    face > 360 ||
    horizon < 0 ||
    horizon > 90 ||
    Math.abs(el) > 90
  )
    return null;
  const rad = Math.PI / 180,
    delta = Math.abs(((az - face + 540) % 360) - 180);
  const exposure =
    el > horizon && delta < 90 ? Math.cos(delta * rad) * Math.cos(el * rad) : 0;
  return {
    exposure,
    close:
      Number.isFinite(temp) && temp >= threshold
        ? Math.round(exposure * 100)
        : 0,
  };
}

export function obstruction(config, az) {
  let height = Number(config.horizon ?? 0);
  for (const o of Array.isArray(config.obstacles) ? config.obstacles : []) {
    const a = Number(o.from),
      b = Number(o.to);
    if (a <= b ? az >= a && az <= b : az >= a || az <= b)
      height = Math.max(height, Number(o.height));
  }
  return height;
}
// Approximate solar coordinates from mean longitude, anomaly and local sidereal time.
export function position(time, lat, lon) {
  const d = time / 86400000 - 10957.5,
    r = Math.PI / 180;
  const g = (357.529 + 0.98560028 * d) * r;
  const lambda =
    (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) *
    r;
  const e = (23.439 - 0.00000036 * d) * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(lambda), Math.cos(lambda));
  const dec = Math.asin(Math.sin(e) * Math.sin(lambda));
  const hour = (280.46061837 + 360.98564736629 * d + lon) * r - ra;
  const phi = lat * r;
  return {
    el:
      Math.asin(
        Math.sin(phi) * Math.sin(dec) +
          Math.cos(phi) * Math.cos(dec) * Math.cos(hour),
      ) / r,
    az:
      (Math.atan2(
        Math.sin(hour),
        Math.cos(hour) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi),
      ) /
        r +
        180) %
      360,
    time,
  };
}
export function localDay(now, zone, lat, lon) {
  if (
    ![lat, lon].every(Number.isFinite) ||
    Math.abs(lat) > 90 ||
    Math.abs(lon) > 180
  )
    return [];
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: zone }),
    today = day.format(now);
  const samples = [];
  // Iterate UTC instants to keep repeated and skipped hours on DST boundaries.
  for (
    let time = Math.floor(now / 300000) * 300000 - 26 * 3600000;
    time < now + 26 * 3600000;
    time += 300000
  )
    if (day.format(time) === today) samples.push(position(time, lat, lon));
  return samples;
}
export function schedule(samples, config, temp) {
  const ranges = [],
    bars = [];
  let active;
  samples.forEach(({ time, az, el }, i) => {
    const x = calculate(
      az,
      el,
      Number(config.azimuth),
      obstruction(config, az),
      temp,
      Number(config.threshold),
    );
    const level = x?.exposure || 0;
    const bin = Math.floor(i / 6);
    bars[bin] = Math.max(bars[bin] || 0, level);
    if (level <= 0) {
      active = null;
      return;
    }
    if (!active) {
      active = { start: time, peak: 0, close: 0 };
      ranges.push(active);
    }
    active.end = time + 300000;
    active.peak = Math.max(active.peak, level);
    active.close = Math.max(active.close, x.close);
  });
  return { ranges, bars };
}
