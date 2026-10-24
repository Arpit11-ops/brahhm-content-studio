# Pusht Organic Red Basmati Rice 1Kg — EDUCATE Reel

**Date:** 2026-10-05 (Monday)
**Brand:** Pusht Organic
**Type:** Reel (Remotion, accumulative illustrated DNA)
**Angle:** EDUCATE
**Slot source:** `research/oct_2026_content_calendar.md` → Oct 5 Pusht POST (promoted to reel per in-session request)
**Deliverable:** `research/prompts/assets/2026-10-05_pusht_red-basmati/reel_v3.mp4` (23.5s, 1080×1920, VO + music)

---

## 1. CONTENT ANGLE
EDUCATE

## 2. IDEA TITLE
Red Basmati — the basmati that still has its bran (accumulative illustrated reel)

## 3. HOOK
This basmati still has its bran. *(6 words)*

## 4. EXECUTION — Remotion build
Code-built accumulative reel in `remotion/src/reels/2026-10-05_pusht_red-basmati/` (not Grok). Pack centres through the full 23.5s; callouts build around it in sequence, each with a hand-drawn SVG icon + dashed curved arrow pointing to the pack — Winona/Taazo DNA, not sequential beat-cuts.

Build timeline (30fps):
- **0–3s** Pusht wordmark top; script "this is" + display "RED BASMATI"; pack rises from below.
- **3.3–6s** `CERTIFIED ORGANIC` (leaf icon, upper-left) and `UNPOLISHED` (grain icon, upper-right) draw in with curved arrows to pack top corners.
- **6.3–13s** Grain cross-section diagram slides in mid-left — husk (dashed, greyed, strike-through "HUSK"), bran (burgundy, pulsing, labelled "the bran / THE PART THAT'S KEPT"), endosperm (cream micro-label). Right side: red-drop icon + script "anthocyanin" + caption "THE RED PIGMENT IN THE BRAN".
- **13.3–17.5s** Culinary cluster bottom: `NUTTY` (bowl icon) + `CHEWY` (wavy icon) side-by-side, then `HOLDS A TADKA` (pan icon, gold) stacked below.
- **17.5–23.5s** Pre-existing callouts fade to 0; end card builds: `RED BASMATI` serif display + `1 KG · UNPOLISHED` micro + `₹220` gold + `Order at pusht.in` CTA. Last spoken line = CTA (price + domain).

Audio: Kokoro `af_heart` VO (5 lines, English only, dominant channel) + Alex Morgan "Acoustic Guitar Sunrise Travel" (Pixabay, free-commercial, no attribution). Music ducks to 0.12 under VO, floors at 0.42 between lines; 1s fade-in + 1s fade-out at reel edges. Peak -0.9 dBFS.

## 5. VISUAL DIRECTION
Pusht canonical palette: Forest Green `#1A5C1A`, Cream Ivory `#F5F0D0`, Wheat Gold `#8B6914`, Burgundy `#8B2635` for bran/anthocyanin anchor. Fonts: Fraunces (display serif) + Inter (sans) + Caveat (script hand-font for emotional callouts). Background: cream radial world + scattered rice-grain-silhouette pattern with subtle drift + four sparkles. All icons inline SVG with stroke-dasharray draw-in. All arrows dashed curved bezier with animated draw + arrowhead reveal.

Pack cutouts (rembg u2net) at `remotion/public/reels/2026-10-05_pusht_red-basmati/packs/`. Grain macro (codex `gpt-image-2.5-flare`, high quality, from scratch) at `.../grains/red-grain.png` — generated but not used in final build (accumulative DNA kept the pack central throughout).

## 6. IN-IMAGE TEXT (baked, confirmed)
| Element | Text | Style | Position |
|---|---|---|---|
| Brand wordmark | `PUSHT ORGANIC` | Inter 700 caps, forest green, 10px letter-spacing | Top centre |
| Hook kicker | `this is` | Caveat 700 script, gold | Upper centre (fades 0–3s) |
| Hook display | `RED BASMATI` | Fraunces 900, forest green | Below kicker (fades 0–3s) |
| Callout 1 | `CERTIFIED ORGANIC` | Inter 700 caps, forest green | Upper-left of pack |
| Callout 2 | `UNPOLISHED` | Inter 700 caps, forest green | Upper-right of pack |
| Diagram labels | `HUSK` (strike-through) · `the bran` script · `THE PART THAT'S KEPT` · `endosperm` micro | Mixed Inter/Caveat | Mid-left stack |
| Callout 3 | `anthocyanin` script + `THE RED PIGMENT IN THE BRAN` caption | Caveat + Inter, burgundy | Mid-right of pack |
| Facts cluster | `NUTTY` · `CHEWY` · `HOLDS A TADKA` | Inter 700, forest green × 2 + gold | Below pack |
| End card line 1 | `RED BASMATI` | Fraunces 900, forest green | Below pack (end card) |
| End card line 2 | `1 KG · UNPOLISHED` | Inter 500 caps, ink, 6px letter-spacing | |
| End card price | `₹220` | Fraunces 700, gold | |
| End card CTA | `Order at pusht.in` | Inter 600, forest green | Above IG safe-zone (y 1500) |

NO DOTS RULE enforced on every on-image zone. All CTA, prices, labels, headlines — no trailing periods.

## 7. GPT IMAGE 2.5 PROMPT
N/A — Remotion build. All composition is code-driven. Pack reference uses the real pack photo (cutout), grain macro was generated via `codex-image-gen` but didn't make the final cut.

## 8. CAPTION

**Humanizer audit:** cut negative parallelism `the colour isn't a dye, it's anthocyanin` ("not X, but Y" AI cadence → replaced with direct `The deep red comes from anthocyanin`), cut em-dash in `the bran — the part most rice loses` (em-dash overuse → replaced with comma + appositive), cut generic positive closer `the switch worth making for better nutrition` (vague promotional AI finish → replaced with concrete `If you keep a dal shelf, the White Basmati 1kg sits beside it on our site`).

```
This basmati still has its bran.

That outer layer is the bran, the part most rice loses when it's polished. Our Red Basmati keeps it on. The deep red comes from anthocyanin, a natural pigment that lives inside the bran.

Cooks nuttier than white basmati. Slightly chewy. Soaks up a tadka slower because the grain stays whole.

Certified organic, unpolished, 1kg pack. If you keep a dal shelf, the White Basmati 1kg sits beside it on our site.

Red Basmati 1kg · ₹220 · Order at pusht.in
```

#PushtOrganic #FarmToTable #CertifiedOrganic

## 10. WEBSITE CTA
Baked on end-frame: `Order at pusht.in` (Inter 600 forest-green, bottom-centre, above IG safe-zone). Spoken by VO as the final line (`Red Basmati, one kilo pack. Two hundred twenty rupees. Order at pusht dot in.`). Caption closes with the same line. Routes to pusht.in per [[feedback_pusht_cta_always_pushtin]] — Pusht brand CTA always goes to the brand's own domain.

## 11. VARIATION

**Humanizer audit:** cut em-dash + rule-of-three `that's what unpolished does — the bran stays, the chew stays` (compound em-dash + forced trio → replaced with factual `The unpolished bran is doing the work`), cut synonym cycling `holds / soaks / absorbs` (elegant variation across adjacent sentences → consolidated to `holds its shape`), cut vague closer `a small switch worth making` (generic positive conclusion → replaced with specific `If you cook dal five nights a week, this is the one worth trying`).

```
Red basmati changes how dal-chawal lands.

Pulls the plate darker. Nuttier bite. The grain holds its shape instead of melting into the dal, so a spoonful carries texture. The unpolished bran is doing the work.

Certified organic, still a basmati. Long slender grains, same soak time as white, just more character on the finish.

If you cook dal five nights a week, this is the one worth trying.

Red Basmati 1kg · ₹220 · Order at pusht.in
```

#PushtOrganic #OrganicRice #IndianKitchen

## 12. WHY IT WILL PERFORM
- **Pattern-interrupt hook.** The audience associates "basmati" with white and polished; "this basmati still has its bran" is a factual contradiction of that assumption, which forces the Read More click and a replay.
- **Teaches a specific mechanism, not a slogan.** The reel shows what bran is (greyed husk vs. burgundy bran vs. cream endosperm diagram) and names anthocyanin as the pigment source. Educate reels that teach a vocabulary word index high on saves + shares — the viewer feels equipped, not sold at.
- **Winona/Taazo accumulative DNA.** Pack stays centred throughout, callouts build around it with hand-drawn icons and dashed curved arrows. This structure outperformed sequential beat-cuts in the Jul 2026 reference scrape — the subject never leaves the frame, so retention stays high.
- **Price + CTA baked AND spoken AND captioned.** Last spoken line is the full transactional close. Boost-ready without needing a Meta ad variant.
- **Brand-fit.** Pusht's honest farm-editorial world, documentary tone, forest green + cream + burgundy palette, Fraunces serif display, Caveat hand-script accents — matches the brand's existing visual expectation.

## 13. BUNDLING SUGGESTION
Surfaced in the first caption's body: **Pusht Organic White Basmati Rice 1Kg** as the natural pantry pair (same-shelf logic — some households keep both colours running for different plates). Secondary complement for a follow-up post or carousel: **Pusht Organic Arhar Dal (Toor) 1Kg** — completes the dal-chawal pairing that the reel's culinary beat (`HOLDS A TADKA`) sets up. Both are on pusht.in and on biomart.in.

---

## Delivery

- Final reel: `research/prompts/assets/2026-10-05_pusht_red-basmati/reel_v3.mp4`
- Earlier versions preserved: `reel.mp4` (v1 sequential), `reel_v2.mp4` (v7 accumulative no music)
- Known used reel products list updated in `CLAUDE.md` with `Pusht Organic Red Basmati Rice 1Kg (Remotion EDUCATE accumulative reel, 2026-10-05)`.
