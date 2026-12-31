#!/usr/bin/env bash
# Sync DST game data: extract scripts.zip → snapshot repo → run converters.
#
# Maintains ~/dst-game-snapshot/ as a local git repo tracking each game build:
#   scripts/      ← unzipped scripts.zip (replaced wholesale every sync)
#   ko.po         ← Korean translation mod
#   buildid.txt   ← Steam buildid
#   last_updated.txt
#
# After updating the snapshot, runs convert-scrapbook / extract-raw-foods /
# verify-skill-trees and updates src/data/game-version.ts.
#
# Existing converter scripts read from /tmp/dst-{extract,scrapbook}/. We
# symlink those to the snapshot, so no changes to existing scripts needed.

set -euo pipefail

# ─── Paths ─────────────────────────────────────────────────────────────────
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SNAPSHOT="${HOME}/dst-game-snapshot"
GAME_BASE="${HOME}/Library/Application Support/Steam/steamapps"
SCRIPTS_ZIP="${GAME_BASE}/common/Don't Starve Together/dontstarve_steam.app/Contents/data/databundles/scripts.zip"
MANIFEST="${GAME_BASE}/appmanifest_322330.acf"
KOPO_SRC="${GAME_BASE}/workshop/content/322330/2391246365/scripts/languages/ko.po"

FORCE="${1:-}"

# ─── 1. Read Steam manifest ────────────────────────────────────────────────
if [[ ! -f "$MANIFEST" ]]; then
  echo "ERROR: Steam manifest not found at $MANIFEST" >&2
  exit 1
fi
CURR_BUILDID=$(grep -E '"buildid"' "$MANIFEST" | head -1 | awk -F'"' '{print $4}')
LAST_UPDATED_TS=$(grep -E '"LastUpdated"' "$MANIFEST" | head -1 | awk -F'"' '{print $4}')
# BSD date는 -r <epoch>, GNU date(coreutils가 PATH 앞에 있는 기기)는 -d @<epoch> (#158)
LAST_UPDATED_HUMAN=$(date -r "$LAST_UPDATED_TS" "+%Y-%m-%d %H:%M %Z" 2>/dev/null \
  || date -d "@$LAST_UPDATED_TS" "+%Y-%m-%d %H:%M %Z" 2>/dev/null \
  || echo "epoch $LAST_UPDATED_TS")

echo "Game buildid:    $CURR_BUILDID"
echo "Game updated at: $LAST_UPDATED_HUMAN"

# ─── 1b. Refuse to go backwards (#158) ─────────────────────────────────────
# 설치된 게임이 사이트 데이터 기준(src/data/game-version.ts)보다 옛 빌드면 멈춘다.
# 스냅샷이 없는 새 기기에서는 2번 비교가 "새 빌드"로 보고 전체 변환을 돌려
# 데이터를 뒤로 돌린다 — Steam에서 게임을 업데이트한 뒤 다시 실행할 것.
# 정말 옛 빌드로 되돌려야 하면 ALLOW_DOWNGRADE=1.
SITE_BUILDID=$(grep -E 'steamBuildId' "$REPO_ROOT/src/data/game-version.ts" | head -1 | awk -F'"' '{print $2}')
if [[ ! "$CURR_BUILDID" =~ ^[0-9]+$ || ! "$SITE_BUILDID" =~ ^[0-9]+$ ]]; then
  echo "ERROR: buildid를 읽지 못함 (game='$CURR_BUILDID', site='$SITE_BUILDID')" >&2
  exit 1
fi
echo "Site data buildid: $SITE_BUILDID"
if (( CURR_BUILDID < SITE_BUILDID )) && [[ "${ALLOW_DOWNGRADE:-}" != "1" ]]; then
  echo "ERROR: installed game (buildid $CURR_BUILDID) is OLDER than the site data ($SITE_BUILDID)." >&2
  echo "       Syncing would roll game data back. Update DST in Steam, then re-run." >&2
  echo "       (ALLOW_DOWNGRADE=1 to override on purpose.)" >&2
  exit 1
fi

# ─── 1c. Preflight: fail before touching anything ───────────────────────────
# extract-skin-icons(7단계)가 Pillow를 요구한다. 거기서 죽으면 앞 단계 산출물은
# 남고 맨 끝의 game-version.ts 갱신만 빠지는 어정쩡한 상태가 된다 (#138,
# docs/mistakes.md). 시작 전에 확인해서 아무것도 바꾸기 전에 멈춘다.
if ! python3 -c 'import PIL' 2>/dev/null; then
  echo "ERROR: python3 ($(command -v python3)) has no Pillow — extract-skin-icons would abort mid-sync." >&2
  echo "       pip3 install Pillow, or put a venv with Pillow first on PATH, then re-run." >&2
  exit 1
fi

# ─── 2. Compare with snapshot ──────────────────────────────────────────────
PREV_BUILDID=""
[[ -f "$SNAPSHOT/buildid.txt" ]] && PREV_BUILDID=$(<"$SNAPSHOT/buildid.txt")

echo "Snapshot buildid: ${PREV_BUILDID:-<none>}"

# 성공 도장 — "게임 업데이트 확인이 끝까지 돌았다"는 증거 (#202).
# scripts/autopilot-heartbeat.sh가 이 파일의 수정 시각을 읽어 감시 워크플로에 넘긴다.
# 실패 경로(exit 1)는 도장을 찍지 않으므로, 확인이 며칠째 실패하면 경보가 온다.
mark_sync_ok() {
  local stamp="${DSTCRAFT_STATE_DIR:-$HOME/.cache/dstcraft}/sync-ok"
  mkdir -p "$(dirname "$stamp")"
  touch "$stamp"
}

if [[ "$CURR_BUILDID" == "$PREV_BUILDID" && "$FORCE" != "--force" ]]; then
  echo
  echo "Already at buildid $CURR_BUILDID (no game update). Pass --force to re-run converters."
  mark_sync_ok
  exit 0
fi

# ─── 3. Init snapshot repo if needed ───────────────────────────────────────
if [[ ! -d "$SNAPSHOT/.git" ]]; then
  echo
  echo "Initializing snapshot repo at $SNAPSHOT..."
  mkdir -p "$SNAPSHOT"
  git -C "$SNAPSHOT" init -q -b main
  cat > "$SNAPSHOT/README.md" <<EOF
# dst-game-snapshot

Local-only git repo tracking Don't Starve Together's \`scripts.zip\` extracted
contents and the Korean translation mod (\`ko.po\`) build-over-build.

**Do not push to a remote.** Klei assets are not for redistribution.

Updated by \`dst-craft/scripts/sync-game-data.sh\`.
EOF
  git -C "$SNAPSHOT" add README.md
  git -C "$SNAPSHOT" commit -q -m "init" || true
fi

# ─── 4. Extract scripts.zip into snapshot ──────────────────────────────────
echo
echo "Extracting scripts.zip → $SNAPSHOT/scripts/ ..."
rm -rf "$SNAPSHOT/scripts"
unzip -q -o "$SCRIPTS_ZIP" -d "$SNAPSHOT"

# ─── 5. Copy ko.po ─────────────────────────────────────────────────────────
if [[ -f "$KOPO_SRC" ]]; then
  cp "$KOPO_SRC" "$SNAPSHOT/ko.po"
else
  echo "WARNING: ko.po not found at $KOPO_SRC (skipping)"
fi

# ─── 6. Write buildid markers ──────────────────────────────────────────────
echo "$CURR_BUILDID" > "$SNAPSHOT/buildid.txt"
echo "$LAST_UPDATED_HUMAN" > "$SNAPSHOT/last_updated.txt"

# ─── 7. Commit snapshot ────────────────────────────────────────────────────
git -C "$SNAPSHOT" add -A
if git -C "$SNAPSHOT" diff --cached --quiet; then
  echo "Snapshot: no file changes (buildid bumped but content identical)."
else
  git -C "$SNAPSHOT" commit -q -m "buildid $CURR_BUILDID @ $LAST_UPDATED_HUMAN"
  echo "Snapshot committed."
fi

# ─── 8. Symlink /tmp paths for existing converter scripts ──────────────────
# rm first because /tmp may contain old extract directories from the prior
# workflow — `ln -sfn` won't replace a directory, it nests the symlink inside.
rm -rf /tmp/dst-extract /tmp/dst-scrapbook
ln -sfn "$SNAPSHOT" /tmp/dst-extract
ln -sfn "$SNAPSHOT" /tmp/dst-scrapbook

# ─── 9. Run converters ─────────────────────────────────────────────────────
cd "$REPO_ROOT"

echo
echo "═══ convert-scrapbook ═══"
python3 scripts/convert-scrapbook.py

echo
echo "═══ extract-raw-foods ═══"
python3 scripts/extract-raw-foods.py

echo
echo "═══ extract-farming ═══"
python3 scripts/extract-farming.py

echo ""
echo "═══ extract-books ═══"
python3 scripts/extract-books.py

echo "═══ extract-item-names ═══"
python3 scripts/extract-item-names.py

echo "═══ extract-wx78-circuits ═══"
python3 scripts/extract-wx78-circuits.py

echo "═══ check-gear-rules ═══"
python3 scripts/check-gear-rules.py

echo "═══ check-damage-calc ═══"
python3 scripts/check-damage-calc.py

echo "═══ check-character-stats ═══"
python3 scripts/check-character-stats.py

echo "═══ check-recipes ═══"
python3 scripts/check-recipes.py

echo "═══ check-craft-item-names ═══"
python3 scripts/check-craft-item-names.py

echo "═══ extract-station-names ═══"
python3 scripts/extract-station-names.py

echo "═══ check-craft-stations ═══"
python3 scripts/check-craft-stations.py

echo "═══ extract-creature-loot ═══"
python3 scripts/extract-creature-loot.py

echo "═══ extract-game-updates ═══"
python3 scripts/extract-game-updates.py

echo "═══ check-event-facts ═══"
python3 scripts/check-event-facts.py

echo "═══ extract-ocean-fish ═══"
python3 scripts/extract-ocean-fish.py

echo "═══ check-boss-loot ═══"
python3 scripts/check-boss-loot.py

echo "═══ check-cookpot-ingredients ═══"
python3 scripts/check-cookpot-ingredients.py

echo "═══ check-cook-time ═══"
python3 scripts/check-cook-time.py

echo "═══ check-console-commands ═══"
python3 scripts/check-console-commands.py

echo
echo "═══ verify-skill-trees ═══"
python3 scripts/verify-skill-trees.py || echo "(verify-skill-trees reported divergences — review above)"

echo "═══ check-skill-texts ═══"
python3 scripts/check-skill-texts.py

echo
echo "═══ extract-skin-icons ═══"
python3 scripts/extract-skin-icons.py

echo
echo "═══ download-body-skins (wiki.gg, idempotent) ═══"
python3 scripts/download-body-skins.py || echo "(body-skin download failed — check network; existing images remain)"

echo
echo "═══ extract-skins ═══"
python3 scripts/extract-skins.py

# ─── 10. Update game-version.ts (preserve `release`, bump buildid + date) ─
TODAY=$(date "+%Y-%m-%d")
GAME_VER="$REPO_ROOT/src/data/game-version.ts"
sed -i.bak \
  -e "s/steamBuildId: \"[^\"]*\"/steamBuildId: \"$CURR_BUILDID\"/" \
  -e "s/dataUpdatedAt: \"[^\"]*\"/dataUpdatedAt: \"$TODAY\"/" \
  "$GAME_VER"
rm -f "$GAME_VER.bak"

# ─── 11. Summary ───────────────────────────────────────────────────────────
echo
echo "═══ Repo data changes ═══"
git -C "$REPO_ROOT" diff --stat -- src/data/ || true
mark_sync_ok
echo
echo "Done."
echo "Next: review the diff, update the 'release' field in src/data/game-version.ts"
echo "      if Klei published a new hotfix number, then commit."
