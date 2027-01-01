# Changelog

## 1.2.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 1.1.1 - 2027-01-01

### Fixes
- **Header icon**: the card now shows a Material Design icon, as on the other cards.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.1.0 - 2026-12-19

### Features

- Illustrated header landscape: neighbour roofs, poplars and drifting clouds; the sky follows the sun (bright, golden hour, after sunset with stars and moon); tiled roof with chimney, exterior blind box and slats, a sunbeam on the glass while the window faces the sun, lit window after sunset.
- Header animations loop seamlessly over 4 s (negative delays, periods dividing 4 s); README GIFs now cover the full loop.

## 1.0.1 - 2026-12-17

### Fixes

- Each window needs its own valid temperature or an inherited reading for closure advice. If the reading is missing, the chart remains visible and the card requests a temperature instead of suggesting a shutter position.

## 1.0.0 - 2026-12-17

### Fixes

- Replace the README header icon with the official tinted MDI badge (`mdi:white-balance-sunny`) and align all `README.md` sections with the card family.
- Add release, release-notes, branch cleanup and stale workflows (`.github/workflows/release.yml` and helpers).
- Include solar beam and shutter animations and generated GIF previews in documentation.

## 0.1.0 - 2026-12-17

### Features

- Estimate direct sun exposure and suggest a shutter position for one facade.
- Add light and dark illustrations, a visual editor and English and French translations.
