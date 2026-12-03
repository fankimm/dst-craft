#!/usr/bin/env bash
# 자동 운영 하트비트 (#202) — 회차가 끝날 때(보고 직전) 한 번 돌린다.
#
# 운영 기기에만 있는 사실 세 가지를 레포 변수 AUTOPILOT_HEARTBEAT(JSON)에 적는다.
# .github/workflows/autopilot-watch.yml이 매일 이 값을 읽어, 오래됐으면 텔레그램으로 알린다.
#   run     — 이 스크립트가 돈 시각 (회차가 끝까지 갔다는 증거)
#   revenue — ../dst-craft-ops/revenue-log.md 표의 가장 최근 날짜 (수익을 읽은 증거)
#   sync    — sync-game-data.sh가 마지막으로 성공한 시각 (성공 도장 파일의 mtime)
#
# 값은 회차의 "했다"는 말이 아니라 산출물에서 읽는다 — 읽기에 실패한 날은 값이 안 늘고,
# 그게 곧 경보 조건이다. 날짜만 적는다. 수익 수치는 적지 않는다(공개 레포).
set -euo pipefail

REPO="fankimm/dst-craft"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# 워크트리에서 돌려도 메인 워크트리 옆의 비공개 레포를 찾는다
MAIN_ROOT="$(git -C "$ROOT" worktree list --porcelain | awk '/^worktree /{print $2; exit}')"
REV_LOG="${REVENUE_LOG:-$MAIN_ROOT/../dst-craft-ops/revenue-log.md}"
STAMP="${DSTCRAFT_STATE_DIR:-$HOME/.cache/dstcraft}/sync-ok"

revenue=""
if [[ -f "$REV_LOG" ]]; then
  revenue="$(grep -oE '^\| *20[0-9]{2}-[0-9]{2}-[0-9]{2} *\|' "$REV_LOG" | grep -oE '20[0-9]{2}-[0-9]{2}-[0-9]{2}' | sort | tail -1 || true)"
fi

sync=""
if [[ -f "$STAMP" ]]; then
  sync="$(date -u -r "$STAMP" +%Y-%m-%dT%H:%M:%SZ)"
fi

run="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
json="$(jq -cn --arg run "$run" --arg revenue "$revenue" --arg sync "$sync" \
  '{run: $run, revenue: (if $revenue == "" then null else $revenue end), sync: (if $sync == "" then null else $sync end)}')"

if [[ "${1:-}" == "--dry-run" ]]; then
  echo "$json"
  exit 0
fi

gh variable set AUTOPILOT_HEARTBEAT -R "$REPO" --body "$json"
# 적힌 값을 다시 읽어 확인한다 — 명령이 오류 없이 끝난 것은 확인이 아니다
back="$(gh variable get AUTOPILOT_HEARTBEAT -R "$REPO")"
if [[ "$back" != "$json" ]]; then
  echo "ERROR: heartbeat 값이 적힌 것과 다르다: $back" >&2
  exit 1
fi
echo "heartbeat: $json"
