# Health Fields — Organic Ashwagandha Powder · Reel #59
**Date:** 2026-11-13 · **Angle:** EDUCATE (root-to-powder origin) · **Build:** Google Flow image-to-video clips + Remotion assembly + Gemini VO + acoustic bed
**Delivered:** `research/prompts/assets/2026-11-13_healthfields_ashwagandha-origin/reel_v3.mp4` (1080×1920, 30fps, 22.6s, −14.6 LUFS)

PRE-FLIGHT ✅ Skills read this session: humanizer-main/SKILL.md, social/SKILL.md, copywriting/SKILL.md, copy-editing/SKILL.md, video/SKILL.md, remotion-reels/SKILL.md

## 1. Angle
EDUCATE — provenance. The calendar slot ("3-night ashwagandha reset after a loud Diwali week", "Ashwagandha tea") was re-scoped: there is no ashwagandha tea SKU (live healthfields.in only lists Organic Ashwagandha **Powder**), and Protocol 3 strips the entire benefit story the "reset" hook leaned on. Angle pivoted to a claim-safe origin story.

## 2. Protocol 3 claims audit
| Claim (live healthfields.in) | Verdict | Action |
|---|---|---|
| Reduces stress & anxiety | ❌ therapeutic | REMOVE |
| Boosts energy, stamina & strength | ❌ therapeutic | REMOVE |
| Sharpens focus & mental clarity | ❌ therapeutic | REMOVE |
| Promotes deep, restful sleep | ❌ therapeutic | REMOVE |
| Certified organic ashwagandha root powder | ✅ | KEEP |
| USDA / India Organic / Jaivik Bharat / OneCert | ✅ on-pack | KEEP |
| GMO-free, no artificial preservatives, vegetarian | ✅ | KEEP |
| 100g, "Health Supplement", Since 2003 | ✅ on-pack | KEEP |
Built only from the KEEP column.

## 3. Hook
"Before it's a powder, it's a root in the ground" (spoken + first beat).

## 4. Execution (Remotion)
Five beats laid to the Gemini VO line spans: four Flow clips (root pulled from soil → living withania plant → dried roots & powder → powder cascade), then the real pack rising on a Codex-rendered cream apothecary background, then the quiet CTA. Hard cuts. Type is an editorial lockup per beat (Anton step numeral 01–04 + spaced kicker label + drawn amber rule + word-by-word DM Serif Display hero). Flow sparkle watermark removed by a 1.16 top-anchored zoom on the Video layer. Acoustic bed ducked to 0.12 under the Sulafat VO.

## 5. Assets
- Stills (realism-first, Codex): `stills/s1_root_pull.png … s4_powder_cascade.png`
- Flow clips: `clips/c1–c4.mp4` (originals in `clips/raw/`)
- Reveal background (Codex): `bg/bg.png`
- Pack cut-out: `packs/pack.png` (reused from 2026-10-13 powder-collection reel)
- VO: Gemini `Sulafat` via `tools/gemini_tts_ashwa.py` → `align_vo.py --max-pause 0.3` → `vo/l1–l6.wav` + `vo-timings.ts`
- Music: `audio/music.mp3` (Pixabay "Acoustic Guitar Sunrise Travel", Content License, trimBefore 7s)
- Code: `remotion/src/reels/2026-11-13_healthfields_ashwagandha-origin/` (Reel.tsx, theme.ts, effects.tsx) · comp id `reel-2026-11-13-healthfields-ashwagandha-origin`

## VO script (claim-safe, English, Sulafat Indian-English)
1. Before it's a powder, it's a root in the ground.
2. Ashwagandha. Grown, not formulated.
3. Pulled from the earth, cleaned, and slowly dried.
4. Then ground to a fine powder, with nothing added.
5. Certified organic, the way Health Fields has worked since 2003.
6. Find it on health fields dot in.

## 8. Caption
Humanizer audit: cut "a journey from soil to spoon" (inflated-significance cadence → plain "root in the ground" open), cut the rule-of-three "grown, harvested and perfected" (→ honest two-beat "grown, not formulated"), cut "wellness in every spoon" (therapeutic/promo tell → dropped per Protocol 3).

Before it's a powder, it's a root in the ground.
Ashwagandha sits in the soil for months before it's pulled, cleaned and slowly dried. Then it's ground down to a fine powder, with nothing added on the way.
Certified organic, the way we've made things since 2003.
A spoon stirs easily into warm milk with a little forest honey.
Available on healthfields.in

#HealthFields #OrganicByNature #Since2003

## 10. Website CTA
In-image baked end-frame: `Available on healthfields.in` (quiet, dot-free). Caption CTA to healthfields.in.

## 11. Variation hook
"You've taken ashwagandha. Have you seen where it starts?" — origin-curiosity open, same body.

## 12. Why it performs
Provenance/origin content is high-save EDUCATE bait; the honest "where it starts" frame builds trust without a single benefit claim (safe + credible). Realistic macro clips stop the scroll; the editorial type reads premium at thumbnail scale; VO carries the CTA as the last spoken line.

## 13. Bundling
HF Forest/Rozana Honey — surfaced in the caption as the warm-milk pairing (no DM flow).

## Versions
- reel.mp4 — v1 (Anton caps type, pre-redesign)
- reel_v2.mp4 — redesigned type + forced Indian-English VO
- reel_v3.mp4 — **final**: watermark removed + acoustic bed
