---
name: afterward-design
description: Improve the look of Afterward pages so they are cohesive, professional and responsive. Use when asked to polish, restyle or add motion to any page, including the home page parallax.
---

# Afterward design

Read `design.md` first. Tokens live in `frontend/src/index.css`.

## Brand

- Colors: forest `#1f4034`, paper `#f2ece3`, surface `#fffdfa`, ink `#1b241f`.
  Add one sage accent for highlights. No other colors.
- Type: Fraunces for headings, Inter for text. Headings light and large.
- Small uppercase labels with wide letter spacing above section titles.
- Flat rectangular buttons with a small square glyph. No heavy shadows.
- Grainy dark green for public pages, grainy paper for signed-in pages.

## Layout

- Mobile first. Breakpoints: 375, 768, 1024, 1440. One column on mobile.
- Content max width 6xl. Section padding at least `py-16` on desktop.
- Tap targets at least 44 px. Visible focus rings.
- Header collapses to a menu button on small screens.

## Home page motion

- Hero background layers move slower than the text on scroll (parallax).
- One statement paragraph fills in from muted to full ink as it scrolls into view.
- Respect `prefers-reduced-motion`: no movement, content simply appears.
- Disable parallax below 768 px. It is the first thing that stutters on phones.
- Keep it under about 30 lines of CSS and JS. No animation library.

## Wording

Never claim a food causes a symptom. Never call a food safe. The app should encourage self-awareness first.

## Process

Screenshot the page at each width, list what to change, change one section at
a time, screenshot again. Show each edit for review. Don't make any edits unless approved first.
