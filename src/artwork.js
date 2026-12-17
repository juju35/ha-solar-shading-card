export const artwork = (progress, sunX, sunY, sun, x) => {
  const r = sun?.elevation > 0 ? 10 : 0;
  const sunSvg =
    r > 0
      ? `<g transform="translate(${sunX} ${sunY})">
           <circle class="ss-halo" r="14" fill="#ffbf3f" opacity="0.35"/>
           <g class="ss-rays" stroke="#ffbf3f" stroke-width="1.6" stroke-linecap="round" opacity="${0.35 + progress * 0.6}">
             <path d="M0 -14v-3M0 14v3M-14 0h-3M14 0h3M-10 -10l-2.2 -2.2M10 10l2.2 2.2M-10 10l-2.2 2.2M10 -10l2.2 -2.2"/>
           </g>
           <circle r="${r}" fill="#ffbf3f" opacity="${0.3 + progress * 0.7}"/>
         </g>`
      : "";

  const slats = Array.from(
    { length: Math.round((x?.close || 0) / 11) },
    (_, i) => `<rect x="31" y="${42 + i * 4}" width="40" height="3.7" fill="#d2b185"/>`,
  ).join("");

  const heatRays =
    r > 0
      ? `<g class="ss-heat" fill="none" stroke="#f59e0b" stroke-width="1.3" stroke-linecap="round" opacity="0.75">
           <path d="M39 74q-1.8-3 0-6"/><path d="M51 74q-1.8-3 0-6"/><path d="M63 74q-1.8-3 0-6"/>
         </g>`
      : "";

  return `<svg aria-hidden="true" class="scene" viewBox="0 0 106 80">
    <path class="ss-arc" d="M5 48Q53 -28 101 48" fill="none" stroke="#d69327" stroke-dasharray="3 3"/>
    ${sunSvg}
    <path fill="#fff9ee" d="M12 40l39-28 39 28v40H12Z"/>
    <path stroke="#ae6345" stroke-width="7" stroke-linejoin="round" fill="none" d="M4 44l47-33 47 33"/>
    <path fill="#92bdd0" stroke="#a27c5b" stroke-width="3" d="M32 40h38v39H32z"/>
    <path stroke="white" stroke-width="2" d="M51 40v38"/>
    <rect x="29" y="36" width="44" height="6" rx="2" fill="#876d5d"/>
    ${slats}
    ${heatRays}
    <path class="ss-bush" fill="#75a16e" d="M1 80q-2-17 9-13 9-21 16 13zm79 0q1-25 11-16 15-3 14 16Z"/>
  </svg>`;
};
