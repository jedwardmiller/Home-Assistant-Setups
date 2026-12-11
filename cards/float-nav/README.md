# Float Nav

A small add-on that gives Home Assistant's **own** sidebar and dashboard top bar a floating, rounded card look, with space around them, and moves your profile picture from the bottom of the sidebar to the top bar. It's not a card: it restyles the built-in navigation.

| Desktop | Phone |
| --- | --- |
| ![Floating sidebar and top bar on desktop](images/floatnav-desktop.png) | ![Floating top bar on a phone](images/floatnav-phone.png) |

## What it does

- **Floating sidebar** — inset from the screen edges with rounded corners and a soft shadow, on every page. It keeps its normal width when expanded or collapsed, and the phone slide-out menu floats too.
- **Floating top bar on dashboards** — the same rounded look, lined up with the sidebar.
- **Profile picture in the top bar** — a round button at the right end of the dashboard top bar opens your profile. It's hidden in edit mode.
- **Styling only** — it never intercepts taps or clicks, so the menu always keeps working.

## Installation

1. Copy [`float-nav.js`](float-nav.js) to `/config/www/float-nav.js`.
2. **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/float-nav.js?v=1.3`, type **JavaScript module**.
3. Hard-refresh the browser (or reset the frontend cache in the Companion app).

Dashboard resources only load once a dashboard opens. If the app opens straight to a Settings page, the effect starts when you visit any dashboard. To load it on every page from the start instead, skip step 2 and add it to `configuration.yaml`, then restart:

```yaml
frontend:
  extra_module_url:
    - /local/float-nav.js?v=1.3
```

## Options

Set these in any theme. Each theme can have its own values.

| Theme variable | Default | Description |
| --- | --- | --- |
| `float-nav` | — | Set to `"off"` to turn the effect off for that theme. |
| `float-nav-gap` | `12px` | Space around the sidebar and top bar. |
| `float-nav-radius` | `20px` | Corner radius. |
| `float-nav-shadow` | soft shadow | The cards' box-shadow. |
| `float-nav-border` | 1px divider color | The sidebar outline. |
| `float-nav-sidebar-background` | `sidebar-background-color` | Sidebar color. |
| `float-nav-header-background` | `app-header-background-color` | Top bar color. |
| `float-nav-profile` | — | Set to `"sidebar"` to keep the profile link in the sidebar. |

The floating look stands out best when the sidebar color differs a little from the page background.

## Notes

- The floating top bar applies to dashboards only. Settings, History, Logbook and similar pages each draw their own top bar differently, so they keep the standard one.
- Works with the Soft UI nav card's `hide_ha_sidebar` option: when the Soft sidebar replaces HA's, the top bar gets a gap on both sides.
- Built against Home Assistant 2026.12's sidebar and top bar. A future frontend change could need an update.
