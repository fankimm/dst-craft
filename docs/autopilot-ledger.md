# 자동 운영 장부

자동 운영(`docs/autopilot.md`)이 **프로덕션에 내보낸 것**을 건별로 적는다. 되돌리기(같은 문서 4장)의 근거다.

- 기준점: 태그 `pre-autopilot-2026-11-07` (v0.42.1) · DB 스냅샷 `~/Backups/dstcraft/pinned/pre-autopilot-2026-11-07.db.gz`
- 항목은 **릴리즈 전에, 그 feat 브랜치에서** 추가한다. 머지 커밋은 적지 않는다 — `git log origin/main --merges --grep 'feat/<num>-'`로 찾는다
- 릴리즈와 무관한 피드백 답변(질문 답·거절·"검토 목록")은 여기 적지 않는다. DB의 `reply_author='claude'`가 기록이다
- 최신이 위

## 종류와 롤백 기본값

| 종류 | 뜻 | "자동 운영 전으로" 요청 시 기본 |
|---|---|---|
| `feature` | 새 기능·새 화면·화면 변경 | 되돌림 |
| `bugfix` | 틀린 걸 바로잡음 | 유지 |
| `data-sync` | 게임 업데이트 반영 | 유지 |
| `infra` | 배포·서버·스크립트 | 유지 |
| `meta` | 문서·규칙 | 유지 (위임 종료 시 규칙만 고침) |

## 항목 형식

```markdown
### <날짜> · #<이슈> · v<버전 또는 —> · <종류>
<한 줄 요약>
- 피드백: `<id>` — 이전(status=…, 답변 "…" 또는 없음) → 등록(status=…) "<등록할 문구>"
- git 밖 변경: 없음 | <한 일> — 되돌리기: `<명령>`
- DB 변경: 없음 | <추가한 컬럼·테이블>
- 되돌림: (되돌렸을 때만) <날짜> v<버전>
```

---

## 기록

### 2027-01-02 · #251 · v0.71.1 · feature
제작 아이템 페이지(한·영)에 스크랩북 수치 문장·FAQ, 메타 설명의 대사 자리를 수치로(`src/lib/item-stat-text.ts`). 영어 페이지의 한국어 대사 제거. 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 본영의 서 내구도 -20회 → 20회(`src/lib/fuel-amount.ts`). 아이템 메타 설명이 바뀐 날이라 #227 2단계 비교 때 감안한다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2027-01-02 · #250 · v0.71.0 · feature
스킬 빌드를 PNG로 저장·공유(스킬트리 탭, WX-78은 회로 포함). #235의 마지막 항목이라 #235도 닫는다. 반응은 클릭 집계 `skill:image-save`로 본다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2027-01-02 · #249 · v0.70.0 · feature
새 기능이 나오면 설정 탭과 릴리즈 노트 줄에 점 표시, 릴리즈 노트에서 새 화면으로 가는 버튼(#235의 셋째 항목, 나머지는 남아 있어 #235는 열어 둔다).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2027-01-01 · #248 · v0.69.0 · feature
다시 온 사람에게 뜨는 앱 설치 카드(#235의 둘째 항목, 나머지는 남아 있어 #235는 열어 둔다). 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 설정의 '앱 설치'가 `beforeinstallprompt`를 놓쳐 설치 버튼 대신 일반 안내를 보이던 것(`hooks/use-install-prompt`).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2027-01-01 · #221 · v— · infra
검색·AI 유입 첫 화면 집계 스크립트 `scripts/search-landings.py`와 월요일 점검 연결. 읽기 전용이고 화면 변화는 없다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2027-01-01 · #247 · v0.68.0 · feature
요리솥 트레이너 '오늘의 라운드' — 날짜로 정해지는 하루 한 판, 첫 결과와 연속 일수를 기기에 저장(#235의 첫 항목, 나머지는 남아 있어 #235는 열어 둔다). 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 공유받은 라운드에서 '같은 재료로 다시'가 내 설정으로 바뀌어 재료가 달라지던 것.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-31 · #236 · v0.67.0 · feature
보스 데미지 계산기 `/damage-calculator`(한·영) — 보스·캐릭터·투구·버프별로 무기마다 한 대 피해, 때릴 횟수, 필요한 개수. 보스 상세·무기 비교표·둘러보기·하단 링크·sitemap·llms.txt에서 연결. dev 전용 `/damage-calc`는 삭제. 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 시끄러운 삼지창의 높은 공격력 조건("바다 생물에게" → "바다 위에서"). 재발 방지는 `scripts/check-damage-calc.py`(sync 파이프라인).
- 피드백: `1778223144783-5nkgpt` — 이전(status=new, 사람 답변 "매우 좋은 내용이네요. 빠른 시일내에 작업 착수해보겠습니다.") → 등록(status=done) "데미지 계산기를 v0.67.0에 열었어요. 보스를 고르고 볼프강, 와.비.스. 헤드기어, 고춧가루, 번개 염소 쇼 프로아를 켜면 무기마다 한 대에 들어가는 피해와 처치까지 때릴 횟수, 필요한 무기 개수가 나와요. 고철덩이 늑대돼지가 폐품 갑옷으로 피해를 줄여 받는 것도 계산에 들어가 있어요. 화면 아래쪽 링크나 보스 정보 페이지에서 열 수 있어요."
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-31 · #231 · v— · infra
sitemap의 `lastmod`를 내용이 실제로 바뀐 배포 시각으로 고침 — 배포가 직전 release와 본문을 비교한다(`scripts/sitemap-lastmod.py`). IndexNow도 바뀐 URL만 제출. 헛돌면 `autopilot-watch`가 알린다. 화면 변화는 없다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-31 · #234 · v0.66.0 · feature
게임 업데이트 페이지 `/updates`(한·영). 스냅샷 레포의 빌드 비교로 새 제작법·바뀐 재료·새 아이템을 자동 생성(`scripts/extract-game-updates.py`, sync 파이프라인). 둘러보기·하단 링크·sitemap·llms.txt에서 연결. 이걸로 #234의 두 절반이 다 끝났다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-24 · #234 · v0.65.0 · feature
이벤트 모음 `/events`와 이벤트별 제작 아이템 4페이지(겨울 축제·신비의 밤·한여름 까악제·설날 이벤트, 한·영 모두 10페이지). 이벤트 아이템 페이지·둘러보기·하단 링크·sitemap·llms.txt에서 연결. 이슈의 다른 절반(업데이트 랜딩)은 남아 있어 이슈는 열어 둔다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-24 · #246 · v0.64.1 · bugfix
한 번에 여러 개 나오는 제작법 97종에 개수 표시(제작 탭 상세·아이템 페이지), 재료가 없는 제작법(풍선 5종·생목·온천)의 비어 있던 문장 정정, 아이템 페이지 재료 칸에 체력·정신력 비용, 온천 완성 재료 추가. 재발 방지는 `scripts/check-recipes.py`가 개수·완성 재료까지 대조.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-24 · #245 · v0.64.0 · data-sync
12월 패치(buildid 27462381)에서 생긴 제작법 반영 — 겨울 축제 7종, 떠돌이 상인 새 품목 3종과 교환 수량 9건, 진주 찻집 겨울 축제 차. 같이 바로잡은 것: 웨스 풍선 5종의 정신력 비용, 까악제 키트 7종 한국어 이름. 재발 방지는 `scripts/check-recipes.py`(sync 파이프라인), 아이콘 추출은 `scripts/extract-item-icons.py`.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-23 · #232 · v0.63.2 · bugfix
홈(`/`·`/ko`)에 h1과 소개 문단(화면에는 안 보임, `seo/HomeIntro`), about·privacy·terms에 자기 제목·설명·canonical(본문 서버 HTML도 영어로), 목록·생물·아이템·퀘스트 페이지의 빠진 og:image 채움, 언어 수를 `supportedLocales`에서 세도록 통일, WebApplication JSON-LD는 홈에만, noindex인 `/releases`를 sitemap에서 뺌. 빌드 검사 규칙 7(h1·og:image) 추가.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-23 · #227 · v0.63.1 · feature
한국어 요리·보스 페이지 제목·설명·h1에 '굶지마 투게더'(1단계 — 아이템 페이지는 유입을 2~3주 본 뒤, 이슈는 열어 둔다). 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 모닥불·건조대·찻집 요리 46종이 요리솥 레시피로 나가던 것(한·영), 한국어 요리 페이지의 영어 조건·내부 효과 id, 조사 병기.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-23 · #242 · v0.63.0 · feature
무기 공격력 비교표 `/weapons`와 방어구 비교표 `/armor`(한·영 4페이지). 무기·방어구 아이템 페이지, 둘러보기, 하단 링크에서 연결. 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 그림자 분쇄도끼·까매랑의 차원 공격력이 변환 때 빠지던 것(`convert-scrapbook.py`).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-22 · #228 · v0.62.0 · feature
상세 페이지 9종에 경로 표시(BreadcrumbList 포함), 아이템 "같은 분류의 다른 아이템", 요리 "같은 재료가 들어가는 요리", 캐릭터 전용 아이템 → 캐릭터·스킬트리, 보스 ↔ 생물 링크, `/browse` 앵커. 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 관련 요리·보스가 모든 페이지에서 같은 네 곳만 가리키던 것, 보스·캐릭터 JSON-LD의 잘못된 타입, 한국어 둘러보기·캐릭터 페이지의 홈 링크가 영문 주소로 가던 것, 대게왕 전리품의 깨진 그림 2종(`check-rules.mjs`에 그림 존재 검사).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-22 · #244 · v— · meta
쓰지 않는 계획 문서와 `todo.md` 항목 정리, 인계 문서에 이 레포의 git 작성자 설정 추가. 화면 변화 없음.
- 피드백: 없음
- git 밖 변경: 운영 기기 clone의 `git config --local user.name/user.email` 지정 — 되돌리기: `git config --local --unset user.email; git config --local --unset user.name`
- DB 변경: 없음

### 2026-12-22 · #243 · v0.61.1 · bugfix
캐릭터 19명의 특성 문장을 게임 코드와 대조해 정정(맥스웰 시작 아이템, 웨스 "받는 피해 25% 증가", 워톡스 "착지 시 치유", 위노나 기계 연료, 웜우드 봄 효과, 우끼끼 전부 등), 지어낸 좌우명을 캐릭터 선택 화면 문구로 교체, 완다 체력 150 → 나이 20~80세, 전용 아이템 수가 12로 잘려 나가던 것과 한국어 이름 오기(울프강·월리·우르트) 수정. 재발 방지는 `scripts/check-character-stats.py`(sync 파이프라인).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-22 · #230 · v0.61.0 · feature
WX-78 회로 전체 페이지 `/wx78-circuits`·`/ko/wx78-circuits` 추가(사이트맵·홈 링크·둘러보기·llms.txt, 회로 아이템·WX-78 캐릭터·스킬트리 페이지에서 링크). 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 회로판·현황 탭이 게임 문구 변경을 못 따라가 영어에서 배우지 않은 스킬 효과가 켜진 것으로 나오고 방어력·둔화 저항이 합산되지 않던 것, 스캔 대상 영문 이름 오류와 누락(장수돌가재·Bell Hum Bug), 발열 회로 한국어 오역, WX-78·위커바텀·웨스·우끼끼 기본 스탯. 회로 정의는 `scripts/extract-wx78-circuits.py`가 생성, 캐릭터 스탯은 `scripts/check-character-stats.py`가 대조(둘 다 sync 파이프라인). 무기·방어구 비교는 #242, 캐릭터 특성 문구 대조는 #243으로 분리.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-21 · #229 · v0.60.0 · feature
콘솔 명령어·소환 코드 페이지 `/console`·`/ko/console` 추가(사이트맵·홈 링크·둘러보기·llms.txt 연결), 아이템·요리·보스·생물 상세에 소환 코드 한 줄. 같이 바로잡은 것(bugfix 성격 — 되돌릴 때 유지 권장): 콘솔 탭의 게임에 없는 명령 `c_revive()`·`c_settime()` 교체, `c_reset`·`c_maintainall`·`c_supergodmode` 등 실제 동작과 다르던 설명, 대조 검사 `scripts/check-console-commands.py`(sync 파이프라인).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-21 · #241 · v0.59.1 · bugfix
보스 전리품을 게임 코드와 전부 대조해 정정 — 공유 표 밖에서 함수가 넣는 전리품 누락(개미사자 잡동사니, 고철덩이 늑대돼지 도면, 달 변종 3종의 빙정 형성 유체, 천상의 귀공자 첫 처치, 대게왕 천상의 공물), 개수 오류(악몽화된 늑대돼지, 천상의 대변자 잔해, 그림자 체스 말 단계별), 서리턱상어는 처치가 아니라 물고기 거래로 준다는 조건, 클라우스 보따리·고대의 수호자 상자의 구성과 확률. 재발 방지 검사 `scripts/check-boss-loot.py`를 sync 파이프라인에 추가.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-21 · #238 · v0.59.0 · feature
보스 2종 추가 — 비참해진 독꺼비버섯(`toadstool_dark`)·되살아난 해골(`stalker`, 동굴·지상 두 형태를 한 페이지로). 보스 탭 + `/boss/misery-toadstool`·`/boss/reanimated-skeleton`(ko 포함). 같이 바로잡은 데이터(bugfix 성격 — 되돌릴 때 유지 권장): 독꺼비버섯 전리품(잠주머니 도면은 비참해진 쪽 전용, 버섯 모자 도면 3종 중 1개, 조명 도면 2종 중 1개, 고기·개구리 다리·버섯·포자 누락), 고대의 연료직공의 화석 조각 8개. 보스 이미지는 `scripts/render-boss-image.py`로 게임 파일에서 렌더.
- 피드백: `1797435160266-jtmixm` — 이전(status=new, 답변 "Thanks for the kind words and the suggestions! Misery Toadstool and the Reanimated Skeleton (the caves/surface forms of the Fuelweaver) aren't on the site yet, so I've added both to the review list. Dragonfly, Klaus and Bee Queen are already in the Bosses tab, and the Quests tab covers the Celestial and Ancient Fuelweaver questlines. For updates, the release notes live at dstcraft.com/releases; a page for game update news is on the review list too.") → 등록(status=new 유지, 업데이트 소식 페이지 #234가 남음) "Misery Toadstool and the Reanimated Skeleton (Caves and surface forms) are now in the Bosses tab as of v0.59.0, with health, damage and full loot. While adding them I also corrected the regular Toadstool's loot list. The Quests tab already covers the Celestial and Ancient Fuelweaver questlines, and Dragonfly, Klaus and Bee Queen are in the Bosses tab. A page for game update news is still on the review list. Thanks for the suggestions!"
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-20 · #240 · v0.58.8 · data-sync
게임 데이터 동기화 — DST buildid 27075228 → 27462381(2026-12 패치, 겨울 축제). 새 이름: Bell Hum Bug·Chimetin·Chiming Armor·Elf Cap·Frosted Fin Cap·Humdinger·Jingle Shells(한글모드 미번역이라 영문 fallback)·보스 장식품 9종(근사한 장식품). 스크랩북 수치: 새 아이템 스탯, 호박·거대 호박 신선도 절반, 도구류 다수의 스크랩북 분류(subcat) 정리. 스킨 16종 추가(디저트·겨울 양말 등). 릴리즈 번호(`release`)는 manifest에 없어 그대로 둠. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-16 · #237 · v0.58.7 · bugfix
보스 전리품 영문 이름이 내부 id("townportal", "antlionhat")로 나가던 것을 게임 이름("The Lazy Deserter", "Turf-Raiser Helm")으로 — 영문 보스 페이지 본문·메타 설명·FAQ, 보스 탭 전리품 카드·검색. 이름표 `src/data/boss-loot-names.ts`를 `scripts/extract-item-names.py`가 ko.po에서 생성(109종)하고, 손으로 적던 `lootNameKo`는 지웠다(한글 이름은 생성값과 109종 전부 같아 화면 변화 없음). 이름표에 없는 전리품이 생기면 `check-rules.mjs`가 빌드를 멈춘다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-15 · #226 · v0.58.6 · feature
보스 정적 페이지(`/boss/*`·`/ko/boss/*`)에 인게임 스크랩북의 체력·공격력·차원 피해를 본문 문장·스탯 표·FAQ·메타 설명으로 추가. 모든 보스에 똑같이 나가던 "공략" 절과 "어떻게 잡나요" FAQ, 전리품 상투 문장은 뺐다(게임 근거가 없는 문구). 한국어 보스 문구의 `은(는)`·`을(를)` 병기를 받침에 맞는 조사로. 수치 조회는 `src/lib/boss-stats.ts`로 모아 보스 탭 상세와 같이 쓴다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-15 · #225 · v0.58.5 · bugfix
검색·AI 진단 버그 묶음 1 — (1) 요리 조리 시간: 게임 공식(기본 약 20초 × 요리 배수 × 솥 배수)으로 통일(`src/lib/cook-time.ts`). 그동안 요리 탭·요리솥 탭은 2배, 요리 페이지 JSON-LD는 3배, 본문은 배수를 그대로 "초"로 적었다(미트볼 30초/45초/0.75초 → 15초). 모닥불·건조대 음식은 조리 시간 표기를 뺐다(근거 없는 값). (2) `/ko/**` 정적 HTML의 `<html lang>`을 `ko`로(`scripts/fix-ko-lang.mjs`, 빌드 검사). (3) `/ko` 홈 숨김 푸터 링크를 한국어 이름·`/ko` 경로로, ko 요리·보스 "앱에서 열기"를 `/ko`로. (4) ko 아이템 본문의 분류를 한국어 이름으로.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-15 · #224 · v0.58.4 · feature
공유 계측 복구 + 스킬 빌드 공유 주소 변경 — 공유 버튼(아이템·요리·트레이너·스킬 빌드)이 `src/lib/share.ts`의 `copyShareLink`를 거쳐 `event` 카운터 `share`·`share:<종류>`를 올린다. 스킬 빌드 공유 링크는 `/ko/skill-tree/<캐릭터>?b=…` 형식(붙여넣었을 때 미리보기에 캐릭터 제목·이미지), 캐릭터 페이지가 시뮬레이터로 넘긴다. 옛 형식 링크는 그대로 열린다. 근거: 2026-12-15 마케터 진단(커뮤니티 유입 1위가 스킬 빌드 글, `trackEvent("share")` 호출처 0곳).
- 피드백: 없음
- git 밖 변경: 없음 (main push 때 bun-api 자동 재시작)
- DB 변경: 스키마 변경 없음 — `analytics_counters`의 `event` scope에 `share:<종류>` 버킷이 새로 쌓인다

### 2026-12-15 · #223 · v0.58.3 · feature
봇을 뺀 일 방문자 집계 — `/track`이 `pv_human_day`와 같은 봇 판정으로 `analytics_uv`에 `scope='day_human'` 행을 쌓는다(IP당 하루 상한과 무관, IP 1개 = 1명). 통계 API `dailyTrend`에 `humanPv`·`humanUv` 추가, 통계 화면 "접속자 추이"에 "봇 제외 UV" 점선. 과거 날짜는 채우지 않는다(12/15 배포 시각 이후부터, 당일은 부분 집계).
- 피드백: 없음
- git 밖 변경: 없음 (main push 때 bun-api 자동 재시작)
- DB 변경: 스키마 변경 없음 — `analytics_uv`에 새 scope 값 `day_human` 행이 쌓인다. 되돌린 뒤 지우려면 `DELETE FROM analytics_uv WHERE scope='day_human'`

### 2026-12-15 · #220 · v— · infra
방문 통계 `pv_human_day`에 IP당 하루 상한(300건) — 한 IP가 같은 화면을 반복해 열어 카운터가 부풀던 것(12/10, 평소의 30배)을 막는다. `bun-api/src/routes/analytics.ts`에서 기존 인메모리 rate limiter를 날짜·IP 키로 재사용. 다른 카운터(`pv_day`·UV 등)와 스키마는 그대로. 인메모리라 API 재시작 때 그 IP의 셈이 0으로 돌아간다. 이미 부풀어 기록된 12/10~11 수치는 고치지 않았다(DB 수정은 하지 않는다) — 그 이틀은 추이를 볼 때 빼고 읽는다. 화면 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음 (main push 때 bun-api 자동 재시작)
- DB 변경: 없음

### 2026-12-15 · #222 · v0.58.2 · bugfix
"손 제작"으로 적혀 있던 아이템 156종에 맞는 제작대·상점·이벤트를 부여 — 한여름 까악제 상점(코버스 차칸기털 14·경품 교환소 21), 설날 사당 10곳의 공물 제작 77, 설날 사당 자체 10, 겨울 축제 4·석조 오븐 18, 염합기 9, 자애로운 토끼왕 3. 아이템 페이지 문장·제목·구조화 데이터가 거래·이벤트·사당에 맞게 나온다(`stationSentence`·`trade-stations.ts`). 은둔자 거래 19종의 문장도 공용 틀로 합쳐 문구가 조금 바뀌었다. 재발 방지 검사 `scripts/check-craft-stations.py`(recipes.lua TECH ↔ `station`)를 sync 파이프라인에 추가. 제작 탭 상세의 제작대 배지와 제작대 검색에도 새 이름이 나온다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-14 · #219 · v0.58.1 · bugfix
제작대 이름을 게임 이름으로 — 새 추출기 `scripts/extract-station-names.py` → `src/data/station-names.ts`(sync 파이프라인 포함), 흩어져 있던 이름표 4곳(i18n en·ko, ko.ts `stations`, `ItemPageContent`)을 하나로. 영문 Shadow Forge → Shadowcraft Plinth 등, 한글 그림자 공예 → 암영술 재단사 등, 영문 제작대 분류 4개(Brightsmithy·Shadowcraft·Critters·Ancient Pseudoscience)도 게임 이름으로. 아이템 페이지 문장도 바로잡음: 캐릭터 전용 아이템 217종의 "You need a Character Specific"(ko "캐릭터 고유이(가) 필요합니다"), 성소 대장간 아이템의 내부 id 노출(`vault_refiner`), "a Alchemy Engine" 관사. 제작대가 없는 아이템은 HowTo 구조화 데이터에서 `tool`을 뺐다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-14 · #217 · v0.58.0 · feature
스킬트리 페이지(`/skill-tree/<캐릭터>`·ko, 12명)에 전체 스킬을 갈래별로 싣기 — 전에는 앞의 6개만 있었다. 스킬마다 인게임 설명·선행 스킬·잠금 조건·해금 아이템 링크. 반복 문장과 틀린 보스 이름이 든 안내문을 게임 소스 근거 문장(스킬 포인트 15점·경험치 68, 초기화 위치)으로 교체. 같이 바로잡은 데이터(bugfix 성격 — 되돌릴 때 유지 권장): WX-78 스킬 문구 13곳을 게임 문구로, 잠금 문구 7곳(`LOCK_TEXT_KEYS`), 운송기 I의 해금 아이템 연결, 워톡스 3단계 스킬 4개의 잠금이 2단계 스킬을 요구하지 않던 것(시뮬레이터에도 적용). 대조 검사 `scripts/check-skill-texts.py`를 sync 파이프라인에 추가.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-14 · #218 · v0.57.1 · bugfix
영문 아이템 이름 바로잡기 — `items.ts` 127개·`materials.ts` 10개가 내부 id를 띄어 쓴 것이어서 게임 이름(ko.po msgid)으로 교체. 주소가 바뀐 129개는 옛 주소가 301로 이어진다(id로 만들 수 없는 24개는 `RENAMED_ITEM_SLUGS`). 재발 방지 검사 `scripts/check-craft-item-names.py`를 sync 파이프라인에 추가. 이름이 같아진 도감 페이지 6개(Coat of Carrots 등)가 제작 페이지로 합쳐지며 능력치가 사라지지 않도록 **제작 아이템 페이지에 스크랩북 능력치·설명 섹션을 추가**했다(`ItemPageContent`의 `scrapbookId` 블록 — feature 성격이지만 되돌릴 때 이 블록만 빼면 된다). 보여 줄 수치가 없는 도감 페이지 35종의 빈 상자도 없앰.
- 피드백: 없음
- git 밖 변경: 없음 (301 표는 배포 스크립트가 반영)
- DB 변경: 없음

### 2026-12-13 · #216 · v0.57.0 · feature
바다 물고기 16종 상세 페이지에 나타나는 계절(4종은 한 계절 전용)과 미끼 선호도(루어 종류별 관심 배수, 미끼 아이템 링크) 추가. `extract-ocean-fish.py`가 `oceanfishdef.lua` SCHOOL_WEIGHTS와 `TUNING.OCEANFISH_LURE_PREFERENCE`·`OCEANFISHING_LURE`에서 생성. 떼로 나오지 않는 물고기(`oceanfish_small_9`)는 떼 크기 대신 나오는 곳(바다풀)을 적는다. #145 32단계.
- 피드백: 없음 (#145의 `1786706814363-hl9jum`은 #149 때 답변 완료)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-12 · #215 · v0.56.3 · bugfix
익힌 열샘(`mitegland_cooked`) 재료 이미지 — #213 때는 생 열샘 이미지로 대신 그렸다. 게임 `images.zip`의 `inventoryimages2` 아틀라스에서 `mitegland_cooked.tex`를 잘라 `public/images/game-items/mitegland_cooked.png`로 추가하고(`extract-skin-icons.py`의 `decode_ktex` 사용, 같은 방법으로 자른 생 열샘이 기존 파일과 픽셀 단위로 같음을 확인) `missingCookedImages`에서 뺐다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-12 · #214 · v0.56.2 · bugfix
요리솥 재료에 바다 물고기 14종 추가 — 게임 `cooking.lua`는 `oceanfishdef`의 물고기 전부를 재료로 등록하는데 사이트엔 옥수수 물고기 2종만 있었다. 값은 `ocean-fish.ts`(추출기 생성)와 같고 이름은 `creature-names.ts`. `extract-ocean-fish.py`가 이제 빠진 물고기가 있으면 exit 1. 요리솥 시뮬레이터 재료 목록에 뜨고 `/ingredient/<slug>`(ko 포함) 페이지 14개가 생긴다. `cookpot-reachable.ts` 재생성.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-11 · #213 · v0.56.1 · bugfix
요리솥 재료 데이터 대조 검사 `scripts/check-cookpot-ingredients.py`(cooking.lua `AddIngredientValues` 전체 ↔ `cookpot-ingredients.ts`, sync 파이프라인 포함)와 그 검사가 찾은 누락 재료 3종 — 열샘(`mitegland`, 고기 0.5·괴물 0.5)·익힌 열샘·영양 블록(`wx78_foodbrick`, 못 먹는 것 1). 요리솥 시뮬레이터 재료 목록에 뜨고 `/ingredient/heat-gland`·`/ingredient/nutribrick`(ko 포함) 페이지가 생긴다. `cookpot-reachable.ts` 재생성. 기존 재료의 태그 값은 전부 게임과 일치했다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-11 · #212 · v0.56.0 · feature
바다 물고기 16종에 생물 상세 페이지(`/creature/<slug>`·`/ko/creature/<slug>`) — 새 추출기 `scripts/extract-ocean-fish.py` → `src/data/ocean-fish.ts`(무게 범위·묵직한 전리품 기준 무게·떼 크기·굽기/부패 결과·요리솥 값), sync 파이프라인 포함. 같이 바로잡은 데이터(bugfix 성격 — 되돌릴 때 이 부분은 유지 권장): `cookpot-ingredients.ts`의 강냉이복어·옥수수대구 요리솥 태그가 fish·meat 로 잘못 적혀 있던 것을 게임 값 veggie 1 로, 강냉이복어 영문 이름 "Corn Cod" → "Popperfish". `cookpot-reachable.ts` 재생성. 이름이 풀리면서 두 물고기의 `/ingredient/<slug>` 페이지도 새로 생긴다. #145 28단계.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-11 · #211 · v0.55.25 · feature
왑스터 2종(왑스터·달 왑스터)의 처치 전리품 — `wobster.lua` 정의 표의 loot 한 개(죽은 왑스터 / 달 파편). 추출기에 `WOBSTER_DEFS`·`WOBSTER_CHECKS`·`WOBSTER_SG_CHECKS`(base_land_wobster 의 SetLoot 연결, SGwobsterland death 경로 정규식 + lootdropper 줄 지문). #145 27단계, 전리품 125 → 127종.
- 피드백: 없음 (#145의 `1786706814363-hl9jum`은 #149 때 답변 완료)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-10 · #210 · v0.55.24 · feature
바다 물고기 16종의 전리품(소지품에서 살해했을 때) — `oceanfishdef.lua`의 물고기별 loot, 무게 비율 70% 이상이면 heavy_loot(상태 키 `heavyfish`). 잉어 2종은 해맞이 이벤트 전용이라 제외. 추출기에 `FISH_CHECKS`(oceanfish.lua·weighable·lootdropper·actions.lua MURDER 경로 정규식 + lootdropper 줄 지문 + tuning 0.7 검사). #145 26단계, 전리품 109 → 125종.
- 피드백: 없음 (#145의 `1786706814363-hl9jum`은 #149 때 답변 완료)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-10 · #209 · v0.55.23 · feature
사냥개 바틸리스크(bat_boss) 처치 전리품 — 박쥐 모자 1. 파일에 섞인 다른 전리품 경로는 먹빛 변종 전용임을 확인해 `VERIFIED`에 넣고, 새 `VERIFIED_CHECKS`로 코드 모양(정규식·지문·산성 주입 표 동일성·SGbat 죽음 경로)을 고정. #145 25단계, 전리품 108 → 109종.
- 피드백: 없음 (#145의 `1786706814363-hl9jum`은 #149 때 답변 완료)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-10 · #208 · v0.55.22 · feature
빛부리새(mutatedbird) 처치 전리품 — 공유 표 `bird_mutant_rift`가 생물 id와 이름이 달라 빠져 있던 것을 `TABLE_ALIASES`로 연결(상한 음식 1). #145 24단계, 전리품 107 → 108종.
- 피드백: 없음 (#145의 `1786706814363-hl9jum`은 #149 때 답변 완료)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-07 · #207 · v0.55.21 · feature
생물 도감 전리품 23단계(#145) — 돌가재: 평소 돌 2·고기 1·부싯돌 2, 초석이 자랐을 때(산성비) 초석 2가 더해진 표. `extract-creature-loot.py`에 `TOGGLE_LOOT`(SetNitre/ClearNitre, 코드 연결 정규식 + lootdropper 줄 지문 + SGrocky 사망 경로 + 튜닝 검사), 상태 키 `nitre`. 전리품 106 → 107종.
- 피드백: 없음 (#145에 묶인 `1786706814363-hl9jum`은 단계마다 답변을 고치지 않는다)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-07 · #206 · v— · infra
방문 통계의 봇 판정 보강 — Meta 크롤러(`meta-externalagent`, 그리고 평범한 Chrome UA로 오는 `2a03:2880::/32` 대역)를 `Bot`으로 분류. 판정은 잘린 `body.ua`가 아니라 요청 헤더의 전체 UA로. 봇·UA 없는 요청을 뺀 일별 카운터 `pv_human_day` 추가(기존 `pv_day` 등은 그대로). 12/07 월요일 점검에서 미국 페이지뷰 급증이 방문이 아니라 이 크롤러였음을 방문자 로그로 확인한 데 따른 것. 화면 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음 (bun-api는 main push 때 자동 재시작)
- DB 변경: 구조 변경 없음. `analytics_counters`에 scope `pv_human_day` 행이 새로 쌓인다 — 되돌려도 옛 코드는 이 행을 읽지 않는다


### 2026-12-07 · #195 · v0.55.20 · bugfix
앱 셸의 떠 있는 후원 버튼(`FloatingSupportPill`)과 토스트가 하단 앵커 광고 위로 비켜 서게 — `bottom`에 `var(--ad-anchor-h, 0px)`를 더함. 프로덕션 실측(헤드리스, 모바일·데스크톱 × `/`·`/ko` 12회)에서 앱 셸에는 앵커가 한 번도 안 떴고(정적 페이지는 8/8 하단 앵커, 거기엔 떠 있는 버튼이 없다) 겹침은 관측되지 않았다 — 앵커가 앱 셸에 뜨기 시작할 때를 대비한 방어 수정. 앵커가 없으면 위치는 그대로다.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-06 · #205 · v0.55.19 · feature
호각고래(`gnarwail`) 처치 전리품 — 평소 날생선 4 + 호각고래 뿔 1, 뿔이 부러졌을 때 날생선 4. `gnarwail.lua`의 `SetHornBroken` 두 분기가 `SetLoot`을 바꾸는 경로를 `BRANCH_LOOT`(함수·표 + 코드 연결 정규식 + lootdropper 줄 지문 + SGgnarwail 사망 경로)로 읽고, 상태 키 `hornbroken`(라벨 "뿔이 부러졌을 때" — DESCRIBE.GNARWAIL.BROKENHORN)을 더함. 전리품 105 → 106종. #145 22단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-04 · #204 · v0.55.18 · feature
새끼 비팔로(`babybeefalo`) 처치 전리품 — 갓 태어났을 때 고깃조각 3 + 비팔로 털 1, 두 번째 성장 단계 고깃조각 4 + 털 2, 세 번째 성장 단계 고기 3 + 털 2. `babybeefalo.lua`의 growable 단계 함수(SetBaby·SetToddler·SetTeen)가 `SetLoot`을 바꾸는 경로를 `GROWTH_LOOT`(단계 표 + 코드 연결 정규식 + lootdropper 줄 지문)로 읽고, 상태 키 `stage2`·`stage3`를 더함. "떨어뜨리는 생물" 확률 줄은 상태가 바뀌는 자리마다 " / "로 구분. 전리품 104 → 105종. #145 21단계.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-03 · #203 · v— · meta
CLAUDE.md 다이어트 1단계 — 378줄·52KB → 178줄·19KB. 가끔만 필요한 절을 `docs/`로 옮기고 CLAUDE.md에는 요약과 포인터만 남김: 피드백 답변 절차 → `docs/feedback-replies.md`, Key Paths → `docs/key-paths.md`, Deploy Checklist → `docs/deploy-checklist.md`, 게임 데이터 절 8개 → `docs/game-data.md` (옮긴 줄은 원문 그대로 — 빠진 줄 없음을 대조). 규칙을 코드로 막는 검사 `scripts/check-rules.mjs` 신설, `npm run build`가 빌드 전(소스)·후(`--out` 산출물)로 돌림: CLAUDE.md 상한(220줄·24KB), 보스 이미지를 원본 경로로 그리면 실패. 사이트 화면 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음 — 검사가 잘못 걸려 배포가 막히면 `package.json`의 `build`에서 `check-rules.mjs` 두 호출을 빼면 된다
- DB 변경: 없음

### 2026-12-03 · #202 · v— · infra
조용한 실패 경보 — 회차 끝에 하트비트(`scripts/autopilot-heartbeat.sh` → 레포 변수 `AUTOPILOT_HEARTBEAT`), 매일 12:00 KST 감시 워크플로(`autopilot-watch.yml`)가 회차 멈춤·수익 읽기·게임 업데이트 확인·미답변 피드백·배포 실패를 기준(`docs/autopilot.md` 2.5절) 넘으면 텔레그램으로 알림. `sync-game-data.sh`는 성공할 때 도장 파일을 찍는다. 사이트 화면 변화 없음.
- 피드백: 없음
- git 밖 변경: 레포 변수 `AUTOPILOT_HEARTBEAT` 생성 — 되돌리기: `gh variable delete AUTOPILOT_HEARTBEAT -R fankimm/dst-craft`. 예약 작업 `dstcraft-autopilot-daily` 프롬프트 "끝" 절에 하트비트 한 문장 추가 — 되돌리기: 이 커밋 이전의 `autopilot-daily-prompt.md`로. 운영 기기 `~/.cache/dstcraft/sync-ok` 생성 — 되돌리기: 파일 삭제. 감시 워크플로 끄기: `gh workflow disable autopilot-watch.yml`
- DB 변경: 없음

### 2026-12-03 · #201 · v0.55.17 · data-sync
게임 데이터 동기화 — DST buildid 26797476 → 27075228(2026-12-02 패치, 겨울 축제 스킨). `_advent` 스킨 28종과 아이콘 추가(한글모드 미번역이라 이름은 영문 fallback). 게임 쪽 그 밖의 변경(`WORLD_SPECIAL_EVENT` 할로윈 → 없음, 솔·축음기 스킨 지원 코드)은 앱 데이터에 영향 없음 — 다른 생성 파일은 변화 없음. 릴리즈 번호(`release`)는 manifest에 없어 그대로 둠. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-02 · #200 · v0.55.16 · feature
샐러도롱뇽(`fruitdragon`) 처치 전리품 — 평소 풀고기, 영글었을 때 용과. `fruitdragon.lua`의 `MakeRipe`/`MakeUnripe`가 공유 표를 갈아 끼우는 경로를 `STATE_TABLE`(SetChanceLootTable 인자 목록 + 코드 연결 정규식)로 읽고, 상태 키 `ripe`(라벨 "영글었을 때") 추가. 전리품 103 → 104종. #145 20단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-02 · #199 · v0.55.15 · feature
새 5종 처치 전리품 — 까마귀(`crow`)·홍관조(`robin`)·눈새(`robin_winter`)·카나리아(`canary`)·바다오리(`puffin`). `birds.lua`의 `makebird()`가 이름으로 깃털을 조합해 거는 `AddRandomLoot`(깃털·고깃조각 중 1개, 카나리아만 깃털 가중치 0.1)를 `BIRD_LOOT`(코드 모양 정규식 + makebird 호출 정규식 + birds.lua lootdropper 줄 지문 + SGbird 사망 경로 검사)로 읽는다. 이벤트 전용 `quagmire_pigeon`은 싣지 않음. 전리품 98 → 103종. #145 19단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-02 · #198 · v0.55.14 · bugfix
자동 광고 앵커를 화면 하단에만 — 광고 로더 `<script>`에 `data-overlays="bottom"` 추가(`layout.tsx` `adBootstrapScript`). 12/01 콘솔에서 앵커가 "하단만"으로 켜졌는데 프로덕션 정적 페이지에서 계속 상단에 떠 본문을 밀었다(12/02 헤드리스 12/12회 — 모바일 높이 348~424px로 뷰포트의 40~50%, 데스크톱 1005×275). 수동 자리 3곳·로더 실행 시점(#194)은 그대로. beta는 자동 광고가 꺼진 테스트 모드라 효과는 프로덕션에서만 잴 수 있다 — 릴리즈 뒤 같은 스크립트로 재측정.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-01 · #197 · v0.55.13 · feature
토끼인간(`bunnyman`)·토끼(`rabbit`) 처치 전리품 — 죽는 순간 처치자의 정신력으로 전리품을 정하는 `SetLootSetupFn(LootSetupFunction)` 경로를 `SETUP_FN_LOOT`(코드 연결 정규식 + 두 파일 lootdropper 줄 지문 + 정신력 경계 수치 검사)로 읽는다. 평소 줄과 "처치자 정신력 낮을 때" 줄(새 상태 키 `insane`, 상태 줄에도 뽑기 표시). 강제 악몽 상태·할로윈 전용 뱀파이어 토끼는 싣지 않음. 전리품 96 → 98종. #145 18단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-01 · #196 · v0.55.12 · feature
바르그(`warg`) 처치 전리품 — `MakeWarg(data)`가 표 이름을 변수(`SetChanceLootTable(name)`)로 넘겨 빠져 있던 것을 `NAME_VAR_TABLE`(코드 연결 정규식 + warg.lua lootdropper 줄 지문)로 싣는다. 이벤트 전용 점토·진저브레드 바르그는 싣지 않음. 전리품 95 → 96종. #145 17단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-12-01 · #194 · v0.55.11 · bugfix
AdSense 로더(`adsbygoogle.js`)를 hydration 뒤에 실행 — 자동 광고(Ad intents의 "Discover more" 칩)가 hydration 전에 본문을 고쳐 React #418이 나던 것(프로덕션 모바일 헤드리스 4/21, 앞 회차 7/49). `layout.tsx`의 부트스트랩이 `window.__dstLoadAds`를 세우고 `AdScriptGate`가 hydration 뒤 한가한 때 호출, 신호가 없으면 load 5초 뒤 자동 실행. 로더는 계속 preload. 광고 자리·규격·자동 광고 형식은 그대로(수정본 실측: 오류 0/28, 자리 채움 28/28, 칩 12/28).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-30 · #193 · v0.55.10 · bugfix
게팍한 은둔자 상점 19종(`hermitshop_*`)이 "손 제작"으로 나오던 것을 "게팍한 은둔자 거래"로 정정 — 새 제작대 값 `hermitcrabshop`, 아이템 페이지 제목·본문·구조화 데이터·FAQ를 거래 기준으로, 해금 조건(친구 레벨·집 수리 3단계+겨울 축제, `src/data/hermit-trades.ts`)을 한 문장으로. 거래 NPC 문구를 `src/data/trade-stations.ts`로 공통화(떠돌이 상인 문구는 그대로). `add-img-lazy`의 히어로 예외 줄번호(#192 때 어긋남) 갱신. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-30 · #192 · v0.55.9 · bugfix
떠돌이 상인 거래 10종(`wanderingtradershop_*`)이 "손 제작"으로 나오던 것을 "떠돌이 상인 거래"로 정정 — 새 제작대 값 `wanderingtradershop`, 아이템 페이지 문구·제목·구조화 데이터·FAQ를 거래 기준으로, 재고 조건(`src/data/wandering-trader.ts`, 게임 `prefabs/wanderingtrader.lua` WARES 표)을 한 문장으로. 스크랩북에 없는 재료(돼지 가죽 등 6종)도 같은 이름의 제작 페이지에 이어져 "떨어뜨리는 생물"·"사용처"가 붙는다. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-30 · #191 · v0.55.8 · feature
돼지인간·돼지 경비병·어인·어인 경비병과 그림자·달 변종(`pigman`·`pigguard`·`merm`·`mermguard`·`merm_shadow`·`mermguard_shadow`·`merm_lunar`·`mermguard_lunar`) 처치 전리품 — 상태 전환 함수·변종별 master 함수가 전리품을 나눠 정하는 파일을 `FN_LOOT`(lootdropper 줄 전체 지문 검사)로 읽는다. 돼지는 늑대돼지 상태 전리품을 상태 라벨로 구분. 할로윈 전용(프랑켄 돼지·미라 어인)은 싣지 않음. 전리품 87 → 95종. #145 16단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-29 · #190 · v0.55.7 · feature
맥터스크 아들·눈없슴(붉은/푸른 보석)·폭탄 원숭이·영장 항해사(`little_walrus`·`deer_red`·`deer_blue`·`powder_monkey`·`prime_mate`) 처치 전리품 — 공유 표 이름이 생물 id와 달라 빠져 있던 것을 `TABLE_ALIASES`로, lootdropper 밖 사망 드롭(보석 — SGdeer 사망 타임라인, 저주받은 보물 — death 이벤트)은 `DEATH_EXTRA`(코드 정규식 검사)로 싣는다. 전리품 82 → 87종. #145 15단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-29 · #189 · v0.55.6 · feature
개구리·빛눈개구리·땅딸보새·중다리새(`frog`·`lunarfrog`·`smallbird`·`teenbird`) 처치 전리품 — lootdropper가 공용 함수에 있고 SetLoot 리터럴·AddChanceLoot가 생성 함수 쪽에 있는 파일을 `INLINE_SETLOOT`(경로 지문 검사)로 읽는다. 빛눈개구리의 추가 개구리 다리 확률은 tuning.lua에서. 전리품 78 → 82종. #145 14단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-29 · #188 · v0.55.5 · feature
먹빛 그림자 (초조)(`shadowthrall_mouth`) 처치 전리품 — 공유 표 `shadowthrall_mouth`(어둠의 넝마·순수한 공포·악몽 연료). 섞여 있던 경로가 보스 소환 개체(OnShroudenSummon)·YOTS 이벤트 전용임을 확인해 `VERIFIED`에. 전리품 77 → 78종. #145 13단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-28 · #187 · v0.55.4 · feature
동굴 원숭이 처치 전리품을 상태별로 — 평소(고깃조각·바나나), 악몽 상태(고깃조각·바나나·수염·악몽 연료 50%, 평소 전리품 대신). `extract-creature-loot.py`의 `STATE_LOOT`(경로 지문 검사), 데이터 줄에 `when` 필드, 상세·허브·"떨어뜨리는 생물"에 상태 라벨. 전리품 76 → 77종. #145 12단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-28 · #186 · v0.55.3 · feature
생물 처치 전리품 3종 추가 — 시계태엽 나이트(톱니바퀴 2), 망가진 나이트(톱니바퀴·악몽 연료 60%·툴레사이트 파편 50%), 동굴지렁이(괴물 고기 4·발광 베리). 빠져 있던 이유였던 다른 전리품 경로가 이벤트 전용임을 게임 소스로 확인해 `VERIFIED`에 추가(`knight.lua`의 YOTH 경로는 `knight_yoth` 전용, `worm.lua`의 금덩이는 YOTS 이벤트 중에만). 전리품 73 → 76종. 생물 상세·허브·아이템 쪽 "떨어뜨리는 생물"에 반영. #145 11단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-28 · #185 · v— · meta
총괄 위임·분기 보고·주간 예산 규칙(autopilot.md 0.3). 매 회차가 주간 사용량을 읽고 50%/70%에서 축소. 분기 보고 예약 작업 `dstcraft-quarterly-report` 신설(1·4·7·10월 1일, 보고서는 비공개 레포).
- 피드백: 없음
- git 밖 변경: 예약 작업 `dstcraft-quarterly-report` 생성, `dstcraft-autopilot-daily` 프롬프트 갱신 — 되돌리기: 예약 작업 삭제 / 이 커밋 이전 프롬프트로
- DB 변경: 없음

### 2026-11-28 · #184 · v— · meta
자동 운영에 광고 수익 진단 절(0.2) 추가 — 매주 AdSense 분해 보고서(자리·규격·형식·국가·기기)를 읽고 숫자로만 판단, 콘솔 변경은 제안만. 사용자 요청("수익화 개선 고민", "추측보다 실제 데이터").
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-28 · #183 · v— · infra
Ad Manager MCM 상위 게시자 계약 종료 — 사용자 지시("그냥 끊어버리고 애드센스만 가자"). 네트워크 `23368262432`의 상위 게시자가 문서에 적힌 `Ezoic NA 8`이 아니라 `rocketsloth.ai`(네트워크 코드 23202726502, 수락함, 인벤토리 관리)였고, 사용자는 처음 보는 업체라고 했다. 1.1절 위임 범위(Ezoic NA 8) 밖이라 자동 운영은 멈추고 보고했고, 종료는 사용자의 직접 지시로 했다.
- 확인 대화상자 문구: "상위 계정에 위임된 모든 인벤토리에서 게재를 중단합니다. 계정에서 위임되지 않은 인벤토리의 광고는 계속 게재됩니다. 동의한 이용약관에 따라서만 확인해 주세요." — 미지급 수익·계정 정지 경고 없음
- 결과: 상세 화면 초대 상태 "자녀가 거부함", "계약 종료" 버튼 사라짐. 목록 화면은 바로 갱신되지 않고 "수락함"으로 남아 있었다
- 같이 본 것(읽기만): AdSense 사용자 관리·Ad Manager 사용자 목록 모두 본인 계정 1개뿐
- git 밖 변경: Ad Manager MCM 계약 종료 — 되돌리기: 불가(상위 게시자의 재초대가 필요). 되돌릴 이유도 없다
- 피드백: 없음
- DB 변경: 없음

### 2026-11-28 · #182 · v0.55.2 · feature
아이템 상세 "떨어뜨리는 생물"에 보스 전리품의 소제목 줄 포함 — 공포의 쌍둥이(레티나이저·스파즈마티즘별 카드: 노란 보석·초록 보석·톱니바퀴·전자 부품·악몽 연료·잡동사니), 장수돌가재의 초석(산성비 조건 표기). 전에는 소제목 붙은 줄을 통째로 뺐다. 쌍둥이 소제목 영문을 인게임 이름(Retinazor·Spazmatism)으로 — 영문 보스 페이지에 한글이 나오던 것도 고쳐짐. 새 데이터 없음(`bosses.ts` 그대로, 게임 소스 `eyeofterror.lua`·`rocky_boss.lua`와 대조). 도감 아이템 메타 설명의 생물 이름 중복 제거. #145 10단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-27 · #181 · v0.55.1 · feature
생물 처치 전리품 71종 → 73종 — 코알라판트 여름·겨울(고기 8 + 계절별 코알라판트 코). `koalefant.lua`는 생성 함수마다 다른 local 표를 `SetLoot` 해서 빠져 있었다 — `CTOR_SETLOOT` 신설(파일·생성 함수·표·전리품 경로 지문, 달라지면 exit 1). 불탈 때 코가 구운 코로 바뀌는 `SetLootSetupFn`은 평소 전리품과 무관함을 확인. 기존 71종 데이터 변화 없음. 상세 페이지(#180)·허브 카드·코 아이템 쪽 "떨어뜨리는 생물"에 표시. #145 9단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-27 · #180 · v0.55.0 · feature
이름(슬러그)이 겹쳐 상세 페이지가 없던 생물 8종에 `/creature/<slug>`(ko/en) 페이지 — 코알라판트 여름·겨울(`koalefant-summer`·`-winter`), 먹빛 그림자 4종(`ink-blight-jitters`·`rasp`·`shriek`·`rictus` — 라벨은 인게임 `SHADOWTHRALL_*_ALLEGIANCE` 문자열), 버니·버니!(`bernie`·`bernie-big`). 상세 154 → 162개. 허브 카드·아이템 쪽 "떨어뜨리는 생물"·검색에서 "먹빛 그림자 (초조)"처럼 구분 표기. 코알라판트의 여름/겨울은 prefab id에서 온 구분용 표기임을 페이지에 밝힘. 기존 154개 주소 변화 없음. #145 8단계.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-27 · #179 · v0.54.2 · feature
생물 도감 허브(`/creatures`·`/ko/creatures`) 카드에 처치 전리품 칩 줄 — 전리품 표가 있는 71종에 아이템 아이콘·이름·확률·개수, 아이템 페이지 링크. 무작위 뽑기 줄은 "이 중 n개" 표시와 안내 문구. 이름이 겹쳐 상세 페이지가 없는 생물(먹빛 그림자 3종 등)의 전리품을 생물 쪽에서 볼 수 있는 자리가 생겼다. 새 데이터 없음(`creature-loot.ts` 그대로), `lootRows`를 허브·상세 공용으로. #145 7단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-26 · #178 · v0.54.1 · feature
생물 처치 전리품 67종 → 71종 — 먹빛 그림자 3종(`shadowthrall_hands`·`horns`·`wings`: 파일의 `SetLoot(nil)`은 보스가 소환한 개체에만 적용됨을 확인해 `VERIFIED`에 추가), 벌거숭이두더박쥐(공유 표 + `AddRandomLoot` 혼합 — `MIXED_RANDOM` 신설, 표 줄과 "이 중 1개" 줄을 함께 싣는다). 기존 67종 데이터 변화 없음. 먹빛 그림자는 이름이 겹쳐 상세 페이지가 없어 아이템 쪽 "떨어뜨리는 생물"에만 나온다. #145 6단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-26 · #177 · v0.54.0 · feature
아이템 상세 페이지에 "떨어뜨리는 생물" 구역 — 생물 전리품(#175·#176)과 보스 전리품을 아이템 기준으로 뒤집어, 그 아이템을 처치 전리품으로 주는 생물·보스를 확률과 함께 링크. 도감 아이템 상세·제작 아이템 상세·요리 재료 상세. 도감 아이템 메타 설명에 생물 이름 추가. 새 데이터 없음(기존 자동 생성 데이터에서 계산), 주소 변화 없음. `scripts/add-img-lazy.mjs`의 어긋난 히어로 줄번호 갱신. #145 5단계.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-26 · #176 · v0.53.1 · feature
생물 상세 페이지 처치 전리품을 공유 표 밖 생물로 확장 — `AddRandomLoot`+`numrandomloot`만 쓰는 생물(가중치로 그중 하나: 거미 8종·벌·나비 등)과 `SetLoot` 리터럴만 쓰는 생물(키다리새·두더지 등). 47종 → 67종, 기존 47종 데이터 변화 없음. #145 4단계. 주소 변화 없음.
- 피드백: 없음 (`1786706814363-hl9jum`은 v0.53.0 답변 그대로 — 이번엔 범위가 작아 다시 답하지 않는다)
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-25 · #175 · v0.53.0 · feature
생물 상세 페이지(`/creature/<slug>`, ko/en)에 처치 전리품 섹션 — 게임 소스의 공유 전리품 표(`SetSharedLootTable`)가 그 생물에 그대로 쓰이는 47종(비팔로·사냥개·체스 기물·텐타클 등). 아이템·확률·개수, 아이템 페이지 링크, 메타 제목·설명에 "전리품". 데이터는 `scripts/extract-creature-loot.py` → `src/data/creature-loot.ts`(sync 파이프라인 포함). 보스 페이지 전리품 카드를 공통 `LootCard`로 추출(보스 확률 표기 12.5%처럼 소수 한 자리까지). #145 3단계. 주소 변화 없음.
- 피드백: `1786706814363-hl9jum` — 이전(status=new, 답변 "v0.45.0에 첫 단계로 '생물 도감' 페이지(dstcraft.com/ko/creatures)를 열었어요. 인게임 스크랩북의 생물 188종을 분류별로 모아 체력·공격력·정신력 오라를 볼 수 있습니다. 앱 안에서 바로 보는 화면과 전리품 정보는 계속 다듬는 중이에요. 제안 감사합니다!") → 등록(status=new 유지) "v0.53.0에 생물 상세 페이지의 처치 전리품을 더했어요. 생물 도감(dstcraft.com/ko/creatures)에서 생물을 누르면 떨어지는 아이템과 확률·개수가 보여요. 지금은 게임 코드의 전리품 표를 그대로 쓰는 47종(비팔로·사냥개·텐타클 등)부터이고, 나머지 생물과 앱 안 화면은 계속 다듬는 중이에요. 제안 감사합니다!"
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-25 · #174 · v0.52.7 · data-sync
게임 데이터 동기화 — DST buildid 26474873 → 26797476(2026-11-25 패치). 스킨 1종 추가(`firepit_baker` Homestyle Hearth, 한글모드 미번역이라 영문 fallback), 근청석 부적 스킨 영문명 Lolite → Iolite Amulet(Klei 오타 수정). 그 밖의 게임 소스 변경(UI 위젯·달 균열 변이)은 앱 데이터에 영향 없음. 릴리즈 번호(`release`)는 manifest에 없어 그대로 둠. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-24 · #173 · v0.52.6 · bugfix
요리탭 음식 유형을 게임 소스대로 — 알·알 부침 egg → 육류(`egg.lua` FOODTYPE.MEAT), 버터 dairy·꿀 goodies → 일반(`edible.lua` 기본값 GENERIC), 모닥불 구운 알 generic → 육류, 구운 씨앗 generic → 씨앗류. `extract-raw-foods.py` 기본값 수정·재생성. 음식 유형 라벨·아이콘을 `src/lib/food-type-meta.ts`로 공통화하고 일반·씨앗류·괴물 라벨 추가. 수치 128개는 scrapbookdata와 일치. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-24 · #172 · v0.52.5 · bugfix
제작법 재료·제작대 오류 3건 — `items.ts` 919개를 `recipes.lua`(buildid 26474873)와 일괄 대조. 틸위드 연고 재료 4/4/1 → 1/1/1·제작대 연금술 엔진 → 과학 기계, 밤의 등불 금 8 → 4, 악몽의 아뮬렛 보라 보석 2 → 1. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-24 · #171 · v0.52.4 · bugfix
요리솥 재료에서 이끼(`cutlichen`)의 "구운 이끼" 변형 제거 — 게임 소스(`prefabs/cutlichen.lua`)에 `cookable` 컴포넌트가 없고 `cutlichen_cooked` prefab도 없어 구울 수 없다(`cooking.lua`의 재료 등록은 이름표뿐). 재료 선택기·트레이너·재료 상세 페이지에서 사라짐, `cookpot-reachable.ts` 재생성. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-23 · #170 · v0.52.3 · bugfix
신비의 밤 실험 6종(공포증·핏빛·향정신성·유황·달빛·수목학 실험)을 손 제작 → 새 제작 조건 `madscience_lab`("미치광이 과학 실험실")로 바로잡고, 게임 소스(`recipes.lua` `CHARACTER_INGREDIENT.SANITY`)대로 정신력 비용(10, 수목학 20)을 `sanityCost`로 추가. 제작 탭 상세에 정신력 소모 슬롯, SEO 문구에 정신력 비용과 "실험실은 신비의 밤 기간에만 지을 수 있음" 반영. 주소 변화 없음.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-23 · #169 · v0.52.2 · bugfix
신비의 밤(할로윈) 제작법을 이벤트 전용으로 표시 — 제작 탭에 `station: "none"`(손 제작)으로 들어가 있던 미치광이 과학 실험실·사탕 주머니·얼굴 없는 호박을 새 제작 조건 `hallowed_nights`("신비의 밤")로 바꾸고, 빠져 있던 마녀 빗자루를 추가(아이콘은 게임 `inventoryimages`에서 추출). 얼굴 없는 호박의 영문 이름·설명 오류("Pumpkinhat"/"Faceless Pumpkin") 바로잡음 → 주소가 `/item/pumpkinhat`에서 `/item/faceless-pumpkin`으로 바뀌고 옛 주소는 자동 301. SEO 문구에 "이벤트 기간에만 손으로 제작" 반영.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-23 · #168 · v0.52.1 · data-sync
게임 데이터 동기화 — DST buildid 26306684 → 26474873(2026-11-22 패치, 할로윈 2026). 운영 기기 Steam이 게임·한글모드를 업데이트해 `autopilot-handover.md` 3장 공백 해소. 스냅샷 `~/dst-game-snapshot` 새로 생성(이전 빌드 소스는 없음). 한글모드 미번역 새 이름은 영문 fallback(`extract-item-names.py`), 한글모드가 고친 오역 보정 제거(`convert-scrapbook.py`).
- 피드백: 없음
- git 밖 변경: 운영 기기에 Pillow venv `~/.venvs/dstcraft` 생성, `~/dst-game-snapshot` 생성 — 되돌리기: 불필요(레포 밖 도구)
- DB 변경: 없음

### 2026-11-21 · #167 · v0.52.0 · feature
요리솥 시뮬레이터 "내 조합" — 4칸이 다 찼을 때 [저장]으로 조합(재료 4개 + 조리 도구) 저장, 슬롯 아래 띠에서 불러오기·삭제. 저장소는 기존 즐겨찾기(`combo:` 접두사, 로그인 시 계정 동기화), 최대 20개.
- 피드백: `1795237973650-t5m8a1` — 이전(status=new, 답변 없음) → 등록(status=done) "v0.52.0에 반영했어요! 요리솥 탭 시뮬레이터에서 재료 4칸을 다 채우면 [초기화] 옆에 [저장] 버튼이 생기고, 저장한 조합은 슬롯 아래 '내 조합'에 모여서 누르면 바로 다시 불러올 수 있어요. 로그인하면 다른 기기에서도 같이 보여요. 따뜻한 말씀과 제안 감사합니다!"
- git 밖 변경: 없음
- DB 변경: 없음 (기존 `favorites` 테이블에 `combo:` 접두사 항목이 쌓인다 — 롤백해도 옛 코드는 접두사로 걸러 무시)

### 2026-11-21 · #166 · v— · meta
AdSense 전환 마무리 기록 — `check-deadlines.sh`의 11/19 줄 `done:` 처리(매 세션 경고 종료), `docs/ezoic-decision.md` B절 진행 상태, #134 항목에 프로덕션 채움 확인, 인계 문서 3.1절(크롬 확장이 페이지를 못 읽는 공백).
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-20 · #134 · v0.51.0 · infra
광고를 Ezoic → Google AdSense 단독으로 전환(Ezoic 계약 종료 2026-11-19 이후, 11/20 17:00 KST 뒤 첫 회차). Ezoic 스크립트·CMP·placeholder 제거, 기존 3자리(top·rail-left·rail-right)에 AdSense 광고 단위, `public/ads.txt`를 AdSense 게시자 한 줄로, 개인정보처리방침 갱신.
- 피드백: 없음
- git 밖 변경: 맥미니 nginx `/usr/local/etc/nginx/snippets/dstcraft-common.conf`에서 `ads.txt` → adstxtmanager 301 제거(레포 conf 복사, 기존은 `dstcraft-common.conf.bak-134`) — 되돌리기: `.bak-134`를 원래 이름으로 복사 → `/usr/local/bin/nginx -t && /usr/local/bin/nginx -s reload`. 단 Ezoic 복귀는 선택지가 아니라(`docs/ezoic-decision.md`) 되돌릴 일은 사실상 없다 — 4.3절 기본값도 "유지"
- git 밖 변경(미완 → 2026-11-28 #183에서 종료, 상위 게시자는 실제로 `rocketsloth.ai`였다): Ad Manager MCM 위임 해제(상위 게시자 `Ezoic NA 8`) — 이 회차엔 크롬 확장이 페이지를 읽지 못해(document_idle 시간 초과) 하지 못했다. 다음 회차에서 1.1절대로
- 채움 확인: 2026-11-21 `check-adsense-beta.mjs https://www.dstcraft.com --expect-fill` — top·rail-left·rail-right 전부 filled, 콘솔 오류 0, CLS 0. 11/21 08시 회차도 크롬 확장이 example.com까지 어떤 페이지에도 스크립트를 주입하지 못해 MCM 해제 미완 (#166)
- DB 변경: 없음

### 2026-11-20 · #165 · v0.50.0 · feature
제작 탭 검색 결과 아래 "도감" 섹션 — 검색어가 이름(en/ko)에 든 도감 아이템·생물·요리솥 재료 상세 페이지(최대 24개)를 `ItemSlot` 링크로. 색인 `/catalog-search.json`(408개, gzip 약 11KB)은 빌드 때 생성하고 첫 검색 때만 불러온다. 제작 결과가 없어도 도감 결과가 있으면 "없음" 문구 대신 보인다. #144·#145 앱 안 연결.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-19 · #164 · v0.49.1 · feature
음식 페이지(`/food/<slug>`)의 "추천 재료" 칩이 요리솥 재료 상세 페이지(`/ingredient/<slug>`)로 링크. 재료 페이지가 없는 재료는 링크 없이 그대로. 새 주소 없음. #144 5단계.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-18 · #163 · v0.49.0 · feature
요리솥 재료 상세 페이지 76개 (`/ingredient/<slug>`, ko 포함 152개). 재료별 요리솥 태그 값, 먹었을 때 수치(생·구움·말림 — 스크랩북), 그 재료 1개로 나올 수 있는 요리 목록(도달 가능 요리 표), 제작 사용처, FAQ. `/cookpot` 허브의 재료 칩과 제작·보스 페이지의 음식 재료 타일(꿀·꽃잎류 등 44종)이 이 페이지로 링크. 사이트맵·llms.txt 포함. #144 4단계.
- 피드백: 없음
- git 밖 변경: 없음. 되돌리면 새 주소 76개(ko 포함 152개)가 404가 된다 (4.2 "새로 생겼던 페이지")
- DB 변경: 없음

### 2026-11-18 · #162 · v0.48.0 · feature
재료·전리품 타일 링크 확장 + 재료 사용처 페이지 42개. 제작 페이지의 재료 타일과 보스 전리품 타일이 제작 페이지 → 도감 상세 페이지 → 같은 이름의 제작 페이지(금덩이·돌·잔가지 등 변환·상점 레시피 29종) 순으로 링크. 스크랩북 설명은 없지만 제작 재료로 쓰이는 아이템(거미줄·숯 등)에 `/item/<slug>` 상세 페이지를 추가해 136 → 178개, 사용처 전체 목록 표시. 금덩이 같은 변환 레시피 페이지의 "사용처"가 원래 재료 기준으로 채워짐. #144 3단계.
- 피드백: 없음
- git 밖 변경: 없음. 되돌리면 새 주소 42개(ko 포함 84개)가 404가 된다 (4.2 "새로 생겼던 페이지")
- DB 변경: 없음

### 2026-11-17 · #161 · v— · infra
Vercel Preview 빌드 건너뛰기 — `scripts/vercel-ignore.sh`가 `VERCEL_ENV`가 production이 아니면 빌드를 생략. Vercel 배포 용량 한도 메일(사용자 전달) 대응. Production(failover용) 빌드 조건은 그대로.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-17 · #160 · v0.47.0 · feature
생물 상세 페이지 — 스크랩북 생물 중 수치나 설명이 있고 이름이 유일한 154종에 `/creature/<slug>`·`/ko/creature/<slug>`(308쪽). 스크랩북 수치·설명, 관련 항목, 같은 분류의 다른 생물. 생물 도감 카드와 관련 항목 칩이 상세 페이지로 링크. 대상 선정은 `src/lib/creature-slug.ts`. #145 2단계. 곁들임: `add-img-lazy.mjs`의 어긋난 `EAGER_KEEP` 줄번호 정리.
- 피드백: 없음 (#145의 `1786706814363-hl9jum`는 v0.45.0 답변 그대로 둠)
- git 밖 변경: 없음. 되돌리면 새 주소 308개가 404가 된다 (4.2 "새로 생겼던 페이지")
- DB 변경: 없음

### 2026-11-17 · #159 · v0.46.0 · feature
제작 불가 아이템 상세 페이지 — 스크랩북 설명이 있는 136개에 `/item/<slug>`·`/ko/item/<slug>`(272쪽). 스크랩북 수치·설명, 이 아이템을 재료로 쓰는 제작법, 스크랩북 관련 항목. 아이템 도감 허브는 해당 아이템을 링크로 바꿈. 대상 선정은 `src/lib/catalog-slug.ts`. #144 2단계.
- 피드백: 없음 (#144의 `1786669699396-8catpk`는 v0.44.0 답변 그대로 둠)
- git 밖 변경: 없음. 되돌리면 새 주소 272개가 404가 된다 (4.2 "새로 생겼던 페이지")
- DB 변경: 없음

### 2026-11-16 · #158 · v— · infra
`scripts/sync-game-data.sh`에 역행 방지 — 설치된 게임 buildid가 `game-version.ts`의 `steamBuildId`보다 낮으면 아무것도 바꾸기 전에 멈춘다(`ALLOW_DOWNGRADE=1`로만 넘김). 새 운영 맥의 DST가 6월 빌드(23690848)라 Pillow만 깔리면 데이터가 뒤로 갈 상황이었다. `date -r`의 GNU date 대응. 인계 문서 3장·운영 문서 2.1-6 갱신.
- 피드백: 없음
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-16 · #157 · v— · infra
새 운영 맥에서 맥미니 ssh 복구(사용자 요청). 사용자가 손으로 넣은 키가 오타 파일(`authorized.keys`)로 들어가, 임시 브랜치 `tmp/ssh-diag`의 일회성 러너 작업으로 원인을 찾고 `authorized_keys`에 새 맥 공개키 한 줄을 추가했다. 임시 브랜치와 오타 파일은 삭제.
- 피드백: 없음
- git 밖 변경: 맥미니 `~/.ssh/authorized_keys`에 공개키 1줄 추가(`fankim@jihwan-kim3-2.local`) — 되돌리기: 그 줄 삭제
- DB 변경: 없음

### 2026-11-16 · #156 · v— · meta
AdSense 전환 때의 Ad Manager MCM 위임 해제(상위 게시자 `Ezoic NA 8`)를 자동 운영에 위임(사용자 지정). `docs/autopilot.md` 1.1절에 범위(이 조작 하나)와 멈출 조건. 실제 해제는 전환 회차에서 하고 그때 따로 기록한다.
- 피드백: 없음
- git 밖 변경: 예약 작업 프롬프트 갱신 — 되돌리기: 이 커밋 이전의 `autopilot-daily-prompt.md`로
- DB 변경: 없음

### 2026-11-16 · #154 · v— · meta
#134 AdSense 전환 릴리즈를 자동 운영의 일로 옮김(사용자 지정). `docs/autopilot.md` 1.1절 신설 — 날짜 조건(2026-11-20 17:00 KST 이후), 전환 순서, 사용자 몫(MCM 위임 해제). nginx 러너 경유 적용은 #155로 분리.
- 피드백: 없음
- git 밖 변경: 예약 작업 프롬프트 갱신 — 되돌리기: 이 커밋 이전의 `autopilot-daily-prompt.md`로
- DB 변경: 없음

### 2026-11-16 · #153 · v— · meta
수익 기록 위치를 비공개 레포 `fankimm/dst-craft-ops`로 이동(사용자 결정 — 레포 전체 비공개 전환 대신). 이 레포의 `docs/revenue-log.md`는 수치가 적히기 전에 삭제. 수익 수치를 공개 레포에 적지 않는다는 규칙 추가.
- 피드백: 없음
- git 밖 변경: 비공개 레포 `fankimm/dst-craft-ops` 생성, 로컬 `../dst-craft-ops` — 되돌리기: 레포 삭제는 사용자 몫. 예약 작업 프롬프트 갱신 — 되돌리기: 이 커밋 이전의 `autopilot-daily-prompt.md`로
- DB 변경: 없음

### 2026-11-16 · #152 · v— · meta
크롬으로 수익 수치 조회 허용(읽기 전용, `docs/autopilot.md` 0.1절) + 수익 기록 파일(`docs/revenue-log.md`) + 하루 여러 회차(2장 첫머리, 겹침 방지 규칙). 둘 다 사용자 지정.
- 피드백: 없음
- git 밖 변경: 예약 작업 `dstcraft-autopilot-daily` 주기 매일 1회 → 하루 3회(`30 8,14,20 * * *`), 프롬프트 갱신 — 되돌리기: 주기를 `30 8 * * *`로, 프롬프트를 이 커밋 이전의 `autopilot-daily-prompt.md`로
- DB 변경: 없음

### 2026-11-16 · #151 · v— · meta
운영 목표 명시 — 수익 증대(사용자 지정). `docs/autopilot.md` 0장 신설, 2.2 고르기 우선순위·월요일 점검에 반영, CLAUDE.md Autopilot 절에 한 줄. 운영 기기 이전 반영(`autopilot-handover.md` 1장): 옛 맥북은 포맷됐고 새 맥에 예약 작업을 다시 등록. 11/12~11/16 회차는 돌지 않았다.
- 피드백: 없음
- git 밖 변경: 새 맥 Claude 앱에 예약 작업 `dstcraft-autopilot-daily` 등록(매일 08:37, Bypass permissions 모드) — 되돌리기: 예약 작업 끄기
- DB 변경: 없음

### 2026-11-11 · #150 · v— · meta
자동 운영 문서 정리 — 운영 맥북에 보안 프로그램 설치 예정이라 이전·중단 대비. 인계 문서(`docs/autopilot-handover.md`), 예약 작업 프롬프트 원본(`docs/autopilot-daily-prompt.md`), 운영 규칙에서 기기 의존 경로 제거.
- 피드백: 없음
- git 밖 변경: 없음 (예약 작업은 그대로 켜져 있음)
- DB 변경: 없음

### 2026-11-11 · #149 · v0.45.0 · feature
생물 도감 `/creatures`·`/ko/creatures` — 인게임 스크랩북 생물 188종을 스크랩북 분류별로. 체력·공격력·정신력 오라(인게임 문구)·스크랩북 설명·관련 항목. `ItemStatsPanel`에 체력·정신력 오라 행 추가(기존 아이템 상세에도 해당 수치가 있으면 표시). 이름은 `scripts/extract-item-names.py`가 생성(`src/data/creature-names.ts`). #145 1단계.
- 피드백: `1786706814363-hl9jum` — 이전(status=new, 답변 "제안 감사합니다, 답변이 늦어 죄송합니다! 일반 몬스터 정보를 볼 수 있는 카테고리를 검토 목록에 넣었습니다.") → 등록(status=new 유지) "v0.45.0에 첫 단계로 '생물 도감' 페이지(dstcraft.com/ko/creatures)를 열었어요. 인게임 스크랩북의 생물 188종을 분류별로 모아 체력·공격력·정신력 오라를 볼 수 있습니다. 앱 안에서 바로 보는 화면과 전리품 정보는 계속 다듬는 중이에요. 제안 감사합니다!"
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-10 · #148 · v0.44.0 · feature
아이템 도감 `/items`·`/ko/items` — 인게임 스크랩북 아이템 843개를 스크랩북 분류별로. 제작 가능 451개는 제작법 페이지 링크, 제작 불가 392개는 그 자리에서 스펙. 이름은 `scripts/extract-item-names.py`가 ko.po에서 생성(`src/data/item-names.ts`, sync 파이프라인 포함). #144 1단계.
- 피드백: `1786669699396-8catpk` — 이전(status=new, 답변 "제안 감사합니다, 답변이 늦어 죄송합니다! 제작할 수 없는 아이템까지 정보를 볼 수 있는 아이템 카테고리를 검토 목록에 넣었습니다.") → 등록(status=new 유지) "v0.44.0에 첫 단계로 '아이템 도감' 페이지(dstcraft.com/ko/items)를 열었어요. 인게임 스크랩북의 아이템 843개를 분류별로 모았고, 보석·잡동사니·장식품처럼 제작할 수 없는 아이템도 스펙을 바로 볼 수 있습니다. 앱 안에서 아이템을 눌러 보는 화면은 계속 다듬는 중이에요. 제안 감사합니다!"
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-09 · #143 · v0.43.1 · feature
책 아이템 상세에 읽을 때 정신력 변화(위커바텀·맥스웰·워트) 표시. `scripts/extract-books.py`가 게임 소스에서 `src/data/book-sanity.ts` 생성.
- 피드백: `1779544094929-424fkv` — 이전(status=new, 답변 "따뜻한 말씀 감사합니다, 그리고 답변이 많이 늦어 죄송합니다! 책을 읽을 때의 정신력 변화 수치를 보여 주는 방안을 검토 목록에 넣었습니다.") → 등록(status=done) "v0.43.1에 반영했어요! 제작 탭에서 책을 누르면 상세 화면에 위커바텀·맥스웰·워트가 읽을 때의 정신력 변화가 함께 나옵니다. 맥스웰은 게임 코드대로 감소량이 2.5배로 계산돼 있어요. 오래 기다리게 해서 죄송하고, 따뜻한 말씀 감사합니다."
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-08 · #142 · v0.43.0 · feature
게팍한 은둔자(진주) 거래 목록·찻집 메뉴·집 꾸미기 점수표 — 퀘스트 탭 은둔자 카드 아래 접이식 카드 + `/quest/hermit`(ko/en) SEO 섹션 3개 + FAQ 2개.
- 피드백: `1779535886458-v1mko8` — 이전(status=new, 답변 "제안 감사합니다, 그리고 답변이 많이 늦어 죄송합니다! 게팍한 은둔자 거래 목록을 검토 목록에 넣었습니다.") → 등록(status=done) "v0.43.0에 반영했어요! 퀘스트 탭의 은둔자 카드 아래에 '은둔자 거래 · 집 꾸미기' 카드가 생겼어요. 병 교환 탭에서 친구 레벨별로 열리는 품목과 빈 병 가격을, 찻집 탭에서 차 8종의 재료 수와 효과를 볼 수 있습니다. 오래 기다리게 해서 죄송하고, 제안 감사합니다."
- 피드백: `1779971540965-gv1yyh` — 이전(status=new, 답변 "제안 감사합니다, 그리고 답변이 많이 늦어 죄송합니다! 게팍한 은둔자 집 꾸미기 호감도 정보를 검토 목록에 넣었습니다. 거래 목록과 함께 살펴보겠습니다.") → 등록(status=done) "v0.43.0에 반영했어요! 퀘스트 탭의 은둔자 카드 아래 '은둔자 거래 · 집 꾸미기' 카드의 '집 꾸미기' 탭에 꾸미기 점수표를 넣었어요. 항목별 점수와 상한, 감점 항목, 그리고 점수에 따라 열리는 가로등·찻집·온천·대형 건조대 조건까지 게임 코드 기준으로 정리했습니다. 오래 기다리게 해서 죄송하고, 제안 감사합니다."
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-07 · #141 · v0.42.2 · bugfix
요리솥 트레이너 제보 4건 — 우유 짜는 모자 착용 효과 채점, 먹기·굽기 버튼 겹침, 재료 칸 순서 고정, 구운 토마토란 이미지. 메타: `docs/autopilot.md` 3장 "검토 목록" status `hold`→`new` 정정.
- 피드백: `1793294780693-wxp1kf` — 이전(status=new, 답변 "Thanks for the detailed report — very helpful! All four points are noted (Milkmade Hat, the overlapping Eat/Roast buttons, the ingredient order jumping around, and the missing Roasted Toma Root sprite) and they're on the trainer fix list. I'll update this reply once the fixes are live.") → 등록(status=done) "All four are live in v0.42.2 — thanks again for the detailed report! The Milkmade Hat now counts its worn effect (+187.5 hunger, −5.3 sanity over its lifetime) instead of showing as inedible, and the optimal plan uses it too. Eat and Roast are icon-only until the first tap, which expands to \"Eat?\" / \"Roast?\" so they no longer overlap. Ingredient slots keep their order for the whole round, with roasted items right next to the raw ones. And Roasted Toma Root has its own sprite now."
- git 밖 변경: 없음
- DB 변경: 없음

### 2026-11-07 · #140 · v— · meta
자동 운영 기반 — 운영 규칙(`docs/autopilot.md`)·이 장부·CLAUDE.md 위임 규칙, 맥미니 러너 경유 피드백 답변(`feedback-reply.yml`, `scripts/feedback-reply.sh`), `reply-as-claude.ts`에 번역 동시 저장.
- 피드백: 없음
- git 밖 변경: 예약 작업 `dstcraft-autopilot-daily` 등록(맥북 Claude 앱) — 되돌리기: 예약 작업 끄기
- DB 변경: 없음
