# Solar Shading

Estimate direct sun exposure and suggest a shutter position for one facade. English and French UI with a visual editor.

![Example with simulated data](preview.png)

## Install

Add this repository as a custom dashboard repository in HACS, or copy
`dist/solar-shading-card.js` into `config/www/` and register `/local/solar-shading-card.js` as a JavaScript module in Dashboard resources. Reload the browser.

## Example

```yaml
type: custom:solar-shading-card
sun: sun.sun
azimuth: 270
horizon: 10
temperature: sensor.living_temperature
threshold: 24
cover: cover.living_room
```

Use the outward normal of a vertical window (north 0°, east 90°, south 180°, west 270°). Set `horizon` to a fixed obstruction angle. The exposure index is the cosine of the incidence angle above that horizon. It ignores clouds and local shadows.

Optional indoor temperature enables advice at or above the threshold in °C. Suggested closure scales with exposure. Optional cover position is inverted to show percent closed. Read-only, current conditions only. No motor commands.

Override the heading with `title`. Duplicate the card for additional targets.
All calculations run in the browser while the dashboard is open.

## Development

Use Node.js 20 or later. No dependencies. Run `npm test` and `npm run build` and commit the regenerated file in `dist/`.

## Narrow layout in dark mode

![Dark preview with simulated data](dark.png)
