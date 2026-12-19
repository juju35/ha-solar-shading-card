// Header artwork: a house front whose exterior blind follows the sun's course.
// progress = direct exposure of the window (0..1); sunX / sunY = sun on its daily arc;
// sun = sun.sun attributes; x = calculation result (x.close = suggested closure %).

// Sky phase used by the header background: "down" (sun below horizon), "low" (golden hour), "high".
export const skyPhase = (sun) => {
  const el = Number(sun?.elevation);
  if (!Number.isFinite(el) || el <= 0) return "down";
  return el < 12 ? "low" : "high";
};

// Full-width landscape behind the title: neighbour roofs, poplars, a drifting cloud and night stars.
export const backdrop = (sun) => {
  const phase = skyPhase(sun);
  const stars =
    phase === "down"
      ? `<g class="ss-stars" fill="#fff">${[
          [130, 5],
          [205, 9],
          [268, 3],
          [335, 7],
          [395, 4],
          [455, 10],
        ]
          .map(([x, y], i) => `<circle class="ss-star${i % 2 ? " d2" : ""}" cx="${x}" cy="${y}" r="${i % 3 ? 0.8 : 1.1}"/>`)
          .join("")}</g>`
      : `<g fill="var(--ss-cloud)"><g transform="translate(330 3) scale(.6)"><path class="ss-cloud" d="M0 10a6 6 0 0 1 5-9 9 9 0 0 1 16 1 6 6 0 0 1 7 8Z"/></g><g transform="translate(410 2) scale(.8)"><path class="ss-cloud d2" d="M0 6a4 4 0 0 1 3-6 6 6 0 0 1 11 1 4 4 0 0 1 5 5Z"/></g></g>`;
  const poplar = (x, h) =>
    `<path d="M${x} 76v-${h}" stroke="var(--ss-far2)" stroke-width="1.4"/><ellipse cx="${x}" cy="${76 - h}" rx="4.2" ry="${h * 0.55}" fill="var(--ss-far2)"/>`;
  return `<svg class="bg" aria-hidden="true" viewBox="0 0 600 83" preserveAspectRatio="xMaxYMax slice">
    ${stars}
    <path d="M0 70q80-16 170-6t170-6 140 2 120-2v25H0Z" fill="var(--ss-far1)"/>
    <g fill="var(--ss-far2)">
      <path d="M150 76V62l12-9 12 9v14ZM196 76V66l9-7 9 7v10ZM300 76V60l14-10 14 10v16Z"/>
      ${poplar(232, 18)}${poplar(244, 13)}${poplar(352, 16)}${poplar(452, 20)}${poplar(463, 14)}
    </g>
    <path d="M0 77h600v6H0z" fill="var(--ss-lawn)"/>
  </svg>`;
};

export const artwork = (progress, sunX, sunY, sun, x) => {
  const up = sun?.elevation > 0;
  const close = Math.max(0, Math.min(100, x?.close || 0));
  const sunSvg = up
    ? `<g transform="translate(${sunX} ${sunY})">
         <circle class="ss-halo" r="15" fill="#ffbf3f" opacity="0.3"/>
         <g class="ss-rays" stroke="#ffb627" stroke-width="1.6" stroke-linecap="round" opacity="${(0.4 + progress * 0.6).toFixed(2)}">
           <path d="M0 -13v-3.5M0 13v3.5M-13 0h-3.5M13 0h3.5M-9.2 -9.2l-2.4 -2.4M9.2 9.2l2.4 2.4M-9.2 9.2l-2.4 2.4M9.2 -9.2l2.4 -2.4"/>
         </g>
         <circle r="9" fill="#ffc93f"/><circle r="9" fill="#ffe7a3" opacity=".55" transform="translate(-2.5 -2.5) scale(.5)"/>
       </g>`
    : `<g transform="translate(84 13)"><circle r="7" fill="#e9eefc"/><circle cx="3.6" cy="-2.6" r="6" fill="var(--ss-moon-cut)"/></g>`;
  // Sunbeam from the sun to the glass while the window faces it.
  const beam =
    up && progress > 0
      ? `<path class="ss-beam" d="M${sunX - 4} ${sunY + 4}L33 44L69 44L${sunX + 4} ${sunY - 2}Z" fill="url(#ss-beam)" opacity="${(0.25 + 0.45 * progress).toFixed(2)}"/>`
      : "";
  // Exterior blind slats rolled down to the suggested closure.
  const count = Math.round(close / 11);
  const slats = Array.from(
    { length: count },
    (_, i) => `<rect x="33" y="${43 + i * 4}" width="36" height="3.4" rx=".6" fill="url(#ss-slat)"/>`,
  ).join("");
  const blindBar = count ? `<rect x="32" y="${43 + count * 4 - 0.6}" width="38" height="1.6" rx=".8" fill="#7a5f4f"/>` : "";
  const heat =
    up && progress > 0
      ? `<g class="ss-heat" fill="none" stroke="#f59e0b" stroke-width="1.2" stroke-linecap="round" opacity="0.7">
           <path d="M40 76q-1.8-3 0-6t0-6"/><path d="M51 76q-1.8-3 0-6t0-6"/><path d="M62 76q-1.8-3 0-6t0-6"/>
         </g>`
      : "";
  const glow = up ? "" : `<rect class="ss-lamp" x="34" y="44" width="34" height="34" fill="#ffd27a" opacity=".55"/>`;
  return `<svg aria-hidden="true" class="scene" viewBox="0 0 106 80">
    <defs>
      <linearGradient id="ss-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd36b" stop-opacity=".1"/><stop offset="1" stop-color="#ffd36b" stop-opacity=".9"/></linearGradient>
      <linearGradient id="ss-slat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c79c"/><stop offset="1" stop-color="#bf9765"/></linearGradient>
      <linearGradient id="ss-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--ss-wall1)"/><stop offset="1" stop-color="var(--ss-wall2)"/></linearGradient>
      <linearGradient id="ss-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe0ee"/><stop offset="1" stop-color="#7fb2c9"/></linearGradient>
      <pattern id="ss-tiles" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M0 3.6h6M3 0v3.6" stroke="#8f4a33" stroke-width=".5" opacity=".55"/></pattern>
    </defs>
    <path class="ss-arc" d="M5 48Q53 -28 101 48" fill="none" stroke="var(--ss-arc)" stroke-dasharray="3 3"/>
    ${sunSvg}
    <!-- Chimney, facade and tiled roof -->
    <path d="M70 22V13h7v14" fill="#a65a3f"/><path d="M69 12h9v2.4h-9z" fill="#7d3f2c"/>
    <path fill="url(#ss-wall)" d="M14 40l37-27 37 27v40H14Z"/>
    <path d="M3 45l48-34 48 34-5 2-43-30-43 30Z" fill="#b8613f"/>
    <path d="M3 45l48-34 48 34-5 2-43-30-43 30Z" fill="url(#ss-tiles)"/>
    <path d="M3 45l48-34 48 34" fill="none" stroke="#8a4630" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="51" cy="29" r="3.2" fill="#fdf3de" stroke="#a27c5b" stroke-width="1"/>
    <!-- Window: glass, frame, blind box and slats -->
    <rect x="33" y="44" width="36" height="34" fill="url(#ss-glass)"/>
    ${glow}
    <path class="ss-glint" d="M37 72l12-24M45 74l12-24" stroke="#fff" stroke-width="2" opacity=".45"/>
    ${slats}${blindBar}
    <path fill="none" stroke="#9c7656" stroke-width="2.6" d="M33 44h36v34H33z"/>
    <path stroke="#fff" stroke-width="1.6" d="M51 44v34"/>
    <rect x="30" y="38.5" width="42" height="6" rx="1.6" fill="#7a5f4f"/>
    <path d="M31 40.2h40" stroke="#a88a76" stroke-width=".8"/>
    ${heat}
    ${beam}
    <!-- Garden shrubs -->
    <path class="ss-bush" fill="#6f9e66" d="M1 80q-2-17 9-13 9-21 16 13z"/>
    <path class="ss-bush d2" fill="#5f8f5a" d="M80 80q1-25 11-16 15-3 14 16Z"/>
    <circle cx="9" cy="70" r="1.3" fill="#f0a3b4"/><circle cx="18" cy="73" r="1.2" fill="#f7d168"/><circle cx="92" cy="70" r="1.3" fill="#f0a3b4"/>
  </svg>`;
};
