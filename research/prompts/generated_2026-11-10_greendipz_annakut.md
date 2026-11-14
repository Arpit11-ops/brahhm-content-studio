# greendipz — Annakut Reel (Govardhan Puja, Nov 10 2026)
**Reel #58 · CRAFT-REVEAL · RELATE · Flow (image-to-video) → Remotion assembly**
Folder slug: `2026-11-10_greendipz_annakut` · Format 1080×1920, 30fps, ~33s · CTA → biomart.in

> PRE-FLIGHT ✅ Skills read this session: humanizer, social, copywriting, copy-editing, video, remotion-reels (+ gpt-image-2, codex-image-gen for stills).

---

## 1. CONTENT ANGLE
CRAFT-REVEAL · RELATE. The festive "mountain of food" built from one shelf, no all-day cooking.

## 2. IDEA TITLE
"Annakut means a mountain of food" — a seven-bowl festive spread that comes off one greendipz shelf.

## 3. HOOK (<8 words)
"Annakut means a mountain of food" (baked as live Remotion type + spoken, first 2s).

## 4. EXECUTION (Flow → Remotion)
Flash of the full abundant spread → cut to the empty festive table → seven dishes land one by one with a running 1/7→7/7 counter and dish-name reveals synced to the voiceover → pull back to the full "mountain" → quiet CTA card with the real jar line-up. Stills are clean food/pack scenes (no baked text); Google Flow animates each into a 3s motion clip; Remotion assembles all typography, counter, petals/bokeh/steam overlays, VO sync, music and the CTA. **No per-beat scale bumps on the packs/bowls — sync by cuts, VO and text only** ([[feedback_no_beat_pulse_on_packs]]).

## FESTIVAL / COMPLIANCE NOTES
- Framed as abundance / "a mountain of food," **not** as puja prasad/bhog. Respectful, true to greendipz (flavour-first, restaurant-at-home).
- **Veg-only lineup** (Annakut-appropriate). Butter Chicken excluded. Rogan Josh **out of stock** (catalog `in_stock:false`, ₹0) → swapped to **Salsa Mexicana**.
- Deliberate SKU reuse across the whole lineup (all in-stock greendipz SKUs already used in prior reels) — Puran approved this build.
- Protocol 3: stills carry no baked text; VO/on-screen copy is dish names + "no all-day cooking" + "one shelf" — no health/therapeutic claims. Protocol 5: no price/offer anywhere (catalog prices logged internally only).
- Protocol 4: greendipz lowercase; CTA → biomart.in; never lead with veg framing (veg is background reason for the lineup).

## 5. THE 7 GRAVIES (reveal order → hero last)
1. Salsa Mexicana (fresh starter + nachos) · 2. Schezwan · 3. Manchurian · 4. Kung Pao · 5. Chili Gravy · 6. Biryani Gravy (veg biryani) · 7. **Paneer Makhani (hero)**

## 6. STILLS MANIFEST (`research/prompts/assets/2026-11-10_greendipz_annakut/stills/`)
Clean scenes, NO baked text. Each beat still = dish bowl + real jar (baked from pack ref, `/packs/`).
- `hook_spread.png` / `hook_spread_v2.png` (biryani→veg edit) — hook flash + payoff
- `empty_table.png` — reset beat
- `beat_salsa / beat_schezwan / beat_manchurian / beat_kungpao / beat_chili / beat_biryani / beat_paneer .png`
- Overlay assets (on black, for Remotion blend/key): `asset_petals.png` (key→alpha, drifting petals), `asset_bokeh.png` (screen), `asset_sparkle.png` (screen), `asset_steam.png` (screen)
- CTA jar line-up: Remotion-composited from real pack cut-outs (run `tools/cutout.py --method white` on the 7 `/packs/*.jpg`).

## 7. STILL PROMPTS
Locked Protocol-6 prose prompts live in scratchpad `*_prompt.txt`; rendered via codex-image-gen (binary now at `~/.vscode/extensions/openai.chatgpt-*/bin/windows-x86_64/codex.exe`, see [[codex-binary-moved-to-vscode-ext]]). gpt-image-2.5, pack ref per beat, preservation clause + "no SKU swap".

## 8. CAPTION (plain text; ends with website CTA)
Humanizer audit: cut "skip the all-day cooking — not the spread" (em dash + tailing negation → "fill it without cooking all day"); cut "one shelf —" em dash (→ colon); cut slogan-y "restaurant-level spread without the effort" (generic positive → concrete "they think you started at dawn").

Govardhan means a table that never ends.
This year you can fill it without cooking all day.
Seven greendipz jars, seven dishes, one shelf: paneer makhani, a biryani, manchurian, schezwan, kung pao, chilli, and a fresh salsa with nachos. Open, heat, plate. By the time the guests sit down, they think you started at dawn.
Which one hits your Annakut table first? 🪔
Order at biomart.in

#greendipz #RestaurantAtHome #GovardhanPuja

## 10. WEBSITE CTA
In-image (Remotion end card): `Order at biomart.in` — quiet cream type, bottom-anchored, NO DOTS. Spoken as the last VO line. Domain: biomart.in (greendipz).

## 11. VARIATION (alt caption, different angle)
One shelf. Seven cuisines worth of dinner.
Paneer makhani for the aunties, schezwan and manchurian for the kids, kung pao and chilli for the cousins who want it hot, salsa and nachos for the ones who are "just snacking". Govardhan feeds everyone, and so does one greendipz shelf. No one needs to know it took twenty minutes.
Tag whoever's hosting this year.
Order at biomart.in

#greendipz #BoldFlavours #Annakut

## 12. WHY IT WILL PERFORM
Festival-timed (Govardhan/Annakut) + a save-and-send utility ("fill the table without cooking") + a satisfying build/reveal mechanic with a counter = saves + shares. The "mountain of food" hook ties to the festival's real meaning without claiming prasad. Hero-last ordering lands the paneer makhani as the payoff.

## 13. BUNDLING (soft, in-caption)
The lineup itself is the cross-sell (7 SKUs, one biomart.in cart). Natural pairing line available: "one cart, the whole table."

---

## VOICEOVER SCRIPT (Kokoro, English, af_heart; CTA last)
`vo.json` lines, reveals synced to word timings:
1. "Annakut means a mountain of food"
2. "and this year you can fill the table without cooking all day"
3. "salsa … schezwan … manchurian … kung pao … chilli … a biryani … and paneer makhani" (each name reveals its bowl + counter tick)
4. "seven dishes, one shelf"
5. "greendipz — order at biomart dot in"

Pronunciation to verify ([[kokoro-hindi-phonemes]]): "Annakut", "schezwan", "kung pao", "paneer", "biomart". Audition af_heart vs am_michael.

---

## REMOTION BUILD PLAN
**Comp:** `reel-2026-11-10-greendipz-annakut`, 1080×1920, 30fps. Code `remotion/src/reels/2026-11-10_greendipz_annakut/`, assets `remotion/public/reels/2026-11-10_greendipz_annakut/` (clips/, packs/, audio/, vo/, overlays/). Register in `Root.tsx` under Folder "Reels".

**Scene timeline (~33s / 990f):**
| # | Beat | t (s) | Footage | Live Remotion layer |
|---|---|---|---|---|
| 1 | Hook | 0–3 | Flow push-in on `hook_spread_v2` | "ANNAKUT" giant → "means a mountain of food"; bokeh screen; VO1 |
| 2 | Reset | 3–4.5 | Flow slow push on `empty_table` | "no all-day cooking" small; VO2 start |
| 3–9 | 7 beats | 4.5–26 | Flow clip per `beat_*` (pour/steam/push) | dish name reveal + `x/7` counter + sparkle tick + petal drift; VO3 list |
| 10 | Payoff | 26–30 | Flow pull-back on `hook_spread_v2` | "SEVEN DISHES / ONE SHELF"; bokeh; VO4 |
| 11 | CTA | 30–33 | Remotion end card | 7 jar cut-outs line-up on greendipz-green field + "Order at biomart.in"; VO5 |

Beat order 3–9: salsa, schezwan, manchurian, kung pao, chili, biryani, paneer (hero last). Minimum 2s / max 5s per beat.

**Type:** Anton (headlines) + Inter (support) via `@remotion/google-fonts` (matches prior greendipz reels). Colours: vivid green `#1FAD10`, chili red `#CC2229`, cream `#E9F9E6`. Counter = cream numerals, small, top-safe. Keep text out of bottom ~20% / top ~10% / right ~12%.

**Motion rules:** animate only via `useCurrentFrame()` + `interpolate()`/`Easing`. Petals = keyed `asset_petals` drifting (slow y-translate + rotate + opacity), lightest touch. Bokeh/sparkle/steam = `asset_*` screen-blended. No scale-pulse on bowls/jars.

**Audio:** Kokoro VO (dominant), Pixabay festive instrumental bed (ask Puran before download; duck to ~0.2 under VO), target −14..−16 LUFS.

**CTA cut-outs:** `cd remotion && .tts/Scripts/python tools/cutout.py "<pack>.jpg" --method white --out public/reels/2026-11-10_greendipz_annakut/packs` for all 7; inspect on dark bg before use.

---

## FLOW (image-to-video) PLAN
Per still → Google Flow i2v, ~3s each, download to `public/reels/2026-11-10_greendipz_annakut/clips/`. One camera move + one food motion per clip; **jar label stays sharp and unwarped, bowl/dish identical, no new objects, no text.** Per-still Flow prompts: **finalized after still inspection** (below, filled once the batch renders).

### Flow prompts — FINAL (one per still; ~3s, 9:16; Puran runs these in Google Flow, downloads clips to `clips/`)
All stills inspected and approved — no regens. Each prompt = motion + camera + a "keep" clause locking the jar label and composition.

**hook (`hook_spread_v2`)** — "Slow cinematic push-in over a lavish festive food spread. Thin wisps of steam rise and drift from the hot bowls, the diya flames flicker gently, a couple of marigold petals settle. Camera eases in slowly and steadily. Keep every dish, bowl and the arrangement exactly as in the image — no new food, no hands, no text, no warping. 3s, 9:16."

**reset (`empty_table`)** — "Very slow push-in across an empty festive table set with a brass thali. The diya and lamp flames flicker softly, a single marigold petal drifts down and lands. Calm, anticipatory. Keep the table, thali, runner and props exactly as in the image — no food appears, no hands, no text. 3s, 9:16."

**beat_salsa** — "Slow gentle push-in on the fresh salsa and nacho chips; the salsa glistens, flecks of coriander settle, a marigold petal drifts past, diya flames flicker behind. Keep the greendipz Salsa Mexicana jar label sharp, flat and unwarped and the bowl identical — no hands, no new food, no text. 3s, 9:16."

**beat_schezwan / beat_manchurian / beat_kungpao / beat_chili** (hot gravies, same recipe) — "Slow push-in on the [dish]; steam rises and curls upward, the glossy sauce shimmers and a gentle simmer ripples the surface, diya flames flicker behind, a marigold petal drifts past. Keep the greendipz [SKU] jar label sharp, flat and unwarped and the bowl and dish identical — no hands, no new objects, no text, no label distortion. 3s, 9:16." (Optional variety: for manchurian, "a spoon gently lifts one dumpling and the sauce strings back into the bowl" — only if a clean handless lift is possible.)

**beat_biryani** — "Slow push-in on the vegetable biryani; steam curls up from the hot rice, saffron strands and fried onions catch the light, a marigold petal drifts past, diya flames behind. Keep the greendipz Biryani Gravy jar label sharp and unwarped and the brass bowl and dish identical — no hands, no meat, no new food, no text. 3s, 9:16."

**beat_paneer (hero)** — "Slow cinematic push-in on the paneer makhani — thick steam curls up richly, the cream swirl glistens and the gravy gently simmers, a marigold petal drifts past, diya flames glow behind. Make this one lush; it is the hero beat. Keep the greendipz Paneer Makhani jar label sharp and unwarped and the bowl identical — no hands, no new food, no text. 3–4s, 9:16."

**payoff (`hook_spread_v2`, second clip)** — "Slow cinematic pull-back revealing the full festive spread, steam drifting across all the bowls, diya flames flickering, a few petals falling. Keep all dishes and the arrangement identical — no new food, no hands, no text. 3–4s, 9:16."

> Flow has no create-capable MCP here (the Motion connector is read-only), so Puran runs these in the Flow web UI. Alternatively, any beat can fall back to a Remotion-only Ken-Burns push on the still + screen-blended `asset_steam` if a Flow clip isn't wanted.

---

## STATUS
- [x] Pre-flight, descriptions, claims audit, pack refs (7 downloaded)
- [x] Look-dev stills approved (hook_spread, beat_paneer) — world locked
- [x] Batch render: 6 beats + empty_table + 4 overlay assets + biryani veg-edit — all OK
- [x] Inspect batch — all 14 stills/assets approved, no regens
- [x] Finalise per-still Flow prompts (above)
- [x] Built Remotion comp (src/reels/2026-11-10_greendipz_annakut) — Anton/Inter type, 1→7 counter, petal/bokeh/sparkle overlays
- [x] VO = Gemini Sulafat (one narration via tools/gemini_tts_annakut_narration.py, sliced with align_vo) — per-line Kokoro failed on Puran's switch to Gemini; per-line Gemini hit 429, narration+slice worked
- [x] Flow clips muted (they carried AAC audio), re-rendered — 28.9s, −14 LUFS
- [x] Delivered VO cut → research/prompts/assets/2026-11-10_greendipz_annakut/reel.mp4
- [x] Added festive music bed (Pixabay "Indian Festive" / JonasBlakewood, reused from Nov 7 reel, no attribution) ducked to 0.14 under VO; final render −14.8 LUFS, delivered as reel.mp4
- [x] Logged 7 SKUs to KNOWN USED REEL PRODUCTS
- [ ] Add Paneer Makhani etc. to KNOWN USED REEL PRODUCTS (note: several already listed as prior reuse)
