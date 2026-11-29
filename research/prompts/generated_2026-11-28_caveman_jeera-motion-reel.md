# Caveman Bakkit Jeera Millet Cookies — "Chai's new plus-one" studio-commercial motion reel
Date: 2026-11-28 · Format: Reel 9:16, ~22.8s · Build: Codex photo plates + pure Remotion assembly
Assets: `research/prompts/assets/2026-11-28_caveman_jeera-motion-reel/` · Code: `remotion/src/reels/2026-11-28_caveman_jeera-motion/`
Product: Caveman Bakkit Jeera Millet Cookies · caveman.co.in/products/jeera-cookies · live ₹50, in stock (price NOT used anywhere — Protocol 5)
Pack image: `C:\Users\arpit\Documents\storage\arpan organic\caveman\bakkit-jeera-cookies.webp` (white-key cut-out; the u2net cut-out deleted the black band and was rejected)

## PROTOCOL 3 — CLAIMS AUDIT (source: live caveman.co.in page, which beats the thinner biomart.in listing)
| Claim | Source | Verdict | Action |
|---|---|---|---|
| Certified organic ingredients | caveman.co.in | ✅ | KEEP |
| Sorghum millet · jeera · honey · black salt | caveman.co.in | ✅ | KEEP |
| Savoury-sweet, warm cumin + subtle honey, crunchy | caveman.co.in | ✅ | KEEP |
| Match for chai or coffee; office breaks, travel, lunch | caveman.co.in | ✅ | KEEP |
| No artificial flavours, colours or preservatives | caveman.co.in | ✅ | KEEP |
| "Pour the chai, open the pack, and let the jeera do its thing" | caveman.co.in (brand line) | ✅ | KEEP |
| "Unforgettable", "delicious" | caveman.co.in | ❌ | REMOVE (fluff / banned word) |
| Fibre, protein, minerals, digestion, energy, antioxidant, "nourishing", "light on the stomach" | biomart.in | ❌ | REMOVE (health / therapeutic / nutrient claims) |
| "Naturally sweetened", "alternative to refined flour" | biomart.in | ❌ | REMOVE (no ingredient list to verify) |
| Gluten-free | — | ❌ | NOT CLAIMED (not on pack or listing) |

## 1. CONTENT ANGLE
RELATE

## 2. IDEA TITLE
Chai's new plus-one — 4:30 pm, the chai is poured, the biscuit isn't there yet

## 3. HOOK
4:30 PM (on screen, over a cookie snapping mid-air) · VO "Four thirty. Chai's on."

## 4. EXECUTION (Remotion, not Grok)
Six text-free photo plates rendered with Codex (GPT Image 2.5) in one studio world: deep Cave Red set, hard four-pane window-light shadow, the word JEERA embossed red-on-red in the wall. Everything else is code:
1. 0–2.6s — cookie snaps mid-air: impact punch-in 1.16→1.03 with a 10-frame camera shake, a seeded burst of crumbs + cumin seeds with gravity and lens-close blurred crumbs, "4:30 PM" rises out of a clip mask. Whoosh SFX. Light-leak overlay into the cut.
2. 2.6–6.1s — chai alone on a red plinth (re-rendered once: v1 had cookies beside it, which killed the joke), slow pull-back, "THE CHAI'S READY" then "THE BISCUIT ISN'T" spring-pops on the spoken "The…", ISN'T in honey gold, pop SFX.
3. 6.1–8.7s — empty set; four cookie cut-outs spring up from below into a loose levitating column, bob and counter-rotate, back cookie softened, cumin seeds drifting; "SORGHUM MILLET" / "JEERA". Light leak into the cut.
4. 8.7–11.8s — honey ring around a floating cookie, slow push + 1.2° roll, black-salt crystals falling; "HONEY · BLACK SALT" word-by-word.
5. 11.8–15.0s — "BAKKIT / JEERA" rises, the REAL pack cut-out drops onto the cookie stack with motion blur (HtmlInCanvasMotionBlur, 10 samples) and a spring bounce, plate shake + thump on landing, two cookies drift past. Light leak into the cut.
6. 15.0–22.8s — chai-dunk splash plate; pack slides in lower-left; "LET THE JEERA / DO ITS THING" on the spoken "let"; "Shop now on caveman.co.in" fades up on the spoken CTA and holds.
Global: film grain (noise effect, overlay blend) + vignette; music ducked to 0.16 under speech, 0.42 between, faded out over the last second. Timeline is sized from the VO line durations, so a new VO take re-times the reel.

## 5. VISUAL DIRECTION
Reference shortlist (`reference_shortlist.jpg`): #38 hard window-light shadow on red, #16 product over giant type, #01 mid-air cookie break, #39 tonal embossed type, #27 levitating stack, #17 cookies around a splash glass. Storyboard v2 approved (v1 A/B/C rejected as flat/unprofessional). Fonts: Anton (display, cream #F7EBD9 / honey #F2B544) + Inter 600 (CTA). Pack fidelity: real catalogue photo, uniform scale only, label never covered.

## 6. ON-SCREEN TEXT (live Remotion type — NO DOTS, all inside IG safe zones)
| Beat | Text | Style | Position |
|---|---|---|---|
| 1 | 4:30 PM | Anton 270, cream | top, centred |
| 2 | THE CHAI'S READY / THE BISCUIT ISN'T | Anton 132, cream + "ISN'T" honey | top, centred |
| 3 | SORGHUM MILLET / JEERA | Anton 118, cream / honey | lower third |
| 4 | HONEY · BLACK SALT | Anton 112, cream, honey middot | lower third |
| 5 | BAKKIT / JEERA | Anton 210, cream / honey | top, behind the pack |
| 6 | LET THE JEERA / DO ITS THING | Anton 124, cream / honey | top |
| 6 | Shop now on caveman.co.in | Inter 600 46, cream | above the IG caption zone |

## 7. IMAGE PROMPTS
Plates have no baked text other than the tonal JEERA wall, so they live as prompt files rather than a single Point 7 prompt: `plate1–6` + `cookie` prompts in the asset folder (`plates_prompts/`). Storyboard prompts: `storyboard_A/B/C_prompt.txt`, `storyboard_v2_prompt.txt`.

## VOICEOVER (Gemini Sulafat, one take via `tools/gemini_tts_jeera.py`, cut with `tools/manual_vo_cut.py`)
Four thirty. Chai's on. / The chai's ready. The biscuit isn't. / Sorghum millet and jeera. / A little honey. A pinch of black salt. / Savoury up front. Sweet at the finish. / Pour the chai, open the pack, and let the jeera do its thing. / Caveman dot co dot in.
(align_vo.py failed — Whisper small.en hears "jeera" as "gee rah" and splits it — so the take was hand-cut at the six measured boundary silences.)

## 8. CAPTION
Humanizer audit: cut "the perfect partner for your evening chai" (generic promotional cadence → replaced with the specific "4:30 pm" moment), cut "savoury, sweet and satisfyingly crunchy" (rule-of-three adjective stack → "savoury first, sweet at the finish"), cut "holds up to a proper dunk" (an unverified performance claim dressed as a benefit → removed outright).

4:30 pm. The chai's already poured.

Bakkit Jeera is the cookie for that exact minute. Sorghum millet, jeera, a little honey and a pinch of black salt, baked into a crunchy fluted cookie that tastes savoury first and sweet at the finish.

Certified organic ingredients, and nothing artificial in the colour, flavour or preservative department.

If the office tin needs a second option, Bakkit Ajwain sits well next to it.

Pour the chai, open the pack, and let the jeera do its thing ☕
Shop now on caveman.co.in

#CavemanOrganic #MilletCookies #ChaiTime

## 10. WEBSITE CTA
In-reel: "Shop now on caveman.co.in" (end card, Inter 600, quiet, no full stop) + spoken "Caveman dot co dot in" as the last VO line. Caption ends "Shop now on caveman.co.in". Product is live and in stock there (caveman.co.in/products/jeera-cookies).

## 11. VARIATION
Humanizer audit: cut "your new favourite tea-time treat" (promotional filler → a concrete desk scene), cut "every single bite" (AI intensifier cadence → dropped), cut a "not just X, it's Y" line (negative parallelism → plain statement).

Your 4:30 meeting needs a better biscuit.

The chai shows up on time. The snack usually doesn't. Bakkit Jeera keeps it simple: sorghum millet, jeera, honey and a pinch of black salt, baked crunchy, with certified organic ingredients and no artificial flavours, colours or preservatives.

Keep a pack in the drawer, one in the bag for travel, and let the jeera do its thing 🍪
Shop now on caveman.co.in

#EatLikeACaveman #JeeraCookies #OfficeSnacks

## 12. WHY IT WILL PERFORM
Hook is a time stamp everyone in India recognises (4:30 chai) delivered with a physical snap in frame 1 — visual + verbal + text hook together inside 2 seconds. The "biscuit isn't" punchline creates a gap the product closes 9 seconds later, which carries retention through the ingredient beats. The studio look (real light, depth, embossed wall) reads as a paid commercial in a feed of flat templates, which earns saves and shares; the four-ingredient list is short enough to remember and is entirely claim-safe. Ending on the brand's own line + spoken URL gives a clean, low-friction action.

## 13. BUNDLING SUGGESTION
Caveman Bakkit Ajwain Millet Cookies (caveman.co.in, live) — the other savoury chai cookie; surfaced as one natural line in the caption ("If the office tin needs a second option…").
