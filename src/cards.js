import { artwork, backdrop, skyPhase } from "./artwork.js";
import { tag, fields, defaults } from "./core.js";
import { esc, numeric, languageFor } from "./helpers.js";
import { STRINGS } from "./i18n/strings.js";
import { rcMorph } from "./in-place-redraw.js";
import { calculate, obstruction, localDay, schedule } from "./solar-math.js";
import { styles } from "./styles.js";
export class Card extends HTMLElement {
  static getConfigElement() {
    return document.createElement(`${tag}-editor`);
  }
  static getStubConfig(hass) {
    const c = { ...defaults };
    for (const [key, , domain, device] of fields)
      if (["temperature", "humidity", "weather"].includes(key) && !c[key]) {
        const e = Object.values(hass.states).find(
          (x) =>
            x.entity_id.startsWith(`${domain}.`) &&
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
      c = { ...this.c, ...this.c.windows?.[0] },
      lang = languageFor(c,h),
      t = (key) => STRINGS[lang][key] ?? STRINGS.en[key];
    const state = (k) => h.states[c[k]],
      read = (k) => numeric(state(k)?.state);
    const fmt = (n) =>
      new Intl.NumberFormat(lang, {
        maximumFractionDigits: 1,
      }).format(n);
    let title = c.title || t("solar_shading"),
      headline = t("data_unavailable"),
      note = t("check_configured_entities"),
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
      obstruction(c, numeric(sun?.azimuth)),
      temp,
      numeric(c.threshold),
    );
    if (x) {
      progress = x.exposure;
      headline = progress
        ? t("sun_facing")
        : t("shaded");
      note = !progress
        ? t("no_direct_sun_expected_now")
        : !Number.isFinite(temp)
          ? t("add_temperature_for_advice")
          : x.close
            ? t("suggested_closure") +
              " · " +
              x.close +
              " %"
            : t("let_daylight_in");
      rows = [
        [
          t("azimuth_elevation"),
          `${fmt(sun.azimuth)}° / ${fmt(sun.elevation)}°`,
        ],
        [
          t("geometric_exposure"),
          `${Math.round(progress * 100)} %`,
        ],
      ];
      if (Number.isFinite(temp))
        rows.push([t("indoor"), `${fmt(temp)} °C`]);
      const pos = numeric(state("cover")?.attributes.current_position);
      if (Number.isFinite(pos))
        rows.push([
          t("current_closure"),
          `${100 - pos} %`,
        ]);
    }

    const { latitude, longitude, time_zone: zone } = h.config,
      now = Date.now();
    const clock = new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const cache = [latitude, longitude, zone, Math.floor(now / 300000)].join(
      "/",
    );
    if (this.cache !== cache) {
      this.cache = cache;
      this.samples = localDay(now, zone, latitude, longitude);
    }
    const samples = this.samples;
    const daylight = samples.filter((p) => p.el > 0);
    const fraction = daylight.length
      ? Math.min(
          1,
          Math.max(0, (now - daylight[0].time) / (daylight.length * 300000)),
        )
      : 0.5;
    const sunX = 5 + 96 * fraction,
      sunY = 48 - 152 * fraction * (1 - fraction);
    const windows =
      Array.isArray(c.windows) && c.windows.length ? c.windows : [{}];
    action = windows
      .map((w) => {
        const config = { ...defaults, ...this.c, ...w };
        const sensor = h.states[config.temperature],
          reading = numeric(sensor?.state);
        const roomTemp =
          sensor?.attributes.unit_of_measurement === "°F"
            ? ((reading - 32) * 5) / 9
            : reading;
        const live = calculate(
          numeric(sun?.azimuth),
          numeric(sun?.elevation),
          numeric(config.azimuth),
          obstruction(config, numeric(sun?.azimuth)),
          roomTemp,
          numeric(config.threshold),
        );
        const { ranges, bars } = schedule(samples, config, roomTemp);
        const next = ranges.find((r) => r.end > now);
        const cold = roomTemp < numeric(config.heat_below);
        const risk =
          !live || !Number.isFinite(roomTemp)
            ? t("unknown_risk")
            : roomTemp >= numeric(config.threshold) && (live.exposure || next)
              ? t("overheating_possible")
              : next && cold
                ? t("heat_gain")
                : t("low_risk");
        const actual = numeric(
          h.states[config.cover]?.attributes.current_position,
        );
        const recommendation = !live
          ? t("data_unavailable")
          : !Number.isFinite(roomTemp)
          ? t("add_temperature_for_advice")
          : live.close
          ? `${t("close_to") + live.close} %`
          : next?.close
            ? `${t("peak_closure") + next.close} %`
            : next && cold
              ? t("open_for_warmth")
              : t("no_closure_advised");
        return `<section class="panel"><div class="line"><b>${esc(config.name || config.temperature || `${fmt(config.azimuth)}°`)}</b><span>${risk}</span></div>
 <div class="minor">${Number.isFinite(roomTemp) ? `${fmt(roomTemp)} °C · ` : ""}${recommendation}${Number.isFinite(actual) ? `${t("current") + fmt(100 - actual)} %` : ""}</div>
 ${bars.length ? `<div class="strip">${bars.map((v, i) => `<i title="${clock.format(samples[i * 6].time)} · ${Math.round(v * 100)} %" style="height:${Math.max(6, v * 100)}%;opacity:${!v ? 0.18 : 1};${now >= samples[i * 6].time && now < samples[i * 6].time + 1800000 ? "background:var(--primary-text-color,#333);opacity:1" : ""}"></i>`).join("")}</div><div class="line minor"><span>00:00</span><span>${clock.format(samples[Math.floor(samples.length / 2)].time)}</span><span>24:00</span></div>` : t("missing_coordinates")}
 ${ranges.map((r) => `<div class="line"><b>${clock.format(r.start)} – ${clock.format(r.end)}</b><span>${cold ? t("solar_gain") : `${t("peak") + Math.round(100 * r.peak)} %`}</span></div>`).join("") || (!bars.length ? "" : t("no_direct_exposure"))}
 </section>`;
      })
      .join("");

    const night =
      h.themes?.darkMode ?? matchMedia("(prefers-color-scheme: dark)").matches;
    const status = x ? headline : t("unavailable");
    const subtitle = x
      ? `${fmt(sun.azimuth)}° · ${fmt(sun.elevation)}°`
      : headline;
    const html = `<ha-card style="--c:${x ? color : "var(--secondary-text-color,#808890)"}"><style>${styles()}</style>
    <div class="hdr sky-${skyPhase(sun)} ${night ? "night" : ""}">${backdrop(sun)}<div class="ground"></div>
    ${artwork(progress,sunX,sunY,sun,x)}
    <div class="head"><div class="badge-icon"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.8 5.2C13 5 12.2 5 11.4 5L14.6 2.3L16 6.3C15.3 5.8 14.6 5.5 13.8 5.2M7 7.1C7.6 6.5 8.3 6 9 5.7L4.9 4.9L5.6 9C6 8.3 6.4 7.6 7 7.1M5.2 13.8C5 13 5 12.2 5 11.4L2.3 14.6L6.3 16C5.8 15.4 5.4 14.6 5.2 13.8M22 19V21H3L8.4 15.5C6.5 13.5 6.5 10.4 8.4 8.4C10.3 6.5 13.5 6.5 15.4 8.4L18.4 5.4L19.8 6.8L7.7 19H22M9.8 14.1L14 9.8C12.8 8.7 11 8.7 9.8 9.8C8.7 11 8.7 12.9 9.8 14.1Z"/></svg></div>
    <div class="titles"><div class="name" title="${esc(title)}">${esc(title)}</div><div class="sub">${esc(subtitle)}</div><div class="pill">${esc(status)}</div></div></div></div>
    <div class="body">${rows.map(([k, v]) => `<div class="tile">${esc(k)}<b>${esc(v)}</b></div>`).join("")}<footer>${esc(note)}</footer>${action}</div></ha-card>`;
    if (this.previous !== html) {
      rcMorph(this.shadowRoot, html);
      this.previous = html;
    }
  }
}
