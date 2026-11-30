# Curiosity Harness v3 · Marginalia, daylight edition

**Idea:** A serious reader's book, annotated in bright ink. The app is the page; Quill lives in the margins and marks your work.
**Signature:** The red-pencil circle drawn on a flagged Audit line, with a proofreader's mark per flaw type.
**Motion verb:** Pencil. Things are drawn on, not faded in. Views turn like pages.

## Palette (colour as tools, flat, no gradients)
| Role | Light | Dark |
|---|---|---|
| Desk (ground) | #EEF2FF periwinkle white | #0B1020 |
| Page | #FFFFFF | #141B34 |
| Print (ink) | #121A3A blue-black | #EEF1FF |
| Your ink (`--forest`) | #2447F5 ultramarine | #9DB0FF |
| Red pencil (`--wine`) | #C8153A, corrections only | #FF8396 |
| Highlighter | #FFD23F | same, at 30% |
| Sticky note | #FFF1A8 | #3B3817 |
| Quill | mint #7FE3CC body, pink #FF9DB0 wings | muted equivalents |

## Light / dark
Visible switch in the top bar (sun, moon, sliding knob; role=switch). Choice stored in `ch3-prefs`; first visit follows the device. All colour runs through CSS variables with `light-dark()`, including Quill and the book art.

## Type
Alegreya (display, reading), Alegreya Sans (interface), Kalam (Quill's handwriting only), Atkinson Hyperlegible (easy-read option).
