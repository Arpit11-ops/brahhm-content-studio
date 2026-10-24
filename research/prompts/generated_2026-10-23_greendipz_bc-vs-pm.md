# greendipz — Butter Chicken vs Paneer Makhani · Debate Reel Package
**Date:** 2026-10-23 · **Brand:** greendipz · **Handle:** @greendipz · **Website:** biomart.in
**Format:** Reel (hybrid — Google Flow image-to-video clips + Remotion assembly) · 1080×1920, ~40s (5 clips: s1, s2, s3, s4, s7 — s5/s6 rendered but parked)
**Calendar slot:** REEL #47 · RELATE / DEBATE · KPI: Comments + Shares
**Deliverable (FINAL):** `research/prompts/assets/2026-10-23_greendipz_bc-vs-pm/reel_v2.mp4` — 1080×1920, 44.1s, composition `reel-2026-10-23-greendipz-bc-vs-pm`. (v1 `reel.mp4` cut the VO on beats 1–2; v2 re-trims each beat to its full measured VO extent.)

PRE-FLIGHT ✅ Skills read this session: humanizer-main/SKILL.md, social/SKILL.md, copywriting/SKILL.md, copy-editing/SKILL.md, video/SKILL.md, remotion-reels/SKILL.md

> **Calendar note:** the slot read "Rajma + Dal Makhani" but greendipz makes neither SKU. Live catalog on biomart.in has no dal/rajma gravy, and every in-stock greendipz SKU has already appeared in a reel. Puran approved the closest real matchup — **Butter Chicken Gravy vs Paneer Makhani Gravy** (both 370g, deliberate reuse approved 2026-10-23).

---

## Protocol 2 — Product descriptions (live from biomart.in, 2026-10-23)

**greendipz Butter Chicken Gravy 370g** — Authentic butter chicken-style rich and creamy gravy. Made with real ingredients like tomatoes, garlic and spices. No added artificial preservatives, colours or flavours. Smooth texture, mildly spicy buttery taste. 100% vegan & gluten-free. Quick and easy to cook, ready in minutes.

**greendipz Paneer Makhani Gravy 370g** — Rich, creamy, mildly spiced makhani-style gravy. Made with real ingredients like tomatoes, garlic and spices. No added artificial preservatives, colours or flavours. 100% vegan & gluten-free. Quick and easy to prepare, ready in minutes.

## Protocol 3 — Claims audit (build only from KEEP)
| Claim | SKU | Verdict | Action |
|---|---|---|---|
| Butter chicken-STYLE rich & creamy gravy (vegan — no real chicken claimed) | BC | ✅ | KEEP (always "style") |
| Makhani-style rich, creamy, mildly spiced | PM | ✅ | KEEP |
| Made with real ingredients (tomatoes, garlic, spices) | both | ✅ | KEEP |
| No added artificial preservatives / colours / flavours | both | ✅ | KEEP |
| 100% vegan & gluten-free | both | ✅ | KEEP |
| Ready in minutes / quick to cook | both | ✅ | KEEP |
| "Certified Organic" (biomart generic line) | both | ❌ | REMOVE — no organic stamp on either pack |
| Free shipping / Rs.450 price | both | ❌ | REMOVE (Protocol 5) |
| Any health/therapeutic claim | both | ❌ | REMOVE |

KEEP vocabulary that enters the reel: smoky/buttery (BC), creamy/mellow (PM), "just real ingredients", "no artificial colours or preservatives", "ready in minutes", "both vegan".

---

## 1. CONTENT ANGLE
RELATE / DEBATE (flavour-first, greendipz debate energy — drives Comments + Shares)

## 2. IDEA TITLE
"Pick a side" — the Sunday-table argument between butter chicken and paneer makhani, settled by letting viewers fight it out in the comments. Both come from one greendipz jar, so the brand wins either side.

## 3. HOOK
Pick a side

## 4. EXECUTION (hybrid Flow + Remotion build — same process as the Pusht arhar-dal reel)
Google Flow turns four text-free GPT Image 2.5 stills into image-to-video clips, each carrying its own baked VO line + SFX. Remotion does the assembly: stitches/trims to the spoken VO window, lays all debate typography (round labels, VS seam, score), runs a **split-screen face-off** for the "both" beats, ducks a bold music bed under the VO, bakes the biomart.in end-frame, and removes the Google "✦" watermark via ffmpeg `delogo`. ~6 beats, ~38s.

- **Pack fidelity:** both pack-hero shots are built as GPT stills using the **real pack as reference + full preservation clause** (Butter Chicken `15.png`, Paneer Makhani `paneer_makhani_gravy_front.jpg`). Flow only animates gently; it never redraws a label. Food/dish beats reference each pack's on-bowl art so the on-screen dish matches the SKU.
- **Export:** CRF 14, 320k audio, bt709.

## 5. VISUAL DIRECTION
greendipz bold food-editorial / urban street-market world. Canonical palette: Vivid Green `#1FAD10`, Chili Red `#CC2229`, Fresh Blue `#2E7FD4`, Mint Mist `#E9F9E6`, Deep Charcoal `#1A1A1A`. Debate coding: **Team Butter Chicken = chili-red warm side**, **Team Paneer Makhani = green/blue cool side**, VS seam in chili red, CTA domain in vivid green. Fonts (proposed): **Anton** (condensed bold caps — round labels, VS, "PICK A SIDE") + **Inter** (support lines, CTA).

| Beat | Clip source | Reel time | Visual |
|---|---|---|---|
| 1 Hook | Flow s1 | 0.0–4.0s | Two steaming bowls of rich gravy on a dark table, overhead, no packs yet |
| 2 Round 1 — Butter Chicken | Flow s2 | 4.0–11.0s | Butter-chicken-style gravy, cream swirl, ladle lift, glossy (matches BC pack bowl) |
| 3 Round 2 — Paneer Makhani | Flow s3 | 11.0–18.0s | Paneer cubes in makhani gravy, coriander, spoon-through (matches PM pack bowl) |
| 4 Face-off | Flow s4 (both packs) | 18.0–28.0s | Both real packs side-by-side, VS seam, "which side are you" |
| 5 Payoff + CTA | Flow s7 | 28.0–40.0s | Both dishes over basmati side-by-side, bundling line + biomart.in CTA |

Parked (rendered, not used in this cut): s5 (BC plated reveal), s6 (PM plated reveal). Remotion may still run a brief split-screen "one jar either way" card (clips s2 \| s3) as a bridge under the face-off if pacing needs it.

## 6. IN-IMAGE TEXT (Remotion typography — all overlaid, Flow stills are text-free)  ← CONFIRM BEFORE PROMPTS LOCK
| Beat | On-screen text | Style / position |
|---|---|---|
| 1 Hook | "PICK A SIDE" | Anton caps, huge, centre; white with chili-red keyline |
| 2 Round 1 | eyebrow "TEAM BUTTER CHICKEN" / line "Smoky and buttery" | Anton caps eyebrow (chili red), Inter 600 sub (white), lower third |
| 3 Round 2 | eyebrow "TEAM PANEER MAKHANI" / line "Creamy and mellow" | Anton caps eyebrow (vivid green), Inter 600 sub (white), lower third |
| 4 Face-off | centre "VS"; labels "Butter Chicken" (L) / "Paneer Makhani" (R); prompt "Which side are you? Tell us in the comments" | Anton "VS" huge chili red; Inter 600 pack labels; Inter 500 comment prompt above safe zone |
| 5 Payoff + CTA | "One jar, either way" / "Shop now on biomart.in" | Anton line + Inter 700 CTA; domain in vivid green `#1FAD10`; bottom-anchored above IG safe zone |

NO DOTS rule applied to every on-image line (middot `·` separators allowed). Website CTA baked bottom-anchored above IG safe zone.

## 7. STILL + FLOW BRIEFS (LOCKED — text-free stills, all on-screen text is Remotion)

**Models/quality:** s1–s3 → `gpt-image-2.5-flare` / `high`. s4 (multi-pack, fidelity-critical) → `gpt-image-2.5-sunburst` / `max`.
**Pack refs:** BC = `remotion/public/reels/2026-10-23_greendipz_bc-vs-pm/packs/butter-chicken-front.png`; PM = `.../packs/paneer-makhani-front.jpg`.

### Still s1 — Hook (two bowls)
Create a new image. Image 1 is the greendipz Butter Chicken Gravy pack and Image 2 is the greendipz Paneer Makhani Gravy pack — both reference-only and only for the DISH shown in each pack's bowl artwork; match the two cooked gravies to those dishes. Do not render either pack, label, logo or any packaging in this image. Ignore every other image in the conversation. Overhead flat-lay shot of two generous ceramic bowls of rich Indian gravy sitting side by side on a dark charcoal slate table, shot from directly above, steam rising from both. Left bowl is a deep red-orange butter-chicken-style makhani gravy with a glossy surface and a single swirl of cream; right bowl is a warm golden paneer makhani gravy with soft paneer cubes and chopped coriander. Bold food-editorial lighting, cinematic food-forward key light raking across the steam, high-saturation restaurant-at-home mood, moody charcoal background with deep shadows between the bowls. Fresh coriander sprigs and a scatter of cracked black pepper around the rims, a tiny oil sheen catching the light, the two bowls balanced symmetrically with a clear vertical gap of negative space running down the centre of the frame and clean empty space in the dead centre for a headline. No text, no lettering, no packaging, no jars, no labels, no logos, no hands, no cutlery, no duplicate bowls, no repeated elements. bold food editorial, urban street-market energy, restaurant-at-home aesthetic, high-saturation cuisine photography, cinematic food-forward lighting, vibrant flavour world. Vertical 9:16 format.

### Still s2 — Round 1 Butter Chicken
Create a new image. Image 1 is the greendipz Butter Chicken Gravy pack — reference-only and only for the DISH shown in the pack's bowl artwork; match the cooked gravy, its colour and the pieces in it to that bowl. Do not render the pack, label, logo or any packaging in this image. Ignore every other image in the conversation. Close-up hero shot of a butter-chicken-style makhani gravy in a dark bowl, a steel ladle lifting a thick glossy spoonful just above the surface, a ribbon of cream being swirled across the top. Deep red-orange restaurant-rich gravy, visible spice flecks and a buttery sheen, steam curling upward. Bold food-editorial lighting with a warm cinematic key light and chili-red warmth bleeding into the dark background, high-saturation and appetising. Foreground gravy sharp and detailed with the ladle drip caught mid-fall, background melting into deep warm shadow, a few coriander leaves and a smear of gravy on the bowl rim for realism, generous clean dark negative space across the lower third of the frame for a caption. No text, no lettering, no packaging, no jar, no label, no logo, no hands beyond the ladle, no duplicate bowls, no repeated elements. bold food editorial, urban street-market energy, restaurant-at-home aesthetic, high-saturation cuisine photography, cinematic food-forward lighting, vibrant flavour world. Vertical 9:16 format.

### Still s3 — Round 2 Paneer Makhani
Create a new image. Image 1 is the greendipz Paneer Makhani Gravy pack — reference-only and only for the DISH shown in the pack's bowl artwork; match the cooked gravy, its colour and the paneer cubes to that bowl. Do not render the pack, label, logo or any packaging in this image. Ignore every other image in the conversation. Close-up hero shot of a paneer makhani gravy in a pale ceramic bowl, a spoon drawing slowly through soft golden gravy and lifting a cube of paneer coated in sauce. Creamy warm-orange mellow makhani gravy, soft paneer cubes, a swirl of cream and chopped coriander on top, gentle steam. Bold food-editorial lighting with a soft diffused warm key and a cool green-fresh accent in the background, high-saturation yet calmer and creamier than a fiery gravy, restaurant-at-home mood. Foreground paneer cubes sharp with visible char marks and sauce cling, background softly blurred, a coriander sprig at the edge, clean negative space across the lower third of the frame for a caption. No text, no lettering, no packaging, no jar, no label, no logo, no hands beyond the spoon, no duplicate bowls, no repeated elements. bold food editorial, urban street-market energy, restaurant-at-home aesthetic, high-saturation cuisine photography, cinematic food-forward lighting, vibrant flavour world. Vertical 9:16 format.

### Still s4 — Face-off (BOTH real packs, preservation)
Create a new image. Image 1 is the greendipz Butter Chicken Gravy pack and Image 2 is the greendipz Paneer Makhani Gravy pack — both reference-only, reproduce each with total pack fidelity. Ignore every other image in the conversation. Preserve on the Butter Chicken pack (Image 1): the clear glass jar silhouette and gold metal lid, the peach-salmon label ground colour, the greendipz green speech-bubble wordmark and badge exactly as printed, the dark green title block with its printed words, the bowl-of-butter-chicken photograph with its cream swirl, the garlic, coriander, red-onion and basil illustrations, the '100% VEGAN' leaf badge and 'GLUTEN FREE' badge, the dark no-additives block, the 'JUST REAL INGREDIENTS' side text, and every small-print element. Preserve on the Paneer Makhani pack (Image 2): the clear glass jar silhouette and gold metal lid, the pink label ground colour, the greendipz green speech-bubble wordmark and badge exactly as printed, the navy title block with its printed words, the bowl-of-paneer-makhani photograph, the garlic, onion, coriander and basil illustrations, the '100% VEGAN' and 'GLUTEN FREE' badges, the dark no-additives block, the 'JUST REAL INGREDIENTS' side text, and every small-print element. Change nothing on either pack — no repositioned elements, no new text, no missing text, no colour shift, no logo redraw, no illustration redraw, no SKU substitution. Editorial product face-off shot of the two greendipz gravy jars standing upright side by side, the Butter Chicken jar on the left and the Paneer Makhani jar on the right, a clear vertical channel of empty space between them down the centre of the frame. Dark charcoal studio surface with a soft reflection under each jar, a dramatic split lighting world — warm chili-red glow washing the left jar, a cooler fresh-green glow washing the right jar, the two colours meeting in the dark seam down the middle. Both labels fully lit, flat, sharp and completely legible with zero shadow across the label faces, a few loose red chillies and garlic cloves low on the left and a sprig of coriander with a paneer cube low on the right, all well below the jars. Clean empty negative space across the top of the frame and across the bottom strip for headings and a website line. No extra jars, no duplicate packs, no added text, no new logos, no duplicate labels, no SKU swap on either pack, no warped or distorted labels. bold food editorial, urban street-market energy, restaurant-at-home aesthetic, high-saturation cuisine photography, cinematic food-forward lighting, vibrant flavour world. Vertical 9:16 format.

### Still s5 — Round 1 reveal (Butter Chicken plated)
Create a new image. Image 1 is the greendipz Butter Chicken Gravy pack — reference-only and only for the DISH shown in the pack's bowl artwork; match the cooked gravy, its colour and the pieces in it to that bowl. Do not render the pack, label, logo or any packaging in this image. Ignore every other image in the conversation. Appetising three-quarter hero shot of a finished butter-chicken-style makhani dish plated in a dark ceramic bowl, a spoon lifting a glossy coated piece dripping rich gravy, a swirl of cream on top and a scatter of fresh coriander, a few pieces of warm naan and a small mound of steamed basmati resting beside the bowl just out of focus. Deep red-orange restaurant-rich gravy with a buttery sheen, gentle steam rising. Bold food-editorial lighting with a warm cinematic key and chili-red warmth bleeding into the dark background, high-saturation and mouth-watering. Foreground dish sharp and detailed, background melting into deep warm shadow, generous clean dark negative space across the lower third of the frame for a caption. No text, no lettering, no packaging, no jar, no label, no logo, no hands beyond the spoon, no duplicate bowls, no repeated elements. bold food editorial, urban street-market energy, restaurant-at-home aesthetic, high-saturation cuisine photography, cinematic food-forward lighting, vibrant flavour world. Vertical 9:16 format.

### Still s6 — Round 2 reveal (Paneer Makhani plated)
Create a new image. Image 1 is the greendipz Paneer Makhani Gravy pack — reference-only and only for the DISH shown in the pack's bowl artwork; match the cooked gravy, its colour and the paneer cubes to that bowl. Do not render the pack, label, logo or any packaging in this image. Ignore every other image in the conversation. Appetising three-quarter hero shot of a finished paneer makhani dish plated in a pale ceramic bowl, a spoon lifting a soft paneer cube coated in creamy golden gravy, a swirl of cream and fresh coriander on top, a few pieces of warm naan and a small mound of steamed basmati resting beside the bowl just out of focus. Creamy warm-orange mellow makhani gravy, soft paneer cubes with light char, gentle steam rising. Bold food-editorial lighting with a soft diffused warm key and a cool fresh-green accent in the background, high-saturation yet calm and creamy, restaurant-at-home mood. Foreground dish sharp and detailed, background softly blurred, generous clean negative space across the lower third of the frame for a caption. No text, no lettering, no packaging, no jar, no label, no logo, no hands beyond the spoon, no duplicate bowls, no repeated elements. bold food editorial, urban street-market energy, restaurant-at-home aesthetic, high-saturation cuisine photography, cinematic food-forward lighting, vibrant flavour world. Vertical 9:16 format.

### Still s7 — Payoff (both dishes over basmati)
Create a new image. Image 1 is the greendipz Butter Chicken Gravy pack and Image 2 is the greendipz Paneer Makhani Gravy pack — both reference-only and only for the DISHES shown in each pack's bowl artwork; match the two cooked gravies to those dishes. Do not render either pack, label, logo or any packaging in this image. Ignore every other image in the conversation. Overhead flat-lay shot of two plated servings side by side on a dark charcoal slate table, each with a neat mound of steamed basmati rice and a bowl of gravy, steam rising from both. Left serving is the deep red-orange butter-chicken-style makhani with a cream swirl; right serving is the creamy golden paneer makhani with soft paneer cubes and coriander. A fork and spoon rest neatly between them, fresh coriander and a wedge of lemon as garnish. Bold food-editorial lighting, cinematic food-forward key light raking across the steam, high-saturation restaurant-at-home mood, moody charcoal background. The two servings balanced symmetrically with a clear vertical channel of negative space running down the centre of the frame and clean empty space across the top and across the bottom strip for a heading and a website line. No text, no lettering, no packaging, no jars, no labels, no logos, no hands, no duplicate plates, no repeated elements. bold food editorial, urban street-market energy, restaurant-at-home aesthetic, high-saturation cuisine photography, cinematic food-forward lighting, vibrant flavour world. Vertical 9:16 format.

### Flow clip briefs (image-to-video, ~10s each; first frame = the still; Remotion trims to the VO window)
VO is English and the dominant audio channel on every clip. Cameras stay gentle so labels never warp. CTA (`Pick yours on biomart.in`) is the last spoken line, on clip s7.

- **Clip s1 (Hook)** — First frame: still s1. Motion: steam rises from both bowls, a slow drift; camera very slow push-in toward the centre gap, stopping before the bowls. SFX: soft kitchen ambient + a low sizzle. VO: "One table, two gravies. You have to pick a side."
- **Clip s2 (BC cook)** — First frame: still s2. Motion: the ladle finishes lifting, one glossy drip falls, cream swirl spreads; camera locked off with a tiny handheld breath. SFX: thick bubbling + a gentle pour. VO: "Team Butter Chicken. Smoky, buttery, restaurant-rich."
- **Clip s3 (PM cook)** — First frame: still s3. Motion: the spoon draws through the gravy and lifts a paneer cube, steam curls; camera locked off, slow. SFX: soft simmer + a spoon clink. VO: "Team Paneer Makhani. Creamy, mellow, pure comfort."
- **Clip s4 (Face-off)** — First frame: still s4. Motion: the red and green glows pulse up gently and settle, reflection shimmer; camera locked off (labels stay sharp and flat, never pushed into). SFX: a soft rising swell. VO: "Both from one greendipz jar. So which side are you — tell us below."
- **Clip s7 (Payoff + CTA)** — First frame: still s7. Motion: steam drifts over both plates, a slow settle; camera very slow push-in toward the centre, stopping before the plates. SFX: warm ambient that resolves. VO (CTA last): "Either way, spoon it over hot basmati. Pick yours on biomart.in."

Parked, not in this cut: Clip s5 (BC plated reveal, VO "This side eats like a restaurant") and Clip s6 (PM plated reveal, VO "This side eats like home"). Optional Remotion bridge card "ONE JAR, EITHER WAY" (split-screen of clips s2 | s3) runs on music only — no VO — if the face-off needs a lead-in.

## 8. CAPTION
Humanizer audit: cut the cliché "an argument that never ends" (→ concrete "the same fight starts at the table"), cut the rule-of-three "both / both / both" cadence (→ collapsed to one "Both pour out of a greendipz jar"), cut a triadic adjective stack "bold, smoky, buttery" (→ two beats, "smoky and buttery").

Sunday lunch, and the same fight starts at the table. Butter chicken or paneer makhani.

One side wants it smoky and buttery. The other won't give up creamy and mellow. Both pour out of a greendipz jar, just real ingredients, no artificial colours or preservatives, ready in minutes.

We're done refereeing. Which side are you on?

Spoon it over hot basmati and you'll be arguing again by next Sunday.

Shop now on biomart.in

#greendipz #RestaurantAtHome #PickASide

## 10. WEBSITE CTA
In-image: "Shop now on biomart.in" (baked end-frame, quiet Inter, vivid-green domain, no dot). Caption CTA: "Shop now on biomart.in". Brand website: biomart.in (greendipz routes to biomart.in). ManyChat retired — no comment/DM triggers.

## 11. VARIATION (sharper, more playful)
There are two kinds of people at a North Indian table.

The butter chicken loyalists, who want it deep and smoky. The paneer makhani camp, who want it soft and creamy. greendipz makes both, same clean label, same real ingredients, same five minutes on the stove.

Pick a side in the comments. We'll keep score.

Shop now on biomart.in

#greendipz #WeekendCooking #ButterChickenVsPaneer

## 12. WHY IT WILL PERFORM
A "pick a side" debate is engineered for the two metrics this slot targets: it asks for a comment (which team are you) and begs to be sent to the friend on the other side, so Comments + Shares both lift. greendipz is a 348-follower account, where the algorithm rewards genuine, reaction-driving content over polish, and debate is the brand's proven register (the earlier Team Kung Pao / Team Chilli hook). Flavour-first framing keeps it claim-safe — no health talk, just smoky vs creamy — and whichever side a viewer picks, the brand already won, because both gravies are greendipz. Real-pack face-off + legible labels build trust; one website CTA, spoken last and baked on the end frame.

## 13. BUNDLING SUGGESTION
Basmati rice (sold on biomart.in — e.g. Pusht White Basmati) — the natural plate under either gravy, surfaced as one soft caption line ("spoon it over hot basmati") rather than a hard pitch. Logical AOV lift since gravy buyers buy rice.

---

## Production assets (staged)
```
remotion/public/reels/2026-10-23_greendipz_bc-vs-pm/
  packs/butter-chicken-front.png          # real BC pack (from storage 15.png)
  packs/paneer-makhani-front.jpg          # real PM pack
  packs/paneer-makhani-front-cutout.png   # reusable cut-out from Oct-18 reel
  clips/                                   # Flow clips land here (Puran generates)
  audio/                                   # music bed + SFX
research/prompts/assets/2026-10-23_greendipz_bc-vs-pm/   # stills + final reel.mp4
```
Composition id (planned): `reel-2026-10-23-greendipz-bc-vs-pm` · 1080×1920 · 30fps
