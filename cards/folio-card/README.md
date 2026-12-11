# Folio Card

A paper-style Home Assistant card with a colored tab down its right side. Pick one tab color and the card works out the lower tab color for you: a lighter tint, a deeper shade, its complement, or a neighboring hue.

| Light | Dark |
| --- | --- |
| ![Folio Card in light mode](images/folio-light.png) | ![Folio Card in dark mode](images/folio-dark.png) |

## Features

- **One color, matching pair** — the lower tab color is derived from the color you pick (`tint`, `deep`, `complement` or `analogous`), or set it yourself with `color2`.
- **Icon, name and info** — the entity's icon, its name in caps with a divider line, and an automatic info line (e.g. `Heating · 68° inside · set to 70°`).
- **Tab label** — a number, short text or a small icon in the top of the tab.
- **Follows your theme** — uses your theme's card colors in light and dark mode.
- **Fades the tab when off** — for lights, switches, fans and media players. Locks and doors don't fade, since locked and closed are their normal states.
- **Visual editor and card picker preview.**

## Installation

1. Copy [`folio-card.js`](folio-card.js) to `/config/www/folio-card.js`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/folio-card.js?v=1.0`, type **JavaScript module**.
3. Hard-refresh the browser (or reset the frontend cache in the Companion app), then add a **Folio Card** from the card picker.

## Configuration

| Option | Default | Description |
| --- | --- | --- |
| `entity` | — | The entity to show. |
| `name` | entity name | Title text. |
| `icon` | entity icon | Main icon. |
| `color` | `yellow` | A preset (below), a hex color, or an `[r, g, b]` list. |
| `shade` | `tint` | How the lower tab color is derived: `tint`, `deep`, `complement` or `analogous`. |
| `color2` | — | Set the lower tab color yourself instead of deriving it. |
| `badge` | — | Text in the top of the tab, e.g. `1`. |
| `badge_icon` | — | An icon in the top of the tab instead of text. |
| `info` | automatic | Custom info text. See placeholders below. |
| `info_lines` | `4` | Maximum info lines before trimming. |
| `uppercase` | `true` | Show the name in capitals. |
| `dim_when_off` | `true` | Fade the tab when the entity is off. |
| `icon_color` | text color | Set to `tab` to color the icon with the tab color. |
| `icon_size` / `name_size` | `30` / `15` | Sizes in px. |
| `tab_width` / `top_height` | `28` / `42` | Tab width and the height of its top section, px. |
| `tap_action` | toggle / more-info | Any standard Home Assistant action. |
| `hold_action` | more-info | Any standard Home Assistant action. |

**Colors:** `yellow`, `orange`, `brown`, `green`, `teal`, `blue`, `slate`, `purple`, `pink`, `red`, `emerald`, `apricot`, `gray`.

**Info placeholders:** `{state}`, `{raw}`, `{unit}`, `{attr:name}`, `{entity:sensor.x}`, `{last_changed}`, `{last_updated}`, `{name}`, and `\n` for a new line.

## Example

```yaml
type: custom:folio-card
entity: climate.living_room
color: orange
shade: complement
badge: 2
info: "{state} · {attr:current_temperature}°\nTarget {attr:temperature}°"
```
