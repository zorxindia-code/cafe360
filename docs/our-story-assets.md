# Our Story: images still needed

No image-generation tool was available during the redesign, so the Our Story page uses only existing
CAFE360 photography and video:
- the intro photo;
- the menu food photography;
- the café video and still strips in "Your everyday space".

Nothing was generated or substituted.

The list below covers what would make the page stronger, with a prompt for each image that should be
generated. Keep generated concept images separate from real photography:
- put them in `public/images/concept/`;
- name them `concept-…`;
- never caption or describe them as the real café. "Do not present generated interiors as
  photographs of the actual physical café" applies to all of them.

## Real photography (preferred, cannot be generated)

| # | Where on the page | What | Notes |
|---|---|---|---|
| R1 | Your everyday space: main image | The real café interior in daylight: seating, counter, lights | Landscape 3:2, at least 2400 px wide. Replaces nothing; the video stays. |
| R2 | More than a cafe: Work friendly | Someone working at a table with a laptop and a CAFE360 coffee | 4:5, real guest or staff with permission |
| R3 | More than a cafe: Pet friendly | A dog with its owner at the café (only if the café truly welcomes pets inside or on the terrace) | 4:5. Confirm the pet policy first. |
| R4 | Meet us in Nad Al Sheba | The storefront and sign on Muscat St | Landscape, at least 2400 px wide. It also helps people find the entrance. |
| R5 | Journal | Cover photos for the first real articles | 16:10, at least 1600 px wide |

## Brand mockups (generation allowed, labelled as concepts)

These show the identity on objects and are not presented as photos of the café. Shared style for every
prompt:
- the CAFE360 wordmark in a heavy, condensed, all-caps sans-serif;
- black on white or white on black, with soft palette accents: pale grey #E0E0DC, butter yellow,
  apricot, blush pink;
- soft daylight and a clean studio background;
- no other brands or text.

Supply the real logo file to the generator (image input), so it doesn't invent letterforms.

| # | Asset | Size | Prompt |
|---|---|---|---|
| M1 | Takeaway cup | 1600×2000 | "Product mockup of a matte white double-wall takeaway coffee cup with a black lid, the supplied CAFE360 logo printed large in black around the cup, standing on a pale grey seamless studio background, soft daylight from the left, gentle shadow, photorealistic, minimal, no other text." |
| M2 | Paper bag and box | 2000×1600 | "Product mockup of a black paper takeaway bag and a white food box, both carrying the supplied CAFE360 logo, arranged on a butter-yellow surface, overhead three-quarter view, soft shadow, photorealistic, minimal editorial styling." |
| M3 | Menu card | 1600×2000 | "Mockup of a printed A4 menu card on a light oak table, bold black condensed headings, the supplied CAFE360 logo at the top, a flat white coffee beside it, soft morning light, shallow depth of field, photorealistic." Use the real menu layout, not invented items. |
| M4 | Loyalty card or sticker sheet | 2000×1600 | "Flat-lay mockup of round black stickers with the white CAFE360 logo and a matching loyalty card, on blush-pink paper, crisp studio light, minimal, photorealistic." |
| M5 | Instagram tiles | 1080×1350 each | "Square social post layouts: oversized black CAFE360 typography on pale grey, one food photo cut-out on a black round plate, lots of white space." Use real food cut-outs from `public/images/hero/`. |

Do not generate interiors, storefronts, staff, guests or dishes. Those must be real photographs (R1–R5).

## Already confirmed and in use

- Work, pet and diet icons: `public/images/brand-values/`.
- Address: `src/data/locations.ts`.
- Menu categories linked from "Made for your mood": `src/data/categories.ts`.
