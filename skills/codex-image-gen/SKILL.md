---
name: codex-image-gen
description: Generate a Content Studio post image by handing a written GPT Image 2.5 prompt (plus the local pack reference file) to the OpenAI Codex CLI, which calls its native image tool and saves the PNG into the repo. MUST USE whenever Puran says any of "generate the image", "make the image", "run codex", "codex it", "gen the image", "create the image", "produce the still", or otherwise asks Claude to actually render the still after a Point 7 prompt has been locked in the current turn. Removes the copy-paste-into-ChatGPT step of the standard Content Studio 3.4 image workflow.
metadata:
  type: workflow
  triggers: [image generation, codex, gpt image 2, gpt image 2.5, render still, generate image, run codex]
---

# Codex Image Gen — Content Studio Workflow

Skip the copy-paste. When a Point 7 GPT Image 2.5 prompt is already locked and Puran says "generate the image" (or any close variant), hand the prompt straight to the OpenAI Codex CLI. Codex has native image generation — it will call its own image tool, honour the reference pack photo(s), and save the PNG into the repo. You then deliver the file back to Puran via `SendUserFile`.

This skill assumes:
- A locked GPT Image 2.5 prompt exists in the current turn (Point 7 of the standard 13-point package, written in Protocol 6 v3.4 prose format with preservation clause + reference-role assignment + appears-exactly-once text spec).
- The pack reference file path(s) is known (Point 7's upload flag line, sourced from `C:\Users\arpit\Documents\storage\arpan organic\[brand]\...`). Multi-pack renders may attach 2-5 refs — order matters (Image 1 first, Image 2 second, etc, matching the role assignment in the prompt).
- Puran has already confirmed Point 6 (in-image text table). Do not run this skill before Point 6 confirmation — that is a Protocol 6 gate.

## Model and quality tiers — API / ChatGPT only, never sent to Codex

> **Codex's built-in image tool has no model, size or quality settings.** If the exec instruction *demands* `gpt-image-2.5-flare`, a size or a quality tier, Codex reads the request as unmet and **refuses to call the tool at all**. It reports "no controls to select…", saves nothing, and exits in about 30 s. This was confirmed 2026-10-08: 2 of 7 renders refused under the old wording, and 7 of 7 succeeded once it was relaxed. Keep the tiers below in the Point 7 header for Puran's reference and the manual ChatGPT path. Do **not** put them in the Codex exec instruction. Shape goes in the prompt text ("Square 1:1", "Vertical 2:3") plus a soft "Preferred shape" line.

### Model tier picker (2.5 API)

- **Default → `gpt-image-2.5-flare`** — daily posts, single-pack heroes, most carousels. Speed-optimized, same quality as the ChatGPT UI, 50% lower latency than 2.0.
- **Premium → `gpt-image-2.5-sunburst`** — HF wellness hero, Caveman lookbook, any multi-pack composition, any post where label distortion is fatal. Longer generation, tighter edit precision.

Puran can request premium explicitly ("run sunburst" / "premium render") or the skill auto-routes to sunburst when the prompt contains 2+ pack references OR the brand is HF or Caveman AND the render is a hero shot.

### Quality tier picker

- `high` (default) — standard posts
- `xhigh` — information-dense EDUCATE posts, T75 Amazon A+ carousels, HF callout-heavy hero shots, price-pill + trust-ribbon + multi-callout compositions
- `max` — hero-slide reels, brand pitch decks, multi-pack fidelity-critical renders

Puran can override ("run xhigh" / "max quality") or the skill auto-bumps to xhigh when the prompt contains 4+ text zones.

## Binary and paths

- **Codex CLI binary: never hardcode it. Resolve it on every run.** The desktop app moves the binary to a new hashed folder on each update, and as of Nov 2026 `~/.codex/config.toml` no longer contains `CODEX_CLI_PATH` (the old `sed` one-liner also breaks inside the Bash tool). Use:
  ```bash
  CODEX="$(grep -oE "^CODEX_CLI_PATH = '[^']+'" ~/.codex/config.toml 2>/dev/null | cut -d"'" -f2 | tr '\\' '/')"
  [ -f "$CODEX" ] || CODEX="$(ls -d /c/Program\ Files/WindowsApps/OpenAI.Codex_*_x64__*/app/resources/codex.exe | sort -V | tail -1)"
  ```
  Or just use `bash remotion/tools/codex_batch.sh <prompts_dir> --ref <pack.png> --shape "…"`, which does this resolution plus the sequential loop, skip-existing and cache recovery for you (see `VIDEO_TOOLKIT.md` §4).
- **Exec flags:** `--dangerously-bypass-approvals-and-sandbox` is blocked by the Claude Code harness. Use `exec --sandbox workspace-write --skip-git-repo-check` and run Codex from the scratchpad folder (that is what `codex_batch.sh` does).
  Never use the sandbox binary at `/c/Users/arpit/.codex/.sandbox-bin/codex.exe`. Its model whitelist went stale server-side on 2026-09-25.
- **Codex saves to a path without spaces; you copy it into the repo.** Codex's internal `cmd.exe /c copy` breaks on paths with spaces (`NITRO 4 BACKUP`, `IMPORTANT WORK`). The render succeeds but delivery fails. So point Codex at the session scratchpad, which has no spaces, then `cp` the PNG into the repo asset folder yourself.
- Scratchpad root: `C:\Users\arpit\AppData\Local\Temp\claude\C--NITRO-4-BACKUP-IMPORTANT-WORK-brahhm-content-studio\<session>\scratchpad\`. Use whatever value appears in the `Scratchpad Directory` note at the top of the session.
- Asset output root: `research/prompts/assets/`
- Per-post asset folder: `research/prompts/assets/YYYY-MM-DD_<brand>_<slug>/`
- File naming: `hero.png` for the first attempt, `hero_v2.png`, `hero_v3.png`, etc. for iteration re-runs after feedback.

## Workflow

Run these steps in one turn — do not sequence them across multiple Claude turns unless a step fails.

### 1. Prepare the prompt file

Write the locked Point 7 prompt verbatim to the scratchpad as a single `.txt` file, one prompt per file. Name it descriptively so multiple runs in a session do not overwrite each other:

```
<scratchpad>/<brand>_<product-slug>_prompt.txt          (first attempt)
<scratchpad>/<brand>_<product-slug>_prompt_v2.txt       (second attempt after feedback)
```

Use the Write tool for this — do not echo/heredoc via Bash. Codex reads the file directly, so encoding matters (UTF-8 with the em-dashes, middots, and curly quotes preserved exactly as Protocol 6 requires).

### 2. Prepare the output folder

Ensure the per-post asset folder exists:

```bash
mkdir -p "research/prompts/assets/YYYY-MM-DD_<brand>_<slug>"
```

Use the same folder across iterations of the same post so `hero.png`, `hero_v2.png`, `hero_v3.png` accumulate in one place. This mirrors how VEE templates are versioned.

### 3. Invoke Codex

Call Codex CLI with `exec --sandbox workspace-write --skip-git-repo-check`, run from the scratchpad folder, so it runs non-interactively. The instruction must be direct (read the prompt file verbatim, attach refs in order, call the tool once, save to the given path) and must **not** ask for a model, size or quality the tool can't set.

```bash
CODEX="$(grep -oE "^CODEX_CLI_PATH = '[^']+'" ~/.codex/config.toml 2>/dev/null | cut -d"'" -f2 | tr '\\' '/')"; [ -f "$CODEX" ] || CODEX="$(ls -d /c/Program\ Files/WindowsApps/OpenAI.Codex_*_x64__*/app/resources/codex.exe | sort -V | tail -1)"
"$CODEX" exec --sandbox workspace-write --skip-git-repo-check \
  "Use your built-in image generation tool to create exactly one image. The full image prompt is in this file: <PROMPT_FILE_PATH> — read it and pass it to the image tool verbatim, character for character, without condensing or rewriting it. Use the reference image(s) at these paths, attached in this exact order: Image 1 = <PACK_1_PATH>, Image 2 = <PACK_2_PATH>. Your image tool has no model, size or quality settings; that is expected and fine — use its defaults and proceed with the call. Preferred shape for this image: <1024x1024 | 1024x1536 | 1536x1024>. After the tool returns, save the resulting PNG to exactly this path: <SCRATCHPAD_OUTPUT_PATH_NO_SPACES> . Call the image tool exactly once. Do not write code, do not use Python, do not call any API directly." \
  > "<SCRATCHPAD>/<name>.codex.log" 2>&1
```

Wrap this in one Bash call with `timeout: 420000`. A render normally takes 60–100 s. Drop the reference line entirely for asset renders that have no pack ref.

Notes on the instruction wording:
- **"Has no model, size or quality settings; that is expected and fine"**: this line is what stops the refusal. Remove it and Codex may decline the call.
- **"Verbatim, character for character, without condensing"**: Codex otherwise tends to summarise long Protocol 6 prompts before sending them.
- **"Do not write code / Python / API"**: otherwise Codex sometimes writes a wrapper script instead of using its tool.
- **"Attached in this exact order"**: 2.5 respects Image 1 / Image 2 role labels only when the attachment order matches the prompt.
- **Shape**: put the ratio in the prompt text itself ("Square 1:1", "Vertical 2:3"). The "Preferred shape" line is a soft hint. Codex's 1:1 default came back at 1254×1254. For a strict 4:5 feed crop, render and crop, or see `feedback_codex_4_5_aspect`.

**Sequential only, never parallel.** Concurrent jobs copy each other's PNGs out of the shared `~/.codex/generated_images` cache. For a batch of assets, use a runner script that loops through the jobs one at a time and skips any output that already exists.

### 4. Verify and deliver

Codex's own "done" message is not proof. Check the file:

```bash
ls -la "<SCRATCHPAD_OUTPUT_PATH>" && md5sum "<SCRATCHPAD_OUTPUT_PATH>"
```

- **File present**: copy it into the repo, e.g. `cp "<scratch>/hero.png" "research/prompts/assets/<folder>/hero.png"`, then **Read the image** to inspect it before sending.
- **File missing**: read the tail of `<name>.codex.log`.
  - If it contains *"no controls"*, *"can't guarantee"* or *"did not call"*, Codex **refused**. Fix the wording (step 3) and rerun.
  - Otherwise the render probably succeeded but the save failed (ghost-save). Recover the newest PNG written after the job started:
    ```bash
    find /c/Users/arpit/.codex/generated_images -name "*.png" -newermt "@<job_start_epoch>" -printf "%T@ %p\n" | sort -n | tail -1
    ```
- md5 every output. Two jobs returning the same md5 means cache cross-contamination, almost always from parallel runs.

Then deliver:

```
SendUserFile({
  files: ["<absolute repo path>/hero.png"],
  caption: "<Brand> <date> · <angle> — <one-line what to check>",
  status: "proactive",
  display: "render"
})
```

Use the absolute path. A relative path fails if the shell's working directory has drifted into `remotion/`.

### 5. Iterate on feedback — SURGICAL EDIT FIRST, regen only if needed

When Puran flags something off (typography too small, chip colours wrong, mound flat, callout unreadable, etc.), the default fix under 2.5 is a **surgical single-change edit** on the previous image, NOT a full regeneration from scratch. 2.5's multi-turn edit stability makes edits preserve everything else reliably.

**Surgical edit path (default):**
1. Write a targeted Change / Preserve / Constraints block:
   ```
   Change: [one specific thing — e.g. "move the left price pill 8% down, keeping its size and colour"]
   Preserve: [everything else, listed]
   Constraints: [no new elements, no colour shift on the pack, no re-render of any preserved item]
   ```
2. Write this as a small edit-prompt file: `<brand>_<slug>_edit_v2.txt`
3. Run Codex again with the previous `hero.png` as the base image:
   ```bash
   CODEX="$(grep -oE "^CODEX_CLI_PATH = '[^']+'" ~/.codex/config.toml 2>/dev/null | cut -d"'" -f2 | tr '\\' '/')"; [ -f "$CODEX" ] || CODEX="$(ls -d /c/Program\ Files/WindowsApps/OpenAI.Codex_*_x64__*/app/resources/codex.exe | sort -V | tail -1)"
   "$CODEX" exec --sandbox workspace-write --skip-git-repo-check \
     "Use your built-in image tool to edit the image at <PREVIOUS_HERO_PATH>. The edit instruction is in this file: <EDIT_FILE_PATH> — read it and pass it to the tool verbatim. The tool has no model, size or quality settings; that is expected — use its defaults and proceed. Save the edited PNG to exactly: <SCRATCHPAD_OUTPUT_PATH> . Call the tool once. Do not write code." \
     2>&1 | tail -30
   ```
4. Save to `hero_v2.png` in the same asset folder.
5. Deliver via `SendUserFile`.

**Full regen path (only when surgical edit fails or the composition needs a fundamental rethink):**
1. Rewrite the Protocol 6 prompt in Claude with the targeted fixes.
2. Present the revised Point 6 text table (only the changed rows) and get quick confirmation.
3. Write a new prompt file: `<brand>_<slug>_prompt_v2.txt` (v3, v4, …).
4. Run Codex again in generation mode, saving to `hero_v2.png` (v3, v4, …) in the same asset folder.
5. Deliver via `SendUserFile`.

Keep every version on disk. Puran often compares v1 vs v2 to decide which direction is closer.

## Failure modes and how to catch them

**Codex refuses to call the image tool (most common since late Sept 2026).**
Symptom: job ends in about 30 s, no PNG, and the log says something like "the available image tool has no controls to select gpt-image-2.5-flare, set 1024×1024, or set high quality… I did not call it."
Cause: the exec instruction demanded a model, size or quality the built-in tool can't set.
Fix: use the step 3 wording, which states those settings don't exist and to use the defaults. Do not retry the old wording; it fails non-deterministically.

**Binary not found / outdated binary.**
Cause: a Codex desktop update moved it to a new hashed folder.
Fix: always resolve `CODEX` from `~/.codex/config.toml` (see Binary and paths). Never hardcode it.

**Killed a runner, but a render keeps going.**
Stopping the parent shell does not kill the `codex.exe exec` child, and a loop script can keep launching jobs, so you end up with two runners writing to the same cache. Find your jobs by command line and kill only `codex.exe … exec` processes and their runner `bash` tree:
```powershell
Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*codex.exe*exec*' -or $_.CommandLine -like '*run_codex*' } | Select ProcessId,ParentProcessId,CreationDate,CommandLine
```
**Never kill the `codex.exe … app-server` process.** That is Puran's IDE ChatGPT extension, not a render.

**Render succeeded, file missing (ghost-save or short-path copy bug).**
Cause: the save or copy step failed, usually on a path with spaces.
Fix: always target a scratchpad path without spaces, and recover from the cache with `find … -newermt` (step 4).


**Codex silently condensed the prompt.**
Symptom: image lacks text zones, chips missing, or the wrong headline appears. Cause: Codex summarised before calling the image tool.
Fix: re-run with an even more explicit "verbatim, character-for-character, do not condense" line prepended to the exec instruction.

**Codex wrote a Python script instead of using its image tool.**
Symptom: exec output shows `python -c` or writes to `.py` files, no PNG saved.
Fix: add `"Do NOT write any Python code. Do NOT call the OpenAI API directly. Use only your built-in image generation tool."` to the exec instruction. Re-run.

**Codex saved to its cache but did not copy to the destination.**
Symptom: exec log mentions `.codex/generated_images/<uuid>/call_*.png` but the destination path is empty.
Fix: pull the source path from the exec log and copy manually:
```bash
cp "/c/Users/arpit/.codex/generated_images/<uuid>/call_*.png" "research/prompts/assets/<folder>/hero.png"
```

**Pack image is missing from the local storage folder.**
Symptom: bottle shape/label wrong in the render.
Fix: this is a Protocol 2 problem, not a codex problem. Locate the correct pack file first (per CLAUDE.md `Fetch Pack Image` step), then re-run.

**Wrong SKU rendered (pack swap).**
Symptom: uploaded the sunflower pack as reference, render came back with a different HF SKU (cashew nuts, almonds, etc). Cause under 2.5: reference-role assignment missing from the prompt, OR attachment order did not match the prompt's role labels, OR the preservation clause did not name the specific SKU + colour + illustration to preserve.
Fix: add all three (role assignment + preservation clause with SKU-specific detail + explicit `no SKU substitution` in the negatives block) to the Point 7 prompt, then re-run. If it swaps again, route to `gpt-image-2.5-sunburst` — sunburst holds SKU identity harder than flare.

**Duplicate text zones (headline appears twice, price pill duplicated, etc).**
Symptom: 2.5 renders correct text but twice on the canvas.
Fix: verify every text zone in the prompt uses `render exactly once: '...'` phrasing, and the negatives block includes `no duplicate text zones, no repeated headlines, no repeated callouts, no repeated price pills`. Re-run.

**Codex exec hangs past the 7-minute timeout.**
Cause: OpenAI image tool queue is backed up.
Fix: re-run once. If it hangs again, tell Puran the tool is congested and fall back to the manual paste-into-ChatGPT workflow for that image only.

## What this skill does NOT do

- Does not write the GPT Image 2.0 prompt. That is Protocol 6's job — this skill only executes the prompt you already have.
- Does not fetch the product description. That is Protocol 2's job — done before Point 7 is even written.
- Does not fetch the pack image from local storage. That is CLAUDE.md's `Fetch Pack Image` step — done before Point 7.
- Does not run the Protocol 3 claims audit. That is a Protocol 3 gate — done before Point 6.
- Does not decide the caption, hashtags, or CTA. Those are Points 8, 10, 11 of the 13-point package.
- Does not animate the image, stitch reels, or handle Grok Agent Mode. That is Protocol 8.

This skill is one bottleneck removed: the copy-paste from Claude's Point 7 prompt into ChatGPT and back. Everything else in the 13-point package still applies.

## Why this works

Codex CLI has direct access to OpenAI's image tool with Puran's own auth already configured (`~/.codex/auth.json`). It is the same underlying `gpt-image-2.5` model family Puran would hit in ChatGPT, but scripted. The prompt file trick avoids shell-escaping hell for the long Protocol 6 v3.4 prose. The `hero.png` / `hero_v2.png` versioning mirrors how VEE templates iterate.

The one thing to watch is that Codex is an agent — it may occasionally decide to "help" by rewriting the prompt, writing a wrapper script, downgrading the model, or explaining what it plans to do before doing it. The exec instruction is written defensively to shut down all four tendencies. Re-read step 3 if a render comes back looking generic or missing preservation elements — usually a Codex summarisation is the reason.
