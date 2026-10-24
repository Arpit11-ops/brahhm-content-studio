# Reel Scrape — Caveman Lane Refresh
**Scrape date:** October 8, 2026
**Apify run:** `1Vze6lXVdJc0HVKFg` · dataset `s1WtaYqLKK51kQi1f`
**Scope:** 75 reels, published 2026-07-27 → 2026-10-07
**Accounts:** `slurrpfarm`, `yogabars.in`, `earlyfoods`, `thewholetruthfoods` (the millet-snacks/cookies cohort that maps to Caveman Organic per `competitor_accounts.json`)
**Why:** `reel_format_angle_library.md` was dated July 27 — 73 days stale against its own 30-day re-scrape trigger.

Note: the scrape returns tagged creator posts alongside brand-owned posts, so the set includes paid/UGC partner reels. Brand-owned and creator-owned are separated below because they behave very differently.

---

## Leaderboard — brand-owned reels

| Views | Account | Len | Hook / structure |
|---|---|---|---|
| **8,896,382** | yogabars.in | 90s | "Plot twist: the next breakthrough in protein wasn't more protein 👀 Watch till the end…" |
| **5,173,331** | slurrpfarm | 46s | "'Mumma, I'm hungry!' Three words that can come at any time" → new Double Choco cookie |
| **2,367,138** | slurrpfarm | 55s | "'Mumma, can I have noodles?'" → millet instant noodles, No Maida + air-dried proof stack |
| 522,664 | thewholetruthfoods | 127s | "5 chefs, 1 mystery ingredient, go wild" — The Great Ingredient Experiment |
| 181,012 | slurrpfarm | 64s | Expert quote card: "You decide what food and when. Your toddler decides whether to eat" |
| 119,328 | thewholetruthfoods | 128s | "The whole truth of dates :)" |
| 72,452 | thewholetruthfoods | 38s | "No, soy won't give you boobs." |
| 66,720 | yogabars.in | 38s | "CHASE YOUR ULTIMATE" — type-led product hero |
| 37,423 | thewholetruthfoods | 336s | GLP-1 weight-loss drugs explainer |
| 22,512 | thewholetruthfoods | 25s | "What does the FSSAI logo actually mean?" |

## Leaderboard — creator / UGC reels

| Views | Creator | Brand | Note |
|---|---|---|---|
| 9,409,737 | natashaagandhi | thewholetruthfoods | "Comment PROTEIN for my vegetarian protein planner" — **24,252 comments** |
| 389,816 | nush.nushh | yogabars.in | "Comment PROTEIN and I'll DM you the link" |
| 239,316 | thebombaydon | (hazelnut bar) | Hindi label-flip weighing-scale audit |
| 214,139 | arushi.chawla | thewholetruthfoods | HYROX event partnership |
| 140,285 | arushi.chawla | thewholetruthfoods | HYROX training/recovery |
| 120,731 | mymomvibes | slurrpfarm | Sprouted ragi vella dosai recipe twist |
| 101,468 | momslikeus\_ | slurrpfarm | Monsoon easy-digest mom confessional |
| 100,186 | fitspirit19 | yogabars.in | "finally picked the right kind of bars" |

---

## Four patterns that are NEW since the July library

### 1. The curiosity-gap plot twist beats everything — and it is 90 seconds long
yogabars.in's 8.9M reel runs **90 seconds** on an explicit "watch till the end" promise, with the payoff withheld (the breakthrough "wasn't more protein"). This directly **overturns PART C finding #6** of the July library, which concluded that anything over 60s under-performs unless it carries founder vulnerability. It does not. A withheld payoff buys the length on its own.

**Correction to log:** length is not the variable. An unresolved question is. A 90s reel that opens a loop in second one outperforms a 20s reel that resolves immediately.

### 2. Brand-owned kid-demand quote hooks are out-earning the mom-UGC machine by ~20x
Both of slurrpfarm's multi-million reels open on a **quoted line of child dialogue** — "Mumma, I'm hungry!" and "Mumma, can I have noodles?" — then answer it with a new SKU plus a short stack of negative proofs (No Maida, air-dried not palm-fried, no preservatives).

The July library's PART C finding #3 said mom-UGC creator partnerships were Slurrp Farm's scaling engine, averaging 40K–256K. Those partnerships are still running at exactly that range. But the **brand-owned** kid-quote posts are doing 2.4M and 5.2M. The engine moved in-house.

What makes it work: the hook is a line of real dialogue the audience hears in their own kitchen, so it reads as recognition rather than advertising. The product arrives as the *answer to a question already asked*, not as an announcement.

### 3. Label-flip weighing-scale audit — a format we do not have
`thebombaydon`, 239K, in Hindi, on a hazelnut bar:

> "HAZELNUT LIKHNA EASY HAI. Packet palatke 35% likhna is the test. ₹199. 55g bar. 19.25g hazelnut. Mera kaam convince karna nahi hai. Mera kaam packet ko scale pe rakhna hai. Palto. Percentage dekho. Verdict wahin milega."

The creator physically flips the pack, reads the declared percentage off the back, and puts the bar on a weighing scale to show the gram weight matches the claim. No adjectives, no verdict delivered by the presenter — the pack convicts or acquits itself.

This is the **Label Padhega India movement rendered as a physical demo**, and it is the single most Caveman-native format in the scrape. It is not among the 30 formats in the library. Logging as **Format #31**.

Caveman caveat: our own packs would be the ones flipped, so this is a self-audit, not a competitor attack — which is the stronger and safer version anyway.

### 4. The blunt one-line myth-buster is compressing
"No, soy won't give you boobs." — 38s, 72K, zero preamble. The July library clocked myth-busters at 30–40s; they are holding at the short end and the copy is getting flatter and more spoken. No setup sentence, no "here's the whole truth" framing before the claim. The denial *is* the hook.

---

## Things the July library got right and the scrape re-confirms

- **Myth-busters remain Whole Truth's reliable lane** (dates 119K, soy 72K, FSSAI 25K).
- **Long-form works for TWT specifically** — but now we know it is the open loop doing the work, not the vulnerability (see #1).
- **Low hashtag counts on brand-owned winners.** The 2.37M noodles reel ran zero hashtags. The 5.17M cookie reel ran five. Hashtag count is not a lever at this scale.
- **Negative-proof stacks outperform positive claims.** Every slurrpfarm winner lists what is *absent* (no maida, no palm oil, no preservatives, not deep-fried) rather than what is present. Matches our Protocol 3 claims discipline exactly — the compliant construction is also the higher-performing one.

---

## Not usable for us

- **Comment-trigger lead magnets.** The two biggest creator reels in the set (9.4M / 390K) are both "Comment KEYWORD and I'll DM you the link," and the 9.4M one pulled 24,252 comments. This is the single highest-leverage mechanic in the scrape and **Protocol 10 forbids it** — ManyChat retired July 2026, all CTAs route to the brand website. Noting the cost of that decision honestly: it is large. Not proposing we reverse it, and it is not my call to.
- **HYROX / event-partnership content** (4 reels, 140K–214K). Needs a real sponsorship budget and a live event.
- **Protein-category creator seeding.** Not our category.

---

## Library updates to apply to `reel_format_angle_library.md`

1. Add **Format #31 — Label-Flip Weighing-Scale Audit** (ATTACK — category lie / EDUCATE — decode). Pack flipped to back, declared percentage read aloud, gram weight shown on scale. Hindi or English. Brand-safe as a self-audit.
2. Add **Format #32 — Kid-Demand Quote Hook** (RELATE — mom/parent). Opens on quoted child dialogue, answers with SKU + negative-proof stack. Brand-owned, not UGC.
3. Add **Format #33 — Mystery Ingredient Chef Experiment** (CONVERT — proof). N chefs, one undisclosed ingredient, reveal at end. Needs budget; parked.
4. **Revise PART C finding #6.** Replace "longer reels only work with a genuinely deep story" with "length is bought by an unresolved question, not by duration discipline — a 90s open loop beat every short reel in the Oct cohort."
5. **Revise PART C finding #3.** Mom-UGC is no longer Slurrp Farm's top engine; brand-owned kid-quote launches are, by roughly 20x.
