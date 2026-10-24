# Motion Graphics Reel References — Remotion-Buildable
**Scrape date:** October 8, 2026
**Purpose:** find motion-graphics reels we can actually rebuild in `./remotion/`, with the video files on disk for frame-by-frame study.
**Apify runs:** `4YZaP4sHIy3fZsj6c` (hashtag sweep, discarded) · `vPJlz7AMEiGRx3ULT` (design-led Indian accounts, dataset `MElz6wa5gNerGe8Mt`)

## Feasibility filter used

Our Remotion workspace can rebuild: live typography, SVG path draw-on, layered parallax, pack cut-outs, masks/wipes, `interpolate()` transforms, counters, grain overlays, Kokoro VO, Pixabay music.
It cannot rebuild: 3D renders, particle/fluid simulation, character performance animation, live action.

Everything below was judged by **looking at contact sheets**, not by metadata.

---

## What got discarded and why

**Hashtag route (`#kinetictypography`, `#motiongraphics`, `#packaginganimation`, `#foodbranding`)** — 79 posts, only 10 were video. Those 10 were 2018–2022 Blender/CGI showreels at 19–175 views, mostly 16:9 or square. Instagram's hashtag "top posts" surface is stale and image-weighted. Not worth re-running; go straight to accounts.

**zomato (14.3M, 45s)** — live-action film with a dog and a plastic-packaging message. Beautiful, not buildable.
**zomato Sept 22 burst (163K–363K, 3.7–8.8s)** — looked like a kinetic-type series from metadata. It is not: celebrity live-action clips (The Great Khali with sugarcane) with a subtitle line. Discarded.
**cred_club (1.97M, 30s)** — live-action VFX film with a prosthetic character. Not buildable.
**swiggyindia (9.3M / 3.0M / 1.0M)** — live action with subtitle overlays.

---

## KEEP — the Paper Boat illustrated memory system

Four reels, one identical system, 105K–422K views each, **7–13 seconds**, and **zero product on screen in any of them**. This is the single most rebuildable high-performing format found.

| File | Views | Len | Scene |
|---|---|---|---|
| `paperboatdrinks_DbOLRHNILD4.mp4` | 422,118 | 12.8s | Chalk dropped in water → vertical pan up a blackboard as cursive handwriting draws itself |
| `paperboatdrinks_DRhrjISE8hj.mp4` | 271,515 | 10.0s | Father tugs daughter's hoodie strings tight before she leaves |
| `paperboatdrinks_DQ9ZTB7k1rJ.mp4` | 185,013 | 7.0s | Child at a terrace railing watching birds and a setting sun |
| `paperboatdrinks_DbgHr92M6yR.mp4` | 180,611 | 10.2s | Two schoolgirls sulking, then "Three minutes later.." they are friends again |

### The system, decomposed

1. **One hand-drawn illustrated scene**, muted nostalgic palette, visible paper-grain texture over the whole frame.
2. **Limited animation only** — three or four layers drifting at different rates. Birds cross, a sun rises, a hand moves, clouds slide. Nothing is fully character-animated; it reads as a moving illustration, not a cartoon.
3. **Logo locked top-centre** the entire duration, small and quiet.
4. **One line of copy**, handwritten-style face, appearing in the upper-middle around 40–60% through, revealed line by line and then held to the end. Lowercase, gentle, no caps, no exclamation.
5. **A beat of delay before the payoff.** `DbgHr92M6yR` literally writes "Three minutes later.." as the turn.
6. **No product, no pack, no CTA, no price.** The brand is the feeling; the logo does all the selling.
7. **7–13 seconds.** Short enough to loop invisibly.

### How each piece maps to Remotion

| Paper Boat technique | Our build |
|---|---|
| Layered parallax scene | Separate PNG layers in `public/`, each `translateX/Y` via `interpolate()` at different rates |
| Cursive handwriting drawing itself (`DbOLRHNILD4`) | SVG path + `strokeDasharray` / `strokeDashoffset` animated on frame. `@remotion/paths` is already in the workspace — mind the `getPointAtLength` null-fallback gotcha |
| Vertical camera pan up the blackboard | One tall background layer, `translateY` interpolate with `Easing.inOut` |
| Line-by-line text reveal | Per-line opacity + small `translateY`, staggered. If we add VO, drive the stagger off Kokoro word timings per the skill's sync technique |
| Paper grain | Single tiling grain PNG at low opacity as a top layer |
| Logo lock | Static `<Img>`, top-centre, outside the safe zones |

### Honest caveat

The illustrations are the whole format. Paper Boat has an illustrator; we do not. We would need either commissioned artwork or GPT Image 2.5 stills built as **separate layers** (background / midground / subject / foreground) so they can be parallaxed — which is a different and more demanding ask than our usual single-still prompts, and GPT will not reliably produce clean layer separation. This is the real cost of the format and it should be decided before anything is promised.

A lighter variant that avoids the problem: keep the system (grain, locked logo, one quiet line, 10s, no product) but build the scene from **flat geometric shapes and typography** rather than illustration. That is fully in our control and still differentiated.

---

## KEEP (secondary) — the replica-UI reveal

`swiggyindia_DcTWQRLsC59.mp4` — **3,950,305 views, 7.3 seconds, 162 KB.**

A pixel-replica of an Instagram DM thread. Static profile card, then message bubbles appear one at a time, with a sticker-style caption bar pinned at the top. The file is 162 KB for 7 seconds because almost nothing moves — it is flat UI and type.

Trivially buildable in Remotion: styled divs, bubbles staggered in with opacity plus a small `translateY`, done.

**Do not copy this one as-is.** It works by impersonating a real person's Instagram profile for a ragebait joke. That is both off-brand for us and the kind of thing that ages badly. The reusable part is the *mechanic* — a familiar interface rebuilt faithfully, revealing one line at a time — not the prank.

A clean use of the mechanic: a replica of a product label's ingredient panel, lines appearing one at a time, which lands straight on the Label Padhega India territory and pairs with Format #31 from the format library.

---

## Files here

Each reel is saved as `<account>_<shortcode>.mp4` with its contact sheet as `sheet_<account>_<shortcode>.png`. Total 11 MB.

Note: these are competitor videos held for internal study only. Do not republish, re-upload, or lift artwork from them.
