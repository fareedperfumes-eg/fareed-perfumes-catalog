# RTL direction and touch-target reference

Date: 2026-12-14. Verified against the live site (GitHub Pages) after commit
`8e8de08` (back-to-store touch target) and `97e732c` (owner-area arrow).

This file exists so the direction question is settled once. It was reopened
once already, from a description rather than from the page. Check the live DOM
before changing any arrow.

## The rule

- Arabic pages are `<html lang="ar" dir="rtl">`. In RTL, **back points right
  (→)** and sits at the **right edge**; **forward / open / next points left
  (← or ‹)**.
- English mode mirrors it: back points left (←).
- The arrow glyph is placed first in the markup. In RTL the first logical
  character renders at the far right, so `&rarr; فريد للعطور` reads
  "فريد للعطور →" on screen. That is correct. **Do not flip it to ←.**

## Measured on the live pages

Back link on `p/0.html`, first character compared with the whole link
(`getBoundingClientRect`, Chrome):

| Width | Link box | Arrow box | Direction | Touch height | Horizontal overflow |
|---|---|---|---|---|---|
| 390 | 274 → 374 | 361 → 374 | RTL | 44 px | 0 |
| 1280 | 860 → 960 | 947 → 960 | RTL | 44 px | 0 |

The same 44 px height and zero horizontal overflow hold on `journal/`,
`policies/` and `story.html` at both widths. Before the fix the link was 19 px
(product), 20 px (journal, story) and 27 px (policy).

## Arrow inventory (all correct, leave alone)

| Control | Where | Glyph | Why it is right |
|---|---|---|---|
| Back to store | 103 product pages, 4 journal, 4 policy, `story.html` | → | back in RTL; at the right edge; 44 px target |
| Gallery previous | hero slider, control strip and overlay | › | back = right; overlay sits at `right:14px` |
| Gallery next | hero slider, control strip and overlay | ‹ | forward = left; overlay sits at `left:14px` |
| Card details | `التفاصيل ‹` (catalog-core.js) | ‹ | drill-in = forward = left |
| Shapes side by side | `الأشكال جنب بعض ‹` (index.html) | ‹ | forward = left |
| Order now | `اطلب الآن ←` (header cart CTA) | ← | forward = left |
| Chat send | `#bgo` | ← | send travels left in RTL |
| Scroll to bottom | `انزل لآخر الصفحة` | ↓ | vertical, direction-neutral |

Keyboard and swipe on the hero slider are already RTL-correct: ArrowLeft and a
left swipe advance, ArrowRight and a right swipe go back. There is no
`scaleX(-1)` and no directional SVG icon anywhere in the storefront.

## The one that was wrong

`calc/index.html` owner label: `افتح لوحة التحكم ›` → `افتح لوحة التحكم ‹`
(commit `97e732c`). "Open" is forward, so it must point left in RTL.

Note: that span is attached to `#hero .h11`, which does not exist in the
current calc page (the dashboard is served from the Worker in its own tab), so
the label does not render on the live page today. The glyph is fixed for the
path that would render it.

## How to re-check without guessing

1. Read the live markup: the back link must contain `&rarr;` and the page must
   be `dir="rtl"`.
2. In a browser, compare the first character's box with the link's box:
   `range.setStart(node,0); range.setEnd(node,1)` and compare
   `range.getBoundingClientRect()` with `link.getBoundingClientRect()`. The
   arrow must sit in the right half of the link.
3. Check `document.documentElement.scrollWidth - clientWidth === 0` at 390 and
   1280, and the link height at 44 px.
