# Health Fields — Himalayan Shilajit (new SKU) · 2026-10-31

PRE-FLIGHT ✅ Skills read this session: humanizer-main/SKILL.md, social/SKILL.md, copywriting/SKILL.md, copy-editing/SKILL.md, gpt-image-2/SKILL.md, video/SKILL.md, remotion-reels/SKILL.md, remotion-best-practices (+ markup, motion-blur, audio refs)

Product: **Healthfields Himalayan Shilajit – Purified & Filtered Resin** (healthfields.in handle `health-fields-shilajit`, live catalogue, 2026-10-31). Fresh SKU, not on the known-used reel list.

## Protocol 3 claims audit (applies to the poster, reel VO, on-screen text, caption)

| Claim | Source | Verdict |
|---|---|---|
| Resin / resinous substance | Pack "Purified & Filtered Resin"; description | ✅ KEEP |
| Sourced from high-altitude mountain regions (Himalayan) | Description; pack "HIMALAYAN" | ✅ KEEP |
| Purified and filtered, removes impurities | Pack + description | ✅ KEEP |
| Contains fulvic acid | Description ("preserving … fulvic acid") | ✅ KEEP (presence only) |
| Minerals and trace elements | Description | ✅ KEEP (as "trace minerals", no "rich in") |
| No additives or fillers | Description verbatim | ✅ KEEP |
| Pea-size amount · warm water, milk or green tea · once or twice a day after meals | healthfields.in "How to Use" product image + description | ✅ KEEP (usage direction) |
| Supports nutrient absorption / energy metabolism | Description | ❌ REMOVE (therapeutic) |
| Boosts energy & stamina, immunity, strength, focus | Brand's own ad image | ❌ REMOVE (health claims) |
| "Super Powerhouse" | Pack | ❌ not used (vague superlative) |
| "Ancient" | Ref 05 only | ❌ REMOVE (unsourced) |
| "Since 2005" | Pack | ⚠️ not used — conflicts with Brand Bible "established 2003"; flag for Puran |

---

## A · Static poster — T122 (Deep-Teal Apothecary Topographic Hero)

- Reverse-engineered from Pinterest ref 05 (`research/reference_library/shilajit_posters/05_natural_addition_callouts.jpg`), rebuilt out of its banned dark/moody mood into HF deep teal.
- Locked Point 7 prompt + text table: see session; prompt file archived alongside the render.
- Render: `research/prompts/assets/2026-10-31_healthfields_shilajit/hero.png` (Codex, gpt-image-2.5, 1024×1536, crop to 4:5 in Canva).

## B · Reel — premium Vox-style Remotion build

- Composition `reel-2026-10-31-healthfields-shilajit` · `remotion/src/reels/2026-10-31_healthfields_shilajit/` · 1080×1920 · 30 fps · 952 frames (31.7 s)
- Beat sheet: `research/prompts/assets/2026-10-31_healthfields_shilajit/beat-sheet.md`
- References: 12 Pinterest refs in `assets/.../refs/` (+ topo-map trail device), techniques from `github.com/yihui-dev/awesome-opus5-5-videos` (Taxtello restraint rules, beat-grid cuts, peak-aligned SFX, P0/P1/P2 review rounds, continuous-camera carries)

**Story (7 beats, one continuous camera journey):** rock drops on slate → glint + drip, "It's a *resin*" → the drip becomes a living topographic map, 5-plane parallax crane up a switchback trail VALLEY → HIGH ALTITUDE → HIMALAYAS → the summit lets go a bead that becomes a raw lump → loupe on the IMPURITIES → a filter mesh wipes gritty to glossy, grit rains out, PURIFIED & FILTERED → the clean resin flows as an amber ribbon onto the slate, rings bloom, the real jar lands on the music accent → WITH FULVIC ACID / WITH TRACE MINERALS callouts, NO ADDITIVES / NO FILLERS stamps → the real gold spatula lifts a pea-size bead (pea scale diagram) and drops it into warm water on the accent, amber smoke dissolve, WARM WATER · MILK · GREEN TEA, ONCE OR TWICE A DAY / AFTER MEALS → the swirl resolves into the T122 poster, "The resin, *purified*", CTA pill on the final accent.

**VO (Kokoro af_heart, Whisper-checked):** Looks like a rock. It's a resin · Himalayan shilajit comes from high up in the mountains · Raw resin comes with impurities · So ours is purified and filtered, to take them out · What stays is fulvic acid, and trace minerals · No additives. No fillers · Take a pea size amount, in warm water, milk or green tea · Once or twice a day, after meals · Health Fields Himalayan shilajit. Available on health fields dot in
- Pronunciation (researched, Whisper-auditioned): shilajit `ʃɪlˈɑʤˌit` = शिलाजीत shi-LAA-jeet (Kokoro default "SHIL-uh-jit" heard as "Shilajat"); Himalayan `hɪmˈɑləjən` = हिमालय hi-MAA-la-yan.

**Assets:** real jar (rembg cut from `Shilajit_product-set-1.png`, never regenerated) · real gold spatula (`Shilajit_product-set-2.png`) · 6 Codex renders (3 shilajit lumps, 20 grit specks, pea + 3 beads + drip, slate plinth, see-through glass keyed by un-premultiply, deep-teal Himalayan plate), archived in `assets/.../codex_sheets/` · procedural topo map / trail / rings / ridges (`remotion/tools/gen_topo.py` → `topo.ts`)

**Sound:** "The Investigation" — RomanSenykMusic (Pixabay Content License, `audio/LICENSE-music.txt`), measured 156.6 bpm; trimmed 0.17 s so phrase accents land on the jar landing (12.2 s), the bead hitting the water (20.6 s) and the CTA resolve (28.7 s); every cut on a beat. 21 synthesized SFX (`remotion/tools/synth_sfx_premium.py`, no licence needed) placed by measured peak, ducked under words; music ~12 dB under VO.

---

## CAPTION (Reel)

Humanizer audit: cut "nature's ancient gift from the peaks" (promotional + unsourced "ancient" → replaced with the plain "sourced from high up in the mountains"), cut "pure, potent, powerful" (rule-of-three cadence → removed, the specifics carry it), cut "It's not just a supplement, it's a ritual" (negative parallelism → replaced with the actual routine: pea size, warm water, after meals).

Looks like a rock. It's a resin.

Himalayan shilajit is sourced from high up in the mountains, and raw resin comes with impurities. Ours is purified and filtered to take them out, so what stays is fulvic acid and trace minerals, with no additives and no fillers.

A pea-size amount goes into warm water, milk or green tea, once or twice a day after meals. If green tea is your pick, our Tulsi Green Tea makes it an easy habit.

Available on healthfields.in

#HealthFields #Shilajit #HimalayanShilajit

---

## VARIATION

Humanizer audit: cut "the secret the mountains kept" (inflated mystique → removed), cut "Simply. Purely. Naturally." (fragment triplet → removed), cut "trust us, you'll feel it" (implied benefit claim + chatbot cadence → removed).

Pea size. That's the whole dose.

Our Himalayan shilajit is a resin, purified and filtered so the impurities raw resin carries come out. Fulvic acid and trace minerals stay in. Additives and fillers never go in.

Stir it into warm water, milk or green tea, once or twice a day after meals.

Available on healthfields.in

#OrganicByNature #ShilajitResin #CleanLabel

---

10 · WEBSITE CTA: baked end-frame pill "Available on healthfields.in" (no trailing dot) + spoken last line "Available on health fields dot in". Poster: "Available on healthfields.in".

12 · WHY IT WILL PERFORM: the hook opens a real curiosity gap (a thing that looks like a rock and isn't), and the reel answers it in a sequence the viewer can follow without sound (word-synced captions + on-screen labels). EDUCATE content like this is save-bait for a category most buyers find confusing, and it differentiates HF from the grey-market "black and gold + stamina claims" shilajit ads by being calm, specific and claim-safe. The continuous camera and beat-locked cuts hold retention through 31 s; the poster end-frame doubles as a feed-consistent thumbnail with the T122 static.

13 · BUNDLING: Health Fields Tulsi Green Tea (the how-to names green tea as a base), surfaced in the caption body.

Note: Protocol 11 suggests testing 0 hashtags on reels; the sets above are ready if Puran wants them.

## Delivery (2026-10-31)

- **Delivered:** `research/prompts/assets/2026-10-31_healthfields_shilajit/reel.mp4` — 1080×1920, 30 fps, 31.8 s, H.264 + AAC 256k, **−14.1 LUFS / −1.5 dBTP** (two-pass loudnorm, video stream copied). Contact sheet: `reel_contact_sheet.png`.
- **Review rounds (P0/P1/P2, per awesome-opus5-5 voxyz method):** R1 map contours too faint, waypoint labels drifting into the caption/IG zone, Playfair ascenders clipped, mesh invisible, strike left floating, stamps in title case, dissolve read as roots, spatula engraving upside down, incoming scene ground covering the outgoing carry. R2 jar falling into view over the headline, VALLEY hidden, ghost mesh blob, dissolve still "worm"-like. R3 near-ridge parallax burying the valley trail. All fixed. Also: React #300 (hooks after early returns) crashed the first full render, fixed by hoisting `useMemo`s.
- **Mix checks (Whisper on the master):** CTA riser masked "after meals" → removed; harder SFX ducking; crane whoosh moved to the cut. VO line 2 changed from "is sourced from" to **"comes from"**: Kokoro flapped the final t of shilajit before "is" ("shilaji-dis"), so a consonant now follows it. Same meaning as the description ("sourced from high-altitude mountain regions"), so the claim is still verified. Isolated line now passes base ("Shilajit") and small ("Shalajit", t intact); in the full mix base writes "shilaji comes" (unreleased t before /k/, natural speech). The CTA instance is clean.

## v2 — prop placement (2026-10-31)

Puran: "everything is very good, just the 2 elements [resin piece + gold spatula] are behind the pack and not properly visible". Both moved to the open front of the slate, clear of the jar and drawn in front of it: resin x205/y1272 (left), spatula x845/y1292 at −112° (right, inside the IG safe margin), in the jar scene and the closing poster frame. The carry-layer spatula now follows the jar scene's push/sway so it stays on the slate. Nothing else changed.
- **Delivered:** `research/prompts/assets/2026-10-31_healthfields_shilajit/reel_v2.mp4` — 31.8 s, −14.1 LUFS / −1.5 dBTP. v1 kept as `reel.mp4`.

## v3: team review (new pack + Indian-accent voice), 2026-11-01

Team feedback after v2: (1) use the team-supplied front-view pack image, (2) change the voiceover to an Indian accent.

- **Pack:** `C:\Users\arpit\Videos\images\shilajit front view.png` (already a transparent cut-out from the team; also copied to storage as `health fields\Shilajit_front-view.png`). Installed as `packs/jar.png`, the old jar kept as `jar_v1.png`, `JAR` dims updated to 1087×1038. The label now shows SINCE 2003 (matches the Brand Bible, which resolves the old "Since 2005" pack conflict) plus 80% Fulvic Acid · 20 g.
- **Voice auditions** (shared with the team): `assets/.../voice_audition/` round 1 (Kokoro: 4 Indian voices + variants), round 2 (female blends of the male hm_psi the team liked), round 3 (Google Gemini Indian-English female). **Team chose 14: Gemini "Sulafat" (warm).**
- **VO pipeline:** Gemini TTS (`gemini-3.8-flash-tts`, director's-notes prompt, Shilajit spelled "Shilajeet", validated word-perfect) → `tools/align_vo.py --max-pause 0.3` (2.7 s of dead air tightened, cut into the 9 lines at true silences, word timings from Whisper) → `vo/` + `vo-timings.ts`. The Kokoro af_heart VO is backed up in `vo_kokoro_af_heart/`.
- **Re-timing:** `theme.ts` now derives the whole schedule from the VO. Every line's first word lands on a beat after the previous line plus a breath. The music is offset by whole beats so the track's phrase lift at 20.79 s lands on the jar (trimmed into the track, so the music plays from frame 1). The water and CTA hits snap to the beats nearest "warm" and "Available". Reel length 37.0 s (Sulafat reads slower and warmer than Kokoro).
- **Fix found in review:** the enlarged spatula covered the PEA SIZE label ("PEA IZE"); the diagram now sits above the bead and pea.
- **Mix check (Whisper on the master):** every line present on whisper-small; the CTA was confirmed separately on base. "Shilaji comes" on the full mix is the unreleased t before "comes"; the isolated line transcribes as "Shilajit".
- **Delivered:** `reel_v3.mp4` (v1 `reel.mp4`, v2 `reel_v2.mp4` kept).

## v3 caption (Reel, 2026-11-01): matches the Sulafat VO + new pack

New claim check: "80% Fulvic Acid" is printed on the team-supplied pack label, so it's ✅ KEEP (source: pack). Everything else is unchanged from the v1 audit.

Humanizer audit: cut "nature's purest gift from the peaks" (promotional cadence → "comes from high up in the mountains"), cut "pure, potent, powerful" (rule-of-three → removed), cut "it's not just a supplement, it's a ritual" (negative parallelism → the actual routine).

Looks like a rock. It's a resin.

Himalayan shilajit comes from high up in the mountains, and raw resin carries impurities. Ours is purified and filtered to take them out.

What stays is fulvic acid, 80% of it as printed on the label, and trace minerals. No additives, no fillers.

Take a pea-size amount in warm water, milk or green tea, once or twice a day after meals. If tea is your base, our Tulsi Green Tea works well with it.

Available on healthfields.in

#HealthFields #ShilajitResin #OrganicByNature

VARIATION. Humanizer audit: cut "the mountains' best-kept secret" (inflated mystique), cut "Simply. Purely. Naturally." (fragment triplet), cut "you'll feel the difference" (implied benefit claim).

A pea-size bit. That's the whole dose.

Stir it into warm water, milk or green tea, once or twice a day after meals.

Our Himalayan shilajit is a resin, purified and filtered so the impurities raw resin comes with stay out of the jar. Fulvic acid and trace minerals stay in. Additives and fillers never go in.

Available on healthfields.in

#Since2003 #Shilajit #HimalayanResin
