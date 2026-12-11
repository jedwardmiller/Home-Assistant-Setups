# Themes

Two Home Assistant themes, each with matching light and dark modes.

## Installation

1. Copy the theme file to `/config/themes/`. This needs the usual line in `configuration.yaml`:
   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```
2. Reload themes: **Tools → YAML → Themes**.
3. Pick the theme in your profile, or set `theme:` on a dashboard view.

## Soft Frost — [`soft_frost.yaml`](soft_frost.yaml)

A frosted blue-gray theme with deep navy accents and soft, puffy shadows; dark mode is deep slate. It also defines all the `soft-*` variables used by the [Soft UI cards](../cards/soft-ui/), so the cards and the rest of Home Assistant match. See the Soft UI screenshots for how it looks.

## Vision Warm — [`vision_warm.yaml`](vision_warm.yaml)

A warm, soft-lit theme inspired by visionOS-style layouts: warm off-white surfaces with a peach glow, large floating card shadows, an emerald green main color and apricot accents. Dark mode is warm charcoal. It also defines gradient colors for custom cards: `vision-orange`, `vision-amber`, `vision-green`, `vision-green-glow`, `vision-cream`, `vision-surface` and `vision-shadow`.

| Light | Dark |
| --- | --- |
| ![Vision Warm light](vision-warm-light.png) | ![Vision Warm dark](vision-warm-dark.png) |

The orange and green gradient tiles in the preview use those extra colors; a theme on its own gives every regular card the same style.
