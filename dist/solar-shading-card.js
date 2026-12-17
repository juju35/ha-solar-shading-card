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

    const night =
      h.themes?.darkMode ?? matchMedia("(prefers-color-scheme: dark)").matches;
    const status = x ? headline : t("Indisponible", "Unavailable");
    const subtitle = x
      ? fmt(sun.azimuth) + "° · " + fmt(sun.elevation) + "°"
      : headline;
    const html = `<ha-card style="--c:${x ? color : "var(--secondary-text-color,#808890)"}"><style>
    :host{display:block;min-width:0}
    ha-card{display:block;overflow:hidden;container-type:inline-size;color:var(--primary-text-color,#212121);background:var(--card-background-color,#fff);border-radius:var(--ha-card-border-radius,12px);--ink:color-mix(in srgb,var(--c) 70%,var(--primary-text-color,#212121));--wash:color-mix(in srgb,var(--c) 15%,var(--card-background-color,#fff));--muted:var(--secondary-text-color,#727272)}
    .hdr{position:relative;height:90px;overflow:hidden;background:linear-gradient(#fff7db,#f5e3c3)}
    .night{background:linear-gradient(#26323c,#18242c)}
    .ground{position:absolute;inset:auto 0 0;height:7px;background:#bc946b}
    .night .ground{filter:brightness(.58)}
    .scene{position:absolute;width:106px;right:10px;bottom:7px}
    .night .scene{filter:brightness(.8)}
    .head{position:absolute;left:14px;right:125px;top:14px;display:flex;align-items:flex-start;gap:12px}
    .badge-icon{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--wash);color:var(--ink)}
    .titles{min-width:0;flex:1}
    .name,.sub,.pill{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .name{font-size:16px;font-weight:700;line-height:20px}
    .sub{font-size:12px;line-height:19px;color:var(--muted)}
    .pill{box-sizing:border-box;max-width:100%;width:fit-content;padding:3px 9px;border-radius:20px;color:var(--ink);background:var(--wash);border:1px solid color-mix(in srgb,var(--c) 35%,transparent);font-size:12px;font-weight:600;line-height:16px}
    .pill:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:6px;vertical-align:1px}
    .body{padding:12px 14px 14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow-wrap:anywhere}
    .tile{background:var(--secondary-background-color,rgba(127,127,127,.13));padding:10px 12px;border-radius:10px;font-size:11px;line-height:14px;font-weight:600;color:var(--muted)}
    .tile b{display:block;color:var(--primary-text-color,#212121);font-size:18px;line-height:23px;margin-top:1px}
    .tile:last-of-type:nth-of-type(odd),footer,button{grid-column:1/-1}
    footer{font-size:12px;line-height:17px;color:var(--muted);padding-top:2px}
    button{min-height:32px;border:1px solid color-mix(in srgb,var(--c) 75%,transparent);border-radius:18px;background:color-mix(in srgb,var(--c) 9%,transparent);color:var(--ink);font:inherit;font-weight:600;font-size:13px;cursor:pointer}
    button:focus-visible{outline:2px solid var(--primary-color,var(--c));outline-offset:2px}
    @container (min-width:435px){.pill{position:absolute;right:0;top:0;max-width:46%}.name{max-width:54%}}
    @container (max-width:365px){.badge-icon{display:none}.scene{width:86px}.head{right:102px}}
    @container (max-width:280px){.head{right:14px}.scene{opacity:.18}.tile{grid-column:1/-1}}
    @media(prefers-reduced-motion:no-preference){.fabric{transform-origin:50px 31px;animation:sway 4s ease-in-out infinite alternate}@keyframes sway{to{transform:skewX(5deg)}}}
    </style>
    <div class="hdr ${night ? "night" : ""}"><div class="ground"></div>
    <svg aria-hidden="true" class="scene" viewBox="0 0 106 80"><circle cx="84" cy="17" r="14" fill="#ffbf3f" opacity="${0.3 + progress * 0.7}"/><path fill="#fff9ee" d="M12 40l39-28 39 28v40H12Z"/><path stroke="#ae6345" stroke-width="7" stroke-linejoin="round" fill="none" d="M4 44l47-33 47 33"/><path fill="#92bdd0" stroke="#a27c5b" stroke-width="3" d="M32 40h38v39H32z"/><path stroke="white" stroke-width="2" d="M51 40v38"/><rect x="29" y="36" width="44" height="6" rx="2" fill="#876d5d"/>${Array.from({ length: Math.round((x?.close || 0) / 11) }, (_, i) => `<rect x="31" y="${42 + i * 4}" width="40" height="3.7" fill="#d2b185"/>`).join("")}<path fill="#75a16e" d="M1 80q-2-17 9-13 9-21 16 13zm79 0q1-25 11-16 15-3 14 16Z"/></svg>
    <div class="head"><div class="badge-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg></div>
    <div class="titles"><div class="name" title="${esc(title)}">${esc(title)}</div><div class="sub">${esc(subtitle)}</div><div class="pill">${esc(status)}</div></div></div></div>
    <div class="body">${rows.map(([k, v]) => `<div class="tile">${esc(k)}<b>${esc(v)}</b></div>`).join("")}<footer>${esc(note)}</footer>${action}</div></ha-card>`;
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
