# Capsule Card

A Home Assistant dashboard card with a raised, rounded capsule sitting on top of a colored side tab, plus a thin accent line in the tab's color above it. The tab can sit on the left or right and can hold an icon, the entity's live value, its picture, or your own short text.

| Light | Dark |
| --- | --- |
| ![Capsule Card in light mode](images/capsule-light.png) | ![Capsule Card in dark mode](images/capsule-dark.png) |

## Features

- **Left or right tab** — alternate sides down a column for a stepped look.
- **One color in, a full gradient out** — pick a preset or any hex color; the light-to-dark tab shading is derived from it.
- **Four things the tab can show** — the entity's icon, its live value (`68°`, `85%`, `Locked`), its picture (a person's photo, album art), or your own text.
- **Automatic info line** — e.g. `Heating · 68° inside · set to 70°`, or write your own with placeholders.
- **Light and dark mode** — follows Home Assistant's dark mode automatically.
- **Visual editor and card picker preview** — no YAML needed.
- **Tap and hold actions** — tap toggles lights, switches, locks and covers (more-info for everything else); hold opens more-info. Both can be changed.
- **Fades the tab when off** — for lights, switches, fans, media players and similar.

## Installation

1. Download [`capsule-card.js`](capsule-card.js) and copy it to your Home Assistant config folder at `/config/www/capsule-card.js`.
2. In Home Assistant go to **Settings → Dashboards → ⋮ → Resources → Add resource**:
   - URL: `/local/capsule-card.js?v=1.4`
   - Resource type: **JavaScript module**
3. Hard-refresh your browser (or **Settings → Companion app → Reset frontend cache** in the app).
4. Edit a dashboard, **Add card**, and search for **Capsule Card**.

> When you update the file later, bump the `?v=` number on the resource URL so browsers and the app load the new version instead of a cached copy.

## Configuration

| Option | Default | Description |
| --- | --- | --- |
| `entity` | — | The entity to show. |
| `name` | entity name | Text in the capsule's title line. |
| `icon` | entity icon | Icon used when `tab: icon`. |
| `side` | `right` | Which side the colored tab sits on: `left` or `right`. |
| `color` | `blue` | A preset name (below) or any hex color like `#2bb3c8`. |
| `tab` | `icon` | What the colored tab shows: `icon`, `state`, `picture` or `text`. |
| `tab_text` | — | The text shown when `tab: text` (keep it short, e.g. `1`). |
| `image` | entity picture | Image URL used when `tab: picture`. |
| `info` | automatic | Custom info line. See placeholders below. |
| `info_lines` | `2` | Maximum number of info lines before trimming. |
| `dim_when_off` | `true` | Fade the tab when the entity is off. |
| `radius` | `44` | Corner rounding in px. Lower is squarer. |
| `tab_width` | `92` | Width of the visible colored tab in px. |
| `tab_icon_size` | `34` | Icon size in the tab, px. |
| `tab_text_size` | `32` | Text size in the tab, px. |
| `name_size` | `17` | Title text size, px. |
| `compact` | `false` | A slightly shorter card. |
| `tap_action` | toggle / more-info | Any standard Home Assistant action. |
| `hold_action` | more-info | Any standard Home Assistant action. |

### Colors

`sky`, `blue`, `teal`, `petrol`, `sage`, `navy`, `green`, `yellow`, `orange`, `red`, `pink`, `purple`, `emerald`, `apricot`, `slate`, `gray` — or any hex color.

### What the tab can show

| `tab:` | Shows | Good for |
| --- | --- | --- |
| `icon` | The entity's icon (or `icon:`) | Switches, locks, doors |
| `state` | The live value: temperature for climate and weather, brightness % for lights, numbers with `%` or `°`, otherwise the state (`Locked`, `Open`) | Sensors, thermostats, batteries |
| `picture` | The entity's picture (or `image:`) | People, media players |
| `text` | Your `tab_text` | Numbered steps, labels |

### Info placeholders

Leave `info` empty for the automatic line, or build your own:

| Placeholder | Becomes |
| --- | --- |
| `{state}` | The state, capitalized (`Heat`, `On`) |
| `{raw}` | The raw state value |
| `{unit}` | The unit of measurement |
| `{attr:name}` | Any attribute, e.g. `{attr:current_temperature}`. `{attr:brightness}` is shown as a percentage. |
| `{entity:sensor.x}` | Another entity's state with its unit |
| `{last_changed}` / `{last_updated}` | Relative time, e.g. `45m ago` |
| `{name}` | The entity's friendly name |
| `\n` | A line break |

## Examples

Thermostat with its temperature in the tab:

```yaml
type: custom:capsule-card
entity: climate.living_room
side: right
color: sky
tab: state
```

Lock with the icon on the left:

```yaml
type: custom:capsule-card
entity: lock.front_door
side: left
color: blue
```

Person with their photo:

```yaml
type: custom:capsule-card
entity: person.alex
side: right
color: teal
tab: picture
info: "{state} · since {last_changed}"
```

Numbered step with custom text:

```yaml
type: custom:capsule-card
entity: sensor.phone_battery
side: right
color: sage
tab: text
tab_text: "5"
name: Phone Battery
```

## Styling with CSS variables

These can be set in a theme or with card-mod to fine-tune the capsule's look:

| Variable | Light default | What it does |
| --- | --- | --- |
| `--capsule-inset` | `4px` | Width of the outer rim around the raised center |
| `--capsule-rim-top` / `--capsule-rim-bottom` | `#fafbfc` / `#f0f2f5` | Outer rim gradient |
| `--capsule-rim-border` | `rgba(255,255,255,.95)` | Thin outline around the capsule |
| `--capsule-inner-top` / `--capsule-inner-bottom` | `#ffffff` / `#f9fafb` | Raised center gradient |
| `--capsule-shade` | `.07` | Strength of the soft diagonal shadow |

Dark mode uses its own charcoal values for the same variables.

## Changelog

- **1.4** — The capsule is rounded on all corners and sits on top of the tab; the tab is rounded only on its outer end, so its color fills the capsule's corner cleanly.
- **1.3** — Subtler raised center panel.
- **1.2** — Rounder corners and a raised inner panel.
- **1.1** — Rounded-rectangle corners instead of full pill ends.
- **1.0** — First release.
