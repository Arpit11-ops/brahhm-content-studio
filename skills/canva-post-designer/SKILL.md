---
name: canva-post-designer
description: Build per-post Canva designs from finished post images — place each image full-bleed on a 4:5 canvas, title the design by brand + angle + date, and drop the post's caption into the design's comments. Credit-free (no Canva AI generation). MUST USE whenever Puran says "put the images in a design", "make Canva designs for the posts", "add these to Canva", "name them by brand and date", "put the caption in the comments", or any close variant, after post images (and captions) already exist.
metadata:
  type: workflow
  triggers: [canva, canva design, put images in design, caption in comments, name by brand and date, per-post design, instagram post design]
---

# Canva Post Designer — Content Studio Workflow

Turn finished post images (the PNGs produced by `codex-image-gen` in `research/prompts/assets/<folder>/`) into editable Canva designs, one per post, each titled by brand + date and carrying its caption in the comments. This is the "put it in Canva" finishing step after the 13-point package and image gen are done.

This skill does NOT design anything with AI. It uses Canva only as a container: a 4:5 canvas with the finished image placed full-bleed, so Puran can add the logo / final touches and publish.

## The hard constraint that shapes everything: NO AI CREDITS

`create-design` and `generate-design` are Canva's **AI** generators and they consume Canva credits. On this account they fail with `{"status":"failed","failure":{"code":"quota_exceeded"}}`. **Do not use them.** Everything below is credit-free:
- `create-upload-url` + HTTP POST — free
- `copy-design` — free (duplicates an existing design)
- `read-design`, `edit-design` (insert_fill / update_title / add_page) — free
- `comment-on-design` — free

So a new design is made by **copying a blank 4:5 seed design**, not by generating one.

## The blank 4:5 seed

Copy a blank 4:5 (1080×1350) Instagram-portrait design as the starting canvas.
- Find it with `search-designs` (sort_by modified_descending): look for a title like **"Blank dark-green Instagram carousel (Instagram Post (4:5))"**. In the Nov-2026 Diwali session the seed was design_id **`DAHZvWjbuhw`** (6 pages, 4:5). Verify it still exists before relying on the id.
- If no blank seed exists, copy any 4:5 design you own; the full-bleed image hides whatever is on it.
- **Known quirk:** the seed's pages carry leftover content ("Fuel your natural best" etc.). The full-bleed image you insert sits on top and hides all of it — it never shows unless someone moves the image. If Puran wants the file truly clean, delete the underlying elements per page (lots of ops); otherwise leave them hidden.

## Image spec

- Finished renders are ~1122×1402 (4:5). Canvas is 1080×1350 (4:5) — same aspect, so full-bleed = **no distortion**.
- Insert every image full-bleed: `insert_fill` with `top:0, left:0, width:1080, height:1350`. A new insert lands on top and covers the seed junk.

## Naming convention

Design title = **`Brand · Short Angle/Hook · Date`**, e.g.:
- `Pusht · Govatsa Dwadashi · Nov 5`
- `Caveman · Gift-Box Label Carousel · Nov 4`
- `Biomart · Lakshmi-Puja Pantry Carousel · Nov 7`

Set it with an `update_title` operation in the same `edit-design` call as the image insert.

## Uploading an image to Canva (free, two steps)

1. `create-upload-url` → returns a single-use `uploadUrl`.
2. POST the raw bytes (NOT multipart, NOT base64):
   ```bash
   curl -s -m 60 -X POST "<uploadUrl>" -H "Content-Type: application/octet-stream" --data-binary "@<path-to-png>"
   ```
   Response: `{"mediaId":"MAHZ..."}` — use that `mediaId` as the `asset_id` in `insert_fill` (`asset_type: "image"`).

**Upload gotchas:**
- Each upload URL is **one-use and expires in ~30 min**. Reusing/expired → `403 forbidden`. Just call `create-upload-url` again for a fresh one and re-POST.
- You can fetch several upload URLs in parallel, then POST them in one bash loop.

## SINGLE-POST flow (5 single-image posts)

Per post:
1. `create-upload-url` → POST the png → get `mediaId`.
2. `copy-design` the seed with `page_numbers:[1]` → new `design_id` (1 page).
3. `read-design` `open_transaction:true`, `filter.fields:["page_metadata"]` → get the page `id` and `transaction_id`. (Every copy gets NEW page ids — always read; never assume.)
4. `edit-design` `finalize:"keep_open"`, `page_index:1`, operations:
   - `{type:"update_title", title:"Brand · Angle · Date"}`
   - `{type:"insert_fill", page_id:"<page id>", asset_type:"image", asset_id:"<mediaId>", alt_text:"...", top:0, left:0, width:1080, height:1350}`
   Inspect the returned after-thumbnail.
5. `edit-design` `finalize:"commit"` (no operations) → saved.
6. `comment-on-design` with the caption (see below).

## CAROUSEL flow (7-slide posts)

1. Upload all 7 slide pngs (7 `create-upload-url` + one bash loop of curls) → 7 `mediaId`s in slide order.
2. `copy-design` the seed WITHOUT `page_numbers` → 6-page design (seed has 6 pages).
3. `read-design` `open_transaction:true` → the 6 page ids + `transaction_id`.
4. `edit-design` `finalize:"keep_open"`, `page_index:1`, operations (ONE call does all of this — multi-page insert_fill in a single call works):
   - `{type:"update_title", title:"..."}`
   - `{type:"add_page", width:1080, height:1350, title:"Slide 7"}`  ← adds the 7th page
   - six `insert_fill` ops, one per page id → slides 1-6 full-bleed
5. `edit-design` `finalize:"commit"`.  ← the added 7th page only materialises after commit
6. `read-design` `open_transaction:true`, `filter.page_indices:[7]` → the 7th page's id + a NEW `transaction_id`.
7. `edit-design` `keep_open`, `page_index:7`, one `insert_fill` for slide 7 → then `commit`.
8. `comment-on-design` with the caption.

> Why the split: `add_page`'s new page id is not readable mid-transaction (page_metadata reads the saved state and warns "offset outside range"). Commit first, then re-read to get it.

## Caption in comments

`comment-on-design` with `design_id` and `message_plaintext` = the post's primary caption. Lead with a label line so it's scannable, then the caption and hashtags:

```
CAPTION (Nov 5 · Pusht · RELATE · Govatsa Dwadashi)

<full caption body>

Shop now on <brand domain>

#Tag1 #Tag2 #Tag3
```

- `message_plaintext` max is **1000 chars** — our captions fit; trim if a long one overflows.
- Offer to add the alternate caption variation (Point 11) as a second comment.
- The comment shows up authored by the account owner and is visible to anyone with design access.

## Deliver

Give Puran each design's `edit_url` (from the `copy-design` / create result) as a clickable link, grouped by posting date. Optionally `export-design` to PNG/PDF if they want flat files, but usually the editable link + caption-in-comments is the deliverable.

## Gotchas recap

- NEVER call `create-design` / `generate-design` (AI, quota-blocked). Copy a seed instead.
- Upload URLs are single-use / ~30-min; 403 → get a fresh one.
- Every copied design has fresh page ids — `read-design` each one.
- Carousel 7th page: commit, then re-read for its id.
- `insert_fill` full-bleed covers the seed's hidden leftover content (acceptable; strip only if asked).
- `edit-design` requires `page_index` when applying operations; `commit`/`cancel` go in their own call with no operations.
- Images live in `research/prompts/assets/<date>_<brand>_<slug>/` (`hero.png`, or `slide_1..7.png`; use the latest `hero_vN.png` if the image was revised).

## What this skill does NOT do

- Does not generate or edit the post image (that's `codex-image-gen` / Protocol 6).
- Does not write the caption (that's Protocol 9, in the 13-point package).
- Does not apply a brand kit or brand template (would need Canva credits / a template id).
