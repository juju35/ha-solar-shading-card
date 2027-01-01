# ha-solar-shading-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-solar-shading-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-solar-shading-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-solar-shading-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-solar-shading-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-solar-shading-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-solar-shading-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-solar-shading-card)](https://github.com/juju35/ha-solar-shading-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-solar-shading-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/images/icon.svg" alt="Solar Shading Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-solar-shading-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Follow the sun across multiple windows throughout the local day with an illustrated Lovelace card for Home Assistant. Model obstruction sectors and preview direct sunlight in five-minute steps. Read shutter closure recommendations and identify winter heat gains.

Start with the Sun integration and the compass bearing of a window. Add indoor temperature and a cover entity to compare the suggested closure with the actual shutter position. The card never moves the shutters.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-solar-shading-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Solar Shading](#solar-shading) | `custom:solar-shading-card` | Follow the sun across multiple windows throughout the local day. |

| Solar Shading Card | Solar Shading Card (dark) |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/card.png" alt="Solar Shading" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/card-dark.png" alt="Solar Shading, dark" width="400"> |

## Features

- **Illustrated 90 px header** showing daylight progress and the suggested shutter position for the first window.
- **Facade planner** with one orientation and obstruction profile per window, including sectors that cross north.
- **Daily exposure chart** with five-minute calculations, half-hour bars, current time and separate direct-sun intervals.
- **Heat gain guidance** below the configured indoor temperature and shading advice at or above the upper threshold.
- **Read-only cover comparison** converting the reported open position into percent closed.
- **Visual editor**, YAML configuration, light and dark themes, narrow layouts and [22 languages](#translations).

## Supported integrations

| Integration | What the cards use |
|---|---|
| [Sun](https://www.home-assistant.io/integrations/sun/) | Current azimuth and elevation, normally from `sun.sun`. |
| [Sensor](https://www.home-assistant.io/integrations/sensor/) | Room temperature in °C or °F for shading guidance. |
| [Cover](https://www.home-assistant.io/integrations/cover/) | Optional `current_position` attribute for the shutter comparison. |

## Prerequisites

Home Assistant 2024.8 or later. The Sun integration and Home Assistant home coordinates for the daily chart.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-solar-shading-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-solar-shading-card` — Type: **Dashboard**
3. Open **Solar Shading Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers `/local/community/ha-solar-shading-card/solar-shading-card.js` for you.

### Manual

1. Download `solar-shading-card.js` and the `solar-shading-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-solar-shading-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/solar-shading-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Use the visual editor for the main settings or paste a YAML example into the dashboard code editor. Replace the example entity IDs with your own.

```yaml
# Minimal
type: custom:solar-shading-card
sun: sun.sun
azimuth: 270
```

```yaml
# Full example — Windows and obstruction sectors
type: custom:solar-shading-card
threshold: 24
heat_below: 20
windows:
  - name: Living room
    azimuth: 225
    temperature: sensor.living_temperature
    cover: cover.living_room
    obstacles:
      - {from: 200, to: 240, height: 24}
  - name: Bedroom
    azimuth: 90
    temperature: sensor.bedroom_temperature
    horizon: 12
```

### Solar Shading

| Option | Default | Description |
|---|---|---|
| `title` | Localized card name | Optional heading |
| `windows` | — | List of windows with individual settings |
| `name` | — | Label for a list entry |
| `sun` | sun.sun | Solar position entity |
| `azimuth` | 180 | Outward orientation in degrees clockwise from north |
| `horizon` | 0 | Fixed obstruction angle in degrees |
| `obstacles` | — | Sectors with from, to and height angles |
| `temperature` | — | Indoor temperature sensor (°C or °F) |
| `threshold` | 24 | Room temperature for shading (°C) |
| `heat_below` | 20 | Temperature for passive heat gains (°C) |
| `cover` | — | Optional read-only cover position |
| `language` | Auto | Override the Home Assistant language. See [Translations](#translations). |
| `animations` | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |

## Screenshots

### Animations

| State | Light | Dark |
|---|---|---|
| Direct solar exposure — rotating sunbeams, pulsing halo, flowing sun arc, sunbeam on the glass, heat shimmer and drifting clouds | <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/shading.gif" alt="Solar Shading animated" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/shading-dark.gif" alt="Solar Shading animated, dark" width="400"> |

### Solar Shading

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/card.png" alt="Solar Shading" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/card-dark.png" alt="Solar Shading, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/card-narrow.png" alt="Solar Shading narrow" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-solar-shading-card/main/screenshots/card-narrow-dark.png" alt="Solar Shading narrow, dark" width="280"> |

## How it works

Use the outward normal of a vertical window (north 0°, east 90°, south 180°, west 270°). Set `horizon` to a fixed obstruction angle. The exposure index is the cosine of the incidence angle above that horizon. It ignores clouds and local shadows.

Optional indoor temperature enables advice at or above the threshold in °C. Suggested closure scales with exposure. Optional cover position is inverted to show percent closed. Read-only. No motor commands.

The first window drives the header. Each window inherits top-level defaults. Obstacles raise the horizon over an azimuth sector in degrees, including sectors crossing north. The approximate solar path uses HA coordinates and local time at five-minute intervals. Half-hour bars show peak exposure, with a marker for now. Times list all clear intervals. The illustration follows daylight progress.

At or above `threshold`, a room with current or upcoming exposure gets an overheating flag and an indicative closure. Below `heat_below`, direct sun is marked as a heating opportunity in any season. These estimates hold current room temperature constant and do not predict future temperature. No cloud model or automatic cover movement.

Each window needs its own valid temperature or an inherited reading for closure advice. If the reading is missing, the chart remains visible and the card requests a temperature instead of suggesting a shutter position.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/solar-shading-card.js (+ one translation file per language)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node --test)
npm run screenshots  # renders the cards (and GIF animations, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves, and `scripts/i18n-split.mjs` extracts the 21 non-English translation tables.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs it from. The screenshots are rendered by the **Screenshots** workflow on pull requests and committed to the pull request's branch as `juju35-screenshots[bot]`: do not edit or commit them by hand.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`, with `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-solar-shading-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `solar-shading-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. They use the full locale when translated (`sr-Latn`), otherwise its base language (`fr-FR` → `fr`, `pt-BR` → `pt`, European Portuguese), otherwise English. The following languages are supported.

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European, including `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Set `language` in YAML or the visual editor to override the dashboard language.

```yaml
type: custom:solar-shading-card
sun: sun.sun
azimuth: 270
language: fr
```

Contributions for additional languages are welcome!

## Credits

Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/).

## License

[MIT](https://github.com/juju35/ha-solar-shading-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
