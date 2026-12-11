# Glass UI

A set of eight frosted-glass Home Assistant cards: translucent panels with a thin iridescent edge, a soft rainbow glow behind each corner, and glossy orange, blue and teal pills for anything that's on.

![Glass UI cards](images/glass.png)

## Cards

| Card | What it is |
| --- | --- |
| `custom:glass-header-card` | Big clock, greeting and date, with chips for the weather, people and any other entities. |
| `custom:glass-heading-card` | A small uppercase section label. |
| `custom:glass-button-card` | A pill button (or a square one) that lights up in color when its entity is on. |
| `custom:glass-toggle-card` | A row with an icon, name, state and a teal switch. |
| `custom:glass-check-card` | A row with a check box: teal check when secure (locked, closed), orange `!` when not. |
| `custom:glass-climate-card` | A thermostat bar with the current temperature and − target + controls. |
| `custom:glass-media-card` | A media popover with title, what's playing, a close button and a blue Play/Pause/Turn on button. |
| `custom:glass-camera-card` | A camera snapshot framed in glass, refreshed every few seconds. |

All eight show a live preview in the card picker.

## Installation

1. Copy [`glass-ui.js`](glass-ui.js) to `/config/www/glass-ui.js`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/glass-ui.js?v=1.1`, type **JavaScript module**.
3. Hard-refresh the browser (or reset the frontend cache in the Companion app).

The glass effect needs something behind it to blur. A soft gradient view background works well:

```yaml
background: >-
  radial-gradient(1100px 650px at 8% -8%, #ffe6d6 0%, rgba(255,230,214,0) 60%),
  radial-gradient(900px 600px at 100% 5%, #dce8ff 0%, rgba(220,232,255,0) 60%),
  radial-gradient(1000px 700px at 55% 110%, #dbf6ec 0%, rgba(219,246,236,0) 60%),
  linear-gradient(180deg, #f4f5f8 0%, #e8ebf0 100%) fixed
```

The cards are designed for a light background.

## Options

**glass-header-card** — `weather` (weather entity), `persons` (list of person entities), `chips` (list of other entities to show as chips), `name` (name in the greeting; defaults to the first person).

**glass-heading-card** — `heading`, `icon`.

**glass-button-card**
| Option | Description |
| --- | --- |
| `entity` or `entities` | One entity, or a list toggled together. |
| `name`, `icon` | Label and icon. |
| `color` | `orange`, `blue` or `teal` — the fill when on. |
| `filled` | Always show the color fill (for action buttons). |
| `shape` | `square` for a square icon button. |
| `show_state` | Add the state after the name. |
| `tap_action` | Any standard action (defaults to toggle). |

**glass-toggle-card** — `entity`, `name`, `icon`, `show_state` (`false` hides the state line), `tap_action`.

**glass-check-card** — `entity`, `name`, `icon`, `ok_state` (the state that shows the teal check; defaults to `locked` for locks, `closed` for covers, `off` otherwise), `tap_action` (defaults to more-info).

**glass-climate-card** — `entity` (required), `name`, `icon`. Tapping −/+ adjusts the target; quick taps are combined into one change.

**glass-media-card** — `entity` (required), `name`.

**glass-camera-card** — `entity` (required), `name`, `refresh` (seconds between snapshots, default 10).

## Example

```yaml
type: custom:glass-button-card
name: All lights off
icon: mdi:lightbulb-group-off
color: orange
filled: true
tap_action:
  action: perform-action
  perform_action: light.turn_off
  target:
    entity_id: all
  confirmation:
    text: Turn off every light?
```
