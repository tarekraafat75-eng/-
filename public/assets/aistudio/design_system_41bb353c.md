---
name: "ألعاب جوخ — Felt Games Design System"
description: "Playful, bright, geometric Arabic RTL design system with bold flat color blocks, thick 2px black outlines, chunky rounded shapes, and hard offset shadows."
---

# design.md — Felt Games (ألعاب جوخ) UI Spec

Source: LEGO brand book (used as a design reference for palette, type, and tone only).
**Do not use the LEGO logo, name, or wordmark in the UI.** Use the site's own name "ألعاب جوخ" as a text logo.

## 1. Vibe
Playful, bright, friendly, and geometric. Bold flat color blocks, thick black outlines, chunky rounded shapes, generous whitespace. Feels like building blocks: modular cards that "snap" into a grid. No gradients, no glassmorphism, no thin light-gray UI.

## 2. Colors

| Token | HEX | Use |
|---|---|---|
| `--yellow` (primary) | `#FFD400` | Hero background, primary buttons, selected filter chips, key highlights |
| `--blue` (secondary) | `#005AD2` | Secondary buttons, links, focus rings, info/success states, active nav |
| `--red` (accent) | `#BD0000` | Price badge, favorite heart (active), errors, destructive actions, small accents only |
| `--black` | `#141414` | All text, 2px borders, icons, hard shadows |
| `--white` | `#FFFFFF` | Page background, cards, modals, inputs, text on blue/red |
| `--cream` (derived) | `#FFF9E0` | Optional warm highlight |
| `--gray` (derived) | `#F3F3F3` | Section bands, skeletons, disabled fills |
| `--muted` (derived) | `#5A5A5A` | Secondary text on white or gray (never on yellow) |

Rules:
- Text on yellow: always `#141414`. Never white on yellow.
- Text on blue or red: always `#FFFFFF`.
- Text on white or gray: `#141414` (body) or `#5A5A5A` (secondary).
- Use at most one saturated color block per card. Red is an accent, never a large background.
- Success feedback uses blue with a check icon; error feedback uses red with an alert icon plus text. Never rely on color alone.
- Disabled: `#F3F3F3` fill, `#5A5A5A` text, no shadow.

```yaml
colors:
  primary: "#FFD400"
  on-primary: "#141414"
  secondary: "#005AD2"
  on-secondary: "#FFFFFF"
  accent: "#BD0000"
  on-accent: "#FFFFFF"
  surface: "#FFFFFF"
  on-surface: "#141414"
  background: "#FFFFFF"
  on-background: "#141414"
  surface-variant: "#F3F3F3"
  on-surface-variant: "#5A5A5A"
  outline: "#141414"
  yellow: "#FFD400"
  blue: "#005AD2"
  red: "#BD0000"
  black: "#141414"
  white: "#FFFFFF"
  cream: "#FFF9E0"
  gray: "#F3F3F3"
  muted: "#5A5A5A"
```

## 3. Typography

| Role | Latin | Arabic |
|---|---|---|
| Family | `"Cera Pro", "Nunito", sans-serif` | `"Cairo", sans-serif` (Google Fonts) |

Load Cairo (weights 400, 600, 700, 800) from Google Fonts. Cera Pro is a licensed font: use it only if licensed, otherwise Nunito. Apply as: `font-family: "Cairo", "Cera Pro", "Nunito", sans-serif;`

| Level | Size (mobile / desktop) | Weight | Line height |
|---|---|---|---|
| H1 (hero) | 32px / 56px | 800 | 1.2 |
| H2 (section) | 24px / 36px | 700 | 1.3 |
| H3 (card title) | 18px / 22px | 700 | 1.4 |
| Body | 16px | 400 | 1.7 |
| UI label (buttons, chips, tabs) | 14px / 16px | 600 | 1.2 |
| Caption / meta | 13px | 400 | 1.5 |

RTL:
- Set `<html lang="ar" dir="rtl">`. Use logical properties (`margin-inline-start`, `padding-inline`, `text-align: start`) instead of left/right.
- Mirror directional icons (arrows, chevrons). Do not mirror logos, check marks, or the heart.
- Prices: Arabic text with Western digits, e.g. `150 ج.م`. Wrap Latin or number runs in `<bdi>` so they do not break the line direction.
- No letter-spacing on Arabic text. Never use all-caps styling for Arabic.

```yaml
typography:
  display-lg:
    fontFamily: "Cairo"
    fontSize: 56px
    fontWeight: 800
    lineHeight: 68px
  display-lg-mobile:
    fontFamily: "Cairo"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
  headline-lg:
    fontFamily: "Cairo"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 48px
  headline-lg-mobile:
    fontFamily: "Cairo"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
  title-lg:
    fontFamily: "Cairo"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 30px
  title-lg-mobile:
    fontFamily: "Cairo"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
  body-md:
    fontFamily: "Cairo"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 28px
  label-lg:
    fontFamily: "Cairo"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 20px
  label-md:
    fontFamily: "Cairo"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
  body-sm:
    fontFamily: "Cairo"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
```

## 4. Components

Global tokens:
- Spacing scale (8px base): 4, 8, 16, 24, 32, 48, 64. Section padding: 48px mobile, 80px desktop. Page gutter: 16px mobile, 32px desktop. Max content width: 1200px.
- Radius: 16px cards and modals, 12px buttons and inputs, 999px chips and badges.
- Border: `2px solid #141414` on cards, buttons, inputs, and chips.
- Shadow: hard offset only, `0 4px 0 #141414`. No blur. On press: `translateY(2px)` and shadow `0 2px 0 #141414`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-mobile: 48px
  section-desktop: 80px
  page-gutter-mobile: 16px
  page-gutter-desktop: 32px
rounded:
  DEFAULT: 12px
  md: 12px
  lg: 16px
  full: 9999px
motion:
  press:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  card-lift:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  modal-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

Buttons (min height 48px, min width 44px touch target, padding `12px 24px`, label 16px/600):
- Primary: `#FFD400` fill, black text, black border and shadow. Used once per view for the main action (e.g. "اطلب الآن").
- Secondary: `#005AD2` fill, white text.
- Outline: white fill, black text. Used for "View details".
- Destructive: `#BD0000` fill, white text, always followed by a confirmation dialog.
- Loading: spinner replaces the icon, button disabled, label kept.

Game cards:
- White fill, 2px black border, 16px radius, hard shadow. 16px internal padding.
- Order: image (aspect 4:3, 12px radius, cream placeholder) → age/level chips → title (H3) → skill tags → 2-line summary (clamped) → footer row with price badge (red fill, white text, pill) and buttons.
- Grid: 1 column on mobile, 2 on tablet (≥640px), 3 on desktop (≥1024px), 24px gap.
- Hover (desktop): lift by `translateY(-4px)`, shadow grows to `0 8px 0 #141414`.

Filters and chips:
- Chip: pill, 2px black border, white fill. Selected: yellow fill, black text, check icon. Horizontally scrollable row on mobile.
- Show a visible "مسح الفلاتر" text button whenever any filter is active.

Modal / drawer (game details):
- Bottom sheet on mobile (max height 90vh, scrollable body, sticky order button), centered modal on desktop (max width 720px).
- White fill, 2px black border, dim backdrop `rgba(20,20,20,0.6)`.

Forms:
- Inputs: white fill, 2px black border, 12px radius, 48px height, 16px text (prevents mobile zoom). Label above the field, always visible.
- Focus: 3px `#005AD2` outline with 2px offset. Error: red border plus inline red message under the field with an alert icon.

Feedback and states:
- Toast: white card, 2px black border, left (start) accent bar in blue (success) or red (error), auto-dismiss after 4s.
- Empty state: centered icon, one sentence, one primary button.
- Loading: gray `#F3F3F3` skeleton blocks with the same radius as the real component.

Readability:
- Minimum contrast 4.5:1 for body text, 3:1 for large text and UI borders.
- Minimum body text 16px; no text under 13px.
- Visible focus state on every interactive element; support keyboard navigation and `Esc` to close modals.
- Respect `prefers-reduced-motion`: disable lift and press animations.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
