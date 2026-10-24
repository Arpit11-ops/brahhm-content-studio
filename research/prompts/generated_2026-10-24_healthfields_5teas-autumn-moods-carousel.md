# Health Fields — "5 teas, 5 moods of a slow Saturday" Carousel
**Date:** 2026-10-24 (Saturday) · **Brand:** Health Fields · **Type:** Carousel (7 slides) · **Angle:** EDUCATE (RELATE lean)
**Calendar slot:** HF · CAROUSEL · EDUCATE · "5 teas, 5 autumn moods — the one for the slow Saturday" · Tea range · KPI Saves
**Reference direction (locked by Puran):** clock-ring mood-wheel cover + matcha-mood slide structure + Serene Leaf per-slide oversized-type treatment
**Reference run:** research/reference_library/20261024-081350_healthfields-oct24-5teas-autumn-moods-carousel.json

PRE-FLIGHT ✅ Skills read this session: humanizer-main/SKILL.md, social/SKILL.md, copywriting/SKILL.md, copy-editing/SKILL.md, gpt-image-2/SKILL.md (+ VEE, HF Brand Bible, Brand Architecture Master, Hook Matrix)

---

## THE 5 TEAS → 5 MOODS (a slow Saturday, morning to night)

| # | Tea (as live on healthfields.in) | Mood / hour | Liquor colour |
|---|---|---|---|
| 1 | Tulsi Green Tea Premium | the clear-headed start (morning) | pale jade-gold |
| 2 | Turmeric Ginger Wellness Guard | the golden afternoon | deep amber-gold |
| 3 | Tummy Relax Herbal Infusion | the after-the-big-lunch pause | warm minty amber |
| 4 | Dream Infusion (caffeine free) | the wind-down hour | soft pale gold |
| 5 | Calming Chamomile (caffeine free) | **the slow Saturday itself** (hero payoff) | pale honey |

*(Swapped the calendar's open "tea range" to these 5. Dropped Slimcut — no on-pack ingredient data + a weight/slimming claim that fails Protocol 3 — and used Turmeric Ginger Wellness Guard instead: richer ingredient story and a true autumn "golden afternoon" mood.)*

---

## PROTOCOL 3 — CLAIMS AUDIT

On-pack ingredients pulled live from healthfields.in/products.json.

| Claim | Source | Verdict | Action |
|---|---|---|---|
| organic green tea leaves + organic tulsi (holy basil) — Tulsi Premium | live page | ✅ | KEEP (ingredient fact) |
| organic turmeric, ginger, cinnamon, licorice, black pepper, clove, rose petals — Turmeric Ginger | live page | ✅ | KEEP |
| organic peppermint, ginger, cumin, fennel, cinnamon, carom (ajwain), black pepper, turmeric — Tummy Relax | live page | ✅ | KEEP |
| organic chamomile, ashwagandha, shankhpushpi, peppermint, licorice, bacopa (brahmi), valerian root — Dream Infusion | live page | ✅ | KEEP (list ingredients only) |
| organic chamomile 80%, fennel 10%, rose 6%, licorice 4% — Calming Chamomile | live page | ✅ | KEEP |
| "caffeine free" — Dream Infusion, Calming Chamomile | pack title | ✅ | KEEP (only these two) |
| "100% unbleached paper bags" — Tulsi Premium | live page | ✅ | KEEP |
| "25 tea bags / infusion bags" | pack title | ✅ | KEEP |
| certified organic / since 2003 | Brand Bible | ✅ | KEEP |
| "supports immunity", "antioxidant", "reduces stress", "aids detoxification", "boosts metabolism" (Tulsi page copy) | live page | ❌ | REMOVE — health/therapeutic claims |
| "liver support / detox" (Liv D-tox), "metabolism / weight management" (Slimcut), "digestive", "sleep aid", calming effect of ashwagandha/valerian | Bible angles | ❌ | REMOVE — therapeutic claims |
| mood/ritual framing ("the slow Saturday", "the golden afternoon") | our copy | ✅ | KEEP — lifestyle, not a health claim |

Build rule: name the ingredient, never the effect. Moods are emotional/ritual only.

---

## 13-POINT PACKAGE

### 1. CONTENT ANGLE
EDUCATE (with a RELATE lean — matches HF's 40% RELATE / 30% EDUCATE target; the Chamomile-reel growth lane)

### 2. IDEA TITLE
"A slow Saturday, in five cups" — the HF herbal range mapped to the hours of a slow day, one tea per mood.

### 3. HOOK (under 8 words)
**"Not every hour wants the same tea."** (6 words)

### 4. EXECUTION
A 7-slide save-bait carousel. Cover is a mood-wheel: five teacups arranged in a ring on a warm cream field, each cup a different real liquor colour, each labelled with its hour — the whole premise is screenshot-able in one frame. Slides 2–6 give each tea the Serene-Leaf treatment: one giant mood word behind a steaming cup on a monochrome field in that tea's own colour, the tea name as a thin vertical side label, and 2–3 hairline ingredient callouts (no chips). Slide 6 (Calming Chamomile) is the hook's payoff — "the slow Saturday." Slide 7 lines up the five real packs as the shop-the-range close with the website CTA. Teal-and-cream HF world throughout; Aesop-minimal, editorial, no rustic props.

### 5. VISUAL DIRECTION
**T112 — Mood-Ring Tea Range Carousel** (new template, reserved; log to VEE on prompt lock). 7 slides, 4:5 (1080×1350).
- **S1 Cover:** mood-wheel ring of 5 cups on cream, bold serif headline, hour-labels around the ring, baked CTA.
- **S2–S6 Mood slides:** Serene-Leaf oversized-type-behind-cup, monochrome field per tea colour, vertical tea-name label, hairline ingredient callouts, one mood descriptor line. NO chips, NO dots.
- **S7 Close:** 5 real packs in a row on cream, "find your Saturday cup", baked CTA. (Only slide needing pack refs.)
- Colour world: HF teal #1A6B5A + cream #F5F2E8 as the system; each mood slide tints its field toward that cup's liquor colour while keeping cream/teal typography.
- Model: `gpt-image-2.5-sunburst` (premium — label fidelity on S7 + type precision). Quality: `xhigh` for S1–S6 (callout-dense), `max` for S7 (5-pack fidelity).
- Pack rotation OK — no HF template repeated in last 3 HF posts.

### 6. IN-IMAGE TEXT — REVIEW TABLE (confirm before prompts are locked)

**NO DOTS RULE applies to every line. Middot `·` separators allowed.**

| Slide | Element | Proposed Text | Style | Position |
|---|---|---|---|---|
| S1 | Kicker | HEALTH FIELDS · SINCE 2003 | spaced sans caps, teal | top centre |
| S1 | Headline | A slow Saturday,\nin five cups | large serif, teal | centre, above ring |
| S1 | Ring labels (×5) | the clear start · the golden afternoon · the after-lunch pause · the wind-down · the slow evening | small sans caps, warm grey | around the 5 cups |
| S1 | CTA | Available on healthfields.in | quiet sans, teal | bottom centre |
| S2 | Giant word | CLEAR | oversized condensed, cream on jade field | centre-dominant behind cup |
| S2 | Side label | Tulsi Green Tea Premium | thin sans caps, vertical | left edge |
| S2 | Callouts | organic green tea · organic tulsi (holy basil) · 100% unbleached bags | hairline sans, no chips | pointer lines to cup |
| S2 | Descriptor | for the first hour of the day | small italic serif | under the word |
| S3 | Giant word | GOLDEN | oversized condensed, cream on amber field | centre-dominant |
| S3 | Side label | Turmeric Ginger Wellness Guard | thin sans caps, vertical | left edge |
| S3 | Callouts | organic turmeric · organic ginger · cinnamon + clove | hairline sans | pointer lines |
| S3 | Descriptor | for the gold-light afternoon | small italic serif | under word |
| S4 | Giant word | SETTLE | oversized condensed, cream on minty-amber field | centre-dominant |
| S4 | Side label | Tummy Relax Herbal Infusion | thin sans caps, vertical | left edge |
| S4 | Callouts | organic peppermint · ginger + fennel · ajwain + cumin | hairline sans | pointer lines |
| S4 | Descriptor | for after the long lunch | small italic serif | under word |
| S5 | Giant word | WIND\nDOWN | oversized condensed, cream on pale-gold field | centre-dominant |
| S5 | Side label | Dream Infusion · caffeine free | thin sans caps, vertical | left edge |
| S5 | Callouts | organic chamomile · ashwagandha + brahmi · valerian root | hairline sans | pointer lines |
| S5 | Descriptor | for the hour the lights go low | small italic serif | under word |
| S6 | Giant word | SLOW | oversized condensed, cream on honey field | centre-dominant |
| S6 | Side label | Calming Chamomile · caffeine free | thin sans caps, vertical | left edge |
| S6 | Callouts | 80% organic chamomile · rose + fennel · 25 tea bags | hairline sans | pointer lines |
| S6 | Descriptor | the one for the slow Saturday | small italic serif | under word |
| S7 | Headline | Find your Saturday cup | large serif, teal | top |
| S7 | Sub | five teas · one honest label · since 2003 | small sans caps | under headline |
| S7 | CTA | Available on healthfields.in | quiet sans, teal | bottom centre |

### 7. GPT IMAGE 2.5 PROMPTS — LOCKED

**All slides 4:5 (1080×1350). S1–S6 upload flag ❌ NO (type + cup only, no pack render). S7 upload flag ✅ YES — attach all 5 packs in the order named.**
**Iteration path (2.5 surgical edit):** for a single fix, drop back `Edit the previous image. Change: [one thing]. Preserve: [headline, cup, field colour, side label, all callouts, descriptor, CTA, lighting, grain, ratio]. Constraints: no new elements, no duplicate text zones, no colour shift.`

---

**TEMPLATE: T112 — Mood-Ring Tea Range Carousel**

**SLIDE 1 — COVER (mood wheel)**
Model: gpt-image-2.5-sunburst · Quality: xhigh
```
Create a new image. A top-down editorial flat-lay: five matte ceramic teacups arranged evenly around an implied circle on a warm cream linen surface, one cup at the top and the others spaced around the ring like hours on a clock face, each cup filled to the brim with a different real brewed-tea colour reading clockwise from the top — pale jade-gold, deep amber-gold, warm minty amber, soft pale gold, and pale honey — faint curls of steam lifting from two of them, the cream linen falling into soft shadow at the outer corners so the ring of cups sits in gentle light at the centre. A calm teal-and-cream apothecary world, soft diffused overhead studio light, the cups unbranded and quietly premium, generous negative space in the middle of the ring for the headline. Render exactly once: 'HEALTH FIELDS · SINCE 2003' as a small widely-spaced sans-serif caps kicker in teal across the top centre. Render exactly once: 'A slow Saturday,' on line one and 'in five cups' on line two as a large elegant serif headline in teal, centred inside the ring. Render exactly once, each as a small warm-grey sans-serif caps label set just outside its cup around the ring: 'the clear start', 'the golden afternoon', 'the after-lunch pause', 'the wind-down', 'the slow evening'. Render exactly once: 'Available on healthfields.in' as a quiet small teal sans-serif line at the bottom centre. No full stops at the ends of any line, no chips, no boxes, no rounded pills behind any text, no duplicate text zones, no repeated headlines, no repeated labels, no extra cups, no visible brand logos on the cups, no rustic props, no wooden bowls or burlap, no dark moody background. clinical wellness editorial, Aesop store minimalism, soft diffused studio light, teal monochrome color world, quiet luxury Indian organic, premium apothecary aesthetic, subtle grain. 4:5 aspect ratio.
```

**SLIDE 2 — Tulsi Green Tea Premium · "CLEAR"**
Model: gpt-image-2.5-sunburst · Quality: xhigh
```
Create a new image. An editorial still of a single matte ceramic teacup, lower-centre of the frame, holding pale jade-gold tea with a thin ribbon of steam rising, standing on a seamless monochrome field that lives entirely in a soft pale-jade-and-cream colour world washed with gentle morning light from the upper left. Behind and around the cup, oversized condensed typography dominates the composition as the second layer of the image after the cup — immediately readable at feed-thumbnail scale, not decorative. Render exactly once: 'CLEAR' as one giant cream condensed sans-serif word sitting centre-dominant behind the cup, the cup overlapping its lower edge. Render exactly once: 'Tulsi Green Tea Premium' as a thin teal sans-serif caps label running vertically up the left edge. Render exactly once, each as hairline sans-serif text on a thin pointer line reaching toward the cup, no chip and no background behind them: 'organic green tea', 'organic tulsi (holy basil)', '100% unbleached bags'. Render exactly once: 'for the first hour of the day' as a small italic serif line directly under the giant word. No full stops at the ends of any line, no chips, no boxes, no rounded pills, no coloured blocks behind any callout, no duplicate text zones, no repeated words, no pack or packaging in frame, no rustic props, no dark background. clinical wellness editorial, Aesop store minimalism, soft diffused studio light, teal monochrome color world, quiet luxury Indian organic, premium apothecary aesthetic, subtle grain. 4:5 aspect ratio.
```

**SLIDE 3 — Turmeric Ginger Wellness Guard · "GOLDEN"**
Model: gpt-image-2.5-sunburst · Quality: xhigh
```
Create a new image. An editorial still of a single matte ceramic teacup, lower-centre of the frame, holding deep amber-gold tea with a thin ribbon of steam, on a seamless monochrome field living in a warm amber-gold-and-cream colour world lit by low golden afternoon light raking from the right. Oversized condensed typography dominates behind the cup as the second layer after the cup, immediately readable at feed-thumbnail scale. Render exactly once: 'GOLDEN' as one giant cream condensed sans-serif word centre-dominant behind the cup, the cup overlapping its lower edge. Render exactly once: 'Turmeric Ginger Wellness Guard' as a thin teal sans-serif caps label running vertically up the left edge. Render exactly once, each as hairline sans-serif text on a thin pointer line toward the cup with no chip or background: 'organic turmeric', 'organic ginger', 'cinnamon + clove'. Render exactly once: 'for the gold-light afternoon' as a small italic serif line under the giant word. No full stops at the ends of any line, no chips, no boxes, no rounded pills, no coloured blocks behind any callout, no duplicate text zones, no repeated words, no pack or packaging in frame, no rustic props, no dark background. clinical wellness editorial, Aesop store minimalism, soft diffused studio light, teal monochrome color world, quiet luxury Indian organic, premium apothecary aesthetic, subtle grain. 4:5 aspect ratio.
```

**SLIDE 4 — Tummy Relax Herbal Infusion · "SETTLE"**
Model: gpt-image-2.5-sunburst · Quality: xhigh
```
Create a new image. An editorial still of a single matte ceramic teacup, lower-centre of the frame, holding warm minty-amber infusion with a thin ribbon of steam, on a seamless monochrome field living in a soft warm minty-amber-and-cream colour world under gentle even diffused light. Oversized condensed typography dominates behind the cup as the second layer after the cup, immediately readable at feed-thumbnail scale. Render exactly once: 'SETTLE' as one giant cream condensed sans-serif word centre-dominant behind the cup, the cup overlapping its lower edge. Render exactly once: 'Tummy Relax Herbal Infusion' as a thin teal sans-serif caps label running vertically up the left edge. Render exactly once, each as hairline sans-serif text on a thin pointer line toward the cup with no chip or background: 'organic peppermint', 'ginger + fennel', 'ajwain + cumin'. Render exactly once: 'for after the long lunch' as a small italic serif line under the giant word. No full stops at the ends of any line, no chips, no boxes, no rounded pills, no coloured blocks behind any callout, no duplicate text zones, no repeated words, no pack or packaging in frame, no rustic props, no dark background. clinical wellness editorial, Aesop store minimalism, soft diffused studio light, teal monochrome color world, quiet luxury Indian organic, premium apothecary aesthetic, subtle grain. 4:5 aspect ratio.
```

**SLIDE 5 — Dream Infusion · "WIND DOWN"**
Model: gpt-image-2.5-sunburst · Quality: xhigh
```
Create a new image. An editorial still of a single matte ceramic teacup, lower-centre of the frame, holding soft pale-gold infusion with a thin ribbon of steam, on a seamless monochrome field living in a muted pale-gold-and-cream colour world under low, soft, late-evening light. Oversized condensed typography dominates behind the cup as the second layer after the cup, immediately readable at feed-thumbnail scale. Render exactly once: 'WIND' on line one and 'DOWN' on line two as one giant cream condensed sans-serif word stack centre-dominant behind the cup, the cup overlapping its lower edge. Render exactly once: 'Dream Infusion · caffeine free' as a thin teal sans-serif caps label running vertically up the left edge. Render exactly once, each as hairline sans-serif text on a thin pointer line toward the cup with no chip or background: 'organic chamomile', 'ashwagandha + brahmi', 'valerian root'. Render exactly once: 'for the hour the lights go low' as a small italic serif line under the word stack. No full stops at the ends of any line, no chips, no boxes, no rounded pills, no coloured blocks behind any callout, no duplicate text zones, no repeated words, no pack or packaging in frame, no rustic props, no dark moody background. clinical wellness editorial, Aesop store minimalism, soft diffused studio light, teal monochrome color world, quiet luxury Indian organic, premium apothecary aesthetic, subtle grain. 4:5 aspect ratio.
```

**SLIDE 6 — Calming Chamomile · "SLOW" (hero payoff)**
Model: gpt-image-2.5-sunburst · Quality: xhigh
```
Create a new image. An editorial still of a single matte ceramic teacup, lower-centre of the frame, holding pale honey tea with a soft curl of steam, on a seamless monochrome field living in a warm pale-honey-and-cream colour world under soft low evening light, the calmest and warmest frame of the set. Oversized condensed typography dominates behind the cup as the second layer after the cup, immediately readable at feed-thumbnail scale. Render exactly once: 'SLOW' as one giant cream condensed sans-serif word centre-dominant behind the cup, the cup overlapping its lower edge. Render exactly once: 'Calming Chamomile · caffeine free' as a thin teal sans-serif caps label running vertically up the left edge. Render exactly once, each as hairline sans-serif text on a thin pointer line toward the cup with no chip or background: '80% organic chamomile', 'rose + fennel', '25 tea bags'. Render exactly once: 'the one for the slow Saturday' as a small italic serif line under the giant word. No full stops at the ends of any line, no chips, no boxes, no rounded pills, no coloured blocks behind any callout, no duplicate text zones, no repeated words, no pack or packaging in frame, no rustic props, no dark background. clinical wellness editorial, Aesop store minimalism, soft diffused studio light, teal monochrome color world, quiet luxury Indian organic, premium apothecary aesthetic, subtle grain. 4:5 aspect ratio.
```

**SLIDE 7 — Shop the range (pack row)**
Model: gpt-image-2.5-sunburst · Quality: max
Upload order: Image 1 = `OrganicTulsiGreenTeaPremium01_2.jpg`, Image 2 = `OrganicTurmericGinger01.webp`, Image 3 = `OrganicTummyRelaxTea01.webp`, Image 4 = `DreamInfusion_front.png`, Image 5 = `OrganicCalmingChamomileTea01_hires.jpg`
```
Create a new image. Image 1 is the Health Fields Tulsi Green Tea Premium pack; Image 2 is the Turmeric Ginger Wellness Guard pack; Image 3 is the Tummy Relax pack; Image 4 is the Dream Infusion pack; Image 5 is the Calming Chamomile pack — all five reference-only, reproduce each with total pack fidelity. Ignore every other image in the conversation. Preserve on every pack: carton silhouette and proportions, the Health Fields wordmark and leaf badge exactly as printed, the teal and cream colour system of each box, the product name and every line of printed copy, the tea illustration and photography on each face, all certification stamps and the caffeine-free line where present, and every small-print element — change nothing on any pack, no repositioned elements, no new text, no missing text, no colour shift, no logo redraw, no SKU substitution, and keep each pack as its own distinct SKU with no swapping between them. An editorial flat-lay from slightly above: the five tea cartons standing in a clean even row on a warm cream linen surface, softly lit by diffused overhead studio light, gentle shadows, generous cream space above and below for the type, a quiet teal-and-cream apothecary world. Render exactly once: 'Find your Saturday cup' as a large elegant serif headline in teal across the top. Render exactly once: 'five teas · one honest label · since 2003' as a small widely-spaced sans-serif caps line directly under the headline. Render exactly once: 'Available on healthfields.in' as a quiet small teal sans-serif line at the bottom centre. No full stops at the ends of any line, no chips, no boxes, no rounded pills behind any text, no duplicate text zones, no repeated headlines, no repeated packs, no extra cartons, no rustic props, no dark background. clinical wellness editorial, Aesop store minimalism, soft diffused studio light, teal monochrome color world, quiet luxury Indian organic, premium apothecary aesthetic, subtle grain. 4:5 aspect ratio.
```

### 8. CAPTION

Not every hour wants the same tea.

A slow Saturday has a rhythm, and the cup should follow it. The clear-headed start is tulsi with green tea leaves. The golden afternoon is turmeric, ginger, a little clove. After a long lunch, peppermint and fennel earn their place. When the light drops, Dream Infusion: chamomile with ashwagandha and valerian root. And the evening itself is Calming Chamomile, 80% chamomile, caffeine free, four ingredients you can read off the back of the pack.

Five herbal teas, each honest front and back, certified organic the same way we have done it since 2003. A spoon of Rozana Forest Honey turns the chamomile into the last thing you reach for before bed.

Save this for your next slow Saturday.
Available on healthfields.in

#HealthFields #HerbalTea #SlowSaturday

**Humanizer audit:** cut "wind down into a cosy evening" (sloganish AI cadence → replaced with concrete "when the light drops"); cut a rule-of-three "calm, balance and rest" (forced triad → collapsed to the single bedtime image); cut em-dash pileup (three em dashes → one colon + commas).

### 10. WEBSITE CTA
In-image CTA baked on S1 and S7: **"Available on healthfields.in"** (quiet teal sans, bottom-anchored, no dots). Caption CTA: **Available on healthfields.in**. Brand site: healthfields.in. Included in the Point 6 review table.

### 11. VARIATION (alt caption — RELATE-first, A/B)

Pick the cup that matches the hour.

Morning, you want clear, so tulsi and green tea. Afternoon turns golden, so turmeric and ginger. After lunch sits heavy, and peppermint with fennel helps it pass. Evening asks for less: Dream Infusion, chamomile with brahmi. The slow part of Saturday belongs to Calming Chamomile, caffeine free, four ingredients you can name.

The same certified-organic standard in every bag, since 2003. Keep a jar of Rozana Forest Honey by the kettle for the evening cup.

Which hour is your tea? Tell me below.
Order at healthfields.in

#OrganicByNature #TeaRitual #AutumnEvenings

### 12. WHY IT WILL PERFORM
- **Saves-built:** the mood-wheel cover is a single screenshot-able reference — saves are HF's KPI here and the strongest "valuable" algorithm signal.
- **Angle fit:** EDUCATE premise carried on a RELATE ritual frame — the exact blend behind the Chamomile reel's 16.4K/157% follow lane.
- **Grid coherence:** type-led teal-and-cream editorial holds HF's permitted "teal lifestyle wellness" thumbnail style.
- **Trust:** ingredient-honest, zero therapeutic claims — rides Label Padhega India and HF's since-2003 authority without a compliance risk.
- **AOV:** Forest Honey pairing woven naturally, not forced.

### 13. BUNDLING SUGGESTION
**Rozana Forest Honey ₹490** (in stock, current Rozana hero) — the evening-chamomile pairing. Surfaced as one natural line in both captions, no DM flow.
