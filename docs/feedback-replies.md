# 피드백 답변 (Claude가 답변 달기)

> CLAUDE.md "Feedback Replies"에서 옮겨 온 전체 절차 (#203). 답변 문구의 원칙은 `docs/autopilot.md` 3장.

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
