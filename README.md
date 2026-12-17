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

<p align="center"><img src="images/icon.svg" alt="Solar Shading Card" width="120"></p>

Follow the sun across multiple windows throughout the local day with an illustrated Lovelace card for Home Assistant. Model obstruction sectors and preview direct sunlight in five-minute steps. Read shutter closure recommendations and identify winter heat gains.

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-solar-shading-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Solar Shading](#solar-shading) | `custom:solar-shading-card` | Follow the sun across multiple windows throughout the local day. |

| Light | Dark |
|---|---|
| <img src="screenshots/card.png" alt="card light" width="400"> | <img src="screenshots/card-dark.png" alt="card dark" width="400"> |

## Features

- Follow the sun across multiple windows throughout the local day.
- Model obstruction sectors and preview direct sunlight in five-minute steps.
- Read shutter closure recommendations and identify winter heat gains.
- Illustrated header, status pill, responsive tiles, light and dark themes.
- Visual editor and YAML configuration. English and French are bundled.

## Supported integrations

- Sun
- Cover position
- Room temperature sensors

## Prerequisites

Home Assistant 2024.8 or later. The Sun integration and Home Assistant home coordinates for the daily chart.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

After the first release, add [juju35/ha-solar-shading-card](https://github.com/juju35/ha-solar-shading-card) as a custom **Dashboard** repository in the Marketplace or HACS. Install **Solar Shading Card** and reload your browser.

### Manual

1. Download `solar-shading-card.js` from the [latest release](https://github.com/juju35/ha-solar-shading-card/releases/latest) or build it locally following [Development](#development).
2. Copy the file to `/config/www/`.
3. Add `/local/solar-shading-card.js` as a JavaScript module under **Settings → Dashboards → Resources**.
4. Reload the browser and open the dashboard card picker.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Solar Shading

```yaml
type: custom:solar-shading-card
sun: sun.sun
azimuth: 270
horizon: 10
temperature: sensor.living_temperature
threshold: 24
cover: cover.living_room
```

| Option | Meaning and default |
|---|---|
| `title` | Optional heading |
| `windows` | List of windows with individual settings |
| `name` | Label for a list entry |
| `sun` | Solar position entity (sun.sun) |
| `azimuth` | Outward orientation in degrees (180) |
| `horizon` | Fixed obstruction angle in degrees (0) |
| `obstacles` | Sectors with from, to and height angles |
| `temperature` | Indoor temperature sensor (°C or °F) |
| `threshold` | Room temperature for shading (24 °C) |
| `heat_below` | Temperature for passive heat gains (20 °C) |
| `cover` | Optional read-only cover position |

## Daily facade planner

```yaml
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

The first window drives the header. Each window inherits top-level defaults. Obstacles raise the horizon over an azimuth sector in degrees, including sectors crossing north. The approximate solar path uses HA coordinates and local time at five-minute intervals. Half-hour bars show peak exposure, with a marker for now. Times list all clear intervals. The illustration follows daylight progress.

Above threshold, a room with current or upcoming exposure gets an overheating flag and an indicative closure. Below heat_below, direct sun is marked as a heating opportunity in any season. These estimates hold current room temperature constant and do not predict future temperature. No cloud model or automatic cover movement.

## Screenshots

Additional views with simulated data.

| Light | Dark |
|---|---|
| <img src="screenshots/card-narrow.png" alt="card-narrow light" width="400"> | <img src="screenshots/card-narrow-dark.png" alt="card-narrow dark" width="400"> |

## How it works

Use the outward normal of a vertical window (north 0°, east 90°, south 180°, west 270°). Set `horizon` to a fixed obstruction angle. The exposure index is the cosine of the incidence angle above that horizon. It ignores clouds and local shadows.

Optional indoor temperature enables advice at or above the threshold in °C. Suggested closure scales with exposure. Optional cover position is inverted to show percent closed. Read-only. No motor commands.

## Development

Use Node.js 22. The build reads the module order from `src/index.js` and creates `dist/solar-shading-card.js`. Generated files stay out of Git.

```sh
npm ci
npm run check
npm test
npx playwright install chromium
npm run screenshots
python3 scripts/check_screenshots.py
```

Set `CHROME_CHANNEL=chrome` to use an installed Chrome browser. The screenshots use local mock states only.

### Releasing

Keep the version in package.json, package-lock.json and CHANGELOG.md aligned. Attach the built JavaScript file to the matching GitHub release.

## Translations

| Language | Source |
|---|---|
| English | [en.js](src/i18n/en.js) |
| Français | [fr.js](src/i18n/fr.js) |

Use the same keys in each dictionary and register new languages in [strings.js](src/i18n/strings.js).

## Credits

Shared card tooling and layout conventions from [juju35’s Water Softener Card](https://github.com/juju35/ha-water-softener-card).

## License

[MIT](LICENSE)

## Support

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
