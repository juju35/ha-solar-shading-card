import test from "node:test";
import assert from "node:assert/strict";
globalThis.HTMLElement = class {
  isConnected = true;
  attachShadow() {
    this.shadowRoot = { innerHTML: "" };
  }
};
const { Card } = await import("../src/cards.js");
const sensor = (state, attributes = {}) => ({ state, attributes });
const hass = {
  language: "en",
  themes: { darkMode: false },
  config: { time_zone: "UTC" },
};
test("a missing temperature suppresses advice only for the affected window", () => {
  const card = new Card();
  card.setConfig({ windows: [{ temperature: "a" }, { temperature: "b" }] });
  const states = {
    "sun.sun": sensor("above_horizon", { azimuth: 180, elevation: 30 }),
    a: sensor(27),
    b: sensor("unavailable"),
  };
  card.hass = { ...hass, states };
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /Close to 87 %/);
  assert.match(html, /Add temperature for advice/);
  assert.doesNotMatch(html, /No closure advised/);
  states.b = sensor(22);
  card.hass = { ...hass, states };
  assert.match(card.shadowRoot.innerHTML, /No closure advised/);
});
