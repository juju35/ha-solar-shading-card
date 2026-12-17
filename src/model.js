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
