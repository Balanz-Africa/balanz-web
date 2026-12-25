# Balanz site — design tokens

Live page: `/design-system`. Changes to colour, type, radius, spacing or components
happen there (and in `src/site.css`) first, then flow into the landing page.

Tokens live in `src/site.css` as aliases of the existing Balanz scale in
`src/index.css` (`--brand-*`, `--ink-*`, `--r-*`). Landing components use the
semantic names below, never raw hex.

## Colour

One brand hue (sky) in three steps, ink neutrals, three status colours.

| Token | Value | Job |
|---|---|---|
| `--background` | `var(--surface)` #FFFFFF | page |
| `--card` | `var(--surface)` #FFFFFF | raised panels (phone, bento tiles) |
| `--muted` | `var(--tint-2)` #F6FAFD | alternate section background |
| `--border` | #E2E8F0 (existing) | dividers, tile outlines |
| `--foreground` | `var(--ink-900)` #0F172A | headings, primary text |
| `--body` | `var(--ink-700)` #334155 | paragraphs |
| `--muted-foreground` | `var(--ink-500)` #64748B | captions, secondary text |
| `--subtle` | `var(--ink-400)` #94A3B8 | decorative only (never text) |
| `--brand` | `var(--brand-500)` #0EA5E9 | fills, accents, illustrations (never text on white) |
| `--brand-strong` | `var(--brand-700)` #0369A1 | primary button fill, links, focus ring |
| `--brand-soft` | `var(--brand-100)` #E0F2FE | tints, icon wells, grid lines |
| `--brand-glow` | `var(--brand-200)` #BAE6FD | the one radial glow |
| `--status-success` / `-bg` | #15803D / #DCFCE7 | "Successful" chips |
| `--status-pending` / `-bg` | #B45309 / #FEF3C7 | "Processing" chips, lockout |
| `--status-failed` / `-bg` | #B91C1C / #FEE2E2 | "Failed" chips, field errors |

### Contrast (WCAG, computed)

| Pair | Ratio | Use |
|---|---|---|
| foreground on background | 17.85 | headings |
| body on background | 10.35 | paragraphs |
| muted-foreground on background | 4.76 | captions |
| muted-foreground on muted | 4.53 | captions on alt sections |
| white on brand-strong | 5.93 | primary button |
| brand-strong on background | 5.93 | links |
| brand-strong on brand-soft | 5.17 | eyebrow chip |
| status-success on -bg | 4.57 | chip |
| status-pending on -bg | 4.51 | chip |
| status-failed on -bg | 5.30 | chip |
| white on brand (#0EA5E9) | 2.77 | **fails** → never put text on `--brand` |

Light mode only for now.

## Type

- One family: **Plus Jakarta Sans** (already the Balanz display font). Inter is not
  used on the site pages.
- Weights: 400 regular and 500 medium only. Titles are regular.
- Scale: display `clamp(40px, 6.2vw, 68px)` / h2 `clamp(30px, 4vw, 44px)` / h3 20 /
  lead 18 / body 16 / caption 13 / micro 12. Headings letter-spacing −0.03em,
  line-height 1.05–1.15.

## Radius

Fully rounded. `--r-pill` for buttons, chips, fields and nav; `--r-lg` (20) for small
panels; `--r-xl` (28) for bento tiles and the CTA panel. Icons use round caps/joins.

## Spacing

`--sp-1` 4 · `--sp-2` 8 · `--sp-3` 12 · `--sp-4` 16 · `--sp-5` 24 · `--sp-6` 32 ·
`--sp-7` 48 · `--sp-8` 64 · `--sp-9` 96. Sections use `--sp-9` desktop, `--sp-8`
mobile.

## Background and gradient

- Hero and CTA share one background: a faint 48px grid in `--brand-soft`, masked to
  fade at the edges, plus one radial `--brand-glow` rising from the bottom.
- No other gradients. The phone's balance card uses `--brand-strong` → `--brand`
  (two token colours, linear).

## Shadows

Only the phone mockup and the floating header carry a shadow. Nothing gains a shadow
on hover.

## Motion

| Token | Value |
|---|---|
| `--dur-fast` | 150ms |
| `--dur-base` | 240ms |
| `--dur-slow` | 700ms |
| `--ease-out` | cubic-bezier(0.22, 1, 0.36, 1) |

Named effects:
- Button arrow slides 4px right on hover, `--dur-fast` `--ease-out`.
- Text links: underline grows from left, `--dur-base`.
- Hero phone is a 3D object (`landing/Phone3D.tsx`): it drifts, turns with the scroll and
  toward the mouse, dips where pressed, and can be dragged round. It nearly holds still in use. The balance on its screen counts up once, 1.8s.
- Phone rises 24px and fades in on load, `--dur-slow`.
- Landing sections and cards rise 24px and fade in once when scrolled to, `--dur-slow`,
  staggered 80ms (framer-motion, `src/components/site/motion.ts`).
- Savings ring fills and Insights bars grow once when scrolled to, 900ms.
- FAQ chevron rotates 180° on open, `--dur-base`.
- Lockout dot pulses once every 2s on the keypad illustration.
- All of the above are disabled under `prefers-reduced-motion: reduce`.

## Components (see `/design-system`)

Buttons (primary, secondary, ghost), eyebrow chip, status chips, text field (default,
focus, error), switch, segmented tabs, icon set, alert, toast, FAQ row.

## Focus

`:focus-visible` → 2px `--brand-strong` outline, 3px offset, on every link, button,
summary and field.
