# Health Fields Himalayan Shilajit: Premium Vox Reel, Beat Sheet (v1 plan)

Status: PLAN, awaiting Puran's approval. No code yet.
Composition (planned): `reel-2026-10-31-healthfields-shilajit`, 1080×1920, 30 fps, ~29 s (~870 frames; final timing derived from the Kokoro VO).
Folder: `remotion/src/reels/2026-10-31_healthfields_shilajit/` · assets `remotion/public/reels/2026-10-31_healthfields_shilajit/` · delivery `research/prompts/assets/2026-10-31_healthfields_shilajit/reel.mp4`
Angle: EDUCATE ("what actually is this stuff"). Fresh SKU, not on the known-used reel list.

Built to the Singhada v2+ standard from day one (Puran's v1 Singhada review: "assets badly cut and placed, little real animation, too few elements, stale background in every shot"). That means:
- every beat has a camera move and a **carry**, an element that survives the cut and motivates the next shot
- the background is never static: drifting contour field, mist, floating mineral flecks, animated grain
- 6–12 elements per beat, not 2–3
- clean cut-outs inspected on dark before use
- VO is Whisper-checked with `tools/vo_check.py`

---

## Art direction: the poster's language, in motion

The world is the T122 poster (`hero.png`), set in motion. Vox grammar (assembling type, hairline annotation, journey line, split comparisons, collage depth) is rendered in the poster's deep-teal apothecary world.

| Token | Value | Use |
|---|---|---|
| Deep teal (edges) | `#0B2B27` → `#003C32` | ground, vignette |
| Teal glow | `#1A6B5A` (canonical) → `#2C7A6E` | light pool behind subject |
| Cream | `#F1E6CF` | display type, callout labels |
| Muted gold | `#C9A45C` | contour lines, dashed trail, highlighter (replaces Vox yellow), pills |
| Slate | `#2A3433` | plinth, rock |
| Resin amber | `#5A2E12` / glint `#9A5A26` | drips, dissolve swirl |

- **Brand note:** the HF Bible says "never dark, moody, dramatic backgrounds". As on the poster, the ground is deep **teal** with a soft diffused glow, never black and never a hard spotlight. Puran approved this direction on T122.
- **Type:** Playfair Display (cream serif headlines, *italic gold emphasis word* like the poster's "purified"), Barlow Condensed 700 (bold-cap callout labels on hairline leaders, the poster's second layer), Instrument Sans 600 (word-synced captions). All Google Fonts via `@remotion/google-fonts`. NO DOTS on every on-screen line.
- **Annotation:** hairline gold leaders with a landing dot (adapted `Stroke` from the HF tea-heritage kit), `@remotion/rough-notation` highlight/strike in muted gold, outline pills for kickers and the CTA.
- **Signature element: the living topographic field.** Contour lines are generated procedurally (marching squares over `@remotion/noise` simplex) and baked to SVG path data offline. They draw on, drift slowly and breathe. Lines near the "peak" sit closer together. This is the poster's motif and the reel's visual spine.

## Parallax depth system (5 planes, every outdoor beat)

| Plane | Content | Parallax factor | Extra |
|---|---|---|---|
| P0 far | Himalayan peak plate (codex, deep-teal graded) | 0.15 | 6 px blur, slow scale breathe |
| P1 mid-far | procedural ridge silhouette #1 (noise ridgeline, teal gradient fill + noise texture) | 0.35 | mist band drifting across |
| P2 mid | procedural ridge #2 + contour field | 0.6 | contour draw-on |
| P3 near | ridge #3 / slate plinth | 0.85 | contact shadows |
| P4 foreground | mineral flecks / bokeh dust (seeded) | 1.3 | 8–14 px blur, crosses the frame faster than the camera |

The camera is a single virtual rig (x, y, zoom) per beat. Each plane offsets by `camera × factor`, so a push or dolly reads as real depth. Fast moves get `@remotion/motion-blur` (CameraMotionBlur, low samples).

---

## VO script (Protocol 3 verified, ~52 words)

Humanizer audit: cut "It's actually a resin" ("actually" is AI filler → "It's a resin"), cut "forms over centuries in rock crevices" (unsourced category knowledge, not in our description → "sourced from high up in the Himalayas"), cut "the pure power of the mountains" (promotional cadence → removed).

| Key | Line | Source check |
|---|---|---|
| hook | Looks like a rock. It's a resin | Pack "Filtered Resin"; description "resinous substance" ✅ |
| where | Himalayan shilajit comes from high up in the mountains | Description "sourced from high-altitude mountain regions" ✅ |
| raw | Raw resin comes with impurities | Description "purified … removes impurities" ✅ |
| clean | So ours is purified and filtered, to take them out | Pack + description ✅ |
| stays | What stays is fulvic acid, and trace minerals | Description "preserving … fulvic acid", "minerals and trace elements" ✅ (presence only, no benefit) |
| none | No additives. No fillers | Description verbatim ✅ |
| how | Take a pea-size amount, and stir it into warm water, milk or tea | HF How-to image + description ✅ |
| cta | Health Fields Himalayan Shilajit. Available on healthfields dot in | Protocol 10 ✅, spoken CTA is the last line |

Not used (Protocol 3): energy, stamina, immunity, strength, focus, "Super Powerhouse", any altitude number, "ancient", the "Since 2005" pack date (it conflicts with the Bible's 2003).

---

## Beats

| # | ~Time | VO | Shot | Camera / parallax | Kinetic type + annotation | SFX | Carry out |
|---|---|---|---|---|---|---|---|
| 1 HOOK | 0.0–3.0 s | "Looks like a rock. It's a resin" | Deep-teal void, soft glow finds a slate slab. A raw shilajit lump drops in (spring + motion blur), dust puffs off the slate. It sits like a stone. On "resin", a glint sweeps across it and one glossy amber drip slides down its face. | Slow push 1.00 → 1.08, slight tilt down to follow the drip | LOOKS LIKE A ROCK in cream Barlow, then gets a gold strike-through. *It's a resin* in Playfair, "resin" italic gold, rising per letter | low thud on landing, soft dust hiss, glossy "glint" shimmer, wet drip tick | the drip's glossy surface fills frame and its reflection becomes contour lines |
| 2 WHERE | 3.0–7.5 s | "Himalayan shilajit is sourced from high up in the mountains" | The topographic field draws itself across the frame. The 5-plane parallax mountains rise from below. A muted-gold dashed trail climbs from VALLEY up the contours to a peak waypoint. Mist bands drift. | Crane up the trail: camera y climbs, planes separate (far slow, near fast), zoom 1.0 → 1.15 at the peak | Kicker pill HIMALAYAN SHILAJIT. Waypoint labels on hairline leaders: VALLEY → HIGH ALTITUDE → HIMALAYAS. Hero word HIGH UP in Playfair | wind/altitude air bed rising, soft tick per waypoint, whoosh on the crane | the peak waypoint dot drops a single resin bead |
| 3 RAW | 7.5–10.5 s | "Raw resin comes with impurities" | Vox split: the bead lands as a raw lump on the left half (grid-paper panel tinted teal). Halftone-style magnifier circle reveals specks of grit inside. | Locked, then a quick snap-zoom into the magnifier | Hairline callouts: IMPURITIES (gold rough-notation circle around specks). Small kicker THE RAW STATE | paper slide, magnifier "lens" whoosh, crackle | the grit specks start vibrating |
| 4 CLEAN | 10.5–13.5 s | "So ours is purified and filtered, to take them out" | A fine filter mesh sweeps down over the lump. The grit particles shake out and fall through the frame (seeded gravity burst). What's left is glossy clean resin, which turns liquid and runs as one amber ribbon. | Lateral dolly left → right following the ribbon | PURIFIED & FILTERED assembles letter by letter. IMPURITIES from beat 3 gets a gold strike-through as it falls away | mesh "zip", grit rain patter, pour/flow swell | the amber ribbon pours into the open jar |
| 5 JAR | 13.5–19.5 s | "What stays is fulvic acid, and trace minerals" · "No additives. No fillers" | The real HF jar lands on the slate plinth (spring, contact shadow, shine sweep across the label), poster-exact. The contour field rings around it, gold spatula and resin piece beside it. Mineral flecks float through P4. | Slow orbit push 1.00 → 1.10 with a light parallax sway; label always flat and readable | Poster callouts draw on hairline leaders, each on its spoken word: WITH FULVIC ACID · WITH TRACE MINERALS. Then NO ADDITIVES / NO FILLERS land as two outline stamps (muted gold, ink-shake) | glass "clink" on landing, shine shimmer, two soft stamp thuds | the spatula lifts off the slate |
| 6 HOW | 19.5–25.0 s | "Take a pea-size amount, and stir it into warm water, milk or tea" | Close-up: the real gold spatula scoops a pea-size bead (Vox scale diagram: a pea beside it, hairline "PEA SIZE"). Cut to a glass of warm water: the bead drops in and dissolves in amber tendrils (procedural swirl). Three icons pop in a row on their words: WARM WATER · MILK · TEA. | Push into the glass, then the swirl rotates the frame 15° | PEA SIZE leader label, three cream icon chips (outline, no fills), caption word-synced | spoon scrape, drop "plip", swirl whoosh, three soft ticks | the swirl's rotation resolves into the topographic rings |
| 7 CTA | 25.0–29.0 s | "Health Fields Himalayan Shilajit. Available on healthfields dot in" | The poster assembles: contour lines settle, jar centred on the plinth, headline *The resin, purified* rises, CTA pill. The world keeps breathing under the hold. | Gentle pull-back 1.08 → 1.00 to the poster framing, then still | The resin, / *purified* (poster typography), subline A Himalayan resin, filtered clean, CTA pill Available on healthfields.in (no trailing dot) | music resolve, soft final chime | end |

Persistent layers: animated film grain, vignette, word-synced captions at y≈1400 (above the IG caption zone, inside the safe zones), no key text in the right 12% or bottom 20%, one CTA (end frame only).

---

## Assets

| Asset | Source | Method |
|---|---|---|
| HF Shilajit jar (hero) | real photo, `Shilajit_product-set-1.png` / `-set-2.png` / `how-to-use.png` | rembg on a tight crop. Fallback if the navy gift box bleeds in: a hand-defined cylinder mask (jar is straight-on). Inspected on dark. Never AI-regenerated |
| Gold HF spatula | real photo, `Shilajit_product-set-1.png` | rembg cut-out |
| Raw shilajit lump ×2 angles, glossy | codex (GPT Image 2.5), white background | `cutout.py` → `sticker.py` edge |
| Impurity grit sprites | codex sprite sheet | `split_sprites.py` |
| Slate plinth | codex | cut-out |
| Glass of warm water (empty + filled) | codex | cut-out |
| Far Himalayan peak plate (deep teal, mist) | codex, full-bleed | used as P0 |
| Ridges, contour field, dashed trail, mist, flecks, swirl | procedural (SVG + `@remotion/noise`, seeded) | baked contour paths to `contours.ts` |
| SFX (≈14) | synthesized with `tools/synth_sfx.py` (no licence needed) | ducked under words |
| Music bed | Pixabay Music (needs Puran's go-ahead) | ducked ~12 dB under VO |
| VO | Kokoro (`af_heart` continuity with HF tea reel, or `bf_emma` documentary tone) | Whisper-checked, phoneme fix for "shilajit" |

## Production order

1. Puran approves this beat sheet + script (+ voice, music go-ahead)
2. Asset pass: jar + spatula cut-outs, 6 codex renders, procedural contour/ridge generator. Contact sheet to Puran
3. VO audition → lock → `vo_check.py`
4. Build (load `remotion-best-practices` first), SFX synth, music mix (−14 LUFS, −1.5 dBTP)
5. Draft render → frame contact sheet review → `reel.mp4` delivery → update CLAUDE.md known-used list
