# Biomart — Oct 30 — "The October restock, explained" (Remotion Vox-style reel)

Status: v4 BUILT 2026-10-30 — `research/prompts/assets/2026-10-30_biomart_october-restock/reel_v4.mp4` (33.5s, −14.9 LUFS, peak −0.9 dBFS after a limiter pass). FINAL unless Puran flags more. v4 = v3 + voice swap to **af_bella** (US female; Puran rejected Kokoro Hindi voices for bad pronunciation, then picked af_bella from an English-voice audition) + beat 04 changed to just "CINNAMON STICK" (dropped the "the whole stick" reason line) + pronunciations source-verified against Wiktionary IPA and Kokoro's own misaki G2P (English pipeline already says roti/jaggery/atta/chai/peanut correctly; only laddoos /lˈʌduz/, makki /mˈʌki/, biomart /bˈIOmɑɹt/ overridden — see [[kokoro-hindi-phonemes]]). v3 used af_heart. v1 (`reel.mp4`, "three kitchen jobs") was rejected by Puran: the laddoo/chai/roti framing didn't land and it needed more animation, more elements, more kinetic type, more VFX and more colour. The v2 section below supersedes v1's beat map, VO and caption.

## v2 — "Six things I'd restock this October" (curator countdown)

Angle: EDUCATE · CONVERT in the bible's curation voice (the friend who runs the store and makes picks). Same six SKUs, now ranked 6 → 1 as an opinion, not a sales claim.

- Composition `reel-2026-10-30-biomart-october-restock-v2` (`remotion/src/reels/2026-10-30_biomart_october-restock/v2/`), 969 frames = 32.3s, −14.7 LUFS.
- Every beat's timing is derived from the Kokoro VO (`v2/vo-timings.ts`); numbers, product words and reason words land on their spoken words.
- Codex-generated ingredient elements: six white-background sprite sheets (prompts + sheets archived in `codex_sheets/`), split by `remotion/tools/split_sprites.py` into 97 transparent sprites (`public/.../v2/sprites/`, manifest `v2/sprites.ts`).
- Colour worlds (each contrasts its own pack): 06 deep green + lime, 05 teal + gold, 04 cream + rust, 03 pink + plum, 02 tangerine + charcoal, 01 cobalt + corn yellow; hook and close in Biomart green + gold.
- Kinetic type: Inter Tight 900 italic; giant number springs from 2.3× with shake + flash + thud; product name builds letter by letter on an accent band; reason words pop per VO word; hook builds word by word to a giant gold SIX.
- VFX: rotating sunburst rays, halftone dots, velocity motion blur on the pack whip-in, two-depth ingredient particle bursts (fade before the word band), diagonal colour wipes, mixed-ingredient confetti, shelf slam with shake, CERTIFIED ORGANIC 6/6 stamp slam, paper grain.

| Beat | Colour world | On screen |
|---|---|---|
| Hook | Biomart green | IF I COULD / RESTOCK ONLY / SIX / THINGS THIS / OCTOBER, six packs pop up in a row |
| 06 | Deep green + lime | Peanut pack + peanuts burst · PEANUTS · for roasting and for laddoos |
| 05 | Teal + gold | Jaggery pack + jaggery chunks and powder · JAGGERY POWDER · cooked in open iron pans |
| 04 | Cream + rust | Cinnamon pack + quills · CINNAMON STICK (no reason line) |
| 03 | Pink + plum | Clove pack + cloves · CLOVES · for the chai |
| 02 | Tangerine + charcoal | Pepper pack + peppercorns · BLACK PEPPER · Crush it as you need it |
| 01 | Cobalt + corn | Corn flour pack + cob, kernels, cornmeal · MAKKI ATTA · because makki roti season starts now |
| Close | Biomart green | ALL SIX · all six packs slam onto two shelves · CERTIFIED ORGANIC 6/6 stamp · Shop now on biomart.in |

Music (v3): Explainer Music – Explainer Background by Pumpupthemind (Pixabay Content License, not Content ID registered; `remotion/public/reels/2026-10-30_biomart_october-restock/audio/LICENSE-music.txt`). 120 BPM, starts at 17.2s on the beat where the track's full section begins, so the reel opens on full energy and ends as that section decays into its break (~50s). Bed 0.32 between lines, ducked to 0.13 under every VO line with 5-frame ramps, 20-frame fade-out.

VO (Kokoro af_bella, English pipeline, v4): If I could restock only six things this October, it'd be these. / Six. Peanuts, for roasting and for laddoos. / Five. Jaggery powder, cooked in open iron pans. / Four. Cinnamon stick. / Three. Cloves, for the chai. / Two. Whole black pepper. Crush it as you need it. / And one. Makki atta, because makki roti season starts now. / All six are certified organic. Restock on biomart dot in.

Humanizer audit (v2 VO): cut "Roast them, grind them, laddoo them" (rule-of-three cadence → "Peanuts, for roasting and for laddoos"), cut "The whole stick, nothing ground" (tacked-on negation fragment → "Cinnamon, the whole stick"), cut "the ultimate October six" (inflated superlative → "it'd be these").

Humanizer audit (v2 caption): cut "Every single one certified, every single one on Biomart" (anaphora → "All six are certified organic, from Pusht and Health Fields"), cut "Your pantry will thank you" (stock closing cliché → removed), cut "It's not a list, it's a ritual" (negative parallelism → removed).

v2 CAPTION:

Six things I'd restock this October.

Peanuts for roasting and for laddoos. Jaggery powder, cooked in open iron pans. Whole cinnamon and cloves for the chai. Black pepper you crush as you need it. And makki atta, because makki roti season starts now.

All six are certified organic, from Pusht and Health Fields. If your chai wants one more thing, add a pod of Health Fields green cardamom.

Shop now on biomart.in

#Biomart #OrganicMegastore #OctoberRestock

v2 VARIATION:

My October restock, counted down.

Six is peanuts. Five is jaggery powder. Four and three are whole cinnamon and cloves for the chai. Two is black pepper. One is makki atta, because makki roti season is here.

Certified organic, all six, in one Biomart order.

Shop now on biomart.in

#Biomart #CertifiedOrganic #PantryRestock

v2 WHY IT WILL PERFORM: a countdown opens a loop the viewer stays for (which one is number 1), each beat changes the whole colour field so the feed sees six different thumbnails' worth of contrast in 32s, and the curator "if I could only…" framing is the bible's top pillar (curation, 45%). The close turns the list into one action on biomart.in.

---

# v1 (superseded) — kept for reference
Calendar slot: Oct 30, REEL #51, CRAFT-REVEAL · CONVERT, "The 60-second October restock — what moved and what's back on the shelf".
Reframe: no sales data exists, so nothing on screen ranks or claims what "moved". The reel explains which packs October brings back to an Indian kitchen and what each one is for.
Production: pure Remotion motion graphics (no Flow, no generated footage), real pack cut-outs, live type, Kokoro VO.

## References

- Pinterest run: `research/reference_library/20261030-082204_biomart-oct30-vox-restock-reel.json` (40 stills, shortlist in `research/prompts/assets/2026-10-30_biomart_october-restock/`)
- Vox source videos + notes: `research/reference_library/20261030-082204_biomart-oct30-vox-restock-reel_videos/NOTES.md`

## Vox devices we are borrowing (and from where)

| Device | Seen in | How it works in Vox | Our use |
|---|---|---|---|
| Giant caps flanking an object | Everything expensive (MARKET BASKET) | Two lines of huge italic caps sit above and below an empty basket shot top-down, then clear as items drop in | Hook: OCTOBER / RESTOCK around an empty illustrated basket |
| Ghost-outline shelf fill | Milk dumped | A row of hollow bottle outlines on a shelf line; outlines fill solid one at a time, left to right | Six dashed pack outlines on a shelf; each fills with the real pack cut-out as it's named |
| Hairline callouts with highlight chips | Food waste (strawberry: water / labor / oil / land) | Thin lines radiate off a real object to short highlighted labels | Short use labels off each pack, Biomart-green highlight, no chips with solid fills behind body copy |
| Route line drawing on | Milk dumped (farm → plant → buyers), IKEA floor plans | A dotted or solid line draws from A to B, a dot travels along it | Two packs' lines merge into one dish icon (peanut + gur → laddoo); flour line runs to a roti |
| Hand-drawn circle / arrow | Gender wage gap | A loose marker scribble circles the key part of a chart | Circles the spice trio; final ring around the full shelf on the CTA |
| Numbered markers | Food waste (1 / 2 / 3 country ranking) | Outlined circle numbers, the active one gets a ring | 1 / 2 / 3 for the three kitchen jobs |

Look: warm ivory paper `#FBF5E6` with faint graph grid and paper grain, market green `#1B8A3E` as the highlighter (replaces Vox yellow), organic gold `#8B6427` as the second accent, deep charcoal `#1A1A1A` type. Flat colour-field reel, so pack cut-outs are allowed (exception in [[feedback_bake_packs_into_stills]]).

## SKU selection (6 packs, 3 jobs, all in stock on 2026-10-30)

| # | Job | SKU | Brand site | Live stock | Pack file |
|---|---|---|---|---|---|
| 1 | Peanut-gur laddoo | Pusht Organic Peanut 500Gm | pusht.in/products/pusht-organic-peanut-500gm | ✅ | `pusht/pusht organic new image/pusht peanuts/Peanut 01.jpg` |
| 2 | Peanut-gur laddoo + chai | Pusht Organic Jaggery Powder (Gur) 500G | pusht.in/products/pusht-organic-jaggery-powder-gur-500g | ✅ | `pusht/pusht organic new image/jaggery powder/Organic Jaggery Powder 01.jpg` |
| 3 | Chai tin | Health Fields Organic Dal Chini (Cinnamon Stick) 50 Gm | healthfields.in/products/cinnamon | ✅ | `health fields/organic-dal-chini-768x768.jpg` |
| 4 | Chai tin | Health Fields Organic Clove (Laung) 70 Gm | healthfields.in/products/clove | ✅ | `health fields/organic-laung-768x768.jpg` |
| 5 | Chai tin | Health Fields Organic Black Pepper Whole (Kali Mirch) 100 Gm | healthfields.in/products/whole-black-pepper | ✅ | `health fields/organic-black-pepper-768x768.jpg` |
| 6 | Makki roti | Pusht Organic Corn Flour (Maize Atta) 500G | pusht.in/products/organic-corn-flour-maize-atta-500g | ✅ | `pusht/pusht organic new image/corn flour/Corn Flour 01.jpg` |

Why these:
- None are on the known-used reel list.
- They avoid the SKUs in the Oct 26 Biomart "Runs Out First" poster (Bajra Atta, Black Mustard Oil, Kala Chana, honeys, Chamomile), so this isn't a re-run four days later.
- The three HF spice pouches share one silhouette, which is exactly what the milk-bottle ghost fill needs.
- Pusht packs are clean front-of-pack shots on white and cut out cleanly.
- Peanut and jaggery pages both list laddoos as a use; the jaggery page lists tea; the corn flour page lists makki rotis. Every job in the reel is sourced from a product page.

Considered and dropped: Pusht Multi Grain Atta For Winter (sold out on pusht.in today), HF Corn Atta (Pusht pack shot is cleaner), HF Garam Masala (box silhouette breaks the pouch row).

## Protocol 3 — claims audit

| Claim | Source | Verdict | Action |
|---|---|---|---|
| 100% organically grown whole peanuts | Pusht Peanut page | ✅ | KEEP |
| Rich in plant-based protein, monounsaturated fats, fiber, vitamins | Pusht Peanut page | ❌ nutrition/health claim | REMOVE |
| Use roasted, in chutneys, curries, laddoos, peanut butter | Pusht Peanut page | ✅ usage | KEEP (laddoo) |
| Made from organically certified sugarcane juice | Pusht Jaggery page | ✅ | KEEP |
| Made without chemicals or preservatives in open iron pans | Pusht Jaggery page | ✅ process | KEEP |
| Nutrient-dense sugar substitute with iron, vitamins, calcium, minerals | Pusht Jaggery page | ❌ nutrition/health claim | REMOVE |
| Use in tea, coffee, laddoos, rotis, sweets | Pusht Jaggery page | ✅ usage | KEEP (tea, laddoo) |
| Certified Organic · GMO Free · No Artificial Preservatives | HF Cinnamon / Clove / Pepper pages | ✅ | KEEP |
| Cinnamon, clove and pepper go into chai | Not on the HF pages | ⚠️ common culinary use, no benefit attached | KEEP as a use line only, flagged for Puran |
| "Warming" spices | — | ❌ therapeutic framing | DO NOT USE |
| 100% organically grown corn | Pusht Corn Flour page | ✅ | KEEP |
| Naturally gluten-free | Pusht Corn Flour page | ❌ dietary claim, not needed | REMOVE |
| Use for makki rotis | Pusht Corn Flour page | ✅ usage | KEEP |
| Free from chemicals, pesticides and GMOs; PGS-India Organic + Jaivik Bharat | Pusht pages | ✅ | KEEP |
| Any sales, "top mover" or "most ordered" line | — | ❌ no data | DO NOT USE |

## Draft beat map (~30s, 1080×1920, 30fps) — for approval, copy not final

| Time | Device | On screen | VO direction |
|---|---|---|---|
| 0–3s | Giant caps + empty basket | OCTOBER / RESTOCK around an empty illustrated basket; green highlighter swipes RESTOCK | October changes what your kitchen runs on |
| 3–8s | Ghost-outline shelf | Six dashed outlines on a shelf line, numbered 1 / 2 / 3 groups | Three jobs, six packs |
| 8–14s | Route lines merge + callouts | Peanut and jaggery drop in; their lines merge into a flat laddoo icon; callout PEANUT + GUR → LADDOO | Job one |
| 14–21s | Ghost fill trio + scribble circle | Cinnamon, clove, pepper pouches fill left to right; hand-drawn circle; jaggery slides back in for the tea | Job two, the chai tin |
| 21–26s | Route line to roti | Corn flour pack, dotted path draws to a flat makki roti icon | Job three |
| 26–30s | Full shelf + ring | All six solid on the shelf, green ring draws around the row, quiet "Restock on biomart.in" | Spoken CTA as the last line |

## Build (v1)

- Composition: `reel-2026-10-30-biomart-october-restock` (`remotion/src/reels/2026-10-30_biomart_october-restock/`), 1080×1920, 30fps, 800 frames = 26.7s.
- Assets: `remotion/public/reels/2026-10-30_biomart_october-restock/` (rembg cut-outs of all six packs, Biomart logo, paper grain, Kokoro VO, synth whoosh + pop).
- Fonts: DM Serif Display (headings, Vox-style serif) + Inter Tight 900 italic (giant caps, labels, subtitles).
- Look: warm ivory `#FBF5E6` with a faint market-green graph grid and paper grain; market green `#1B8A3E` highlighter; organic gold `#8B6427` shelves and basket.
- Every pack and label reveal is keyed to its VO word (`vo-timings.ts`), so regenerating the VO re-syncs the reel.
- Loudness: −15.1 LUFS integrated.
- v1 fixes before delivery: the basket redrawn side-on (top-down read as a tree-trunk slice), laddoo texture redone (read as biscuits), the chai circle replaced with an underline (it cut through BLACK PEPPER), the closing ring moved to the CTA (an ellipse can't wrap both shelves inside 1080px without slicing pack corners).

| Beat | Frames | Device | What happens |
|---|---|---|---|
| Hook | 0–96 | Giant caps + empty basket | OCTOBER above an empty woven basket, RESTOCK on a green highlighter band, "explained" in gold serif italic |
| Shelf | 96–220 | Ghost-outline shelf | Two gold shelves draw on, six dashed empty slots appear, "6 packs, 3 jobs", group tags 1 Laddoo / 3 Roti / 2 Chai |
| Job 1 | 220–340 | Route lines merge | Peanut and jaggery packs land on "Peanuts" and "gur"; two dotted routes merge into three laddoos; LADDOOS highlight |
| Job 2 | 340–520 | Ghost fill + swoosh | Cinnamon, clove and pepper pouches fill their outlines on each spoken word; green underline; jaggery returns with "+ GUR" and a route into a glass of chai |
| Job 3 | 520–630 | Route line to dish | Corn flour lands, "Makki atta" leader, dotted route to a makki roti on a tawa, MAKKI ROTI highlight |
| Close | 630–800 | Shelf fill + ring | "All six, back on the shelf"; the six packs drop into their slots one by one; "Shop now on biomart.in" circled in green; spoken CTA is the last line |

## VO script (Kokoro af_heart)

October changes what you cook. / So six packs go back on the shelf. / One. Peanuts and gur, for laddoos. / Two. Cinnamon, clove and black pepper, for the chai. / The gur goes in the chai too. / Three. Makki atta, for makki roti. / Restock all six on biomart dot in.

Humanizer audit (VO): cut "October quietly changes what your kitchen runs on" (sloganish AI cadence → "October changes what you cook"), cut "Here's why" (signposting → dropped, the numbered beats carry it), cut "Together, that's the winter laddoo" (filler + unsourced "winter" label → "Peanuts and gur, for laddoos").

## Music (proposed, NOT downloaded)

Explainer Music – Explainer Background by Pumpupthemind, Pixabay, 2:08, Pixabay Content License, not Content ID registered (~3 MB MP3). https://pixabay.com/music/corporate-explainer-music-explainer-background-592731/
Rejected: Thoughtful Marimba Underscore (YeahMusic) — closest to the Vox sound but Content ID registered, so Instagram could claim the reel. Backup without Content ID: Documentary Background (Warm Narration Bed), Pixabay 459437.

## 13-point package

1. CONTENT ANGLE: EDUCATE · CONVERT (calendar CRAFT-REVEAL · CONVERT, reframed without sales data)
2. IDEA TITLE: The October restock, explained
3. HOOK: October changes what you cook
4. EXECUTION: Remotion Vox-style motion explainer, six real pack cut-outs, three numbered jobs, VO-synced reveals, beat table above
5. VISUAL DIRECTION: Ivory graph-paper Vox ground, market-green highlighter, gold shelves; no GPT template (code-built reel)
6. IN-IMAGE TEXT: OCTOBER · RESTOCK · explained · 6 packs, 3 jobs · 1 Laddoo · 2 Chai · 3 Roti · The laddoo · Peanuts · Gur · LADDOOS · The chai · Cinnamon · Clove · Black pepper · + GUR · The roti · Makki atta · MAKKI ROTI · All six, back on the shelf · Shop now on biomart.in (all NO DOTS)
7. GPT IMAGE PROMPT: not used (pure Remotion)

Humanizer audit (caption): cut "Six packs, three jobs, one shelf" (rule-of-three slogan → "Six packs go back on the shelf this month, and each has a job"), cut "Your winter kitchen starts here" (generic positive closer → removed), cut "all certified organic, all on one shelf" (parallel "all… all…" construction → "All six are certified organic, from Pusht and Health Fields").

8. CAPTION:

October changes what you cook.

Six packs go back on the shelf this month, and each has a job.

Peanuts and gur turn into laddoos. Cinnamon, clove and black pepper go in the chai, with a spoon of gur. Makki atta is back because makki roti is back.

All six are certified organic, from Pusht and Health Fields. If your chai needs one more thing, add a pod of Health Fields green cardamom.

Shop now on biomart.in

#Biomart #OrganicMegastore #WinterPantry

10. WEBSITE CTA: baked end card "Shop now on biomart.in" (circled), spoken "Restock all six on biomart dot in", caption "Shop now on biomart.in"

11. VARIATION:

Laddoos, chai and makki roti. That's October.

The laddoos need peanuts and gur. The chai needs cinnamon, clove, black pepper and the same gur. Makki roti needs makki atta, and nothing else will do.

Pusht and Health Fields, certified organic, in one Biomart cart.

Shop now on biomart.in

#Biomart #CertifiedOrganic #OctoberPantry

12. WHY IT WILL PERFORM: Vox explainer grammar earns watch time: numbered jobs open a loop that only closes at 3, and the empty slots set up a fill the viewer waits to see completed. Every pack lands on its spoken word, so it works muted (subtitles) and with sound. Save-bait because it's a seasonal shopping list, and the close turns that list into a one-cart action on biomart.in.
13. BUNDLING SUGGESTION: Health Fields Organic Green Cardamom (Hari Elaichi) 50g, surfaced in the caption as the chai add-on.
