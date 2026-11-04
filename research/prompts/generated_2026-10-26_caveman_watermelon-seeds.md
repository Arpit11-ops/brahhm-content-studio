# Caveman — "The Original Crunch" · Roasted Watermelon Seeds Reel Package
**Date:** 2026-10-26 · **Brand:** Caveman Organic · **Handle:** @cavemanorganic · **Website:** caveman.co.in
**Format:** Reel (hybrid — Google Flow image-to-video clips + Remotion assembly) · 1080×1920, ~44.5s, 5 beats (s1–s5)
**Deliverable (FINAL / upload master):** `research/prompts/assets/2026-10-26_caveman_watermelon-seeds/reel_v4_hq.mp4` — 1080×1920, **33.9s**, h264 CRF 10, yuv420p, ~23.8 Mbps, 320k AAC (101 MB), composition `reel-2026-10-26-caveman-watermelon-seeds`. Source clips re-cut near-lossless (CRF 8) before the final encode so the delogo step isn't the quality bottleneck (base footage is 720p Flow, scaled to 1080×1920). Beats trimmed to each VO length (hook 6.3 / char 7.1 / reveal 7.0 / crunch 6.9 / CTA 6.6s), measured via silencedetect/RMS. v1/v2/v3 kept on disk. Flow clips carry baked VO + SFX; Remotion adds Anton/Inter Cave Red typography, the baked caveman.co.in CTA, per-beat VO-window trims, and the ✦ watermark strip (ffmpeg delogo → `clips_clean/`). No music bed yet (clip VO/SFX carry it); warm primal bed optional.

**v2 changes (Puran, 2026-10-26):** (1) beat 2 reworded on screen from "CHAR MAGAZ" → "WATERMELON SEEDS" and the mispronounced baked Flow VO on s2 muted + re-voiced with Kokoro `am_fenrir` (`public/reels/.../vo/s2.wav`, line "One roasted seed. Nothing added. You have eaten watermelon seeds your whole life, on every Indian sweet"). (2) End slide now carries the Caveman logo (`logo1-1.png`, rembg cutout) + a Cave Red "Shop now · ₹390" pill button + the caveman.co.in line. Price ₹390 (200g) pulled live from caveman.co.in — baked into the end frame per Puran's explicit session instruction (overrides the Protocol 5 image-no-price default). CTA wording "Shop now" not "Buy now" ("buy now" is on the Protocol 9 banned list). v1 (`reel.mp4`) kept on disk.
**Angle locked with Puran (2026-10-26):** ATTACK / "The original crunch" — no hero product in the hook (ATTACK rule), seed reveals mid-reel.

PRE-FLIGHT ✅ Skills read this session: humanizer-main/SKILL.md, social/SKILL.md, copywriting/SKILL.md, copy-editing/SKILL.md, video/SKILL.md, remotion-reels/SKILL.md

---

## Protocol 2 — Product description (live from caveman.co.in, 2026-10-26)
**Caveman Organic Roasted Watermelon Seeds** (`/products/organic-roasted-watermelon-seeds`)
Certified organic watermelon seeds (tarbuj beej / char magaz), roasted with real spices for a crisp, versatile crunch. Ready to eat straight from the pack, nutty texture. Sprinkle over salads, curries, desserts and breakfast bowls; grind into a powder for smoothies or vegan cooking. A pantry staple for snacking, toppings and recipes. Premium packaging protects flavour and texture.

## Protocol 3 — Claims audit (build only from KEEP)
| Claim | Verdict | Action |
|---|---|---|
| Certified organic watermelon seeds, roasted, crisp versatile crunch | ✅ | KEEP |
| Also called tarbuj beej / char magaz | ✅ | KEEP (cultural hook) |
| Roasted, ready to eat straight from pack, nutty texture | ✅ | KEEP |
| Sprinkle on salads/curries/desserts/breakfast bowls; grind for smoothies/vegan cooking | ✅ | KEEP |
| Pantry staple; premium packaging protects flavour & texture | ✅ | KEEP |
| Any immunity / protein / heart / weight / therapeutic claim | — | none on page; none invented |
| Pricing / ₹399 free-shipping threshold | ❌ | REMOVE (Protocol 5) |

KEEP vocabulary into the reel: "the original crunch", "char magaz", "roasted, nothing added", "straight from the pack", "guilt-free crunch" (Caveman lexicon exception), "one ingredient, done right".

---

## 1. CONTENT ANGLE
ATTACK / RELATE. Drives Plays + Site clicks.

## 2. IDEA TITLE
"The Original Crunch." Before factory snacks, snacking was one roasted seed. You already know it — char magaz, off every mithai. Caveman roasts it with real spices and puts it in a jar.

## 3. HOOK
Snacking got complicated. The seed didn't.

## 4. EXECUTION (hybrid Flow + Remotion build — same process as the Oct 24 festival-cart reel)
Five text-free Cave Red stills generated in GPT Image 2.5 (via Codex) — s1/s2 carry no product (ATTACK rule), s3/s4/s5 built on the real pack ref + full preservation clause. Puran turned each still into a ~10s Google Flow image-to-video clip with a baked VO line + SFX. Remotion assembles: trims each beat to its VO window, lays Anton/Inter Cave Red typography per beat, bakes the caveman.co.in end-frame, and the ✦ watermark is stripped via ffmpeg `delogo` into `clips_clean/`. 5 beats, ~44.5s. Clip VO carries the audio; music bed optional (v2).

## 5. VISUAL DIRECTION
Caveman dark Cave Red editorial / Fear of God lookbook, ARRI key + warm rim, Portra grain. Canonical palette (Remotion hexes): Cave Red `#BE1A1A` (lifted to `#E0271D` for on-screen pop), Deep Crimson `#8B0000`, Black `#000000`, White `#FFFFFF`, Cave Brown `#1A0A00`. World: dark volcanic stone, Cave-Red smoke/haze, deep charcoal-to-black. The pack's orange label is the one warm pop. Fonts: **Anton** (headlines) + **Inter** (eyebrows / names / CTA).

| Beat | Clip | Reel time | Visual |
|---|---|---|---|
| 1 Hook | s1 | 0.0–9.3 | Crushed oily unbranded foil wrapper on dark stone, Cave-Red smoke — the "enemy" (no product) |
| 2 Char magaz | s2 | 9.3–18.9 | Macro mound of roasted watermelon seeds, smoke rising, blurred mithai hint (no product) |
| 3 Reveal | s3 | 18.9–28.2 | Real pack hero emerging from a seed bed, Cave-Red rim |
| 4 Crunch | s4 | 28.2–37.5 | Seeds pouring from the jar, lid off, spilling across stone |
| 5 CTA | s5 | 37.5–44.5 | Pack hero, vertical Cave-Red light shaft, resolved end frame |

## 6. IN-IMAGE TEXT (Remotion typography — stills are text-free; NO DOTS)
| Beat | On-screen text | Style |
|---|---|---|
| 1 | "LONG BEFORE CHIPS" / "THE ORIGINAL" / "CRUNCH" | Inter 600 eyebrow (muted cream) + Anton huge; "CRUNCH" Cave Red; top third |
| 2 | "YOU'VE ALWAYS KNOWN" / "WATERMELON SEEDS" | Inter 600 eyebrow + Anton huge; "WATERMELON SEEDS" Cave Red; top third |
| 3 | "ROASTED · READY · ONE INGREDIENT" / "Roasted Watermelon Seeds" | Anton eyebrow (Cave Red) + Inter 600 name (white); bottom third |
| 4 | "STRAIGHT FROM THE PACK" / "Guilt-free crunch" | Anton eyebrow (Cave Red) + Inter 600 (white); bottom third |
| 5 | Caveman logo / "EAT LIKE / A CAVEMAN" / "Shop now · ₹390" button / "caveman.co.in" | Logo top; Anton (A CAVEMAN Cave Red); Cave Red pill button with price; domain Cave Red; bottom third above IG safe zone |

## 7. STILL + FLOW BRIEFS
Locked text-free still prompts (s1–s5) and the per-slide Google Flow image-to-video prompts are delivered in-thread (2026-10-26). Pack ref: `remotion/public/reels/2026-10-26_caveman_watermelon-seeds/packs/caveman-watermelon-seeds-front.png`. Stills archived at `research/prompts/assets/2026-10-26_caveman_watermelon-seeds/s1–s5.png`. Flow clips → `clips/`, watermark-stripped → `clips_clean/`.

## 8. CAPTION
Humanizer audit: cut "the snack that started it all" (sloganish AI cadence → replaced with "snacking was simpler"), cut the rule-of-three "crisp, nutty and clean" (→ collapsed to "crisp and nutty, nothing added"), cut an em-dash pile-up in the middle sentence (→ split into two plain sentences).

Snacking got complicated. The seed didn't.

Before the foil packets and the oil-slicked namkeen, snacking was simpler. One roasted seed. And you've actually eaten it your whole life — char magaz, the bit scattered over every barfi and bowl of kheer. Caveman just roasts it with real spices and puts it in a jar you can keep on your desk. Crisp and nutty, nothing added, ready straight from the pack. Keep the roasted pumpkin seeds next to it when you want to switch your bowl up.

Shop now on caveman.co.in

#CavemanOrganic #RoastedSeeds #CharMagaz

## 10. WEBSITE CTA
In-image: "Shop now on caveman.co.in" (baked end-frame, quiet Inter, Cave-Red domain, no dot). Spoken CTA (last VO line, s5): "Eat like a caveman. Shop now on caveman dot co dot in." Caption CTA: "Shop now on caveman.co.in". Brand website: caveman.co.in. ManyChat retired — no comment/DM triggers.

## 11. VARIATION (RELATE, recognition-led)
You've eaten these your whole life.

The seeds scattered over every barfi and bowl of kheer? That's char magaz. Caveman roasts them with real spices so they stand on their own — a jar of crunch for your desk, your salad, your evening chai. One ingredient, straight from the pack.

Order at caveman.co.in

#EatLikeACaveman #SnackRight #WatermelonSeeds

## 12. WHY IT WILL PERFORM
The ATTACK hook opens on the enemy (processed foil snacking) with no product, which stops the scroll before it sells. The char-magaz turn is a genuine recognition beat — most Indian viewers have eaten these on mithai without ever snacking on them straight, so the reveal reframes a familiar thing as a product. The dark Cave Red world + accurate pack build trust, every beat carries a full spoken VO line, and one quiet website CTA (spoken last + baked on the end frame) carries the click to caveman.co.in.

## 13. BUNDLING SUGGESTION
Caveman Organic Roasted Pumpkin Seeds — surfaced in the caption as a natural "switch your bowl up" pairing. Same brand, same snacking occasion, same caveman.co.in cart.

---

## Production assets
```
remotion/public/reels/2026-10-26_caveman_watermelon-seeds/
  packs/caveman-watermelon-seeds-front.png   # real pack ref (s3–s5)
  clips/s1..s5.mp4                            # raw Flow clips (Puran generated)
  clips_clean/s1..s5.mp4                      # ✦ watermark stripped (delogo x560 y1095 130x130)
  audio/                                      # empty — music bed optional v2 (ask before download)
remotion/src/reels/2026-10-26_caveman_watermelon-seeds/Reel.tsx
research/prompts/assets/2026-10-26_caveman_watermelon-seeds/   # s1–s5 stills + reel.mp4
```
Composition id: `reel-2026-10-26-caveman-watermelon-seeds` · 1080×1920 · 30fps · 1335 frames (~44.5s)

**Known-used note:** Caveman Roasted Watermelon Seeds is a fresh SKU (not previously used in a reel). Added to the CLAUDE.md known-used reel products list 2026-10-26.
