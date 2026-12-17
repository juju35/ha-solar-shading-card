# Changelog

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
