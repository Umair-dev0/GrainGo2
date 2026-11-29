---
name: "GrainGo — Neighbourhood Chakki & Grain Ledger"
description: "A tactile, paper-and-ink utility design system for hyperlocal Indian flour mills (chakkis), pairing warm unbleached wheat paper surfaces with roasted terracotta ink, neem-green live status indicators, and crisp ledger typography."
---

## Overview

GrainGo is a neighbourhood chakki (stone flour mill) and grain-grinding reservation platform. Its design language draws from physical Indian kirana ledgers, hand-stamped flour sacks, and sunlit neighbourhood storefronts: warm, trustworthy, legible at a glance, and completely free of generic SaaS polish.

- **Audience:** Household shoppers booking weekly wheat/millet grinding or ordering fresh readymade atta, alongside local chakki operators managing live token queues.
- **Personality:** Grounded, transparent, neighbourhood-first, and utilitarian.
- **Style:** Tactile ledger utility — crisp 1px structural borders, flat tonal surface steps, generous whitespace, and tabular monospace figures for token numbers, kg weights, and ₹/kg rates.

**Do's and Don'ts:**
- **Do** use crisp 1px borders (`outline-variant`) and tonal surface shifts (`surface` -> `surface-container-low` -> `surface-container-lowest`) to separate cards and panels.
- **Do** set all token numbers, ₹/kg rates, weights, and time-slot counts in `tabular-nums` using the `mono` or `body` roles.
- **Do** use standalone full-page views for booking, shop tabs, and tracking.
- **Don't** use SaaS gradients, neon glows, `backdrop-blur` glassmorphism, heavy multi-layered drop shadows, floating blobs, or fake 3D illustrations.
- **Don't** use overlapping modal popups for booking or data-entry flows.

## Colors

The palette pairs crisp limestone-chalk paper (`#F9FAF0`) and pure white card stock (`#FFFFFF`) with deep paddy-leaf green (`#023616`) for primary actions, warm turmeric ochre (`#8A5100`) for active milling highlights, and ironstone slate (`#282F34`) for millstone details.

```yaml
colors:
  light:
    primary: "#023616"
    on-primary: "#FFFFFF"
    primary-container: "#1E4D2B"
    on-primary-container: "#8BBD92"
    secondary: "#8A5100"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDAD55"
    on-secondary-container: "#714200"
    tertiary: "#282F34"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#3E454B"
    on-tertiary-container: "#ABB2B9"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9FAF0"
    on-background: "#191D16"
    surface: "#F9FAF0"
    surface-dim: "#D9DBD1"
    surface-bright: "#F9FAF0"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F5EA"
    surface-container: "#EDEFE4"
    surface-container-high: "#E7E9DF"
    surface-container-highest: "#E1E3D9"
    on-surface: "#191D16"
    surface-variant: "#DDE5DA"
    on-surface-variant: "#414941"
    outline: "#717970"
    outline-variant: "#C1C9BE"
    inverse-surface: "#2E312B"
    inverse-on-surface: "#F0F2E7"
    inverse-primary: "#A0D3A6"
  dark:
    primary: "#A0D3A6"
    on-primary: "#053919"
    primary-container: "#1E4D2B"
    on-primary-container: "#8BBD92"
    secondary: "#FFB86E"
    on-secondary: "#492900"
    secondary-container: "#9B5C01"
    on-secondary-container: "#FFE8D5"
    tertiary: "#C0C7CF"
    on-tertiary: "#2A3137"
    tertiary-container: "#3E454B"
    on-tertiary-container: "#ABB2B9"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11140E"
    on-background: "#E1E3D9"
    surface: "#11140E"
    surface-dim: "#11140E"
    surface-bright: "#373A33"
    surface-container-lowest: "#0C0F09"
    surface-container-low: "#191D16"
    surface-container: "#1D211A"
    surface-container-high: "#282B24"
    surface-container-highest: "#33362F"
    on-surface: "#E1E3D9"
    surface-variant: "#414941"
    on-surface-variant: "#C1C9BE"
    outline: "#8B9389"
    outline-variant: "#414941"
    inverse-surface: "#E1E3D9"
    inverse-on-surface: "#2E312B"
    inverse-primary: "#396844"
```

## Typography

An industrial-utility pairing: **Archivo** brings sturdy, signboard-grade clarity to mill names and page titles; **Recursive** keeps form labels, grain options, and descriptions warm and legible; **Source Code Pro** anchors token numbers (`#04`, `#09`), per-kg grinding rates (`₹8/kg`), weights (`10 kg`), and queue times in strict tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Archivo"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Archivo"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Archivo"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Archivo"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Archivo"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Recursive"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Recursive"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Recursive"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Recursive"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Recursive"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Recursive"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Recursive"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Recursive"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "Source Code Pro"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a centered 12-column fixed-max-width container (`max-w-[1200px]`) with generous `24px` page margins and `24px` column gutters, collapsing cleanly to single-column stacks on smaller viewports. All spacing follows a strict `4px` / `8px` base rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is flat and structural — no drop shadows, no blur, and no glowing layers. Cards use a **Ledger-Ticket** structure: crisp `1px` `outline` (`#717970`) outer borders, a tinted `surface-container-low` (`#F3F5EA`) header band, and hairline `outline-variant` (`#C1C9BE`) cell dividers. Interactive focus states use solid border darkening and subtle surface-tint shifts.

## Shapes

Corners are crisp and receipt-like: `4px` (`DEFAULT` and `sm`) for cards, panels, buttons, and inputs, `2px` (`xs`) for rate/texture tags, and `9999px` (`full`) reserved strictly for filter pills and live status badges.

```yaml
rounded:
  xs: 2px
  sm: 4px
  DEFAULT: 4px
  md: 6px
  lg: 8px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate, tactile, and purposeful — like a weighing scale settling or a token board flipping. Never use `transition-all` on elements with explicit geometry; animate only `transform`, `opacity`, `color`, `background-color`, and `border-color`. Always respect `@media (prefers-reduced-motion: reduce)`.

- **Interactive controls & pills (`state-change`, 100ms ease-out):** Buttons, filter pills, and checkboxes respond within 100ms on hover, focus, and active press.
- **Marketplace cards (`card-hover`, 180ms cubic-bezier(0.2, 0, 0, 1)):** Hovering a Chakki card shifts its border to `primary` and applies a subtle `-translate-y-0.5` lift without drop shadows.
- **Tab panels & queue updates (`surface-enter`, 220ms cubic-bezier(0.2, 0, 0, 1)):** Switching between *Apna Anaaj Piswayein* and *Buy Readymade Atta* fades and settles the active panel smoothly.
- **Progress bars (`progress-fill`, 300ms ease-out):** Token queue progress bars and capacity meters animate width/scale smoothly on load or state update.
- **Restraint:** No decorative infinite loops, no floating blobs, and no pulsing dots on static badges.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  card-hover:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  progress-fill:
    duration: 300ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tone of voice:** Warm, neighbourly, and plain-spoken. Uses familiar Indian household grain terminology naturally (`Gehun`, `Jowar`, `Bajra`, `Makka`, `Baarik`, `Mota`, `Safai`, `Token #`) without over-explaining.
- **Capitalisation:** Sentence case for section headings and helper copy; Title Case for mill names, grain types, and primary action buttons.
- **Button labels:** Concrete verb-object phrases (`Book Grinding Slot`, `Confirm Reservation`, `Start Grinding`, `Mark Ready`).
- **Numbers & units:** Always show rates as `₹X/kg`, weights as `X kg`, and token numbers with a `#` prefix (`Token #04`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
