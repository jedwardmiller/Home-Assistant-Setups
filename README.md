# Home-Assistant-Setups
Repo for all my HA Ideas and Setups

## Cards

| Card | Description |
| --- | --- |
| [Capsule Card](cards/capsule-card/) | A raised, rounded capsule on a colored side tab (left or right) that can show an icon, live value, picture or text. |
| [Folio Card](cards/folio-card/) | A paper-style card with a colored side tab; pick one color and the matching lower tab color is worked out for you. |
| [Soft UI](cards/soft-ui/) | Five soft, frosted cards: panel, stat tile with dial, list rows, check chips, and a sidebar / bottom-bar navigation card. |
| [Glass UI](cards/glass-ui/) | Eight frosted-glass cards with iridescent edges: header, buttons, toggles, check rows, thermostat, media and camera. |
| [Float Nav](cards/float-nav/) | Gives Home Assistant's own sidebar and dashboard top bar a floating, rounded look, and moves the profile picture to the top bar. |

## Themes

| Theme | Description |
| --- | --- |
| [Soft Frost](themes/) | Frosted blue-gray with navy accents, light and dark. Pairs with Soft UI. |
| [Vision Warm](themes/) | Warm, soft-lit visionOS-style theme with emerald and apricot, light and dark. |

## Installing a card

Each card is a single JavaScript file. Copy it to `/config/www/`, then add it under **Settings → Dashboards → ⋮ → Resources** as a **JavaScript module** with the URL `/local/<file>.js`. Each card's page has the details.

## License

[MIT](LICENSE)
