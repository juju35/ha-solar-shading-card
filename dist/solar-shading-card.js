(()=>{
function calculate(az, el, face, horizon, temp, threshold) {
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


const tag = "solar-shading-card";
const fields = [
  ["sun", "Soleil|Sun", "sun"],
  [
    "azimuth",
    "Orientation (° depuis le nord)|Facing (° from north)",
    "number",
    0,
  ],
  ["horizon", "Hauteur des obstacles (°)|Obstacle elevation (°)", "number", 0],
  [
    "temperature",
    "Température intérieure|Indoor temperature",
    "sensor",
    "temperature",
  ],
  ["threshold", "Seuil intérieur (°C)|Indoor threshold (°C)", "number", -50],
  ["cover", "Volet facultatif|Optional shutter", "cover"],
];
const defaults = { sun: "sun.sun", azimuth: 180, horizon: 0, threshold: 24 };
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const numeric = (v) => (v == null || String(v).trim() === "" ? NaN : Number(v));
class Card extends HTMLElement {
  static getConfigElement() {
    return document.createElement(tag + "-editor");
  }
  static getStubConfig(hass) {
    const c = { ...defaults };
    for (const [key, , domain, device] of fields)
      if (["temperature", "humidity", "weather"].includes(key) && !c[key]) {
        const e = Object.values(hass.states).find(
          (x) =>
            x.entity_id.startsWith(domain + ".") &&
            (!device || x.attributes.device_class === device),
        );
        if (e) c[key] = e.entity_id;
      }
    return c;
  }
  getCardSize() {
    return 4;
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  setConfig(c) {
    this.c = { ...defaults, ...c };
    this.draw();
  }
  set hass(h) {
    this.h = h;
    this.draw();
  }
  connectedCallback() {
    this.timer = setInterval(() => this.draw(), 60000);
    this.draw();
  }
  disconnectedCallback() {
    clearInterval(this.timer);
  }

  draw() {
    if (!this.isConnected || !this.h || !this.c) return;
    const h = this.h,
      c = this.c,
      fr = h.language?.startsWith("fr"),
      t = (f, e) => (fr ? f : e);
    const state = (k) => h.states[c[k]],
      read = (k) => numeric(state(k)?.state);
    const fmt = (n) =>
      new Intl.NumberFormat(fr ? "fr" : "en", {
        maximumFractionDigits: 1,
      }).format(n);
    let title = c.title || t("Protection solaire", "Solar Shading"),
      headline = t("Données indisponibles", "Data unavailable"),
      note = t(
        "Vérifiez les entités dans la configuration.",
        "Check configured entities.",
      ),
      rows = [],
      progress = 0,
      action = "",
      color = "#d69327";
    const degrees = (k) =>
      state(k)?.attributes.unit_of_measurement === "°F"
        ? ((read(k) - 32) * 5) / 9
        : read(k);
    const sun = state("sun")?.attributes,
      temp = degrees("temperature");
    const x = calculate(
      numeric(sun?.azimuth),
      numeric(sun?.elevation),
      numeric(c.azimuth),
      numeric(c.horizon),
      temp,
      numeric(c.threshold),
    );
    if (x) {
      progress = x.exposure;
      headline = progress
        ? t("Façade exposée", "Sun-facing")
        : t("À l’ombre", "Shaded");
      note = !progress
        ? t(
            "Pas de soleil direct prévu à cet instant.",
            "No direct sun expected now.",
          )
        : !Number.isFinite(temp)
          ? t(
              "Ajoutez une température pour obtenir un conseil.",
              "Add temperature for advice.",
            )
          : x.close
            ? t("Fermeture conseillée", "Suggested closure") +
              " · " +
              x.close +
              " %"
            : t("Laissez entrer la lumière.", "Let daylight in.");
      rows = [
        [
          t("Azimut / hauteur", "Azimuth / elevation"),
          fmt(sun.azimuth) + "° / " + fmt(sun.elevation) + "°",
        ],
        [
          t("Exposition géométrique", "Geometric exposure"),
          Math.round(progress * 100) + " %",
        ],
      ];
      if (Number.isFinite(temp))
        rows.push([t("Intérieur", "Indoor"), fmt(temp) + " °C"]);
      const pos = numeric(state("cover")?.attributes.current_position);
      if (Number.isFinite(pos))
        rows.push([
          t("Fermeture actuelle", "Current closure"),
          100 - pos + " %",
        ]);
    }

    const html = `<ha-card><style>
 :host{display:block}article{padding:18px;color:var(--primary-text-color);font:14px/1.45 var(--primary-font-family,sans-serif);--accent:${color}}
 h2{font-size:17px;font-weight:550;margin:0 0 12px}
 section{display:flex;align-items:center;gap:12px;background:color-mix(in srgb,var(--accent) 11%,transparent);border-radius:16px;padding:14px;overflow-wrap:anywhere}
 svg{width:32%;max-width:145px;flex-shrink:0;color:var(--accent)}
 strong{font-size:clamp(19px,4vw,25px);line-height:1.15;display:block;margin-bottom:6px}
 small{font-size:13px}p{display:flex;justify-content:space-between;gap:12px;margin:12px 0 0;overflow-wrap:anywhere}b{text-align:right;font-weight:550}
 meter{width:100%;height:12px;margin-top:8px;accent-color:var(--accent)}
 button{font:inherit;border:0;border-radius:20px;padding:9px 16px;margin-top:14px;color:var(--text-primary-color,white);background:var(--primary-color);cursor:pointer}
 </style><article><h2>${esc(title)}</h2><section>
 <svg aria-hidden="true" viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="${20 + 80 * progress}" cy="18" r="13" fill="currentColor"/><path d="M8 56L60 23l52 33M20 50v42h80V50"/><rect x="40" y="55" width="40" height="36"/><rect x="40" y="55" width="40" height="${34 * progress}" fill="currentColor"/></svg>
 <div><strong>${esc(headline)}</strong><small>${esc(note)}</small></div></section>
 ${rows.map(([k, v]) => `<p><span>${esc(k)}</span><b>${esc(v)}</b></p>`).join("")}
 ${action}</article></ha-card>`;
    if (this.previous !== html) {
      this.shadowRoot.innerHTML = html;
      this.previous = html;
    }
  }
}
class Editor extends HTMLElement {
  setConfig(c) {
    this.config = c;
    this.update();
  }
  set hass(h) {
    this.h = h;
    this.update();
  }
  update() {
    if (!this.h || !this.config) return;
    if (!this.form) {
      this.form = document.createElement("ha-form");
      this.append(this.form);
      this.form.schema = [["title", "Titre|Title"], ...fields].map(
        ([name, label, domain, device]) => ({
          name,
          selector: !domain
            ? { text: {} }
            : domain === "number"
              ? {
                  number: { mode: "box", min: device, max: 1000000, step: 0.1 },
                }
              : {
                  entity: {
                    domain,
                    ...(device ? { device_class: device } : {}),
                  },
                },
        }),
      );
      this.form.computeLabel = ({ name }) =>
        (fields.find((f) => f[0] === name)?.[1] || "Titre|Title").split("|")[
          this.h.language?.startsWith("fr") ? 0 : 1
        ];
      this.form.addEventListener("value-changed", (e) => {
        this.config = { ...this.config, ...e.detail.value };
        this.dispatchEvent(
          new CustomEvent("config-changed", {
            detail: { config: this.config },
            bubbles: true,
            composed: true,
          }),
        );
      });
    }
    this.form.hass = this.h;
    this.form.data = { ...defaults, ...this.config };
  }
}
if (!customElements.get(tag)) {
  customElements.define(tag + "-editor", Editor);
  customElements.define(tag, Card);
  (window.customCards ??= []).push({
    type: tag,
    name: "Solar Shading",
    description:
      "Estimate direct sun exposure and suggest a shutter position for one facade.",
    preview: true,
  });
}

})();
