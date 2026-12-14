# 게임 데이터 — 원본 경로·번역·동기화 파이프라인

> CLAUDE.md의 게임 데이터 관련 절 8개를 옮겨 온 문서 (#203). 게임 소스를 읽거나, 번역을 넣거나, 생성 스크립트(`scripts/extract-*.py`, `convert-scrapbook.py`)·스킬트리 데이터를 건드릴 때 읽는다.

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
- `scripts/check-skill-texts.py` (#217) — `translations.ts`의 스킬 제목·설명·잠금 조건을 ko.po 원문(en·ko)과, `SKILL_POINT_XP`를 `tuning.lua` SKILL_THRESHOLDS와 대조. sync 파이프라인이 돌린다. 스킬 문구는 `--fix`로 교체, 잠금 문구는 게임 코드를 보고 손으로
