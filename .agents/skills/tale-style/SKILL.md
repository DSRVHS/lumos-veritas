---
name: tale-style
description: Required project skill for every Lumos Veritas magical newspaper illustration, page layout, and related UI generation.
---

# Tale Style — production skill

Use this skill before every Lumos Veritas magical-edition illustration or newspaper-page generation. Apply the visual system consistently across the cover, complete newspaper page, and related UI.

## Reviewed reference set

On 2026-12-07, visually reviewed the 42 JPGs the user supplied from the 14 unique Pinterest pins. Several pins contained multiple examples or close variants. The reviewed set includes wizard-newspaper spreads, illustrated broadsheets, medieval manuscripts, alchemical field guides, architectural maps, illuminated initials, and gothic type specimens.

## Tale Style visual system

- Palette: warm ivory and ochre paper; charcoal and umber print; deep pine and blue-green; antique gold; sparing oxblood, cobalt, and plum accents.
- Paper and print: visible grain, worn edges, double rules, fine cross-hatched engravings, pen stipple, and restrained hand-tinting. Use aged paper without making small text muddy.
- Page design: packed broadsheet hierarchy with a strong masthead, oversized lead headline, one large engraved illustration, narrow newspaper columns, brief news boxes, sidebars, tiny classifieds, section markers, captions, and a compact footer. Vary column widths and headline scale. Use the full sheet and keep marginal details purposeful.
- Manuscript ornament: illuminated initials, small gilded stars, floral vines, curling borders, medallions, and occasional bestiary or astronomy motifs. Keep ornaments around content and in margins so Russian text remains clear.
- Diagrams and illustrations: original city and sky maps, route marks, botanical plates, potion apparatus, architectural line drawings, and tiny annotated vignettes. Combine medieval manuscript color with old newspaper engraving and playful illustrated-broadsheet annotations.
- Typography: expressive Cyrillic blackletter for the main brand and headline; high-contrast Cormorant Garamond for section heads, decks, and display phrases; readable PT Serif for body copy, captions, and small notes. Use actual licensed font files with Cyrillic, punctuation, and accents. Do not rely on Latin-only faux-Gothic fallbacks.
- Originality: synthesize common traits without copying a pin's exact masthead, page, insignia, characters, or franchise-specific setting. Keep Lumos Veritas's fictional people, places, seals, and stories original.

## Editorial and deliverable requirements

- Deliver two distinct PNGs for each wizard issue: a cover and a complete, single-page newspaper page with many magical-world articles.
- The website must display both PNG pages inline as read-only images. Do not add download buttons, download links, links that open the PNG separately, or other export controls.
- Do not replace the newspaper page with ordinary HTML article cards. HTML is only the typesetting source used to render the finished newspaper PNG.
- Compose a dense front page with varied articles, illustrations, captions, columns, side notes, ornamental rules, callouts, marginal details, diagrams, and classifieds. Avoid large blank areas.
- Give every quoted wizard a made-up first and last name. Keep the world and people original.
- Never add “Вымышленная история”, fiction disclaimers, or standalone editorial notes.
- Use ChatGPT ImageGen for original illustrations and UI visual assets. Do not use Creative Claw.
- Generate illustration separately from text. Typeset article copy with a real layout renderer so Russian text remains exact and legible.
- Use three packaged Cyrillic font roles: Ruslan Display for headlines; Cormorant Garamond for section heads and decks; PT Serif for body and captions. Fonts and their SIL Open Font License files live in assets/fonts.
- Keep newspaper pages at 1600 × 2200 px. Render covers and newspaper HTML through the site renderer, wait for packaged fonts and images to load, and inspect complete images for clipping, legibility, density, and hierarchy.
- Verify that the site displays both PNGs inline as read-only images, with no download, open-image, or export controls.

## Per-generation sequence

1. Read this skill and review the available reference images.
2. Apply the visual system above; write a short issue-specific visual and editorial plan.
3. Create original illustration assets with ChatGPT ImageGen.
4. Typeset Russian copy and page details in the real renderer using the packaged fonts.
5. Inspect the finished cover and page at actual output dimensions; correct clipping, unreadable lines, weak hierarchy, and empty fields.
6. Verify the published site displays both full-size PNGs inline and read-only, with no download or open-image controls.
