# Health Fields Himalayan Shilajit: "Chaar Pehredaar" (Four Guardians) reel · 2026-11-17

PRE-FLIGHT ✅ Skills read this session: humanizer-main/SKILL.md, social/SKILL.md, copywriting/SKILL.md, copy-editing/SKILL.md, video/SKILL.md, gpt-image-2/SKILL.md, remotion-reels/SKILL.md, codex-image-gen/SKILL.md

- **Reference:** Kapiva Shilajit Gold "elemental giants" Meta ad. Breakdown: `research/reference_library/videos/kapiva-shilajit-gold-elemental-giants/breakdown.md`
- **Facts + Protocol 3 audit:** `.../hf_shilajit_factsheet.md`
- **Decisions (Puran, 2026-11-17):**
  - Hinglish VO, by Puran's explicit brief, so it overrides the English-only reel default.
  - Shilajit reuse approved. The SKU was first used in the Oct 31 Vox reel.
  - Keep the reference's visuals and storytelling. Our own giant designs. 80% fulvic line left out.
- **Angle:** EDUCATE (honest myth). The four extra giants are guardians that work on the resin, not ingredients added to it.
- **Production:** Codex stills (GPT Image 2.5, real jar ref) → Google Flow image-to-video (muted) → Remotion assembly: title cards, word-by-word captions, Gemini Hinglish VO, cinematic bed, HF end card.

## VO script, Hinglish draft v1 (~44 s)

Humanizer audit: cut "Hazaaron saal purana" (unsourced, inflated antiquity, replaced with the verifiable "Himalaya ki oonchi chattaanon se"), cut "Paanch. Ek saath. Ek dabbe mein." (it implied a five-ingredient blend, replaced with "Chaar pehredaar. Ek shilajit. Ek dabba." so the count stays honest), cut "jo andar se stamina badhata hai" (therapeutic claim in the gold beat, replaced with the factual "jo andar reh jaata hai: fulvic acid, trace minerals").

| # | Still | VO line | Title card (white line / gold line) |
|---|---|---|---|
| 1 | s01 cliff | Aisi jagah… jahaan kuch zinda nahi rehta. | none |
| 2 | s02 seep | Wahin se nikalta hai… | none |
| 3 | s03 giant | Shilajit. | SHILAJIT / HIMALAYAN |
| 4 | s03→s04 | Himalaya ki oonchi chattaanon se. | (card holds) |
| 5 | s04 face | Par jaisa nikalta hai, waisa kisi dabbe mein nahi jaa sakta. | none |
| 6 | s05 palm | Raw shilajit mein impurities hoti hain. | none |
| 7 | s06 summit | Isliye uske saath… chaar pehredaar. | none |
| 8 | s07 ice | Pehla. Jo har impurity ko alag karta hai. | PURIFIED / IMPURITIES BAAHAR |
| 9 | s08 stone | Doosra. Jo dabba bharne ke liye kuch bhi milaane nahi deta. | NO FILLERS / NO ADDITIVES |
| 10 | s09 mesh | Teesra. Jab sab chhan jaata hai, sirf resin aage chalta hai. | FILTERED / SIRF RESIN |
| 11 | s10 amber | Aur chautha… jo andar reh jaata hai. Fulvic acid. Trace minerals. | FULVIC ACID / TRACE MINERALS |
| 12 | s11 walk | Chaar pehredaar. Ek shilajit. | none |
| 13 | s12 merge → s13 jar | Ek dabba. | none |
| 14 | s14 spatula | Health Fields Himalayan Shilajit. Matar ke daane jitna, gunguna paani ya doodh mein, khaane ke baad. | HEALTH FIELDS / HIMALAYAN SHILAJIT |
| 15 | end card | Milega healthfields.in par. | Shop now on healthfields.in |

Every line maps to a KEEP claim: Himalayan / high altitude, resin, purified & filtered removes impurities, no additives or fillers, fulvic acid, trace minerals, and the usage line (pea size, lukewarm water or milk, after meals). No benefit, energy, stamina or immunity language anywhere. No price. NO DOTS on any on-screen text.

## On-screen text (Point 6 equivalent, all live Remotion typography)

| Element | Text | Style | Position |
|---|---|---|---|
| Title cards ×6 | as in the table above | Line 1 bold geometric sans caps, white; line 2 same face, HF gold, slightly smaller; soft blur-in/out | centred, ~55% height |
| Captions | VO words, 1–3 at a time | white bold serif with soft shadow | lower third (~75%), clear of the IG UI |
| End card | HF logo · search bar typing "healthfields.in" · "Shop now on healthfields.in" | HF teal #1A6B5A field, white card, cream/teal type | centred |

## Build (delivered 2026-11-17)

- **Final:** `research/prompts/assets/2026-11-17_healthfields_shilajit-guardians/reel.mp4`. 1080×1920, 60.1 s, -13.9 LUFS, -1.4 dBFS peak.
- **Composition:** `reel-2026-11-17-healthfields-shilajit-guardians` (`remotion/src/reels/2026-11-17_healthfields_shilajit-guardians/Reel.tsx`).
- **Stills:** 14 Codex renders (`assets/.../stills/`), with rejected versions in `rejected_stills/`.
- **Clips:** 14 Google Flow (Omni 1.2 Flash) image-to-video clips. Raw in `clips_raw/`, muted copies in `clips/`. The watermark is cropped with a 1.16 top-anchored zoom.
- **VO:** Gemini "Algenib" Hinglish, script `vo.json` via `tools/gemini_tts_shilajit.py`. Loudnormed and cut into 15 lines by silence (`vo/l01–l15.wav`).
- **Music:** "Epic Trailer" by The_Mountain (Pixabay, see `audio/LICENSE-music.txt`). Ducked under the VO and swelled at the merge.
- **SFX:** thunder and boom from `tools/sfx_thunder_boom.py`, plus the Oct 31 synth set.
- **End card:** HF logo, typed healthfields.in search bar, and "Shop now on healthfields.in". The spoken CTA "Milega healthfields dot in par" is the last line.
