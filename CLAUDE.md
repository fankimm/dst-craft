# CLAUDE.md

## Communication Rules
- 유저가 모호하게 요청하면 바로 작업하지 말고, 용어집(docs/terminology.md)의 용어로 확인 질문을 한 뒤 진행할 것 (사용자와 대화 중일 때. 예약 실행 등 무인 회차에서는 용어집 기준으로 스스로 해석해 진행한다)
- 용어집에 없는 새 UI 요소나 개념이 등장하면 용어집에 추가 제안할 것
- 작업 중 발견한 프로젝트 구조·배포 방식·파일 위치는 **해당 `docs/` 문서에** 자동으로 추가/갱신할 것 (파일·스크립트 → `docs/key-paths.md`, 게임 데이터 → `docs/game-data.md`, 배포 → `docs/deploy-checklist.md`). **CLAUDE.md에는 매 작업에 필요한 규칙만** 두고, 지킬 수 있는 규칙은 문장 대신 `scripts/check-rules.mjs`의 검사로 만든다 — CLAUDE.md가 상한을 넘으면 그 검사가 빌드를 멈춘다 (#203)

## Autopilot (완전 위임 운영, 2026-11-07~)
- 사용자가 이 프로젝트의 운영을 Claude에게 **완전 위임**했다 (#140). 범위·매일 사이클·되돌리기는 **`docs/autopilot.md`** 가 단일 기준이다 — 작업 전에 읽을 것
- **운영 목표는 수익 증대** (2026-11-16 사용자 지정, #151) — 무엇을 할지 고를 때의 기준. 레버와 넘지 않는 선은 `docs/autopilot.md` 0장. 목표가 "사용자 몫"을 줄이지는 않는다
- **묻지 않고 한다**: 코드 변경의 프로덕션 배포(`/task`→`/beta`→`/release`), 피드백 답변 등록, 이슈·백로그 정리. 이 문서의 다른 절에 "사용자에게 확인/보고 후"라고 적힌 단계는, 아래 "사용자 몫"이 아닌 한 Claude가 판단으로 대신한다
- **사용자 몫으로 남는다**: 돈·계약·계정 콘솔(광고 포함), 시크릿, 되돌릴 수 없는 삭제·히스토리 재작성, dstcraft 밖 맥미니 서비스. 상세는 `docs/autopilot.md` 1장
- **프로덕션에 내보낸 것은 전부 `docs/autopilot-ledger.md`에 적는다** (릴리즈 전에, 그 feat 브랜치에서). 장부가 롤백의 근거다
- 복귀 기준점: 태그 `pre-autopilot-2026-11-07` + 맥미니 `~/Backups/dstcraft/pinned/pre-autopilot-2026-11-07.db.gz` — **지우지 말 것**
- "자동 운영 전으로 돌려줘" 요청을 받으면 `docs/autopilot.md` 4.3절대로 — 통째 되감기가 아니라 장부를 보고 골라서 revert
- **수익 수치는 Claude in Chrome으로 광고 콘솔을 읽기 전용으로 조회**해 비공개 레포 `fankimm/dst-craft-ops`(로컬 `../dst-craft-ops`)의 `revenue-log.md`에 적는다 (2026-11-16 사용자 지정, #152 #153). **이 레포는 공개라 수익 수치를 여기에는 적지 않는다.** 읽기를 넘는 콘솔 조작은 여전히 사용자 몫 — `docs/autopilot.md` 0.1절
- **#134 AdSense 전환 릴리즈도 자동 운영이 한다** (2026-11-16 사용자 지정, #154). 단 Ezoic 계약 때문에 **2026-11-20 17:00 KST 전에는 하지 않는다** — 조건·순서는 `docs/autopilot.md` 1.1절. Ad Manager **MCM 위임 해제 한 가지도 위임됐다**(#156) — 그 밖의 콘솔 설정 변경은 사용자 몫
- 실행은 운영 기기 Claude 앱의 예약 작업 `dstcraft-autopilot-daily` (하루 3회, 횟수 조정 가능) — **한 기기에서만** 돌린다. 프롬프트 원본은 `docs/autopilot-daily-prompt.md`
- **총괄·분기 보고·예산** (2026-11-28 사용자 지정, #185): Claude가 총괄하고 분기마다 보고(예약 작업 `dstcraft-quarterly-report`, 원본 `docs/autopilot-quarterly-prompt.md`, 보고서는 비공개 레포 `quarterly/`). 예산은 **주간 사용량의 절반** — 매 회차가 `get_usage`로 읽고 50%/70%에서 축소. 상세 `docs/autopilot.md` 0.3절
- 운영 기기를 옮기거나 멈추거나 다시 켤 때는 **`docs/autopilot-handover.md`** (레포 밖에만 있는 것, 재개 절차, 알려진 공백)

## Code Quality Rules
- **한 탭에 요청된 기능/변경은 나머지 탭(제작/요리/보스)에도 자동 적용할 것** — 요리솥 탭은 구조가 다르므로 예외이나, 적용 가능하다고 판단되면 함께 적용
- **중복 코드는 자동으로 공통화할 것** — 2곳 이상에서 동일/유사한 패턴이 발견되면 공유 컴포넌트, 훅, 유틸리티로 추출. 유저 요청을 기다리지 않고 선제적으로 수행
- 공통화 후 반드시 `docs/ui.md`의 공유 컴포넌트/훅 목록을 업데이트할 것
- 새 UI 작업 시 `docs/ui.md`의 화면 구조도와 공유 컴포넌트 목록을 먼저 확인하여 기존 것을 재사용
- 화면 구조가 변경되면(탭 추가, 새 패턴 도입 등) `docs/ui.md`의 화면 구조도를 자동 업데이트할 것

## UI Design Rules
- **새 화면/컴포넌트 작성 전 반드시 `docs/ui.md` 참고** — 기존 UI 패턴과 통일성 유지
- 게임 아이템 나열(재료, 전리품 등)은 반드시 `ItemSlot` 사용, 메타 정보(카테고리, 속성)는 `TagChip` 사용
- 기존 컴포넌트로 표현 가능한 경우 새 UI를 만들지 말 것 — 통일성 우선
- 아이콘/이미지 선택 시 **게임 내 이미지를 항상 우선** 사용할 것 (lucide/SVG 아이콘은 게임 이미지가 없을 때만 fallback)
- **보스 이미지를 화면에 그릴 땐 `bossImageSrc()` / `bossThumbPath()`를 쓸 것** (`src/lib/asset-path.ts`) — 원본은 2MB가 넘는데 표시는 최대 80px이다. 단 **OG·schema.org 메타데이터에는 원본 경로를 그대로** 쓸 것 (크롤러는 큰 이미지를 원한다)
- 개발/디버그 전용 페이지나 도구를 만들면 **DevMenu에 자동으로 항목 추가**할 것 (`src/components/AppShell.tsx`의 `DevMenu` → `items` 배열)

## Project
- Don't Starve Together 크래프팅 레시피 가이드 웹앱
- Next.js 16 (App Router, Static Export) + TypeScript + Tailwind CSS v4 + shadcn/ui
- Mac Mini 셀프호스팅 (Nginx + Cloudflare Tunnel), PWA 지원

## Session Start
- 세션 시작 시 글로벌 SessionStart hook이 `git fetch --all --prune` + `git pull --ff-only`를 자동 실행. Claude는 hook 출력을 확인하여 충돌/divergence가 있으면 사용자에게 알릴 것.
- ff-only 실패(브랜치 발산) 시 임의로 merge/rebase하지 말고 사용자에게 상태 보고.

## Branch & Deploy Strategy

**핵심 원칙**: feat 단위로 격리해서 작업하고, beta는 staging-only(검증용 여러 feat 합집합), main은 통과한 feat만 골라 머지. `/release`가 "beta 전체 → main"이 아니라 **"특정 feat 브랜치 → main"** 으로 동작.

### 배포 매핑
- `beta` push → `beta.dstcraft.com` (Mac mini 셀프호스팅, Cloudflare Tunnel, GitHub Actions self-hosted runner)
- `main` push → `www.dstcraft.com` (Production, 동일 runner)

### 작업 진입점: `/task`
**모든 코드 변경 작업은 `/task <한 줄 설명>`으로 시작**한다. 이 스킬이 다음을 자동 처리:
- GitHub 이슈 오픈 (제목/AC 초안 → 사용자 확인)
- main에서 분기한 `feat/<issue-num>-<slug>` 브랜치 생성
- `../dst-craft-<issue-num>` 워크트리 생성
- 현재 세션이 그 워크트리로 `cd` 이동 → 같은 세션에서 그대로 작업 진행

**왜**: feat 단위 격리로 main 머지 시 의도치 않은 변경 혼입 방지. 멀티 세션 충돌이 우려되면 다른 세션을 정리한 뒤 진행.

코드 변경이 없는 질문/탐색/설명만 `/task` 없이 메인 세션에서 답변. **메타/문서 변경(CLAUDE.md, `.claude/skills/`, `docs/`, `memory/`)도 같은 워크트리 패턴**을 따른다 — 일관성을 위해 예외 없음.

### feat 워크트리 워크플로우 (`/task` 이후)
1. **feat 분기 base는 항상 `main`** — `/task`가 자동으로 `git worktree add ../dst-craft-<num> -b feat/<num>-<slug> origin/main` 수행
   - `beta`에서 분기하지 말 것 — beta의 in-flight 커밋이 딸려 들어와 main 머지 시 의도치 않은 변경 포함 가능
   - feat끼리 독립 → 한 feat이 다른 feat의 미완성 변경을 끌어들이지 않음
2. **워크트리 안에서 작업 + 커밋** — `feat/<num>-<slug>` 브랜치에 누적 (`/task`가 현재 세션을 워크트리로 cd 이동시킨 뒤 그대로 진행)
3. **beta 배포 (staging)** — `/beta` 호출. 미커밋 변경이 있으면 자동으로 commit + origin push 한 뒤, 타겟 브랜치를 `beta`에 머지·푸시 → `beta.dstcraft.com` 자동 배포
   - 인자 없으면 현재 워크트리 브랜치. 다른 feat을 빠르게 beta로 올리려면 `/beta <브랜치명|이슈번호|이슈URL|자연어>`
   - 릴리즈노트/버전은 **건드리지 않음** — deploy-only
   - `/beta clear` 서브커맨드로 누적된 staging 머지를 청산 (origin/beta를 origin/main 기준으로 리셋, 파괴적 — 사용자 확인 필수)
4. **테스트 통과** — beta.dstcraft.com에서 의도대로 동작 확인
   - **문서·스크립트·메타만 바뀌어 사용자 화면에 변화가 없는 건은 3~4번(beta)을 생략하고 묻지 않고 바로 `/release`한다.** 검증할 화면이 없는데 확인을 기다리는 건 낭비 (2026-09-16 사용자 지시, #106)
5. **main 머지 (production 배포)** — `/release` 호출. 인자 없으면 현재 워크트리 브랜치를 자동 인식.
   - `/release`가 그 feat 브랜치 하나만 main에 `--no-ff` merge
   - 머지 커밋에 `Closes #<num>` 자동 포함 → GitHub가 이슈 자동 close
   - main 머지 직전에 릴리즈노트/버전 bump를 한 번에 작성 (그 feat 분량만)
6. **워크트리 정리** — `/release`가 자동으로 `git worktree remove ../dst-craft-<num>` + `git branch -d` 처리

### 메인 워킹 디렉터리 규칙
- 메인 워킹 디렉터리(`/Users/jihwan-kim3/private-works/dst-craft`)는 항상 `main` 브랜치 유지
- 새 작업 시작 시 워크트리 생성 제안 (다른 feat과의 충돌 방지)
- SessionStart hook은 워크트리 디렉터리에서는 그 브랜치를 그대로 유지함 (main 강제 X)

### Beta 워크트리 (영속)
- 별도 워크트리 `../dst-craft-beta`에 `beta` 브랜치를 영속 유지 (없으면 `/beta` 스킬이 자동 생성: `git worktree add ../dst-craft-beta beta`)
- `/beta` 스킬은 이 워크트리에서 fetch/pull/머지/push 수행 — 메인 워크트리(=main)를 건드리지 않음
- 이 워크트리에서 직접 작업 금지 — 오직 `/beta`가 배포 용도로만 사용

### 직접 작업 / 머지 방향 규칙
- **`main` 직접 작업 금지** — 사용자가 *명시적으로* main 작업/푸시를 요청한 경우에만 허용
- **`beta` 직접 작업 금지** — 메타든 docs든 모두 워크트리 패턴(`/task` → `/beta` → `/release`)을 따른다
- **`main ← beta` 방향 머지 절대 금지** — beta는 in-flight feat의 합집합 검증용일 뿐 main의 입구가 아니다. `git merge --ff-only beta`(main에서) / `git merge beta` 등 beta를 main으로 흘리는 모든 명령 금지. 어기면 검증 안 끝난 다른 feat의 in-flight 커밋이 production에 따라 들어간다 (2026-05-08 사고, `docs/mistakes.md` 참조)
- **올바른 머지 방향**: `feat → beta` (=`/beta`), `feat → main` (=`/release`) 두 가지뿐. 두 쪽으로 각각 직접 머지하는 구조

### beta 브랜치 정리
- beta는 main + 검증중 feat들의 합집합. 머지된 feat가 main에 들어가도 beta에 남아있음 (no-op)
- **언제든 청소 가능** — beta는 staging 배포 전용이라 오염됐다 싶으면 `/beta clear`로 origin/main 기준으로 다시 만들면 됨. 파괴적 작업이 아닌 일상 청소.

### 슬래시 명령어 의미 정리
- **`/beta [타겟]`**: 미커밋 변경이 있으면 자동 commit + origin push, 그다음 타겟 브랜치를 `beta`에 머지·푸시 → `beta.dstcraft.com` 자동 배포. 인자 없으면 현재 워크트리 브랜치. 인자는 브랜치명 / 이슈번호 / 이슈URL / 자연어
- **`/beta clear`**: origin/beta를 origin/main 기준으로 리셋 (staging 청소). 일상 작업 — 오염됐다 싶으면 호출
- **`/release [타겟]`**: 타겟 브랜치를 `main`에 머지·푸시 → `www.dstcraft.com` Production 배포. 릴리즈노트/버전 bump 작성. 워크트리 정리

Vercel은 watchdog failover 용도로만 유지 (Phase 6 자동 DNS 전환).

## Architecture
- **프론트엔드**: `src/` — Next.js Static Export → Nginx serving (Cloudflare Tunnel 뒤)
  - 빌드: `npm run build` → `out/` (정적 파일)
  - 배포: `scripts/deploy-frontend.sh main|beta` (timestamped release + atomic symlink swap)
  - 캐시: prod HTML 1분, beta HTML no-store, 정적 자산 1년 immutable
- **백엔드 API**: `bun-api/` — Bun + Hono (localhost:3001, Nginx reverse proxy → `/api/*`)
  - DB: SQLite (`~/dstcraft/data/app.db`, WAL mode)
  - 관리: macOS launchd (`com.dstcraft.api.plist`) — 크래시 시 자동 재시작
  - 라우트: analytics, auth, skills, favorites, feedback, kofi-supporters, config
  - 헬스체크: `/_debug/health`
- **레거시 Worker**: `worker/` — Cloudflare Worker (코드 잔존, 트래픽은 bun-api로 전환 완료)
- **데이터 저장**: SQLite (Upstash Redis → SQLite 마이그레이션 완료, `bun-api/scripts/migrate-upstash.ts`)
- **백업**: 매일 04:00 UTC, `~/Backups/dstcraft/app-$TS.db.gz` (14일 보관)
- **인증**: Google Identity Services (GIS) — 클라이언트 측 renderButton 방식
- **모니터링**: Cloudflare Worker `watchdog/` (Cron Trigger 1분 주기)가 prod `/api` 헬스 감지 + Telegram 알림. 3/3 실패 시 GitHub Actions watchdog을 `workflow_dispatch`로 호출 → Vercel 자동 failover 등 복구 수행 (Worker는 SSH 불가). GitHub schedule은 Worker 장애 대비 백업 감지로만 유지

## Feedback Replies (Claude가 답변 달기)
- 절차 전체는 **`docs/feedback-replies.md`** — 답변을 달기 전에 읽을 것. 문구 원칙은 `docs/autopilot.md` 3장
- 등록은 `scripts/feedback-reply.sh "<id>" <status> <답변 언어> "<답변>" "<번역>"` (맥미니 러너 경유). 사용자에게 토큰을 받지 않는다
- **답변은 피드백 원문 언어로만**, 두 언어 병기 금지. 반대 언어는 번역 인자로 항상 같이 준다 (답변을 고치면 옛 번역은 지워진다)
- API로 단 답변은 `reply_author='claude'`("Claude 답변"), 화면에서 사람이 저장하면 `human`("개발자 답변")

## Ad Decision Deadline (놓치면 1년 묶임)
- **`docs/ezoic-decision.md`** — Ezoic 계속 여부 결정 문서. 판단 기준·데이터 읽는 법·분기별 절차가 전부 여기 있다
- 🟢 **2026-10-20 해지 통보 제출 완료 → 계약 종료 2026-11-19** (대시보드 AGREEMENT: "dstcraft.com — until Nov 19, 2026 (Notice given)"). 결정은 해지 → AdSense 단독(근거는 수익이 아니라 광고 스택 무게·지연)
  - **11/19까지 §2 독점이 살아 있다.** AdSense 광고 코드 삽입·ads.txt 교체·MCM 위임 해제 등 B절 전환 작업은 **2026-11-19부터**. AdSense 사이트는 **2026-10-21 승인 완료**(검토 요청 10/20 다음 날, `pub-4567930429443718`) → **11/19 당일 전환 가능**. 사이트 목록: `https://adsense.google.com/adsense/u/0/pub-4567930429443718/sites/list` (경로에 pub ID 필수)
  - 히스토리: ~~2026-10-15 통보 기한~~은 §2 오독(#129), 실제 마감은 Ramp-up 종료 ~~2026-11-11~~(§4)이었고 22일 남기고 통보 제출. 2027-05-15 다음 통보 기한은 해당 없음. `2026-10-02` PIN 건은 2026-08-31 인증 완료로 종료
- 세션 시작 시 `scripts/check-deadlines.sh`가 D-30부터 자동 경고 (SessionStart 훅)
- 광고 관련 질문/작업을 받으면 이 문서를 먼저 확인할 것

## TODO Management
- `todo.md` — 프로젝트 전체 TODO (진행중/대기/완료)
- `/todo` 스킬로 세션 시작 시 상태 확인 + 작업 재개
- 대규모 작업은 별도 `TODO-*.md` 파일 생성 후 `todo.md`에서 참조
- 작업 시작 → `[~]`, 완료 → `[x]` + 날짜

## Key Paths
- 파일·스크립트·생성 데이터의 위치와 건드릴 때의 주의점은 **`docs/key-paths.md`** — 낯선 파일을 고치기 전에 `grep -n '<파일명>' docs/key-paths.md`로 그 줄을 먼저 읽을 것
- 큰 줄기: `src/data/`(게임 데이터) · `src/components/<탭>/` · `src/components/seo/`(정적 SEO 페이지) · `src/lib/` · `src/hooks/` · `bun-api/`(API·infra) · `scripts/`(생성·검증·배포) · `watchdog/` · `docs/`
- **자동 생성 파일은 손으로 고치지 않는다** — 파일 머리말에 생성 스크립트가 적혀 있다. 스크립트를 고치고 다시 돌린다
- 아이템·보스 이름이 바뀌면 옛 슬러그를 `src/lib/slug.ts`의 `RENAMED_*_SLUGS`에 추가 (안 하면 옛 주소가 404)
- 규칙을 코드로 막는 검사는 `scripts/check-rules.mjs` (`npm run build`가 앞뒤로 돌린다)

## Deploy Checklist
- `main`/`beta` push → GitHub Actions가 프론트엔드 빌드·배포, `bun-api/` 변경은 main push 때만 자동 재시작
- **자동 배포가 안 닿는 것**: nginx 설정(`bun-api/infra/nginx-*.conf` — 맥미니에서 수동 reload, 실서버와 레포 drift 주의), `watchdog/`(수동 `wrangler deploy`), 새 `NEXT_PUBLIC_*` 환경변수, 새 도메인의 구글 OAuth 원본. 이런 걸 건드리면 **`docs/deploy-checklist.md`** 를 먼저 읽을 것
- 릴리즈 노트·버전은 아래 Release Notes Rules

## Game Data (원본·번역·동기화)
- 상세는 **`docs/game-data.md`** — 기기별 게임·모드 경로, scripts.zip 안의 원본 파일 표, 파이프라인별 규칙(스크랩북·생식·농사·스킬트리). 게임 소스나 생성 스크립트를 건드리기 전에 읽을 것
- **게임 사실은 소스에서만**: 수치·로직은 스냅샷 `~/dst-game-snapshot/scripts/`, 한국어 이름은 한글모드 ko.po의 `msgstr`, 영문 이름은 `strings.lua`. **자체 번역·기억으로 적기 금지**
- 게임 데이터 갱신은 `bash scripts/sync-game-data.sh` 한 번 (운영 기기에선 `PATH=$HOME/.venvs/dstcraft/bin:$PATH`를 앞에). 스냅샷 레포는 로컬 전용 — **원격 푸시 금지** (Klei 자산)
- 생성 스크립트의 assert·exit 1은 패치 감지기다 — 실패하면 데이터를 손으로 맞추거나 `continue`로 넘기지 말고 게임 코드를 다시 읽는다
- 스킬트리 데이터를 바꾼 뒤엔 `python3 scripts/verify-skill-trees.py`

## Mistakes & Lessons (오답노트)
- 작업 중 실수/교훈은 **`docs/mistakes.md`** 에 기록할 것. 같은 실수 반복 방지 목적.
- 새 작업 전 반드시 참조할 것.
- **커밋 전 반드시 오답노트 작성 필요 여부를 체크**하고, 해당 작업에서 실수/교훈이 있었으면 오답노트를 먼저 작성한 뒤 커밋할 것.

## Release Notes Rules
- 배포(푸시) 또는 매 커밋 시 `src/app/releases/page.tsx`의 릴리즈 노트를 업데이트할 것
- 단, 적을만한 내용이 없으면 생략 가능 (예: 릴리즈 노트 자체 수정, 주석/타입/린트 정리, 문서만 수정 등 사용자에게 변화가 없는 경우)
- 새 버전 번호는 릴리즈 노트 페이지의 기존 버전을 참고하여 결정
- `src/lib/version.ts`의 `APP_VERSION`도 함께 업데이트
- 버전 규칙: patch(0.0.x) = 버그픽스/소규모 변경, minor(0.x.0) = 기능 추가, major(x.0.0) = 대규모 변경
- 릴리즈 노트는 `dev`(개발용)와 `changes`(사용자용) 두 필드로 구분
  - `dev`: 기술적 변경 사항 (코드, 인프라, 내부 구조 등) — 노출되지 않음
  - `changes`: 사용자가 이해할 수 있는 변경 사항 — 화면에 표시됨
  - 먼저 `dev`를 작성하고, 그중 사용자에게 의미 있는 항목만 `changes`로 재작성
