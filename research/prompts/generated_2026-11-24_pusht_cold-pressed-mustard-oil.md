# Pusht — "Cold-Pressed, Explained" (Reel) · 2026-11-24

**Brand:** Pusht Organic · **SKU:** Organic Black Mustard Oil 1L (sarson ka tel) · **CTA domain:** pusht.in
**Type:** REEL (code-built Remotion, Vox-style motion) · **Angle:** EDUCATE
**Final render:** `research/prompts/assets/2026-11-24_pusht_cold-pressed-explained/reel.mp4` (23s, 1080×1920, −15.3 LUFS)

PRE-FLIGHT ✅ Skills read: humanizer, social, copywriting, copy-editing, video, remotion-reels

---

## 1. Angle
EDUCATE — teach what "cold-pressed" actually means (vs refined), landing on Pusht's honest process.

## 3. Hook (first 2s)
VO: "Bottle pe likha hai cold-pressed. Par iska matlab kya hai?" / on-screen: **COLD-PRESSED?**

## 4. Execution (Remotion build)
Built on the **arup-motion-studio** kit ported into `remotion/src/reels/2026-11-24_pusht_cold-pressed-explained/`:
- `motion.tsx` — spring clipped-riser kinetic type, word staggers, Ken-Burns.
- `theme.ts` — Pusht tokens (cream ivory / forest green / wheat gold), Fraunces + Inter.
- `Reel.tsx` — 5 beats via `@remotion/transitions`: oil-pour hook → **dark clinical "refined"** beat (wipe) → warm seed-bed "cold-pressed" → photoreal hero bottle → clean endboard.
- 3 Codex photoreal beats (`stills/hero.png` pack-baked, `oil_pour.png`, `seed_bed.png`).
- VO: `tools/gemini_tts_coldpressed.py` (Gemini Sulafat Hinglish) → one narration → `tools/manual_vo_cut.py` (silence-cut, align_vo fails on Hinglish) → per-beat clips; beat durations VO-driven.
- Music: reused `explainer-background.mp3`, ducked.

## 5. Visual direction
Photographic beats carry depth; kinetic type over them; one dark contrast beat for drama. Pack fidelity preserved (Codex pack-baked hero), NO DOTS.

## 6. VO script (Hinglish — dominant channel, CTA last)
1. Bottle pe likha hai cold-pressed. Par iska matlab kya hai?
2. Refined tel garmi, solvent aur bleach se guzarta hai.
3. Cold-pressed yaani sirf beej, dheemi press. Bas.
4. Pusht ka black mustard oil. Na garmi, na chemicals. Certified organic.
5. Agli baar, label zaroor padhna. Order karo pusht.in pe.

## Claims audit (Protocol 3)
Pack-verified (label reads "cold pressed", SINCE 2003, USDA Organic + Jaivik Bharat + PGS-India). KEEP: cold-pressed (process), certified organic, refined=heat/solvent/bleach (category education). REMOVE: any health benefit. No price (Protocol 5).

## 8. Caption (English per reel rule; VO carries Hinglish)
Read the back of your oil, not the front.

Cold-pressed means the seed is crushed slow, at low heat, nothing added. Refined oil goes the other way — heat, solvent, bleach, deodoriser — and the front label rarely admits it.

Pusht Black Mustard Oil is the honest kind: just the seed, pressed cold, certified organic. The oil your grandmother reached for, without the chemistry. It sits quietly under the dal you already make.

Order at pusht.in

#PushtOrganic #ColdPressedOil #LabelPadhega

**Humanizer audit:** cut "takes a different road" (cliché → "goes the other way"); cut sentimental "wholesome goodness of tradition" (→ specific "without the chemistry"); cut a rule-of-three ending (→ one bundling line).

## 10. In-image / end-frame CTA
"Order at pusht.in" (endboard, quiet, NO DOTS).

## 11. Variation (alt caption)
"Cold-pressed" is on the front of almost every oil. The back tells you if it's true — refined oils still go through heat, solvents and a bleach. Pusht Black Mustard Oil skips all of it: just the seed, pressed cold, certified organic. Read the label next time. Order at pusht.in
#PushtOrganic #SarsonKaTel #CertifiedOrganic

## 13. Bundling
Soft pairing with a Pusht dal in the caption ("the dal you already make") — oil + dal is the natural everyday-kitchen pair.
