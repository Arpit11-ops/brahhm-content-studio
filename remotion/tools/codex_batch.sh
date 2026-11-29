#!/usr/bin/env bash
# Sequential Codex (GPT Image) renders for a folder of prompt files.
#
#   bash tools/codex_batch.sh <prompts_dir> [--ref <image>] [--shape "1024x1536 (vertical)"] [--only "a b c"]
#
# Every <name>.txt in <prompts_dir> (except common.txt) becomes <prompts_dir>/<name>.png.
# Existing PNGs are skipped, so re-running only renders what is missing (delete a PNG to redo it).
# NEVER run two of these at once: parallel Codex jobs copy each other's PNGs out of the shared
# ~/.codex/generated_images cache. Paths must not contain spaces (Codex's copy step breaks on them),
# so keep <prompts_dir> in the session scratchpad and copy the PNGs into the repo afterwards.
#
# Shape notes: a vertical request comes back as native 9:16 (941x1672); landscape as 1536x1024;
# square as ~1254x1254. Codex's image tool has no model/size/quality controls — never ask for them.
set -u
DIR="${1:?usage: codex_batch.sh <prompts_dir> [--ref img] [--shape s] [--only 'a b']}"; shift
REF=""; SHAPE="1024x1536 (vertical)"; ONLY=""
while [ $# -gt 0 ]; do
  case "$1" in
    --ref) REF="$2"; shift 2;;
    --shape) SHAPE="$2"; shift 2;;
    --only) ONLY="$2"; shift 2;;
    *) echo "unknown arg $1"; exit 2;;
  esac
done

# Resolve the Codex CLI: config.toml CODEX_CLI_PATH if present, else the newest desktop-app build.
CODEX="$(grep -oE "^CODEX_CLI_PATH = '[^']+'" ~/.codex/config.toml 2>/dev/null | cut -d"'" -f2 | tr '\\' '/')"
if [ -z "$CODEX" ] || [ ! -f "$CODEX" ]; then
  CODEX="$(ls -d /c/Program\ Files/WindowsApps/OpenAI.Codex_*_x64__*/app/resources/codex.exe 2>/dev/null | sort -V | tail -1)"
fi
[ -f "$CODEX" ] || { echo "Codex CLI not found (install the ChatGPT/Codex desktop app, then 'codex login')"; exit 1; }
echo "codex: $CODEX"

cd "$DIR" || exit 1
names="$ONLY"
[ -z "$names" ] && names="$(ls *.txt 2>/dev/null | sed 's/\.txt$//' | grep -v '^common$')"
[ -z "$names" ] && { echo "no prompt .txt files in $DIR"; exit 0; }
for k in $names; do
  out="$DIR/$k.png"
  [ -f "$out" ] && { echo "skip $k (exists)"; continue; }
  start=$(date +%s); echo "=== $k start $(date +%T)"
  refline=""; [ -n "$REF" ] && refline="Use the reference image at this path as Image 1: $REF ."
  timeout 480 "$CODEX" exec --sandbox workspace-write --skip-git-repo-check \
    "Use your built-in image generation tool to create exactly one image. The full image prompt is in this file: $DIR/$k.txt — read it and pass it to the image tool verbatim, character for character, without condensing or rewriting it. $refline Your image tool has no model, size or quality settings; that is expected and fine — use its defaults and proceed with the call. Preferred shape for this image: $SHAPE. After the tool returns, save the resulting PNG to exactly this path: $out . Call the image tool exactly once. Do not write code, do not use Python, do not call any API directly." \
    > "$DIR/$k.codex.log" 2>&1
  if [ ! -f "$out" ]; then
    rec=$(find /c/Users/arpit/.codex/generated_images -name "*.png" -newermt "@$start" -printf "%T@ %p\n" 2>/dev/null | sort -n | tail -1 | cut -d' ' -f2-)
    [ -n "$rec" ] && cp "$rec" "$out" && echo "recovered $k from the Codex cache"
  fi
  if [ -f "$out" ]; then echo "=== $k OK $(date +%T) $(md5sum "$out" | cut -c1-12)"; else echo "=== $k FAILED"; tail -5 "$DIR/$k.codex.log"; fi
done
echo "ALL DONE — Read every PNG before using it (Codex sometimes ignores a no-list item)."
