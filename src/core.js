export const VERSION = "__VERSION__";
export const tag = "solar-shading-card";
export const fields = [
  ["language", "language", "language"],
  ["animations", "animations", "boolean"],
  ["windows", "windows_list", "object"],
  ["obstacles", "obstructions_list", "object"],
  ["heat_below", "heat_gains_below_c", "number", -50],

  ["sun", "sun", "sun"],
  [
    "azimuth",
    "facing_from_north",
    "number",
    0,
  ],
  ["horizon", "obstacle_elevation", "number", 0],
  [
    "temperature",
    "indoor_temperature",
    "sensor",
    "temperature",
  ],
  ["threshold", "indoor_threshold_c", "number", -50],
  ["cover", "optional_shutter", "cover"],
];
export const defaults = {
  heat_below: 20,
  sun: "sun.sun",
  azimuth: 180,
  horizon: 0,
  threshold: 24,
};
