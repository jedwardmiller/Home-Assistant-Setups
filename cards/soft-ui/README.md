# Soft UI

A set of five soft, frosted blue-gray Home Assistant cards with puffy 3D shadows: a recessed panel, raised stat tiles with a dial, list rows, check chips, and a navigation card that's a fixed sidebar on desktop and a floating bottom bar on phones. They pair with the [Soft Frost theme](../../themes/), but carry their own colors and switch to dark mode on their own.

| Light | Dark | Phone |
| --- | --- | --- |
| ![Soft UI in light mode](images/soft-light.png) | ![Soft UI in dark mode](images/soft-dark.png) | ![Soft UI on a phone](images/soft-mobile.png) |

## Cards

| Card | What it is |
| --- | --- |
| `custom:soft-panel-card` | A large recessed container with a title that holds other cards. |
| `custom:soft-stat-card` | A raised tile with a dial (and needle, if you give it a range), a big value, a name and an info line. |
| `custom:soft-list-card` | Rows with an icon, name, a state or count badge, and a chevron for navigation rows. |
| `custom:soft-chip-card` | Small raised chips with check icons for switches and lights, with an on-count. |
| `custom:soft-nav-card` | A fixed sidebar on desktop and a floating bottom bar on phones, with custom buttons. |

All five show a live preview in the card picker.

## Installation

1. Copy [`soft-ui.js`](soft-ui.js) to `/config/www/soft-ui.js`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/soft-ui.js?v=1.3`, type **JavaScript module**.
3. Hard-refresh the browser (or reset the frontend cache in the Companion app).
4. Optional: install the [Soft Frost theme](../../themes/) and set it on the view.

## Options

**soft-panel-card**
| Option | Default | Description |
| --- | --- | --- |
| `title`, `icon`, `subtitle` | — | Panel heading. |
| `cards` | — | The cards inside. Any card can add `span: 2` to stretch across columns. |
| `columns` | `1` | Columns for the cards inside. |
| `gap` | `14` | Space between cards, px. |
| `padding`, `title_size` | — / `26` | Inner padding and title size. |

**soft-stat-card**
| Option | Description |
| --- | --- |
| `entity` (required) | Climate shows its current temperature, weather its temperature, anything else its state. |
| `attribute` | Show an attribute instead. |
| `min`, `max` | Adds a needle to the dial. On a thermostat a thin blue line also marks the target. |
| `name`, `icon`, `unit`, `decimals` | Display options. |
| `info` | Custom info line (defaults to heating/target, humidity, or last updated). |
| `compact` | A shorter tile. |
| `tap_action` | Defaults to more-info. |

**soft-list-card** — `rows`, each with:
`entity`, `name`, `icon`, `badge` (`state`, an entity ID for a count, or fixed text), `show_state` (`false` to hide the default state badge), `navigation_path` (adds a chevron and highlights the row when you're on that page), `match: prefix`, `highlight` (`false` to stop highlighting when on), `tap_action`.

**soft-chip-card** — `title`, `chips` (entity IDs, or objects with `entity`, `name`, `icon`, `tap_action`), `strip` (`false` to drop the background strip), `dots` (adds a drag-handle mark), `show_count` (`false` to hide the on-count).

**soft-nav-card**
| Option | Default | Description |
| --- | --- | --- |
| `brand` | home icon | The dark tile at the top: `icon` plus `navigation_path` or `tap_action`. `false` hides it. |
| `items` | — | Buttons: `icon`, `name` (hover label), `navigation_path` or `tap_action`, `match: prefix`, and `badge` (an entity ID for a count or dot, or fixed text). |
| `end_items` | — | Buttons pinned to the bottom of the sidebar, e.g. Settings. |
| `mobile_breakpoint` | `768` | Screen width (px) at or below which it becomes a bottom bar. |
| `mobile_labels` | `false` | Show labels under the bottom bar icons. |
| `gap` | `16` | Distance from the screen edges, px. |
| `hide_ha_sidebar` | `false` | Hide Home Assistant's own sidebar on desktop while this dashboard is open. It's restored on every page change, and stays visible in edit mode. Add `?soft_sidebar=show` to the URL to keep it. |

Put the nav card in each view of the dashboard. In edit mode it shows a small placeholder so you can still select it.

## Theme variables

Every color comes from a `soft-*` variable with built-in light and dark fallbacks, so a theme can restyle the whole set: `soft-panel`, `soft-panel-border`, `soft-raised`, `soft-raised-border`, `soft-float`, `soft-text`, `soft-text-2`, `soft-muted`, `soft-accent`, `soft-on-accent`, `soft-badge`, `soft-row`, `soft-line`, `soft-shadow-rgb`, `soft-highlight`, `soft-panel-radius`. The [Soft Frost theme](../../themes/) sets all of them.

## Example

```yaml
type: custom:soft-panel-card
title: Home
cards:
  - type: custom:soft-list-card
    rows:
      - entity: lock.front_door
        tap_action:
          action: more-info
      - name: Media
        icon: mdi:play-circle-outline
        navigation_path: /dashboard-home/media
  - type: custom:soft-stat-card
    entity: climate.living_room
    min: 50
    max: 90
```
