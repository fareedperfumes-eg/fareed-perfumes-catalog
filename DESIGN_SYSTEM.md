# DESIGN SYSTEM — Fareed Perfumes (documents what the storefront actually uses)

Last updated: 2026-12-02 (v12.5)

## Color tokens (CSS custom properties on :root)

| Token | Value | Used for |
| --- | --- | --- |
| --g | #8f6b1c | dark gold - text on light backgrounds (AA contrast) |
| --g2 | #d4af37 | bright gold - accents, borders, text on dark backgrounds |
| --gl | #b8922a | mid gold - selected chips/badges |
| --bk | #1b1710 | near-black - buttons, footer, dark surfaces |
| --bg | #FAF8F5 | page background (light theme) |
| --c | #fff | card background (light theme) |
| --tx | #2a2519 | body text (light theme) |
| --mu | #6f6757 | muted text (light theme) |
| --ln | #ece5d6 | borders (light theme) |
| --sh | 0 4px 18px rgba(60,45,10,.08) | card shadow |

Dark theme (html[data-theme="dark"]): --bg #0f0c07, --c #191409, --tx #f3ead2, --mu #b9b19a, --ln #3a2f18, deeper shadow. Dark is the default.

Contrast rules (WCAG 2.2 AA): bright gold --g2 only on dark backgrounds; on light backgrounds gold text uses --g (4.6:1). Body text --tx/--mu pass AA in both themes.

## Typography

- Arabic body: Tajawal (Google Fonts). Brand marks: Georgia serif letter-spaced caps.
- Scale: h2 section titles 19px bold, card names 18px bold, body 13-15px, muted helpers 12-12.5px.
- Direction: RTL Arabic default, LTR English toggle; every icon/control keeps the same home in both.

## Components

- Sticky nav #nv: dark glass bar (blur, rgba(18,15,9,.86)), brand right, 5 links, compact round-icon control group (search, cart+count, theme, language, burger).
- Hero #hero2: full-bleed dark rotator, gold overlay, logo, tagline, two CTAs.
- Cards .card: image with gender chip + "جديد" badge (latest 8) + favorite heart, name, inspired-by, family+personality line, notes chips, price-from, size/bottle pickers, add-to-cart and order-now.
- Sheets: bottom sheets for product detail #md, cart/checkout #ck, FAQ #fq. Esc closes any open sheet, the drawer or the assistant.
- Assistant #bot: Fareed AI chat, quick chips, answers from real catalog data only.
- Focus: gold outline (2px var(--g2)) on all interactive elements via :focus-visible.
- Motion: reveals and parallax respect prefers-reduced-motion.

## Rules

- Black + gold always; no new hues beyond the tokens above.
- Simplicity first: one obvious path to order; the bottle-shape choice lives in the cart.
- Buttons gradient: linear-gradient(180deg,#a67f27,#8a6a1c), white bold text (5.0:1).
