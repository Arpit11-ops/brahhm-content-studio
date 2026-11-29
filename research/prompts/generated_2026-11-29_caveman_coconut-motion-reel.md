# Caveman Bakkit Coconut Millet Cookies — "When life gives you coconuts" hybrid motion reel
Date: 2026-11-29 · Format: Reel 9:16, ~20.9s · Build: Codex sprite sheets + pure Remotion motion graphics
Replaces: the 2026-11-28 Bakkit Jeera studio-commercial reel (scrapped by Puran — "didn't like the result one bit")
Assets: `research/prompts/assets/2026-11-29_caveman_coconut-motion-reel/` · Code: `remotion/src/reels/2026-11-29_caveman_coconut-motion/`
Product: Caveman Bakkit Coconut Millet Cookies · caveman.co.in/products/coconut-cookies · live ₹50, in stock (price NOT used — Protocol 5)
SKU reuse: first used in the Nov 14 Children's Day reel; reused at Puran's explicit request.

## REFERENCES (Puran's three Pinterest videos, analysed frame by frame)
| Ref | Video | What we took |
|---|---|---|
| 1 | Bazana Energy Bar (4s, one shot) | 3D ingredient fly-through on a painterly hue-drifting gradient (near pieces huge + blurred, far pieces small); product emerges tiny from depth, rotates and scales to hero |
| 2 | Mad Chef mocktail (15s) | Hero ingredient tiles the whole screen then parts into a frame; slam headline "When life gives you lemons" with burst lines; organic white splash wipe; hero with orbiting ingredients; iris close to a logo on black |
| 3 | Foodstrong Refresh (38s) | One word/phrase per beat sliding in with motion smear; real ingredients framing the corners; faint line-art pattern on a soft ground; hand-drawn arrow callouts round the pack; giant pass-by before the CTA; logo end card |
Pack rule applied: Ref 3's giant pass crops the product; our pack is never cropped, so the giant pass uses cookies sweeping past the lens with the full pack + CTA behind.

## PROTOCOL 3 — CLAIMS AUDIT (live caveman.co.in page)
| Claim | Verdict | Action |
|---|---|---|
| Certified organic ingredients | ✅ | KEEP |
| Sorghum millet · coconut · honey | ✅ | KEEP |
| Coconut powder + desiccated coconut (aroma, texture) | ✅ | KEEP |
| Sweet, crisp; tea time, dessert; work, travel, lunchbox | ✅ | KEEP |
| No artificial flavours, colours or preservatives | ✅ | KEEP |
| Premium margarine | ⚠️ | True, not featured; no "no palm oil" claim made |
| "Delicious", "sunny little treat", "tropical joy", "a treat for every age" | ❌ | REMOVE (banned / fluff) |

## 1. CONTENT ANGLE
RELATE (playful twist on "when life gives you lemons")

## 2. IDEA TITLE
When life gives you coconuts, make cookies

## 3. HOOK
On screen + VO in the first second, over a dense coconut/cookie fly-through: "WHEN LIFE / GIVES YOU / COCONUTS"

## 4. EXECUTION (Remotion)
1. 0–2.6s Ref 1 — 46 sprites (coconut halves, chunks, toasted curls, cookies, millet, honey) fly toward and past the lens in perspective, recycling so the field stays full; painterly Cave Red → coral gradient drifting, faint red line-art pattern, grain. Headline slams line by line on the spoken words, COCONUTS in honey gold with burst lines.
2. 2.6–4.6s Ref 2 — 28 cookies drop in and tile the screen, then part into an elliptical frame; MAKE / COOKIES slams with burst lines; pop SFX. Coconut-milk splash floods the cut and tears open (Ref 2 wipe).
3. 4.6–8.9s Ref 3 — cream world with the line-art pattern; SORGHUM MILLET / REAL COCONUT / A LITTLE HONEY slide in with motion smear (left, right, bottom), corner ingredients slide in and float (millet heap + pinch; coconut half + chunk + desiccated; honey drop falls into a honey crown).
4. 8.9–16.6s Ref 1 + Ref 2 + Ref 3 — pack emerges from depth (5% → 100%, gentle −24° → 0°) through a burst of ingredients, lands with a thump; 8 ingredients orbit it in depth (behind ones blurred); MEET / BAKKIT COCONUT. Then the orbit clears and four hand-drawn arrows draw on to the pack as the VO speaks: CRISP · A LITTLE SWEET · CERTIFIED ORGANIC INGREDIENTS · NO ARTIFICIAL COLOURS OR FLAVOURS.
5. 16.6–19.2s Ref 3 + Ref 2 — two giant cookies sweep past the lens under motion blur, the full pack floats above a quiet outline pill "Shop now on caveman.co.in", then an iris closes to black.
6. 19.2–20.9s Ref 2 — Caveman logo springs in on black (Brand Bible: black always surrounds the logo) with "Shop now on caveman.co.in" beneath.
Audio: Gemini Sulafat VO (one take, `tools/gemini_tts_coconut.py`, cut with `manual_vo_cut.py` at boundaries read from the new GPU `tools/transcribe.py`), super-funky-groove ducked under speech, whoosh/pop/thump SFX on each move.

## 5. VISUAL DIRECTION
Two worlds alternating like the references: painterly Cave Red (Ref 1) for the energy beats, cream + red line-art pattern (Ref 3) for the ingredient words. Blue/black pack is the complementary pop on red. Anton for headlines (cream / honey gold on red, Cave Red / crimson on cream), Inter 800 for callouts, Inter 600 for the CTA. Sprites: Codex sheets on white split with `tools/split_sprites.py --solid-interior` (new flag — white coconut flesh and honey highlights were keying out).

## 6. ON-SCREEN TEXT (live type, NO DOTS, inside IG safe zones)
WHEN LIFE / GIVES YOU / COCONUTS · MAKE / COOKIES · SORGHUM MILLET · REAL COCONUT · A LITTLE HONEY · MEET / BAKKIT COCONUT · CRISP · A LITTLE SWEET · CERTIFIED ORGANIC INGREDIENTS · NO ARTIFICIAL COLOURS OR FLAVOURS · Shop now on caveman.co.in (pill, then under the logo)

## 7. IMAGE PROMPTS
`asset_prompts/sheet_cookies.txt`, `sheet_coconut.txt`, `sheet_grain_honey.txt`, `pattern.txt` (pack as reference-only Image 1 for cookie fidelity; no pack rendered by AI).

## VOICEOVER (Gemini Sulafat)
When life gives you coconuts, / make cookies. / Sorghum millet. / Real coconut. / A little honey. / Meet the Caveman coconut cookie. / Crisp, a little sweet, and no artificial colours or flavours. / Caveman dot co dot in.
("Bakkit" is shown on screen but not spoken — its pronunciation has never been confirmed.)

## 8. CAPTION
Humanizer audit: cut "a sunny little treat" (site fluff → dropped), cut "sweet, crisp and comforting" (rule-of-three adjective stack → "a little sweet"), cut "a treat for every age" (unearned universal claim → dropped).

When life gives you coconuts, make cookies.

Bakkit Coconut is sorghum millet, coconut and a little honey, baked crisp with desiccated coconut on top. A little sweet, made with certified organic ingredients, and no artificial colours, flavours or preservatives.

It travels well, so a pack in the lunchbox or the work bag makes sense. Want a savoury one beside it? Bakkit Jeera is the chai-time pick 🥥
Shop now on caveman.co.in

#CavemanOrganic #CoconutCookies #SnackTime

## 10. WEBSITE CTA
In-reel: outline pill "Shop now on caveman.co.in" on the CTA beat + the same line under the logo on the end frame; spoken "Caveman dot co dot in" as the last VO line. Caption ends "Shop now on caveman.co.in".

## 11. VARIATION
Humanizer audit: cut "the snack you didn't know you needed" (cliché hook → specific lunchbox line), cut "every single bite" (AI intensifier → dropped), cut "guilt-free goodness" (vague wellness phrasing → the verified ingredient list).

Your lunchbox has been asking for this.

Sorghum millet, real coconut and a touch of honey, baked into a crisp star-shaped cookie with desiccated coconut on top. Certified organic ingredients, no artificial colours, flavours or preservatives.

Keep one pack at your desk and one for the ride home 🍪
Shop now on caveman.co.in

#EatLikeACaveman #MilletCookies #TeaTimeSnacks

## 12. WHY IT WILL PERFORM
Frame one is a dense, moving ingredient burst with the hook text and VO landing inside a second — the three-part hook in one shot. The lemons-to-coconuts twist is instantly recognisable and shareable, and it lands on a visual payoff (the screen literally fills with cookies). The structure borrows proven pacing from three high-performing motion ads: an energetic open, a short educational middle (three ingredients, one per beat, easy to remember), a product reveal with depth, and a clean CTA + logo close. Every claim on screen is verified, so the ad is safe to boost.

## 13. BUNDLING SUGGESTION
Caveman Bakkit Jeera Millet Cookies (caveman.co.in, live) — the savoury chai-time partner; surfaced as one natural line in the caption.
