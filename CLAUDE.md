# CLAUDE.md

## Communication Rules
- 유저가 모호하게 요청하면 바로 작업하지 말고, 용어집(docs/terminology.md)의 용어로 확인 질문을 한 뒤 진행할 것 (사용자와 대화 중일 때. 예약 실행 등 무인 회차에서는 용어집 기준으로 스스로 해석해 진행한다)
- 용어집에 없는 새 UI 요소나 개념이 등장하면 용어집에 추가 제안할 것
- 작업 중 발견한 프로젝트 구조, 배포 방식, 기술 스택 등 중요한 정보는 이 CLAUDE.md에 자동으로 추가/갱신할 것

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

피드백 답변은 작성자를 구분해 저장한다 (`feedback.reply_author`).

- `human` (기본) — 관리자가 설정 탭의 피드백 보드에서 직접 작성. 화면에는 "개발자 답변"으로 표시
- `claude` — Claude가 API로 직접 작성. 화면에는 WX-78 아이콘 + "Claude 답변"으로 표시

**UI에는 작성자 선택 스위치가 없다.** 화면에서 저장하면 항상 `human`으로 기록되고, `claude`는 아래처럼 API를 직접 호출할 때만 붙는다. Claude가 쓴 답변을 사람이 화면에서 고쳐 저장하면 `human`으로 바뀐다 (답변과 작성자는 항상 한 세트로 갱신).

### Claude가 답변하는 절차

**사용자에게 토큰을 받지 않는다.** 맥미니 안에서 `.env`의 `JWT_SECRET`으로 단기(10분) 관리자 토큰을 만들어 로컬 API로만 호출한다 — 시크릿도 토큰도 서버 밖으로 나가지 않는다.

**등록 경로는 `scripts/feedback-reply.sh`** (#140) — 맥미니 self-hosted 러너의 `feedback-reply` 워크플로우를 불러 답변과 번역을 한 번에 저장한다. ssh가 필요 없어 맥북이 집 밖이어도 된다. 러너가 실행하는 스크립트는 맥미니의 **main 클론**이므로, `reply-as-claude.ts`를 고쳤다면 main 머지 뒤에 반영된다.

1. **답변할 피드백 id 확인**
   ```bash
   curl -s https://www.dstcraft.com/api/feedback/public | jq '.items[] | {id, message, messageLang, reply, replyAuthor, replyTranslated}'
   ```

2. **답변 문구를 정한다** — 자동 운영 위임(2026-11-07, #140) 이후로는 사용자 확인 없이 등록한다. 공개 게시판에 그대로 노출되므로 `docs/autopilot.md` 3장 "피드백 답변 원칙"을 지킬 것 (프로덕션 확인 뒤에만 "반영했어요", 약속·날짜 금지, 내부 정보 금지). 위임이 종료되면 이 단계는 "사용자에게 확인받는다 — 예외 없음"으로 되돌아간다
   - **답변은 피드백 원문 언어로만 쓴다.** 한국어 피드백엔 한국어, 영어 피드백엔 영어, 그 외 언어(포르투갈어 등)도 그 언어로. **한 답변에 두 언어를 병기하지 않는다** — 보드는 `pickDisplay`가 사용자 로캘에 맞춰 원문/번역 중 하나만 보여주는 구조라, 병기하면 모든 사용자가 두 언어를 다 보게 된다 (#106). 반대 언어는 4번의 번역 필드로 따로 넣는다

3. **등록 + 번역** — 한 번에:
   ```bash
   scripts/feedback-reply.sh "<피드백 id>" done ko "<답변 본문>" "<반대 언어 번역>"
   ```
   - 인자: `<id> <status> <답변 언어> <답변> <답변 번역> [<피드백 언어> <피드백 번역>]`. status는 `new` / `done` / `hold` / `rejected`
   - 그 피드백의 메시지가 아직 미번역이면(1번 출력에서 `messageLang: null`) 뒤의 두 인자도 준다. 이미 번역돼 있으면 건너뛴다
   - 답변은 500자에서 잘림 (스크립트가 미리 막는다)
   - **원문이 ko/en이 아닐 때(pt 등)** — 답변은 그대로 원문 언어로 쓰고, 번역 값을 문자열 대신 `'{"ko":"…","en":"…"}'` JSON으로 준다. DB 칸은 하나라 JSON 맵으로 저장되고 `pickDisplay`가 사용자 로캘 키를 고른다 (#123)
   - **답변을 고치면 옛 번역은 자동으로 지워진다** — 새 번역을 같이 주지 않으면 번역 없음 상태가 되니 항상 같이 줄 것
   - 출력의 `이전 상태` 줄은 릴리즈에 묶인 답변이면 `docs/autopilot-ledger.md`에 적는다 (롤백 때 그 상태로 돌린다)
   - 공개 목록 캐시가 60초라 사이트 반영에 최대 1분

4. **러너가 안 될 때의 대안** — 맥미니에 ssh로 들어가 같은 스크립트를 직접 실행 (집 랜 `192.168.0.61` 또는 Tailscale `100.85.118.4`):
   ```bash
   ssh fankimm@192.168.0.61 '~/.bun/bin/bun run ~/works/dst-craft/bun-api/scripts/reply-as-claude.ts "<id>" "<답변>" done --reply-lang=ko --reply-translated="<번역>"'
   ```
   - 여러 건의 번역만 따로 채워야 하면 예전 방식(`bun-api/scripts/translate-existing-feedback.ts`의 `TRANSLATIONS`에 항목 추가 → scp → 맥미니에서 실행)도 그대로 동작한다. 이미 번역된 row는 건너뛴다

5. **확인** — 1번 curl을 다시 돌려 `replyAuthor: "claude"`와 `replyTranslated`가 채워졌는지 본다 (공개 목록 캐시 60초)

맥미니 접속이 안 될 때만 대안으로, 사용자에게 로그인한 브라우저의 `localStorage.getItem("dst-auth-token")`을 받아 `PATCH https://www.dstcraft.com/api/feedback`에 `{id, status, reply, replyAuthor:"claude"}`를 직접 보낸다. 그 토큰은 30일짜리 비밀값이므로 레포·메모리·로그에 남기지 말 것.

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
- `src/data/` — 게임 데이터 (categories, characters, materials, items/, scrapbook-stats)
- `src/components/crafting/ItemStatsPanel.tsx` — 스크랩북 기반 아이템 스펙 렌더링 (인게임 scrapbookscreen.lua 순서)
- `src/components/crafting/` — 메인 앱 컴포넌트
- `src/components/cooking/` — 요리 탭 컴포넌트
- `src/components/console/` — 콘솔 명령어 탭 컴포넌트
- `src/components/cookpot/` — 요리솥 탭: 시뮬레이터(`CookpotApp`·`IngredientPicker`) + 트레이너 미니게임(`CookpotTrainer`, #128). 트레이너 문구는 `trainer-text.ts`
- `src/lib/cookpot-engine.ts` — 요리솥 시뮬레이터 엔진 (preparedfoods.lua 포팅). `simulate`(4개 결과) + `reachableRecipes`(1~3개일 때 될 수 있는 요리, #137). 재료 1개 경우는 열거가 0.3초 넘게 걸려 `src/data/cookpot-reachable.ts`에 **미리 계산한 표**를 둔다 — **`recipeTests`·`recipes.ts`·`cookpot-ingredients.ts`를 바꾸면 `node --import ./scripts/ts-import-hooks.mjs ./scripts/generate-cookpot-reachable.mts` 재실행**(약 80초, `--check`로 대조). 레시피 순서·재료 id가 어긋나면 엔진이 표를 버리고 직접 계산하고 개발 모드는 throw. 테스트에 새 `n.<id>`를 쓰면 `NAME_REFERENCED_IDS`에도 추가(개발 모드 self-check가 잡는다)
- `scripts/ts-import-hooks.mjs` — Node 24가 `src/`의 TS를 그대로 실행하게 하는 로더(`@/` 별칭·확장자 보완). `node --import ./scripts/ts-import-hooks.mjs ./<스크립트>.mts`. src/lib 로직을 헤드리스로 검증할 때도 쓴다
- `src/lib/cookpot-trainer.ts` — 요리솥 트레이너 엔진: 재료 풀(생식 수치가 `raw-foods.ts`에 있는 것만, 구울 수 있으면 `cookedFoods`에 구운 수치도), 모닥불 굽기·무제한 잔가지(#135), 채점, 월리 기억 배율(`WARLY_SAME_OLD_MULTIPLIERS`), 최적해(종류별 개수 DP ≤20개 / 월리 분기한정 ≤16개 — 상한 근거는 상수 주석). 풀에 재료를 더할 땐 `raw-foods.ts`에 그 재료가 있어야 한다 — 없으면 모듈 로드 시 throw
- `src/components/farming/` — 농사 탭 컴포넌트 (#120). 게임에 없는 문구는 `farming-text.ts`에만 둔다
- `src/components/skills/` — 스킬트리 시뮬레이터 탭 컴포넌트
- `src/components/settings/` — 설정 페이지
- `src/components/ads/AdSlot.tsx` — Google AdSense 광고 자리 (#134). 상수(게시자 ID·slot id·테스트 모드)는 `src/lib/adsense.ts`, `?admock=`로 목업 미리보기. 자리 목록·규격·콘솔 설정 권장값은 `docs/ui.md` 참조. **beta 빌드는 항상 테스트 광고 모드**(`data-adtest`, 자동 광고 꺼짐)
- `scripts/check-adsense-beta.mjs` — AdSense 자리 headless 검증 (로더 1회·자리별 ins·테스트 플래그·채움·콘솔 오류·띠 CLS). 자리를 건드렸으면 beta 배포 뒤 돌릴 것
- `src/data/skill-trees/` — 스킬트리 데이터 (11캐릭터, 번역, 타입)
- `src/data/sketches.ts` — 체스기물 조각상 ↔ 도면(sketch) 매핑 + 도면 입수처 (보스/제작/회전초/석상/돼지왕/신월/성소) + 조각 재료별 결과물 이미지. 조각상 상세(`ItemDetail`)·SEO 아이템 페이지·보스탭 전리품 이름/아이콘이 모두 여기서 파생 (#111)
- `src/hooks/` — 커스텀 훅 (use-crafting-state, use-settings, use-search, use-auth, use-favorites, use-skill-tree)
- `src/lib/` — 유틸리티 (types, i18n, crafting-data, utils, favorites-api)
- `src/lib/version.ts` — 앱 버전 (`APP_VERSION`)
- `src/data/game-version.ts` — DST 게임 데이터 기준 버전 (릴리즈 번호, Steam buildid, 갱신일)
- `src/app/releases/page.tsx` — 릴리즈 노트 페이지
- `src/lib/seo-text.ts` — SEO 텍스트 자동 생성 (food/boss/item/character)
- `src/app/character/[slug]/page.tsx` — 캐릭터 개별 SEO 페이지
- `src/app/characters/page.tsx` — 캐릭터 목록 페이지
- `bun-api/src/index.ts` — Bun API 서버 엔트리포인트
- `bun-api/infra/nginx-dstcraft.conf` — Nginx 설정 (prod/beta 서버 블록)
- `bun-api/infra/nginx-dstcraft-common.conf` — Nginx 공통 룰 (캐시, 프록시, 정규화)
- `bun-api/infra/com.dstcraft.api.plist` — API 서버 launchd 에이전트
- `bun-api/infra/com.dstcraft.backup.plist` — DB 백업 launchd 에이전트
- `bun-api/infra/com.dstcraft.goaccess-bots.plist` + `goaccess-bots.sh` — 봇 전용 GoAccess 대시보드 (1시간마다 `~/dstcraft/bots.html` 생성, `:7891/bots.html`로 접근)
- `bun-api/infra/com.dstcraft.goaccess-restart.plist` — goaccess live 대시보드 1시간 주기 재시작 (#77). 로그 로테이션 후 goaccess가 사라진 inode를 계속 읽어 조용히 멈추는 걸 자동 복구. 설치는 plist 주석 참조
- `bun-api/infra/newsyslog-dstcraft-nginx.conf` — nginx 로그 로테이션 (#77, 100MB/7개/gzip). `/etc/newsyslog.d/dstcraft-nginx.conf`로 복사해야 적용 — **자동 배포 없음**
- `scripts/optimize-boss-images.mjs` — 보스 이미지 UI용 축소본(**무손실** WebP, 긴 변 512px, `sharp`) 생성 → `public/images/bosses/thumb/`. **보스 이미지를 추가·교체하면 반드시 다시 실행**할 것 (`node scripts/optimize-boss-images.mjs`). 원본은 OG/schema용으로 남겨 두므로 덮어쓰지 않는다. 선화+알파 소재라 손실 압축은 윤곽선을 뭉갠다 — 무손실이 기본이다 (#88)
- `scripts/optimize-ui-icons.mjs` — `public/images/category-icons/**` · `public/images/ui/**` PNG를 **무손실 WebP로 제자리 변환**(원본 삭제). 이 아이콘들은 OG·schema에 안 쓰여서 사본을 남길 이유가 없다 — 보스와 다른 점. **해상도는 절대 바꾸지 않는다**(밉맵 이슈는 #88 참조, 바꾸려면 브라우저 재측정 필수). 아이콘을 새로 추가하면 다시 실행할 것. WebP가 더 큰 파일이 나오면 비정상 종료해서 사람이 판단하게 한다 (#91)
- `scripts/add-img-lazy.mjs` — `loading` 속성이 없는 `<img>` JSX에 `loading="lazy"` 일괄 적용. `--dry-run` 으로 누락 감시. 상세 페이지 히어로(LCP) 8곳은 스크립트 안 `EAGER_KEEP` 으로 제외 — 여기에 없는 `<img>` 는 전부 lazy가 기본이다 (#91). 키가 `경로:줄번호`라 위쪽 코드가 늘면 어긋난다 — 어긋나면 스크립트가 파일을 쓰지 않고 exit 1 하니 그때 줄번호를 갱신할 것 (#121)
- `bun-api/scripts/recalc-visitor-os.ts` — `analytics_visitors.os` 재계산 (#63). `parseOS`에 `Bot`/`Unknown`/`HarmonyOS` 버킷이 생기기 전 행을 원본 `ua`로 다시 분류한다. 기본 dry-run, `--apply`로 반영. **집계 카운터는 원본 UA를 안 남겨 백필 불가** — OS 분포는 배포 시점부터 새 기준
- `bun-api/src/lib/util.test.ts` — UA 분류 회귀 테스트 (`bun test`). 핵심 위험은 정상 방문자(네이버 인앱, CUBOT 단말 등)를 봇으로 오분류하는 것이라 그 케이스를 고정
- `scripts/deploy-frontend.sh` — 프론트엔드 배포 스크립트 (main/beta). prod 배포 시 IndexNow ping 호출·nginx reload
- `src/app/nginx-legacy-redirects.conf/route.ts` — 예전 슬러그(ID형·언더스코어 원본 id·이름 변경 전) → 정식 슬러그 **301 표**를 빌드 때 생성 (`out/nginx-legacy-redirects.conf`). nginx가 server 블록에서 glob include하고 배포 스크립트가 `nginx -t` 후 reload. canonical만으론 구글이 무시해서 301로 바꿨다 (#125). **아이템/보스 이름이 바뀌면 옛 슬러그를 `src/lib/slug.ts`의 `RENAMED_*_SLUGS`에 추가**할 것 — 안 하면 옛 주소가 404
- `scripts/indexnow-ping.py` — sitemap.xml의 전체 URL을 IndexNow API에 제출 (Bing 등 즉시 색인 유도). prod 배포에서만, best-effort
- `public/<key>.txt` — IndexNow 키 파일 (`BingSiteAuth.xml`과 함께 SEO 검증 자산, 삭제 금지). 키 변경 시 `indexnow-ping.py`의 `KEY` 상수도 함께 갱신
- `.github/workflows/deploy-beta.yml` — GitHub Actions 배포 워크플로우 (self-hosted runner, main+beta)
- `.github/workflows/deploy.yml` — GitHub Pages 배포 (레거시, 미사용)
- `watchdog/` — 헬스 감지 Cloudflare Worker (Cron 1분, Telegram 알림, KV로 중복 알림 억제). down 3분 연속일 때만 failover 트리거, Vercel 서빙 중 origin(beta) 30분 안정이면 자동 failback 트리거 (#127). 배포/시크릿 절차는 `watchdog/README.md`
- `.github/workflows/watchdog.yml` — 헬스 복구 담당 (3/3 실패 → 60초 재확인 후에도 죽어 있으면 Telegram 긴급 + DNS failover). schedule은 백업 감지. DNS 복귀는 Worker가 자동으로 누르고, 즉시 되돌리려면 수동: `gh workflow run watchdog.yml -f failback=true`
- `worker/index.ts` — Cloudflare Worker (레거시, 일부 analytics)
- `worker/wrangler.toml` — Worker 설정 (레거시)
- `docs/autopilot.md` — 자동 운영 규칙 (권한 범위, 매일 사이클, 피드백 답변 원칙, 되돌리기). `docs/autopilot-ledger.md` — 자동 운영이 프로덕션에 내보낸 것의 장부. `docs/autopilot-handover.md` — 기기 이전·중단·재개 인계 문서. `docs/autopilot-daily-prompt.md` — 예약 작업 프롬프트 원본
- `scripts/autopilot-heartbeat.sh` + `.github/workflows/autopilot-watch.yml`(`scripts/autopilot-watch.mjs`) — 자동 운영의 조용한 실패(수익 읽기·게임 확인·답변·배포·회차 멈춤)를 텔레그램으로 알림 (#202). 기준은 `docs/autopilot.md` 2.5절
- `scripts/feedback-reply.sh` + `.github/workflows/feedback-reply.yml` — 맥미니 러너 경유 피드백 답변·번역 등록 (#140)
- `docs/terminology.md` — UI 용어집
- `docs/ui.md` — UI/UX 가이드 (컴포넌트 패턴, 레이아웃 규칙)
- `docs/scrapbook-migration.md` — 스크랩북 데이터 마이그레이션 설계 (히스토리)
- `docs/farming-research.md` — 농사 탭 사전 조사 (#117): 공략 10개를 게임 소스와 대조 검증한 기록, 소스 기준 농사 메커니즘·상수, 작물/비료/도구 표, 계절별 무비료 조합, 공략 오류 로그. 농사 기능을 만들기 전에 먼저 읽을 것
- `src/data/farming.ts` — 농사 데이터 (작물 14·잡초 4·비료 17·돌보기 도구·급수·스트레스 등급·도감 라벨) — 자동 생성, 수정 금지
- `scripts/extract-farming.py` — 위 파일 생성 파이프라인 (아래 Farming Pipeline Rules)
- `src/data/item-names.ts` — 스크랩북 아이템 이름(en/ko)·분류 이름 (#148) — `scripts/extract-item-names.py` 자동 생성(ko.po `STRINGS.NAMES.*`, 겨울 장식품은 `winter_ornaments.lua`의 이름 override를 따라간다), 수정 금지. 이름 없는 아이템이 생기면 exit 1 — 스크립트의 `NAME_ALIASES`에 매핑. `/items` 아이템 도감(`src/components/seo/ItemsCatalogContent.tsx`)이 쓴다
- `src/lib/catalog-slug.ts` — 제작 탭에 없는 스크랩북 아이템의 상세 페이지 슬러그 (#159). 대상 조건(스크랩북 설명이 있거나 제작 재료로 쓰임·제작 아이템과 이름 안 겹침·도감 안 이름 유일)과 `itemHref(id)`(제작 페이지 → 도감 상세 → 도감 앵커 순), 재료·전리품 타일용 `materialHref(id)`(제작 페이지 → 도감 상세 → 같은 이름의 제작 페이지, #162)가 여기 있다. scrapbook-stats를 끌어오므로 **서버 컴포넌트·사이트맵에서만 import**. 페이지는 `src/components/seo/CatalogItemPageContent.tsx`. **이 아이템들의 이름이 게임 패치로 바뀌면 주소가 바뀐다** — 옛 슬러그 301은 아직 없다(`RENAMED_ITEM_SLUGS`는 제작 아이템용)
- `src/lib/creature-slug.ts` — 스크랩북 생물 상세 페이지(`/creature/<slug>`) 슬러그 (#160). 대상 조건(수치나 설명이 있음·도감 안에서 영문 이름이 유일 — 이름이 겹치는 변종은 `CREATURE_VARIANTS`에 구분 슬러그·라벨을 적은 것만, #180)과 `creatureHref(id)`·`creatureDisplayNames(id)`(변종 라벨이 붙은 표시 이름)(상세 → 생물 도감 앵커 순). scrapbook-stats를 끌어오므로 **서버 컴포넌트·사이트맵에서만 import**. 페이지는 `src/components/seo/CreaturePageContent.tsx`. **생물 이름이 게임 패치로 바뀌면 주소가 바뀐다** — 옛 슬러그 301은 아직 없다
- `src/lib/ingredient-slug.ts` — 요리솥 재료 상세 페이지(`/ingredient/<slug>`) 슬러그 (#163). 대상 조건(태그 값이 있음·구운/말린 변형은 원재료 페이지에 합침·영문 이름 유일)과 `ingredientHref(id)`. 페이지는 `src/components/seo/IngredientPageContent.tsx` — 수치는 scrapbook-stats, 만들 수 있는 요리는 `reachableRecipes`(미리 계산한 표). **`cookpot-ingredients.ts`의 재료 이름을 바꾸면 주소가 바뀐다** — 옛 슬러그 301은 아직 없다
- `src/data/creature-names.ts` — 스크랩북 생물 이름·분류명·관련 항목(deps) 이름·정신력 오라 문구/경계 (#149) — 같은 `scripts/extract-item-names.py`가 생성, 수정 금지. 이름 없는 생물이 생기면 exit 1 — prefab의 `SetPrefabNameOverride`를 확인해 `CREATURE_ALIASES`에 매핑. `/creatures` 생물 도감(`src/components/seo/CreaturesCatalogContent.tsx`)이 쓴다
- `src/data/creature-loot.ts` — 스크랩북 생물의 처치 전리품 (#175) — `scripts/extract-creature-loot.py` 자동 생성, 수정 금지. **공유 전리품 표만** 싣는다: 표 이름 = 생물 id(또는 `TABLE_ALIASES`)이고 그 prefab 파일이 `SetChanceLootTable('<표>')`를 부를 때. 공유 표가 없으면(#176) 생성 함수 정의 파일 하나·lootdropper 1개·그 lootdropper가 생성 함수(또는 거기서 직접 부르는 함수) 안일 때만 `AddRandomLoot`+`numrandomloot`(가중치 뽑기, `pick` 필드)이나 `SetLoot` 리터럴을 싣는다. 같은 파일에 다른 전리품 경로(SetLootSetupFn·AddChanceLoot·AddRandomLoot·SetLoot·SetChanceLootTable(nil))가 있으면 빼고 목록을 출력한다 — 코드를 읽어 무관함을 확인한 것만 `VERIFIED`에 넣는다. 공유 표에 `AddRandomLoot`가 더해지는 생물(두더지박쥐)은 `MIXED_RANDOM`에 넣으면 표 줄과 뽑기 줄을 함께 싣는다(#178) — 경로가 바뀌면 exit 1. 생성 함수마다 다른 local 표를 `SetLoot` 하는 생물(코알라판트 여름·겨울)은 `CTOR_SETLOOT`에 파일·생성 함수·표·전리품 경로 지문을 적는다(#181) — 지문이 달라지면 exit 1. 상태에 따라 전리품이 통째로 바뀌는 생물(동굴 원숭이의 악몽 상태)은 `STATE_LOOT`에 적고 상태 줄에 `when` 필드가 붙는다(#187) — 화면 라벨은 `labels.ts`의 `creatureLootWhen`. lootdropper는 공용 함수에 있고 `SetLoot({...})`·`AddChanceLoot`가 생성 함수 쪽에 있는 생물(개구리·땅딸보새)은 `INLINE_SETLOOT`에 파일·생성 함수·읽을 함수들·지문을 적는다(#189) — `TUNING.X` 확률은 tuning.lua에서 푼다. 표 이름이 생물 id와 다르면 `TABLE_ALIASES`에 적고, lootdropper 표 밖에서 죽을 때 항상 더 떨어지는 것(보석 사슴의 보석 — SGdeer 사망 타임라인, 해적 원숭이의 저주받은 보물 — death 이벤트)은 `DEATH_EXTRA`에 코드 정규식과 함께 적는다(#190) — 정규식이 안 맞으면 exit 1. 상태 전환 함수·변종별 master 함수가 전리품을 나눠 정하는 생물(돼지인간·돼지 근위병의 늑대돼지 상태, 어인 6종)은 `FN_LOOT`에 파일·읽을 함수·상태 키·코드 연결 정규식을 적는다(#191) — 그 파일의 lootdropper 줄 전체를 `FN_LOOT_FINGERPRINT`(sha1)로 고정해 한 글자라도 바뀌면 exit 1, 그때 출력된 줄과 게임 코드를 다시 읽는다. 생성 함수가 표 이름을 변수로 넘기는 생물(바르그 — `MakeWarg`의 `SetChanceLootTable(name)`)은 `NAME_VAR_TABLE`에 파일·표·코드 연결 정규식을 적고 그 파일을 `FN_LOOT_FINGERPRINT`에도 넣는다(#196). 죽는 순간 처치자의 정신력으로 전리품을 정하는 생물(토끼인간·토끼 — `SetLootSetupFn(LootSetupFunction)`)은 `SETUP_FN_LOOT`에 파일·건너뛸 조건 줄·코드 연결 정규식을 적고 `FN_LOOT_FINGERPRINT`에도 넣는다(#197) — 상태 줄에도 `pick`이 붙을 수 있다. 새(`birds.lua`의 `makebird` — 이름으로 깃털을 조합하는 `AddRandomLoot`)는 `BIRD_LOOT`에 깃털 가중치·makebird 호출 정규식을 적고 `FN_LOOT_FINGERPRINT`에도 넣는다(#199). 상태에 따라 공유 표를 다른 공유 표로 갈아 끼우는 생물(샐러도롱뇽 — `MakeRipe`의 `SetChanceLootTable('fruit_dragon_ripe')`)은 평소 표를 `TABLE_ALIASES`에, 상태 표를 `STATE_TABLE`에 파일·상태 키·SetChanceLootTable 인자 목록·코드 연결 정규식과 함께 적는다(#200). 새 상태 키는 `CreatureLootWhen` 타입과 `labels.ts`의 `creatureLootWhen`·`creatureLootWhenNote`에 같이 추가. 확률이 숫자가 아니거나 이름 없는 아이템이 나오면 exit 1. 생물 상세 페이지가 쓴다
- `src/data/wandering-trader.ts` — 떠돌이 상인 거래 품목의 재고 조건 (#192). 게임 `prefabs/wanderingtrader.lua`의 `WARES` 표를 **손으로 옮긴 값** — 패치로 표가 바뀌면 같이 고친다. 거래 품목은 `items.ts`에서 `station: "wanderingtradershop"`이고, 아이템 페이지(`ItemPageContent`·`seo-text`)가 이 값으로 "제작"이 아니라 "거래" 문구를 쓴다. 게팍한 은둔자 상점 19종(`hermitshop_*`)은 `station: "hermitcrabshop"`(#193) — 해금 조건은 `src/data/hermit-trades.ts`의 `hermitTradeAvailability`. 거래 NPC별 제목·메타 문구는 `src/data/trade-stations.ts`(`tradeStationOf`), 본문·FAQ는 `seo-text.ts` — 새 거래 NPC는 이 두 곳에 더한다
- `src/data/book-sanity.ts` — 책별 읽기/워트 정독 정신력 (#143) — `scripts/extract-books.py` 자동 생성, 수정 금지. assert 실패는 패치로 코드 경로가 바뀌었다는 뜻
- `src/lib/farming-combos.ts` — 계절별 무비료 조합 계산 (`farmCombos`), 일반 씨앗 확률 (`randomSeedChances`)
- `src/components/seo/FarmingContent.tsx` — `/farming`, `/ko/farming` 정적 페이지
- `src/components/seo/list-schema.tsx` — 허브 페이지 공통 ItemList/FAQ JSON-LD + 데이터 출처 문구 (#126). 새 허브 페이지는 홈 `SeoFooterLinks`·`/browse`·사이트맵에 링크까지 같이 넣을 것
- `src/app/llms.txt/route.ts` — `/llms.txt` 빌드 시 생성 (AI 검색용 사이트 안내, #126)
- `src/data/scrapbook-stats.ts` — 인게임 scrapbookdata.lua 기반 아이템 스펙 (1541개, specialinfo ko/en 799개) — 자동 생성, 수정 금지
- `scripts/convert-scrapbook.py` — scrapbookdata.lua + strings.lua + ko.po → scrapbook-stats.ts 생성 파이프라인

## Deploy Checklist
배포 전 반드시 확인:
1. **프론트엔드**: `main`/`beta` push → GitHub Actions가 자동 빌드+배포 (수동: `scripts/deploy-frontend.sh main|beta`)
2. **bun-api**: `bun-api/` 변경 시 push하면 GitHub Actions가 자동 재시작 (main만, beta는 무시)
3. **Nginx 설정**: `bun-api/infra/nginx-*.conf` 변경 시 Mac Mini에서 수동 `nginx -s reload` 필요
   - `ads.txt`는 `public/ads.txt` 정적 파일 (#134). Ezoic 시절의 `/ads.txt` 301은 conf에서 지웠고 **실서버 적용은 2026-11-19 이후** (그 전엔 §2 위반)
   - apex `dstcraft.com`은 nginx가 www로 308 (#125). apex 응답에 `x-vercel-id`가 보이면 failover 상태라는 뜻
   - **Drift 주의**: 실서버 `/usr/local/etc/nginx/snippets/dstcraft-common.conf` ↔ 레포 `bun-api/infra/nginx-dstcraft-common.conf`. 실서버를 직접 편집했으면 반드시 레포에도 동일하게 반영해 단일 진실 공급원 유지 (안 그러면 다음 push 때 롤백됨)
4. **watchdog Worker**: `watchdog/` 변경 시 자동 배포 없음 — `cd watchdog && npx wrangler deploy` 수동 실행 필요
5. **환경변수**: `.env.local`에 새 `NEXT_PUBLIC_*` 변수 추가 시 Mac Mini의 빌드 환경에도 반영 확인
6. **Cloudflare 캐시**: 배포 스크립트가 자동 purge (`~/.cf-env` 필요). 수동 purge 필요 시 CF 대시보드
7. **Google Cloud Console**: 새 도메인 추가 시 승인된 JavaScript 원본에 등록 확인
8. **릴리즈 노트 + 버전**: 아래 Release Notes Rules 참고

## Game & Mod Paths (per machine)
```
jihwan-kim3 (macOS):
  game:    ~/Library/Application Support/Steam/steamapps/common/Don't Starve Together/
  scripts: ~/Library/Application Support/Steam/steamapps/common/Don't Starve Together/dontstarve_steam.app/Contents/data/databundles/scripts.zip
  workshop: ~/Library/Application Support/Steam/steamapps/workshop/content/322330/
  한글모드: ~/Library/Application Support/Steam/steamapps/workshop/content/322330/2391246365/
  ko.po:   ~/Library/Application Support/Steam/steamapps/workshop/content/322330/2391246365/scripts/languages/ko.po
```

## Game Source Files (scripts.zip 내부)
인게임 데이터 원본. `unzip -o <scripts.zip 경로> "scripts/<파일>"` 로 추출하여 참조.

| 파일 | 역할 | 앱 관련성 |
|------|------|-----------|
| `scripts/recipes.lua` | 모든 제작법 (재료, 수량, 기술 티어, 제작대) | 제작탭 데이터 원본 |
| `scripts/tuning.lua` | 모든 수치 (내구도, 피해량, 흡수율, 체력/허기/정신력 등) | 아이템 스펙 원본 |
| `scripts/prefabs/*.lua` | 아이템별 동작 로직 (장착 효과, 세트보너스 등) | 특수 효과 설명용 |
| `scripts/preparedfoods.lua` | 요리솥 레시피 (재료 조건, 음식 스탯) | 요리탭 데이터 원본 |
| `scripts/preparedfoods_warly.lua` | 월리 전용 요리 레시피 | 요리탭 (월리) |
| `scripts/recipes_filter.lua` | 제작 카테고리 분류 정의 | 카테고리 구조 참조 |
| `scripts/techtree.lua` | 기술 트리 정의 (SCIENCE, MAGIC, ANCIENT 등) | 제작대/스테이션 매핑 |
| `scripts/strings.lua` | 영문 텍스트 (아이템 이름, 설명) | 영문명 원본 |
| `scripts/skilltreedata.lua` | 캐릭터 스킬트리 정의 | 캐릭터 전용 제작 조건 |
| `scripts/containers.lua` | 컨테이너 슬롯/크기 정의 | 저장소 아이템 정보 |
| `scripts/constants.lua` | 게임 상수 (FOODTYPE, EQUIPSLOTS 등) | 코드 해석용 |

## Korean Translation Rules
- 게임 내 아이템/재료/음식 이름의 한국어 번역 기준: **DST 커뮤니티 한글모드** ([Steam Workshop #2391246365](https://steamcommunity.com/sharedfiles/filedetails/?id=2391246365))
- 번역 원본 파일: 위 Game & Mod Paths의 `ko.po` 경로 참조
- 자체 번역 금지 — 반드시 `ko.po` 파일의 `msgstr` 값을 사용할 것
- ko.po 내 주요 문자열 패턴:
  - 아이템 이름: `STRINGS.NAMES.<ID>` → `msgstr`
  - 아이템 설명: `STRINGS.RECIPE_DESC.<ID>` → `msgstr`
  - 스킬트리 이름: `STRINGS.SKILLTREE.<CHARACTER>.<SKILL_ID>_TITLE` → `msgstr`
  - 스킬트리 설명: `STRINGS.SKILLTREE.<CHARACTER>.<SKILL_ID>_DESC` → `msgstr`
- 번역이 필요한 파일:
  - `src/components/cooking/CookingApp.tsx` — `reqTranslations` (요리 조건 번역)
  - `src/data/cookpot-ingredients.ts` — `nameKo` (재료 이름)
  - `src/data/locales/ko.ts` — 로캘 데이터 (아이템/스테이션 이름)

## Game Data Sync Pipeline
- **단일 진입점**: `bash scripts/sync-game-data.sh` — 게임 데이터 갱신은 이 1커맨드로 끝낸다. 개별 converter (`convert-scrapbook.py`, `extract-raw-foods.py`, `verify-skill-trees.py`)는 sync 스크립트가 호출하므로 평소엔 직접 돌릴 일 없음.
- 동작: Steam manifest의 buildid를 읽어 `~/dst-game-snapshot/buildid.txt`와 비교 → 같으면 no-op으로 빠르게 종료, 다르면 `scripts.zip`을 스냅샷 레포에 재추출하고 ko.po 복사 → 스냅샷에 `buildid <X> @ <date>` 커밋 → 모든 converter 일괄 실행 → `src/data/game-version.ts`의 `steamBuildId`/`dataUpdatedAt` 자동 갱신 (release 번호는 manifest에 없어 수동).
- `--force` 플래그로 buildid 같아도 재실행 가능 (스크립트 수정 등 디버깅용).
- 스냅샷 레포 `~/dst-game-snapshot/`: 로컬 전용 git 레포로 빌드별 `scripts/` + `ko.po` 추적. **원격 푸시 금지** (Klei 자산). `git -C ~/dst-game-snapshot log` 로 빌드 히스토리, `git -C ~/dst-game-snapshot diff HEAD~1 -- scripts/recipes.lua` 같은 식으로 핫픽스별 변경점 직접 검사 가능. 첫 실행 시 자동 생성.
- 내부 호환: 기존 converter들이 `/tmp/dst-{extract,scrapbook}/scripts/...` 경로를 기대하므로 sync 스크립트가 그 경로를 `~/dst-game-snapshot` 으로 심볼릭 링크. 따라서 converter 스크립트 자체는 무수정으로 동작.

## Item Stats Pipeline Rules
- 아이템 스펙은 인게임 `scripts/scrapbookdata.lua` 자동 생성 데이터를 단일 진실 공급원으로 사용 (v0.13.0부터)
- `src/data/scrapbook-stats.ts`는 `scripts/convert-scrapbook.py`가 자동 생성 — **수동 편집 금지**
- 갱신 절차: 통합 `bash scripts/sync-game-data.sh` 한 번이면 끝. (개별 실행 fallback: Steam 업데이트 후 `python3 scripts/convert-scrapbook.py`)
- 변환 스크립트는 `scrapbookdata.lua`(수치) + `strings.lua`(영문) + ko.po(한국어 specialinfo + DATA_* 라벨)를 합쳐 `ScrapbookStats` 구조 출력
- 렌더링 컴포넌트: `src/components/crafting/ItemStatsPanel.tsx` — 인게임 `scrapbookscreen.lua` 렌더 순서 그대로 (피해→내구→방어→수리→방수→보온→정신력→지속→유통기한→진영→specialinfo)
- 누락된 보조 매핑(set_bonus 상세, skill_tree 효과 등)은 specialinfo 텍스트가 대부분 커버 — 구조화가 필요하면 별도 매핑 테이블로 추가 (코드 외 데이터)
- 설계 히스토리: `docs/scrapbook-migration.md`

## Raw Foods Pipeline Rules
- "생식 가능" 카테고리(요리탭)에 표시되는 원재료의 hunger/health/sanity/perish 값은 인게임 `prefabs/{veggies,mushrooms,meats,...}.lua`의 `inst.components.edible` 자동 추출 데이터 사용 (v0.23.14부터, #22)
- `src/data/raw-foods.ts`는 `scripts/extract-raw-foods.py`가 자동 생성 — **수동 편집 금지**
- 갱신 절차: 통합 `bash scripts/sync-game-data.sh` 한 번이면 끝. (개별 실행 fallback: `python3 scripts/extract-raw-foods.py` — `/tmp/dst-extract/scripts/` 가 스냅샷 심볼릭 링크여야 함)
- 추출 패턴 3종:
  1. `prefabs/veggies.lua`의 `VEGGIES = { ... }` 테이블 (MakeVegStats 위치 인자 1=seedweight, 2=hunger, 3=health, 4=perish, 5=sanity)
  2. `prefabs/mushrooms.lua`의 pickloot=red/green/blue_cap 블록
  3. `prefabs/{meats,butter,honey,egg,acorn,...}.lua`의 per-prefab `inst.components.edible.{foodtype,hungervalue,healthvalue,sanityvalue}` 직접 설정
- 한국어 이름은 ko.po(`STRINGS.NAMES.<ID>`)에서 자동 매칭. 누락 시 영문 fallback
- 정확하지 않은 항목은 스크립트 상단의 `OVERRIDES` dict에 명시적으로 수정 (예: butter → foodtype dairy)
- **VEGGIES 행을 못 읽으면 스크립트가 목록을 찍고 exit 1로 죽는다** (파일 미기록) — `MakeVegStats(` 호출 수와 파싱 행 수도 대조. 조용한 누락 방지용이니 `continue`로 되돌리지 말 것. `IsSpecialEventActive(...) and X or Y` 같은 이벤트 조건식은 비이벤트 값(`or` 쪽)을 쓴다 (#122, 호박 누락 건)
- 제외할 항목은 `EXCLUDE_IDS`에 ID 추가 (예: acorn — FOODTYPE.SEEDS, raw 식용 의미 없음)
- **구운 재료는 별도 배열 `cookedFoods`** (#135) — id는 요리솥 재료 id(`<원재료>_cooked`)와 같다. meats.lua의 `cookedmeat`처럼 접두형 prefab은 스크립트가 `meat_cooked`로 바꾼다. `rawFoods`(요리탭 생식 목록)에는 `INCLUDE_COOKED_VARIANTS_VEGGIE` 화이트리스트만 들어간다
- `SPECIAL_FILES`의 파일이 없으면 exit 1 — 얼음이 `ice.lua`(실제는 `inv_rocks_ice.lua`) 때문에 조용히 빠져 있었다 (#135). 수치식은 `TUNING.X`, `-TUNING.X`, `TUNING.X*k`, `TUNING.X/k`까지 읽는다
- 렌더링: `src/components/cooking/CookingApp.tsx`의 `RawFoodGrid` + `RawFoodDetail` (요리탭 "raw" 카테고리에서만)

## Farming Pipeline Rules
- 농사 탭의 모든 게임 수치는 `src/data/farming.ts` 한 곳에서 온다 — `scripts/extract-farming.py`가 자동 생성, **수동 편집 금지** (#120)
- 갱신 절차: 통합 `bash scripts/sync-game-data.sh` 한 번이면 끝. (개별 실행: `python3 scripts/extract-farming.py`, 스냅샷 `~/dst-game-snapshot`을 직접 읽는다)
- 소스: `prefabs/farm_plant_defs.lua`(양분·제철·물·성장 시간), `weed_defs.lua`, `veggies.lua`(일반 씨앗 가중치 — `MakeVegStats`의 **첫 인자만** 읽는다. 호박은 유통기한 인자에 `IsSpecialEventActive(...)` 괄호가 들어 있어 단순 정규식으로 뒤 인자를 읽으면 잘린다), `fertilizer_nutrient_defs.lua`, `components/farmplantstress.lua`(등급 경계), `tuning.lua`, ko.po(이름·도감 라벨·스트레스 대사 — msgid가 영문이라 ko.po 하나로 en/ko를 다 얻는다)
- **assert가 곧 패치 감지기다.** 실패하면 데이터를 고치지 말고 규칙이 바뀐 것이니 `docs/farming-research.md`와 조합 계산식부터 재검토:
  - 작물의 소비 총량이 되돌릴 양분 수로 나누어떨어진다 (아니면 소스의 "잉여 랜덤 분배" 경로가 발동해 순변화가 결정적이지 않다)
  - 양분 인덱스 순서 = [성장 촉진제, 퇴비, 거름] / 스트레스 등급 경계 1·6·11 / 작물 14종 / 비료 항목이 전부 상수로 풀림
- **조합은 데이터로 저장하지 않는다** — `src/lib/farming-combos.ts`가 `farming.ts`에서 계산한다. 기준값: 기본 조합 **봄 12 · 여름 4 · 가을 10 · 겨울 2**. 패치 후 이 수가 바뀌면 의도된 변화인지 확인할 것
- 돌보기 도구·급수 수단의 "아이템 ↔ 상수" 매핑과 등급별 수확물(`FARM_HARVEST`)은 prefab 코드에서 확인해 고정한 값이다 (`docs/farming-research.md` 2장, 검증 수준 A). 새 도구가 추가되면 스크립트의 `TEND_TOOLS` / `WATER_SOURCES`에 수동으로 넣는다
- 화면에 수치를 더할 땐 "게임 수치" / "계산값" 배지(`ValueBadge`)로 출처를 구분한다. `docs/farming-research.md` 2.0절의 **C등급(미검증) 항목은 화면에 사실로 쓰지 않는다**

## Skill Tree Verification
- `scripts/verify-skill-trees.py` — 인게임 `skilltree_<char>.lua` vs 우리 `src/data/skill-trees/*.ts` 정적 비교
  - 비교: 스킬 ID set, group, root, connects, locks(AND-deps), tags(set), lock_open 유무
  - 스킵: lock_open 함수 본문 의미론 (수동 검토)
  - 위그프리드는 정답지 (regression test)
- `scripts/fix-skill-tree-tags.py` — 그룹명-태그 누락 자동 수정 (lua 후처리 미러)
  - `--dry-run` 으로 미리보기
- 인게임 소스 추출: `unzip <scripts.zip> 'scripts/prefabs/skilltree_*.lua' -d /tmp/dst-extract/`
- 스킬트리 데이터 변경 후 항상 verify 실행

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
