# VIDEO_TOOLKIT.md — Content Studio video & motion toolkit
# What is installed in this workspace, where it lives, and when to use which tool
# Set up 2026-11-28/29 · readable by Claude Code (any account) and Codex / ChatGPT

> **Brand rules always win.** Everything below is tooling. CLAUDE.md protocols still apply to every frame:
> Protocol 2 (fetch the live product page yourself), Protocol 3 (claims audit on every on-screen line and VO line),
> Protocol 5 (no price/offer unless Puran says so), Protocol 10 (quiet website CTA, spoken CTA last), NO DOTS,
> English VO, pack fidelity (real pack photo only: uniform scale, gentle rotation, never stretched/warped/cropped, nothing over the label).
> Third-party skills are generic and sometimes suggest the opposite (prices, promo codes, AE workflows, "buy now") — ignore those parts.

---

## 1. Which tool for which job (start here)

| You need to… | Use | Notes |
|---|---|---|
| Build a brand reel / motion-graphics ad from packs, ingredients and type | **Remotion** in `./remotion/` + skill `remotion-reels` + skill `remotion-best-practices` | Default engine. Real pack photo, live type, exact timing. See §3 |
| Recreate / remix a reference video Puran sends (Pinterest/IG/YT link) | `remotion/tools/ref_breakdown.py` → analyse the sheets → build the hybrid in Remotion | The Nov 29 Caveman Coconut reel was built this way. See §6 |
| Turn a reference video into an editable HTML project automatically | HyperFrames skill `reverse-any-video` | Slow (a 15s brief took ~23 min in a benchmark). Good for learning a reference's structure; final brand reels still go through Remotion for pack fidelity |
| Photoreal stills, backgrounds, ingredient sprites | Codex image gen → `remotion/tools/codex_batch.sh` (skill `codex-image-gen` for one-off posts) | Text-free plates + sprite sheets on white; the pack is never AI-rendered in a reel |
| Real camera motion from a still (splash, pour, people) | Google Flow image-to-video (see the reel log in CLAUDE.md) | Then assemble in Remotion |
| Edit real footage (cut, trim, reframe 16:9→9:16, captions, silence removal, loudness, speed, export checks) | skill `ffmpeg-skill` (42 tools, local FFmpeg) | `npx ffmpeg-skill doctor` must say ok |
| Transcribe / get word timings / captions | `remotion/tools/transcribe.py` (faster-whisper on the RTX 4050) | Hears brand words correctly where the old Whisper small.en aligner fails |
| Download a reference clip | `yt-dlp <url>` (or let `ref_breakdown.py` do it) | Pinterest `pin.it` links work |
| 3D scenes / shaders inside a reel | `@remotion/three` + Three.js skills (`threejs-*`) | Never 3D-rotate or perspective-warp the pack |
| Motion-craft knowledge (easing, kinetic type, beat-sync, art direction, ad structures) | iart-ai skills (56, see §5) | Auto-load by description; knowledge only |
| A deck to present, not a video | HyperFrames `slideshow` | |

---

## 2. Where everything lives

| Thing | Location |
|---|---|
| Remotion project | `remotion/` (Remotion 4.0.532, npm) |
| Shared motion kit | `remotion/src/kit/motion.tsx` (Riser, RiseLines, WordRise, FadeUp, kenBurns) · `remotion/src/kit/timing.ts` (clamp, EASE_OUT, EASE_IN, reveal, settle, seededRandom) |
| Package smoke test | `remotion/src/kit/__smoke__/` → `npx remotion still src/kit/__smoke__/index.ts KitSmoke out.png --frame=20` (light leak, grain, vignette, fitText, 3D, Lottie, motion blur) |
| Python tools | `remotion/tools/*.py` — run with `remotion/.tts/Scripts/python -I` (CPython 3.11 env with torch CPU, Kokoro, rembg, openai-whisper, faster-whisper + CUDA libs). Never the global Python |
| Agent skills (Claude Code) | `.claude/skills/` (gitignored, local copy) |
| Agent skills (Codex / other agents, canonical) | `.agents/skills/` (committed) · sources pinned in `skills-lock.json` |
| Restore skills on a new machine | `npx skills experimental_install` (from `skills-lock.json`), then copy `.agents/skills/*` into `.claude/skills/` |
| Third-party repo clones (reference only) | `vendor/` (gitignored): `threejs-skills`, `awesome-claude-video-skills` (564 graded repos — look here before installing anything new) |
| Codex CLI | Desktop-app build at `C:\Program Files\WindowsApps\OpenAI.Codex_*\app\resources\codex.exe` (not on PATH, not in `~/.codex/config.toml`) — `codex_batch.sh` finds it |

**Why skills are project-level:** this machine runs Claude Code with `CLAUDE_CONFIG_DIR=~/.claude-alt`, but most installers default to `~/.claude/skills` (a different profile). Install into the project so every Claude account and Codex sees the same set: `npx skills add <repo> -s '*' -a claude-code -a codex --copy -y` (copy, not symlink — Windows symlinks need Developer Mode). After any install, `diff <(ls .agents/skills) <(ls .claude/skills)` must be empty, and watch for same-name skills overwriting each other.

---

## 3. Remotion — the default reel engine

### Packages installed (all 4.0.532)
| Package | Use it for |
|---|---|
| `@remotion/transitions` | `TransitionSeries`: fade / slide / wipe / flip / clock-wipe between beats; `TransitionSeries.Overlay` for effects over a cut |
| `@remotion/effects` | WebGL effects on `<Solid>`, `<CanvasImage>`, `<Video>`: `lightLeak` (cut overlays), `noise` (film grain, overlay blend ~0.1), `vignette`, `glow`, `shine`, `chromaticAberration`, `zoomBlur`, `paper`, `halftone`… Needs `Config.setChromiumOpenGlRenderer("angle")` (already in `remotion.config.ts`) |
| `@remotion/motion-blur` | `<HtmlInCanvasMotionBlur width height samples shutterAngle>` around a fast-moving layer (pack drop, giant pass). Renders fine; live preview needs Chrome flag `chrome://flags/#canvas-draw-element`. Never nest two |
| `@remotion/layout-utils` | `fitText` / `measureText` — size a headline to a width |
| `@remotion/paths` | `evolvePath` — hand-drawn arrows / lines drawing on |
| `@remotion/rough-notation` | Hand-drawn circles, underlines, highlights round words |
| `@remotion/shapes`, `@remotion/noise` | Primitive shapes; organic wobble |
| `@remotion/lottie` (+ `lottie-web`) | Lottie JSON animations (store JSON locally, licence noted) |
| `@remotion/three` (+ `three` 0.187, `@react-three/fiber` 9.8) | 3D scenes, frame-driven only (no `useFrame`) |
| `@remotion/google-fonts`, `@remotion/fonts` | Fonts (Anton + Inter are the Caveman motion pair) |
| `@remotion/media` | `<Audio>` / `<Video>` (give them `premountFor={fps}`) |

### Hard rules (renders break otherwise)
- Animate only from `useCurrentFrame()` + `interpolate()` / `spring()`. No CSS transitions/animations.
- `interpolate()` input ranges must increase (`[4.4, 5.2] → [1, 0]`, never `[5.2, 4.4]`).
- `<Sequence layout="none">` does **not** accept `premountFor` — put `premountFor` on the `<Audio>` inside it.
- Deterministic randomness only: `seededRandom(seed)` from `src/kit/timing.ts`, never `Math.random()`.
- Assets under `remotion/public/` via `staticFile()`; never reference the storage folder directly.
- Render with `--timeout 120000` (audio extraction can time out otherwise).

### Patterns that worked (copy them)
- **Timeline from the VO:** size every beat from its VO line duration (`theme.ts` `plan()/beat()`), so a new VO take re-times the reel. See `src/reels/2026-11-29_caveman_coconut-motion/theme.ts`.
- **Word-synced type:** `wordAt(beat, line, wordIndex)` from the VO timings file → reveal on the spoken word.
- **Music ducking:** volume callback, ~0.45 between lines, ~0.17 under speech, fade the last second.
- **3D fly-through (perspective):** screen pos = centre + dir·spread/z, scale = base/z, recycle z with a modulo so the field never empties; blur big/near pieces. (`FlyField` in the coconut reel.)
- **Screen-fill that parts into a frame, slam headlines + burst lines, organic splash wipe, iris close, hand-drawn arrow callouts, motion-smear word beats:** all in `src/reels/2026-11-29_caveman_coconut-motion/parts.tsx` — reuse them.

### Render commands
```bash
cd remotion
npx tsc --noEmit                                     # type-check
npm run dev                                          # Remotion Studio preview
npx remotion render src/index.ts <comp-id> out/<folder>.mp4 --timeout 120000                      # review render
npx remotion render src/index.ts <comp-id> out/<folder>_HQ.mp4 --image-format=png --codec=h264 \
   --crf=12 --x264-preset=slow --audio-bitrate=320k --pixel-format=yuv420p --timeout 120000       # final delivery (~23 Mbps)
npx remotion still src/index.ts <comp-id> frame.png --frame=120                                    # single-frame check
```
Deliver to `research/prompts/assets/<date>_<brand>_<slug>/reel.mp4` (review) and `reel_final_HQ.mp4` (final). Loudness target −14 to −16 LUFS, true peak below −1 dBFS (if not: `ffmpeg -i in.mp4 -c:v copy -af "alimiter=limit=0.84:level=disabled" -c:a aac -b:a 320k out.mp4`).

---

## 4. Python tools (`remotion/tools/`, run with `.tts/Scripts/python -I`)

| Tool | When | Command |
|---|---|---|
| `ref_breakdown.py` | Puran sends reference videos | `tools/ref_breakdown.py <url> <url> --out <scratch>/refs` → `refN_sheetK.jpg` (timestamped frames) + `refN_info.txt` (duration, cuts) |
| `codex_batch.sh` (bash) | Render several Codex images (plates, sprite sheets, patterns) | `bash tools/codex_batch.sh <scratch>/prompts --ref <pack.png> --shape "1536x1024 (landscape)"` — sequential, skips existing, recovers from cache |
| `split_sprites.py` | Cut a white-background sprite sheet into pieces + a TS manifest | `tools/split_sprites.py <sheet.png> <set> --out public/reels/<f>/sprites --ts src/reels/<f>/sprites.ts --min-area 0.004 [--solid-interior]` — use `--solid-interior` for white food (coconut, rice, milk, honey highlights) |
| `sprite_check.py` | Name pieces by index / spot keying holes | `tools/sprite_check.py public/reels/<f>/sprites --bg "#BE1A1A" --out sheet.jpg` |
| `cutout.py` | Pack cut-out | `tools/cutout.py <pack.webp> --out public/reels/<f>/packs --method white` (white-studio packs — u2net deleted a black pack band once); `u2net` default for packs on busy grounds. Always check on a dark/brand colour |
| `voiceover.py` | Kokoro VO (free, local) with word timings | `tools/voiceover.py --script vo.json --out <dir> --voice af_heart --ts src/reels/<f>/vo-timings.ts` |
| `gemini_tts_<reel>.py` | Gemini Sulafat VO (warm Indian-English female) — one take for the whole script | Copy the latest (`gemini_tts_coconut.py`), rewrite the AUDIO PROFILE / DIRECTOR'S NOTES / pronunciation lines. Needs `GOOGLE_API_KEY` |
| `transcribe.py` | Word timings / captions / checking what a VO actually says | `tools/transcribe.py <audio> --model small --lang en --out words.json` (GPU, ~3s) |
| `manual_vo_cut.py` | Slice a one-take VO into per-line WAVs + `vo-timings.ts` | Read boundaries from `transcribe.py` + `ffmpeg silencedetect`, then `--gaps "a-b,c-d,…"` (N lines → N−1 gaps) |
| `align_vo.py` | Auto-slice when every word is plain English | Fails on Hindi/brand words (jeera → "gee rah"); fall back to `transcribe.py` + `manual_vo_cut.py` |
| `contact_sheet.py` | Verify a render by eye | `tools/contact_sheet.py out/<reel>.mp4 --every 1.2 --out sheet.jpg` then Read the sheet |

---

## 5. Installed agent skills (89, in `.claude/skills/` and `.agents/skills/`)

| Group | Skills | Load when |
|---|---|---|
| Remotion (official, 12) | `remotion-best-practices` (router — start here), `remotion-markup`, `remotion-render`, `remotion-studio`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-interactivity`, `remotion-maps`, `remotion-multimedia`, `remotion-saas`, `remotion-upgrade` | Before writing any reel code |
| FFmpeg | `ffmpeg-skill` (42 tools: cut, join, fit/reframe, speed, captions, overlays, silence, loudness, stabilise, exports + checks) | Editing real footage; `npx ffmpeg-skill doctor` to check |
| HyperFrames (9) | `hyperframes`, `hyperframes-cli`, `hyperframes-registry` (~450 blocks), `media-use`, `reverse-any-video`, `style-sampling`, `remotion-to-hyperframes`, `figma`, `slideshow` | Reverse-engineering a reference automatically; HTML/GSAP video; decks. CLI: `npx hyperframes@latest doctor` |
| Three.js (13, CloudAI-X, r186) | `threejs-fundamentals`, `-geometry`, `-materials`, `-lighting`, `-textures`, `-animation`, `-loaders`, `-shaders`, `-postprocessing`, `-interaction`, `-performance`, `-react-three-fiber`, `-asset-pipeline` | Any 3D inside a reel |
| Motion craft (iart-ai, 56) | Short-form: `short-form-video`, `caption-animation`, `countdown-video`, `lower-thirds` · Ads: `ad-creative-video`, `launch-video`, `testimonial-video`, `promo-video`, `photo-slideshow` · Type & design: `kinetic-typography`, `animation-principles`, `motion-art-direction`, `shot-composition`, `color-motion`, `beat-sync-editing`, `logo-animation`, `motion-background`, `remotion-video`, `after-effects`, `brand-motion-guidelines` · Data/explainer: `chart-animation`, `animated-infographic`, `presentation-video`, `explainer-video`, `diagram-animation`, `whiteboard-animation`, `isometric-animation`, `wrapped-video`, `map-animation`, `manim` · Code-drawn: `javascript-animation`, `soundtrack`, `generative-illustration`, `particle-system`, `shader-glsl`, `webgl-threejs-motion` (iart's three.js skill, renamed so it doesn't overwrite CloudAI-X's `threejs-animation`) · Web UI motion: `gsap-web`, `svg-animation`, `lottie-animation`, `micro-interaction`, `page-transition-animation`, `60fps-animation`, `accessible-animation`, `glassmorphism`, `ascii-animation` · Other: `audiogram`, `youtube-intro-outro`, `text-message-animation`, `talking-head`, `talking-head-b-roll`, `creative-brief`, `client-revisions`, `motion-pricing`, `video-delivery-specs` | They auto-load from their descriptions. Ignore promo/price advice (`promo-video`) unless Puran asks for an offer |

Not installed (and why): Ghost Editor (Apple-silicon Mac only), Claude Shorts (needs WSL), MotionClone (official repo deleted; HyperFrames `reverse-any-video` covers the job).

---

## 6. Workflow: recreate / hybridise reference videos (proven Nov 29)

1. `ref_breakdown.py <links> --out <scratch>/refs` → Read every sheet. Write down per reference: shot list with timestamps, camera move, transitions (cut times from `refN_info.txt`), type behaviour, colour world.
2. Pick the strongest move from each reference and map it to a beat; keep the brand's protocols (pack never cropped → swap a "giant product pass" for a giant ingredient pass, logo on black for Caveman, etc.).
3. Fetch the live product page (Protocol 2) → claims audit (Protocol 3) → VO script with a humanizer audit line.
4. Assets: pack cut-out (`cutout.py --method white`), ingredient sprite sheets + pattern via `codex_batch.sh` (pack attached as reference-only Image 1 so cookies/ingredients match it), `split_sprites.py` (+ `--solid-interior` for white food), `sprite_check.py`.
5. VO: Gemini one take → `transcribe.py` → `manual_vo_cut.py`.
6. Code the beats (reuse `src/kit` + the coconut reel's `parts.tsx`), type-check, render 10–17 stills, contact-sheet them, fix, then full render → contact sheet + loudness → HQ render.
7. Post package `research/prompts/generated_<date>_<brand>_<slug>.md`; add the product to CLAUDE.md "KNOWN USED REEL PRODUCTS".

---

## 7. Gotchas learned on this machine

- `codex.exe exec --dangerously-bypass-approvals-and-sandbox` is blocked by the Claude Code harness; use `--sandbox workspace-write --skip-git-repo-check` (what `codex_batch.sh` does). Never run Codex jobs in parallel.
- Codex follows "no X" lists loosely (a "chai alone" plate came back with cookies) — Read every image; re-render with the exclusion stated as the point of the shot.
- Pinterest/IG pages are login-walled for scrapers but `yt-dlp` downloads pin videos; caveman.co.in blocks `products.json` to scripts — read product JSON from the page in the browser (`fetch('/products/<handle>.js')`), and search with `/search?q=` (not `?s=`).
- `python3` on PATH is a Windows Store stub that hangs on heredocs — always use `remotion/.tts/Scripts/python`.
- A bash `rm` on a variable path is blocked by the harness safety check; write into fresh folders instead of clearing them.
- ffmpeg `drawtext` crashes here (Fontconfig); label contact sheets with PIL (the tools do).
