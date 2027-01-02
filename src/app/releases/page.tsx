"use client";

import { useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { BackToHome } from "@/components/ui/BackToHome";
import { useSettings } from "@/hooks/use-settings";
import { markNewsSeen } from "@/hooks/use-news";
import { t } from "@/lib/i18n";

interface Release {
  version: string;
  date: string;
  /** Developer-facing changes (not displayed) */
  dev: string[];
  /** User-facing changes (displayed) */
  changes: { ko: string[]; en: string[] };
  /** 새로 생긴 화면의 영문 주소. 한국어로 볼 땐 앞에 /ko가 붙는다 */
  link?: string;
}

const releases: Release[] = [
  {
    version: "0.71.1",
    date: "2027-01-02",
    dev: [
      "feature (#251): 제작 아이템 페이지(/item, /ko/item)에 스크랩북 수치 문장·FAQ — lib/item-stat-text.ts. 메타 설명의 캐릭터 대사 자리를 수치로(WX-78 회로 제외), 영어 페이지의 한국어 대사 제거. 제목은 그대로",
      "fix (#251): 본영의 서 내구도가 -20회로 보이던 것 — 소모량이 음수인 연료를 lib/fuel-amount.ts에서 절댓값으로 계산",
    ],
    changes: {
      ko: [
        "아이템 페이지에서 공격력, 방어율, 지속 시간을 문장과 자주 묻는 질문으로도 볼 수 있어요.",
        "본영의 서 내구도가 -20회로 나오던 것을 20회로 바로잡았어요.",
      ],
      en: [
        "Item pages now answer how much damage an item does, how much it absorbs, and how long it lasts.",
        "Fixed Codex Umbra showing -20 uses. It now shows 20.",
      ],
    },
  },
  {
    version: "0.71.0",
    date: "2027-01-02",
    dev: [
      "feature (#250): 스킬 빌드 이미지 — lib/skill-build-image.ts(모델 + 캔버스 그리기, 누를 때 지연 로딩), share.ts의 shareOrDownloadImage(손가락 기기는 공유 시트, 그 밖은 다운로드). 집계는 skill:image-save",
      "scripts/skill-build-image.test.mjs 추가",
    ],
    changes: {
      ko: [
        "스킬트리에서 찍은 빌드를 그림 한 장으로 저장할 수 있어요. 스킬 목록 맨 아래 '이미지로 저장'을 누르면 돼요. WX-78은 장착한 회로도 함께 들어가요.",
      ],
      en: [
        "You can now save your skill build as a single picture. Tap \"Save as image\" at the bottom of the skill list. For WX-78, your equipped circuits are included too.",
      ],
    },
  },
  {
    version: "0.70.0",
    date: "2027-01-02",
    dev: [
      "feature (#249): 새 소식 점 — lib/news.ts(순수 함수), hooks/use-news, ui/NewsDot. APP_VERSION의 minor가 오르면 설정 탭과 릴리즈 노트 줄에 점. 기록은 localStorage `dst:news-seen`, 처음 온 사람은 지금 버전을 본 것으로 친다",
      "릴리즈 노트 항목에 link(새 화면 주소) 추가 — 0.63.0·0.65.0~0.68.0에 채움. scripts/news.test.mjs 추가",
    ],
    changes: {
      ko: [
        "지난번에 오신 뒤로 새 기능이 생겼으면 설정 탭에 빨간 점으로 알려 드려요. 릴리즈 노트를 열면 사라져요.",
        "릴리즈 노트에서 새로 생긴 화면으로 바로 갈 수 있어요.",
      ],
      en: [
        "If new features have arrived since your last visit, a red dot now appears on the Settings tab. It clears once you open the release notes.",
        "Release notes now link straight to the new pages they mention.",
      ],
    },
  },
  {
    version: "0.69.0",
    date: "2027-01-01",
    dev: [
      "feature (#248): 설치 카드 ui/InstallCard — 서로 다른 날 2일째 방문부터 최대 3일, 닫거나 설치하면 끝. 규칙은 lib/install-card.ts(순수 함수), 상태는 localStorage `dst:install-card`. 집계는 pwa:card-show / card-install / card-installed / card-dismiss",
      "fix (#248): beforeinstallprompt를 설정 탭(지연 로딩)이 열린 뒤에야 듣기 시작해 이벤트를 놓치던 것 — hooks/use-install-prompt가 모듈 평가 때부터 받아 두고 설정 탭과 카드가 같이 쓴다",
      "iPadOS(UA가 Mac)도 iOS 안내로 분류. scripts/install-card.test.mjs 추가",
    ],
    changes: {
      ko: [
        "다른 날 다시 찾아온 분께 홈 화면에 추가하는 방법을 한 줄로 알려 드려요. 닫으면 다시 나오지 않아요.",
        "설정의 '앱 설치'에서 설치 버튼이 나오지 않을 수 있던 문제를 고쳤어요.",
      ],
      en: [
        "When you come back on another day, a small card now shows how to add dstcraft to your home screen. Close it and it won't return.",
        "Fixed the Install button sometimes missing from Install App in Settings.",
      ],
    },
  },
  {
    version: "0.68.0",
    date: "2027-01-01",
    link: "/?tab=cookpot&mode=trainer",
    dev: [
      "feature (#247): 요리솥 트레이너 '오늘의 라운드' — lib/trainer-daily.ts(날짜 → seed, 첫 결과 기록, 연속 일수), CookpotTrainer의 DailyCard. 서버 없음, 기록은 localStorage `dst:cookpot-trainer:daily`. 집계는 trainer:daily / trainer:daily-finish",
      "fix: '같은 재료로 다시'가 그 라운드의 설정이 아니라 내 설정으로 라운드를 만들어, 공유받은 라운드에서 재료가 달라지던 것 (startRound가 설정과 seed를 함께 받는다)",
      "scripts/trainer-daily.test.mjs 추가",
    ],
    changes: {
      ko: [
        "요리솥 트레이너에 '오늘의 라운드'가 생겼어요. 하루에 하나씩, 누구나 같은 재료로 도전해요. 그날 첫 결과가 기록되고 며칠 연속으로 했는지도 보여요.",
        "공유받은 라운드에서 '같은 재료로 다시'를 누르면 다른 재료가 나올 수 있던 문제를 고쳤어요.",
      ],
      en: [
        "The Crock Pot Trainer now has a Round of the day: everyone gets the same ingredients each day. Your first result is recorded, along with how many days in a row you've played.",
        "Fixed \"Retry same set\" sometimes giving different ingredients after a shared round.",
      ],
    },
  },
  {
    version: "0.67.0",
    date: "2026-12-31",
    link: "/damage-calculator",
    dev: [
      "feature (#236): /damage-calculator(한·영) — lib/damage-calc.ts(공식), lib/damage-data.ts(무기·보스 목록과 특성), tools/DamageCalculator(고른 값은 주소 쿼리에만), seo/DamageCalculatorContent. 보스 상세·무기 비교표·BrowseContent·SeoFooterLinks·sitemap·llms.txt 연결",
      "scripts/check-damage-calc.py — 배율·공식·보스 특성·무기 규칙을 게임 소스와 대조(지문 포함), sync 파이프라인. scripts/damage-calc.test.mjs",
      "dev 전용 /damage-calc와 dev/DamageCalculator 삭제 — 공허 세트의 차원 피해 누적을 빛말풀 세트로 적는 등 틀린 규칙이 여럿이었다. TagChip에 pressed 추가",
      "fix: 시끄러운 삼지창의 높은 공격력 조건이 '바다 생물에게'로 표시되던 것 — trident.lua는 때리는 사람이 바다 위에 있는지를 본다 (lib/weapon-conditions.ts)",
    ],
    changes: {
      ko: [
        "데미지 계산기를 열었어요. 보스와 캐릭터, 투구, 버프를 고르면 무기마다 한 대에 얼마가 들어가는지, 몇 대를 때려야 하는지, 무기가 몇 개 필요한지 알려 줘요. 보스 정보 페이지에서도 바로 갈 수 있어요.",
        "시끄러운 삼지창의 공격력 설명을 바로잡았어요. 바다 생물을 때릴 때가 아니라 바다 위에서 때릴 때 더 세요.",
      ],
      en: [
        "New Damage Calculator: pick a boss, character, helmet and buffs to see each weapon's damage per hit, how many hits the kill takes and how many weapons to bring. Boss guide pages link straight to it.",
        "Corrected the Strident Trident's damage note: it hits harder while you are at sea, not against ocean creatures.",
      ],
    },
  },
  {
    version: "0.66.0",
    date: "2026-12-31",
    link: "/updates",
    dev: [
      "seo (#234): /updates(한·영) — seo/UpdatesContent, lib/game-updates.ts. 내용은 scripts/extract-game-updates.py가 스냅샷 레포의 이웃한 빌드를 비교해 data/game-updates.ts로 생성(sync 파이프라인 포함)",
      "스크랩북 능력치 차이는 덤프 당시 이벤트가 섞여 페이지에 싣지 않고 sync 출력으로만 알림",
      "seo/EntryRow(EntryRow·RecipeRow), seo/page-metadata를 이벤트 페이지에서 뽑아 공통화. BrowseContent·SeoFooterLinks·sitemap·llms.txt 연결",
    ],
    changes: {
      ko: [
        "게임 업데이트에서 바뀐 것을 모은 페이지를 열었어요. 12월 업데이트의 새 제작법과 새 아이템, 떠돌이 상인의 새 품목과 바뀐 교환 재료를 한 번에 볼 수 있어요.",
      ],
      en: [
        "New Game Updates page: see the new recipes and items from the December update, plus what the Wandering Trader now stocks and which of his prices changed.",
      ],
    },
  },
  {
    version: "0.65.0",
    date: "2026-12-24",
    link: "/events",
    dev: [
      "seo (#234): /events, /event/<slug> 4종(한·영 10페이지) — seo/EventContent, lib/game-events.ts가 제작대로 이벤트를 가름",
      "scripts/check-event-facts.py — 이벤트 제작법 누락, 사당 공물, 월드 설정·축제 식탁 효과 문구를 게임과 대조. sync 파이프라인 포함",
      "seo/MaterialInline — WX-78 회로 표의 재료 한 줄을 공통화. ItemPageContent·BrowseContent·SeoFooterLinks·sitemap·llms.txt 연결",
    ],
    changes: {
      ko: [
        "이벤트별 제작법을 모은 페이지를 열었어요. 겨울 축제, 신비의 밤, 한여름 까악제, 설날 이벤트의 아이템과 재료를 한 번에 볼 수 있어요.",
        "이벤트를 기간이 아닐 때 켜는 방법, 설날 사당마다 바치는 공물, 겨울 축제 요리의 효과도 적어 두었어요.",
      ],
      en: [
        "New event pages list every recipe and its materials for Winter's Feast, Hallowed Nights, Midsummer Cawnival and the Lunar New Year events.",
        "They also cover how to turn an event on out of season, what each Lunar New Year shrine wants as an offering, and what Winter's Feast food does.",
      ],
    },
  },
  {
    version: "0.64.1",
    date: "2026-12-24",
    dev: [
      "data (#246): items.ts numtogive를 recipes.lua 기준으로 채움(4종 → 97종). 재료 없이 터부터 놓는 온천은 constructionMaterials(CONSTRUCTION_PLANS)로 적음",
      "scripts/check-recipes.py — numtogive·완성 재료 대조, 재료도 비용도 없는 제작법 거부",
      "ItemDetail 이름 뒤 (xN)(인게임 NUMTOGIVEFMT), 아이템 페이지 재료 제목 옆 개수·체력/정신력 비용 칸, HowTo yield. seo-text.ts — 재료가 없을 때의 문장, FAQ에도 비용·개수",
    ],
    changes: {
      ko: [
        "한 번 만들면 여러 개가 나오는 제작법 97종에 개수를 표시해요. 예: 새총 탄환 20개, 바닥 4개.",
        "아이템 페이지의 재료 칸에 체력·정신력 소모도 함께 보여 줘요.",
        "온천을 완성할 때 넣는 재료(돌 20, 과자틀소라 조가비 10, 거북순 10, 삽 1)를 추가했어요.",
      ],
      en: [
        "97 recipes that make more than one item now show how many you get, such as 20 slingshot rounds or 4 pieces of turf.",
        "Item pages now show health and sanity costs next to the materials.",
        "Added the materials needed to finish the Hot Spring: 20 Rocks, 10 Cookie Cutter Shells, 10 Barnacles and 1 Shovel.",
      ],
    },
  },
  {
    version: "0.64.0",
    date: "2026-12-24",
    dev: [
      "data (#245): buildid 27462381에서 새로 생긴 제작법 — 겨울 축제 7종(양초·양말·Bell Hum Bug 장비·조각상), 떠돌이 상인 3종 + 교환 수량 9건, 진주 찻집 겨울 축제 차. 설계도 입수처는 data/winters-feast.ts",
      "scripts/check-recipes.py 신설(sync 파이프라인) — recipes.lua 전체를 items.ts와 대조. 이 검사로 웨스 풍선 5종의 정신력 비용 누락과 까악제 키트 7종의 한국어 이름 누락도 찾아 고침",
      "scripts/extract-item-icons.py 신설 — 인벤토리 아틀라스에서 아이템 아이콘을 이름으로 추출. 요리솥 재료 목록에서 태그 없는 항목(빈 병·명절의 기운) 제외",
    ],
    changes: {
      ko: [
        "2026 겨울 축제 제작법을 추가했어요: Winter's Feast Candle, Stocking, Jingle Shells, Chiming Armor, Wingding, Humdinger, Bell Hum Bug Figure. 양초를 몇 번째 밤까지 지켜야 설계도가 나오는지도 적었어요. (한글모드에 아직 이름이 없어 영어로 표시돼요)",
        "떠돌이 상인의 교환 값을 최근 게임 업데이트에 맞춰 고치고, 새 품목 금·키다리새 알·맨드레이크를 추가했어요.",
        "진주네 찻집에 겨울 축제 기간 한정 차를 추가했어요.",
        "웨스의 풍선 5종에 빠져 있던 정신력 소모(5)를 표시하고, 까악제 키트 7종의 이름을 한국어로 보여 줘요.",
      ],
      en: [
        "Added the Winter's Feast 2026 recipes: Winter's Feast Candle, Stocking, Jingle Shells, Chiming Armor, Wingding, Humdinger and Bell Hum Bug Figure — including which candle night gives each blueprint.",
        "Updated the Wandering Trader's prices to the latest game update and added his new wares: Gold Nugget, Tallbird Egg and Mandrake.",
        "Added the Winter's Feast-only Holiday Cheer Tea to Pearl's Tea Shop.",
        "Wes's five balloon recipes now show their 5 sanity cost.",
      ],
    },
  },
  {
    version: "0.63.2",
    date: "2026-12-23",
    dev: [
      "seo (#232): 홈(/·/ko)에 sr-only h1·소개 문단(seo/HomeIntro), WebApplication JSON-LD는 홈에만. /about·/privacy·/terms에 자기 title·description·canonical(lib/info-metadata.ts)과 영어 서버 HTML",
      "bugfix: openGraph에 images를 빼 og:image가 사라졌던 목록·생물·아이템 페이지에 DEFAULT_OG_IMAGES(lib/og.ts). check-rules 규칙 7이 h1·og:image 누락을 빌드에서 막는다",
      "지원 언어 수를 supportedLocales에서 센다 (홈 FAQ·JSON-LD·about이 서로 달랐다). noindex인 /releases를 sitemap에서 제외",
    ],
    changes: {
      ko: [
        "목록 페이지와 일부 생물·아이템 페이지 링크를 공유할 때 미리보기 그림이 안 나오던 것을 고쳤어요.",
        "소개 페이지의 지원 언어 수를 실제와 같은 13개로 바로잡았어요.",
      ],
      en: [
        "Links to list pages and some creature and item pages now show a preview image when shared.",
        "The About page now gives the correct number of supported languages: 13.",
      ],
    },
  },
  {
    version: "0.63.1",
    date: "2026-12-23",
    dev: [
      "seo (#227 1단계): ko 요리·보스 페이지 title·description·h1에 '굶지마 투게더'. 아이템 페이지 제목은 유입을 2~3주 본 뒤",
      "bugfix: 모닥불·건조대·찻집 요리 46종이 '요리솥 레시피'로 나가던 것 — lib/cook-text.ts COOK_STATION으로 조리 도구별 제목·문장·JSON-LD",
      "bugfix: ko 요리 페이지의 요리 조건이 영어 원문(Meat, No Inedible), 특수 효과가 내부 id(electric_attack)로 나가던 것. CookingApp의 조건 번역을 lib/cook-text.ts로 공통화",
      "seo-text.ts 조사 병기(을(를) 등) 전부 pp()로. check-rules 규칙 6(koTextViolation)이 빌드에서 막는다",
    ],
    changes: {
      ko: [
        "한국어 요리 페이지에서 영어로 나오던 필요 재료와 특수 효과를 한국어로 보여 줘요. 넣으면 안 되는 재료도 따로 적었어요.",
        "육포·구운 당근·꽃차처럼 요리솥으로 만들지 않는 음식 46종이 요리솥 요리로 잘못 나오던 것을 고쳤어요.",
        "한국어 페이지의 '을(를)', '은(는)' 같은 어색한 표기를 정리했어요.",
      ],
      en: [
        "46 foods that aren't made in a Crock Pot (jerky, roasted veggies, Pearl's teas) were labeled as Crock Pot recipes on their pages. They now show the right cooking station.",
        "Food pages now show readable names for special effects.",
      ],
    },
  },
  {
    version: "0.63.0",
    date: "2026-12-23",
    link: "/weapons",
    dev: [
      "feature (#242): /weapons·/armor(+/ko) 비교표 — lib/gear-compare.ts(대상·정렬), seo/GearCompareContent. sitemap·llms.txt·SeoFooterLinks·BrowseContent·제작 아이템 상세에서 링크",
      "bugfix: convert-scrapbook이 범위로 적힌 planardamage(\"10-22\", \"5-27\")를 버리던 것 — planardamage_max 추가, 모르는 형식이면 멈춤. ItemStatsPanel에 표시",
      "scripts/check-gear-rules.py — 비교표에 손으로 적은 규칙(전기 배수, 방어율 비중첩, 차원 피해, 부위, 제작 불가)을 게임 소스와 대조. sync 파이프라인 포함",
      "lib/weapon-conditions.ts로 조건부 최대 피해 문구 공통화. 게임 아이콘 3종 추가(여왕의 횃불, 호박 폭탄, Chiming Armor)",
    ],
    changes: {
      ko: [
        "무기 공격력 비교표(dstcraft.com/ko/weapons)와 방어구 비교표(dstcraft.com/ko/armor)를 만들었어요. 공격력·차원 공격력·내구도, 방어율·차원 방어를 높은 순서로 볼 수 있어요.",
        "무기·방어구 아이템 페이지에서 비교표로 바로 이동할 수 있어요.",
        "그림자 분쇄도끼와 까매랑에 빠져 있던 차원 공격력을 표시해요.",
      ],
      en: [
        "New weapon damage chart (dstcraft.com/weapons) and armor chart (dstcraft.com/armor): damage, planar damage, absorption, durability and planar defense, highest first.",
        "Weapon and armor item pages now link to the charts.",
        "The Shadow Maul and Gloomerang now show their planar damage, which was missing.",
      ],
    },
  },
  {
    version: "0.62.0",
    date: "2026-12-22",
    dev: [
      "seo/Breadcrumb — 상세 페이지 9종 공통 경로 표시 + BreadcrumbList JSON-LD. 생물·도감 아이템·재료 페이지에 따로 있던 breadcrumbLd 통합 (#228)",
      "lib/next-of.ts — 관련 요리·보스·캐릭터를 목록의 다음 n개로. slice(0, 4)라 모든 페이지가 같은 네 곳만 가리키던 것 수정",
      "아이템: 같은 분류 아이템 6개(seo/ItemLinkCard), 캐릭터 전용 아이템 → 캐릭터·스킬트리 링크. 요리: cardIngredients가 겹치는 요리",
      "creatureHref가 보스 페이지도 찾는다. 보스 ↔ 생물 스크랩북 관련 항목 링크. /browse에 분류·요리·보스 앵커, ko 페이지의 홈 링크 경로 정정",
      "보스·캐릭터 JSON-LD를 잘못된 타입(GamePlayMode·VideoGameCharacter)에서 WebPage로 (list-schema gamePageLd)",
      "대게왕 전리품 singingshell_octave4·5 이미지 404 수정, check-rules에 보스 전리품 그림 존재 검사 추가",
    ],
    changes: {
      ko: [
        "아이템·요리·보스·캐릭터 등 상세 페이지 위쪽에 현재 위치가 표시돼, 상위 목록으로 바로 이동할 수 있어요.",
        "아이템 페이지에서 같은 분류의 다른 아이템을, 요리 페이지에서 같은 재료가 들어가는 요리를 볼 수 있어요.",
        "캐릭터 전용 아이템에서 그 캐릭터와 스킬트리로, 보스와 관련 생물 페이지 사이로 바로 이동할 수 있어요.",
        "대게왕 전리품에서 깨져 있던 조개 종 그림 2종을 고쳤어요.",
      ],
      en: [
        "Item, food, boss, character and other detail pages now show where you are, with links back to the lists above.",
        "Item pages list more items from the same category, and food pages list recipes that share an ingredient.",
        "Character-exclusive items link to the character and their skill tree, and bosses and related creatures link to each other.",
        "Fixed two broken shell bell images in the Crab King's drops.",
      ],
    },
  },
  {
    version: "0.61.1",
    date: "2026-12-22",
    dev: [
      "bugfix (#243): characters.ts의 perks·perksKo를 프리팹·tuning.lua와 대조해 정정, motto·mottoKo를 strings.lua·ko.po의 CHARACTER_QUOTES로 교체",
      "완다 healthIsAge(나이 20~80), characterStatsText로 스탯 문장 공통화. 전용 아이템 수가 표시 상한 12로 나가던 것 정정",
      "scripts/check-character-stats.py가 별명·좌우명·특성 근거 수치·시작 아이템까지 대조",
    ],
    changes: {
      ko: [
        "캐릭터 페이지의 특성 설명을 게임과 대조해 바로잡았어요. 맥스웰의 시작 아이템, 웨스·워톡스·위노나·웜우드·우끼끼의 특성 등이 실제와 달랐어요.",
        "캐릭터 대사를 게임 캐릭터 선택 화면의 문구로 바꿨어요.",
        "완다는 체력 대신 나이(20~80세)로 표시하고, 캐릭터별 전용 아이템 개수를 바르게 보여줘요.",
      ],
      en: [
        "Corrected character perks against the game, including Maxwell's starting items and traits for Wes, Wortox, Winona, Wormwood and Wonkey.",
        "Character quotes now match the in-game character select screen.",
        "Wanda now shows Age (20 to 80) instead of Health, and exclusive item counts are correct.",
      ],
    },
  },
  {
    version: "0.61.0",
    date: "2026-12-22",
    dev: [
      "feature (#230): /wx78-circuits·/ko/wx78-circuits 정적 페이지(Wx78CircuitsContent). sitemap·llms.txt·SeoFooterLinks·BrowseContent·회로 아이템·WX-78 캐릭터/스킬트리 페이지에서 링크",
      "scripts/extract-wx78-circuits.py → src/data/wx78-circuit-defs.ts 생성(회로판·소켓·이름·스캔 대상·tuning). wx78-circuits.ts의 손 데이터(스캔 이름, 안 쓰던 caps/buffs) 제거",
      "bugfix: 스크랩북 스킬 문단 정규식이 현재 게임 문구와 안 맞던 것 — lib/wx78-circuit-text.ts로 공통화(Wx78CircuitBoard·Wx78StatusPanel)",
      "bugfix: characters.ts 기본 스탯(WX-78·위커바텀·웨스·우끼끼), 재발 방지 scripts/check-character-stats.py. 발열 회로 ko 오역 보정(convert-scrapbook KO_TRANSLATION_FIXES)",
    ],
    changes: {
      ko: [
        "WX-78 회로 전체 페이지를 만들었어요(dstcraft.com/ko/wx78-circuits). 회로 23종의 소켓 수, 효과, 스킬 강화, 스캔 대상, 재료를 한 번에 볼 수 있어요.",
        "WX-78 현황 탭에서 방어력·둔화 저항 같은 스킬 효과가 합산되지 않던 문제를 고쳤어요.",
        "회로 스캔 대상에 장수돌가재와 겨울 축제의 새 생물을 추가했어요.",
        "WX-78, 위커바텀, 웨스, 우끼끼의 기본 체력·허기·정신력을 현재 게임 수치로 바로잡았어요.",
      ],
      en: [
        "New WX-78 circuits page (dstcraft.com/wx78-circuits): slots, effects, skill boosts, scan targets and recipes for all 23 circuits.",
        "The WX-78 circuit board and Status tab no longer show Circuits Tinkering effects as active before you learn the skill, and now add up armor and slow resistance.",
        "Corrected the English names of circuit scan targets (Skittersquid, Nurse Spider, Terrorclaw and others) and added Rock Master and Bell Hum Bug.",
        "Corrected base Health, Hunger and Sanity for WX-78, Wickerbottom, Wes and Wonkey.",
      ],
    },
  },
  {
    version: "0.60.0",
    date: "2026-12-21",
    dev: [
      "feature (#229): /console·/ko/console 정적 페이지(ConsoleContent) — 콘솔 명령 + 스크랩북 prefab 소환 코드 목록. sitemap·llms.txt·SeoFooterLinks·BrowseContent 링크",
      "src/lib/spawn-code.ts, SpawnCodeSection(아이템·도감 아이템·요리·보스·생물 상세), CopyCommandArea(클릭 위임 복사)",
      "bugfix: console-commands.ts의 게임에 없는 함수 c_revive·c_settime 교체(respawnfromghost, ms_setphase), c_reset·c_maintainall·c_supergodmode 등 설명 정정, c_despawn·c_settemperature·c_giveingredients·ms_setmoonphase 추가",
      "scripts/check-console-commands.py — 함수·이벤트·선택값·함수 본문 지문 대조, sync-game-data.sh에 연결",
    ],
    changes: {
      ko: [
        "콘솔 명령어·소환 코드 페이지를 만들었어요(dstcraft.com/ko/console). 아이템·음식·생물·보스 코드를 누르면 바로 복사돼요.",
        "아이템·요리·보스·생물 페이지에 소환 코드가 나와요.",
        "콘솔 탭에서 작동하지 않던 부활·시간 변경 명령을 고쳤고, 실제 동작과 다르던 설명을 바로잡았어요.",
        "콘솔 탭에 캐릭터 다시 고르기, 체온 설정, 달 모양 바꾸기, 제작 재료 받기를 추가했어요.",
      ],
      en: [
        "New console commands and spawn codes page (dstcraft.com/console). Click any item, food, creature or boss code to copy it.",
        "Item, food, boss and creature pages now show their spawn code.",
        "Fixed the Revive and Set Time commands in the Console tab, which did not work, and corrected descriptions that did not match what the commands do.",
        "Added Change Character, Set Temperature, Set Moon Phase and Get Recipe Ingredients to the Console tab.",
      ],
    },
  },
  {
    version: "0.59.1",
    date: "2026-12-21",
    dev: [
      "scripts/check-boss-loot.py (#241) — bosses.ts 전리품을 prefab의 공유 표·local 목록과 대조하고, 함수가 상황에 따라 넣는 전리품은 코드 조각 지문으로 고정. sync 파이프라인 포함",
      "bugfix: 보스 11종 전리품을 게임 코드대로 — 개미사자·대게왕·악몽화된 늑대돼지·천상의 대변자·고철덩이 늑대돼지·그림자 체스 말·서리턱상어·달 변종 3종·천상의 귀공자. 초파리 대왕의 열매는 조건 표기. 클라우스 보따리(klaussackloot.lua)·고대의 수호자 상자(minotaur.lua chest_loot)도 정정",
      "seo-text 보스(en/ko): 확률 드롭 문장에도 조건(label) 표기. iceskaterhat 아이콘 추가, boss-loot-names 재생성(129종)",
    ],
    changes: {
      ko: [
        "보스 전리품을 전부 게임 코드와 대조해서 틀리거나 빠진 것을 고쳤어요.",
        "악몽화된 늑대돼지의 악몽 연료·순수한 공포 개수, 그림자 체스 말의 단계별 전리품, 쓰러진 천상의 대변자를 채굴해서 얻는 전리품이 정확해졌어요.",
        "특정 조건에서만 나오는 전리품(도면, 빙정 형성 유체 등)에 조건을 함께 적었어요.",
        "클라우스의 전리품 보따리와 고대의 수호자 상자의 구성·확률도 바로잡았어요.",
      ],
      en: [
        "Checked every boss's loot against the game code and fixed what was wrong or missing.",
        "Corrected Nightmare Werepig fuel amounts, Shadow Piece loot by level, and what you get from mining the Defeated Celestial Champion.",
        "Loot that only drops under certain conditions (blueprints, Nucleation Fluid and more) now says so.",
        "Fixed the contents and odds of Klaus's Loot Stash and the Ancient Guardian's chest.",
      ],
    },
  },
  {
    version: "0.59.0",
    date: "2026-12-21",
    dev: [
      "feat (#238): bosses.ts에 toadstool_dark(비참해진 독꺼비버섯)·stalker(되살아난 해골, 동굴·지상 두 형태를 한 항목으로) 추가. 전리품은 toadstool.lua·stalker.lua, 수치는 scrapbook-stats, boss-loot-names 재생성(117종), sketches.ts 독꺼비버섯 조각상 출처에 toadstool_dark 추가",
      "bugfix: toadstool 전리품을 toadstool.lua 표대로 교체 — 잠주머니 도면은 toadstool_dark 전용, 버섯 모자 도면은 3종 중 1개, 조명 도면은 2종 중 1개, 고기·개구리 다리·버섯·포자 누락 추가. stalker_atrium에 fossil_piece 8개 추가(공용 표 'stalker')",
      "seo-text 보스(en/ko): 확정 드롭 문장에서 label이 있는 조건부 전리품은 조건을 괄호로 표기(장수돌가재 초석 등)",
      "scripts/render-boss-image.py — 게임 anim(build.bin·anim.bin)에서 보스 이미지 렌더. 새 이미지 3장이 이걸로 나왔다",
    ],
    changes: {
      ko: [
        "보스 탭에 비참해진 독꺼비버섯과 되살아난 해골(동굴·지상)을 추가했어요.",
        "독꺼비버섯 전리품을 게임과 맞췄어요. 버섯 모자 도면은 3종 중 1개만 나오고, 잠주머니 도면은 비참해진 독꺼비버섯만 줘요. 빠져 있던 고기·버섯·포자도 넣었어요.",
        "고대의 연료직공 전리품에 빠져 있던 화석 조각 8개를 넣었어요.",
      ],
      en: [
        "Added Misery Toadstool and the Reanimated Skeleton (Caves and surface) to the Bosses tab.",
        "Corrected Toadstool's loot: it drops only one of the three Funcap blueprints, and the Napsack blueprint comes only from Misery Toadstool. Missing meat, mushrooms and spores are listed too.",
        "Added the 8 Fossil Fragments missing from the Ancient Fuelweaver's loot.",
      ],
    },
  },
  {
    version: "0.58.8",
    date: "2026-12-20",
    dev: [
      "data-sync (#240): DST buildid 27075228 → 27462381 (겨울 축제 2026). scripts/sync-game-data.sh 재생성 — item-names·creature-names·creature-loot(wintersfeastbug), scrapbook-stats(새 아이템 스탯, 호박 신선도 절반, 도구 subcat 정리), skins.ts + 스킨 아이콘 16종",
    ],
    changes: {
      ko: [
        "12월 게임 업데이트(겨울 축제)를 반영했어요. Bell Hum Bug·Chiming Armor·Frosted Fin Cap 같은 새 항목(아직 한국어 이름이 없어 영어로 나와요)과 스킨 16종이 추가됐고, 호박 신선도 같은 바뀐 수치도 맞췄어요.",
      ],
      en: [
        "Updated for the December game update (Winter's Feast): new entries like the Bell Hum Bug, Chiming Armor and the Frosted Fin Cap, 16 new skins, and changed values such as pumpkin spoilage.",
      ],
    },
  },
  {
    version: "0.58.7",
    date: "2026-12-16",
    dev: [
      "fix (#237): lootDisplayName(id, \"en\")이 내부 id를 돌려주던 것 → src/data/boss-loot-names.ts(scripts/extract-item-names.py가 ko.po STRINGS.NAMES에서 생성, 109종)에서 en/ko 이름을 읽는다. 손으로 적던 lootNameKo 삭제(생성값과 전부 일치)",
      "check-rules.mjs 규칙 4: bosses.ts 전리품 id가 이름표에 없으면 빌드 중단 + 테스트",
    ],
    changes: {
      ko: [
        "영어 화면에서 보스 전리품 이름이 게임 속 이름으로 나와요. 전에는 'townportal'처럼 내부 이름이 그대로 보였어요.",
      ],
      en: [
        "Boss loot now shows its in-game name (for example The Lazy Deserter) instead of an internal id like 'townportal'.",
      ],
    },
  },
  {
    version: "0.58.6",
    date: "2026-12-15",
    dev: [
      "feat (#226): src/lib/boss-stats.ts 신설 — 보스 id → scrapbook-stats 수치(bossScrapbookId·bossStatLines·bossStatSentence·bossStatShort). BossesApp의 BOSS_SCRAPBOOK_MAP을 이쪽으로 옮김. 공포의 쌍둥이·그림자 체스 말은 BOSS_PARTS로 구성원별 수치",
      "seo-text 보스(en/ko): 개요에 스크랩북 수치 문장, FAQ '어떻게 잡나요'(전 보스 공통 문구) → '체력과 공격력은'(수치 있을 때만). strategy 필드·'공략' 절·전리품 상투 문장 제거, ko 조사 pp()",
      "BossPageContent: 스탯 표, 메타 설명에 수치, 이미지 여러 장인 보스의 모바일 헤더 flex-wrap(제목이 세로로 쪼개지던 것)",
    ],
    changes: {
      ko: [
        "보스 페이지에 체력·공격력(차원 피해 포함)을 넣었어요. 수치는 인게임 스크랩북 기준이에요.",
        "모든 보스에 똑같이 나오던 공략 문구는 뺐어요.",
        "그림자 체스 말처럼 이미지가 여러 장인 보스 페이지에서 휴대폰으로 볼 때 제목이 세로로 쪼개지던 것을 고쳤어요.",
      ],
      en: [
        "Boss pages now show health and damage (including planar damage), taken from the in-game Scrapbook.",
        "Removed the generic strategy text that was identical on every boss page.",
        "Fixed the title breaking into a vertical column on phones for bosses with several images, such as Shadow Pieces.",
      ],
    },
  },
  {
    version: "0.58.5",
    date: "2026-12-15",
    dev: [
      "bugfix (#225): src/lib/cook-time.ts 신설 — cookSeconds() = BASE_COOK_TIME(약 20초) × cookTime 배수 × 솥 배수(휴대용 0.8). CookingApp·CookpotApp(×40), FoodPageContent JSON-LD(×60), seo-text(배수 그대로)를 전부 교체. 모닥불·건조대·찻집은 null → 표기 생략",
      "scripts/check-cook-time.py — 상수 2개와 요리 81개 배수를 tuning.lua·preparedfoods*.lua와 대조, sync-game-data.sh에 연결",
      "scripts/fix-ko-lang.mjs — 빌드 뒤 out/ko/** 의 <html lang>을 ko로. check-rules --out 에 koLangViolation 규칙 + 테스트",
      "SeoFooterLinks lang prop — /ko 홈 숨김 푸터를 한국어 이름·/ko 경로로. Food/BossPageContent 앱 링크에 routePrefix",
      "seo-text ko 아이템: 분류를 ko.categories 이름으로, 조사 pp()",
    ],
    changes: {
      ko: [
        "요리의 조리 시간이 실제 게임과 다르게(2배로) 나오던 것을 바로잡았어요 — 예를 들어 미트볼은 30초가 아니라 15초예요. 월리의 휴대용 요리솥 전용 요리는 그 솥의 빠른 조리 시간으로 나와요.",
        "한국어 요리·보스 페이지에서 앱으로 넘어갈 때 한국어 화면으로 열려요.",
      ],
      en: [
        "Fixed cooking times that were shown at double the real in-game value — Meatballs take 15 seconds, not 30. Warly's Portable Crock Pot dishes now show that pot's faster time.",
      ],
    },
  },
  {
    version: "0.58.4",
    date: "2026-12-15",
    dev: [
      "feature (#224): src/lib/share.ts 신설 — copyShareLink(복사+계측+토스트), skillSharePath, skillShareChar. ShareButton·SkillSimulatorApp의 중복 복사 코드 제거",
      "trackEvent(\"share\", …, kind) + bun-api eventHandler가 event 카운터 share:<종류>(item·recipe·trainer·skill)를 올림 — 그동안 share 호출처가 0곳이었다",
      "스킬 빌드 공유 주소를 /ko/skill-tree/<캐릭터>?b=… 로. SharedBuildRedirect가 캐릭터 페이지에서 /?tab=skills&char=… 로 넘김. 옛 형식 링크·가져오기 호환",
    ],
    changes: {
      ko: ["스킬 빌드 공유 링크를 붙여넣으면 미리보기에 그 캐릭터의 스킬트리 제목과 이미지가 나와요. 예전에 공유한 링크도 그대로 열려요."],
      en: ["Shared skill build links now preview with that character's skill tree title and image. Links shared before still work."],
    },
  },
  {
    version: "0.58.3",
    date: "2026-12-15",
    dev: [
      "feature (#223): bun-api /track — pv_human_day와 같은 봇 판정(looksHuman)으로 analytics_uv에 scope='day_human' 방문자를 쌓는다. IP당 하루 상한과 무관",
      "통계 API dailyTrend에 humanPv·humanUv 추가(excludeCountry 반영), UvScope 타입",
      "stats/page.tsx AreaChart: 집계가 시작된 날부터 '봇 제외 UV' 점선",
    ],
    changes: {
      ko: ["통계 화면의 접속자 추이에 검색 로봇을 뺀 실제 방문자 수를 점선으로 함께 보여 줘요."],
      en: ["The visitor trend chart on the stats page now also shows real visitors, excluding search crawlers, as a dashed line."],
    },
  },
  {
    version: "0.58.2",
    date: "2026-12-15",
    dev: [
      "bugfix (#222): items.ts station 156개 — none으로 적혀 있던 상점·이벤트·사당·염합기 아이템을 recipes.lua TECH 기준으로. CraftingStation 18개 추가",
      "scripts/check-craft-stations.py 신설 — TECH ↔ station 대조, sync-game-data.sh에 연결",
      "extract-station-names.py: 설날 사당·석조 오븐·염합기 이름, stationEvents(이벤트 이름), 염합기 2단계 품목·점수 생성",
      "seo-text stationSentence(): 이벤트·사당·단계 문장. 거래 문장은 trade-stations.ts를 쓰는 공용 틀로(은둔자 포함), 까악제·토끼왕 거래 추가",
    ],
    changes: {
      ko: [
        "이벤트·상점 아이템 156종이 '손 제작'으로 잘못 적혀 있던 것을 바로잡았어요 — 까악제 상점, 설날 사당, 석조 오븐, 염합기, 토끼왕 거래처럼 실제로 얻는 곳이 나와요.",
        "이벤트 아이템 페이지에 어느 이벤트 기간에 만들 수 있는지 적어 두었어요.",
      ],
      en: [
        "Fixed 156 event and shop items that were wrongly listed as Hand Craft — they now show where you really get them: Cawnival shops, Lunar New Year shrines, the Masonry Oven, the Combriner and the Rabbit King.",
        "Event item pages now say which event they belong to.",
      ],
    },
  },
  {
    version: "0.58.1",
    date: "2026-12-14",
    dev: [
      "bugfix (#219): scripts/extract-station-names.py 신설 → src/data/station-names.ts — 제작대 이름·메뉴 분류 이름을 ko.po·recipes.lua에서 추출, sync-game-data.sh에 연결. i18n·ko.ts stations·ItemPageContent에 흩어져 있던 이름표 제거",
      "bugfix (#219): seo-text stationSentence() — 캐릭터 전용 아이템의 'You need a Character Specific', vault_refiner 내부 id 노출, 'a Alchemy Engine' 관사 수정. 제작대가 없으면 HowTo JSON-LD의 tool 생략",
      "천상 아이템 4종은 제단이 아니라 천상의 구체로 표기(TECH.CELESTIAL_ONE). 제작대 검색은 메뉴 분류 이름(향신료·목공 등)으로도 된다",
      "categories.ts: 영문 제작대 분류 4개를 게임 이름으로",
    ],
    changes: {
      ko: [
        "제작대 이름을 게임 속 이름에 맞췄어요 — 암영술 재단사, 휴대용 제분기, 관념 조립기 등.",
        "캐릭터 전용 아이템 페이지에서 제작대 안내가 어색하게 나오던 것을 고쳤어요.",
      ],
      en: [
        "Crafting station names now match the game — Shadowcraft Plinth, Brightsmithy, Sawhorse, Terra Firma Tamper and more.",
        "Fixed a garbled crafting station line on character-exclusive item pages.",
      ],
    },
  },
  {
    version: "0.58.0",
    date: "2026-12-14",
    dev: [
      "SkillTreePageContent.tsx (#217): 스킬 6개 미리보기 → 전체 스킬을 갈래별 섹션으로. 설명·선행 스킬(앵커 링크)·잠금 조건·해금 아이템 링크. FAQ는 공용 FaqSection, 내용 없는 반복 문장 제거",
      "src/lib/skill-tree-text.ts 신설 — skillBranches()·lockLabel()·SKILL_POINT_XP. SkillLockIndicator.tsx의 잠금 문구 함수를 옮겨 시뮬레이터와 공용, 게임 문구 키가 다른 잠금 7개 연결",
      "wortox.ts: 3단계 잠금 4개를 compound로 — lock_open이 2단계 스킬도 요구한다",
      "translations.ts: WX-78 스킬 문구 13곳을 ko.po 원문으로. scripts/check-skill-texts.py 신설, sync-game-data.sh에 연결",
      "skill-items.ts: wx78_deliverydrone_1(작은 휴대용 저장 장치) 해금 아이템 연결",
    ],
    changes: {
      ko: [
        "캐릭터별 스킬트리 페이지에서 모든 스킬을 볼 수 있어요 — 스킬마다 게임 속 설명, 먼저 배워야 하는 스킬, 해금 조건, 만들 수 있게 되는 아이템이 나와요.",
        "스킬 포인트를 모으는 방법과 스킬을 초기화하는 방법을 적어 두었어요.",
        "스킬트리 시뮬레이터에서 워톡스의 일부 스킬이 앞 단계 스킬 없이도 열리던 것을 고쳤어요.",
        "WX-78 스킬 설명을 지금 게임 문구에 맞췄어요.",
      ],
      en: [
        "Skill tree pages now list every skill — each with its in-game description, required skills, unlock conditions and the items it lets you craft.",
        "Added how skill points are earned and how to reset your skills.",
        "Fixed some of Wortox's skills opening in the simulator without the previous skill.",
        "Updated WX-78's skill descriptions to match the current game text.",
      ],
    },
  },
  {
    version: "0.57.1",
    date: "2026-12-14",
    dev: [
      "src/data/items.ts 127개·materials.ts 10개의 영문 이름을 게임 이름(ko.po STRINGS.NAMES msgid)으로 교체 (#218). 고르는 순서는 craftingmenu_details.lua 와 같다",
      "scripts/check-craft-item-names.py 신설 — 영문 이름이 게임과 다르면 exit 1, --fix 로 교체. sync-game-data.sh 에 연결",
      "slug.ts RENAMED_ITEM_SLUGS 에 24개 추가 — 이름이 바뀌며 사라진 주소가 301 로 이어진다",
      "ItemPageContent.tsx: 제작 아이템 페이지에 스크랩북 능력치·설명 섹션 추가. catalog-slug.ts 에 scrapbookIdOf·hasVisibleStats, CatalogItemPageContent 의 빈 상자 제거",
    ],
    changes: {
      ko: [
        "영어 화면에서 일부 아이템 이름이 게임과 다르게 나오던 것을 고쳤어요 — 아이템 127개와 재료 10개가 이제 게임 속 영어 이름으로 나와요.",
        "아이템 페이지에 공격력·방어력·내구도 같은 수치와 스크랩북 설명이 함께 나와요.",
      ],
      en: [
        "Fixed item names that didn't match the game — 127 items and 10 ingredients now use their in-game English names (for example, Void Cowl, Cursed Vexation and Dark Tatters).",
        "Item pages now show stats such as damage, armor and durability, along with the in-game Scrapbook description.",
      ],
    },
  },
  {
    version: "0.57.0",
    date: "2026-12-13",
    dev: [
      "scripts/extract-ocean-fish.py → src/data/ocean-fish.ts (#216): 물고기별 seasons(oceanfishdef.lua SCHOOL_WEIGHTS + 계절 전용 줄)·from(떼로 나오지 않는 oceanfish_small_9 → waterplant)·lures(TUNING.OCEANFISH_LURE_PREFERENCE 키), lureItems·lureNames·lurePreferences 추가. 루어로 쓰는 prefab 목록이 바뀌면 exit 1",
      "CreaturePageContent.tsx: 낚시 정보에 계절/나오는 곳 행, 미끼 선호도 섹션(배수별 묶음, RelatedChip 링크), 메타 설명에 계절 추가",
    ],
    changes: {
      ko: [
        "바다 물고기 16종의 생물 페이지에 나타나는 계절과 미끼 선호도를 넣었어요 — 작렬개복치는 여름에만, 빙돔은 겨울에만 나와요. 물고기마다 어떤 루어와 미끼에 잘 끌리는지, 어떤 미끼는 아예 무시하는지 배수로 볼 수 있어요.",
      ],
      en: [
        "Ocean fish pages (16 species) now show the season they appear in and their bait and lure preferences — Scorching Sunfish only show up in summer, Ice Bream only in winter. See how strongly each lure type attracts a fish, and which ones it ignores.",
      ],
    },
  },
  {
    version: "0.56.3",
    date: "2026-12-12",
    dev: [
      "public/images/game-items/mitegland_cooked.png (#215): 게임 images.zip 의 inventoryimages2 아틀라스에서 mitegland_cooked.tex 를 잘라 추가(extract-skin-icons.py 의 decode_ktex 사용). cookpot-ingredients.ts 의 missingCookedImages 에서 mitegland_cooked 제거 — 이제 생 열샘 이미지로 대체하지 않는다",
    ],
    changes: {
      ko: [
        "요리솥 시뮬레이터의 익힌 열샘이 제 그림으로 나와요 — 지금까지는 생 열샘 그림을 대신 쓰고 있었어요.",
      ],
      en: [
        "Crock Pot simulator: Cooked Heat Gland now shows its own icon instead of borrowing the raw Heat Gland's.",
      ],
    },
  },
  {
    version: "0.56.2",
    date: "2026-12-12",
    dev: [
      "cookpot-ingredients.ts (#214): 바다 물고기 14종(oceanfish_small_1~4·6~9, oceanfish_medium_1~4·8·9 의 _inv) 추가 — cooking.lua 가 oceanfishdef.fish 를 돌며 전부 재료로 등록한다. 태그는 ocean-fish.ts(추출기 생성) 값, 이름은 creature-names.ts. cookpot-reachable.ts 재생성. /ingredient/<slug> (ko/en) 14개 생성",
      "scripts/extract-ocean-fish.py: cookpot-ingredients.ts 에 빠진 물고기가 있으면 exit 1 (기존엔 실린 물고기의 값만 대조). docs/key-paths.md: 재료를 추가한 뒤 cookpot-reachable 재생성은 NODE_ENV=production 으로",
    ],
    changes: {
      ko: [
        "요리솥 시뮬레이터에 바다 물고기 14종을 재료로 넣었어요 — 작은 물고기는 고기 0.5 · 생선 0.5, 큰 물고기는 고기 1 · 생선 1, 빙돔은 여기에 얼음 1이 더 붙어요. 물고기마다 재료 페이지도 생겼어요.",
      ],
      en: [
        "Crock Pot simulator: added 14 ocean fish as ingredients — small fish count as 0.5 meat + 0.5 fish, medium fish as 1 meat + 1 fish, and Ice Bream adds 1 frozen on top. Each fish also has an ingredient page.",
      ],
    },
  },
  {
    version: "0.56.1",
    date: "2026-12-11",
    dev: [
      "scripts/check-cookpot-ingredients.py (#213): cooking.lua 의 AddIngredientValues 호출 전체를 펼쳐(_cooked 는 precook=1, _dried 는 dried=1) cookpot-ingredients.ts 의 baseIngredients 와 대조 — 태그 값·누락·잉여가 있으면 exit 1. prefab 이 없는 honey_cooked 등은 GAME_ONLY, 빈 병은 SITE_ONLY 에 이유와 함께(낡은 예외도 실패). 못 읽은 호출 형태가 생기면 멈춘다. sync-game-data.sh 에 단계 추가",
      "cookpot-ingredients.ts: mitegland(meat 0.5·monster 0.5, cookable → mitegland_cooked, 구운 이미지는 원본으로 대체)·wx78_foodbrick(inedible 1) 추가. cookpot-reachable.ts 재생성. /ingredient/heat-gland·/ingredient/nutribrick (ko/en) 생성",
    ],
    changes: {
      ko: [
        "요리솥 시뮬레이터에 빠져 있던 재료 3종을 넣었어요 — 열샘(고기 0.5 · 괴물 0.5), 익힌 열샘, 영양 블록(못 먹는 것 1). 재료 페이지도 함께 생겼어요.",
      ],
      en: [
        "Crock Pot simulator: added three missing ingredients — Heat Gland (0.5 meat, 0.5 monster), Cooked Heat Gland and Nutribrick (1 inedible). Each also has an ingredient page.",
      ],
    },
  },
  {
    version: "0.56.0",
    date: "2026-12-11",
    dev: [
      "ocean-fish (#212, #145 28단계): scripts/extract-ocean-fish.py → src/data/ocean-fish.ts — oceanfishdef.lua FISH_DEFS 의 weight_min/max·schoolmin/max·cooking_product·perish_product·cooker_ingredient_value, heavyLootWeight 는 WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT(0.7) 에 닿는 가장 가벼운 무게. oceanfish.lua·weighable.lua·schoolspawner.lua·cooking.lua 코드 경로 정규식 고정. sync-game-data.sh 에 단계 추가",
      "creature-slug.ts: ocean-fish 데이터가 있는 물고기는 체력·공격력·설명이 없어도 /creature/<slug> 생성 (16종 × ko/en)",
      "CreaturePageContent: 낚시 정보 섹션(fishFacts), 메타 제목·설명에 무게. IngredientPageContent 의 TAG_LABELS export",
      "fix cookpot-ingredients.ts: oceanfish_small_5_inv·oceanfish_medium_5_inv 태그 fish·meat → veggie 1 (게임 값), small_5 영문 이름 Corn Cod → Popperfish. cookpot-reachable.ts 재생성. 추출기가 이 파일의 물고기 태그를 게임 값과 대조(다르면 exit 1)",
    ],
    changes: {
      ko: [
        "바다 물고기 16종에 상세 페이지가 생겼어요. 무게 범위, 더 큰 고기를 주는 기준 무게, 한 떼의 마릿수, 구웠을 때·상했을 때 바뀌는 것, 요리솥 태그 값을 볼 수 있어요.",
        "요리솥 시뮬레이터에서 강냉이복어와 옥수수대구가 생선·고기로 계산되던 것을 게임과 같이 채소 1로 바로잡았어요. 강냉이복어의 영문 이름도 Popperfish로 고쳤어요.",
      ],
      en: [
        "Ocean fish now have their own pages (16 species): weight range, the weight at which they give bigger meat, school size, what they turn into when cooked or spoiled, and Crock Pot values.",
        "Crock Pot simulator: Popperfish and Corn Cod were counted as fish and meat; they now count as 1 veggie, as in the game. Popperfish also had the wrong English name.",
      ],
    },
  },
  {
    version: "0.55.25",
    date: "2026-12-11",
    dev: [
      "creature-loot (#211, #145 27단계): 왑스터 2종(wobster_sheller_land·wobster_moonglass_land) — wobster.lua 정의 표(WOBSTER_FISH_DEF·MOONGLASS_WOBSTER_FISH_DEF)의 loot 한 개. base_land_wobster 가 SetLoot(inst.fish_def.loot), SGwobsterland death 는 _fades_out 이면 DropLoot·아니면 animover 에서 loot[1] 을 놓음. WOBSTER_DEFS·WOBSTER_CHECKS·WOBSTER_SG_CHECKS + wobster.lua lootdropper 줄 지문. 전리품 125 → 127종",
    ],
    changes: {
      ko: ["생물 도감의 왑스터와 달 왑스터에 처치 전리품(죽은 왑스터, 달 파편)을 추가했어요."],
      en: ["Creature guide: added drops for the Wobster (Dead Wobster) and Lunar Wobster (Moon Shard)."],
    },
  },
  {
    version: "0.55.24",
    date: "2026-12-10",
    dev: [
      "creature-loot (#210, #145 26단계): 바다 물고기 16종 — oceanfishdef.lua FISH_DEFS 의 물고기별 loot / heavy_loot(LOOT·HEAVY_LOOT 표)를 읽음. oceanfish.lua inv_common 이 SetLoot(fish_def.loot), heavy_loot 가 있으면 SetLootSetupFn(Inv_LootSetupFn) — 무게 비율이 WEIGHABLE_HEAVY_LOOT_WEIGHT_PERCENT(0.7) 이상이면 SetLoot(heavy_loot). 새 상태 키 heavyfish. FISH_CHECKS 로 oceanfish.lua·oceanfishdef.lua·weighable.lua·lootdropper.lua GenerateLoot·actions.lua MURDER 경로 정규식 + lootdropper 줄 지문 + tuning 0.7 검사. 잉어 2종(medium_6·7)은 SpecialEventSetup(해맞이 이벤트) 전용이라 제외하고, 이벤트 밖에서 쓰이게 되면 exit 1. 전리품 109 → 125종",
      "labels.ts: creatureLootWhen·creatureLootWhenNote 에 heavyfish",
    ],
    changes: {
      ko: [
        "생물 도감의 바다 물고기 16종에 전리품(살해했을 때 얻는 것)을 추가했어요. 무게가 그 종의 범위에서 70% 이상인 물고기는 더 큰 고기를 줘요.",
        "생선 조각·날생선·옥수수 같은 재료 페이지의 '떨어뜨리는 생물'에도 물고기가 나와요.",
      ],
      en: [
        "Creature guide: added what 16 ocean fish give when murdered. Fish at 70% or more of their species' weight range give more meat.",
        "Ingredient pages such as Fish Morsel, Raw Fish and Corn now list these fish under \"Dropped by\".",
      ],
    },
  },
  {
    version: "0.55.23",
    date: "2026-12-10",
    dev: [
      "creature-loot (#209, #145 25단계): 사냥개 바틸리스크(bat_boss) — 공유 표 bat_boss(박쥐 모자 1). bat_boss.lua 의 RISKY 호출(AddRandomLoot·SetChanceLootTable(nil)·SetLootSetupFn)은 먹빛 변종 전용(shadow_LootSetupFn/shadow_master_postinit)임을 확인해 VERIFIED 에 추가. 새 VERIFIED_CHECKS 로 코드 연결 정규식 + lootdropper 줄 지문 + 산성 주입 표(bat_boss_acidinfused)가 평소 표와 같은지 + SGbat death_hat 죽음 경로를 고정(buildid 27075228). 전리품 108 → 109종",
    ],
    changes: {
      ko: [
        "생물 도감의 사냥개 바틸리스크에 처치 전리품(박쥐 모자)을 추가했어요.",
      ],
      en: [
        "Creature guide: added Hound Batilisk loot (Bat Hat).",
      ],
    },
  },
  {
    version: "0.55.22",
    date: "2026-12-10",
    dev: [
      "creature-loot (#208, #145 24단계): 빛부리새(mutatedbird) — birds_mutant_rift.lua 가 SetChanceLootTable('bird_mutant_rift')를 부르는데 표 이름이 생물 id와 달라 빠져 있었음. TABLE_ALIASES에 mutatedbird → bird_mutant_rift 추가(파일에 다른 전리품 경로 없음, 죽음은 SGbird DropDeathLoot 하나 — buildid 27075228). 전리품 107 → 108종",
    ],
    changes: {
      ko: [
        "생물 도감의 빛부리새에 처치 전리품(부패물)을 추가했어요.",
      ],
      en: [
        "Creature guide: added Bright-Beaked Bird loot (Rot).",
      ],
    },
  },
  {
    version: "0.55.21",
    date: "2026-12-07",
    dev: [
      "creature-loot (#207, #145 23단계): 돌가재 — rocky.lua의 SetNitre/ClearNitre가 갈아 끼우는 SetLoot(nitreloot / loot)을 TOGGLE_LOOT로 읽음(코드 연결 정규식 + lootdropper 줄 지문 + SGrocky 사망 경로 + ROCKY_ACIDRAIN_NITRE_STARTS_PERCENT·acidlevel.lua 검사). CreatureLootWhen에 nitre, labels.ts 라벨·설명. 전리품 106 → 107종",
    ],
    changes: {
      ko: [
        "생물 도감의 돌가재에 처치 전리품을 추가했어요. 산성비로 초석이 자란 개체는 초석 2개를 더 떨어뜨려요.",
      ],
      en: [
        "Creature guide: added Rock Lobster loot, including the extra Nitre it drops after acid rain.",
      ],
    },
  },
  {
    version: "0.55.20",
    date: "2026-12-07",
    dev: [
      "fix(ads) (#195): 앱 셸의 떠 있는 후원 버튼(`FloatingSupportPill`)과 토스트의 `bottom`에 `var(--ad-anchor-h, 0px)`를 더해 하단 앵커 광고 위로 비켜 서게 함. `--ad-anchor-h`는 AppShell이 `ins.adsbygoogle[data-anchor-status]`의 실제 높이로 채운다(#97). 프로덕션 헤드리스 실측(모바일 Pixel 7·데스크톱 1440 × `/`·`/ko` 각 3회, 12회)에서 앱 셸에는 앵커가 0/12, 정적 페이지(`/item/crock-pot`·`/ko/creatures`)는 하단 앵커 8/8(모바일 348~424px, 데스크톱 275px) — 떠 있는 버튼은 앱 셸에만 있어 겹침은 관측되지 않았고, 앱 셸에 앵커가 뜰 때를 대비한 방어 수정. beta 검증: 가짜 앵커(120px) 삽입 시 `--ad-anchor-h` 120px, 버튼이 정확히 120px 위로, 제거하면 원위치(4/4), 콘솔 오류 0. 토스트는 같은 CSS 식이라 따로 재지 않음. 앵커가 없으면 위치 변화 없음.",
    ],
    changes: {
      ko: [
        "화면 아래에 광고가 뜰 때 후원 버튼과 알림 문구가 광고에 가려지지 않도록 했어요.",
      ],
      en: [
        "The support button and toast messages now stay above a bottom ad instead of being covered by it.",
      ],
    },
  },
  {
    version: "0.55.19",
    date: "2026-12-06",
    dev: [
      "creature-loot (#205, #145 22단계): 호각고래 — gnarwail.lua SetHornBroken의 두 분기 SetLoot(gnarwail_loot_horn / gnarwail_loot)을 BRANCH_LOOT로 읽음(코드 연결 정규식 + lootdropper 줄 지문 + SGgnarwail 사망 경로 + GNARWAIL.HORN_HEALTH 검사). CreatureLootWhen에 hornbroken, labels.ts 라벨·설명. 전리품 105 → 106종",
    ],
    changes: {
      ko: [
        "생물 도감의 호각고래에 처치 전리품을 추가했어요. 뿔이 부러진 개체는 뿔을 떨어뜨리지 않아요.",
      ],
      en: [
        "Creature guide: added Gnarwail loot, including what it drops once its horn is broken.",
      ],
    },
  },
  {
    version: "0.55.18",
    date: "2026-12-04",
    dev: [
      "creature-loot (#204, #145 21단계): 새끼 비팔로 — babybeefalo.lua growable 단계 함수(SetBaby·SetToddler·SetTeen)의 SetLoot을 GROWTH_LOOT로 읽음(코드 연결 정규식 + lootdropper 줄 지문 + SGBeefalo 사망 경로 + BABYBEEFALO_GROW_TIME 검사). CreatureLootWhen에 stage2·stage3, labels.ts 라벨·설명. DroppedBy rowsLabel은 상태가 바뀌는 자리마다 ' / '. 전리품 104 → 105종",
    ],
    changes: {
      ko: [
        "생물 도감의 새끼 비팔로에 성장 단계별 처치 전리품을 추가했어요.",
      ],
      en: [
        "Creature guide: added Baby Beefalo loot for each growth stage.",
      ],
    },
  },
  {
    version: "0.55.17",
    date: "2026-12-03",
    dev: [
      "data-sync (#201): DST buildid 26797476 → 27075228. skins.ts에 _advent 스킨 28종 + public/images/skins 아이콘 28개, game-version.ts 갱신. 다른 생성 파일은 변화 없음",
    ],
    changes: {
      ko: [
        "게임 12월 2일 패치를 반영해 겨울 축제 스킨 28종을 추가했어요.",
      ],
      en: [
        "Synced with the December 2 game patch: 28 new Winter's Feast skins added.",
      ],
    },
  },
  {
    version: "0.55.16",
    date: "2026-12-02",
    dev: [
      "feature (#200, #145 20단계): 샐러도롱뇽(fruitdragon) 처치 전리품 — extract-creature-loot.py에 STATE_TABLE(상태에 따라 공유 표를 다른 공유 표로 갈아 끼우는 경로: fruitdragon.lua MakeRipe/MakeUnripe의 SetChanceLootTable, 인자 목록 + 코드 연결 정규식). 평소 표는 TABLE_ALIASES(fruit_dragon)",
      "CreatureLootWhen에 ripe 추가, labels.ts creatureLootWhen·creatureLootWhenNote에 ripe. creature-loot.ts 103 → 104종",
    ],
    changes: {
      ko: [
        "생물 페이지에 샐러도롱뇽의 처치 전리품(평소 풀고기, 영글었을 때 용과)을 추가했어요.",
      ],
      en: [
        "The Saladmander's creature page now shows its kill loot (Leafy Meat normally, Dragon Fruit when ripe).",
      ],
    },
  },
  {
    version: "0.55.15",
    date: "2026-12-02",
    dev: [
      "feature (#199, #145 19단계): 새 5종(crow·robin·robin_winter·canary·puffin) 처치 전리품 — extract-creature-loot.py에 BIRD_LOOT(birds.lua makebird의 AddRandomLoot 코드 모양 정규식 + makebird 호출 정규식 + lootdropper 줄 지문 + SGbird 사망 경로 검사). 깃털·고깃조각 중 1개, 카나리아만 깃털 가중치 0.1",
      "이벤트 전용 quagmire_pigeon은 싣지 않음. creature-loot.ts 98 → 103종",
    ],
    changes: {
      ko: [
        "생물 페이지에 까마귀·홍관조·눈새·카나리아·바다오리의 처치 전리품(깃털 또는 고깃조각 확률)을 추가했어요.",
      ],
      en: [
        "Creature pages now show kill loot for the Crow, Redbird, Snowbird, Canary and Puffin (feather or Morsel chances).",
      ],
    },
  },
  {
    version: "0.55.14",
    date: "2026-12-02",
    dev: [
      "bugfix (#198): 자동 광고 앵커를 화면 하단에만 — layout.tsx adBootstrapScript가 넣는 로더 <script>에 data-overlays=\"bottom\" 속성 추가. 콘솔 설정은 하단만인데 프로덕션 정적 페이지에서 앵커가 상단에 떴다(헤드리스 12/12회, 모바일 348~424px = 뷰포트의 40~50%, 데스크톱 1005×275)",
      "수동 자리(AdSlot 3곳)·로더 실행 시점(#194)·preload는 그대로. beta는 자동 광고가 꺼진 테스트 모드라 효과는 프로덕션에서만 측정",
    ],
    changes: {
      ko: [
        "화면 위쪽을 크게 가리던 자동 광고가 화면 아래쪽에만 뜨도록 설정을 바꿨어요.",
      ],
      en: [
        "Changed the ad setup so the automatic banner that covered the top of the screen only appears at the bottom.",
      ],
    },
  },
  {
    version: "0.55.13",
    date: "2026-12-01",
    dev: [
      "feature (#197, #145 18단계): 토끼인간(bunnyman)·토끼(rabbit) 처치 전리품 — extract-creature-loot.py에 SETUP_FN_LOOT(SetLootSetupFn(LootSetupFunction)이 죽는 순간 처치자의 정신력으로 전리품을 정하는 경로: 갈래 구조 정규식 + 코드 연결 정규식 + 두 파일 lootdropper 줄 지문 + tuning BEARDLING_SANITY·DAPPER_BEARDLING_SANITY 검사) 추가. 전리품 96 → 98종",
      "CreatureLootWhen에 insane 추가, 상태 줄에도 pick(뽑기)을 실을 수 있게 출력 형식 확장. labels.ts creatureLootWhen·creatureLootWhenNote에 insane",
      "강제 악몽 상태(forcenightmare 타이머)·할로윈 전용 뱀파이어 토끼(MakeVampireBunny)는 싣지 않음",
    ],
    changes: {
      ko: [
        "생물 도감의 토끼인간·토끼 페이지에 처치 전리품과 확률을 추가했어요. 처치한 플레이어의 정신력이 낮을 때 바뀌는 전리품(수염·괴물고기·악몽 연료)도 따로 표시돼요.",
      ],
      en: [
        "The Bunnyman and Rabbit pages in the creature catalog now list their drops with chances, including the different loot you get when the killer is at low sanity (Beard Hair, Monster Meat, Nightmare Fuel).",
      ],
    },
  },
  {
    version: "0.55.12",
    date: "2026-12-01",
    dev: [
      "feature (#196, #145 17단계): 바르그(warg) 처치 전리품 — extract-creature-loot.py에 NAME_VAR_TABLE(생성 함수가 SetChanceLootTable(name)처럼 표 이름을 변수로 넘기는 경우, 코드 연결 정규식 검사) 추가, warg.lua lootdropper 줄을 FN_LOOT_FINGERPRINT로 고정. 전리품 95 → 96종",
      "이벤트 전용 점토 바르그·진저브레드 바르그는 싣지 않음",
    ],
    changes: {
      ko: [
        "생물 도감의 바르그 페이지에 처치 전리품(괴물고기·사냥개 이빨)과 확률을 추가했어요.",
      ],
      en: [
        "The Varg page in the creature catalog now lists its drops (Monster Meat, Hound's Tooth) with chances.",
      ],
    },
  },
  {
    version: "0.55.11",
    date: "2026-12-01",
    dev: [
      "bugfix (#194): AdSense 로더(adsbygoogle.js)를 hydration 뒤에 실행 — layout.tsx adBootstrapScript가 window.__dstLoadAds만 세우고, 새 AdScriptGate(components/ads)가 hydration 뒤 requestIdleCallback에서 호출. 신호가 없으면 load 5초 뒤 자동 실행. preload는 유지",
      "원인: 자동 광고(Ad intents 칩·본문 링크)가 hydration 전에 서버 HTML 본문을 고쳐 React #418(text)로 트리를 버리고 클라이언트 렌더로 복구 — 프로덕션 모바일 헤드리스 4/21 → 수정본 0/28(자리 채움 28/28)",
      "docs/ui.md AdSlot 절에 로더 실행 시점 규칙 추가",
    ],
    changes: {
      ko: [
        "일부 페이지를 열 때 가끔 화면을 한 번 더 그리느라 버벅이던 문제를 고쳤어요.",
      ],
      en: [
        "Fixed an occasional hitch where some pages were drawn twice while loading.",
      ],
    },
  },
  {
    version: "0.55.10",
    date: "2026-11-30",
    dev: [
      "bugfix (#193): hermitshop_* 19종이 station none(손 제작)으로 실려 있던 것을 새 CraftingStation 값 hermitcrabshop으로. stationImages(hermitcrab_npc.png)·i18n(station_hermitcrabshop)·ko.ts stations 추가",
      "src/data/trade-stations.ts 신설 — 거래 NPC(떠돌이 상인·게팍한 은둔자)별 이름·제목·HowTo 단계·메타 설명 문구와 가용 조건 함수. ItemPageContent가 station 직접 비교 대신 tradeStationOf()를 쓴다. 떠돌이 상인 문구는 그대로",
      "hermit-trades.ts hermitTradeAvailability: 해금 조건(친구 레벨 / 집 수리 3단계+겨울 축제)과 한 번에 받는 개수를 한 문장으로. seo-text generateItemSeoText(Ko)에 은둔자 거래 분기",
      "scripts/add-img-lazy.mjs EAGER_KEEP의 ItemPageContent 줄번호 갱신(249→266, #192 때 어긋나 있었음)",
    ],
    changes: {
      ko: [
        "게팍한 은둔자에게 빈 병을 주고 받는 19가지(깃털 찌·루어·낚시 도구함·물고기 밥 등)가 '손으로 제작'이라고 잘못 나오던 것을 '게팍한 은둔자 거래'로 바로잡았어요 — 값과 거래가 열리는 친구 레벨도 함께 나와요",
      ],
      en: [
        "The nineteen things the Crabby Hermit trades for Empty Bottles (quill floats, lures, the Tackle Box, Fish Food and more) were wrongly shown as hand-crafted — they are now labelled as trades, with the price and the friendship level that unlocks each one",
      ],
    },
  },
  {
    version: "0.55.9",
    date: "2026-11-30",
    dev: [
      "bugfix (#192): wanderingtradershop_* 10종이 station none(손 제작)으로 실려 있던 것을 새 CraftingStation 값 wanderingtradershop으로. stationImages·i18n(station_wanderingtradershop)·ko.ts stations 추가",
      "seo-text generateItemSeoText(Ko)에 거래 분기 — 제작 문구 대신 떠돌이 상인 거래 문구·FAQ. ItemPageContent의 제목·h1·HowTo JSON-LD·메타 설명·'얻는 곳' 라벨도 거래 기준(labels.ts howToGet·whereToGet)",
      "src/data/wandering-trader.ts: 품목별 재고 묶음(prefabs/wanderingtrader.lua WARES·RerollWares, tuning WANDERINGTRADER_SHOP_*)을 손으로 옮긴 표 + 한 문장 설명",
      "catalog-slug sameNameCrafted: 스크랩북 이름이 없는 재료는 materials.ts 영문 이름으로 연결 — pigskin·meat·smallmeat·moonbutterfly·desiccant·icestaff2 6종이 같은 이름의 제작 페이지에 이어져 DroppedBy·사용처·재료 타일 링크가 붙음. 주소 변화 없음",
    ],
    changes: {
      ko: [
        "떠돌이 상인에게 사는 10가지(돼지 가죽·톱니바퀴·부싯돌·보석 등)가 '손으로 제작'이라고 잘못 나오던 것을 '떠돌이 상인 거래'로 바로잡았어요 — 값과 재고가 들어오는 조건도 함께 나와요",
        "돼지 가죽·고기·작은 고기 페이지에 떨어뜨리는 생물과 쓰이는 곳이 붙었어요",
      ],
      en: [
        "The ten things sold by the Wandering Trader (Pig Skin, Gears, Flint, gems and more) were wrongly shown as hand-crafted — they are now labelled as trades, with the price and when each one is in stock",
        "Pig Skin, Meat and Morsel pages now list the creatures that drop them and where they are used",
      ],
    },
  },
  {
    version: "0.55.8",
    date: "2026-11-30",
    dev: [
      "feature (#191, #145 16단계): extract-creature-loot.py에 FN_LOOT — 상태 전환 함수(pigman.lua SetNormalPig·SetGuardPig·SetWerePig)·변종별 master 함수(merm.lua common_master·guard_master + shadow/lunar master)의 lootdropper 호출을 lootdropper.lua 순서대로 적용. 파일의 lootdropper 줄 전체를 sha1 지문(FN_LOOT_FINGERPRINT)으로 고정, prefab↔함수 연결은 정규식 검사 — 달라지면 exit 1",
      "CreatureLootWhen 타입에 werepig 추가(pigman·pigguard의 늑대돼지 상태 줄), labels.ts creatureLootWhen·creatureLootWhenNote에 werepig. 할로윈 전용(MakeFrankenPig·MakeMummyMerm) 경로는 싣지 않음",
      "creature-loot.ts 재생성: 생물 87 → 95종. 주소 변화 없음",
    ],
    changes: {
      ko: [
        "돼지인간·돼지 근위병·어인·어인 근위병과 그림자·변이된 어인 상세 페이지에 처치 전리품이 생겼어요 — 돼지는 늑대돼지로 변했을 때의 전리품도 따로 나와요",
      ],
      en: [
        "Pig Man, Guard Pig, Merm, Loyal Merm Guard and the Shadow / Mutated Merm pages now list their kill drops — pigs also show what they drop as Werepigs",
      ],
    },
  },
  {
    version: "0.55.7",
    date: "2026-11-29",
    dev: [
      "feature (#190, #145 15단계): extract-creature-loot.py TABLE_ALIASES에 little_walrus(walrus_wee_loot)·deer_red/deer_blue(deer)·powder_monkey(powdermonkey)·prime_mate(primemate) — 공유 표 이름이 생물 id와 달라 빠져 있던 것. 별칭이 실리지 않으면 exit 1",
      "DEATH_EXTRA: lootdropper 표 밖 사망 드롭(SGdeer deathtimeline의 보석, powdermonkey/primemate death 이벤트의 cursed_monkey_token)을 코드 정규식 검사 후 확률 1로 덧붙임",
      "creature-loot.ts 재생성: 생물 82 → 87종. 주소 변화 없음",
    ],
    changes: {
      ko: [
        "맥터스크 아들·눈없슴 (붉은/푸른 보석)·폭탄 원숭이·영장 항해사 상세 페이지에 처치 전리품이 생겼어요",
      ],
      en: [
        "Wee MacTusk, gem No-Eyed Deer, Powder Monkey and Prime Mate pages now list their kill drops",
      ],
    },
  },
  {
    version: "0.55.6",
    date: "2026-11-29",
    dev: [
      "feature (#189, #145 14단계): extract-creature-loot.py에 INLINE_SETLOOT — lootdropper는 공용 함수(commonfn/create_common)에 있고 SetLoot({...}) 리터럴·AddChanceLoot가 생성 함수 쪽에 있는 파일. frog.lua(frog·lunarfrog), smallbird.lua(smallbird·teenbird). 경로 지문·호출 관계가 달라지면 exit 1, TUNING.X 확률은 tuning.lua에서",
      "creature-loot.ts 재생성: 생물 78 → 82종. 주소 변화 없음",
    ],
    changes: {
      ko: [
        "개구리·빛눈개구리·땅딸보새·중다리새 상세 페이지에 처치 전리품이 생겼어요",
      ],
      en: [
        "Frog, Bright-Eyed Frog, Smallbird and Smallish Tallbird pages now list their kill drops",
      ],
    },
  },
  {
    version: "0.55.5",
    date: "2026-11-29",
    dev: [
      "feature (#188, #145 13단계): extract-creature-loot.py VERIFIED에 shadowthrall_mouth — SetLoot(nil)·SetLootSetupFn(nil)은 OnShroudenSummon(보스가 소환한 개체) 안, SetLootSetupFn(lootsetfn)은 YOTS 이벤트 중에만",
      "creature-loot.ts 재생성: 생물 77 → 78종. 주소 변화 없음",
    ],
    changes: {
      ko: [
        "먹빛 그림자 (초조) 상세 페이지에 처치 전리품이 생겼어요 — 어둠의 넝마, 순수한 공포, 악몽 연료",
      ],
      en: [
        "The Ink Blight (Jitters) page now lists its kill drops — Dark Tatters, Pure Horror and Nightmare Fuel",
      ],
    },
  },
  {
    version: "0.55.4",
    date: "2026-11-28",
    dev: [
      "feature (#187, #145 12단계): extract-creature-loot.py에 STATE_LOOT — 상태에 따라 전리품이 통째로 바뀌는 생물. monkey.lua는 평소 SetLoot(LOOT), 악몽 상태에서 SetLoot(nil)+공유 표 'monkey'. 경로 지문(SetLoot·SetChanceLootTable 호출 목록, SetNightmareMonkeyLoot 모양)이 달라지면 exit 1. 전리품 76 → 77종",
      "CreatureLootRow에 when?: 'nightmare' — 상세(LootCard note)·허브 칩·DroppedBy 확률 줄에 상태 라벨(creatureLootWhen), 상세에 설명 한 줄(creatureLootWhenNote). 강제 악몽 상태의 악몽 연료 1개는 조건을 부를 인게임 이름이 없어 싣지 않음",
    ],
    changes: {
      ko: [
        "동굴 원숭이 상세 페이지에 처치 전리품이 생겼어요 — 평소(고깃조각·바나나)와 유적의 악몽 주기로 악몽 상태가 됐을 때(수염, 악몽 연료 50% 추가)를 나눠서 보여 줘요",
      ],
      en: [
        "Splumonkey pages now list kill drops — both the normal ones (Morsel, Banana) and the nightmare-state ones during the Ruins' nightmare cycle (adds Beard Hair and a 50% Nightmare Fuel)",
      ],
    },
  },
  {
    version: "0.55.3",
    date: "2026-11-28",
    dev: [
      "feature (#186, #145 11단계): extract-creature-loot.py VERIFIED에 knight·knight_nightmare·worm — 섞여 있던 전리품 경로가 이벤트 전용임을 확인(knight.lua YOTH_master_postinit은 knight_yoth 전용, worm.lua lootsetfn은 YOTS 이벤트 중에만)",
      "creature-loot.ts 재생성: 생물 73 → 76종, 아이템 77 → 78개(발광 베리). 주소 변화 없음",
    ],
    changes: {
      ko: [
        "시계태엽 나이트·망가진 나이트·동굴지렁이 페이지에 처치 전리품이 나와요 — 톱니바퀴, 툴레사이트 파편, 발광 베리 등",
      ],
      en: [
        "Clockwork Knight, Damaged Knight and Depths Worm pages now list their loot — Gears, Thulecite Fragments, Glow Berry and more",
      ],
    },
  },
  {
    version: "0.55.2",
    date: "2026-11-28",
    dev: [
      "feature (#182, #145 10단계): DroppedBy.tsx — 보스 전리품의 소제목(label) 줄을 빼지 않고 (보스, 소제목)별 카드로 묶는다(bossRowGroups). 카드에 소제목을 note로 표기",
      "bosses.ts 공포의 쌍둥이 소제목에 labelEn(Retinazor·Spazmatism, ko.po msgid) — 영문 보스 페이지·보스 탭에 한글이 나오던 것 수정",
      "CatalogItemPageContent 메타 설명의 생물 이름 중복 제거. 새 데이터·주소 변화 없음",
    ],
    changes: {
      ko: [
        "아이템 페이지의 '떨어뜨리는 생물'에 공포의 쌍둥이(레티나이저·스파즈마티즘)와 장수돌가재의 초석이 나와요 — 노란 보석·초록 보석·톱니바퀴 등",
      ],
      en: [
        "Item pages' \"Dropped by\" now lists the Twins of Terror (Retinazor and Spazmatism) and the Rock Master's nitre — Yellow Gem, Green Gem, Gears and more",
        "The Twins of Terror boss page now shows the twins' names in English",
      ],
    },
  },
  {
    version: "0.55.1",
    date: "2026-11-27",
    dev: [
      "feature (#181, #145 9단계): extract-creature-loot.py에 CTOR_SETLOOT — 생성 함수마다 다른 local 표를 SetLoot 하는 생물(koalefant_summer·koalefant_winter)을 파일·생성 함수·표·전리품 경로 지문으로 싣는다(지문이 달라지면 exit 1). SetLootSetupFn은 불탈 때만 코를 바꾸는 것을 확인",
      "creature-loot.ts 71종 → 73종(기존 71종 변화 없음), 주소 변화 없음",
    ],
    changes: {
      ko: [
        "코알라판트(여름·겨울) 페이지와 생물 도감에 처치 전리품이 나와요 — 고기 8개와 계절별 코알라판트 코",
      ],
      en: [
        "Koalefant pages (summer and winter) and the creature index now show their loot — 8 Meat plus the seasonal Koalefant Trunk",
      ],
    },
  },
  {
    version: "0.55.0",
    date: "2026-11-27",
    dev: [
      "feature (#180, #145 8단계): creature-slug.ts에 CREATURE_VARIANTS — 영문 이름(슬러그)이 겹쳐 빠지던 생물 8종에 구분 슬러그·라벨(koalefant-summer/-winter, ink-blight-jitters/rasp/shriek/rictus, bernie/bernie-big). 상세 154 → 162개, 기존 주소 변화 없음",
      "creatureDisplayNames(변종 라벨이 붙은 표시 이름)를 상세·허브 카드·DroppedBy·catalog-search.json에 적용, creatureVariantNote로 라벨 출처 한 줄. 먹빛 그림자 라벨은 STRINGS.NAMES.SHADOWTHRALL_*_ALLEGIANCE(ko.po), 코알라판트는 prefab id 기준 구분용 표기",
    ],
    changes: {
      ko: [
        "코알라판트(여름·겨울), 먹빛 그림자 4종, 버니에도 생물 상세 페이지가 생겼어요 — 이름이 같아 구분이 안 되던 변종을 '먹빛 그림자 (초조)'처럼 나눠서 보여 줘요",
      ],
      en: [
        "Koalefant (summer and winter), the four Ink Blights and Bernie now have their own creature pages — look-alike variants are told apart, e.g. “Ink Blight (Jitters)”",
      ],
    },
  },
  {
    version: "0.54.2",
    date: "2026-11-27",
    dev: [
      "feature (#179, #145 7단계): CreaturesCatalogContent 카드에 전리품 칩 줄 — lootRows를 CreaturePageContent에서 옮겨 허브·상세 공용으로, RelatedChip에 detail(확률·개수) prop, 무작위 뽑기 줄은 creatureLootPick/creatureLootPickNote 재사용",
      "새 데이터 없음(creature-loot.ts 71종 그대로), 주소 변화 없음. add-img-lazy.mjs EAGER_KEEP의 CreaturePageContent 히어로 줄번호 갱신",
    ],
    changes: {
      ko: [
        "생물 도감 목록에서 바로 처치 전리품을 볼 수 있어요 — 전리품 정보가 있는 생물 71종의 카드에 아이템과 확률이 나와요",
      ],
      en: [
        "The Creature Catalog now shows drops right on the list — cards for the 71 creatures with loot data list each item and its chance",
      ],
    },
  },
  {
    version: "0.54.1",
    date: "2026-11-26",
    dev: [
      "feature (#178, #145 6단계): extract-creature-loot.py — VERIFIED에 shadowthrall_hands·horns·wings(SetLoot(nil)은 OnShroudenSummon 안), MIXED_RANDOM 신설(molebat: 공유 표 + AddRandomLoot/numrandomloot — 경로가 바뀌면 exit 1), AddRandomLoot 파싱을 parse_random으로 공통화, pick을 행 단위로",
      "creature-loot.ts 67종 → 71종 (기존 67종 변화 없음), 아이템 이름 2개 추가(batnose·voidcloth)",
    ],
    changes: {
      ko: [
        "벌거숭이두더박쥐 페이지에 처치 전리품이 생겼어요 — 구아노 15%에 더해 괴물고기와 벌거숭이 콧구멍 중 하나가 나와요",
        "어둠의 넝마·순수한 공포 같은 아이템 페이지의 '떨어뜨리는 생물'에 먹빛 그림자 3종이 추가됐어요",
      ],
      en: [
        "The Naked Mole Bat page now lists its drops — Guano at 15%, plus one of Monster Meat or Naked Nostrils",
        "The three Ink Blights now appear under “Dropped by” on item pages such as Dark Tatters and Pure Horror",
      ],
    },
  },
  {
    version: "0.54.0",
    date: "2026-11-26",
    dev: [
      "feature (#177, #145 5단계): src/components/seo/DroppedBy.tsx — dropSourcesOf(id | id[])가 creature-loot.ts(생물 67종)와 bosses.ts 전리품을 아이템 기준으로 뒤집고 DroppedBySection이 LootCard로 그린다. 보스 전리품의 설계도·pool·label 줄은 제외. 무작위 뽑기(pick=1)는 표시 확률 그대로",
      "CatalogItemPageContent·ItemPageContent(materialIdsOf로 같은 이름 재료 포함)·IngredientPageContent에 구역 추가, 도감 아이템 메타 설명에 떨어뜨리는 생물 이름",
      "scripts/add-img-lazy.mjs EAGER_KEEP 줄번호 갱신(6곳 — main에서 이미 어긋나 있던 것 포함)",
    ],
    changes: {
      ko: [
        "아이템 페이지에 '떨어뜨리는 생물'이 생겼어요 — 거미줄·사냥개 이빨·고기 같은 아이템을 어떤 생물·보스가 몇 % 확률로 떨어뜨리는지 한눈에 보고, 눌러서 그 생물 페이지로 갈 수 있어요",
      ],
      en: [
        "Item pages now have a “Dropped by” section — see which creatures and bosses drop items like Silk, Hound's Tooth or Meat, with the chance for each, and tap through to the creature's page",
      ],
    },
  },
  {
    version: "0.53.1",
    date: "2026-11-26",
    dev: [
      "feature (#176, #145 4단계): extract-creature-loot.py가 공유 표 밖 생물도 추출 — 생성 함수 정의(Prefab(id, fn))가 있는 파일 하나, lootdropper 1개, 그 lootdropper가 생성 함수 또는 생성 함수가 직접 부르는 함수 안일 때만. (a) AddRandomLoot + numrandomloot만 → pick 행(chance=가중치/합) (b) SetLoot 리터럴(또는 한 번만 쓰이는 local 표)만 → 확률 1. 47종 → 67종(거미 8종·벌 2종·나비·자작나무 드레이크·빛게·키다리새·두더지·식인꽃·생강빵 돼지·머맨 왕·달 기생 식물·그림자 거머리). 기존 47종 데이터 변화 없음",
      "CreaturePageContent: pick 행은 확률 옆에 '이 중 N개', 안내 문구에 뽑기 설명(labels creatureLootPick/creatureLootPickNote)",
    ],
    changes: {
      ko: [
        "생물 전리품이 67종으로 늘었어요 — 거미 8종·벌·나비·키다리새·두더지 등. 거미처럼 여러 전리품 중 하나만 떨어지는 생물은 '이 중 1개'와 그 확률로 보여 줘요",
      ],
      en: [
        "Creature drops now cover 67 creatures — all 8 spiders, bees, butterflies, Tallbirds, Moles and more. For creatures that drop just one item from a list (like spiders), it's marked “1 of these” with each item's chance",
      ],
    },
  },
  {
    version: "0.53.0",
    date: "2026-11-25",
    dev: [
      "feature (#175, #145 3단계): scripts/extract-creature-loot.py → src/data/creature-loot.ts — prefabs/*.lua의 SetSharedLootTable 중 생물 id(또는 TABLE_ALIASES)와 같은 이름이고 그 prefab 파일이 SetChanceLootTable로 부르는 표만(47종·아이템 56개). 같은 파일에 다른 전리품 경로(SetLootSetupFn·AddChanceLoot·AddRandomLoot·SetLoot·SetChanceLootTable(nil))가 있으면 제외(코드 확인분은 VERIFIED). 확률 비숫자·이름 없음은 exit 1. sync-game-data.sh에 포함",
      "CreaturePageContent에 전리품 섹션(LootCard + 안내 문구: lootdropper.lua 기준 — 줄마다 따로 굴림, 행운 보정, 불타며 죽으면 익힌 것), 메타 제목 facet·description에 전리품 이름",
      "BossPageContent 전리품·보관함 카드 중복을 src/components/seo/LootCard.tsx로 추출. 확률 표기 chancePercent(소수 한 자리, 예: 12.5%)",
    ],
    changes: {
      ko: [
        "생물 상세 페이지에 '전리품'이 생겼어요 — 비팔로·사냥개·텐타클 등 47종을 처치했을 때 떨어지는 아이템과 확률·개수를 게임 코드 기준으로 보여 줘요",
      ],
      en: [
        "Creature pages now show Drops — for 47 creatures (Beefalo, Hounds, Tentacles and more), see what they drop when killed, with chances and counts from the game code",
      ],
    },
  },
  {
    version: "0.52.7",
    date: "2026-11-25",
    dev: [
      "data-sync (#174): DST buildid 26474873 → 26797476(2026-11-25 패치). sync-game-data.sh 결과 skins.ts — firepit_baker(Homestyle Hearth, 한글모드 미번역 영문 fallback) 추가·아이콘 추출, amulet_purple_shadow 영문명 Lolite → Iolite Amulet. 그 밖의 소스 변경(upgrademodulesdisplay·lunarriftmutationsmanager)은 앱 데이터 영향 없음",
    ],
    changes: {
      ko: [
        "11월 25일 게임 업데이트를 반영했어요 — 스킨 탭에 새 모닥불 스킨 'Homestyle Hearth'가 추가됐어요",
      ],
      en: [
        "Updated for the Nov 25 game patch — the new Homestyle Hearth fire pit skin is now in the Skins tab, and the Iolite Amulet skin name is corrected",
      ],
    },
  },
  {
    version: "0.52.6",
    date: "2026-11-24",
    dev: [
      "fix(cooking) (#173): 음식 유형을 게임 소스대로 — extract-raw-foods.py SPECIAL_FILES 기본값 수정(egg.lua → meat: commonfn에서 FOODTYPE.MEAT, butter/honey → generic: edible.lua 기본값 GENERIC, butter 'dairy' override 제거 — DAIRY는 요리솥 태그지 FOODTYPE이 아님) 후 raw-foods.ts 재생성. recipes.ts bird_egg_cooked generic → meat, seeds_cooked generic → seeds(FoodType에 seeds 추가). 트레이너 PLAYER_EDIBLE에 seeds(FOODGROUP.OMNI). 음식 유형 라벨·아이콘 3벌(CookingApp 2곳·use-cooking-search)을 src/lib/food-type-meta.ts로 공통화하고 generic/seeds/monster 라벨 추가 — 상세 칩에 'egg'·'generic'·'monster'가 영문 그대로 나오던 것 해소. 수치(체력·허기·정신력·유통기한) 128개는 scrapbookdata와 대조해 차이 없음",
    ],
    changes: {
      ko: [
        "요리 탭에서 알·알 부침·버터·꿀·구운 씨앗의 음식 유형을 게임과 같게 바로잡았어요 — 알은 육류, 버터·꿀은 일반, 구운 씨앗은 씨앗류예요. 영어로 나오던 음식 유형 표시(일반·씨앗류·괴물)도 우리말로 보여요",
      ],
      en: [
        "Fixed the food type of Eggs, Cooked Eggs, Butter, Honey and Toasted Seeds in the Cooking tab to match the game — eggs are Meat, butter and honey are Generic, toasted seeds are Seeds. Food type chips that showed raw ids (generic, seeds, monster) now have proper labels",
      ],
    },
  },
  {
    version: "0.52.5",
    date: "2026-11-24",
    dev: [
      "fix(crafting) (#172): items.ts 제작법 919개를 recipes.lua(buildid 26474873)와 일괄 대조해 어긋난 3건 수정 — tillweedsalve 재료 4/4/1 → 1/1/1·station science_2 → science_1(TECH.SCIENCE_ONE), nightlight goldnugget 8 → 4, purpleamulet purplegem 2 → 1",
    ],
    changes: {
      ko: [
        "제작법 재료 수가 게임과 달랐던 3가지를 바로잡았어요 — 뒤엎시라 고약(뒤엎시라·꽃잎·숯 각 1개, 과학 기계), 어둠의 등불(금 4개), 악몽의 부적(보라 보석 1개)",
      ],
      en: [
        "Fixed 3 recipes whose ingredient counts didn't match the game — Tillweed Salve (1 Tillweed, 1 Petals, 1 Charcoal at the Science Machine), Night Light (4 Gold Nuggets), Nightmare Amulet (1 Purple Gem)",
      ],
    },
  },
  {
    version: "0.52.4",
    date: "2026-11-24",
    dev: [
      "fix(cookpot) (#171): cookpot-ingredients.ts 이끼(cutlichen) cookable 제거 — prefabs/cutlichen.lua에 cookable 컴포넌트·cutlichen_cooked prefab 없음(cooking.lua 재료 등록만 있음). missingCookedImages에서 cutlichen_cooked 제거, cookpot-reachable.ts 재생성",
    ],
    changes: {
      ko: ["요리솥 재료에 게임에 없는 '구운 이끼'가 있던 것을 지웠어요. 이끼는 구울 수 없어요"],
      en: ["Removed 'Cooked Lichen' from the Crock Pot ingredients — lichen can't be cooked in the game"],
    },
  },
  {
    version: "0.52.3",
    date: "2026-11-23",
    dev: [
      "fix(crafting) (#170): CraftingStation에 madscience_lab 추가(types·i18n station_·stationItemId·stationImages·ItemPageContent 라벨). halloween_experiment_* 6종 station none → madscience_lab (recipes.lua TECH.MADSCIENCE_ONE)",
      "CraftingItem.sanityCost 필드 추가 — CHARACTER_INGREDIENT.SANITY 10(수목학 실험 20). ItemDetail에 정신력 소모 ItemSlot(ui/sanity.webp), seo-text en/ko HowTo에 정신력 비용 + 실험실은 신비의 밤에만 건설 문구",
    ],
    changes: {
      ko: ["신비의 밤 실험 6종(공포증·핏빛·향정신성·유황·달빛·수목학 실험)이 손 제작으로 잘못 나와 있던 것을 바로잡았어요. 이제 미치광이 과학 실험실에서 만든다는 것과, 만들 때 드는 정신력(10, 수목학 실험은 20)이 함께 보여요"],
      en: ["The six Hallowed Nights experiments were wrongly shown as hand crafts — they now show the Mad Scientist Lab as their station, along with the sanity they cost to brew (10, or 20 for the Arboretum Experiment)"],
    },
  },
  {
    version: "0.52.2",
    date: "2026-11-23",
    dev: [
      "fix(crafting) (#169): CraftingStation에 hallowed_nights 추가(types·i18n·ko.ts stations·stationImages=pumpkin_lantern·ItemPageContent 라벨). recipes.lua TECH.HALLOWED_NIGHTS 4종 — madscience_lab·candybag·pumpkinhat을 station none → hallowed_nights, witchbroom 신규(아이콘은 inventoryimages에서 추출)",
      "pumpkinhat 영문 name/description 오류(Pumpkinhat / Faceless Pumpkin) → strings.lua 값으로. 슬러그 /item/pumpkinhat → /item/faceless-pumpkin (legacy 301 자동)",
      "seo-text·ItemPageContent HowTo — hallowed_nights면 '이벤트 기간에만 손으로 제작' 문구",
    ],
    changes: {
      ko: ["신비의 밤(할로윈) 제작법 4종에 '신비의 밤' 표시를 달았어요. 미치광이 과학 실험실·사탕 주머니·얼굴 없는 호박이 그동안 손 제작으로 잘못 나와 있었는데, 이벤트 기간에만 만들 수 있다는 걸 알 수 있게 됐어요. 빠져 있던 마녀 빗자루도 제작 탭에 추가했어요"],
      en: ["Hallowed Nights recipes are now marked as event-only: Mad Scientist Lab, Candy Bag and Faceless Pumpkin were wrongly shown as regular hand crafts. The missing Witch's Broom is now in the crafting tab too"],
    },
  },
  {
    version: "0.52.1",
    date: "2026-11-23",
    dev: [
      "data-sync (#168): DST buildid 26306684 → 26474873 (2026-11-22 패치, 할로윈 2026). sync-game-data.sh 전체 재실행 — scrapbook-stats·item-names·creature-names 갱신",
      "extract-item-names.py — ko.po에 아직 없는 STRINGS.NAMES는 strings.lua 영문을 en/ko 양쪽에 fallback(경고 출력). 할로윈 장식 7~10이 한글모드 미번역",
      "convert-scrapbook.py — KO_TRANSLATION_FIXES의 연산 회로 +100 오역 보정 제거(한글모드가 고침)",
    ],
    changes: {
      ko: ["게임 데이터를 최신 패치(할로윈 2026)에 맞췄어요. 새 할로윈 장식 4종과 동굴 분기공 바닥이 아이템 도감에 추가됐고, 마녀 빗자루 수치가 새 값으로 바뀌었어요. 한글모드에 아직 번역이 없는 새 이름은 당분간 영문으로 보여요"],
      en: ["Game data updated to the latest patch (Hallowed Nights 2026): four new Halloween decorations and Cave Fumarole Turf in the item catalog, plus updated Witch's Broom stats"],
    },
  },
  {
    version: "0.52.0",
    date: "2026-11-21",
    dev: [
      "cookpot/CookpotApp — 내 조합 (#167): 4칸이 찼을 때 [저장] 토글, 슬롯 아래 SavedComboStrip(불러오기·삭제). 저장소는 useFavorites, 키 combo:<station>:<정렬한 재료 id 4개>, 최대 20개, 없어진 재료 id는 건너뜀",
      "i18n — cookpot_combo_{save,saved,mine,load,remove} ko/en",
    ],
    changes: {
      ko: ["요리솥 탭 시뮬레이터에서 직접 만든 재료 조합을 저장할 수 있어요. 4칸을 채우고 [저장]을 누르면 슬롯 아래 '내 조합'에 모이고, 누르면 바로 다시 불러옵니다 (로그인하면 다른 기기에서도 보여요)"],
      en: ["You can now save your own Crock Pot combos in the simulator. Fill all four slots and tap Save — they appear under \"My combos\" below the slots, and one tap loads them back (synced across devices when signed in)"],
    },
  },
  {
    version: "0.51.0",
    date: "2026-11-20",
    dev: [
      "광고 Ezoic → Google AdSense 단독 전환 (#134) — layout.tsx에서 Ezoic 헤더 스크립트·CMP·sa.min.js 제거, lib/adsense.ts로 adsbygoogle.js 1회 로드",
      "ads/AdSlot — Ezoic placeholder 대신 AdSense ins(자리별 slot id), 자리 컨테이너 속성 data-ad-place, 자리·규격(top·rail-left·rail-right)은 그대로",
      "public/ads.txt — AdSense 게시자 한 줄. nginx common conf의 adstxtmanager 301 제거(실서버 반영)",
      "privacy — 광고 사업자 설명을 Google AdSense로 갱신. 옛 Ezoic 검증 스크립트 제거, scripts/check-adsense-beta.mjs 추가",
    ],
    changes: {
      ko: ["광고 제공 업체를 Google AdSense로 바꿨습니다. 광고 스크립트가 가벼워져 페이지가 더 빨리 뜹니다", "개인정보처리방침의 광고 관련 내용을 갱신했습니다"],
      en: ["Switched the ad provider to Google AdSense — a lighter ad script, so pages load faster", "Updated the advertising section of the Privacy Policy"],
    },
  },
  {
    version: "0.50.0",
    date: "2026-11-20",
    dev: [
      "app/catalog-search.json/route.ts — 도감 아이템(catalog-slug)·생물(creature-slug)·요리솥 재료(ingredient-slug) 상세 페이지 408개의 이름 en/ko·경로·아이콘 색인을 빌드 때 정적 생성 (#165)",
      "hooks/use-catalog-search + lib/catalog-search — 첫 검색 때 색인을 한 번 fetch, 이름 부분 일치(검색어 전부) + 접두 일치 우선, 최대 24개",
      "crafting/CatalogSearchResults — 검색 결과 아래 '도감' 섹션(종류별 ItemSlot 링크, ko는 /ko 접두). 제작 결과 0개 + 도감 결과 있음이면 '없음' 문구 생략. useSearch가 debouncedTags 노출",
    ],
    changes: {
      ko: ["제작 탭에서 검색하면 결과 아래에 제작법이 없는 아이템·생물·요리솥 재료도 함께 나오고, 누르면 그 상세 페이지로 이동합니다"],
      en: ["Searching in the Crafting tab now also lists matching non-craftable items, creatures and Crock Pot ingredients below the results, linking to their detail pages"],
    },
  },
  {
    version: "0.49.1",
    date: "2026-11-19",
    dev: [
      "seo/FoodPageContent — 추천 재료(cardIngredients) 칩을 ingredientHref(id)가 있으면 Link로 (재료 페이지 없는 재료는 div 그대로) (#164)",
    ],
    changes: {
      ko: ["음식 페이지의 추천 재료를 누르면 그 재료의 상세 페이지로 이동합니다"],
      en: ["Recommended ingredients on food pages now link to each ingredient's detail page"],
    },
  },
  {
    version: "0.49.0",
    date: "2026-11-18",
    dev: [
      "src/lib/ingredient-slug.ts — 요리솥 재료 상세 페이지 슬러그. 대상: 태그 값이 있는 재료 · 구운/말린 변형은 원재료 페이지에 합침 · 영문 이름 유일 → 76개. ingredientHref(id) (#163)",
      "seo/IngredientPageContent — /ingredient/<slug>, /ko/ingredient/<slug>. 요리솥 태그 값, 먹었을 때 수치(생·구움·말림, scrapbook-stats), 재료 1개로 도달 가능한 요리(reachableRecipes 표) + 휴대용 요리솥 전용, 제작 사용처, FAQ·BreadcrumbList JSON-LD, canonical·hreflang",
      "seo/CookpotContent 재료 칩이 재료 페이지로 링크, catalog-slug materialHref의 마지막 순위로 ingredientHref 추가(제작·보스 페이지의 음식 재료 타일 44종)",
      "사이트맵 152개 추가, llms.txt 안내, scripts/add-img-lazy.mjs EAGER_KEEP 갱신",
    ],
    changes: {
      ko: [
        "요리솥 재료 76종에 상세 페이지가 생겼습니다 — 요리솥에서 어떤 값으로 계산되는지, 생·구움·말림 상태로 먹었을 때 수치, 그 재료로 만들 수 있는 요리 전체 목록",
        "요리솥 안내 페이지의 재료 목록과 제작법 페이지의 음식 재료(꿀·꽃잎 등)를 누르면 재료 페이지로 이동합니다",
      ],
      en: [
        "76 Crock Pot ingredients now have their own page — what each one counts as in the pot, stats when eaten raw, cooked or dried, and every dish you can cook with it",
        "The ingredient list on the Crock Pot page and food ingredients on recipe pages (Honey, petals and more) link to those pages",
      ],
    },
  },
  {
    version: "0.48.0",
    date: "2026-11-18",
    dev: [
      "src/lib/catalog-slug.ts — 도감 상세 페이지 조건을 '스크랩북 설명 있음'에서 '설명이 있거나 제작 재료로 쓰임'으로 넓힘(136 → 178개, 기존 주소 유지). materialHref(id): 제작 페이지 → 도감 상세 → 같은 이름의 제작 페이지(변환·상점 레시피 29종) 순. materialIdsOf(craftedId): 변환 레시피 페이지의 사용처를 원래 재료 id 기준으로 (#162)",
      "seo/ItemPageContent — 재료 타일이 materialHref로 링크(금덩이·돌·잔가지·거미줄 등). 변환·상점 레시피 페이지의 '사용처'가 원래 재료가 쓰인 제작법 전체로 채워짐. SEO 문장에 넣는 사용처 이름은 8개까지",
      "seo/BossPageContent — 전리품·보관함 타일도 materialHref로 링크(craftableIds 제거)",
      "seo/CatalogItemPageContent — 사용처 12개 제한을 없애고 개수 표시, 소개 문장·메타 설명에 '제작법 N개의 재료' 추가",
      "scripts/add-img-lazy.mjs EAGER_KEEP 줄번호 갱신",
    ],
    changes: {
      ko: [
        "제작법 페이지의 재료와 보스 전리품을 누르면 그 아이템 페이지로 이동합니다 — 금덩이·돌·잔가지 같은 기본 재료도 포함",
        "거미줄·숯·재 등 재료 42종에 '어떤 제작법에 쓰이는지' 전체 목록을 보여 주는 페이지가 생겼습니다",
      ],
      en: [
        "Ingredients on recipe pages and boss drops now link to that item's page — including basics like Gold Nugget, Rocks and Twigs",
        "42 more materials such as Silk, Charcoal and Ashes have their own page listing every recipe that uses them",
      ],
    },
  },
  {
    version: "0.47.0",
    date: "2026-11-17",
    dev: [
      "src/lib/creature-slug.ts — 스크랩북 생물 상세 페이지 슬러그. 대상: type creature · 체력·공격력·설명 중 하나는 있음 · 도감 안 영문 이름 유일 → 154종. creatureHref(id)로 상세 → 생물 도감 앵커 순 링크 (#160)",
      "seo/CreaturePageContent — /creature/<slug>, /ko/creature/<slug>. ItemStatsPanel + 스크랩북 관련 항목 + 같은 분류의 다른 생물. BreadcrumbList JSON-LD, canonical·hreflang, 사이트맵 308개 추가, llms.txt 안내",
      "생물 도감 허브 카드 이름·'상세 보기' 링크, buildRelated의 생물 칩이 상세 페이지로 연결(creaturesPath 인자 제거)",
      "scripts/add-img-lazy.mjs EAGER_KEEP 줄번호 정리(QuestPageContent 어긋남, CatalogItemPageContent·CreaturePageContent 히어로 추가)",
    ],
    changes: {
      ko: ["생물 154종에 상세 페이지가 생겼습니다 — 거미·비팔로 같은 생물의 체력·공격력·정신력 오라와 스크랩북 설명, 관련 항목을 한 화면에서 볼 수 있습니다 (생물 도감에서 이동)"],
      en: ["154 creatures now have their own page — health, damage, sanity aura, Scrapbook notes and related entries for mobs like Spider and Beefalo. Reach them from the Creature Catalog"],
    },
  },
  {
    version: "0.46.0",
    date: "2026-11-17",
    dev: [
      "src/lib/catalog-slug.ts — 제작 탭에 없는 스크랩북 아이템의 상세 페이지 슬러그. 대상: 스크랩북 설명 있음 · 제작 아이템 슬러그(정식·레거시)와 이름이 안 겹침 · 도감 안 이름 유일 → 136개. itemHref(id)로 제작 페이지 → 도감 상세 → 도감 앵커 순 링크 (#159)",
      "seo/CatalogItemPageContent — /item/<slug>, /ko/item/<slug>. ItemStatsPanel + 이 아이템을 재료로 쓰는 제작법 + 스크랩북 관련 항목(buildRelated·RelatedChip을 생물 도감과 공유). BreadcrumbList JSON-LD, canonical·hreflang, 사이트맵 272개 추가. item/[slug]/page.tsx가 resolveCatalogItemSlug로 분기",
      "아이템 도감 허브: 상세 페이지가 생긴 아이템은 인라인 스펙 대신 링크 카드. 생물 도감 관련 항목 칩도 상세 페이지로 연결",
      "seo-text.ts의 조사 헬퍼 pp() export",
    ],
    changes: {
      ko: ["제작할 수 없는 아이템 136개에 상세 페이지가 생겼습니다 — 거미샘·비팔로 뿔·푸른 달수정 같은 아이템의 스크랩북 수치와 설명, 그 아이템을 재료로 쓰는 제작법을 한 화면에서 볼 수 있습니다 (아이템 도감에서 이동)"],
      en: ["136 non-craftable items now have their own page — Scrapbook stats and description plus every crafting recipe that uses the item (e.g. Spider Gland, Beefalo Horn). Reach them from the Item Catalog"],
    },
  },
  {
    version: "0.45.0",
    date: "2026-11-11",
    dev: [
      "scripts/extract-item-names.py 확장 — 스크랩북 type creature 188종의 이름(en/ko)·분류명·관련 항목(deps) 이름·STRINGS.SCRAPBOOK.SANITYDESC 문구와 TUNING.SANITYAURA_MED/HUGE 경계를 src/data/creature-names.ts로 생성. 이름 override 4종은 CREATURE_ALIASES(prefab SetPrefabNameOverride 확인), 누락 시 exit 1 (#149)",
      "/creatures, /ko/creatures 생물 도감(seo/CreaturesCatalogContent) — 분류별 카드, deps를 관련 항목 칩으로(아이템·도감 링크). ItemList JSON-LD, 사이트맵·llms.txt·browse·홈 푸터 링크. CatalogIconBox를 /items와 공유",
      "ItemStatsPanel에 체력·정신력 오라 행 추가 — 오라는 scrapbookscreen.lua의 6단계 분기 그대로 문구로 표시",
    ],
    changes: {
      ko: ["생물 도감 페이지를 열었습니다 — 인게임 스크랩북의 생물 188종을 분류별로 모아 체력·공격력·정신력 오라를 볼 수 있습니다"],
      en: ["New Creature Catalog page — all 188 creatures from the in-game Scrapbook by category, with health, damage and sanity aura"],
    },
  },
  {
    version: "0.44.0",
    date: "2026-11-10",
    dev: [
      "scripts/extract-item-names.py 신규 — ko.po STRINGS.NAMES로 스크랩북 아이템 843개 이름(en/ko)과 STRINGS.SCRAPBOOK.SUBCATS 분류 이름을 src/data/item-names.ts로 생성. 겨울 장식품은 winter_ornaments.lua의 이름 override 추적, 누락 시 exit 1. sync-game-data.sh에 연결 (#148)",
      "/items, /ko/items 아이템 도감(seo/ItemsCatalogContent) — 분류별 묶음, /item 페이지 있는 451개는 링크, 제작 불가 392개는 ItemStatsPanel 인라인. ItemList JSON-LD, 사이트맵·llms.txt·browse·홈 푸터 링크",
    ],
    changes: {
      ko: ["아이템 도감 페이지를 열었습니다 — 인게임 스크랩북의 아이템 843개를 분류별로 모았고, 보석·잡동사니·장식품처럼 제작할 수 없는 아이템도 스펙을 바로 볼 수 있습니다"],
      en: ["New Item Catalog page — all 843 items from the in-game Scrapbook by category, including stats for items you can't craft (gems, trinkets, ornaments and more)"],
    },
  },
  {
    version: "0.43.1",
    date: "2026-11-09",
    dev: [
      "scripts/extract-books.py 신규 — prefabs/books.lua의 read/peruse sanity와 reader 코드 경로를 assert로 고정해 src/data/book-sanity.ts 생성, sync-game-data.sh에 연결 (#143)",
      "ItemStatsPanel에 BookSanityRow 추가 — 위커바텀 read, 맥스웰 read × MAXWELL_READING_SANITY_MULT(2.5), 워트 peruse",
    ],
    changes: {
      ko: ["책 상세 화면에 위커바텀·맥스웰·워트가 읽을 때의 정신력 변화를 표시합니다"],
      en: ["Book details now show the Sanity change when read by Wickerbottom, Maxwell, and Wurt"],
    },
  },
  {
    version: "0.43.0",
    date: "2026-11-08",
    dev: [
      "feat(quests): 게팍한 은둔자 거래 목록 + 집 꾸미기 점수표 (#142, 피드백 `1779535886458-v1mko8` `1779971540965-gv1yyh`)",
      "`src/data/hermit-trades.ts` — 병 교환 19품목(recipes.lua 932-950, 해금 Lv은 hermitcrab.lua `friendlevel_N_reward`의 EnableShop 1/2/3/4 = Lv1/3/6/8 + Lv9·10 LearnItem, 겨울 장식은 집 수리 3단계+겨울 축제), 차 8종(hermitcrabtea_defs.lua TEA_DEFS·BUFF_DEFS, 레벨별 재료 수 recipes.lua 1503-1505, 레벨 기준 hermitcrab_teashop.lua 점수 50/75), 꾸미기 점수(components/pearldecorationscore.lua + tuning HERMITCRAB_DECOR_*), 점수 해금(hermithouse.lua UNLOCKABLE_RECIPES, shellweaver.lua 2단계 40/30, 온천 담그기 30→60초)",
      "`quests/HermitInfo.tsx` — 퀘스트 탭 은둔자 카드 아래 접이식 카드(보기 칩: 병 교환/찻집/집 꾸미기). 표시 컴포넌트 3개는 `/quest/hermit` SEO 페이지(ko/en)에도 섹션으로 삽입, `seo-text.ts` 은둔자 FAQ 2개 추가",
      "문구는 `quests/hermit-text.ts`(게임에 없는 말만), 이름은 ko.po/strings.lua. 영문 품목명은 기억이 아니라 strings.lua 대조로 확정(찌는 'Quill Float', 루어는 'Stupefying'/'Heavy Weighted')",
    ],
    changes: {
      ko: [
        "퀘스트 탭 은둔자 카드 아래에 '은둔자 거래 · 집 꾸미기' 카드가 생겼습니다. 병 교환: 친구 레벨별로 열리는 품목과 빈 병 가격. 찻집: 차 8종의 재료 수(점수별)와 마실 때 효과. 집 꾸미기: 항목별 점수·상한·감점과 점수로 열리는 가로등·찻집·온천·대형 건조대 조건.",
        "은둔자 퀘스트 페이지(/quest/hermit)에도 같은 표가 들어갑니다.",
      ],
      en: [
        "New 'Hermit Trades & Home Decor' card under the Hermit quest in the Quests tab. Bottle Exchange: what unlocks at each friendship level and its Empty Bottle price. Tea Shop: ingredient counts (by decor score) and effects of all 8 teas. Home Decor: per-item points, caps and penalties, plus the score thresholds for the Light Post, Tea Shop, Hot Spring and Large Drying Rack.",
        "The same tables are on the Hermit quest page (/quest/hermit).",
      ],
    },
  },
  {
    version: "0.42.2",
    date: "2026-11-07",
    dev: [
      "fix(cookpot): 요리솥 트레이너 제보 4건 (#141, 피드백 `1793294780693-wxp1kf`)",
      "우유 짜는 모자(`batnosehat`)를 '먹을 수 없음'이 아니라 착용 효과로 채점 — hats.lua `batnose_equip`의 `hungerregenbuff`: 5초마다 `HUNGERREGEN_TICK_VALUE`(3.90625) × 0.5일(240초) = 허기 187.5, dapperness −`DAPPERNESS_TINY` × 240초 ≈ 정신력 −5.3. `recipeStats`가 `WEARABLE_STATS`를 보므로 최적해·월리 기억 배율에도 같이 적용. 위그프리드만 못 쓰는 건 트레이너가 일반 플레이어 기준이라 무시",
      "먹기·굽기 버튼은 평소 아이콘만, 첫 탭에 '먹기?'/'굽기?'로 펼쳐지고 그동안 반대쪽 버튼은 숨김 — 64px 칸에서 두 텍스트 버튼이 겹치던 문제",
      "재료 칸 순서를 라운드 전체 재료로 미리 고정(`formOrder`: 지급 순서, 구운 형태는 날것 바로 오른쪽) — 한 칸을 먹거나 구우면 나머지 칸이 뒤로 밀리던 문제",
      "`cookpot-ingredients.ts` `missingCookedImages`에서 `tomato_cooked` 제거 — `public/images/game-items/tomato_cooked.png`가 이미 있는데 날것 이미지를 쓰고 있었다 (요리솥 시뮬레이터·트레이너 공통)",
      "docs(autopilot): '검토 목록에 넣었어요' 답변의 status를 `hold`가 아니라 `new`로 정정",
    ],
    changes: {
      ko: [
        "요리솥 트레이너: 우유 짜는 모자를 만들면 '먹을 수 없음'이 아니라 쓰고 있는 동안의 효과(허기 +187.5, 정신력 −5.3)로 계산합니다. 최적 플랜에도 반영됩니다.",
        "요리솥 트레이너: 먹기·굽기 버튼이 겹치지 않게 평소엔 아이콘만 보이고, 한 번 누르면 '먹기?'/'굽기?'로 확인합니다.",
        "요리솥 트레이너: 재료 칸의 순서가 라운드 내내 고정됩니다. 먹거나 구워도 나머지 칸이 밀리지 않고, 구운 재료는 날것 바로 오른쪽에 생깁니다.",
        "구운 토마토란에 전용 이미지를 표시합니다 (요리솥 시뮬레이터·트레이너).",
      ],
      en: [
        "Crock Pot Trainer: the Milkmade Hat now counts its worn effect (+187.5 hunger, −5.3 sanity over its lifetime) instead of showing as inedible, and the optimal plan uses it too.",
        "Crock Pot Trainer: the Eat and Roast buttons no longer overlap — they show as icons and expand to \"Eat?\" / \"Roast?\" on the first tap.",
        "Crock Pot Trainer: ingredient slots keep their order for the whole round. Eating or roasting no longer shifts the rest, and roasted items appear right next to the raw ones.",
        "Roasted Toma Root now has its own sprite (Crock Pot simulator and trainer).",
      ],
    },
  },
  {
    version: "0.42.1",
    date: "2026-10-31",
    dev: [
      "fix(i18n): 한글모드 개명 반영 (#139) — 수작업 한글명 38건을 ko.po `STRINGS.NAMES` 기준으로 동기화. `bosses.ts`(nameKo·lootNameKo), `locales/ko.ts`, `cookpot-ingredients.ts`, `game-items-db.ts`(+`docs/item-list.md`), `wx78-circuits.ts`, 스킬 번역 본문의 설명문 언급까지",
      "refactor(dev): 개발용 보스 페이지의 `lootNameKo` 사본 제거 → `lootDisplayName` 공통 사용",
      "`carnival_gametoken_multiple`의 '까악제 토큰 3개'는 단품과 구분용으로 유지. 슬러그는 영문 name 기준이라 변경 없음",
    ],
    changes: {
      ko: [
        "한글모드에서 바뀐 아이템·보스 이름을 반영했습니다. 예: 워.보.트., 위.노.봇, 수.다.쟁.이., 염합기, 빈부스터 회로, 우유빛 흰자위, 말린 고사리잎.",
      ],
      en: [
        "Updated Korean item and boss names to match the latest Korean translation mod.",
      ],
    },
  },
  {
    version: "0.42.0",
    date: "2026-10-31",
    dev: [
      "feat(bosses): **Cursed Confrontation Part 2 보스 7종** (#138). 장막의 여왕(`charlie_boss`)·본영의 흉물(`shrouden`)·사냥개 바틸리스크(`bat_boss`)·장수돌가재(`rocky_boss`)와 먹빛 변형 3종(`bat_boss_shadow`·`rocky_boss_shadow`·`worm_boss_shadow`). 전리품은 각 prefab의 `SetSharedLootTable`/`LOOT` 그대로 — 본영의 흉물은 사망 표 `shrouden` + 웅덩이 상태(`SGshrouden` death)의 `shrouden2`(공포석·어둠의 넝마·도면) 합산",
      "feat(bosses): `BossLoot.labelEn` 추가 — 조건부 전리품 소제목을 보스탭·SEO 보스 페이지 모두 로캘별 렌더. 장수돌가재 산성비 초석 4개(`SetNitre` → `NITRELOOT`)에 사용",
      "feat(data): 조각상 5종(`items.ts`·`locales/ko.ts`·`sketches.ts` 보스 입수처), 아이콘 26개(인벤토리 아틀라스 KTEX 추출), 보스 이미지 7장 + 무손실 WebP thumb",
      "chore(data): 게임 데이터 빌드 26306684(release 760944) 동기화 — scrapbook-stats, skins(+58 아이콘), spawnable-prefabs를 ko.po NAMES로 재생성(+125)",
      "chore: `sync-game-data.sh`에 Pillow preflight(중간 실패로 game-version만 빠지는 상태 방지), 오답노트 2건",
    ],
    changes: {
      ko: [
        "보스탭에 새 보스 7종이 추가됐습니다: 장막의 여왕, 본영의 흉물, 사냥개 바틸리스크, 장수돌가재, 그리고 먹빛 사냥개 바틸리스크·먹빛 장수돌가재·먹빛 거대 동굴지렁이. 전리품은 게임 데이터 기준입니다.",
        "새 보스 조각상 5종을 제작 탭에서 찾을 수 있습니다.",
        "게임 데이터를 최신 업데이트(Cursed Confrontation Part 2) 기준으로 갱신했습니다.",
      ],
      en: [
        "Added 7 new bosses to the Bosses tab: Shrouded Queen, Umbral Abomination, Hound Batilisk, Rock Master, plus Blighted Hound Batilisk, Blighted Rock Master and Blighted Great Depths Worm. Loot is taken from the game data.",
        "The 5 new boss figures are now in the Crafting tab.",
        "Game data updated to the latest update (Cursed Confrontation Part 2).",
      ],
    },
  },
  {
    version: "0.41.0",
    date: "2026-10-29",
    dev: [
      "feat(cookpot): **시뮬레이터 '될 수 있는 요리'** (#137, 피드백 `1793252068746-m08eq5`). 재료를 1~3개만 넣으면 결과 자리에 남은 칸을 어떤 재료로 채워도 최종 결과가 될 수 있는 요리 목록(`CandidatePanel`, `ItemSlot` 그리드, 탭 → 레시피 상세). `cookpot-engine.ts`의 `reachableRecipes`가 남은 칸 조합을 전부 열거해 `topMatches`에 든 레시피만 모은다 — 조건은 맞아도 우선순위에 밀리는 요리는 제외, 곤죽 제외, 정렬은 그 요리로 끝나는 조합 수(일반 요리 먼저)",
      "perf(cookpot): 엔진 bag을 Proxy에서 0으로 깐 평범한 객체로, 레시피는 우선순위 내림차순으로 정렬해 첫 매치 뒤 break. 기존 `simulate`와 4만 조합 대조 일치. 열거는 이름으로 참조되는 재료(`NAME_REFERENCED_IDS`)만 각자 두고 나머지는 태그 조합별 대표 1개 — 전체 재료 열거와 240건 대조 일치. 그래도 재료 1개(빈 칸 3개, C(91,3)≈12만 조합)는 0.3~0.5초라 `scripts/generate-cookpot-reachable.mts`가 미리 계산해 `src/data/cookpot-reachable.ts`(37KB, 요리솥 청크)에 저장. 레시피 순서·재료 id 불일치면 표를 버리고 직접 계산, 개발 모드는 throw + 잔가지 한 건 실계산 대조",
      "chore: `scripts/ts-import-hooks.mjs`(Node 24 type stripping용 `@/` 로더), `useDelayedReady` 훅으로 고스트 클릭 가드 공통화, docs/ui.md·terminology·CLAUDE.md, /task 스킬에 node_modules 심볼릭 링크 함정",
    ],
    changes: {
      ko: [
        "요리솥 시뮬레이터에 재료를 1~3개만 넣어도 '될 수 있는 요리'가 바로 보입니다. 남은 칸을 어떤 재료로 채워도 나올 수 있는 요리만, 흔하게 나오는 순으로 보여주고 탭하면 레시피로 갑니다.",
      ],
      en: [
        "Crock Pot Simulator now shows the possible dishes as soon as you add 1–3 ingredients — only dishes the pot can still become with any remaining ingredients, most common first. Tap one to open its recipe.",
      ],
    },
  },
  {
    version: "0.40.0",
    date: "2026-10-27",
    dev: [
      "feat(cookpot): **요리솥 트레이너 — 모닥불 굽기** (#135, 피드백 `1792800424528-9shbx3`). 재료 칸에 \"굽기\" 버튼(두 번 탭, 되돌릴 수 없음) — `TrainerItem.roasted`(요리솥 재료 `<id>_cooked`)로 형태가 바뀌고, 구운 재료는 따로 먹거나 솥에 넣는다. 월리 모드도 굽기 가능(솥 재료 바꾸기용). 풀에 이미 구워진 재료 7종(가중치 1) 추가",
      "feat(cookpot): **잔가지 무제한** — 풀에서 빼고 남은 재료 맨 앞 `∞` 칸으로. 솥 칸 값 `TWIG_UID`(-1, 중복 가능), 솥에서 빼기는 칸 위치 기준. 액션·플랜에 `ingredients`(실제 넣은 4개) 기록",
      "feat(cookpot): 최적해를 (종류, 형태) 슬롯 1~4개 + 잔가지 솥 후보로 일반화(`buildProblem`) — 같은 종류 조합은 최선의 형태 배정만, 월리는 요리별로 따로 유지. 8개 120라운드(월리 포함) 전수 탐색과 일치. 20개 평균 0.35초·최악 0.9초, 월리 16개 평균 0.17초. 테스트 전용 `_solveBitmaskDp`/`_solveWarlyEnum` 제거",
      "fix(data): **얼음 생식 누락** — `extract-raw-foods.py`가 없는 `ice.lua`를 `exists()`로 건너뛰고 있었다(실제 `inv_rocks_ice.lua`). 없는 특수 파일은 exit 1, `TUNING.X*k`/`X/k` 상수식 해석(수박 구이·얼음). 요리탭 생식 목록에 얼음 추가",
      "feat(data): 구운 재료 36종 수치를 `raw-foods.ts`의 `cookedFoods`로 자동 생성 (veggies.lua 조리 열, mushrooms.lua cooked*, meats.lua·egg.lua의 `cookedX`→`X_cooked` 정규화)",
      "chore: CLAUDE.md 파이프라인 규칙, docs/ui.md 트레이너, 오답노트(추출 스크립트 exists() 누락)",
    ],
    changes: {
      ko: [
        "요리솥 트레이너에서 재료를 모닥불에 구울 수 있습니다. 구운 재료는 그냥 먹거나 요리솥에 넣을 수 있고, 처음부터 구워진 재료가 나오기도 합니다.",
        "요리솥 트레이너의 잔가지가 무제한이 됐습니다. 남은 재료 맨 앞 칸에서 언제든 원하는 만큼 넣을 수 있고, 최적 조합도 굽기와 잔가지를 함께 따져 계산합니다.",
        "얼음을 생으로 먹을 수 있게 고쳤습니다 (요리탭 생식 목록에도 추가).",
      ],
      en: [
        "Crock Pot Trainer: you can now roast ingredients on a fire, then eat them or put them in the pot. Some ingredients also come already cooked.",
        "Crock Pot Trainer: twigs are now unlimited — add them from the first slot anytime. The optimal plan accounts for roasting and twigs too.",
        "Ice is now edible raw (also added to the raw food list in the Cooking tab).",
      ],
    },
  },
  {
    version: "0.39.0",
    date: "2026-10-22",
    dev: [
      "feat(cookpot): **요리솥 트레이너 미니게임** (#128, 피드백 `1791946906467-l2z1ch`). 요리솥 탭 헤더에 \"시뮬레이터 | 트레이너\" 토글(`?tab=cookpot&mode=trainer`). 랜덤 재료(8/12/16) → 제한 시간(무제한/60/120/180초) 안에 요리솥 4칸에 넣어 끓이거나 생으로 먹기 → 최적해 대비 백분율 + 최적 플랜 공개. 채점은 허기만 / 균형(세 스탯 합) / 랜덤 가중치. 월리 모드: 생식 불가(`eater.lua` PrefersToEat), 휴대용 요리솥 레시피 포함, 같은 요리 반복 시 `WARLY_SAME_OLD_MULTIPLIERS` {.9,.8,.65,.5,.3} 배율(foodmemory.lua) + 기억 목록 표시",
      "feat(cookpot): 엔진 `src/lib/cookpot-trainer.ts` — 재료 풀 38종(생식 수치가 `raw-foods.ts`에 있는 것 + 잔가지·얼음), mulberry32 seed(같은 재료로 재도전), 랜덤 결과 레시피는 기대값으로 채점·실제 요리는 무작위 선택, 소 먹이(roughage)·비식품은 0점. 최적해: 일반 모드 비트마스크 DP(16개 28ms), 월리 모드 분할 전수 열거(≤12개, 기억 배율이 요리끼리 독립이 아니라서). n=8 브루트포스 30회 대조 일치",
      "feat(cookpot): 결과 화면 \"결과 공유\" — `?tab=cookpot&mode=trainer&seed=<base36>&n=&t=&s=&w=` 링크 복사(`ShareButton`에 `label` prop 추가). 링크로 들어오면 설정 화면에 \"공유받은 라운드\" 배너 + 설정 잠금, 시작하면 같은 재료. 시작 후 URL에서 seed를 지워 \"새 라운드\"가 같은 재료를 반복하지 않는다. `/cookpot` 랜딩에 트레이너 소개 섹션 + 링크",
      "perf(cookpot): 최적해를 자리 기준 비트마스크 DP(2^N) 대신 **종류별 개수 DP**(상태 Π(개수+1))로 교체 + \"요리 점수 ≤ 그 4개 생식 합\"인 묶음은 지배돼서 제외. 8/12/16 × 60라운드 비트마스크와 전부 일치. 20개 평균 0.24초·최악 0.8초, 24개는 약 3초라 선택지는 8/12/16/**20**, 기본값 **12**(8은 요리 두 번이면 끝나 너무 짧다는 피드백). 상태 40만 초과 세트는 `createRound`가 같은 난수열로 다시 뽑는다. 탐욕 방식은 16개·랜덤 가중치에서 60%가 최적을 놓쳐(최악 25%) 채택 안 함",
      "perf(cookpot): 월리 모드 최적해를 분할 전수 열거(≤12개) 대신 **분기한정 탐색**으로 — 기억 배율을 뺀 종류별 DP 값을 상한으로 쓰고 묶음을 점수순으로 시도. 8/12 × 80라운드 전수 열거와 전부 일치, 16개 평균 47ms·최악 160ms라 월리 상한 12→**16**. 20개는 최악 75초라 제외. (요리 횟수 서명을 메모하는 DFS도 시도했으나 16개에서 10분 넘게 걸려 폐기)",
      "balance(cookpot): 300라운드 최적 플랜 분석에서 허기 채점은 최적 요리의 70%가 미트볼·고기 스튜(요리 15종)였고 균형 채점은 28종 → 기본 채점을 **균형**으로, 풀 가중치 조정(잔가지 7→5·얼음 5→4·괴물고기 7→4, 알·꿀 5→6, 생선·고추·가지·수박·버터 ↑). 조정 후 균형 모드 미트볼 30%→21%, 요리 30종. llms.txt에 트레이너 한 줄",
      "ui(cookpot): 트레이너를 **게임 화면처럼** 재설계 — \"어드민 페이지 같다, 시인성이 나쁘다\"는 피드백. 어두운 조리대 패널 위에 큰 솥과 재료 4칸, 요리하기를 누르면 솥이 0.9초 흔들리고(`trainer-wobble`·거품) 결과 요리가 튀어나오며(`trainer-pop`) 점수가 떠오른다(`trainer-float`). 재료는 인벤토리 슬롯(같은 재료 ×N 스택, 64~72px), HUD는 큰 타이머+진행 바(10초 남으면 빨간 고동)·큰 점수, 결과는 S/A/B/C/D 등급 도장(`trainer-stamp`)과 큰 퍼센트. 색은 사이트 토큰 그대로(`bg-surface`·`bg-foreground` 버튼·`ItemSlot` 배지) — 1차의 검정 패널+호박색은 \"통일감이 없다\"는 피드백으로 되돌림. 키프레임은 globals.css",
      "feat(cookpot): 트레이너는 한 번 열면 숨김 마운트 유지(탭 왕복·레시피 보기 후에도 라운드 보존), 생식은 두 번 탭(오탭 방지, 2초 확인), 설정별 최고 기록 localStorage `dst:cookpot-trainer:best` + 결과 \"신기록!\", 결과 구간 analytics `trainer:pct:<10단위>`",
      "fix(sw): **배포 뒤 첫 접속마다 화면이 한 번 리로드되던 문제**. 새 SW가 activate에서 `SW_UPDATED`를 보내면 layout이 무조건 `location.reload()`했고 `client.navigate()`로 한 번 더 강제했다. navigation은 SW가 안 가로채서 첫 접속 HTML은 이미 새 빌드인데도 리로드된 것. 이제 `scripts/generate-sw.cjs`가 만든 `public/sw.js`의 해시를 layout이 빌드 때 읽어(`src/lib/build-hash.ts`) `window.__dstBuild`로 심고, SW는 `build`를 같이 보내 **다를 때만** 리로드. `client.navigate()` 제거(옛 셸이 사라진 chunk를 부르면 `CHUNK_MISSING` 경로가 리로드시킨다)",
      "chore: 문구 `cookpot/trainer-text.ts`(홈 번들 분리), docs/ui.md 요리솥 탭 구조도, CLAUDE.md Key Paths, 피드백 번역 백필, 오답노트(React Compiler 린트)",
    ],
    changes: {
      ko: [
        "업데이트 직후 처음 접속할 때 화면이 한 번 새로고침되던 현상을 없앴습니다.",
        "요리솥 탭에 트레이너 미니게임을 추가했습니다. 랜덤 재료를 받아 제한 시간 안에 요리하거나 생으로 먹어 점수를 올리고, 끝나면 최적 조합과 비교해 줍니다. 재료 수·시간·채점 방식을 고를 수 있고, 월리 모드(생식 불가, 같은 요리 반복 페널티)도 있습니다. 결과 화면의 공유 링크로 친구에게 같은 재료 세트를 보내 겨룰 수 있고, 설정별 최고 기록도 남습니다.",
      ],
      en: [
        "The page no longer reloads itself on the first visit after an update.",
        "New Crock Pot Trainer minigame in the Crock Pot tab: get random ingredients, cook or eat them raw before time runs out, then see how close you got to the optimal plan. Choose ingredient count, time limit and scoring mode, or try Warly mode (no raw food, repeat-dish penalty). Share a result link to challenge a friend with the same ingredient set, and your best score per setting is kept.",
      ],
    },
  },
  {
    version: "0.38.0",
    date: "2026-10-06",
    dev: [
      "feat(seo): **허브 페이지 내부 링크 보강** (#126). `/farming`(#120)이 사이트맵에만 있고 홈·`/browse`에서 링크되지 않던 것을 `SeoFooterLinks`·`BrowseContent`에 추가. 농사 페이지에서 도구·비료·급수 아이템 21개를 아이템 페이지로 링크(`FARM_FERTILIZERS`/`TEND_TOOLS`/`WATER_SOURCES` + 괭이·쟁기·도감 모자 등, 아이템 페이지가 있는 것만)",
      "feat(seo): **`/skill-trees`, `/ko/skill-trees` 허브 신설** (`seo/SkillTreesListContent`) — 12캐릭터 카드(스킬·분기 수) + ItemList + FAQ, 사이트맵 `staticPaths`, 상세 페이지 \"다른 스킬트리\" → 허브 링크",
      "feat(seo): `seo/list-schema.tsx` 공통화 — `itemListLd`·`faqLd`·`FaqSection`(화면 FAQ와 JSON-LD를 같은 배열로)·`fillTemplate`·`DataSourceNote`. characters·quests·cookpot·browse에 ItemList, `/farming`에 계절별 FAQ(작물·조합 수·예시는 `farmCombos`에서 계산, 문장 틀은 `farming-text.ts`의 `FARM_FAQ`)",
      "feat(geo): `/llms.txt` 빌드 시 생성 (`src/app/llms.txt/route.ts`) + nginx `charset utf-8`. 데이터 출처 문구는 자동 추출(농사)·스크립트 대조(스킬트리) 페이지에만 — 손 데이터 페이지에 붙이면 직접 쓴 설명이 \"게임 원문\"으로 인용된다는 독립 리뷰 지적 반영",
      "chore: `add-img-lazy.mjs` EAGER_KEEP 줄번호 갱신(Cookpot·Farming 히어로), docs/ui.md SEO 허브 체크리스트, 오답노트(허브 내부 링크 누락, 워크트리 node_modules 심볼릭 링크 → Turbopack 거부)",
    ],
    changes: {
      ko: [
        "스킬트리 모아보기 페이지를 새로 만들었습니다. 스킬트리가 있는 캐릭터 12명의 스킬 수와 분기를 한눈에 비교할 수 있습니다.",
        "농사 가이드에 계절별 자주 묻는 질문과 농사 도구·비료 아이템 링크를 더했습니다.",
      ],
      en: [
        "New skill tree overview page: compare skill and branch counts for all 12 characters that have a skill tree.",
        "The farming guide now has a seasonal FAQ and links to farming tools and fertilizers.",
      ],
    },
  },
  {
    version: "0.37.4",
    date: "2026-10-06",
    dev: [
      "feat(seo): **예전 슬러그를 nginx 301로 정식 주소에 합침** (#125). 서치콘솔 \"Google에서 사용자와 다른 표준을 선택함\" 85건이 전부 예전 ID 슬러그(`/item/cookpot` → `/item/crock-pot`)였다 — 정적 페이지 200 + canonical은 구글이 힌트로만 받아 무시. `src/app/nginx-legacy-redirects.conf/route.ts`가 빌드 때 item/food/boss/quest × en/ko `location = … { return 301 https://$host…; }` 표(약 3,300줄)를 만들고, nginx server 블록이 release 경로를 glob include, `deploy-frontend.sh`가 symlink swap 뒤 `nginx -t && nginx -s reload`. 정적 legacy 페이지는 Vercel failover fallback으로 유지",
      "fix(seo): 404 17건 중 예전 주소 정리 — `slug.ts`가 언더스코어 원본 id(`/boss/stalker_atrium`)와 이름 변경 전 슬러그(`RENAMED_BOSS_SLUGS`: crystalline-deerclops·celestial-retinue, `RENAMED_ITEM_SLUGS`: winona-*-item)도 legacy로 받음",
      "fix(nginx): apex `dstcraft.com`을 별도 server 블록으로 분리해 www로 308 — 그동안 www와 같은 블록에서 200 서빙(중복 페이지). 서치콘솔의 apex 307은 Vercel failover 상태의 기본 리디렉션이었고, 이번 조사 중 production이 Vercel에 남아 있던 걸 발견해 failback. 실서버 `listen 127.0.0.1:8080` drift를 레포에 반영",
    ],
    changes: {
      ko: [
        "예전 주소로 들어와도 바로 지금 주소로 이동합니다. 오래된 링크로 보스 페이지에 들어왔을 때 '페이지 없음'이 뜨던 문제도 고쳤습니다.",
      ],
      en: [
        "Old page addresses now take you straight to the current page. Fixed outdated boss links that showed a \"page not found\" error.",
      ],
    },
  },
  {
    version: "0.37.3",
    date: "2026-09-21",
    dev: [
      "refactor(ads): **상세 시트 안 광고 자리(`sheet`, placeholder 103 bottom_of_page) 제거** (#110). Ezoic Ad Placeholder 리포트에서 두 기간 연속 viewability 51%(다른 자리 78~93%)에 수익 비중 4.7%(9/2~9/15) — 사용자가 보러 온 스탯·재료가 광고 위에서 끝나 스크롤할 동기가 없고, 짧은 아이템은 광고가 시트를 늘리는 유일한 원인이었으며, 고정 `SupportPill`이 소재 위로 겹쳤다. `DetailPanel`의 `<AdSlot variant=\"sheet\">`와 `AdSlot`의 `sheet` variant·103 매핑·목업·`SLOT_BOX`, 그리고 시트 전용이던 claim/linger 안정화 타이머(#96 `SETTLE`)를 함께 걷어냈다 — 남은 자리(111·107·108)는 전부 상주라 즉시 등록/해제. 시트를 열고 닫을 때마다 나가던 4자리 재배치(~2초 공백)도 사라진다. `scripts/check-ad-slots.mjs`는 이제 시트 열기·유지·닫기 단계에서 배치 0을 요구한다. 숫자·결정 근거는 `docs/ezoic-decision.md` 2026-09-17 항목. 배포는 원래 측정 동결(9/15~9/22)이 끝나는 9/23 예정이었으나, 9/19까지의 Revenue Daily가 수정 전후로 평평해 9/22 판독이 결론을 바꿀 여지가 없다고 보고 9/21에 동결을 끝내고 배포 (결정 문서 \"수익 추세 판독\" 절).",
    ],
    changes: {
      ko: [
        "아이템 상세 화면 아래에 있던 광고를 없앴습니다. 짧은 아이템도 스크롤 없이 한 화면에 들어오고, 후원 버튼이 광고를 가리는 일도 사라집니다.",
      ],
      en: [
        "Removed the ad at the bottom of the item detail sheet. Short items now fit on one screen without scrolling, and the support button no longer overlaps an ad.",
      ],
    },
  },
  {
    version: "0.37.2",
    date: "2026-09-21",
    dev: [
      "feat(feedback): **ko/en 외 언어 원문 피드백에 로캘별 번역 표시** (#123, 첫 포르투갈어 피드백 `1789865270352-qilbq4`). 번역 칸(`message_translated`/`reply_translated`)이 하나뿐이라 원문이 제3언어면 ko·en 중 한쪽만 번역을 볼 수 있었다. 같은 칸에 `{\"ko\":\"…\",\"en\":\"…\"}` JSON 맵을 허용하고 `FeedbackBoard`의 `translationFor()`가 사용자 로캘 키를 고른다. 일반 문자열 번역은 그대로 — 컬럼 추가·마이그레이션 없음. 로캘 키 없음/값이 문자열 아님 → 원문 fallback(배지 없음), `{`로 시작할 뿐인 깨진 JSON은 일반 문자열 취급.",
      "scripts: `bun-api/scripts/translate-existing-feedback.ts` — `Lang`에 `pt` 추가, 번역 값으로 `string | { ko, en }` 허용(`serialize()`), 포르투갈어 피드백 항목 추가.",
      "verify: beta 헤드리스 실측 — 기존 row 배지/토글 수 prod와 동일(ko 10/10, en 48/48). API 응답에 맵을 주입하면 ko는 한국어만, en은 영어만 표시(각 +2), JSON 원문 노출 없음, 콘솔 에러 없음.",
      "docs: CLAUDE.md Feedback Replies(제3언어 절차 + 배포 순서 주의), `docs/ui.md` FeedbackBoard.",
    ],
    changes: {
      ko: ["한국어·영어가 아닌 언어로 남긴 피드백과 답변도 사용 중인 언어로 번역되어 보입니다 ('원문 보기'로 원문 확인 가능)."],
      en: ["Feedback and replies written in languages other than Korean or English are now shown translated into your language (tap 'View original' to see the source)."],
    },
  },
  {
    version: "0.37.1",
    date: "2026-09-17",
    dev: [
      "fix(raw-foods): `scripts/extract-raw-foods.py`의 `parse_veggies`가 `MakeVegStats\\(([\\s\\S]*?)\\)` 비탐욕 정규식으로 인자를 잡아, pumpkin 행의 `IsSpecialEventActive(SPECIAL_EVENTS.HALLOWED_NIGHTS) and ... or TUNING.PERISH_MED` 안 첫 `)`에서 잘려 행이 조용히 버려지던 문제 (#122). 괄호 짝을 세는 `_balanced_args()`로 교체, 이벤트 조건식은 `_non_event_branch()`가 `or` 쪽(비이벤트 값) 선택.",
      "pipeline: 파싱 못 한 VEGGIES 행은 목록 출력 + exit 1(파일 미기록). `MakeVegStats(` 호출 수와 파싱 행 수 대조. 구 파서 기준 누락은 20행 중 pumpkin 1건뿐.",
      "data: `src/data/raw-foods.ts` 재생성 — pumpkin 1행 추가(37→38), 다른 행 무변화. 이름은 ko.po `STRINGS.NAMES.PUMPKIN`.",
      "docs: `docs/mistakes.md`, CLAUDE.md Raw Foods Pipeline Rules.",
    ],
    changes: {
      ko: ["요리 탭의 '생식 가능' 목록에서 빠져 있던 호박을 추가했습니다 (허기 +37.5, 체력 +3, 유통기한 10일)."],
      en: ["Added the missing Pumpkin to the Cooking tab's raw-edible list (+37.5 hunger, +3 health, spoils in 10 days)."],
    },
  },
  {
    version: "0.37.0",
    date: "2026-09-17",
    dev: [
      "feat(farming): **농사 탭 신설** (#120, 피드백 `1788012304165-qq9emx`). 조사(#117·#118)와 인수인계(#119) 위에 1~3단계 구현.",
      "pipeline: `scripts/extract-farming.py` → `src/data/farming.ts` (작물 14·잡초 4·비료 17·돌보기 도구 8·급수 4·스트레스 등급·식물 도감 라벨·계절 이름). 이름은 전부 ko.po(msgid=영문, msgstr=한글모드). `sync-game-data.sh`에 연결. assert: 양분 잉여 분배 미발동, 양분 인덱스 순서, 스트레스 등급 경계 1·6·11, 작물 14종, 비료 상수 전부 해석 — 패치로 규칙이 바뀌면 빌드가 알려준다.",
      "lib: `src/lib/farming-combos.ts` — 조합을 데이터로 저장하지 않고 `farming.ts`에서 계산(`farmCombos`, `randomSeedChances`). 조사용 프로토타입과 28개 조합(봄 12·여름 4·가을 10·겨울 2)의 포기 수·가족·수요·안전 여부가 전부 일치함을 확인하고 `scripts/farm-combos-prototype.py` 삭제.",
      "ui: `src/components/farming/` — `FarmingApp`(보기 칩 3개: 계절별 조합/작물/참고표), `CropDetail`(인게임 식물 도감 순서), `FarmingGuide`(비료·돌보기 도구·급수·스트레스 7항목·수확물·잡초), `ValueBadge`(게임 수치/계산값 구분). 기존 `TagChip`·`ItemSlot`·`CategoryCard`·`DetailPanel`·`TabScrollArea`만 사용. 상태는 URL(`useFarmingState`: view/season/with/crop) + `useTabSync`(#105). AppShell에 `farming` 탭(10번째, dynamic 청크 + `isTabMounted`). 화면 문구는 홈 번들에 안 실리게 `farming-text.ts`로 분리(#91), `i18n.ts`에는 `tab_farming`만.",
      "seo: `/farming`, `/ko/farming` SSG(`seo/FarmingContent`) — 계절별 조합 표를 빌드 시 계산, sitemap 등록, 히어로 2장은 `add-img-lazy.mjs` EAGER_KEEP.",
      "assets: `wx78_foodbrick(_wet).png`를 게임 인벤토리 아틀라스에서 추출. 양파 작물 이미지는 게임 파일명 `quagmire_onion.png` 사용.",
      "docs: `docs/ui.md` 농사 탭 구조도, 용어집, CLAUDE.md `Farming Pipeline Rules`, `todo.md`, `TODO-farming-tab.md`. 보류: 4단계 밭 배치도(정확히 1타일 거리의 가족 판정은 인게임 확인 필요).",
      "verify: tsc·build 통과. beta 헤드리스 실측 — 탭 진입·계절 전환·시트 열고 뒤로가기로 닫기·탭 이탈 시 닫힘·작물 상세→조합 이동, 영어 로캘, 390px 가로 넘침 0, 깨진 이미지 0.",
    ],
    changes: {
      ko: [
        "농사 탭을 추가했습니다. 계절별로 비료 없이 양분이 유지되는 작물 조합과 타일당 몇 포기씩 심는지 보여 줍니다. 조합은 게임 데이터에서 직접 계산합니다.",
        "작물을 누르면 제철, 양분 소비·배출, 물 소비량, 씨앗·거대 작물, 일반 씨앗에서 나올 확률, 맞는 비료를 볼 수 있습니다.",
        "참고표에서 비료 양분값, 돌보기 도구 범위, 급수량, 스트레스 7항목, 스트레스 합계에 따른 수확물을 확인할 수 있습니다.",
        "일반 씨앗에서 자란 작물은 거대 작물이 될 수 없습니다 — 거대 작물을 노린다면 작물 씨앗으로 심으세요.",
      ],
      en: [
        "New Farming tab: crop combos for every season that keep soil nutrients balanced without fertilizer, with how many of each to plant per tile. Combos are calculated straight from game data.",
        "Tap a crop to see its seasons, nutrient use, water use, seeds and giant crop, its chance from generic Seeds, and which fertilizers match.",
        "The reference view lists fertilizer values, tending tool ranges, watering amounts, the 7 stressors, and what you harvest at each stress total.",
        "Plants grown from generic Seeds can never become giant — use crop-specific seeds if you want giant crops.",
      ],
    },
  },
  {
    version: "0.36.1",
    date: "2026-09-17",
    dev: [
      "fix(skills): **다크모드에서 스킬 아이콘이 안 보이던 문제** (#113, 피드백 `1787854326772-cq0iie`). `public/images/skill-icons/*.png` 332장은 인게임 추출 **검은 선화 + 투명 배경**인데 `SkillNodeCard` 가 아이콘이 있으면 컨테이너 배경을 주지 않아(아이콘 없을 때만 `groupColor` 15%) 다크모드 카드(L≈8) 위에서 선이 묻혔다. 공유 컴포넌트 `src/components/ui/SkillIcon.tsx` 신설 — 다크모드에서만 `dark:bg-zinc-200` 배경판(L≈91), 라이트모드는 투명 그대로. `SkillNodeCard`(next/image → `<img loading=lazy>`, `images.unoptimized` 라 동작 동일)와 `SkillTreePageContent`(SEO)에 적용. 제작탭 \"스킬 필요\" 칩은 노란 배경이라 제외. beta 실측: 아이콘 26개 40×40 유지, 라이트 배경 `rgba(0,0,0,0)`.",
      "docs: `docs/ui.md` 공유 컴포넌트에 SkillIcon + \"스킬 아이콘은 `<img>` 직접 쓰지 말 것\" 규칙.",
    ],
    changes: {
      ko: [
        "다크모드에서 스킬트리 아이콘이 어두운 배경에 묻혀 잘 안 보이던 문제를 고쳤습니다. 다크모드에서는 아이콘 뒤에 밝은 배경판이 깔립니다.",
      ],
      en: [
        "Skill tree icons were hard to see in dark mode because the black line art blended into the dark cards. Icons now sit on a light plate in dark mode.",
      ],
    },
  },
  {
    version: "0.36.0",
    date: "2026-09-17",
    dev: [
      "feat(crafting): **체스기물 조각상 44종 제작법 수정** (#111, 피드백 `1789483590837-grx2ak` \"체스기물 도면 추가해주실수 있을까요?\"). `recipes.lua` 의 `Recipe2(\"chesspiece_*_builder\", {Ingredient(TECH_INGREDIENT.SCULPTING, 2), Ingredient(\"rocks\", 2)}, TECH.LOST)` 를 `station: \"none\"` + 돌 ×2 로만 적어 두어 \"손 제작\" 으로 나갔다. `station: \"potter_wheel\"`, 재료 `sculpting_material ×1`(`constants.lua:2140` `TECH_INGREDIENT.SCULPTING = \"sculpting_material\"` — 돌림판에 올리는 대리석/석재/달 파편 1개) 추가, 카테고리 `structures` → `decorations`(풍요의 뿔·방울 파이프와 통일). 새 재료 `sculpting_material`(\"Sculpting Block\" / 한글모드 \"조각용 돌\")을 `materials.ts` 와 12개 로캘(`scripts/languages/*.po` `STRINGS.NAMES.SCULPTING_MATERIAL`)에 등록. 돌림판 한글명 `station_potter_wheel` \"조각\" → ko.po `SCULPTINGTABLE` \"도예가의 돌림판\".",
      "feat(data): **`src/data/sketches.ts` 신설** — 조각상 ↔ 도면(`chesspiece_*_sketch`) 매핑 + 입수처 `SketchSource`(boss / craft / tumbleweed / statue_marble / statue_maxwell / sculpture / pigking_trinket / vault_guard). 근거: `prefabs/sketch.lua` SKETCHES, 보스 loot 테이블, `tumbleweed.lua` CHESS_LOOT, `statue_marble.lua` SKETCH_UNLOCKS(뮤즈 type 1·2, 폰 type 4), `statuemaxwell.lua`, `sculptures.lua` 신월 부활, `trinkets.lua` TRADEFOR + `pigking.lua`(체스 장신구 → 도면), `vault_pillar_guard.lua` VAULT_LOOT_FINAL. `sketchName()` 은 인게임 `named` 컴포넌트와 같은 `STRINGS.NAMES.SKETCH` = \"{item} 도면\" 규칙, `sculptResultImages()` 는 `chesspieces.lua` MATERIALS 접미사(대리석 없음 / `_stone` / `_moonglass`). 고대의 수호탑은 석재·달유리 아이콘이 없어 대리석만.",
      "feat(ui): `ItemDetail` 조각상 상세 — 블루프린트 칩 대신 **도면 필요** 칩(도면 아이콘), **재료별 결과물** 슬롯 3종, **도면 입수처** 블록(도면 슬롯 + 칩: 보스 → `onBlueprintClick(sketchId)` 로 보스탭 전리품 검색, 제작 도면 → 새 `onItemClick` 으로 그 아이템 상세, 나머지는 `sketchSourceLabel()` 텍스트 칩). `ItemPageContent`(SEO) 에 같은 두 섹션 + 보스/도면 링크. i18n 키 `sketch_required` / `sketch_source` / `sculpt_results`.",
      "fix(bosses): 도면 전리품 이름을 `lootNameKo` 수기 23건(\"…스케치\"/\"…도면\" 혼용, \"수정 외눈사슴\" 등 ko.po 와 불일치) 대신 `sketchName()` 파생으로 일원화, 영어도 `chesspiece klaus sketch` → `Klaus Figure Sketch`. `SKETCHES_WITH_ICONS`(6개) → `SKETCH_ICON_IDS`(21개) 공유. 천상의 귀공자(`alterguardian_phase4_lunarrift.lua` `{\"chesspiece_wagboss_lunar_sketch\", 1.0}`) 전리품 누락 보강. `BossesApp` 전리품 알약: 도면 클릭 → 조각상 상세(`lootCraftingId()` 로 두 렌더 경로 공통화).",
      "docs: `docs/ui.md` 조각상 도면·결과물 파생 패턴, `docs/terminology.md` 도면/도면 입수처/재료별 결과물, `docs/mistakes.md` tech ingredient 누락 재발 기록, `CLAUDE.md` Key Paths.",
    ],
    changes: {
      ko: [
        "체스기물 조각상 44종의 제작법을 바로잡았습니다. 제작대가 도예가의 돌림판으로, 재료에 조각용 돌(대리석·석재·달 파편 중 1개)이 추가됐고, 어떤 돌을 올리느냐에 따라 나오는 조각상 3종을 보여줍니다.",
        "조각상 상세에 필요한 도면과 입수처를 표시합니다. 보스가 떨어뜨리는 도면은 눌러서 보스탭으로, 제작 가능한 도면은 그 도면 상세로 이동합니다. 회전초·대리석 조각상 채굴·맥스웰 석상·돼지왕 장신구 교환·신월 부활·성소 수호탑 경로도 적었습니다.",
        "보스탭 전리품의 조각상 도면 이름을 게임과 같은 \"○○ 조각상 도면\"으로 통일했고, 도면을 누르면 그 조각상으로 이동합니다. 천상의 귀공자 도면이 전리품에 빠져 있던 것도 추가했습니다.",
      ],
      en: [
        "Fixed the recipes of all 44 chess-piece figures: they are now crafted at the Potter's Wheel, need a Sculpting Block (Marble, Cut Stone or Moon Shard), and the detail shows the three figures you get depending on the block.",
        "Figure details now show the required sketch and where to get it. Boss-dropped sketches jump to the Bosses tab, craftable sketches open their own recipe, and Tumbleweed, Marble Sculpture, Maxwell Statue, Pig King trinket trades, new-moon sculptures and the Sanctum guard tower are listed as text.",
        "Boss loot now names figure sketches like the game (\"Klaus Figure Sketch\") and tapping one opens that figure. The Celestial Scion's sketch was missing from its loot and has been added.",
      ],
    },
  },
  {
    version: "0.35.3",
    date: "2026-09-16",
    dev: [
      "fix(feedback): **피드백 보드의 \"원문 보기/번역 보기\" 토글을 번역본을 보여줄 때만 그린다** (#107). `pickDisplay` 가 원문 언어 == 사용자 로캘이어도 번역본만 있으면 `hasAlternate: true` 를 돌려줘, 한국어 사용자가 한국어 피드백에서 토글을 봤고 눌러도 같은 원문이라 아무 변화가 없었다. `hasAlternate` 필드를 없애고 `isTranslated` 로 통일 (메시지·답변 동일). beta 실측: 토글 수 == \"자동 번역\" 배지 수 (ko 10/10, en 42/42; 프로덕션은 ko 52 토글 중 42개가 짝 없음).",
      "chore(feedback): 미번역 한국어 피드백 8건(2026-08-14 ~ 09-15)의 영문 번역을 `bun-api/scripts/translate-existing-feedback.ts` 에 추가하고 맥미니에서 실행 — 공개 API `messageLang: null` 0건. \"도발탄\" 은 ko.po 의 `MEGAFLARE`(Hostile Flare) 한글명.",
    ],
    changes: {
      ko: [
        "피드백 게시판에서 원문을 그대로 보고 있을 때는 \"원문 보기\" 버튼이 뜨지 않습니다. 번역본을 보여줄 때만 나옵니다.",
        "최근 한국어 피드백 8건에 영문 번역을 붙였습니다.",
      ],
      en: [
        "The feedback board no longer shows a \"View original\" button when you are already reading the original. It appears only when a translation is shown.",
        "Added English translations for the 8 most recent Korean feedback entries.",
      ],
    },
  },
  {
    version: "0.35.2",
    date: "2026-09-16",
    dev: [
      "fix(scroll): **간헐적 스크롤 먹통 — 원인 2개 수정** (#105, 피드백 `1788942886048-by7h8z`). ① **루트 높이 소실(#97 회귀, v0.34.6)**: `AppShell` 루트 높이를 `h-dvh` 클래스 → 인라인 `style={{ height: calc(100dvh - var(--ez-anchor-h)) }}` 로 옮긴 뒤, 키보드 대응 `visualViewport` resize 핸들러의 `shell.style.height = \"\"` 리셋이 **높이 선언 자체를 삭제**했다. `fixed` 루트가 콘텐츠 높이(뷰포트 664px에서 1667px)로 늘어나 모든 `flex-1 min-h-0` 컨테이너가 넘치지 않아 전 탭 먹통 — html/body 는 overflow:hidden 이라 문서도 안 움직인다. React 는 바뀌지 않은 style 값을 다시 쓰지 않아 리로드만 복구. 트리거는 키보드 닫기·회전·백그라운드 복귀·창 리사이즈 등 vv resize **한 번**. 높이를 `globals.css` `.app-shell` 클래스로 복원 (`\"\"` 리셋 = 클래스 복귀 계약).",
      "② **DetailPanel 잠금 오타깃 + 탭을 떠나도 안 닫히는 시트**: `document.querySelector(\"[data-scroll-container]\")` 첫 매치는 #91(탭 상시 마운트) 이후 항상 **숨은 제작 탭** 컨테이너. 보스·요리 URL 훅의 popstate 가 \"내 탭 아니면 return\" 이라 퀘스트→보스 상세 닫기(`history.back` → `?tab=quests`)·요리솥→레시피 Back·스킨 카드 Back 때 시트가 숨은 탭에 열린 채 남고, 그 잠금이 제작 컨테이너에 남아 제작 탭만 먹통. 요리는 `selectRecipe(null)` 이 URL 에 `recipe` 없으면 no-op 이라 돌아와도 못 닫았다. → `src/lib/scroll-container.ts` `findScrollContainerFor(ref)`(closest → 조상별 querySelectorAll 보이는 것 우선, `[data-tab-root]` 경계)로 **자기 탭만** 잠금 · `src/hooks/use-tab-sync.ts` `useTabSync` 로 제작·보스·요리 URL 훅이 popstate/`dst-tab-switch`/pageshow(persisted) 때 무조건 `set(readUrlState())` (제작 `readUrlState` 는 `tab` 있으면 초기값 — `?tab=cooking&cat=all` 의 cat 오독도 해소) · 로컬 시트(SkinsApp·Wx78StatusPanel·Wx78CircuitBoard·FeedbackBoard)도 같은 훅으로 닫기 · `selectRecipe(null)` 로컬 클리어 · `SettingsPage` 에 컨테이너 마커 · Crafting/Bosses go-home `scrollTo` 를 자기 ref 로.",
      "방어: `src/hooks/use-scroll-lock-heal.ts` `useScrollLockHeal(activeTab)` — 열린 시트(`data-detail-open=\"true\"`) 없이 남은 인라인 overflow 를 탭 전환·`visibilitychange`·`pageshow` 때 제거(폴링 없음). `useDetailPanel` 이 여는 두 프레임 사이 선택이 풀리면 rAF 취소 — 빈 시트 + 오버레이 영구 고착 방지. `?diag=1` 진단 오버레이에 \"스크롤 진단\" 행(셸 인라인 높이 / 보이는 컨테이너 sh/ch·인라인 overflow / 잠금·열린 시트 수).",
      "fix(ads): GPT Adhesion 앵커(`ins[id^='gpt_unit_'][id*='/Adhesion/']`, `<html>` 직계 자식)가 `--ez-anchor-h` 에 안 잡혀 하단 124px 가림. 후보 셀렉터를 `src/lib/ad-anchor.ts` `ANCHOR_AD_SELECTOR` 로 빼 `EnvDiagOverlay` 와 공유, `MutationObserver` 를 `documentElement` 로.",
      "검증: playwright 헤드리스(iPhone 13 에뮬 + 데스크톱 1280) 시나리오 18개 — vv resize·키보드 열림/닫힘·잠금 대상·퀘스트→보스 Back·요리솥→레시피 Back·스킨 Back·탭 복귀 시 시트 상태·제작 탭 내 열고닫기. 프로덕션(수정 전) 2/18 → 로컬 빌드·beta 18/18. 데스크톱은 창 높이 한 번만 바꿔도 재현(700→650: 루트 1760px, 컨테이너 1641/1641, 휠 0). `docs/ui.md`(useTabSync·useScrollLockHeal·findScrollContainerFor·DetailPanel 잠금 규칙)·`docs/mistakes.md`(style 리셋+인라인 이전 함정, querySelector 첫 매치 재발) 갱신.",
    ],
    changes: {
      ko: [
        "가끔 화면은 멀쩡한데 스크롤이 전혀 안 되던 문제를 고쳤습니다. 검색 키보드를 닫거나 화면을 돌리거나 창 크기를 바꾼 뒤 모든 탭이 멈추던 것과, 퀘스트에서 보스 상세를 보고 닫은 뒤(요리솥→레시피, 스킨 카드도 같음) 제작 탭만 멈추던 것 두 가지였습니다.",
        "다른 탭으로 나갔다 돌아오면 전에 열어둔 상세창이 그대로 남아 있던 문제도 정리했습니다. 이제 탭을 옮기면 상세창이 닫힙니다.",
        "하단 고정 광고가 마지막 줄을 가리던 경우를 줄였습니다.",
      ],
      en: [
        "Fixed the intermittent \"screen looks fine but nothing scrolls\" bug. Two causes: every tab froze after closing the search keyboard, rotating the phone, or resizing the window; and only the Crafting tab froze after viewing a boss from Quests and closing it (same for Cookpot → recipe and skin cards).",
        "Detail sheets left open in another tab no longer linger when you come back. Switching tabs now closes them.",
        "Reduced cases where the bottom anchor ad covered the last row.",
      ],
    },
  },
  {
    version: "0.35.1",
    date: "2026-09-09",
    dev: [
      "fix(ads): **광고 카드를 소재에 핏** (#104). prod 실측에서 728×90 배너에 카드가 163px — 남는 73px 중 48px이 Ezoic 래퍼 몫(`span.ezoic-ad` 상하 margin 15px + 신고 줄 `.reportline` 18px), 19px이 우리 \"AD\" 라벨 줄. 예약 높이 100px은 배너만 계산한 값이라 광고 도착 시마다 **36px씩 밀리고 있었는데** `check-ad-cls.mjs`는 iframe만 꽂아 재서 통과시키고 있었다.",
      "Ezoic margin은 **인라인 `!important`** 라 `globals.css` 규칙이 beta에서 무력(1차 시도 실패). `AdCard` 의 소재 판정 경로(`MutationObserver`, style 변경도 관찰)에서 `stripEzoicSpacing` 이 `setProperty(..., \"important\")` 로 0을 쓰고, 리프레시로 다시 써도 되돌린다. 같은 함수가 레일의 sticky 컨테이너 `min-height: <뷰포트>`(인라인)도 걷어낸다 — 본문이 내부 스크롤이라 페이지가 안 움직이는 우리 구조에선 950px 빈 테두리만 만들고 좌우 레일 세로 위치를 어긋나게 했다.",
      "\"AD\" 라벨은 자기 줄 없이 Ezoic 신고 줄 왼쪽에 절대 배치. 예약 100 → 118(320×100 + 신고 줄 18). 카드 `p-2` 사방 8px 안쪽 여백, 바깥 폭 = placeholder + 16(top 336/744, sheet 336/744/986, rail 352) — 여백 없이 꽉 채우면 `rounded-xl` + `overflow-hidden` 이 소재 귀퉁이(AdChoices 아이콘)를 잘랐고, 바깥 폭을 안 늘리고 여백만 주면 미충전 placeholder 가 좁아져 Ezoic 이 작은 규격을 고른다. 개발 빌드가 `SLOT_BOX` 폭 = placeholder + `CARD_PAD` 불변식을 콘솔 에러로 검사.",
      "`check-ad-cls.mjs` 가 `span.ezoic-ad`(인라인 `!important` margin) + `.reportline` 까지 흉내 내서 재도록 수정 → 띠 계열 전부 시프트 0. beta 실측: 상단 카드 163 → 134px, 레일 967 → 634(300×600)/706(336×672), 좌우 소재 시작 y 동일. 좌우 규격 차이는 Ezoic 이 같은 300×600 을 placeholder 폭에 맞춰 확대해 내보내는 것으로 요청마다 다르며 우리 쪽에서 고정 불가.",
      "chore: 리뷰 프롬프트(`ReviewPrompt.tsx`, 60초 뒤 뜨는 별점 바텀시트) 삭제 — `AppShell` 트리거, DevMenu 항목 2개, 미사용 i18n 키 정리. 설정 탭 별점 위젯은 유지. `docs/ui.md`·`terminology.md`·`mistakes.md` 갱신.",
    ],
    changes: {
      ko: [
        "광고 카드가 실제 광고 크기에 맞게 줄었습니다. 위아래 빈 공간이 사라지고, 광고가 도착할 때 목록이 밀리던 현상도 없어졌습니다.",
        "넓은 화면의 좌우 광고 레일이 광고 높이에 맞춰지고, 둥근 모서리에 광고가 잘리지 않습니다.",
        "사용 중 뜨던 별점 평가 팝업을 없앴습니다. 평가는 설정 탭에서 할 수 있습니다.",
      ],
      en: [
        "Ad cards now fit the actual ad. The empty space above and below is gone, and the list no longer jumps when an ad arrives.",
        "On wide screens the side ad rails match the ad height, and rounded corners no longer clip the ad.",
        "Removed the rating popup that appeared during use. You can still rate the app in the Settings tab.",
      ],
    },
  },
  {
    version: "0.35.0",
    date: "2026-09-08",
    dev: [
      "feat(search): **재료이면서 제작품인 아이템은 자동완성에 아이템·재료 두 줄로 노출** (#102, 피드백 `1788851925065-6uqdmo`). `getSuggestions` 가 재료를 아이템보다 먼저 넣고 아이템은 표시 이름이 겹치면 건너뛰어서, 판자·밧줄·창·도끼·툴레사이트 등 **65개**가 드롭다운에 \"재료\" 한 줄로만 떴다. 그 줄을 누르면 재료 태그가 붙어 \"그 재료를 쓰는 레시피\" 만 나오고, 재료 태그 매칭은 `item.materials` 만 보므로 아이템 본인은 결과에도 없었다 — 사용자가 \"아이템을 검색했는데 재료 용도만 나온다\" 고 느낀 지점.",
      "재료 루프에서 같은 id 의 제작품(`getItemById(mat.id)`)이 있으면 **아이템 줄을 재료 줄 바로 위에** 먼저 넣고, 아이템 루프는 그 id 를 건너뛴다. 이름 중복 제거는 아이템끼리만 적용 — 부수 효과로 재료와 이름이 같은 방랑 상인 거래 항목 10개(잔가지·풀·부싯돌·톱니바퀴 등)가 재료 줄 아래 아이템 줄로 새로 보인다. 예전엔 재료 줄에 가려 드롭다운에서 못 가던 항목이고, 텍스트 검색 그리드에는 원래 나오던 것.",
      "\"아이템\" 줄을 고르면 태그를 붙이는 동시에 **상세 패널을 바로 연다** (`Suggestion.itemId` → `SearchBar.onSelectItem` → `handleSelectItem`). 태그는 그대로 남아 패널을 닫으면 그 아이템으로 좁혀진 그리드가 남는다. 순수 원재료(제작법 없음)는 상세가 없으니 기존대로 재료 줄 하나 → 사용처 목록.",
      "요리 탭도 같은 패턴 — \"레시피\" 제안을 고르면 상세 즉시 오픈 (`CookingSearchBar.onSelectRecipe`). 그리드 3곳에 인라인으로 반복되던 `selectRecipe + trackItemClick + addRecent` 를 `handleSelectFood` 로 공통화. 보스 탭은 전리품 검색만 있어 해당 없음.",
      "검증: Node 24 타입 스트리핑 + `module.registerHooks` resolve 훅으로 `getSuggestions` 를 직접 실행해 전/후 비교(dev 서버·빌드 없이), `tsc`/eslint, beta 배포 후 실제 Chrome(데스크톱 1280·모바일 420)에서 드롭다운 → 상세 → 닫기 → 재료 줄 → 요리 탭까지 실측. Claude in Chrome 확장은 이 사이트에서 스크립트 주입이 타임아웃돼(prod·beta·`admock` 모두) Playwright headed 로 대체. `docs/terminology.md`(자동완성 드롭다운)·`docs/ui.md`(SearchWithSuggestions) 갱신.",
    ],
    changes: {
      ko: [
        "검색에서 재료로도 쓰이는 제작품(판자·밧줄·창 등)을 고르면 그 아이템의 상세가 바로 열립니다. 자동완성에 '아이템'과 '재료' 두 줄이 나오고, '재료' 줄은 예전처럼 그 재료가 들어가는 제작법 목록을 보여줍니다.",
        "요리 탭에서도 자동완성의 요리 이름을 고르면 상세가 바로 열립니다.",
      ],
      en: [
        "Searching for a craftable that is also an ingredient (Boards, Rope, Spear, ...) now shows two rows in the dropdown: \"Item\" opens that item's details right away, and \"Material\" still lists the recipes that use it.",
        "In the Cooking tab, picking a dish from the dropdown now opens its details right away.",
      ],
    },
  },
  {
    version: "0.34.6",
    date: "2026-09-08",
    dev: [
      "fix(ads): **앵커(하단 고정) 광고 높이만큼 앱 높이를 줄인다** (#97). Ezoic 대시보드에서 Anchor Ads를 켰더니 하단 91px가 마지막 카드 줄을 그대로 덮었다. Ezoic은 `body` 에 `padding-bottom`(101px)을 넣어 콘텐츠를 밀어올리는데, `AppShell` 루트가 `fixed inset-x-0 top-0` 로 **body 흐름 밖**이라 그 패딩이 전혀 먹지 않는다.",
      "실제 앵커 엘리먼트 높이를 재서 `--ez-anchor-h` 로 노출하고, 루트를 `h-dvh` 대신 `calc(100dvh - var(--ez-anchor-h, 0px))` 로 잡는다. 앵커가 없으면 0이라 기존과 동일하다. `body` 의 패딩이 아니라 엘리먼트를 직접 재는 이유는, Ezoic이 앵커 없이도 패딩을 남기는 경우가 있어 눈에 보이는 것을 기준으로 삼는 편이 어긋나지 않기 때문.",
      "앵커는 로드 20초쯤 뒤에 붙고 규격도 바뀌므로(320×50 / 320×100 / 728×90) 등장은 `MutationObserver`, 높이 변화는 `ResizeObserver` 로 쫓는다. 폴링은 쓰지 않았다 — `getBoundingClientRect` 주기 호출은 강제 레이아웃을 만든다.",
      "구현 중 한 번 헛짚었다: `querySelector` 가 문서 순서상 먼저 나오는 `placeholder-100`(높이 24px, `position: static`)을 앵커로 오인해 높이를 0으로 계산했다. 후보를 전부 훑어 **`position: fixed` 이면서 높이가 있는 것**을 고르도록 고쳤다.",
      "beta 실측: 겹침 **91px → 0px**, 스크롤 영역 하단이 859px(뷰포트 950 − 앵커 91)에서 끝난다.",
    ],
    changes: {
      ko: [
        "화면 하단에 광고가 뜰 때 마지막 줄이 가려지던 문제를 고쳤습니다.",
      ],
      en: [
        "Fixed the bottom row being covered when a bottom-anchored ad is shown.",
      ],
    },
  },
  {
    version: "0.34.5",
    date: "2026-09-01",
    dev: [
      "fix(ads): 상세 시트 자리에 **안정화 대기**를 두어 광고 배치 폭주를 없앴다 (#96). `#94`(배치에 살아 있는 자리를 전부 넣기)의 부작용이다 — 시트는 열고 닫을 때마다 자리가 생겼다 사라지므로 배치가 쏟아졌다. 프로덕션 실측: 아이템 5개를 각 4초씩 열고 닫자 **배치 15건, 레일이 0.9~3.1초 간격으로 9번 리프레시**. Ezoic 자체 리프레시 주기가 30초인데 그 15배다.",
      "왜 손해인가 — 뷰어빌리티 집계 기준이 **1초**(픽셀 50% 이상)라 0.9초 만에 갈아치운 노출은 집계도 지불도 되지 않으면서, 평균 viewability 를 끌어내려 **전체 인벤토리의 CPM** 을 깎는다(현재 display viewability 69.47%, 3개 포맷 중 최저 — `docs/ezoic-decision.md` 기준선). 초 단위 반복 리프레시는 invalid traffic 정책 리스크이기도 하다.",
      "**\"배치에서 레일을 빼면 되지 않나\"는 안 된다는 것을 실측으로 재확인**했다. 시트가 열린 상태에서 `showAds(103)` 만 단독 호출하니 레일 `#107`·`#108` 이 즉시 비워지고 6초 뒤에도 복구되지 않았다. 그래서 고칠 지점은 \"배치에 무엇을 넣느냐\"가 아니라 **\"배치를 몇 번 내느냐\"** 였다.",
      "`claim: 2000ms` — 시트가 이만큼 떠 있어야 자리로 인정한다. 스쳐 지나가는 상세뷰는 등록조차 하지 않는다. **잃는 것이 없다**: Ezoic이 자리를 채우는 데 4~7초가 걸리므로 2초 미만 열람에서는 요청했어도 못 채우고 닫힌다. `linger: 4000ms` — 닫혀도 이만큼 붙들고 있어, 아이템을 연달아 훑는 동안 자리가 등록된 채로 남아 배치가 아예 안 나간다(다시 열리면 해제 예약 취소). 상단 띠·레일은 화면에 상주하므로 대기 0 — 첫 광고가 늦어지면 안 된다.",
      "beta 실측 (같은 시나리오): 배치 **15건 → 5건**, 최소 간격 **0.9초 → 4.0초**, gampad 요청 **45건 → 16건**, `destroyPlaceholders` 호출은 중간에서 사라짐(열기와 합쳐짐). 마지막 닫기 뒤에는 linger 만료 시점에 `destroy(103)` + 나머지 재요청이 정상 발화 — 사라진 자리에 리프레시가 남지 않는다.",
      "`scripts/check-ad-slots.mjs` 에 \"시트 유지(임계 초과)\" 단계와 검사를 추가했다. `claim` 지연이 \"시트 광고가 영영 안 뜬다\"로 조용히 바뀌는 것을 막는다. `FLUSH_DEBOUNCE_MS`(250)는 건드리지 않았다 — `docs/ezoic-decision.md` 의 손대면 안 되는 항목.",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.34.4",
    date: "2026-09-01",
    dev: [
      "fix(analytics): OS 분류에서 `Other` 쓰레기통을 쪼갰다 (#63). `parseOS()` 가 6종 정규식에 안 걸리면 무조건 `Other` 를 반환해서, **중국계 크롤러(플랫폼 토큰 없음) · UA 미전송 · HarmonyOS가 한 칸에 뭉쳐** 화면만 보고는 셋 중 무엇인지 가릴 수 없었다. 판정 순서를 `Unknown`(UA 없음) → `Bot` → `HarmonyOS` → 기존 6종 → `Other` 로 바꿔 `Other` 가 \"정말 규칙에 없는 UA\" 만 의미하게 했다.",
      "**봇은 OS보다 먼저 판정한다** — Bytespider·PetalBot 같은 중국계 크롤러는 Android 토큰을 달고 오기 때문에, 나중에 보면 봇 트래픽이 그대로 Android 집계에 섞인다. 반대로 정상 방문자를 봇으로 오분류하지 않도록 `bot` 은 단어 경계 + 흔한 접미형(`-bot`, `bot/`)만 본다 — 부분일치로 잡으면 네이버 인앱 브라우저(`NAVER(inapp; …)`)나 `CUBOT` 단말이 걸린다.",
      "`HarmonyOS` 버킷 신설 — `OpenHarmony`/`ArkWeb` 은 android·linux 토큰이 없어 예전엔 `Other` 였고, Android 호환 모드로 오는 HarmonyOS는 반대로 Android에 섞였다. 둘 다 한 버킷으로.",
      "`bun-api/src/lib/util.test.ts` 신설 (`bun test`) — 29개 케이스. 정상 방문자 10종(네이버·카카오 인앱, CUBOT 단말 포함), HarmonyOS 2종, 봇 14종, `Unknown`/`Other` 경계 3종을 고정했다. 핵심 위험이 \"정상 방문자를 봇으로 오분류\" 라서 그쪽을 두껍게 덮었다.",
      "`bun-api/scripts/recalc-visitor-os.ts` — 접속자 로그(rolling 200건)는 원본 `ua` 를 보관하므로 재계산한다. 기본 dry-run이고 전이 요약을 먼저 보여준다. **집계 카운터는 원본 UA를 안 남기고 버킷 이름만 세므로 백필 불가** — `/stats` 의 OS 분포는 이 배포 시점부터 새 기준으로 쌓인다.",
      "`/stats` 접속자 로그에서 **행을 누르면 원본 User-Agent 전문**을 편다. OS 버킷만으로는 왜 그렇게 분류됐는지 알 수 없어 규칙을 고칠 판단이 안 됐다. UA가 비어 있으면 그 사실을 명시한다(`/_t` 는 인증·Origin 체크가 없어 봇이 body 없이 POST할 수 있다).",
    ],
    changes: {
      ko: [
        "통계 페이지의 OS 분포에서 봇·미상·HarmonyOS를 따로 구분해 보여줍니다. 예전에는 전부 '기타'로 뭉쳐 있었습니다.",
      ],
      en: [
        "The stats page now separates bots, unknown clients, and HarmonyOS in the OS breakdown instead of lumping them all into \"Other\".",
      ],
    },
  },
  {
    version: "0.34.3",
    date: "2026-09-01",
    dev: [
      "fix(ads): **요리·보스·스킬 탭**의 상단 광고 자리도 화면별 컴포넌트 밖으로 올려 화면 전환 시 재요청을 제거 (#95, #93 확산). Ezoic 목업으로 8개 탭의 내부 전환을 전수 측정해 대상을 특정했다 — 요리 `destroy(111) show(107,108)`, 보스·스킬 `show(111,107,108)`. **요리가 최악이었다**: 레시피가 0건인 화면에는 자리가 아예 없어 `destroy(111)` 만 나가고 복구 요청이 없었다(그 세션 동안 상단 띠 영구 사망 — #94와 같은 유실 경로).",
      "요리·보스는 여러 `return` 을 하나로 합쳐 자리를 공유 스크롤 컨테이너에 하나만 뒀다. 스킬은 캐릭터 그리드 ↔ 스킬트리가 **각자 스크롤 컨테이너를 가져서** 자리를 그 삼항 위로 올렸다 — 덤으로 스킬트리를 스크롤해도 띠가 위에 남는다. `RecipeGrid`·`RawFoodGrid`·`SkillTreeView` 안의 옛 자리는 제거. 측정 결과 8개 탭 전부 \"재요청 없음\", `check-ad-slots` problems 0, CLS 시프트 0. 요리솥·스킨·퀘스트는 내부 전환이 없어 대상 아님.",
      "🔴 fix(images): **프로덕션에서 404였던 아이콘 4개 복구** — `/images/ui/{health,sanity,hunger,cooktime}.png`. 요리 탭 카테고리 3개와 요리솥 재료 피커 탭 아이콘이 깨진 채로 배포돼 있었다. `#91`의 WebP 전환 정규식이 `images/` 접두사가 붙은 참조만 잡았는데, 이 레포는 `image: \"ui/health.png\"` 처럼 접두사 없는 파일명을 렌더 시점에 조립하는 곳이 있다(`CookingApp`, `IngredientPicker`, `console-commands.ts`).",
      "`scripts/check-broken-images.mjs` 신설 — 경로가 런타임에 조립되어 정적 스캔이 불가능하므로, 실제로 띄워 각 탭과 하위 화면을 돌며 404와 `naturalWidth===0` 인 `<img>` 를 센다. 프로덕션에서 4건 검출(음성 대조), 수정본 0건.",
      "docs/mistakes.md: 확장자 일괄 치환이 접두사 없는 참조를 놓친 것 + **검증 커버리지가 변경 범위보다 좁았던 것**(아이콘 62장을 옮기고 홈·딥링크만 확인해서, 요리 카테고리 화면과 재료 피커를 안 밟았다) 기록.",
    ],
    changes: {
      ko: [
        "요리 탭의 '체력회복 추천 / 정신력 회복 추천 / 허기 추천' 카테고리와 요리솥 재료 탭의 아이콘이 깨져 보이던 문제를 고쳤습니다.",
        "요리·보스·스킬 탭에서도 화면을 옮길 때 상단 영역이 깜빡였다가 다시 채워지던 현상을 고쳤습니다.",
      ],
      en: [
        "Fixed broken icons on the Cooking tab's health/sanity/hunger recommendation categories and the Crock Pot ingredient tabs.",
        "Fixed the top area flickering and reloading when switching screens in the Cooking, Bosses, and Skills tabs too.",
      ],
    },
  },
  {
    version: "0.34.2",
    date: "2026-09-01",
    dev: [
      "fix(ads): 광고 배치를 낼 때 **그 시점에 살아 있는 자리를 전부 함께 요청**하도록 수정 (#94). 상세패널을 열면 사이드 레일 `#107`·`#108` 이 높이 0인 빈 div가 되고 **시트를 닫아도 돌아오지 않았다** — 그 세션 동안 레일은 영구 사망이고, 레일은 최근 7일 수익의 13%다(`docs/ezoic-decision.md`). 탭 전환에서도 같은 일이 일어나고 있었다.",
      "원인은 `#75`가 남긴 틀린 전제였다. \"지목하지 않은 자리까지 비워지는\" 현상을 **`destroy` 전용**으로 결론내고 `flushAdQueue` 가 해제가 낀 배치에서만 나머지를 재요청하게 했는데, **`showAds` 단독으로도 똑같이 비운다**. 실제 호출을 가로채 보니 상세 시트를 열 때 나가는 배치가 `showAds(111)` 하나뿐이었고(`#111` 의 주인이 바뀌어서) 그 호출에 레일 둘이 죽었다. destroy가 없으니 복구 로직도 안 탔다.",
      "수정 후 배치: 상세 시트 `show(103)` → **`show(103,107,108,111)`**, 탭 전환 `show(111)` → **`show(111,107,108)`**. 화면 전환(`카테고리 → 목록`)은 `#93` 효과로 여전히 배치가 나가지 않는다. 배치 자체는 `shownOwner` 비교로 변화가 있을 때만 나가므로 유휴 상태의 반복 요청은 없다.",
      "`scripts/check-ad-slots.mjs` 에 \"배치에서 빠진 자리\" 검사 추가 — 목업으로도 우리 쪽 불변식은 잡히게 했다. 음성 대조로 수정 전 프로덕션에서 8건 검출(탭 전환 7 + 상세 시트 1), 수정본 0건. beta 실측에서 상세패널을 열어도 레일이 7초 내 복구되고 시트를 닫아도 유지됨을 확인.",
      "docs/ui.md 의 틀린 전제 정정 + 회귀 확인법. docs/mistakes.md 2건 — API 동작을 일부 호출 형태로만 확인하고 일반화한 것, 그리고 배포 직후 실측이 옛 번들을 잡아 같은 세션에서 두 번 오진한 것(결과가 수정 전과 *완전히 동일*하면 코드가 아니라 배포를 먼저 의심할 것).",
    ],
    changes: {
      ko: [
        "아이템 상세를 열면 좌우 광고가 사라진 뒤 다시 돌아오지 않던 문제를 고쳤습니다.",
      ],
      en: [
        "Fixed the side ads disappearing for good after opening an item's detail view.",
      ],
    },
  },
  {
    version: "0.34.1",
    date: "2026-09-01",
    dev: [
      "fix(ads): 제작 탭 상단 광고 자리(`#111`)를 화면별 컴포넌트 밖으로 올려 **화면 전환 시 재요청을 제거** (#93). `AdSlot variant=\"top\"` 이 `CategoryGrid` 와 `ItemGrid` **안에** 각각 있었다 — 두 컴포넌트는 화면 전환 때 서로 교체되므로 placeholder를 쥔 DOM 노드가 통째로 바뀌고, Ezoic은 새 div를 발견해 처음부터 다시 요청했다. 프로덕션 실측: 홈에서 채워진 광고가 **카테고리를 누르는 순간 빈칸(iframe 0)이 되고**(재요청 @14,717ms) 8초 뒤에야 다시 찼다. 전환할 때마다 사용자는 빈 띠를 4~8초 다시 봤고 노출 시간도 매번 0으로 초기화됐다 — 실사용자 계측의 `early`(소재 도착 전 이탈) 56%와 직결된다.",
      "`CraftingApp` 이 홈/목록 두 개의 `return` 으로 갈려 있던 것을 **하나로 합쳤다**. 헤더·본문만 삼항으로 갈리고 `AdSlot` 은 트리에 하나만 존재한다 — 같은 위치·같은 타입이라 React가 DOM 노드를 재사용하고 Ezoic 입장에서 자리가 사라진 적이 없다. 두 `return` 에 각각 자리를 넣어 위치가 우연히 맞아떨어지길 기대하는 대신 통합하는 쪽을 골랐다(그 방식은 앞에 엘리먼트 하나만 끼어들어도 조용히 깨진다).",
      "beta 실측으로 확인: 카테고리 클릭 직후에도 `#111` 이 `iframe 1` 로 유지되고 `Content_1` 재요청이 발생하지 않는다(전: 요청 2건 → 후: 1건). 부수적으로 `pushState` 자체는 광고를 리셋하지 않고, 슬라이드 애니메이션도 무관함을 각각 분리 실험으로 확인했다.",
      "레이아웃 회귀 없음 — 광고 자리 높이 143px 동일, 검색바→첫 카드 간격은 오히려 줄었다(데스크탑 182→170px, 모바일 174→166px). `scripts/check-ad-cls.mjs` 띠 계열 시프트 전부 0, `scripts/check-ad-slots.mjs` problems 0이며 \"카테고리 → 목록\"·\"홈으로\" 단계의 `calls` 가 빈 배열(전에는 각각 `show(111)`).",
      "docs/ui.md 에 **\"번호를 쥔 노드는 화면 전환에도 살아 있어야 한다\"** 규칙과 회귀 확인법 추가. 요리(3곳)·보스(2곳)·스킬(2곳)·스킨·퀘스트·콘솔은 같은 구조가 남아 있어 후속 확산 대상 — SEO 정적 페이지는 페이지 이동이 곧 새 문서라 해당 없음.",
    ],
    changes: {
      ko: [
        "카테고리를 눌러 화면을 옮길 때 상단 영역이 깜빡였다가 다시 채워지던 현상을 고쳤습니다.",
      ],
      en: [
        "Fixed the top area flickering and reloading when you switch screens by tapping a category.",
      ],
    },
  },
  {
    version: "0.34.0",
    date: "2026-08-31",
    dev: [
      "perf(shell): **안 연 탭은 마운트하지 않는다** (#91). `AppShell`이 9개 탭을 전부 마운트하고 비활성 탭을 `hidden`(=`display:none`)으로만 감추고 있었다 — 화면에 안 보일 뿐 DOM·이미지·데이터 비용은 전부 발생한다. 한 번이라도 연 탭만 마운트하되, 한 번 마운트한 탭은 유지한다(탭을 오갈 때 검색어·스크롤·스킬 시뮬레이터 편집 상태가 날아가면 안 된다). `openedTabs` 갱신은 effect가 아니라 **렌더 중**에 한다 — `activeTab`이 `useUrlStateSync`의 layout effect에서 바뀌므로 effect로 미루면 딥링크(`?tab=bosses`) 진입 시 페인트 한 번이 빈 화면이 된다. 홈 `<img>` DOM 340개 → 40개(그중 0×0이던 것 300개 → 0개), 프리렌더 `index.html` 391KB → 138KB.",
      "perf(images): `loading` 속성이 없던 `<img>` **84곳에 `loading=\"lazy\"`** 일괄 적용 (#91). 브라우저는 `display:none`인 `loading=\"lazy\"` 이미지는 받지 않지만 `loading`이 없는 이미지는 그대로 받는다 — 홈 실측에서 숨은 `<img>` 300개 중 `loading` 없는 81개가 **1,724KB**를 끌어왔고(lazy 219개 중 195개는 정상적으로 미다운로드), 그중 보스 썸네일 9장 1,351KB는 보스 탭 것이었다. #88에서 보스 이미지를 9MB → 1.3MB로 줄였는데 **그 1.3MB가 여전히 제작 탭에서 전량 다운로드되고 있었다** — 용량 최적화가 \"애초에 받지 말아야 한다\"는 더 큰 문제를 가린 셈. `scripts/add-img-lazy.mjs`(JSX 스캐너 — 문자열·템플릿·표현식 인식)로 일괄 적용하고, 상세 페이지 최상단 히어로 8곳은 LCP 요소라 `EAGER_KEEP`으로 eager 유지. 뷰포트 안 이미지는 lazy여도 즉시 로드되므로 목록·그리드에 lazy는 무해하다.",
      "perf(shell): 제작 외 **8개 탭을 `next/dynamic`으로 분할** (#91). 전부 정적 import이던 시절 홈은 첫 로드에 14청크 3,204KB(원본)를 받았고, 그중 스킨 데이터 + 콘솔 prefab 목록만 1,130KB였다 — 제작 탭만 보는 사용자가 스킨·콘솔·스킬·요리 데이터를 전부 받아 파싱했다. `ssr: false`인 이유는 프리렌더 HTML에 어차피 제작 탭만 들어가기 때문. 제작 탭은 정적 import로 남긴다(기본 탭이라 첫 페인트에 있어야 하고, 쪼개면 청크 왕복이 하나 더 낀다). 탭 버튼 `pointerenter`/`pointerdown`/`focus`에 청크 프리페치를 걸어 클릭 지연을 상쇄하되, **`window load` 후 idle 일괄 프리페치는 하지 않는다** — Ezoic이 `load` 이후에야 광고 파이프라인을 시작하므로(#86·#88) 그 구간에 우리 청크로 대역폭을 밀면 첫 광고가 늦어진다. 초기 JS 원본 3,204 → 2,178KB.",
      "perf(images): `category-icons/**` + `ui/**` PNG **62장을 무손실 WebP로 제자리 변환** (#91). `all.png` 165 → 38KB(-77%), 전체 1,387 → 736KB(-47%). **해상도는 건드리지 않았다** — #88에서 브라우저 밉맵 체인이 목표 크기 바로 위에서 끝나면 마지막 축소가 1.0배에 가까워져 바이리니어가 가장 못 다룬다는 걸 실측했으므로(512px DPR3 엣지 보존율 0.850), 축소는 브라우저 재측정이 따라야 하는 결정이다. 픽셀이 완전히 동일한 포맷 변환만 하면 그 논쟁이 생기지 않는다. 보스 이미지와 달리 원본을 남기지 않는다 — 이 아이콘들은 OG·`og:image`·JSON-LD 어디에도 쓰이지 않는 걸 확인했다(보스는 크롤러용 원본이 필요해 `thumb/`를 따로 뒀다). `scripts/optimize-ui-icons.mjs`는 WebP가 더 큰 파일이 하나라도 나오면 소스 확장자 일괄 치환이 깨지므로 비정상 종료해 사람이 판단하게 한다.",
      "fix(nginx): 정적 자산 `Cache-Control` **중복 헤더 제거** (#91). `location ~* \\.(js|css|...)$`가 `expires 1y;`와 `add_header Cache-Control`을 같이 써서 응답에 `Cache-Control`이 두 줄 나갔다. 바로 아래 HTML 블록 주석에 \"expires 디렉티브는 자동 Cache-Control을 추가하므로 add_header와 충돌\"이라고 이미 적혀 있는데 이 블록만 규칙에서 빠져 있었다. ⚠️ nginx 설정은 자동 배포되지 않으므로 맥미니에서 수동 reload 필요.",
      "홈 API 번들 엔드포인트는 **만들지 않기로 했다** (#91). 계획 단계에서 \"8회 → 1회, -2.1초\"로 잡았으나 실측하니 근거가 틀렸다 — GET 5건이 같은 시각에 동시 발사되어 각 94~103ms였고 이미 병렬이었다(순차 `curl`과 광고 경합 중이던 스샷 값에서 나온 과대 추정). 게다가 위 탭 lazy mount로 5건 중 3건(`rating`·`top-countries`·`feedback/public` — 전부 설정 탭 소속)이 이미 사라졌고, 남은 공개 GET 2건을 사용자별 `favorites`와 합치면 응답이 캐시 불가가 되어 오히려 느려진다.",
      "docs(ads): HAR 실측으로 광고 지연 구조를 기록 (`docs/ezoic-decision.md`). \"Finish 46.5초\"는 로딩이 아니라 Ezoic 텔레메트리 하트비트(`greenoaks.gif` `type:pageview`가 30초 간격)였고, `load`는 637ms에 끝나며 그 뒤 우리 오리진 요청은 3건 0KB뿐이다. 실사용자 계측은 채움률 63.6%지만 **`early`가 54.5%** — 소재가 오기 전에 떠난 세션이 절반 이상이고 첫 소재 도착은 6~8초 최빈. beta에서 `disableInterstitial`+`disableVideo`를 켜 검증한 결과 **가설은 기각됐다**: Interstitial gampad를 11건 → 0건으로 없애도 우리 자리 첫 요청은 5,244 → 4,902ms로 편차 안에 묻힌다(병렬이었다). 가격 워터폴도 Interstitial 전용이 아니라 모든 자리의 기본 동작이라 우리가 끌 수 없다.",
      "docs/mistakes.md 오답노트 3건: `hidden` 탭이 `loading` 속성 유무로 다운로드가 갈린 것, 엔드포인트 응답시간만 재고 페이지가 그걸 어떻게 호출하는지 안 잰 것, 검증용 beta 빌드가 추적 파일 `public/manifest.json`을 BETA 아이콘으로 오염시킨 것(`npm run build`는 읽기 전용이 아니다).",
    ],
    changes: {
      ko: [
        "앱이 훨씬 가볍게 열립니다 — 첫 화면이 받는 데이터를 65% 줄였습니다(3.6MB → 1.3MB). 느린 회선에서 특히 체감됩니다.",
        "열지 않은 탭은 이제 아예 불러오지 않습니다. 제작 탭만 보는데도 보스·스킨·콘솔 자료까지 내려받던 문제를 고쳤습니다.",
        "아이콘 화질은 그대로면서 용량만 절반으로 줄였습니다.",
      ],
      en: [
        "The app opens much lighter — the first screen now downloads 65% less data (3.6MB → 1.3MB), especially noticeable on slow connections.",
        "Tabs you haven't opened are no longer loaded at all. Previously, just viewing the Crafting tab also pulled down boss, skin, and console data.",
        "Icons are half the size with no change in quality.",
      ],
    },
  },
  {
    version: "0.33.8",
    date: "2026-08-31",
    dev: [
      "perf(images): 보스 원본 PNG(최대 2108×2492 / 3.5MB)를 앱 표시용 **640px 무손실 WebP 축소본**으로 교체 (#88). 프로덕션 홈 실측에서 **이미지 10,249KB 중 보스 PNG 9장이 8,982KB(88%)** 를 차지했다. Ezoic이 `window load` 이후에야 광고 파이프라인을 시작하므로 이 무게가 곧 광고 지연이고, Fast3G 홈에서는 load가 30초 내에 발화하지 않아 **광고가 0회** 떴다(`docs/ezoic-decision.md`). 결과: 홈 이미지 10,249 → 2,615KB(-74%), 보스 9장 8,982 → 1,348KB(-85%).",
      "손실 압축을 버리고 **무손실**을 쓴다. 선화 + 평면 채색 + 알파 컷아웃은 손실 WebP가 가장 못하는 소재로, 4:2:0 크로마 서브샘플링 대역에 검은 윤곽선이 그대로 산다 — 실측에서 선을 가로지르는 국소 대비가 5.2% 깎였다(윤곽선 +3.3/255, 반대편 -3.0의 대칭 저역통과). 평면 채색이라 무손실이어도 비싸지 않다: 무손실 512px(3,697KB) ≈ 손실 q88 768px(2,210KB) 같은 자릿수.",
      "해상도 640px은 **브라우저 밉맵 체인** 실측으로 정했다. 체인이 목표 크기 바로 위에서 끝나면 마지막 단계가 1.0배에 가까운 축소가 되고 바이리니어가 그 구간을 가장 못 다룬다 — 즉 **클수록 좋은 게 아니라 비율이 어중간할 때 가장 나쁘다.** 80px 자리 엣지 보존율(원본=1.0): 384px DPR3 1.035 / **512px DPR3 0.850(15% 손실)** / 640px DPR3 1.018 / 768px DPR3 1.005 / 1024px DPR3 0.832. 640px 검증(6장) DPR2 1.027 · DPR3 1.024로 **둘 다 원본 이상**. 이 표는 sharp·ImageMagick으로 재현되지 않으므로(그 도구엔 밉맵 아티팩트가 없다) 값을 바꾸려면 반드시 브라우저로 재측정할 것.",
      "원본을 덮어쓰지 않고 **화면에 그리는 자리에서만** 경로를 갈아끼운다(`src/lib/asset-path.ts`의 `bossThumbPath` / `bossImageSrc`). 같은 파일이 OG·schema.org 이미지로도 쓰여(`src/components/seo/BossPageContent.tsx`) 소셜 카드·구글 리치 결과에는 큰 이미지가 필요하기 때문 — 메타데이터·JSON-LD에는 이 함수를 쓰지 않는다. 축소본이 없으면 원본 경로가 그대로 나가므로 화면이 깨지지 않는다(무게 이득만 사라진다).",
      "퀘스트/스텝 아이콘 경로 해석이 `QuestsApp` · `QuestPageContent` · `QuestsListContent` 세 곳에 복사돼 있던 것을 `src/lib/icon-path.ts`의 `resolveIconPath`로 공통화. SEO 쪽 둘은 `assetPath`를 빠뜨려 `NEXT_PUBLIC_BASE_PATH`가 설정되면 깨지는 상태였고, 모으면서 그 차이도 함께 해소. 홈이 로드하던 보스 PNG 9장 중 절반이 이 경로였다.",
      "변환 파이프라인을 ImageMagick+cwebp → **sharp**로 전환(`scripts/optimize-boss-images.mjs`). 외부 바이너리 의존이 사라지고 레포에 임시파일을 남기지 않는다 — 이전 구현이 남긴 60MB `.cache`를 `git add -A`로 푸시한 사고가 있었다(`docs/mistakes.md`). 실행 시 `.mpc`/`.cache` 잔재를 자동 정리한다.",
    ],
    changes: {
      ko: [
        "홈 화면이 훨씬 빨리 뜹니다 — 보스 이미지 용량을 85% 줄였습니다(9MB → 1.3MB). 느린 모바일 회선에서 특히 체감됩니다.",
        "화질은 그대로입니다. 표시 크기에서 원본과 같거나 더 선명하도록 해상도를 실측해서 골랐습니다.",
      ],
      en: [
        "The home screen loads much faster — boss images are 85% smaller (9MB → 1.3MB), which is especially noticeable on slow mobile connections.",
        "Image quality is unchanged. The thumbnail resolution was measured in-browser so it renders as sharp as the original at display size.",
      ],
    },
  },
  {
    version: "0.33.7",
    date: "2026-08-27",
    dev: [
      "fix(ads): 광고 도달 계측(#85)의 판정을 **고정 4초 대기 → 도착 관측**으로 바꿨다 (#86). 4초 체크포인트는 실제 첫 크리에이티브(데스크탑 콜드 4.1~5.4초, 상단 띠 111은 4.9~5.9초, Fast3G 15~17초, 사용자 눈대중 6~7초)보다 일러, **광고가 오는 중인 시점에 판정해 그 표본이 통째로 `nofill`로 집계**됐다. ePMV 저하 원인을 재고 부족과 단가로 가르려던 지표가 그 판정을 스스로 오염시키고 있었다. 상수의 근거가 \"AdSlot 배치 창 1.5초 + 입찰·렌더\"라는 추정이었고 종단 시간을 재지 않은 것이 원인.",
      "250ms 폴링으로 소재 도착을 관측해 붙는 즉시 `filled` 보고 — 6초가 걸리든 17초가 걸리든 오판이 없다. 고정 시각(20초)은 \"끝내 안 오는 경우\"의 데드라인으로만 남긴다. `MutationObserver`는 쓰지 않았다: 놓치지 않으려면 `document.body` subtree를 봐야 하는데 그러면 앱 리렌더마다 콜백이 돌아 데드라인까지 프레임마다 강제 리플로우가 걸린다(느림을 재려다 앱을 느리게 만드는 꼴). 폴링은 250ms×20초 = 최대 80회로 비용 상한이 있고, 자리별 세밀한 감시는 `AdCard`가 이미 한다.",
      "첫 소재 도착 시각(ms)을 함께 보고 → 서버가 구간 버킷(`0-2s`~`20s+`)으로 집계하고 `/stats` 광고 도달 섹션에 실사용자 지연 분포를 표시. 지연 조사가 전부 headless에서 나왔고 Ezoic이 클라이언트를 분류하는 정황이 있어 절대값을 실사용자로 확증할 방법이 없었다 — 이 분포가 그 확증이다. 도착 시각은 `filled` 세션만 집계한다(no-fill의 값은 \"데드라인까지 기다린 시간\"이라 섞으면 20초 구간만 부풀린다).",
      "검증: beta 실측에서 소재 주입 6550ms → 비콘 6712ms 발화(`filled:true`), 데드라인 경로 `elapsed:21261`(`filled:false`), longTask 0건, CLS 0.0019 무변. 실제 UA로 재측정 시 3개 자리(107·111·108) 전부 충전되며 `filled:true, elapsed:7177` — 사용자 눈대중 6~7초와 일치하고, 옛 4초 기준이었다면 이 세션이 `nofill`로 집계됐을 것.",
      "docs: 광고 렌더 지연 원인 조사 결과를 `todo.md`에 기록. **첫 광고까지 약 5초 중 4초(80%)가 `window load` 이후 Ezoic·Google 파이프라인**이고, Ezoic이 `window load`를 기다린다는 것을 인과로 확정(대역폭을 안 쓰는 1×1 gif로 load만 +2379.5ms 밀자 `sacountry.go`도 +2379.4ms, Δ≤0.3ms, 4/4). 입찰 타임아웃은 페이지뷰마다 500/750/875/2000ms 중 랜덤(`gampad = requestBids + T + 24ms`).",
      "docs: **손대면 안 되는 항목 7종**을 실측 근거와 함께 남겼다 — `s.async=false` 직렬화(페널티 중앙값 0ms, `async=true`는 오히려 +34ms), `FLUSH_DEBOUNCE_MS=250`(슬랙 680~777ms에 숨음), CMP 제거·지역분기, gpt.js preload·preconnect, 하이드레이션 단축, 자동 자리 116·117 끄기, `ezoicanalytics.js` 제거(차단하면 광고가 아예 안 뜨는 하드 의존성). 되돌리면 #75/#79 회귀를 부르는 것들이라 다시 파지 않도록 기록.",
      "docs/mistakes.md 오답노트 3건: 서로 다른 기간의 두 숫자를 나눠 visits 격차를 15배로 오진(실제 1.2배), 타이밍 상수를 실측 없이 추정으로 확정, 헤드리스에서 광고가 안 뜨는 걸 \"수익화 대상 아님\"으로 오독(Ezoic이 UA로 클라이언트를 분류).",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.33.6",
    date: "2026-08-27",
    dev: [
      "feat(ads): 광고 도달 계측 추가 (#85). Ezoic 대시보드는 **채워진 노출만** 보여주므로, ePMV가 낮을 때 원인이 `재고가 안 붙음(no-fill)`인지 `단가가 낮음`인지 가릴 수 없었다. `AdVisibilityProbe`(`src/components/ads/AdVisibilityProbe.tsx`)가 세션당 한 번 3축으로 판정한다 — 미끼 엘리먼트 은닉(광고 필터), `ezstandalone.showAds` 존재(본체 실행 도달), `hasCreative`(실제 소재). 서버가 `filled / nofill / blocked / noscript / early` 다섯 버킷으로 집계.",
      "판정에 `AdSlot`의 `hasCreative`를 그대로 재사용한다(export로 승격). 재고가 없어도 Ezoic이 18×18 자사 뱃지를 넣기 때문에, 자식 유무로 세면 no-fill이 통째로 노출로 잡혀 결론이 정반대가 된다.",
      "비콘 경로는 `/api/event`가 아니라 **`/api/_e`**. `/event`가 광고차단 필터에 걸리면 하필 차단된 세션의 표본만 소실돼 차단율이 0에 수렴한다 — 측정 대상이 측정 경로를 막는 구조라 경로 선택이 곧 결과의 유효성이다. 서버는 `/track` → `/_t`와 같은 방식으로 동일 핸들러를 두 경로에 마운트.",
      "프로브는 `AppShell`이 아니라 root layout(`src/app/layout.tsx`)에 마운트한다. 유입의 65%가 들어오는 SEO 상세 페이지(`/item`, `/character` 등)는 AppShell을 거치지 않아, 앱 화면에만 달면 정작 no-fill 판정이 가장 중요한 트래픽이 표본에서 빠진다.",
      "체크포인트는 4초 — `AdSlot`의 배치 창 최대 1.5초(`FLUSH_MAX_WAIT_MS`) + 입찰·렌더가 끝나는 지점. 더 짧으면 도착 중인 광고를 no-fill로 오판한다. 그 전에 이탈한 세션은 버리지 않고 `early` 버킷으로 분리한다 — Ezoic도 이탈 세션을 visit로 세므로 빼면 분모가 어긋나고, 섞으면 비율이 망가진다.",
      "`/api/stats`에 `adVisibility` / `adVisibilityDaily` / `adVisibilityByCountry`(admin) / `adCmp` 추가. `/stats` 페이지에 광고 도달 섹션 — 노출률은 `early`를 뺀 판정 표본 기준으로 계산하고, 국가별 노출률은 admin에게만(중국은 광고 도메인 도달 자체가 불가라 분리해서 봐야 나머지 해석이 선다).",
      "관리자 세션은 표본에서 제외(`trackEvent(\"pwa_install\", isAdmin)` 관례와 동일). 인증 완료를 기다리면 인증 실패 세션이 통째로 빠지므로, 타이머는 즉시 걸고 보내는 순간에 ref로 읽는다.",
      "검증: beta 실측에서 `/api/_e`로 `{adblock:false, script:true, filled:false, cmp:true, early:false}` 발화 확인, CLS 0.0019, pageerror 0건. bun-api는 beta에 배포되지 않으므로 서버 수신은 이 릴리즈 이후 prod에서 확인된다.",
      "docs: 수익 실측 기록(2026-08-19~25 Earnings $3.10 / Visits 2,515 / ePMV $1.23). 기존 `todo.md`의 \"visits 격차 15배\"는 30일 창의 값을 5일치 데이터와 나눈 오진이었고 실제로는 약 1.2배 — 경위와 교훈은 `docs/mistakes.md`.",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.33.5",
    date: "2026-08-20",
    dev: [
      "feat(ads): SEO 상세 페이지 6종(item/food/boss/character/quest/skill-tree)의 상단 띠 자리를 `AdBleed`(`src/components/ads/AdBleed.tsx`)로 감싸 728px까지 확장 (#83). 본문이 `max-w-2xl px-4`라 컨텐츠 폭이 640px이었고, `BAND_BOX`가 `sm:max-w-[728px]`까지 열려 있어도 부모가 눌러서 **728×90(leaderboard)이 후보에서 빠져 있었다** — 실측에서 `/item/abigail-flower`의 placeholder #111이 640×100으로 잡힘. 띠 계열에서 채움률·단가가 가장 좋은 규격을 하필 구글 유입이 가장 많은 페이지에서 놓치던 셈.",
      "`md:-mx-11`(좌우 44px)로 640 + 88 = 728을 만든다. md(768px) 미만에는 적용하지 않는다 — 그보다 좁은 화면에서 벌리면 띠가 뷰포트를 넘어 가로 스크롤이 생긴다. 768px에서도 좌우 20px 여백이 남는다. 목록형 SEO 페이지(`max-w-4xl`, 컨텐츠 864px)는 이미 728이 들어가므로 제외.",
      "예약 높이는 그대로 둔다 — 728×90은 90px이라 기존 reserve(100px) 안에 들어가고, `BAND_BOX`의 max-w-[728px]이 상한이라 폭이 늘었다고 970×250 같은 규격이 오지도 않는다. 실측 CLS 0.0032(데스크탑)로 변화 없음.",
      "docs(ads): Ad Manager 도메인 심사 통과(2026-08-20 `Approved`) 반영. 구글 수요(AdX) 진입을 막던 병목이 풀렸으므로 **EPMV 데이터 기산일을 2026-08-20으로 확정** — 그 이전 수익 숫자는 수요가 빠진 값이라 판단 근거로 쓰지 않는다. 주소 확인은 `Pending`으로 전환(8/18 PIN 발송이 이틀 늦게 반영).",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.33.4",
    date: "2026-08-18",
    dev: [
      "data(game): 게임 데이터를 Steam buildid 24700692 (Klei release 747465, 2026-08-13)로 동기화 (#80). 스냅샷 기준이 23922378에 머물러 있어 두 빌드(24080983 → 24700692)를 건너뛴 상태였다. `bash scripts/sync-game-data.sh` 한 번으로 scripts.zip + ko.po 재추출 → 컨버터 일괄 실행.",
      "스킨 25종 추가 (1362 → 1387): 캐릭터별 밀폐복(Hermetic) 16종, 미니골프 월러스햇 3종, parasol_polkadot, pitchfork_fork, shovel_spoon, waterballoon_insect, wolfgang_combatant. 인벤토리 아이콘 7장 + 본체 이미지 65장 추가.",
      "ko.po(2026-07-06 갱신) 반영으로 한글 미번역이던 스킨 이름 74건이 채워짐 — 까악제 계열(골프 가방, 왕관, 명판, 달걀등, 작은 탁자 등)이 대부분.",
      "scrapbook 수치 보정 4건: goldenpickaxe 내구도 33 → 132(황금 도구 4배 계수 반영), vault_compass·vault_pillar_guard의 deps 갱신, vault_orb_refined 한국어 설명 갱신.",
      "fix(build): `src/data/skins.ts`가 항목 증가로 TypeScript 유니온 복잡도 한계(TS2590)를 넘겨 빌드가 깨졌다. `scripts/extract-skins.py`가 200개 단위로 끊어 `SKINS_0..N`을 내보내고 마지막에 spread로 합치도록 변경 — 타입 체크는 유지하면서 청크마다 유니온이 리셋된다. 생성물이 아니라 생성 스크립트를 고쳤으므로 다음 sync에도 유지된다.",
      "게임 측 recipes.lua / tuning.lua 변경은 카니발 골프 소품 상수 리팩터링과 우리 데이터에 없는 수치(제습제 온도, 분기공 함정 온도)뿐이라 앱 영향 없음. 스킬트리 소스는 변경 없어 verify-skill-trees 결과도 기존과 동일.",
      "검증: beta에서 headless로 전 탭 pageerror 0건, 스킨 탭 카운트 1387/523/386 일치, 본체 의상 386장 + 모자·기타·가방 카테고리 깨진 이미지 0건, 부유한 곡괭이 상세 '내구도 132회' 확인. docs/mistakes.md 오답노트 추가.",
    ],
    changes: {
      ko: [
        "게임 데이터를 최신 업데이트(Release 747465) 기준으로 갱신했습니다.",
        "새 스킨 25종이 추가되었습니다 — 캐릭터별 밀폐복 의상과 미니골프 소품 등.",
        "영문으로만 보이던 스킨 이름 74개에 한글 이름이 붙었습니다.",
        "부유한 곡괭이의 내구도가 실제 게임 수치(132회)로 바로잡혔습니다.",
      ],
      en: [
        "Updated game data to the latest build (Release 747465).",
        "Added 25 new skins, including the Hermetic outfits for each character and mini-golf props.",
        "Filled in Korean names for 74 skins that previously showed only English.",
        "Corrected the Opulent Pickaxe's durability to its actual in-game value (132 uses).",
      ],
    },
  },
  {
    version: "0.33.3",
    date: "2026-08-18",
    dev: [
      "feat(search): `SEARCH_ALIASES`(`src/lib/crafting-data.ts`)에 `ocean_trawler_kit` → `[\"그물\", \"fishing net\", \"fishingnet\"]` 추가 (#81). Sanctum/볼트 선례가 있는 기존 별칭 테이블을 그대로 확장 — 새 기구를 만들지 않았다.",
      "발단은 \"어망을 제작탭에 추가해달라\"는 요청이었으나, 어망(`fishingnet`)은 Return of Them 베타에 있다가 **삭제된 콘텐츠**였다. `recipes.lua:672`의 `Recipe(\"fishingnet\", {Ingredient(\"silk\", 6)}, ...)` 주석 처리, `scrapbook_prefabs.lua:1063` 주석 처리, `prefabs/fishingnet.lua:3`에 Klei 주석 `--fishingnet unused, so switching to PKGREF`. 위키도 \"removed... for reference only\"로 명시. 제작탭에 넣으면 게임에 없는 레시피를 안내하게 되므로 추가하지 않고 검색으로만 흡수.",
      "별칭 목록은 프로덕션 실측으로 좁혔다 — `어망`/`바다 어망`은 로케일명 \"바다 어망 키트\"에 이미 부분매칭돼 별칭이 불필요했고, 실제로 0건이던 건 `그물`(통칭)과 영문 `fishing net`뿐이었다. 이미 되는 것을 별칭에 중복 등록하면 나중에 왜 넣었는지 판별이 안 된다.",
      "검증: headless Playwright로 beta·prod를 나란히 띄워 5개 쿼리 비교. 타이핑(live preview text tag)과 Enter 태그 확정(`classifyTag`) 두 경로, 데스크탑/모바일 뷰포트 모두 통과. `net` 단독 검색은 원래도 id·영문 설명 부분매칭으로 40여 건이 나오던 쿼리이며 증가분은 바다 어망 키트 1건뿐 — 무관 아이템 대량 유입 없음.",
      "검색 기능이 있는 탭은 제작·요리 둘뿐이고 요리탭(`use-cooking-search`)에는 별칭 기구도 해당 항목도 없어 적용 대상 아님.",
    ],
    changes: {
      ko: [
        "제작탭에서 \"그물\"이나 \"fishing net\"으로 검색해도 바다 어망 키트를 찾을 수 있습니다.",
      ],
      en: [
        "Searching \"그물\" or \"fishing net\" in the crafting tab now finds the Ocean Trawler Kit.",
      ],
    },
  },
  {
    version: "0.33.2",
    date: "2026-08-18",
    dev: [
      "fix(ads): `<head>` 스크립트 hoisting으로 뒤집혀 있던 CMP↔광고 실행 순서 복구 (#79). React 19는 `<script async src>`를 hoistable resource로 보고 head 최상단으로 끌어올린다 — 그 결과 광고 본체 `sa.min.js`가 CMP 동의 스크립트와 `ezstandalone.cmd` 큐 부트스트랩보다 **먼저** 나가고 있었다 (프로덕션 HTML에서 @2.1KB vs @20.8KB). #75 주석이 명시한 의도와 정반대.",
      "JSX에서 `async` 스크립트를 전부 제거(= hoist될 대상 없음)하고, `</head>` 직전 인라인 `adBootstrapScript` 하나가 `createElement` + `s.async = false`로 CMP → CMP → `sa.min.js` → analytics 순서대로 삽입. `async=false`가 삽입 순서를 실행 순서로 고정하고, 동적 삽입이라 파서도 막지 않는다(원래 `async`를 쓴 이유).",
      "부트스트랩은 반드시 head의 **마지막** 요소여야 한다 — 중간에서 append하면 아직 파싱되지 않은 뒤쪽 요소보다 앞에 노드가 꽂혀 React의 head 자식 위치 매칭이 통째로 밀린다. 1차 시도에서 이걸로 hydration 경고가 산발 → 8/8로 악화됐다.",
      "perf(ads): head 끝이라 파서가 URL을 늦게 발견하는 문제를 `ReactDOM.preload()`로 보완. beta 실측에서 광고 요청 시작이 prod 대비 중앙값 274ms → 487ms로 200ms 밀렸던 것을 288ms로 되돌렸다(prod 313ms와 동등). 로컬 dev에서는 head가 작고 네트워크가 0ms라 이 차이가 보이지 않았다.",
      "JSX `<link rel=\"preload\">`는 React가 hoist한 사본과 원본이 둘 다 나가 HTML에 중복되므로 쓰지 않는다(빌드 산출물로 확인). 스크립트 URL은 `AD_SCRIPT_SRCS` 상수로 빼서 부트스트랩과 preload가 같은 목록을 공유한다.",
      "재방문(같은 탭 2회째 이후 로드) 시 뜨던 \"A tree hydrated but some attributes ... didn\u0027t match\" 경고도 함께 해소 — 원 신고 증상이었으나 실제로는 위 hoisting의 부산물이었다.",
      "검증: beta에서 재진입 8회 경고 0/8, 딥링크 4종 0건, 실행 순서 CMP→광고→분석 확인, 중복 fetch 없음, `check-ad-slots`·`check-ad-slots-stress` problems 없음. docs/mistakes.md 오답노트 추가.",
    ],
    changes: {
      ko: [
        "개인정보 동의 스크립트가 광고 스크립트보다 먼저 실행되도록 순서를 바로잡았습니다.",
      ],
      en: [
        "Fixed the load order so the privacy consent script now runs before the ad scripts.",
      ],
    },
  },
  {
    version: "0.33.1",
    date: "2026-08-18",
    dev: [
      "fix(hydration): 딥링크 진입 시 React hydration mismatch 제거 (#76). `useState` lazy initializer 안에서 `window.location.search`를 읽어 화면 상태를 만들던 패턴을 공통 훅 `useUrlStateSync`(`src/hooks/use-url-state.ts`)로 교체. 첫 렌더는 서버 HTML과 동일한 기본값을 쓰고, 커밋 직후 layout effect에서 URL을 반영한다.",
      "정적 export된 서버 HTML은 항상 홈(카테고리 그리드)인데 lazy initializer는 첫 클라이언트 렌더에서 상세 뷰를 그려 구조적으로 어긋났다. crafting / cooking / bosses / skins 4개 탭에서 \"Hydration failed\" 발생 → 앱 트리 전체가 클라이언트에서 재생성되며 첫 페인트가 통째로 낭비.",
      "layout effect는 DOM 커밋 후 브라우저가 그리기 전에 동기 실행되므로 두 번째 렌더까지 같은 프레임에 끝난다 → v0.34.x대에 lazy initializer로 잡았던 딥링크 플리커는 재발하지 않는다. `useEffect`(페인트 후)와 lazy init(페인트 전이지만 서버와 불일치) 사이의 정확한 중간 칸.",
      "`AppShell`(activeTab), `SkillSimulatorApp`(selectedChar)은 원래 mount `useEffect` 방식이라 mismatch는 없었으나 플리커가 있었음 — 같은 훅으로 통일. `useCraftingState` / `useCookingState` / `useBossesState` / `SkinsApp`(view)까지 6곳 적용.",
      "state 자체는 호출부의 `useState`로 남긴다. 훅이 setter를 반환하면 React Compiler가 안정된 setter로 인식하지 못해 기존 `useCallback(..., [])` 메모이제이션이 전부 깨진다(inferred dependency 에러).",
      "검증: headless Playwright로 각 탭 딥링크 진입 시 콘솔 에러 0 (dev + 정적 프로덕션 빌드 양쪽). rAF 프레임별 DOM 시그니처를 찍어 main 브랜치 dev 서버와 전환 시각 분포를 비교 → 플리커 재발 없음. 뒤로가기 / 탭 전환 시퀀스도 main과 동일.",
      "docs: `docs/ui.md` 공유 훅 목록에 `useUrlStateSync` + lazy initializer 금지 규칙 추가, `docs/mistakes.md`에 오답노트 추가.",
    ],
    changes: {
      ko: [
        "공유받은 링크나 검색 결과로 특정 카테고리·아이템·레시피에 바로 들어올 때 화면을 처음부터 다시 그리던 문제를 고쳤습니다. 첫 화면이 더 빠르게 뜹니다.",
      ],
      en: [
        "Fixed an issue where opening a shared link or search result that points straight to a category, item, or recipe caused the page to be re-rendered from scratch. The first screen now appears faster.",
      ],
    },
  },
  {
    version: "0.33.0",
    date: "2026-08-14",
    dev: [
      "feat(ads): Ezoic 광고 자리 연동 (#75). `AdSlot`(`src/components/ads/AdSlot.tsx`) — 상단 띠 `top`(placeholder 111 mid_content), 상세 시트 `sheet`(103 bottom_of_page), 데스크탑 좌우 레일 `rail-left/right`(107/108 sidebar_floating). 번호는 Ezoic 대시보드의 위치 유형과 1:1이라 임의 선택 금지 — 101~104를 임의로 썼다가 왼쪽 레일에 970×105 가로 배너가 와서 옆 컨텐츠와 겹쳤다.",
      "번호는 탭이 아니라 **자리 역할** 단위로 공유. 탭 8개가 `display:none`으로 동시에 마운트돼 있으므로 IntersectionObserver로 보이는 탭의 자리에만 placeholder div를 그려 문서 내 중복 id를 막는다. 판정: 교차하면 활성 / 안 교차해도 레이아웃 박스가 있으면 활성 유지(스크롤 이탈) / 박스 0이면 비활성(탭 숨김).",
      "요청 배칭 — 자리마다 개별 `showAds(id)`를 부르면 Ezoic이 진행 중 사이클에 들어온 호출을 흘려 그 자리가 조용히 빈 채 남는다. 같은 전환의 요청을 `showAds(...ids)` 한 번으로 묶음(디바운스 250ms, 해제만 쌓이면 900ms, 최대 대기 1.5s).",
      "요청 큐를 참조 수가 아니라 **번호를 쥔 주인 토큰**(`desiredOwner`/`shownOwner`) 단위로 비교. 상단 띠는 모든 탭이 같은 번호를 쓰므로 탭 전환 때 div가 교체되는데, 번호만 세면 아무 요청도 안 나가 Ezoic이 사라진 div에 광고를 든 채 남고 새 자리는 영영 비었다(레일까지 동반 사망).",
      "주인만 바뀌면 `destroy` 없이 `showAds`만 — `destroyPlaceholders(A)`가 지목하지 않은 다른 자리의 광고까지 비우는 것을 실브라우저에서 확인. 자리가 아예 사라질 때만 destroy하고, 그때는 살아 있는 나머지를 같은 배치에서 함께 재요청.",
      "CLS: 카드 껍데기(AD 라벨 + 상하 패딩 ≈27px)를 `filled`·`active`와 무관하게 상시 렌더하고, 예약 높이(`min-h-[100px]`)를 광고 도착 후에도 유지. 채워질 때만 껍데기를 붙이거나 채워지면 예약을 푸는 구현은 도착·활성화 순간마다 20~30px씩 밀렸다 — 위로 당기는 것도 CLS다.",
      "feat(ads): SEO 정적 페이지 10종(`src/components/seo/*Content.tsx`)에도 상단 띠 추가. 광고가 SPA 셸에만 있어 구글 검색에서 착지하는 item/food/boss/character/quest/skill-tree/browse/cookpot/목록 페이지에는 노출이 아예 발생하지 않았다. 히어로/h1 블록 바로 아래 배치(h1 위는 랜딩 최상단이 광고가 된다).",
      "`ezstandalone.config()`를 `layout.tsx`의 cmd 큐 생성 인라인 스크립트로 이동. Ezoic 본체가 head에서 async로 먼저 떠 자동 유닛(anchor·vignette·video)과 초기 쿠키 싱크를 시작하므로 첫 배치 직전은 늦다. 현재 beta에서만 `limitCookies: true`로 ID 싱크 픽셀 감소폭 측정 중.",
      "도착 판정은 소재 기준(iframe / 뱃지보다 큰 이미지 / 텍스트) — no-fill이어도 Ezoic이 18×18 자사 뱃지를 넣어 '자식 있으면 채워짐'으로 보면 텅 빈 회색 AD 카드가 그려졌다. 판정 자체는 rAF로 코얼레싱(mutation마다 동기 `getComputedStyle`·`innerText`·`getBoundingClientRect`는 리플로우 폭탄).",
      "fix(sw): `src/sw.template.js` fetch 핸들러 맨 앞에 same-origin 가드. 없으면 광고·분석 교차 출처 요청이 맨 아래 stale-while-revalidate로 흘러 SW 홉이 붙고 광고 응답이 캐시될 수 있었다(DevTools initiator가 `sw.js`로 찍힘).",
      "회귀 하네스 3종: `scripts/check-ad-slots.mjs`(탭 순회·카테고리→목록·시트), `check-ad-slots-stress.mjs`(연타·모바일·뒤로가기·왕복 20회·검색·자리 없는 탭), `check-ad-cls.mjs`(규격별 iframe을 직접 꽂아 자리 높이 변화 측정 + IO 스텁으로 비활성 높이 측정). Ezoic을 차단하고 동일 인터페이스의 가짜를 심어 '우리가 무엇을 요청하는지'만 결정적으로 검사한다 — 실제 광고는 세션·스로틀·무광고 대조군(`isEzoicUser`)에 따라 흔들려 판정 기준으로 못 쓴다.",
      "docs: `docs/ui.md`에 AdSlot 규칙(번호 배정, 배칭, 주인 토큰, CLS 불변식, `config()` 위치) 정리. `docs/mistakes.md`에 CLS 오답노트 — 조건부 렌더 경계가 둘 이상이면 모든 경계에서 높이를 재야 하고, 로컬 하네스가 통과해도 실브라우저로 한 번은 볼 것.",
    ],
    changes: {
      ko: [
        "사이트 운영 비용을 충당하기 위해 광고를 도입했습니다. 목록 첫 줄, 상세 화면 아래, 넓은 화면의 좌우 여백에 표시됩니다.",
        "광고가 늦게 도착해도 화면이 밀리지 않도록 자리를 미리 비워 둡니다.",
      ],
      en: [
        "Ads have been introduced to cover hosting costs. They appear at the top of lists, below detail views, and in the side margins on wide screens.",
        "Ad slots reserve their space up front, so content no longer shifts when an ad arrives.",
      ],
    },
  },
  {
    version: "0.32.0",
    date: "2026-08-11",
    dev: [
      "feat(feedback): 답변 작성자 구분 추가 (#71). `feedback.reply_author` (TEXT NOT NULL DEFAULT 'human') — `schema.sql` + `ensureColumns()` 양쪽에 넣어 신규/기존 DB 모두 커버. 기존 행은 ALTER 시점에 'human'으로 채워져 표시가 그대로 유지됨.",
      "feat(api): `PATCH /feedback`이 `replyAuthor`를 받아 답변과 한 세트로 저장. 알 수 없는 값은 `normalizeReplyAuthor()`가 'human'으로 정규화. 공개/관리자 목록 응답에도 `replyAuthor` 포함.",
      "feat(ui): `FeedbackBoard`에 `ReplyAuthorLabel` 추가 — `claude`면 WX-78 얼굴 아이콘 + \"Claude 답변\", 그 외엔 기존 \"개발자 답변\". 작성자 선택 UI는 두지 않고 화면 저장은 항상 `replyAuthor: \"human\"` 명시.",
      "docs: CLAUDE.md에 \"Feedback Replies\" 섹션 추가 (Claude가 답변하는 절차 — 토큰 확보 → PATCH 호출). docs/ui.md의 `AdminFeedbackSection` 항목을 실제 파일명 `FeedbackBoard`로 현행화.",
      "docs(ui): 캐릭터 이미지 사용 규칙 명문화 — 앱 UI는 `category-icons/characters/`(배경 투명 얼굴), 액자 포함 `characters/`는 SEO·OG 전용. 작게 줄이면 액자만 남아 뭉개짐.",
      "검증: 기존 DB 모양을 SQLite로 재현해 ALTER 후 기존 행이 'human'으로 채워지는 것과 신규 스키마 생성을 확인. 헤드리스로 라이트/다크 렌더 확인.",
    ],
    changes: {
      ko: [
        "피드백 답변에 작성자를 표시합니다. AI가 작성한 답변은 WX-78 아이콘과 함께 'Claude 답변'으로 구분되어 보입니다.",
      ],
      en: [
        "Feedback replies now show who wrote them. Replies written by AI appear as \"Reply from Claude\" with a WX-78 icon.",
      ],
    },
  },
  {
    version: "0.31.3",
    date: "2026-08-11",
    dev: [
      "fix(cookpot): 요리솥 재료 목록에 `forgetmelots_dried`가 2건 존재 (#69). `forgetmelots`의 `dryable: true`로 자동 생성되는 variant와 \"Dried-only ingredients\" 블록의 수동 등록이 겹침. base 쪽 `dryable` 플래그 제거로 해소.",
      "fix(cookpot): 데이터 중복 2건이 화면에서는 무한 증식으로 증폭. `IngredientPicker` 그리드가 `key={ing.id}`를 쓰는데 형제 key가 겹쳐 검색 필터 갱신마다 노드가 정리되지 않고 누적 — 헤드리스 재현으로 검색 6회 반복 시 3→5→7→9→11→13 확인.",
      "chore(cookpot): `cookpotIngredients` export 시점에 `dedupeById()` 가드 추가 (첫 등장만 유지, 개발 모드에서 중복 id 콘솔 경고). 재료 132 → 131건.",
      "docs(mistakes): 자동 생성 variant와 수동 등록의 ID 충돌 + 화면 증폭 메커니즘 기록.",
    ],
    changes: {
      ko: [
        "요리솥 재료 고르기에서 '말린 건망초'가 여러 개로 늘어나던 문제 수정. 기존 즐겨찾기는 그대로 유지됩니다.",
      ],
      en: [
        "Fixed 'Dried Forget-Me-Lots' multiplying in the cookpot ingredient picker. Existing favorites are unaffected.",
      ],
    },
  },
  {
    version: "0.31.2",
    date: "2026-07-19",
    dev: [
      "fix(stats): `/stats` 페이지가 프로덕션에서 crash (#62). `countryName()`이 `Intl.DisplayNames.of(code)`를 호출하는데 analytics API가 반환한 countries에 표준 ISO 3166-1이 아닌 `T1`(Tor 트래픽 태그) 코드가 섞여 있어 스펙대로 RangeError → 렌더 전체 죽음. try-catch로 감싸 예외 시 원 코드 그대로 반환.",
    ],
    changes: {
      ko: [
        "통계 페이지가 열리지 않던 문제 수정.",
      ],
      en: [
        "Fixed the Stats page failing to load.",
      ],
    },
  },
  {
    version: "0.31.1",
    date: "2026-07-14",
    dev: [
      "feat(pwa): legacy 웹클립 설치본 감지 재설치 안내 배너 `LegacyPwaNotice` (#61). 감지 시그니처: `navigator.standalone` + `screen.height-innerHeight>20` + `safe-area-inset-top>0` — #60 이전 iOS 26 설치본(하단 흰 띠)만 타게팅, 닫기 시 localStorage 영구 dismiss. iOS 26.5 시뮬레이터에서 WebClipStatusBarStyle legacy/default 치환으로 표시/미표시 양방향 검증.",
      "i18n: legacy_pwa_notice / notice_dismiss (ko/en). docs/ui.md 공유 컴포넌트 등록.",
    ],
    changes: {
      ko: [
        "이전에 홈 화면에 추가한 앱에서 화면 하단이 잘려 보이는 경우, 앱 안에서 재설치 안내를 표시합니다. 앱을 삭제 후 다시 추가하면 해결됩니다.",
      ],
      en: [
        "If the app was added to your Home Screen earlier and the bottom of the screen appears cut off, an in-app notice now guides you to remove and re-add the app to fix it.",
      ],
    },
  },
  {
    version: "0.31.0",
    date: "2026-07-14",
    dev: [
      "feat(ads): #58에서 임시 비활성화했던 Ezoic/CMP 스크립트 재활성화 (#60). Ezoic 승인 완료(7/8) — placement는 아직 없어 광고 렌더는 없음.",
      "refactor(shell): AppShell 뷰포트 전략 재설계 — body height 하이잭 → 앱 루트 `fixed inset-x-0 top-0 h-dvh` 컨테이너. 서드파티(CMP 등)가 body에 flow 요소를 삽입해도 앱 레이아웃 불변 (#58 대형 흰 공간의 구조적 해결). 문서 높이 CSS 100dvh 잠금 + 스크롤 (0,0) 핀 + 키보드 열림 시(innerHeight-vv.height>150px)만 vv px 오버라이드.",
      "fix(pwa): iOS 26 홈 화면 앱 하단 흰 띠 — `appleWebApp.statusBarStyle`을 black-translucent → default로. iOS 26 웹앱 셸이 black-translucent를 legacy 취급해 뷰포트를 (화면-상태바) 높이로 자르고 하단 62pt를 캔버스색 죽은 영역으로 노출. 웹클립 Info.plist의 `WebClipStatusBarStyle` 치환 실험(iOS 26.5 시뮬레이터)으로 원인·해법 검증. 기존 설치본은 설치 시점 스타일 박제라 무영향, 신규/재설치부터 적용.",
      "docs: mistakes.md에 디버깅 프로세스 오답노트(증상 동일≠원인 동일, A/B 격리 우선, 시뮬레이터 재현 전환 기준) 추가.",
    ],
    changes: {
      ko: [
        "**iOS에서 화면 하단이 잘리고 흰 공간이 남던 버그를 수정했습니다.** 홈 화면에 추가한 앱에서 증상이 남아 있다면 앱을 삭제 후 다시 추가해 주세요.",
        "광고 파트너(Ezoic) 연동을 다시 활성화했습니다. 광고는 아직 표시되지 않습니다.",
      ],
      en: [
        "**Fixed a bug on iOS where the bottom of the screen was cut off with leftover blank space.** If you still see it in the Home Screen app, please remove and re-add the app.",
        "Re-enabled our advertising partner (Ezoic) integration. No ads are shown yet.",
      ],
    },
  },
  {
    version: "0.30.2",
    date: "2026-07-04",
    dev: [
      "chore(ads): Ezoic/CMP 스크립트 임시 비활성화 (#58). `src/app/layout.tsx` 헤드의 gatekeeperconsent CMP 2종 + `ezojs sa.min.js` + `ezstandalone` init + `ezoicanalytics.js` 다섯 개를 JSX 주석으로 묶음.",
      "원인: iOS Safari에서 CMP JS가 body 높이 계산에 영향을 주고 AppShell의 `visualViewport.height` 하이잭(iOS 키보드 대응)과 충돌 → 크래프팅 탭 카테고리 그리드 하단이 잘리고 큰 흰 공간이 남는 증상. 사용자 스크린샷 + 베타 검증으로 원인 확정.",
      "후속: 별도 이슈에서 CMP 로드 후 `visualViewport` 이벤트 재구독 훅을 붙여 안전하게 재통합 예정. 광고 심사(#55)는 그동안 일시 중단.",
    ],
    changes: {
      ko: [
        "제작 탭에서 카테고리 카드 하단이 잘리고 큰 빈 공간이 남는 문제 임시 조치.",
      ],
      en: [
        "Temporary fix for the Crafting tab where category cards were being clipped at the bottom with a large empty gap below.",
      ],
    },
  },
  {
    version: "0.30.1",
    date: "2026-07-02",
    dev: [
      "feat(privacy): Ezoic 고지문 주입 앵커 추가 (#57). `LegalDoc`에 선택적 `children` 슬롯(본문 섹션 뒤 렌더), privacy 페이지에 `<span id=\"ezoic-privacy-policy-embed\">` — Ezoic JS가 파트너·쿠키 목록 고지문을 이 위치에 자동 주입.",
      "Ezoic 대시보드 설정: Consent Geo(Country=South Korea), Privacy Policy URL(https://www.dstcraft.com/privacy) 등록. docs/ui.md에 LegalDoc children·FooterLegalLinks About 링크 반영.",
    ],
    changes: {
      ko: [
        "개인정보처리방침 하단에 광고 파트너(Ezoic)의 상세 고지문(파트너·쿠키 목록)이 자동으로 표시됩니다.",
      ],
      en: [
        "The Privacy Policy now automatically shows the advertising partner's (Ezoic) detailed disclosures, including partner and cookie lists, at the bottom of the page.",
      ],
    },
  },
  {
    version: "0.30.0",
    date: "2026-07-02",
    dev: [
      "feat(about): `/about` 소개 페이지 신설 (#56). `\"use client\"` + `useSettings().resolvedLocale`로 ko/en 분기. 사이트 목적·운영자 소개(실명 김지환·개발자 배경 스토리)·데이터 출처/정확성·저작권/출처·제작 동기 블록. 운영자 프로필 사진(원형 아바타) 포함.",
      "feat(privacy): 개인정보처리방침에 Ezoic 광고 조항 추가 (ko/en). 2번 쿠키 섹션에 Ezoic 광고 서빙·CMP 동의 배너 고지, 3번 제3자 서비스에 Ezoic 항목(IP·기기·쿠키 처리 + Ezoic privacy 링크). 기존 '향후 광고' 문구를 현재형으로 교체. Ezoic 반려(2026-07-01) 1차 대응.",
      "feat: `FooterLegalLinks`에 About 링크 추가, `i18n.ts`에 `about` 키(ko/en).",
      "fix(about): `OwnerPhoto` — next/image `onError`가 static export 하이드레이션 전 404를 못 잡아 fallback이 안 뜨던 문제를, 마운트 시 `img.complete && naturalWidth===0` 재확인으로 이니셜 fallback 보장.",
      "asset: `public/images/about-owner.jpg` (얼굴 중심 400x400 크롭).",
    ],
    changes: {
      ko: [
        "**소개(About) 페이지 추가** — 하단 푸터에서 열 수 있습니다. 이 사이트가 무엇인지, 누가 만들고 운영하는지, 데이터를 어디서 가져와 어떻게 정확성을 유지하는지 안내합니다.",
        "개인정보처리방침에 **광고 파트너(Ezoic) 관련 안내**를 추가했습니다 — 광고·쿠키 사용과 동의(CMP) 방식을 투명하게 밝힙니다.",
      ],
      en: [
        "**Added an About page** — accessible from the footer. It explains what this site is, who builds and runs it, and where the data comes from and how its accuracy is maintained.",
        "Added **advertising partner (Ezoic) disclosures** to the Privacy Policy — transparently covering ad/cookie use and how consent (CMP) works.",
      ],
    },
  },
  {
    version: "0.29.1",
    date: "2026-07-01",
    dev: [
      "feat(ads): Ezoic 심사용 JS 통합 (#55). `src/app/layout.tsx` `<head>` 최상단에 gatekeeper CMP 2종(privacy, data-cfasync=false) + ezojs sa.min.js(async) + ezstandalone 초기화 + ezoicanalytics 스크립트. Ezoic이 사이트를 인식·심사하도록 연동.",
      "nginx common conf에 `location = /ads.txt` → 301 `srv.adstxtmanager.com/19390/dstcraft.com` (managed ads.txt). nginx 수동 reload 필요.",
      "광고 placement(Step 3) 미포함 → 광고 렌더 안 됨. Klei 저작권 문의(#128018) OK + Ezoic 승인 후 placement 추가로 광고 ON 예정. 현재는 심사 파이프라인만 작동(방문자 노출 변화 없음).",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.29.0",
    date: "2026-07-01",
    dev: [
      "feat(legal): `/privacy`(개인정보처리방침)·`/terms`(이용약관) 페이지 신설 (#54). `\"use client\"` + `useSettings().resolvedLocale`로 ko/en 콘텐츠 분기.",
      "공통화: 두 페이지의 렌더 레이아웃을 `src/components/ui/LegalDoc.tsx`(BackToHome + max-w-2xl 본문 + 섹션 리스트, `LegalDocContent` 타입)로 추출. 페이지는 locale별 콘텐츠 객체만 보유.",
      "feat: `FooterLegalLinks`(client) 컴포넌트 → `crafting/Footer.tsx`에 개인정보처리방침·이용약관 링크 노출. `i18n.ts`에 `privacy_policy`/`terms_of_service` 키(ko/en) 추가.",
      "privacy 내용은 실제 수집 항목 기반: analytics(IP·국가·User-Agent·device·OS·referrer·페이지뷰), Google 로그인 email, favorites/skills_builds, feedback(IP·국가), 로컬스토리지. 제3자(Google Identity/Cloudflare/Ko-fi/향후 광고) + 쿠키 고지.",
      "terms: 비영리 팬사이트 성격, 게임 콘텐츠 Klei Entertainment 저작권 귀속, 위키 이미지 CC BY-SA 출처, 면책·이용자 의무.",
      "docs/ui.md에 LegalDoc·FooterLegalLinks 공유 컴포넌트 등록.",
    ],
    changes: {
      ko: [
        "**개인정보처리방침·이용약관 페이지 추가** — 하단 푸터에서 언제든 열 수 있습니다. 수집하는 정보(방문 통계·로그인 이메일 등)와 이용 목적, 문의처를 투명하게 안내합니다.",
        "이용약관에 이 사이트가 Klei Entertainment 비공식 팬 가이드이며 게임 콘텐츠 저작권이 Klei에 있음을 명시했습니다.",
      ],
      en: [
        "**Added Privacy Policy and Terms of Service pages** — accessible anytime from the footer. They transparently explain what data is collected (visit analytics, sign-in email, etc.), how it's used, and how to contact us.",
        "The Terms clarify that this is an unofficial fan guide not affiliated with Klei Entertainment, and that game content is copyright Klei.",
      ],
    },
  },
  {
    version: "0.28.0",
    date: "2026-06-30",
    dev: [
      "feat: 게임 빌드 23206828 → 23922378 동기화 (#53). From Beyond — Cursed Confrontation Part 1 + Midsummer Cawnival 반영. scrapbook-stats / raw-foods / skins converter 일괄 재실행, game-version.ts buildid 갱신.",
      "fix(scripts): extract-skin-icons.py 재인코딩 노이즈 제거. PNG optimize 인코딩이 비결정적이라 매 sync마다 957개 픽셀-동일 가짜 diff가 생기던 문제를, stem당 최종 crop만 메모리에 모아 픽셀 동일 시 미저장하도록 수정 (985 icons, 0 written). 같은 stem 다중 저장 시 비교 기준이 원본이 아니게 되는 함정도 회피.",
      "feat(crafting): 제작 카탈로그(items.ts)에 신규 19종 추가 — Fumarole 열 도구 7(열성 도끼/발열 곡괭이/고열 망치/작열 삽/가열 괭이/석탄/방열 연고), 성소(Vault) 3(이동의 보주 조각/수호탑 키트/고대의 수호탑 조각상), WX-78 그림자 드론 2(자동 회수기/약점 탐색기), 카니발 7(빨강 미스터리 박스/미니 놀이기구 2/미니골프 키트 4).",
      "feat(data): 신규 재료 5종(열샘·이동의 보주·수호탑 조각 3) + game-items 아이콘 24개를 게임 images.zip 인벤토리 아틀라스에서 KTEX 추출. ko.po 기반 한국어 번역(카니발은 게임 미번역 → 영문 fallback).",
      "feat(crafting): vault_refiner(성소 대장간) CraftingStation 신규 추가 (types/i18n/stationImages/locales). station 아이콘은 wiki.gg에서.",
      "feat(search): itemMatchesQuery에 item.id 부분일치 추가(코드 검색) + Vault 콘텐츠 별칭(성소/sanctum/볼트/vault).",
      "제작 카탈로그·WX-78 회로 데이터가 sync 밖 수작업이란 점 docs/mistakes.md 기록. WX-78 회로/현황·스킬트리는 verify 결과 최신 빌드와 일치 확인(업데이트 불필요).",
    ],
    changes: {
      ko: [
        "**From Beyond 신규 제작 아이템 추가** — 성소(Sanctum) 콘텐츠(이동의 보주 조각·수호탑 키트·고대의 수호탑 조각상), Fumarole 열 도구(열성 도끼·발열 곡괭이·고열 망치·작열 삽·가열 괭이 등), WX-78 그림자 드론(자동 회수기·약점 탐색기)을 제작 탭에서 볼 수 있습니다.",
        "여름 축제(Midsummer Cawnival) 제작품 추가 — 빨강 미스터리 박스, 미니 놀이기구, 미니골프 키트.",
        "검색 개선 — 아이템 코드(예: fumaroleaxe)로도 검색되고, \"성소\"·\"볼트\"로 성소(Vault) 아이템을 찾을 수 있습니다.",
        "최신 게임 빌드(23922378) 데이터 동기화 — 아이템 스펙·스킨 갱신.",
      ],
      en: [
        "**New craftables from the From Beyond update** — Sanctum content (Portation Orb Fragment, Guard Tower Kit, Ancient Guard Tower Figure), Fumarole heat tools (Ardent Axe, Pyretic Pickaxe, Hotheaded Hammer, Searing Shovel, Heated Garden Hoe, and more), and WX-78 shadow drones (Auto-Grabber, Exploiterator) now appear in the Crafting tab.",
        "Added Midsummer Cawnival craftables — Red Mystery Box, mini rides, and mini-golf kits.",
        "Search improvements — find items by their code (e.g. fumaroleaxe), and look up Sanctum/Vault items by typing \"vault\".",
        "Synced to the latest game build (23922378) — item stats and skins updated.",
      ],
    },
  },
  {
    version: "0.27.0",
    date: "2026-06-23",
    dev: [
      "feat(skins): 스킨 탭 신규 추가 (#50). 1단계(인벤토리 아이콘) + 2단계(캐릭터 본체 풀바디)까지 묶어서 릴리즈. 총 18 캐릭터 / 1300+ 스킨 entry / 961 인벤토리 아이콘 + 529 본체 이미지.",

      "Phase 1 — 인벤토리 아이콘 추출 파이프라인: 게임 `databundles/images.zip`의 KTEX(DXT5) 인벤토리 아틀라스를 Pillow만 의존하는 파이썬으로 디코드. `scripts/extract-skin-icons.py`가 `inventoryimages{1..4}.tex/.xml` 4장에서 `prefabskins.lua`의 skin_id 집합으로 필터링된 961 PNG를 `public/images/skins/`에 추출. 외부 ktools 의존 없음. level3 변형은 base 이름으로 저장.",
      "Phase 1 — 메타데이터: `scripts/extract-skins.py`가 `prefabs/skinprefabs.lua` (CreatePrefabSkin) + `skin_strings.lua` (영문 names/quotes) + ko.po (`STRINGS.SKIN_NAMES`/`SKIN_QUOTES` 약 3,900건) + `skin_set_info.lua` 조인 → `src/data/skins.ts` 자동 생성. SkinEntry 인터페이스에 character/body_image/body_panels 필드 포함.",
      "Phase 1 — 캐릭터 매핑 게임 소스 기반 (recipes.lua): 기존엔 위키+개발자 지식으로 EXCLUSIVE_ITEMS 룩업을 하드코딩했는데 부정확. `recipes.lua`의 `builder_tag` (22종, e.g. pyromaniac=Willow, bookbuilder=Wickerbottom) + `builder_skill` (walter_ammo_* 등)로 일원화. 구식 `Recipe(...)` 위치 인자 형식도 인식. 결과적으로 257 prefab → 캐릭터 매핑 자동 추출, 13 캐릭터 분류. nightsword/armor_sanity 등 부정확했던 매핑 정정 (Maxwell 전용 아님).",

      "Phase 2 — wiki.gg 풀바디 이미지: `scripts/download-body-skins.py`가 dontstarve.wiki.gg의 18 캐릭터 갤러리 페이지에서 in_game.png 썸네일을 받아 `public/images/skins-body/`에 저장. curl 기반, rate-limited(0.5s), idempotent (이미 받은 파일 스킵). 529 PNG / 16MB. User-Agent에 출처 명시.",
      "Phase 2 — 매칭: `extract-skins.py`가 SKIN_NAMES 영문값 → wiki 파일명 패턴 변환으로 자동 매칭. `_none`/`_d`/`_p` 변형은 parent skin 이미지로 fallback. 매칭률 18 캐릭터 모두 80~85%. 결과: body_image 363건 필드 부착, 499 캐릭터 스킨 분류.",
      "Phase 2 — `body_panels` 자동 측정: wiki in_game.png는 캐릭터마다 가로로 2~3 포즈가 나란히 들어있어서 PIL로 가로/세로 비율 측정 → round(w/h)로 패널 수 추정. 315 스킨 2-panel / 48 스킨 3-panel.",
      "sync-game-data.sh: extract-skin-icons + download-body-skins + extract-skins 3단계 통합. 게임 buildid 변경 시 자동 재생성.",

      "UI — 3-depth 네비게이션 (BossesApp 패턴 그대로):\n  1단계 홈 = 카테고리 그리드(전체/최근/캐릭터 타일/모자/방어구/무기/지팡이/도구/부적·장신구/가방/비팔로/기타/본체 의상)\n  2단계 캐릭터 목록 = 18 캐릭터 그리드 (스킬 탭과 동일한 portrait 이미지 사용: `/images/category-icons/characters/<key>.png`)\n  3단계 리스트 = 그 카테고리/캐릭터의 스킨들 + 우상단 정렬 드롭다운",
      "UI — view 상태 URL 동기화 (`?tab=skins&view=characters` / `&cat=<id>`)로 시스템 백버튼이 한 depth씩 거꾸로 가게. pushState/popstate/replaceState 처리.",
      "UI — TabScrollArea 공용 컴포넌트로 통합. 외곽 wrapper + 스크롤 영역 + Footer를 한 번만 마운트해서 view 전환 시 Footer 깜빡임 + SupportPill 리셋 해결 (`docs/ui.md` 규정 준수).",
      "UI — SkinBreadcrumb (3 depth: 스킨 > 캐릭터 > 위그프리드 또는 스킨 > 모자), SkinCard (BossCard 스타일), SkinDetail (DetailPanel 내부 풀바디 + 메타 + 인용구 + 세트 + 태그).",
      "UI — 정렬 드롭다운: 희귀도순(기본) / 이름순 / 최신순(release_group ↓) / 오래된순. 희귀도 기본 정렬은 (희귀도 → 종류 → 이름) 묶음으로 본체/모자 혼재 완화.",

      "i18n: 스킨 탭 라벨, 희귀도 17종 (Common~HeirloomElegant), rarity modifier (Woven/CharacterModifier/Inspired/Lustrous), 종류 카테고리 (모자/방어구/무기 등 10종 + 본체 의상), 정렬 옵션 한/영 추가.",
      "src/components/AppShell.tsx: `tab_skins` 탭 항목 추가 (`?tab=skins`).",
    ],
    changes: {
      ko: [
        "**스킨 탭 신설** — 18 캐릭터의 본체 의상(약 360종)과 모자·방어구·무기·지팡이·부적·장신구·가방 등 인벤토리 스킨(약 960종)을 함께 볼 수 있습니다.",
        "3단계 탐색: 홈에서 종류(모자/방어구/무기 등) 또는 \"캐릭터\" 누르기 → 캐릭터 누르면 18명 목록 → 캐릭터/종류 선택하면 그 스킨들이 쭉.",
        "정렬: 희귀도순 / 이름순 / 출시 최신순·오래된순. 클릭하면 풀바디 이미지 + 인게임 인용구 + 희귀도 + 세트·태그 상세.",
        "캐릭터 본체 이미지는 [dontstarve.wiki.gg](https://dontstarve.wiki.gg/) 갤러리에서 받아옵니다 (CC BY-SA). 모자·무기 같은 아이템 스킨은 게임 데이터에서 직접 추출.",
        "다른 탭(보스/제작 등)과 동일한 카테고리 그리드 → 리스트 → 상세 패턴. 시스템 뒤로가기로 한 단계씩 거슬러 갑니다.",
      ],
      en: [
        "**New Skins tab** — browse ~360 character body outfits across 18 survivors plus ~960 item skins (hats, armor, weapons, staves, amulets, canes, backpacks, etc.) in one place.",
        "Three-level navigation: pick a kind (hats / armor / weapons / …) or the Characters tile on the home grid → tap a character → see all skins for that character or kind.",
        "Sort by rarity / name / newest / oldest. Tap a skin for the full-body image, in-game quote, rarity, set membership, and tags.",
        "Character body images come from [dontstarve.wiki.gg](https://dontstarve.wiki.gg/) (CC BY-SA). Item icons are extracted directly from the game's KTEX atlases.",
        "Same category grid → list → detail pattern as the Bosses / Crafting tabs. System back button steps through the navigation depth.",
      ],
    },
  },
  {
    version: "0.26.11",
    date: "2026-06-13",
    dev: [
      "fix(data): 인게임 strings.lua + ko.po와 어긋난 보스/아이템 이름 13건 보정 (#49). FR 사용자 피드백(\"Don't translate from Chinese, get the real English names\") 계기로 NAMES 전수조사.",
      "bosses.ts: warg `Warg→Varg`, mutateddeerclops `Crystalline Deerclops→Crystal Deerclops` / `수정→수정체`, mutatedbearger `무장→무장한`, alterguardian_phase1_lunarrift `Celestial Retinue→Celestial Revenant`.",
      "game-items-db.ts: chesspiece_moon_builder/sketch 깨진 값(`\\`) → `\"Moon\" Figure`/`\"달\" 조각상` 등, wx78_drone_zap_remote `Zaptrocuter→Zaptrocuter Controller`/`찌릿콥터→찌릿콥터 컨트롤러`, wx78module_light `조명 회로→발광 회로`, mutated 조각상 ko 표기(`무장한`/`수정체`) 정정.",
      "out of scope: `eyeofterror`(Klei 내부 strings.lua가 `Eye Of Terror`/`Eye of Terror` 혼용 — 손대지 않음).",
    ],
    changes: {
      ko: [
        "여러 보스/아이템의 영문/한글 이름을 인게임 공식 표기로 보정. 예: Warg→Varg, Crystalline Deerclops→Crystal Deerclops, 수정→수정체 외눈사슴, 발광 회로, 찌릿콥터 컨트롤러 등.",
        "달 체스말 조각상 2종(Moon Figure / Moon Figure Sketch) 이름이 빈 값으로 표시되던 데이터 손상 수정.",
      ],
      en: [
        "Corrected several boss/item names to match the in-game official strings (e.g. Warg→Varg, Crystalline Deerclops→Crystal Deerclops, Zaptrocuter Controller, Illumination Circuit, Celestial Revenant).",
        "Fixed broken data where the two \"Moon\" Figure items had empty names.",
      ],
    },
  },
  {
    version: "0.26.10",
    date: "2026-06-10",
    dev: [
      "feat(bosses): `BossCombatStats`(`BossesApp.tsx:544`)에 진영(alignment) 뱃지 표시 — `shadow_aligned`/`lunar_aligned`가 `scrapbookStats`에 이미 있었지만 보스탭에선 누락돼 있었음 (#48). 제작탭 `ItemStatsPanel`과 동일 스타일·라벨 사용. early-return 가드는 `!health && !damage && !hasAlignment`로 확장해 alignment-only 항목도 통과.",
      "fix(i18n): 달 진영 한글 라벨을 인게임 ko.po 기준으로 보정 — `월광 진영` → `달 진영` (`STRINGS.SCRAPBOOK.NOTE_LUNAR_ALIGNED`). 제작탭/보스탭 모두.",
      "refactor(item-stats): 진영 뱃지 색상 변경 — Shadow 보라 → zinc(회색), Lunar 하늘 → emerald. 인게임 분위기 및 사용자 피드백 반영.",
      "fix(bosses): `BOSS_SCRAPBOOK_MAP`에 `twinsofterror → twinofterror1` 매핑 추가. 인게임 `eyeofterror.lua:595,665`에서 TWIN1/TWIN2 모두 `inst:AddTag(\"shadow_aligned\")` 명시(스크랩북엔 `twinofterror1/2`로 분리 등록)이라 매핑이 없어 진영 누락. 위그프리드 진영 보너스 실제 적용 대상.",
      "출처: FR 사용자 피드백 (\"Add alignment for mobs?\", 2026-06-10) + 한국 사용자 색/번역 + minotaur/twinsofterror 크로스체크 피드백. 31개 보스 prefab AddTag 전수조사 결과 모두 일치(twinsofterror 매핑 누락 제외).",
    ],
    changes: {
      ko: [
        "보스/몹 상세에서 그림자 진영 / 달 진영 뱃지가 표시됩니다 (제작탭과 동일한 표기).",
        "진영 뱃지 색상을 인게임 분위기에 맞게 회색(그림자) / 에메랄드(달)로 변경. 한글 라벨도 인게임 표기(`달 진영`)로 맞춤.",
        "공포의 쌍둥이(Twins of Terror) 그림자 진영 누락 수정.",
      ],
      en: [
        "Boss/mob detail panels now show Shadow Aligned / Lunar Aligned badges (same as the crafting tab).",
        "Badge colors updated to gray (Shadow) / emerald (Lunar) to better match the in-game tone.",
        "Fixed missing Shadow Aligned tag for Twins of Terror.",
      ],
    },
  },
  {
    version: "0.26.9",
    date: "2026-06-02",
    dev: [
      "fix(scrapbook): convert-scrapbook.py가 `weapondamage` 문자열 범위(예: \"59-89\")를 누락하던 버그 수정 (#47). `NUMERIC_FIELDS`에는 들어있었지만 `isinstance(_, (int, float))` 가드로 인해 string 값이 드롭됨.",
      "feat(scrapbook): 클레이가 `scrapbookdata.lua`에 \"min-max\" 문자열로 박아둔 `weapondamage`를 분해해 `weapondamage`(min, number) + `weapondamage_max`(number)로 구조화. 출처는 각 prefab의 `inst.scrapbook_weapondamage = {min, max}` 테이블 (예: `spear_wathgrithr.lua:465`). 6개 무기 적용: spear_wathgrithr_lightning(59~89), _charged(59~89), trident(51~76), slingshot(17~68), rabbitkingspear(51~71), voidcloth_boomerang(5~27).",
      "feat(item-stats): `ItemStatsPanel`에 조건부 최대 피해 행 추가. 기본 피해 메인 + 조건 라벨(`젖은 적에게`/`바다 생물에게`/`토끼인간에게`/`최강 탄약`/`최대 거리`)이 별도 행으로 보임. 조건 매핑은 `WEAPON_CONDITION_LABELS` 상수 (코드 측 closed set — game-data가 조건 자체를 들고 있지 않아 prefab/tuning 읽고 직접 매핑).",
      "chore(data): scrapbook-stats.ts 재생성 — 위 6건 외 wx78_module_* 22건 영문 specialinfo 문구 game build 갱신 반영 (\"Alpha Circuits Tinkering\" → \"Alpha Circuit Tinkering\" 단수형 환원).",
    ],
    changes: {
      ko: [
        "위그프리드 천둥창·삼지창·새총·토끼왕창·까매랑 등 6개 무기 상세에서 누락돼 있던 데미지가 표시됨.",
        "범위형 데미지를 기본값 + 조건부 최대치(예: \"공격력 59\" + \"젖은 적에게 89\")로 분해 표기. 인게임 스크랩북의 \"59-89\" 같은 모호한 표기를 조건별로 풀어 보여줍니다.",
      ],
      en: [
        "Damage values for six weapons (Battle Spear/Lightning Spear, Trident, Slingshot, Rabbit King Spear, Gloomerang, etc.) now show in the detail panel.",
        "Range damage is now split into base + conditional max (e.g. \"Damage 59\" + \"vs wet target 89\"), replacing the in-game scrapbook's opaque \"59-89\" style.",
      ],
    },
  },
  {
    version: "0.26.8",
    date: "2026-05-23",
    dev: [
      "feat(crafting): 제작 상세 패널에서 재료 슬롯을 누르면 그 재료가 검색 태그로 추가되고 현재 상세가 닫혀, 검색 결과 그리드에 그 재료를 쓰는 모든 제작품이 표시됨 (#44). 카테고리/스테이션 칩 클릭과 동일한 패턴 — `CraftingApp.handleMaterialClick`이 `useSearch.addSearchTag({type:'material'})` + `setItem(null)` 호출.",
      "feat(crafting): 채집/드롭 재료(부싯돌·잔가지·돌 등) 슬롯도 클릭 가능해짐 — 이전엔 craftable-as-item인 재료(작업대·만능 리모컨 등)만 클릭됐음. `MaterialSlot.onMaterialClick` 시그니처를 `(item: CraftingItem) => void` → `(materialId: string) => void`로 단순화.",
      "docs(terminology): `재료 슬롯` 항목을 새 동작 반영해 갱신.",
      "히스토리: 첫 시도(#44 1차 커밋)에서 ItemDetail에 별도 'Used in' 섹션 + raw material → 합성 CraftingItem fallback을 추가했으나, 피드백(\"상세페널 말고 검색함거처럼\") 반영해 검색 태그 추가 방식으로 전환. 합성 fallback / 미사용 헬퍼 등은 모두 제거.",
    ],
    changes: {
      ko: [
        "제작법 상세에서 재료 아이콘을 누르면 그 재료를 쓰는 모든 제작법이 검색 결과로 보임 — 역방향 레시피 탐색. 부싯돌·잔가지처럼 채집해서 얻는 재료도 클릭 가능.",
      ],
      en: [
        "In the crafting detail panel, tap a material icon to see every recipe that uses it as an ingredient — reverse recipe lookup. Gathered materials like Flint and Twigs are now clickable too.",
      ],
    },
  },
  {
    version: "0.26.7",
    date: "2026-05-21",
    dev: [
      "feat(seo): IndexNow 연동 (#41) — `public/<key>.txt` 키 파일 + `scripts/indexnow-ping.py` 추가. `sitemap.xml`의 전체 URL(약 2,200개)을 IndexNow API(`api.indexnow.org`)에 POST해 Bing·Yandex·Naver·Seznam의 즉시 색인을 유도. `deploy-frontend.sh`가 prod 배포 symlink swap 직후 호출하며 best-effort(ping 실패해도 배포는 성공 처리), beta 배포에서는 실행하지 않음.",
      "chore(seo): Bing Webmaster에 중복 등록돼 있던 `http://` 사이트맵 항목 제거 — `https://www.dstcraft.com/sitemap.xml` 단일 항목만 유지.",
    ],
    changes: {
      ko: [
        "콘텐츠 변경 시 Bing 등 검색엔진에 즉시 알리는 IndexNow를 연동. 게임 데이터 갱신이 검색 결과에 더 빠르게 반영됩니다.",
      ],
      en: [
        "Integrated IndexNow to instantly notify Bing and other search engines of content changes, so game-data updates show up in search results faster.",
      ],
    },
  },
  {
    version: "0.26.6",
    date: "2026-05-20",
    dev: [
      "fix(skill-tree): 위노나 스킬트리 잠금 6개를 인게임 `lock_open`과 일치시킴 (#40) — 찰리·와그스태프 트리(악몽 발전기·계몽 발G.E.M.기 등 4갈래) 진입 스킬이 클릭되지 않던 문제. `winona.ts`의 `winona_midshelf_lock` / `winona_portable_structures_lock` / `winona_shadow_3_lock` / `winona_lunar_3_lock` / `winona_charlie_2_lock` / `winona_wagstaff_2_lock`가 인게임 자동 평가(`CountTags` / `activatedskills[X] AND NOT activatedskills[Y]`)와 달리 `manual` 타입으로 들어가 있어 사용자가 잠금 아이콘을 직접 눌러야만 해제됐고, 일부 `charlie_2_lock`(\"급속충전 시 해금\") / `wagstaff_2_lock`(\"와그스태프 협력 시 해금\") 같은 desc는 ko.po 정문구와 다르게 임의 작성돼 있었음.",
      "feat(skill-tree types): `LockCondition`에 `compound` 타입 추가 — `required_skills` + `excluded_skills` + `tag_counts: { tags: string[]; count }` (다중 태그 합산 카운트). 인게임 `lock_open` 함수 본문에 흔한 `skill X 활성 AND skill Y 미활성 AND 태그 합계 ≥ N` 패턴을 무손실로 표현. `isLockSatisfied` 로직 두 군데(`use-skill-tree.ts`, `SkillTreeView.tsx`) 동일하게 처리.",
      "fix(verify-skill-trees): TS 파서 regex 버그 수정 — `lockType: { ..., tag_counts: { tags: [...] } }`처럼 nested한 `tags:` 키가 외부 노드 `tags:`보다 먼저 매칭돼 위노나 lock 노드에서 거짓 양성. `lockType` 본문을 잘라낸 뒤 top-level 필드 스캔하도록 수정.",
      "docs(mistakes): \"복합 lock_open을 manual fallback으로 우회 — 자동 해제 끊김\" 사례 기록 (#40).",
    ],
    changes: {
      ko: [
        "위노나 스킬트리에서 찰리·와그스태프 가지(악몽 발전기·계몽 발G.E.M.기 포함 4갈래)가 인게임처럼 자동으로 해금되도록 수정. 이전엔 잠금 아이콘을 직접 눌러야 했고 일부 잠금 설명도 인게임과 달랐음.",
      ],
      en: [
        "Fixed Winona's skill tree so the Charlie and Wagstaff branches (Nightmare Generator, Enlightened G.E.M.erator, etc. — all four entry skills) unlock automatically as in-game. Previously you had to click the lock icons manually, and a couple of lock descriptions didn't match the in-game text.",
      ],
    },
  },
  {
    version: "0.26.5",
    date: "2026-05-14",
    dev: [
      "chore(data): 게임 데이터 동기화 자동화 — `scripts/sync-game-data.sh` 추가, `~/dst-game-snapshot/` 로컬 git 레포로 buildid별 `scripts/` + `ko.po` 스냅샷 추적. buildid 비교로 변경 없으면 no-op, 다르면 unzip → 스냅샷 커밋 → convert-scrapbook / extract-raw-foods / verify-skill-trees 일괄 실행 → `src/data/game-version.ts` 자동 갱신 (#39).",
      "chore(data): 최신 빌드 23206828 (2026-05-13 KST hotfix) 반영 — `src/data/scrapbook-stats.ts`의 wx78_module_* specialinfo 22건 문구 정정 (\"Alpha/Beta/Gamma Circuit Tinkering\" → \"... Circuits Tinkering\" 복수형 통일, armor 항목 마침표 보정). 인게임 텍스트 갱신만 반영하므로 데이터 구조/스키마 변경 없음. raw-foods.ts·skill-tree 데이터에는 변동 없음.",
      "docs(claude): CLAUDE.md에 통합 sync 파이프라인 안내 추가, 기존 Item Stats/Raw Foods 개별 절차는 단축 표기로 정리.",
    ],
    changes: {
      ko: [
        "게임 데이터를 최신 hotfix(2026-05-13)로 동기화. WX-78 회로 모듈 22개의 영문 설명 문구가 인게임 최신 표기와 일치하도록 갱신됨.",
      ],
      en: [
        "Synced game data to the latest hotfix (2026-05-13). 22 WX-78 circuit module English descriptions now match the in-game wording from this build.",
      ],
    },
  },
  {
    version: "0.26.4",
    date: "2026-05-14",
    dev: [
      "fix(seo): FAQPage JSON-LD 중복 출력 제거 (#37) — server component가 `<script type=\"application/ld+json\" dangerouslySetInnerHTML={...}>` 패턴을 쓰면 React 18+ RSC stream에 props도 escape된 형태(`\\\"@type\\\":\\\"FAQPage\\\"`)로 한 번 더 직렬화돼 GSC가 같은 schema를 두 번으로 카운트. 정상 `<script type=\"application/ld+json\">` 태그는 1개지만 RSC payload 안의 escape 문자열까지 합쳐 \"FAQPage 입력란 중복\" critical 오류로 27 페이지의 리치 결과 차단. `src/components/seo/JsonLd.tsx` 헬퍼(`<script>` children 패턴 + `suppressHydrationWarning`) 신설 후 layout/homepage(en+ko)/각 detail page(Character/Boss/Quest/Item/SkillTree/Food/Cookpot) 8곳 통일.",
      "fix(seo): Recipe schema critical 오류 정정 — Food 페이지 Recipe JSON-LD에 `recipeYield`(필수, GSC \"recipeYield 입력란 누락\" 10페이지 critical 오류) + `prepTime`/`recipeCuisine`/`recipeInstructions`(GSC 권장 17페이지 풍부도 개선) 추가. `recipeInstructions`는 ko/en 각각 3단계 HowToStep(재료 투입 → 조리 → 효과 확인 + health/hunger/sanity 수치)으로 구조화.",
      "refactor(seo): 사이트 전체 JSON-LD 출력 경로를 `<JsonLd data={...}>` 단일 컴포넌트로 통일 — 향후 schema 추가 시 import 한 줄로 일관 패턴.",
      "근거: Google Search Console 전수 진단 — 색인 거부 855개 중 692개 실질 문제 분석, FAQ 54건/Recipe 10건 critical 오류 직접 확인. food/figatoni, ko/skill-tree/wigfrid, item/voidcloth-umbrella 등 빌드 결과 HTML에서 `<script type=\"application/ld+json\">` 태그 카운트로 fix 검증(@type별 정확히 1개씩).",
    ],
    changes: {
      ko: [
        "구글 검색 노출 개선 — 음식·아이템·캐릭터·스킬트리 등 ~30 페이지의 FAQ snippet과 레시피 카드가 차단되던 문제 해결. 빠르면 다음 크롤 사이클부터 검색 결과 리치 카드가 복구됨.",
      ],
      en: [
        "Google search visibility fix — FAQ snippets and recipe cards across ~30 pages (food / item / character / skill tree) were blocked from rich results due to duplicate JSON-LD; resolved. Rich results should recover after Google's next recrawl.",
      ],
    },
  },
  {
    version: "0.26.3",
    date: "2026-05-14",
    dev: [
      "feat(analytics): 통계 정확도 개선 — daily UV/PV 키를 KST(Asia/Seoul) 기준으로 통일 (#34). `bun-api/src/lib/util.ts`에 `dateKey(daysAgo)` / `monthKey(monthsAgo)` 헬퍼 추가, 기존 `today()`도 KST 기반으로 재작성. `analytics.ts`의 stats 응답 dates/months 생성 루프도 헬퍼로 교체. 이전엔 `toISOString()` UTC라 한국 사용자 자정~오전9시 활동이 다른 날짜 버킷으로 흘러가 daily 그래프가 새던 문제 해결.",
      "feat(analytics): `/api/_t` 신규 트래킹 엔드포인트 추가, 기존 `/api/track`과 동일 핸들러 공유. `EasyPrivacy`/`uBlock Origin`/`Brave shields` 등 광고차단 필터가 `/track` 키워드를 차단해 클라이언트 fetch 자체가 실패하던 케이스 회피. SW 캐시 호환을 위해 기존 `/api/track`도 유지.",
      "feat(frontend): `src/app/layout.tsx` 인라인 트래킹 스크립트 + `src/lib/analytics.ts`의 `trackVisit`이 `/api/_t` 호출.",
      "feat(infra): 봇/크롤러 트래픽 전용 GoAccess 대시보드 추가 — `bun-api/infra/goaccess-bots.sh`(`--crawlers-only` 플래그) + `com.dstcraft.goaccess-bots.plist`(launchd, `StartInterval=3600`). `~/dstcraft/bots.html` 1시간 주기 갱신, 같은 SimpleHTTPServer가 `:7891/bots.html`로 서빙. 사람/봇 트래픽 분리 가시화.",
      "docs(mistakes): UTC 기준 일별 키의 시간대 누락 + 트래킹 경로명 광고차단 차단 두 교훈 기록.",
    ],
    changes: {
      ko: [
        "통계 페이지 일별 그래프가 한국 시간(KST) 기준으로 정확히 분류됨 — 이전엔 자정~오전 9시 활동이 전날로 빠지던 작은 새는 구간이 있었음.",
      ],
      en: [
        "Stats page daily charts now bucket activity by Korea Standard Time (KST) — previously midnight–9AM activity was leaking into the previous day's bucket.",
      ],
    },
  },
  {
    version: "0.26.2",
    date: "2026-05-14",
    dev: [
      "fix(ui): 제작/요리/보스 탭의 카테고리 그리드 카드 높이 통일 (#33) — \"연구장비와 제작대\"처럼 2줄 라벨이 섞이면 같은 행의 카드 높이가 들쭉날쭉해지던 문제. App Store 스타일(아이콘 영역 고정 + 텍스트 2줄분 고정)로 정렬.",
      "refactor(ui): `src/components/ui/CategoryCard.tsx` 공통 컴포넌트 신설 — 제작(`CategoryGrid`)·요리(`CookingApp`)·보스(`BossesApp`) 카테고리 타일을 한 곳으로 통합. 텍스트 영역 `min-h-[2lh]`로 2줄분 높이 예약 → 라벨이 1줄이든 2줄이든 카드 높이·아이콘 수직 위치 동일. 인게임 라벨이 단일 진실 공급원이라 텍스트 수정 없이 레이아웃만으로 해결.",
      "docs(ui): `docs/ui.md` 공유 컴포넌트 목록에 `CategoryCard` 항목 추가.",
    ],
    changes: {
      ko: [
        "제작·요리·보스 탭의 카테고리 카드 정렬을 통일 — 라벨이 1줄이든 2줄이든 카드 크기와 아이콘 위치가 같아 줄이 흐트러지지 않음.",
      ],
      en: [
        "Category cards now align uniformly across Crafting / Cooking / Bosses tabs — whether the label is one line or two, every card stays the same height with a consistent icon position.",
      ],
    },
  },
  {
    version: "0.26.1",
    date: "2026-05-14",
    dev: [
      "feat(bosses): 보스탭 카테고리 선택과 보스 상세 패널을 브라우저 history에 푸시 (#32). 뒤로가기 시 패널 닫기 → 카테고리 목록 → 보스 홈 → 진입 직전 탭 순서로 단계별 복귀.",
      "feat(hooks): `src/hooks/use-bosses-state.ts` 신규 — `?cat=<id>` / `?boss=<id>` URL 파라미터 단일 진실 공급원. `selectCategory`(push, value=null이면 replace로 cat 제거), `selectBoss`(open=push, close=back if _appNav). `popstate` + `pageshow`(bfcache) 리스너로 양방향 동기화. `syncFromUrl()`은 AppShell이 외부에서 URL을 푸시한 직후 로컬 state 재동기화용.",
      "refactor(bosses): `BossesApp`의 `selectedCategory`/`selectedBoss` useState를 hook으로 이관. `selectedBoss`는 `selectedBossId`에서 `bosses.find()`로 hydrate. `pendingBossId`/`pendingLootItemId` effect는 직접 setter 호출 대신 `syncFromUrl()`로 통합.",
      "fix(bosses): `('favorites' as BossCategoryId)` 캐스팅 제거 — hook의 `BossesCategoryValue` 타입(`BossCategoryId | \"favorites\" | \"recent\"`)이 pseudo-category까지 포함.",
    ],
    changes: {
      ko: [
        "보스탭에서 카테고리(예: 시즌보스)를 선택하거나 보스 상세 패널을 연 뒤 브라우저 뒤로가기를 누르면 한 단계씩 복귀 — 패널 닫기 → 카테고리 목록 → 보스 홈 → 직전 탭. 기존엔 보스탭에서 뒤로가기를 누르면 패널/카테고리를 건너뛰고 곧장 이전 탭으로 빠지던 동작이 보정됨.",
        "보스 카테고리와 상세 패널이 URL에 반영 — 새로고침이나 URL 공유 시 같은 화면 복원.",
      ],
      en: [
        "Browser back now steps through Boss tab views — open panel → category list → boss home → previous tab. Previously, back would skip categories and panels and jump straight to the prior tab.",
        "Boss category and detail panel are reflected in the URL — refresh and link sharing restore the same view.",
      ],
    },
  },
  {
    version: "0.26.0",
    date: "2026-05-14",
    dev: [
      "feat(feedback): KR↔EN 양방향 번역 인프라 (#31) — `feedback` 테이블에 대칭 컬럼 8개 추가 (message용 4 + reply용 4): `message_translated`, `message_lang`, `message_translated_at`, `message_translated_model` + 동일 패턴의 reply용 4개. `translated_model`로 향후 모델별 품질 비교 가능 (`claude-opus-4-7` / `deepl-v2` / `gpt-5` 등).",
      "feat(db): `bun-api/src/lib/db.ts`에 멱등 `ensureColumns()` 헬퍼 — `PRAGMA table_info`로 컬럼 존재 체크 후 누락된 것만 `ALTER TABLE ADD COLUMN`. 부트 시 자동 실행, 기존 DB도 무손실 마이그레이션.",
      "feat(db): 미번역 row 부분 인덱스 `idx_feedback_untranslated ON feedback(created_at) WHERE message_translated_at IS NULL` — 후속 배치 워커 스캔용.",
      "feat(api): `/feedback/public` 응답에 `messageTranslated`/`messageLang`/`replyTranslated`/`replyLang` 포함. admin GET `/feedback`도 8개 번역 필드 모두 노출 + snake→camel 정규화(기존 `{...r}` spread 패턴 폐기, 응답 shape 일관성).",
      "feat(frontend): `FeedbackBoard`에 `pickDisplay()` 헬퍼 — 원문 `lang`을 사용자 locale과 비교해 자동 번역본 선택, 동일 lang이면 원문 그대로. 번역본 표시 시 🌐 \"자동 번역 / Auto-translated\" 배지 + \"원문 보기 / View original\" 토글. `showOriginal` Set으로 row+field 단위 상태 관리 (key: `${id}:msg|reply`).",
      "feat(frontend): admin·public 응답 둘 다 `messageTranslated`(camel) 사용 — `FeedbackItem` 타입을 snake→camel로 통일. reply 카드에도 동일한 배지/토글.",
      "chore(backfill): `bun-api/scripts/translate-existing-feedback.ts` — 기존 11개 피드백 message + 7개 reply를 Claude Opus 4.7이 직접 양방향 번역 후 DB에 백필. `WHERE *_translated_at IS NULL` 조건으로 멱등(재실행 안전). 모델은 `claude-opus-4-7`로 기록.",
      "ops(infra): 프로덕션 DB 백업(`~/dstcraft/data/app.db.bak-pre-translate-20260514-001535`) 후 스키마 마이그레이션 + 백필 적용 완료.",
    ],
    changes: {
      ko: [
        "피드백 보드의 영문 글이 한국어 모드에서 한국어로, 한국어 글이 영어 모드에서 영어로 자동 표시 — 기존 피드백/답변 전부 번역 적용됨.",
        "번역된 글에는 🌐 \"자동 번역\" 배지가 붙고, \"원문 보기\" 버튼으로 원문 전환 가능. 답변(개발자 답변)에도 동일하게 적용.",
        "사용자 언어와 같은 글은 원문 그대로 표시 (불필요한 번역 안 함).",
      ],
      en: [
        "Feedback board now auto-translates entries to your interface language — Korean items appear in English in English mode, and vice versa. All existing feedback and replies have been backfilled.",
        "Translated entries show a 🌐 \"Auto-translated\" badge with a \"View original\" toggle. Developer replies use the same UX.",
        "Items already in your language are shown as-is (no unnecessary re-translation).",
      ],
    },
  },
  {
    version: "0.25.0",
    date: "2026-05-13",
    dev: [
      "feat(seo): 퀘스트 전용 SEO 페이지 풀세트 (#30) — `/quest/[slug]` 4종(은둔자/연료직공/대변자/귀공자) + `/quests` 인덱스, en/ko 미러. 자동 생성기 `generateQuestSeoText[Ko]` 추가: overview / stepsSummary / tips / faq. HowTo JSON-LD(step + itemListElement) + FAQ JSON-LD 동시 주입.",
      "feat(seo): `src/components/seo/QuestPageContent.tsx` — boss 페이지 패턴 그대로. 메인 step + substep 트리 렌더, 단계 craftId/bossId → `/item/<slug>`·`/boss/<slug>` 링크, goal 마커, required ★ 배지, related quests, 인터랙티브 체크리스트 CTA. `QuestsListContent.tsx` 인덱스는 카드 그리드 + step/substep 수 + goal 메모.",
      "feat(slug): `questSlugs` 추가 (id↔slug 매핑) — `canonicalForQuest` / `resolveQuestSlug` 헬퍼. titleEn 기반 슬러그(`hermit-quests`, `ancient-fuelweaver`, `celestial-champion`, `celestial-scion`).",
      "feat(seo): sitemap.ts에 `/quests` + `/quest/<slug>` 4종 등록 (en/ko 각각). priority/changeFrequency 기존 dynamic 항목과 동일.",
      "feat(seo): SeoFooterLinks + BrowseContent에 quests 진입 링크 추가 — 크롤러 디스커버리 + 사용자 네비게이션 일관화.",
      "feat(i18n): labels.ts에 quest 전용 라벨 12종 추가 (questGuide/questsTitle/questsIntro/stepsLabel/substepsLabel/questStepsBreakdown/questTips/questOverview/goalLabel/totalStepsLabel/otherQuests/seeAllQuests/openQuestChecklist/questChecklistHelper/questsLink/questCardSummary/questCardSummaryNoSubs/goalNote).",
      "refactor(seo): 전역 SEO 페이지(quest/food/character/boss/item/skill-tree/browse/cookpot)에서 영문 페이지의 한국어 부제목 제거. 영문권 사용자에게 한국어 텍스트가 노출되면 mixed-language 페이지로 인식돼 검색 신뢰도 하락 + 영문 검색 노출 약화. 한국어 페이지의 영어 부제목은 유지(한국 유저가 영문 자료 검색 시 보조용). `secondary/subtitle = lang === \"ko\" ? <영문> : null` 단일 패턴으로 통일 — 27군데 일괄 적용.",
    ],
    changes: {
      ko: [
        "퀘스트 4종 전용 SEO 페이지 + 인덱스 페이지 추가 — 검색엔진에 노출되는 가이드 페이지(`/quests`, `/quest/<slug>`)에서 각 퀘스트의 단계, 필요 자재, 보스, FAQ를 자동 정리.",
        "퀘스트 페이지에서 자재 클릭 시 제작 가이드, 보스 클릭 시 보스 가이드로 바로 이동. 모든 단계는 인게임 출처 검증된 데이터.",
        "둘러보기(`/browse`) 페이지에도 퀘스트 섹션 추가.",
        "영문 SEO 페이지에서 한국어 부제목 제거 — 영문 사용자에게 깔끔한 영문 전용 페이지를 제공. 한국어 페이지의 영어 부제목은 유지(영문 자료 교차 검색에 유용).",
      ],
      en: [
        "Dedicated SEO pages for all 4 quest checklists + index — `/quests` and `/quest/<slug>` surface each quest's steps, materials, boss kills, and FAQ for search engines.",
        "Material substeps link straight to crafting guides; boss-kill steps link to boss guides. All entries are sourced from the in-game files.",
        "Browse (`/browse`) page now includes a Quest Checklists section.",
        "Korean subtitles removed from all English SEO pages — cleaner, English-only presentation. Korean pages retain English subtitles since they help Korean users cross-reference English wikis.",
      ],
    },
  },
  {
    version: "0.24.0",
    date: "2026-05-13",
    dev: [
      "feat(quests): 퀘스트 체크리스트 탭 신설 (#29) — 4대 엔드게임 진행을 체크리스트로 제공. 은둔자(Pearl) / 대변자(Celestial Champion) / 연료직공(Ancient Fuelweaver) / 귀공자(Celestial Scion). 데이터: `src/data/quests/{types,hermit,celestial,fuelweaver,scion,index}.ts` — Challenge Board 모드(workshop 3565356900) `challenge_defs.lua` + ko.po + 인게임 `prefabs/*.lua` / `recipes.lua` 검증. 훅: `src/hooks/use-quest-state.ts` — localStorage `dst:quest-checks`에 영속, toggle/resetQuest/getEffectiveProgress API. UI: `src/components/quests/QuestsApp.tsx` — sticky 헤더 + 섹션 collapse + 진행률 바.",
      "feat(quests): 단계 의존성(잠금) — 은둔자 집수리 1→2→3 같이 선행 단계 미완 시 후속 단계 잠금(스킬트리 잠금 UX 차용). 대변자 제작→업그레이드 1→2단계도 동일 패턴.",
      "feat(quests): 보스 탭 연동 — `QuestStep`/`QuestSubstep`에 `bossId?: string` 추가, AppShell `handleViewBoss(bossId, origin)` + `pendingBossId` 상태로 보스 상세 직접 진입. BossesApp가 `pendingBossId` effect로 외부 진입 수신, DetailPanel에 `externalBackLabel`/`onExternalBack`로 \"← 퀘스트\" 빠른 뒤로 노출. 제작 탭의 ↗ 패턴(`craftId`) 그대로 미러.",
      "feat(quests): 접기/펼치기 부드러운 애니메이션 — `grid-template-rows: 0fr ↔ 1fr` 200ms transition. 퀘스트 섹션 + 단계 서브스텝 양쪽. 섹션 접을 때 `data-scroll-container`만 명시적으로 `scrollBy({behavior:\"smooth\"})`로 헤더 정렬(외부 탭바 영향 0).",
      "refactor(quests): Challenge Board 출처 + ko.po 외 자체 작성 문구 전수 제거. \"목공 작업대\" → \"톱마탕\"(msgid \"Sawhorse\"), 게슈탈트 변형은 \"굴러지\"(WAGDRONE_ROLLING)/\"개개비 드론\"(WAGDRONE_FLYING) 공식 표기.",
      "refactor(quests): 대변자 재구성 — 제작/업그레이드 1단계/업그레이드 2단계 세 step으로 분리, 각 단계마다 자재 substep(icon+qty)으로 풀어 표시. recipes.lua 583(craft) / 1306·1307(stage fill) 출처.",
      "refactor(quests): 귀공자 — \"보스 처치\" 메타 step 일괄 제거(빙의된 보스 3종 / W.A.R.B.O.T. / 천상의 귀공자 / 순수한 게슈탈트 포획). 모든 prep 완료가 곧 처치 준비. 게팍한 은둔자 이사는 \"지도 만들기\" 단일 substep으로 단순화. 기질 추론기는 \"설치 및 제작\" 76 타일(recipes.lua 998 numtogive=4 → 19회) + 자재 풀어쓰기. 게슈탈트 포획은 포획기 제작 ↗ + 자재 + 합산 6 substep(작은/큰 각 최소 1개 — `wagpunk_arena_manager.lua` 886-975 ShouldWagstaffAcceptItem 검증).",
      "refactor(quests): 연료직공 — 고대의 열쇠/그림자 심장 substep 추가. atrium_key→minotaur, shadowheart→shadow_chess(그림자 기물, 100% 드롭) bossId 연결. 출처 주석 정정(이전 stalker 가설 폐기, bosses.ts 데이터 기준).",
      "fix(quests): 외부 진입 back 라벨 stale 버그 — X로 패널 닫고 같은 탭에서 다른 아이템 열면 외부 back 라벨이 stale로 남아 클릭 무반응이던 문제. CraftingApp/BossesApp에 `onPanelClose` prop 추가 → X 닫을 때 AppShell이 `craftingBack`/`bossesBack` 즉시 정리.",
      "fix(quests): 진행바 goal 마커(주황 1px 틱) 제거 — 헤더 텍스트 \"n/goal\"로 중복.",
      "fix(quests): 제작 가능 substep의 인라인 재료 노트 제거 — 제작 탭 ↗ 와 중복(7건: 의자 체인 3 / 시온 라인 3 / 달 공명추출기 1).",
    ],
    changes: {
      ko: [
        "새 \"퀘스트\" 탭 — 은둔자(펄)·대변자(천상의 대변자)·연료직공(고대의 연료직공)·귀공자(천상의 귀공자) 4대 엔드게임 진행을 체크리스트로 제공. Challenge Board 모드 구조 + 인게임 소스 검증 기반.",
        "각 단계의 재료/필요 아이템을 아이콘 + 수량 + 한국어명(ko.po 공식)으로 표시. 제작 가능 항목은 ↗ 버튼으로 제작 탭의 상세로 바로 이동, 보스는 ↗ 로 보스 탭으로 점프.",
        "선행 단계 의존성 잠금 — 집수리 1→2→3, 달 공명추출기 제작→업그레이드 1→2 단계처럼 순서대로 진행해야 다음이 열림.",
        "섹션 접기/펼치기 + 단계 서브스텝 토글에 부드러운 애니메이션 추가.",
        "체크 상태는 이 기기에만 저장되며, 섹션별 진행률 바와 완료 시 취소선으로 표시됨.",
      ],
      en: [
        "New \"Quests\" tab — checklist for four end-game progressions: Hermit Pearl, Celestial Champion, Ancient Fuelweaver, and Celestial Scion. Built from Challenge Board mod structure + in-game source verification.",
        "Each step shows materials/items with icons, quantities, and official Korean names from ko.po. Craftable items have a ↗ shortcut to the Crafting tab, and boss-kill steps have a ↗ shortcut to the Bosses tab.",
        "Sequential locks — repair house 1→2→3, craft device → upgrade stage 1 → stage 2, etc. must be completed in order before the next step unlocks.",
        "Smooth animations for section collapse/expand and substep toggles.",
        "Checks are stored only on this device. Each section shows a progress bar and completed steps strike through.",
      ],
    },
  },
  {
    version: "0.23.20",
    date: "2026-05-13",
    dev: [
      "feat(skills): 스킬트리 시뮬레이터 \"제한 해제\" 토글 (#28). 헤더에 Infinity 아이콘(앰버 강조), `useSkillUnlimited` 훅이 localStorage(`dst:skills-unlimited`)에 글로벌 영속화. `useSkillTree`에 `unlimited` 파라미터 추가해 `canLearn`의 통찰력 15 캡 분기만 무력화 — parent OR / locks AND / lock_open 게임 규칙은 모두 유지. `Wx78CircuitBoard`도 같은 토글 받아서 슬롯바·detail stepper의 maxSlots 분기 처리 + 켜진 동안 빈 슬롯 렌더 생략. 통찰력 카운터는 ∞ + \"제한 해제\" 텍스트로 전환.",
      "feat(skills): 공유 URL에 unlimited 상태 포함 (`u=1`). 16+ 스킬 빌드를 공유받은 쪽에서 \"통찰력 남음 0\"으로 보이고 추가 학습이 막혀 헷갈리던 문제 — handleShare가 `unlimited`일 때 `u=1` 부여, 링크 진입 또는 /import 시 자동 ON(localStorage에도 반영). `useSkillUnlimited`에 `setUnlimited(bool)` 셋터 추가.",
      "chore(workflow): /push 스킬 제거, /beta가 commit + origin push 기능 흡수. 워크플로우 단계 3→5로 축약. `/beta clear` 서브커맨드 신설 — origin/beta를 origin/main 기준으로 리셋(`--force-with-lease`). beta는 staging-only이라 일상 청소 작업으로 포지셔닝. CLAUDE.md + .claude/skills/{beta,task} 동기 갱신.",
      "fix(ci): beta 배포 워크플로우 robust화 (feat/5 cherry-pick). (1) `Sync source-beta + ~/works (beta)` 단계 추가 — ~/dstcraft/source-beta를 origin/beta에 `reset --hard`로 강제 정렬해서 force-push 후 ff 실패 케이스 복구. (2) `deploy-frontend.sh beta` 호출에 `--force` 추가 — sync 단계로 이미 정렬된 상태라 스크립트의 \"already up to date\" 체크가 빌드를 스킵하던 문제. 이번 /beta clear 직후 origin/beta 강제 리셋 → 첫 deploy 실패 → 두 번째 deploy가 \"already up to date\"로 빌드 스킵해 stale 서빙되던 문제 해결.",
      "docs(mistakes): SessionStart hook의 divergence 경고(`fatal: Not possible to fast-forward`)를 놓치고 진행한 사례 기록. 향후 `fatal`/`error`/`conflict`/`diverging` 키워드 발견 즉시 사용자에게 보고.",
    ],
    changes: {
      ko: [
        "스킬트리 시뮬레이터 헤더에 \"제한 해제\" 토글 추가 — 켜면 통찰력 15 캡과 칠팔이 회로 슬롯 캡을 무시. 모드 적용된 환경처럼 모든 통찰력·회로를 자유롭게 찍어볼 수 있음 (선행 스킬·잠금 조건은 게임 규칙대로 유지)",
        "제한 해제 상태에서 공유 버튼으로 만든 링크를 열면 받는 쪽도 자동으로 제한 해제로 전환 — 16+ 스킬 빌드도 정상적으로 표시됨",
      ],
      en: [
        "Skill tree simulator now has an \"Unlimited\" toggle in the header — when on, the 15-insight cap and the WX-78 circuit slot caps are ignored, letting you assemble any modded-style build. Game-rule prerequisites (parent skills, locks) are still enforced.",
        "Share links generated while Unlimited is on now carry the flag (`u=1`), so the receiver opens the link with Unlimited automatically enabled — 16+ skill builds display correctly on their side.",
      ],
    },
  },
  {
    version: "0.23.19",
    date: "2026-05-10",
    dev: [
      "fix(cooking): hermitcrabtea_* foods 섹션 한국어명 누락 (#27 follow-up). 차 카드와 상세 헤더가 영문명으로 노출됐던 문제 — 처음 커밋에서 ko.ts items 섹션에만 추가했고 foods 섹션 누락. foodName()이 locales[ko].foods[id]를 보므로 카드/상세에 영문이 그대로 떠서 베타 검증 단계에서 사용자가 발견. foods 섹션에 8종 추가로 정정.",
      "feat(cooking): 펄 할머니 진주네 찻집 차 8종 + 찻집 구조물 데이터 누락 보강 (#27). 게임 소스(`prefabs/hermitcrabtea_defs.lua`, `prefabs/hermitcrabtea.lua`, `recipes.lua` 1280-1292행) 기준으로 8종 차(petals/petals_evil/foliage/succulent_picked/firenettles/tillweed/moon_tree_blossom/forgetmelots) 추가: 즉시효과(sanity/health) — TUNING.SANITY_TINY/SMALL/MED/MEDLARGE + HEALING_TINY/MEDSMALL/MED 매핑, 온도효과 succulent ×−40°C·firenettles ×+40°C(120s = 4 seg), 지속버프 6종(petals: +1정신/sec×45s, petals_evil: −2정신/sec×60s, foliage: 광역 정신데미지 −10%×3분, tillweed: +1체력/0.5s×15s, moon_tree_blossom: 그림자 위협×3분, forgetmelots: +2정신/sec×45s). `CookingStation`에 `\"teashop\"` 추가, `CookingRecipe.teashopLevels?: [number, number, number]` 신설(펄집 장식점수 레벨별 마른재료 수량 — common 8/6/4, rare 6/4/2, ≥75점 lv3). `cookpot-ingredients.ts`에 `forgetmelots_dried`(말린 건망초) + `messagebottleempty`(빈 병) 추가 — 요구사항 칩 아이콘/한국어 매칭용. `CookingApp.tsx` `cookingCategories`에 `teashop` 카테고리(`hermitcrab_teashop.png` 아이콘) + RecipeDetail에 teashop 칩 + `TeashopLevelTable` 컴포넌트 신설 + cookTime 행은 station=teashop일 때 숨김. i18n `cooking_teashop`/`cooking_teashop_level`/`cooking_teashop_level_help` + `effect_tea_*_buff` 6종 추가(ko/en). `locales/ko.ts`에 `hermitcrabtea_*` 8종 name/desc 추가(ko.po 원문 기준). `items.ts` `hermitcrab_teashop`은 이미 structures 카테고리에 있어 \"제작탭에 추가\" 요청은 추가 작업 불필요 — name/description만 ko.po·strings.lua 원문(\"There's nothing a cup of Pearl's tea can't fix.\")으로 정정. 텔레그램 채널 메시지로 시작된 작업.",
    ],
    changes: {
      ko: [
        "요리탭에 \"진주네 찻집\" 카테고리 신설 — 펄 할머니가 만들어주는 차 8종(꽃차/어둠꽃차/고사리차/다육이차/불쐐기차/뒤엎시라차/달빛나무 꽃차/건망초차) 표시",
        "각 차의 즉시효과(체력/정신력)·온도효과·지속버프(예: 정신력 +1/초 × 45초)와 찻집 레벨 1/2/3에 따른 재료 수량 변화 표기",
        "찻집(진주네 찻집) 구조물의 한국어명·설명을 ko.po·인게임 원문 기준으로 정정",
      ],
      en: [
        "New \"Pearl's Tea Shop\" category in the cooking tab — Pearl's 8 brewable teas (Petal / Dark Petal / Foliage / Succulent / Fire Nettle / Tillweed / Lune Tree Blossom / Forget-Me-Lots).",
        "Each tea shows immediate effect (health/sanity), temperature effect (where applicable), the duration buff (e.g., +1 Sanity/sec for 45s), and the dried-ingredient cost at each Pearl decoration level (1 / 2 / 3).",
        "Tea Shop structure name and description corrected to match ko.po and the in-game string.",
      ],
    },
  },
  {
    version: "0.23.18",
    date: "2026-05-10",
    dev: [
      "chore(infra): nginx real_ip 3줄 레포-실서버 drift 해소 (#26). 실서버 `/usr/local/etc/nginx/snippets/dstcraft-common.conf`에는 `set_real_ip_from 127.0.0.1; real_ip_header CF-Connecting-IP; real_ip_recursive on;`이 사용자 직접 편집으로 적용돼 있어 access_log의 `$remote_addr`이 진짜 방문자 IP로 찍히는데, 레포 `bun-api/infra/nginx-dstcraft-common.conf`엔 빠져있어 다음 push 시 롤백될 위험. GoAccess(`http://100.85.118.4:7891/live.html`) 분석에서 127.0.0.1이 79.84% 트래픽(107k hits)을 차지해 발견 — fix 적용 이전 시점 누적분이 아직 남아 있어서. 같은 3줄을 레포에 server-include 상단(차단 룰 위)에 추가해 단일 진실 공급원 복원. CLAUDE.md Deploy Checklist 3번에 \"실서버 직접 편집 시 반드시 레포에 반영\" drift 경고 한 줄 추가.",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.23.17",
    date: "2026-05-10",
    dev: [
      "fix(cooking): 재료 ItemSlot 매핑 + text 검색 raw food 누락 (#25). 크롬으로 production 직접 검증해 두 이슈 발견. (1) `구운 생선 조각` 등 campfire 레시피 detail 재료 섹션에 `?` placeholder + 영문명 노출 — `recipes.ts` requirements 짧은 형(`Small Fish ×1`, `Small Meat ×1`)이 `cookpot-ingredients.ts` 정식명(`Small Fish Morsel`, `Morsel`)과 매칭 안 돼서. 전체 mismatch 스캔(Python) 결과 4개: `Small Fish`, `Small Meat`, `Seed`, `Seeds`. `ingredientByName`에 alias 2개 추가(`Small Fish` → fishmeat_small, `Small Meat` → smallmeat) + `tagIcons`/`reqTagTranslations`에 `Seeds` 항목 추가 (`Seed` 이미 존재). (2) 검색에서 `두리안` 입력 후 Enter → 0 결과. cookpot 레시피에 `Durian` 재료 사용 0개 + raw food는 `cookingRecipes` 인덱스 밖이라 매치 못함. `useCookingSearch`에 `searchRawFoodsForTags()` 추가하고 hook이 `rawFoodResults`를 별도로 노출. CookingApp이 검색 모드에서 raw food 결과를 cookpot grid 위에 별도 섹션(\"생식 가능\" 라벨 + RawFoodGrid)으로 렌더 — \"두리안\" 검색 시 raw 두리안 + 냄새 독한 두리안 노출. cookpot 결과가 0개일 때는 빈 RecipeGrid placeholder 숨김. tag 매칭 매트릭스: `rawFood`(prefab id), `foodType`(primary/secondary), `ingredient`(prefab id), `text`(name/foodType 부분 매치). station/effect/recipe는 raw food 못 만족 → `false` 반환.",
    ],
    changes: {
      ko: [
        "검색에서 음식 이름(예: \"두리안\") 입력 후 엔터 시 생식 가능 음식들도 결과에 노출 — 이전엔 두리안을 재료로 쓰는 요리솥 레시피가 없어 빈 결과만 떴음",
        "구운 음식 상세 패널의 재료 섹션에서 `?`로 표시되던 \"생선 조각\"·\"고깃조각\" 이미지/한국어명 정상 표시",
      ],
      en: [
        "Searching by food name (e.g., \"Durian\") and pressing Enter now surfaces raw foods alongside cookpot recipes. Previously the result was empty because no cookpot recipe takes Durian and raw foods weren't part of the search index.",
        "Cooked recipe detail panels now show proper icons + Korean names for \"Small Fish Morsel\" and \"Morsel\" ingredients (was showing as `?` placeholder).",
      ],
    },
  },
  {
    version: "0.23.16",
    date: "2026-05-10",
    dev: [
      "feat(cooking): 생식 가능 카테고리에 구운 두리안 추가 + 검색에서 raw food 노출 (#24). 두 가지 변경: (1) `scripts/extract-raw-foods.py`에 `INCLUDE_COOKED_VARIANTS_VEGGIE = {\"durian\"}` 화이트리스트 신설 — `parse_veggies()`가 raw 항목을 emit한 뒤 화이트리스트 매치 시 `MakeVegStats` 위치 인자 5..8(cooked_hunger/health/perish/sanity)을 읽어 `<id>_cooked` 항목도 함께 emit. 두리안만 raw vs cooked 스탯 차이가 player-relevant(health -3 → 0, perish 10d → 6d)라 예외, 다른 채소는 default policy(_cooked skip) 유지. `src/data/raw-foods.ts` 재생성으로 35→36개. secondaryFoodType(monster)는 cooked 변종에도 자동 전파. (2) `useCookingSearch`/`getCookingSuggestions`가 `rawFoods`를 새 `CookingTagType = \"rawFood\"`로 인덱싱 — 기존 search index는 cookpot 레시피만 봐서 \"두리안\" 검색 시 (cookpot 레시피에 두리안이 안 들어가 결과 0개) 사용자가 빈 화면을 보던 문제 해소. `CookingSearchBar`에 `onSelectRawFood` prop 추가 — rawFood suggestion 클릭 시 `addTag` 거치지 않고 `selectCategory(\"raw\") + selectRecipe(foodId)`로 detail panel 직행. `searchRecipes`의 `case \"rawFood\": return false`는 안전망 (UI가 가로채므로 도달하지 않아야 함). 5개 로케일 모두 typeLabels(\"생식\"/\"Raw Food\"/\"生食\"/\"生食\"/\"生食\") + tagStyles/dotStyles 청록 톤 추가.",
      "refactor(cooking): RawFoodDetail에 \"○○의 선호 음식\" 라벨 누락 보강. v0.23.15에서 두리안만 워트 선호로 마킹하는 로직(`getAffinityCharacters` 필터링)이 `RecipeDetail`(cookpot 레시피 상세)에만 있고 `RawFoodDetail`(raw 음식 상세)에는 없어서 사용자가 두리안 raw 카드를 열어도 라벨이 안 보이던 문제. 두 곳 동일 로직이라 CLAUDE.md 공통화 규칙(\"2곳 이상 패턴 → 공유 컴포넌트 추출\")에 따라 `AffinityBadges` 로컬 컴포넌트로 추출하고 양쪽에서 사용. `docs/ui.md` 공유 컴포넌트 목록에 항목 추가.",
    ],
    changes: {
      ko: [
        "생식 가능 카테고리에 \"구운 두리안\" 추가 — 두리안은 raw vs 익혀먹기 스탯 차이가 커서(체력 -3 → 0, 유통기한 10일 → 6일) 둘 다 노출",
        "검색창에 음식 이름(예: \"두리안\")을 넣으면 생식 음식도 \"생식\" 칩으로 제안됨 — 클릭 시 바로 그 음식의 상세 패널로 이동",
        "생식 음식 상세에서도 \"○○의 선호 음식\" 라벨 표시 (두리안 → 워트 선호) — 이전엔 요리솥 레시피 상세에만 있었음",
      ],
      en: [
        "Added \"Cooked Durian\" to the Raw Food category — durian's raw vs cooked stats diverge enough (health −3 → 0, perish 10d → 6d) to warrant showing both.",
        "Search now suggests raw foods (e.g. \"durian\") with a \"Raw Food\" chip — selecting one opens its detail panel directly.",
        "Raw food detail panels now show the \"X's favorite\" badge too (e.g., Durian → Wurt). Previously the badge only appeared on cookpot recipes.",
      ],
    },
  },
  {
    version: "0.23.15",
    date: "2026-05-10",
    dev: [
      "fix(cooking): 워트 선호 음식 표기 정확화 — 두리안만 \"워트의 선호 음식\" 라벨 노출 (#23). 인게임 wurt.lua에서 `AddFoodtypeAffinity(VEGGIE, 1.33)`와 `AddPrefabAffinity(\"durian\", 1.93) -- veggi bonus + 15`을 구분: 모든 채소가 ×1.33 카테고리 다이어트지만 두리안만 채소 기본을 *초과*하는 +15 추가 보너스를 받음. 켈프류(kelp/kelp_cooked/boatpatch_kelp)는 prefab override지만 배수가 채소 기본과 동일(1.33), 인게임 주석이 \"prevents the negative stats, otherwise foodtypeaffinity would have suffice\"라 명시 — 음수 스탯 방지용일 뿐 특별 보너스 아님. `getAffinityCharacters()`를 prefab 보너스 > foodtype baseline일 때만 반환하도록 수정 → 모든 채소 음식 카드에 \"워트의 선호 음식\" 라벨이 붙던 노이즈 제거, 두리안/구운 두리안만 라벨 유지. `FOODTYPE_AFFINITIES` 데이터는 보존(채소 다이어트 메커닉의 진실 공급원). 사용자 피드백 기반(이전 답변에서 \"모든 채소가 선호 음식이 맞다\"고 잘못 닫은 케이스). docs/mistakes.md에 \"카테고리 affinity\"를 \"특별 선호 음식\"과 동일시 항목 추가.",
    ],
    changes: {
      ko: [
        "요리탭 음식 카드의 \"워트의 선호 음식\" 라벨이 두리안에만 표시되도록 정정 — 다른 채소들은 모두 워트가 ×1.33 허기 보너스를 받지만, 카드별 라벨로 강조될 정도의 특별 선호는 두리안(+15 추가 보너스)뿐임",
      ],
      en: [
        "\"Wurt's favorite\" label on cooking cards is now shown only on Durian. All veggies still grant Wurt the standard ×1.33 hunger bonus, but Durian is the only one with the extra +15 specialty.",
      ],
    },
  },
  {
    version: "0.23.14",
    date: "2026-05-10",
    dev: [
      "feat(cooking): 요리탭에 \"생식 가능\" 카테고리 추가 + DST prefabs raw food stat 자동 추출 파이프라인 (#22). `scripts/extract-raw-foods.py` 신설 — `tuning.lua`의 TUNING.* 상수(CALORIES_*/HEALING_*/SANITY_*/PERISH_*) 해석 후 `prefabs/veggies.lua`의 VEGGIES 테이블(MakeVegStats positional args), `prefabs/mushrooms.lua`의 pickloot=red/green/blue_cap 블록, `prefabs/{meats,butter,honey,egg,acorn}.lua`의 per-prefab `inst.components.edible` 직접 설정 3가지 패턴을 처리. ko.po `STRINGS.NAMES.<ID>` 자동 매칭으로 한국어 이름 채움. OVERRIDES dict로 정확하지 않은 항목 수정(butter→dairy), EXCLUDE_IDS로 부적합 제외(acorn — FOODTYPE.SEEDS), IMAGE_OVERRIDES로 누락 아이콘 매핑(onion → quagmire_onion.png). 출력: `src/data/raw-foods.ts` (35개, 자동 생성, 수동 편집 금지).",
      "feat(cooking): 요리탭 카테고리 그리드에 \"생식 가능\" 항목 + RawFoodGrid + RawFoodCard + RawFoodDetail 컴포넌트. `cookingCategories`에 `{ id: 'raw', label: cooking_raw, image: berries.png }` 추가, `CookingCategoryId`에 `RawCategoryId` 합성. selectedCategory === 'raw' && !isSearching 분기에서 RawFoodGrid 렌더링(기존 RecipeGrid 우회). `useDetailPanel<RawFood>` 별도 훅으로 raw 패널 분리, RawFoodDetail이 RecipeDetail과 동일 레이아웃(이미지+이름+공유+즐찾+태그+stat boxes) — 생식 raw 영양(체력/허기/정신력/유통기한) 노출. 음식유형 칩 클릭 시 cookingRecipes 필터로 cross-link.",
      "feat: i18n `cooking_raw` 신설 (\"생식 가능\"/\"Raw Food\"). CLAUDE.md에 Raw Foods Pipeline Rules 섹션 추가 — Item Stats Pipeline Rules 패턴 미러, 게임 업데이트 시 갱신 절차/패턴/OVERRIDES 운영 규칙 명시.",
      "fix(cooking): 양파 이미지 깨짐 — base `onion.png`가 public/images/game-items/에 없고 `quagmire_onion.png`만 존재. `IMAGE_OVERRIDES` dict로 매핑.",
    ],
    changes: {
      ko: [
        "요리탭에 \"생식 가능\" 카테고리 신설 — 굽거나 요리하지 않고 바로 먹을 수 있는 35개 원재료(고기/채소/과일/버섯/달걀/꿀/버터/얼음 등)와 raw 영양 수치(체력/허기/정신력/유통기한) 표시",
        "양파 이미지 깨짐 수정",
      ],
      en: [
        "New \"Raw Food\" category in the cooking tab — 35 raw ingredients (meat / veggies / fruits / mushrooms / eggs / honey / butter / ice / ...) with raw eat stats (health, hunger, sanity, perish days).",
        "Fixed broken onion icon.",
      ],
    },
  },
  {
    version: "0.23.13",
    date: "2026-05-10",
    dev: [
      "feat(cooking): 요리탭 검색 개선 — 서제스천 제한 해제 + 분류 정렬 통일 + 디바운스 스피너 + 라벨 disambiguate (#21). `getCookingSuggestions`의 12-item slice 제거 (제작탭 useSearch와 동일하게 무제한). 분류 우선순위를 6단계로 정렬: foodType → ingredient tag → station → effect → individual ingredient → recipe (제작탭 character→category→material→item→station 패턴 미러). foodType/station/effect 서제스천을 신규 추가 — `cookingRecipes`의 distinct 값에서 컴파일타임 컴파일, i18n.ts의 `foodtype_*`/`cooking_*`/`effect_*` 키로 라벨. `useCookingSearch`에 `pending` 플래그 노출 (effectiveTags vs debouncedTags 비교) → `SearchWithSuggestions`가 디바운스 동안 Search 아이콘을 lucide Loader2(animate-spin)로 스왑. 한국어 음식유형 라벨 disambiguate: foodtype_meat \"고기\"→\"육류\", foodtype_veggie \"채소\"→\"채소류\" — 검색 dropdown에서 음식유형과 재료(Meat 태그)가 같은 라벨로 노출돼 결과가 비슷해 보이는 UX 혼선 해소. 새 CookingTagType `recipe` 추가 — 레시피 이름 매칭 서제스천이 free-text(\"텍스트\")와 같은 타입을 공유하던 것을 분리, `searchRecipes`에서 `recipe.id === tag.engName` 정확 매칭 (이전 substring 매칭). 5개 로케일 모두 `레시피`/`Recipe`/`レシピ`/`食谱`/`食譜` typeLabel + 보라색 톤 tagStyles 추가. todo.md 요리탭 검색 개선 4/5 sub-item [x] 갱신, description은 보류(DST RECIPE_DESC 테이블에 cookpot food 미포함).",
    ],
    changes: {
      ko: [
        "요리탭 검색 서제스천 개선 — 음식유형/요리솥/효과까지 제안 + 12개 제한 해제 + 디바운스 중 검색 아이콘이 스피너로 전환",
        "검색에서 음식유형과 재료가 같은 \"고기\"/\"채소\"로 보이던 혼선 해소 — 음식유형은 \"육류\"/\"채소류\"로, 재료는 그대로 \"고기\"/\"채소\"",
        "레시피 이름 서제스천이 \"레시피\" 타입으로 분리되어 정확히 그 레시피만 필터 (이전엔 \"텍스트\" 라벨에 substring 매칭)",
      ],
      en: [
        "Cooking search suggestions now include food type, station, effect; the 12-item cap is removed; the search icon spins during debounce.",
        "Korean labels for food type vs ingredient are disambiguated (육류/채소류 vs 고기/채소) so suggestions don't share the same label.",
        "Recipe-name suggestions are now their own \"Recipe\" tag type with exact recipe id matching, instead of the previous catch-all \"Text\" substring search.",
      ],
    },
  },
  {
    version: "0.23.12",
    date: "2026-05-09",
    dev: [
      "chore: 스크랩북 마이그레이션 Phase 4 마무리 (#18). v3 코드는 v0.13.0(2026-04-20)에 이미 삭제됐으나 v2/v3 시대 파이프라인의 잔존 파일/문서를 정리. 삭제: `TODO-item-stats-v3.md`, `docs/item-stats-pipeline.md`, `docs/item-stats-todo.md`, `docs/stats/` 27개 카테고리 md + `docs/stats/i18n/` 번역 디렉터리, `scripts/md-to-v2.py`, `scripts/migrate-v2-to-v3.py`, `scripts/verify-v3-stats.py`. CLAUDE.md의 'Item Stats Pipeline Rules' 섹션 + Key Paths를 scrapbook 기반으로 갱신 — 인게임 `scripts/scrapbookdata.lua` → `scripts/convert-scrapbook.py` → `src/data/scrapbook-stats.ts`(자동 생성, 수동 편집 금지) 흐름 명시. 게임 업데이트 시 갱신 절차 정리. todo.md '스크랩북 데이터 마이그레이션' 섹션을 진행중→완료로 이동. 사용자 영향 없음(코드 변경 없음).",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.23.11",
    date: "2026-05-09",
    dev: [
      "feat(ops): Vercel 빌드를 사용자 영향 변경에만 한정 (#17). `vercel.json`에 `ignoreCommand: bash scripts/vercel-ignore.sh` 추가. 스크립트는 변경 파일이 `src/`, `public/`, `package(-lock)?.json`, `next.config`, `tsconfig.json`, `postcss.config`, `vercel.json`, `scripts/generate-*` 패턴에 매칭되면 build(exit 1), 그 외(`docs/`, `.claude/`, `todo.md`, `memory/`, `bun-api/`, 루트 `*.md`, `eslint.config.*`, `components.json` 등)는 skip(exit 0). `VERCEL_GIT_PREVIOUS_SHA` env var 우선 사용, 없으면 `HEAD^` fallback. 동기: Vercel은 watchdog failover 용도(CLAUDE.md Phase 6)로만 유지 중인데 매 main push마다 빌드되어 Hobby edge req 한도 잠식. `bun-api/`는 패턴에서 제외 — Vercel은 정적 export만 호스팅하고 `/api/*`는 vercel.json rewrite로 beta.dstcraft.com origin에 프록시되므로 bun-api 코드 변경은 Vercel 빌드 출력에 영향 없음. 9개 시나리오 케이스로 로컬 검증 완료. drift 위험은 사용자 영향 변경이 들어올 때 자연 해소되므로 watchdog failover 신뢰성 영향 없음.",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.23.10",
    date: "2026-05-09",
    dev: [
      "fix(seo): Recipe JSON-LD에서 nutrition 객체 제거 (#16). `src/components/seo/FoodPageContent.tsx`의 요리솥 레시피 구조화 데이터에서 `nutrition.calories: '허기 N'` 매핑 삭제. GSC가 'calories' 입력란 누락 경고를 보낸 원인 — Google Rich Results 파서는 NutritionInformation.calories 값으로 Energy 형식(`'240 calories'` 등)을 요구하는데 우리는 게임 허기를 그대로 박아넣어 파싱 실패해 missing 처리됐음. DST 게임 허기는 실제 영양 정보가 아니라 nutrition 매핑 자체가 부적절하므로 객체 통째로 제거 — 파서한테 거짓 신호 주는 것보다 정직. author(Organization)/keywords(comma-string)는 schema.org 및 Google 문서 모두 유효한 형태로 명시되어 있어 그대로 유지(GSC 보고서는 4/28 이전 캐시로 추정 — 재스캔 후 자연 해소 예상).",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.23.9",
    date: "2026-05-09",
    dev: [
      "feat(analytics): referrer 풀 URL 저장 + admin 통계 표시 (#15). bun-api `analytics_referrer_urls(url PRIMARY KEY, count, last_seen_at)` 테이블 신설 + count/last_seen_at 인덱스. `/track` 라우트가 `referrerUrl`(외부 도메인일 때만, 500자 클램프) 받아 INSERT/UPDATE upsert. `/stats`는 admin 인증된 요청에 한해 `referrerUrls: { url, count }[]` Top 50 반환(URL에 PII 가능성 있어 비-admin엔 빈 배열). 프론트는 `src/lib/analytics.ts`와 `src/app/layout.tsx` 인라인 트래킹 스크립트 모두 `document.referrer` 풀 URL 추가 전송. stats 페이지에 admin 전용 '유입 URL' CollapsibleList 섹션 추가 — Top 10 inline + DetailPanel에서 전체 50건. 도메인 referrer(`analytics_counters scope='referrer'`)는 그대로 유지하고 풀 URL은 별도 테이블이라 후방 호환. 근거: GSC/Vercel 분석에서 DC인사이드(m.dcinside + gall.dcinside) 30일 ~300명(9%) 유입 발견했으나 어떤 갤러리 글에서 들어오는지 추적 불가했던 문제 해소.",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.23.8",
    date: "2026-05-09",
    dev: [
      "feat(seo): WX-78 회로/스킬트리 페이지 sitemap priority + structured data 강화 (#14). 우선 페이지 화이트리스트 `src/lib/seo-priority.ts` 신설 — 회로 6종(zaptrocuter/chessmaster/digestion/screech/stacksize/radar) + Celestial Scion 보스 + wx-78 스킬트리 ID 등록. `sitemap.ts`에서 해당 페이지 priority 0.9(en)/0.85(ko) + changeFrequency=weekly로 격상(기본은 0.8/0.7 monthly). `SkillTreePageContent`에 VideoGame(DST 본체) + SoftwareApplication(스킬트리 시뮬레이터) JSON-LD 추가, 기존 WebPage에 `about: VideoGame` 연결. `ItemPageContent.buildItemMetadata`가 `isWx78PriorityItem(id)` 분기로 우선 아이템에 한해 title을 `(WX-78 회로/Circuit)` 형태로 변경 + description에 `WX-78 스킬트리 해금 조건/unlock requirements in the WX-78 skill tree` 키워드 삽입. HowTo JSON-LD에 `about: VideoGame` 보편 추가. 근거: GSC 28일 평균 순위 7.6위, `/ko/skill-tree/wx-78` CTR 16.6% — 회로 시리즈가 검색 트래픽 견인 중.",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.23.7",
    date: "2026-05-09",
    dev: [
      "feat(ops): bun-api 액세스 로그에 ISO 타임스탬프 prefix 추가 — `bun-api/src/index.ts`의 `logger()` print 함수를 wrapping해 모든 요청 라인 앞에 `new Date().toISOString()` 출력. 5/7 사고 RCA에서 timestamp 부재로 시간대 매칭이 불가능했던 문제 해결.",
      "feat(ops): watchdog 자동 복구 스텝 추가 — `.github/workflows/watchdog.yml`에 3/3 헬스 실패 시 Tailscale + SSH로 Mac mini에 접속해 `launchctl kickstart -k com.dstcraft.api` 실행. 활성화 조건은 `vars.WATCHDOG_AUTORECOVER=1` + secrets `TS_AUTHKEY`/`SSH_PRIVATE_KEY` + vars `WATCHDOG_MACMINI_HOST`/`USER`. launchd `KeepAlive(Crashed:true)`는 hang 케이스를 잡지 못해 5/7처럼 1시간 무응답이 발생 — 워치독 측에서 강제 kick으로 5분 내 회복 가능. 복구 후 헬스 재확인 + Telegram으로 결과 알림. `.github/workflows/README-watchdog-secrets.md` 신규에 모든 secrets/vars 설정 가이드 정리.",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.23.6",
    date: "2026-05-09",
    dev: [
      "chore(deps): @vercel/analytics 제거. Vercel → Mac mini 셀프호스팅 이주 완료 후에도 layout.tsx에 `<Analytics />` 컴포넌트가 남아 매 페이지뷰마다 `/_vercel/insights/script.js` + `/view`를 호출 → nginx 404. 분석 기간 1,415건(`script.js` 805 + `view` 610). 자체 analytics는 이미 bun-api `/api/track` + `/api/event`로 처리 중이라 불필요. layout.tsx 9·344라인, package.json dependency, package-lock.json 정리.",
    ],
    changes: {
      ko: [
        "내부 정리: 사용하지 않는 외부 분석 스크립트를 제거해 페이지 로딩 시 발생하던 백그라운드 404 요청을 없앴습니다.",
      ],
      en: [
        "Internal cleanup: removed an unused third-party analytics script, eliminating background 404 requests during page loads.",
      ],
    },
  },
  {
    version: "0.23.5",
    date: "2026-05-09",
    dev: [
      "fix(auth): API 401 토큰 만료 자동 처리. `src/lib/jwt.ts` 신설(decodeJWTPayload + isJWTValid 분리, 30초 clock-skew 버퍼). `src/lib/api-fetch.ts` 신설(apiFetch wrapper, TokenExpiredError, AUTH_EXPIRED_EVENT). useAuth가 auth:expired 이벤트로 자동 logout(state + localStorage 정리). favorites-api.ts 4개 함수(fetchFavorites/updateFavorite/fetchAllSkills/saveCharacterSkills), analytics.ts 5개 admin 함수(fetchFeedback/updateFeedbackStatus/toggleFeedbackHidden/deleteFeedback/fetchVisitors)가 wrapper 사용. fetchAnalytics는 token optional이라 inline isJWTValid 검증 + public 모드 fallback. 분석 기간 /api/skills 401 × 479건, /api/favorites 401 × 51건, /api/feedback 403 × 25건 — 전부 만료된 토큰을 들고 있는 실유저 브라우저(SamsungBrowser/iPhone Safari/Mac Safari)에서 발생. 기존엔 use-auth가 마운트 시점에만 exp 검증해서 1시간+ 열어둔 탭의 토큰은 무한히 유효 취급됨.",
    ],
    changes: {
      ko: [
        "로그인 세션이 만료되면 자동으로 로그아웃되도록 변경됐습니다. 이전에는 만료된 채로 즐겨찾기/스킬트리 동기화가 조용히 실패해 사용자가 인지하지 못했습니다.",
      ],
      en: [
        "Your session now signs you out automatically when it expires. Previously, favorites/skill-tree sync would silently fail without notice while the session was stale.",
      ],
    },
  },
  {
    version: "0.23.4",
    date: "2026-05-09",
    dev: [
      "fix(bosses): 보스 카테고리 분류 정정 5건 — daywalker2(고철덩이 늑대돼지) underground 제거(지상 폐허 보스), mutatedwarg(귀신들린 바르그) seasonal 제거 + story 추가, crabking(대게왕) ocean 추가, mutateddeerclops(수정 외눈사슴)/mutatedbearger(무장 곰소리) story 추가(시즌 의존성 유지 — 가을·겨울 일반 보스 사망 후 균열 빙의 부활 메커니즘).",
      "chore(workflow): 슬래시 명령어 책임 분리 — `/push`(commit + origin push 전용, 배포 X), `/beta` 신설(타겟 브랜치를 ../dst-craft-beta 워크트리에서 beta 머지·푸시). 두 명령 모두 타겟 인자 파싱(브랜치명/이슈번호/이슈URL/자연어).",
      "chore(workflow): 메인 워크트리 기본 브랜치를 beta → main으로 변경. beta 배포는 별도 영속 워크트리(../dst-craft-beta)에서만. CLAUDE.md Branch & Deploy Strategy 섹션 + /release·/task 스킬 본문 동기화.",
    ],
    changes: {
      ko: [
        "보스 카테고리 정정: 대게왕이 '해양 보스'에 추가됐고, 고철덩이 늑대돼지가 '지하 보스'에서 빠졌습니다.",
        "귀신들린 바르그·수정 외눈사슴·무장 곰소리가 '스토리 보스'에 표시됩니다 (천상의 귀공자로 가는 길에 만나는 보스).",
        "귀신들린 바르그는 '시즌 보스'에서 빠졌습니다 (다른 시즌 보스와 달리 시즌 자동 등장이 아닙니다).",
      ],
      en: [
        "Boss category fixes: Crab King now appears under 'Ocean', and Scrappy Werepig no longer appears under 'Underground'.",
        "Possessed Varg, Crystalline Deerclops, and Armored Bearger now appear under 'Story' (prerequisites on the path to Celestial Scion).",
        "Possessed Varg removed from 'Seasonal' (unlike other seasonal bosses, it doesn't auto-spawn with the season).",
      ],
    },
  },
  {
    version: "0.23.3",
    date: "2026-05-08",
    dev: [
      "feat(feedback): 관리자 피드백 패널의 답변 영역에 별도 \"답변 저장\" 버튼 추가. 기존에는 상태 변경 버튼을 눌러야만 답글이 함께 저장되어 답글만 수정하려면 같은 상태를 다시 클릭해야 했음. handleSaveReply 핸들러를 분리해 현재 status를 그대로 유지하고 reply만 PATCH. 답글이 변경되지 않았거나 빈 입력이면 버튼 비활성화.",
    ],
    changes: {
      ko: [
        "관리자 패널에서 피드백 답변을 상태 변경 없이도 저장할 수 있게 됐습니다.",
      ],
      en: [
        "Admin feedback panel: replies can now be saved without changing the status.",
      ],
    },
  },
  {
    version: "0.23.2",
    date: "2026-05-08",
    dev: [
      "fix(stats): 관리자 통계 페이지 `접속자 상세` 표(`VisitorTable`) 시간/IP 컬럼 정리. 시간은 `toLocaleString({month,day,hour,minute,second})` → `toLocaleTimeString(\"en-GB\", {hour,minute})` 로 변경해 24h `HH:MM` 표기. IP는 inline-block + `w-[15ch]` + `truncate`로 IPv4 최대(`111.111.111.111`) 기준 고정 폭, 초과 시 ellipsis. 잘린 값은 `title` 속성으로 hover 노출.",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.23.1",
    date: "2026-05-08",
    dev: [
      "fix(bosses): 그림자 기물(shadow_chess) 카테고리에서 underground 제거 — 지상 보스(체스 조각상 3개를 세트피스에 조립 → 삭일 밤 곡괭이로 소환)인데 underground로 잘못 분류돼 있던 것을 raid 단일 카테고리로 정정.",
      "chore(skills): 스킬 시뮬 첫 접속 투어 팝오버(v0.11.8용) 컴포넌트 + DevMenu 항목 제거. 팝오버는 첫 노출 후 localStorage에 마킹되어 사실상 더 이상 표시되지 않던 잔존물.",
    ],
    changes: {
      ko: [
        "그림자 기물이 '지하 보스' 필터에 잘못 포함돼 있던 문제 수정 (지상에서 체스 조각상 조립 → 삭일 밤 소환 보스).",
      ],
      en: [
        "Fixed Shadow Pieces incorrectly appearing under the 'Underground' boss filter (it's a surface boss summoned from chess statues on a new moon).",
      ],
    },
  },
  {
    version: "0.23.0",
    date: "2026-05-08",
    dev: [
      "feat(bosses): 보스 카테고리 다중 분류 마이그레이션 — `category: BossCategoryId` 단일 필드 → `categories: BossCategoryId[]` 배열로 스키마 변경. 한 보스가 여러 분류에 동시 속할 수 있게 됨 (예: Ancient Fuelweaver = ['underground', 'story', 'raid']).",
      "feat(bosses): 카테고리 셋 개편 — 기존 `dungeon`(코뿔소 1마리뿐) 제거, 새로 `story`(스토리 진행 보스), `underground`(지하 보스 = 동굴/폐허) 도입. 최종 7종: seasonal/story/underground/raid/ocean/event/mini. 30개 보스 전부 다중 태그 재분류.",
      "feat(items): Great Depths Worm(거대 동굴지렁이, prefab `worm_boss`) 누락 등록 — 인게임 소스(scripts/prefabs/worm_boss.lua, tuning.lua) 기준. HP 5000, damage 14, spine reflect 14. categories=['underground','raid']. 임시 portrait는 chesspiece_wormboss.png 복사 사용.",
      "feat(items): Wrathful Rabbit King(분노한 토끼왕, prefab `rabbitking_aggressive`) 누락 등록 — Year of the Rabbit 이벤트 보스. HP 2000, damage 75. loot: monstermeat + beardhair×2 + rabbitkingspear. categories=['event','mini']. 임시 portrait는 rabbitking_lucky.png 복사 사용.",
      "data(bosses): bossCategories 배열에 story/underground 추가, 기존 dungeon 제거. 대표 보스: story=stalker_atrium, underground=minotaur.",
      "data(loot): wormlight(발광 베리), beardhair(수염털), rabbitkingspear(토끼왕의 곤봉), chesspiece_wormboss_sketch(거대 동굴지렁이 조각상 도면) 한글명 추가.",
      "i18n: boss_dungeon → boss_underground 리네임 + boss_story 신규. labels.ts(SEO)도 bcDungeon → bcUnderground + bcStory 동일 적용.",
      "refactor(seo): BossPageContent의 categoryKey/categoryColors/relatedBosses, seo-text.ts의 categorySeasons/categoryTipsKo/strategy 분기 모두 `boss.categories[0]` primary 또는 `categories.includes()` 매칭으로 마이그레이션. relatedBosses는 카테고리 교집합 매칭으로 변경.",
      "refactor(ui): BossesApp.tsx의 필터(`b.category === selectedCategory` → `b.categories.includes(...)`) + Detail panel 태그 칩(단일 → 다중) 마이그레이션.",
      "검증: tsc --noEmit clean, npm run build 성공.",
      "참고: Challenge Board mod(Workshop #3565356900)와 비교해 누락 보스 식별. Shadow Rifts 보스(Ink Blight 4종, Mega Blight)는 epic 태그 없는 rift event 적이라 보스 탭에서 제외, Mini 후보(Ewecus, Koalefant, Varglet, Birchnut Tree 변종)는 일반 elite 몹이라 제외.",
    ],
    changes: {
      ko: [
        "보스 분류 체계 개편 — 한 보스가 여러 카테고리에 속할 수 있게 됐습니다 (예: 고대의 연료직공 = 지하/스토리/레이드).",
        "새 카테고리 '스토리 보스' 추가, '던전 보스' → '지하 보스'로 변경 (의미가 더 정확해졌습니다).",
        "신규 보스 '거대 동굴지렁이(Great Depths Worm)' 추가 — 동굴 폭포 지대에 등장하는 거대 지렁이 보스.",
        "신규 보스 '분노한 토끼왕(Wrathful Rabbit King)' 추가 — Year of the Rabbit 이벤트 보스.",
        "보스 상세에 분류 칩이 모두 표시되도록 변경 (이전: 1개 / 변경: 해당 보스의 모든 분류).",
      ],
      en: [
        "Reworked boss categorization — a single boss can now belong to multiple categories (e.g. Ancient Fuelweaver = Underground / Story / Raid).",
        "Added new 'Story' category; renamed 'Dungeon' → 'Underground' for clarity.",
        "Added missing boss 'Great Depths Worm' — giant worm boss in the cave grotto.",
        "Added missing boss 'Wrathful Rabbit King' — Year of the Rabbit event boss.",
        "Boss detail now shows all category chips (was: only the first).",
      ],
    },
  },
  {
    version: "0.22.8",
    date: "2026-05-08",
    dev: [
      "fix(pwa): apple-touch-startup-image href에 ?v=${APP_VERSION} query string 추가 — iOS가 같은 URL의 splash 이미지를 영구 캐시하는 문제 회피. 0.22.7에서 splash bg를 흰색으로 바꿨는데도 사용자 디바이스가 빨간색 splash를 계속 보던 원인. 매 APP_VERSION bump마다 query 변경 → iOS 새 URL로 인식 → 재다운로드.",
    ],
    changes: {
      ko: [
        "iOS PWA splash가 이전 버전 이미지로 계속 표시되던 문제 수정 — 이번 배포부터는 매 버전마다 자동 갱신됩니다. 홈 화면 아이콘 삭제 후 재추가하면 새 splash가 적용됩니다.",
      ],
      en: [
        "Fixed iOS PWA splash sticking to old cached image — now auto-refreshes per version. Remove and re-add the home screen icon to pick up the new splash.",
      ],
    },
  },
  {
    version: "0.22.7",
    date: "2026-05-08",
    dev: [
      "fix(pwa): beta splash 배경색 빨간색(#dc2626) → 흰색(#ffffff). generate-ios-splash.mjs의 ENVS 배열에서 -beta 환경의 bg를 #ffffff로 변경.",
      "chore(pwa): beta manifest theme_color도 흰색으로 통일 — generate-manifest.cjs의 isBeta 분기 제거.",
    ],
    changes: {
      ko: [
        "iOS 베타 PWA splash 배경이 빨간색으로 표시되던 문제 수정 — 흰색으로 통일했습니다.",
      ],
      en: [
        "Fixed iOS beta PWA splash background showing red — now unified to white.",
      ],
    },
  },
  {
    version: "0.22.6",
    date: "2026-05-08",
    dev: [
      "fix(materials): wagpunk_bits 영문명 Wagpunk Bits → Scrap — 인게임 strings.lua(STRINGS.NAMES.WAGPUNK_BITS = \"Scrap\") 기준으로 보정. 한글은 이미 \"고철더미\"로 정확. B.U.D.D.Y. 등 wagpunk_bits 사용 레시피의 영문 표기가 게임 인벤토리와 일치하도록.",
      "fix(pwa): beta manifest의 name/short_name도 \"dstcraft.com\"으로 통일 — generate-manifest.cjs가 isBeta일 때 \"dstcraft.com (BETA)\" / \"dstcraft BETA\"로 분기하던 부분 제거. iOS는 apple-mobile-web-app-title보다 manifest의 short_name을 우선시하는 케이스가 있어, appleWebApp.title만 바꿔서는 홈 화면 이름이 그대로였음. manifest 자체를 통일.",
    ],
    changes: {
      ko: [
        "iOS 베타 PWA 홈 화면 이름이 여전히 \"dstcraft BETA\"로 표시되던 문제 수정 — manifest까지 통일했습니다. 기존 아이콘은 한 번 더 삭제 후 재추가하세요.",
      ],
      en: [
        "Renamed material 'Wagpunk Bits' → 'Scrap' to match the in-game name (Klei renamed it; Korean was already correct as 고철더미).",
        "Fixed iOS beta PWA home screen still showing \"dstcraft BETA\" — manifest is now unified with prod. Please remove and re-add the home screen icon once more.",
      ],
    },
  },
  {
    version: "0.22.5",
    date: "2026-05-08",
    dev: [
      "fix(pwa): iOS 스플래시 여전히 미표시 → Next.js 16 Metadata API의 `appleWebApp.capable: true`가 신규 표준 `<meta name=\"mobile-web-app-capable\">`만 출력하고 레거시 `<meta name=\"apple-mobile-web-app-capable\">`는 누락. iOS Safari는 PWA standalone 모드 활성화에 apple-prefix 메타가 여전히 필요 → layout.tsx <head>에 수동 주입.",
      "chore(pwa): appleWebApp.title을 \"dstcraft.com\"으로 통일 (prod \"Don't Craft Without Recipes\" / beta \"DST Craft (BETA)\" → 둘 다 \"dstcraft.com\"). manifest.json의 name/short_name과 일치.",
    ],
    changes: {
      ko: [
        "iOS PWA 스플래시 미표시 문제 재수정 — 기존 홈 화면 아이콘은 한 번 삭제 후 다시 추가해야 적용됩니다.",
        "iOS 홈 화면에 표시되는 PWA 이름을 \"dstcraft.com\"으로 통일 (베타도 동일).",
      ],
      en: [
        "Re-fixed iOS PWA splash screen — if you previously installed to home screen, please remove and re-add the icon.",
        "Unified iOS home screen PWA name to \"dstcraft.com\" (beta included).",
      ],
    },
  },
  {
    version: "0.22.4",
    date: "2026-05-08",
    dev: [
      "feat(items): B.U.D.D.Y.(w_radio) 누락 등록 — 인게임 소스(scripts/recipes.lua, prefabs/w_radio.lua) 기준으로 재료 wagpunk_bits×5 + transistor×2, TECH.LOST(Klei 보상 해금)이라 station=\"none\", 카테고리는 DECOR 필터에 맞춰 [\"decorations\"]. 한글명/설명은 ko.po 기준(이름 'B.U.D.D.Y.', 설명 '어디서 오는 신호일까요?').",
      "asset: public/images/game-items/w_radio.png 추가 (위키 dropped 이미지 → sips 64x64 리사이즈).",
      "data(locales/ko): items에 w_radio 항목 추가.",
    ],
    changes: {
      ko: [
        "신규 아이템 'B.U.D.D.Y.' 추가 — 라디오 퍼즐(Exspectamus) 보상으로 해금되는 농장 자동 관리 기기. 잡동사니 5 + 전기 장치 2로 제작, 주변 작물을 자동으로 돌봅니다.",
      ],
      en: [
        "Added missing item 'B.U.D.D.Y.' — Klei reward unlock from the Exspectamus radio puzzle. Crafted from 5 Scrap + 2 Electrical Doodads; automatically tends nearby farm plants.",
      ],
    },
  },
  {
    version: "0.22.3",
    date: "2026-05-08",
    dev: [
      "fix(pwa): iOS 스플래시 미표시 문제 — apple-touch-startup-image media query에 'screen and' 접두사 누락으로 iOS Safari가 매칭 실패하던 문제 수정. 로고 크기 25% → 40%로 시인성 개선.",
      "chore: .claude/scheduled_tasks.lock gitignore 처리.",
      "docs(workflow): CLAUDE.md Branch & Deploy Strategy 갱신 — 단일/다중 세션 무관하게 'git worktree + feature 브랜치' 기본값으로 통일. 다른 세션 존재 여부를 안정적으로 판단 불가 → '항상 격리'로 결정.",
      "todo: 트래픽·SEO 인사이트 액션 5건 추가 (WX-78 페이지 SEO 강화, referrer 풀 URL 저장, 싱가포르 봇 검증, 메인 추천 카드 bounce 개선, CF baseline 1주 누적 후 재분석).",
    ],
    changes: {
      ko: [
        "iOS에서 PWA로 설치한 경우 앱 로딩 스플래시가 표시되지 않던 문제를 수정했습니다. 로고 크기도 키워 시인성을 개선했습니다.",
      ],
      en: [
        "Fixed missing splash screen on iOS PWA installs. Also bumped logo size for better visibility.",
      ],
    },
  },
  {
    version: "0.22.2",
    date: "2026-05-08",
    dev: [
      "refactor(skills): WX-78 스킬트리 details.en 영문을 Klei 공식 어휘로 정렬 — max HP→max Health, sanity-regen gear→Sanity from clothing, enemy sanity drain aura→negative sanity auras, hunger rate→Hunger drain, Scout/Zap/Scanner drone→Roto-Mapper/Zaptrocuter/Bio Scanalyzer, AoE blast→area electric blast, cone flashlight→directional cone of light, mole vision tint→inverted Mole Hat vision, vs Shadow/Lunar→damage to Shadow/Lunar 등 13건. SKILL.md 'Klei vocabulary is the bar' 룰 적용.",
    ],
    changes: {
      ko: [],
      en: [
        "WX-78 skill tree English descriptions now use Klei's official in-game vocabulary (e.g. Roto-Mapper / Zaptrocuter / Bio Scanalyzer, Sanity from clothing, negative sanity auras).",
      ],
    },
  },
  {
    version: "0.22.1",
    date: "2026-05-08",
    dev: [
      "feat(pwa): iOS 공식 apple-touch-startup-image 도입 — 18개 기기 사양(src/lib/ios-splash-devices.json)을 single source로, scripts/generate-ios-splash.mjs가 sharp로 prod(흰색)/beta(빨강) 환경별 PNG 72장 자동 생성. 기존 #app-loading JS 오버레이 제거 (iOS는 standalone 모드에서 첫 페인트까지 OS 스플래시 표시 → 커스텀 오버레이가 오히려 깜빡임 유발). viewport themeColor 라이트/다크 동적 분기 (#ffffff / #0a0a0c).",
      "feat(pwa): beta 빌드 전용 manifest + BETA 배지 아이콘 — scripts/generate-beta-icons.mjs가 sharp로 6종 변형에 빨간 BETA 띠 합성, generate-manifest.cjs가 NEXT_PUBLIC_DEPLOY_ENV=beta일 때 name/theme_color/icons 분기. layout.tsx의 SITE_URL/title/icons 메타도 동일 env로 분기. .github/workflows/deploy-beta.yml에서 beta 스텝에 env 직접 주입.",
      "fix(skills): WX-78 영문 stat row 표시 정확도 — 영문 vital(허기 소모/정신력 오라/의복 회복) 추출 누락/중복 수정, 소켓 prefix 콤마/마침표 매칭 보강. Circuit Board detail에도 동일 vital 추출 헬퍼 적용 (refactor: 헬퍼 분리).",
      "docs(write): /write 스킬에 영문 작성 출처 우선순위 명시 — 인게임 텍스트 > 스크랩북 > 창작.",
    ],
    changes: {
      ko: [
        "iOS에서 PWA로 설치한 경우, 첫 로딩 화면(스플래시)을 OS 공식 방식으로 개선 — 화면 깜빡임 제거.",
        "WX-78 스킬트리 영문 표시 정확도 개선 — 일부 모듈 효과(허기 소모, 정신력 오라, 의복 회복)가 중복되거나 누락되던 현상 수정.",
      ],
      en: [
        "iOS installed PWA now uses Apple's official splash screens — eliminates the brief flash on launch.",
        "Improved WX-78 skill tree English text accuracy — fixed duplicate/missing module effects (Hunger Drain, Sanity Aura, Dapperness).",
      ],
    },
  },
  {
    version: "0.22.0",
    date: "2026-05-08",
    dev: [
      "release: beta 0.21.15 → 0.21.30 누적 변경분 main 승격. 핵심 주제 두 갈래 — (1) WX-78 스킬트리 디테일 패널 대규모 정비, (2) 배포 청크 캐시 UX.",
      "feat(skills): WX-78 현황 패널을 stat row 중심 구조로 재편. 이동속도/방어력/둔화 저항/체온/부패 속도/건조 속도/정신력 감소 오라/의복 정신력 회복/허기 소모 감소/화염 피해 저항 — 모듈 카운트 기반 자동 합산값을 stat row로 노출, 카드 list에서 중복 텍스트 strip. 클릭 시 DetailPanel에 메커닉 + 기여 모듈 breakdown.",
      "feat(skills): DetailHeader / TypeChip / TagChip 등 공용 컴포넌트로 효과/스킬/통계 디테일 분기를 통일. 인게임 ItemDetail 스타일(아이콘 카드 + 제목 + 서브타이틀 + 알파/베타/감마 배지 + 카운트 칩) 일관 적용.",
      "refactor(ui): StatBox 공용 컴포넌트 추출 — 요리 RecipeDetail의 stats box + WX-78 stat row 단일 컴포넌트화. 색상은 +값=초록 / 부패 +값=빨강 시멘틱.",
      "feat(skills): 냉각/발열 회로 본문 수치를 count로 곱한 누적값 표시 (게임 소스 추출 additive linear 케이스: MINTEMPCHANGE_PER_MODULE × count, preserver lean × PERISH_RATE_MODULELEAN, heat_activate maxDryingRate += 0.1).",
      "fix(skills): WX-78 details 인게임 코드 대조 검증 후 7건 수정 — alphabuffs_2 빈부스터 dapperness +30%, Hardy 'damage taken' 의미 명확화, betabuffs_1 Thermal ×2/면역 정정, Refrigerant 화염 피해만, Chorusbox 인어, Rangebooster 0.65/0.8, Electrification 약 15/12/10회. 이외 합산 카드 클릭 버그 / 둔화 저항 아이콘 / 빈부스터 비문 등 잔손질.",
      "fix(deploy): chunk-load 에러 UX — layout.tsx에 매처 6종 + retry 2회 + 2회차 ?_v=APP_VERSION cache-bust + 감지 즉시 visibility hidden으로 React 에러 boundary 렌더 가림. sw.template.js의 _next/ fetch가 .js/.css 404 받으면 활성 윈도우에 CHUNK_MISSING postMessage → 동일 silent reload 경로로 위임 (script 태그 우회 fetch 안전망).",
      "fix(settings): 개발자 메뉴 토글 useState lazy 초기화로 변경 — 마운트 즉시 localStorage 값 반영, isAdmin 비동기 로드와의 타이밍 불일치로 잠깐 보이던 flicker 제거.",
    ],
    changes: {
      ko: [
        "WX-78 스킬트리 상세 패널 대대적인 정비 — 이동속도, 방어력, 체온, 부패 속도, 정신력 오라 등을 한눈에 보는 수치 행으로 정리하고, 클릭하면 어떤 모듈이 얼마씩 기여하는지 분해해서 보여줍니다.",
        "WX-78 모듈 효과 수치 검증 — 인게임 코드와 대조해 빈부스터/하디/단열/냉매/합창 모듈 등 7개 항목의 잘못된 수치를 수정했습니다.",
        "냉각/발열 회로를 여러 개 끼웠을 때 누적 수치(예: 2개 → 체온 -40°)를 본문에서 바로 볼 수 있게 수정.",
        "배포 직후 잠깐 에러 메시지가 깜빡이고 자동 새로고침되던 현상을 제거 — 새 빌드로의 전환이 보이지 않게 처리됩니다.",
      ],
      en: [
        "Major overhaul of the WX-78 skill tree detail panel — movespeed, armor, temperature, perish rate, sanity aura and more are now consolidated into stat rows, and clicking each shows a breakdown of contributing modules.",
        "Verified WX-78 module values against in-game code — corrected 7 entries (Bean Booster, Hardy, Thermal, Refrigerant, Chorusbox, etc.).",
        "Cold/heat circuits now show cumulative values inline when stacked (e.g. 2× cold → temperature −40°).",
        "Eliminated the brief error flash + auto-refresh that could appear right after a deploy — recovery is now invisible.",
      ],
    },
  },
  {
    version: "0.21.30",
    date: "2026-05-08",
    dev: [
      "fix(deploy): chunk-load 에러 UX — 새 빌드 직후 옛 HTML이 가리키는 _next/ chunk가 사라졌을 때 Next.js 클라이언트 에러 UI가 잠깐 보이고 reload되는 증상 제거. (1) layout.tsx의 chunk-retry IIFE를 SW 등록 블록 위로 이동시켜 window.__dstChunkReload 노출. 매처 6종(ChunkLoadError/Loading chunk/Loading CSS chunk/Failed to load/error loading dynamically imported module/Importing a module script failed)으로 확대, retry 1→2회 + 2회차에 ?_v=APP_VERSION cache-bust, 감지 즉시 e.preventDefault() + documentElement.style.visibility='hidden'으로 React 에러 boundary 렌더 가림, error 리스너는 capture phase 등록. (2) sw.template.js의 _next/ fetch가 .js/.css 404 받으면 모든 활성 윈도우에 postMessage({type:'CHUNK_MISSING'}) 브로드캐스트, layout.tsx의 SW message 핸들러가 받아 동일 silent reload 경로로 위임 — script 태그 우회 fetch에도 안전망 동작.",
    ],
    changes: {
      ko: ["배포 직후 에러 메시지가 잠깐 깜빡이고 새로고침되던 현상 제거 — 자동 재시도가 보이지 않게 처리됨"],
      en: ["Eliminated the brief error flash + auto-refresh that could appear right after a deploy — recovery is now invisible"],
    },
  },
  {
    version: "0.21.29",
    date: "2026-05-08",
    dev: [
      "fix(settings): 개발자 메뉴 토글 — useState lazy 초기화로 변경하여 마운트 즉시 localStorage 값 반영. 기존엔 기본값(true)로 마운트 후 useEffect에서 비로소 localStorage 읽어 false로 갱신했는데, isAdmin 비동기 로드와 타이밍이 어긋나 OFF 상태인데도 메뉴가 잠깐 보이는 flicker 발생. PWA/배포 후 fresh mount마다 재현되어 사용자 입장에선 \"꺼놨는데 자꾸 켜짐\"으로 인식됨. devMenuEnabled는 isAdmin 게이트 안에서만 사용되므로 SSR HTML에 노출되지 않아 lazy 초기화로 hydration 불일치 우려 없음",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.28",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 의복 정신력 회복 / 허기 소모 감소도 stat row로 이동, 머지 카드 list 렌더링 제거",
      "  · 의복 정신력 회복: 태머센터(walrushat.png) 아이콘",
      "  · 허기 소모 감소: 허기의 허리띠(armorslurper.png) 아이콘",
      "  · Row 4 (alpha-buff aggregated): 정신력 감소 오라 + 의복 정신력 회복 + 허기 소모 감소 (3 columns)",
      "  · Row 5 (beta-buff): 화염 피해 저항 (단일)",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.27",
    date: "2026-05-08",
    dev: [
      "refactor(ui): StatBox 공용 컴포넌트 추출 (src/components/ui/StatBox.tsx) — 요리 RecipeDetail의 stats box + WX-78 현황 stat row가 동일 컴포넌트 사용. 한 곳 수정하면 양쪽 반영 (사용자 피드백 #965 \"이거 컴포넌트화 하면 일일히 양쪽 수정 안해도 되자나?\")",
      "feat(skills): WX-78 stat row에 색상 적용 (statColor) — 요리 RecipeDetail과 동일한 +값=초록 / 부패 +값=빨강 시멘틱. 사용자 입장 좋은 효과는 초록, 나쁜 효과는 빨강",
      "feat(skills): 정신력 감소 오라 + 화염 피해 저항 stat row 추가 (Row 4) — 사용자 피드백 #963 #964",
      "  · 정신력 감소 오라: 비퀸 모자(hivehat.png) 아이콘",
      "  · 화염 피해 저항: 비늘(dragon_scales.png) 아이콘",
      "  · 화염 저항 메커닉: 각 cold + Beta T1 모듈마다 -50% (cap 100% at 2+)",
      "  · 카드 list에서 sanity-aura 머지 카드 제거, fire-resist 행 제거 → stat row가 유일 표시",
      "  · 클릭 시 DetailPanel breakdown",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.26",
    date: "2026-05-08",
    dev: [
      "fix(skills): 효과 detail 패널 — 효과를 메인으로, 모듈은 출처(secondary)로 되돌림 (사용자 피드백 #960). 효과 텍스트가 큰 텍스트로 위, 모듈 카드는 작게 아래. 통계 detail(movespeed/armor/...)은 stat이 메인이므로 DetailHeader 스타일 유지",
      "refactor(skills): 인라인 칩(베타/×2/스킬 강화)을 기존 TagChip 컴포넌트로 통일 — 사용자 피드백 #959 \"x2같은건 이미 사용하는 디자인이 있고 태그필도 이미 쓰고 있는게있는데\". TypeChip 커스텀 컴포넌트 제거, 크래프팅 ItemDetail이 쓰는 TagChip 패턴 그대로 사용",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.25",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 stat row 추가 — 체온/부패 속도/건조 속도. cold/heat 모듈 카운트 기준 자동 계산 (사용자 피드백 #955)",
      "  · 체온: (heat − cold) × 20° (signed)",
      "  · 부패 속도: (heat − cold) × 25% (signed, + = 빠른 부패)",
      "  · 건조 속도: heat × 10% (heat-only)",
      "  · 아이콘: heatrock.png / ui/perish.png / meatrack.png",
      "  · 클릭 시 DetailPanel — 메커닉 설명 + 기여 모듈(발열 회로 ×N → +N° / 냉각 회로 ×N → −N° 등)",
      "feat(skills): cold/heat 모듈 본문에서 체온/부패/건조 부분 strip — stat row와 중복 방지. 남는 텍스트는 \"주변 생존자의 체온도 낮춰/높여준다.\"만 카드 표시. applyCountToBody는 stripCountedStatsFromBody로 대체",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.24",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 Detail 패널 디자인 통일 — 크래프팅 ItemDetail 스타일(아이콘 카드 + 제목 + 서브타이틀 + 배지 + 우측 값)로 effect/skill/movespeed/armor/slow/neg_aura/dapper/hunger_drain/vital 모든 분기 통합 (사용자 피드백 #953 '대리석 씨앗쪽이 보기 좋아 보임')",
      "feat(skills): DetailHeader 공용 컴포넌트 + TypeChip 추출. 효과 헤더에 모듈 아이콘 56px + 한글/영문 이름 + 알파/베타/감마 칩 + 카운트 칩 + 스킬 강화 칩 일관 표시",
      "feat(skills): 합산 stat 헤더 아이콘 — 정신력 감소 오라=초연산 회로, 의복 정신력 회복=고급 모자, 허기 소모 감소=고급 위장 회로, 체/허/정 vital=health/hunger/sanity UI 아이콘",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.23",
    date: "2026-05-08",
    dev: [
      "fix(skills): 냉각/발열 회로 본문 수치를 count로 곱해 누적값 표시 — 2개 끼면 \"체온이 40도 낮아지고\", \"부패 속도가 50% 감소한다\", 발열 2개면 \"생물이 죽는 속도가 20% 증가\". 게임 소스 확인된 additive linear 케이스만 매칭 (wx78_moduledefs.lua MINTEMPCHANGE_PER_MODULE × count, wx78_common.lua preserver = 1 + lean × PERISH_RATE_MODULELEAN, heat_activate maxDryingRate += 0.1)",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.22",
    date: "2026-05-08",
    dev: [
      "fix(skills): 둔화 저항 stat box 아이콘 → 돼지 등가방(piggyback.png). 초가속 회로(wx78module_movespeed2)에서 교체",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.21",
    date: "2026-05-08",
    dev: [
      "fix(skills): 소켓 prefix regex 중복 박힌 텍스트(\"소켓 3개 필요. 소켓 3개 필요. ...\" — heat 모듈) 1번만 strip되던 문제. +로 1번 이상 매칭하도록 수정 (Wx78StatusPanel + Wx78CircuitBoard 동일 적용)",
      "fix(skills): 동일 텍스트 dedupe — light(발광 회로) + light2(초발광 회로)가 모두 \"빛을 발산한다.\" 같은 효과 문구를 가져 카드 2장 표시되던 문제. text+skillId 키로 dedupe해 1장만 표시",
      "fix(skills): heat 모듈 buff 텍스트 count 분기 — \"빙결 저항 효과를 얻으며, 2개를 장착하면 빙결에 면역이 된다\" → 1개 장착 시 \"빙결 저항 효과를 얻는다\", 2개+ 장착 시 \"빙결에 면역이 된다\". simplifyConditionalBody 함수 도입",
      "refactor(skills): Detail 패널 contributor li 블록을 BreakdownRow 공용 컴포넌트로 추출 — movespeed/armor/slow/neg_aura/dapper/hunger_drain/vital 6곳에서 동일 구조 반복되던 것 정리 (사용자 피드백 #938)",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.20",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 현황 — alpha 회로 buff 머지 카드 3종. 모듈마다 한 줄씩 보이던 중복 제거하고 합산값 1장씩으로 압축",
      "  · 정신력 감소 오라 영향 (T1 학습): 곱연산 product (예: maxsanity1+maxsanity+bee → 0.8×0.5×0.5=0.2 → '−80%')",
      "  · 의복에 의한 정신력 회복 (T2 학습): 합연산 sum (예: 10%+30%+30% → '+70%')",
      "  · 허기 소모 감소 (T1/T2 변동): 곱연산 product. T2 우선 (T1 supersede)",
      "feat(skills): bee compound 텍스트(\"의복 정신력 회복 25% 증가하고, 실드 ...\")에서 dapper 부분 자동 분리. 실드 메커닉만 별도 row로 유지",
      "feat(skills): 합산 카드 클릭 시 DetailPanel breakdown — 출처 스킬, 스택 방식(곱/합연산), 기여 모듈별 per-module % 표시",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.19",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 stat box 아이콘을 게임 PNG로 교체 — 방어력=대리석 갑옷(armormarble), 이속=워킹 케인(cane), 둔화 저항=초가속 회로(wx78module_movespeed2). lucide 아이콘(Shield/Zap/Snowflake) 제거, 일관된 인게임 비주얼",
      "feat(skills): vital 합산 카드(\"최대 체력이 240 증가한다.\" 류) 카드 리스트에서 제거 — 헤더의 stat box(체/허/정)에서 이미 표시되고 있어 중복. compound 패러그래프(허기 소모 -20%, bee 회복 효과 등)는 vital 부분만 잘라낸 본문으로 그대로 별도 row 표시",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.18",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 현황 패널 — 방어력/이동 속도/둔화 저항 stat row 추가 (vital row 아래). 카드 리스트에서 해당 행 제거 → 헤더 stat box로만 표시. 각 box 클릭 시 DetailPanel breakdown",
      "feat(skills): 둔화 저항 합산 — 게임 메커닉 (wx78_common.lua COMMON_ModifySpeedMultiplier): chip 1개당 25% 둔화 회복, 4개 이상 100% 무효. Beta Tinkering II 학습 시에만 활성. 차감(−) 표시",
      "fix(skills): VitalStat 컴포넌트 — iconSrc(이미지) 또는 iconNode(ReactNode) 둘 다 받도록 확장. display prop으로 포맷된 표시값(\"+12.5%\", \"−50%\") 직접 전달 가능",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.17",
    date: "2026-05-08",
    dev: [
      "fix(skills): WX-78 합산 카드(이동속도/방어력) 클릭 시 DetailPanel 안 열리던 버그. SelectedDetail kind에 movespeed/armor 추가, 각 분기 렌더링 — 기여 모듈 + chip 합/lookup table / pct 합 + 출처 스킬 표시",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.16",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 현황 패널 — 이동속도 합산 카드. movespeed/movespeed2 모듈 본문(\"1개=25%, 2개=40%, 3개=50%\" lookup table)을 현재 chip 합계에 해당하는 단일 값으로 압축 표시 (예: 1 chip → \"이동 속도가 25% 증가한다.\"). TUNING.MOVESPEED_CHIPBOOSTS=[0,0.25,0.4,0.5] 인덱스 lookup",
      "feat(skills): WX-78 현황 패널 — 방어력 buff 합산. maxhealth(2.5%) + maxhealth2(5%) + Tinkering II 학습 시 7.5% 합산 카드 1장으로. additive sourcemodifierlist 메커닉 기준",
      "note: 정신력 감소 오라 영향(maxsanity1 -20%, maxsanity -50%, bee -50%)은 multiplicative 스택 메커닉(SourceModifierList product)이라 단순 합산 못함 → 이번엔 per-module 표시 유지. 추후 product 합산 카드로 전환 검토",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.15",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 현황 패널 UI 회로판 상세와 통일 — RowSection(활성 효과/스킬 강화 효과/회로 시스템 강화 구분) 제거, 모든 효과 카드를 회로판 상세 ScrapbookEffects와 동일한 패러그래프 카드 스타일로",
      "feat(skills): EffectCard 공용 컴포넌트로 추출 — Wx78CircuitBoard.ScrapbookEffects + Wx78StatusPanel 양쪽에서 재사용. 스킬 학습 헤더(점 인디케이터 + 학습됨/미학습) 동일",
      "feat(skills): 현황 패널 vital(체/허/정) 카드 합산 — 같은 vital을 올리는 회로 여러 개면 '최대 N이 V 증가한다.' 1장으로 합쳐 표시 (예: maxsanity1 +40 + maxsanity +100 → '최대 정신력이 140 증가한다.'). compound 패러그래프(maxhunger의 '최대 허기 +100 + 허기 소모 -20%', bee의 '+100 정신력 + 회복' 등)는 vital 부분만 분리하여 합산하고 나머지는 그대로",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.14",
    date: "2026-05-08",
    dev: [
      "fix(data): 연산 회로(maxsanity1) 정신력 +100 → +40 재보정 — 한글 ko.po의 '+100' 표기는 인게임 번역 버그였음. 영문/실제 코드(tuning.lua, scrapbook 영문) 모두 +40. 0.21.13에서 한글 표기 따라간 것을 영문/코드 기준으로 되돌림. 스킬트리 회로판/현황의 maxSanity 기여도 + 제작탭(ItemStatsPanel)의 specialinfo_ko 표시 모두 +40으로 일치",
      "feat(scrapbook): convert-scrapbook.py에 KO_TRANSLATION_FIXES dict 추가 — ko.po의 알려진 번역 버그를 변환 단계에서 자동 보정 (현재 maxsanity1 한 항목)",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.13",
    date: "2026-05-08",
    dev: [
      "feat(DetailPanel): hideClose prop 추가 — WX-78 상세 패널에선 X 닫기 아이콘 숨김 (오버레이 클릭으로 닫음)",
      "fix(skills): vital DetailPanel 'WX' 텍스트 박스 → wx78 캐릭터 portrait 아이콘으로 변경",
      "fix(data): 연산 회로(maxsanity1) 정신력 +40 → +100으로 보정 — 한글 인게임 스크랩북·제작탭 표기와 일치 (영문은 +40으로 mod 번역 차이) [0.21.14에서 되돌림 — 한글이 버그]",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.12",
    date: "2026-05-08",
    dev: [
      "fix(skills): 회로 타입 라벨 일관성 — TYPE_COLORS/TYPE_LABEL/typeLabel을 wx78-circuits.ts로 이동, 두 컴포넌트 공유. 현황 DetailPanel에서 raw 'alpha'/'ALPHA'로 보이던 부분도 typeLabel(locale)로 통일 (한글: 알파, 영문: Alpha)",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.11",
    date: "2026-05-08",
    dev: [
      "fix(skills): 회로판/현황 푸터 위치 — 컨텐츠가 짧을 때 푸터가 화면 중간에 뜨던 문제. 컨테이너에 min-h-full + flex flex-col, 푸터에 mt-auto 적용해 항상 화면 하단",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.10",
    date: "2026-05-08",
    dev: [
      "fix(skills): 현황 패널 row 텍스트를 회로판 상세 ScrapbookEffects의 paragraph 그대로 사용 (인게임 한국어)",
      "fix(skills): 회로 시스템 강화 row(분리/충전/슬롯)는 스킬트리 desc 그대로 사용 (예: '모든 회로 바에 슬롯이 1개 추가됩니다')",
      "feat(skills): 최대 체력/허기/정신력에 WX-78 기본값 100/100/100 깔고 회로 합산 — Detail panel에 'WX-78 기본 100 + 회로별 +N' 구성 표시",
      "feat(skills): 현황 row 클릭 시 DetailPanel — 출처 회로(이미지+이름+×N+타입)와 스킬 buff 표시",
      "refactor(skills): 활성 효과 vs 스킬 강화 효과 두 섹션으로 분리",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.9",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 현황 패널 대대적 리팩터 — 회로별 카드 섹션 폐기, 모든 stat/cap을 row로 통일. 각 row 클릭 시 DetailPanel에 기여 회로·스킬 표시",
      "fix(BetaBadge): 좌상단 사선 띠 폐기, 탭바 첫 자리(제작 왼쪽)에 sticky-left BETA 인디케이터 추가",
      "fix(skills): 회로 상세의 '제작탭에서 자세히 보기' 버튼을 한 줄 → 헤더 우측 ExternalLink 아이콘만",
      "fix(skills): 회로판 카드 컨테이너에 px-3 추가 (제작탭 패턴)",
    ],
    changes: {
      ko: [],
      en: [],
    },
  },
  {
    version: "0.21.8",
    date: "2026-05-08",
    dev: [
      "fix(skills): 회로 카드/상세의 타입 색상 배경 제거 (사용자 요청)",
      "feat(devmenu): '현황: 모든 문구 표시' 토글 추가 — 모든 회로 +1 + 모든 회로 스킬 학습 가정. 콘텐츠 검토용",
      "feat(skills): 현황판이 dev 모드 시 amber 배너 + 모든 항목·캡션 강제 표시",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.21.7",
    date: "2026-05-08",
    dev: [
      "feat(skills): 스킬 공유 URL에 회로 장착 상태 포함 — encodeCircuits/decodeCircuits, 'c' 파라미터로 base64url JSON",
      "refactor(skills): useWx78Circuits hook을 SkillSimulatorApp으로 lift up — share/import에서 회로 접근 가능",
      "feat(skills): 회로 상세 패널에 '제작탭에서 자세히 보기' 버튼 추가 — onViewItem prop으로 ItemDetail 점프",
      "feat(skills): 현황판 메인 능력치(체력/허기/정신력)를 요리 StatBox 스타일로 — '+' 기호 제거 (최대 스탯 인지 명확)",
      "feat(skills): 현황판에 '장착 회로 효과' 섹션 추가 — 각 회로별 ScrapbookEffects 카드, 학습 스킬 반영",
      "fix(skills): 회로판 상세의 +/− 버튼을 고정폭 stepper로 변경 — 슬롯 부족 텍스트로 위치가 흔들리던 문제 해결, 연속 탭 가능",
      "fix(BetaBadge): 사선 띠 박스/글자 더 크게 (140×140, 13px font-black, tracking-[0.22em])",
      "fix(skills): 회로판/현황 컨테이너 max-width를 max-w-2xl로 통일 (스킬트리와 일치)",
      "revert(SupportPill): 패딩/사이즈 원래대로 복원",
    ],
    changes: {
      ko: [
        "WX-78 빌드 공유 시 장착 회로도 함께 공유됨 (URL ?c= 파라미터)",
        "회로 상세에서 '제작탭에서 자세히 보기' 버튼으로 한 번에 이동",
        "현황판 체력/허기/정신력 표시를 요리 상세 스타일로 통일 — 회로로 늘어나는 최대치를 한눈에",
        "현황판에 장착 회로별 상세 효과(스크랩북) 표시 — 학습한 스킬에 따라 강화 효과 진하게",
        "회로 상세의 +/− 버튼이 슬롯 상태 따라 위치 흔들리던 문제 수정",
        "베타 사선 띠 더 크고 진하게",
      ],
      en: [
        "Sharing a WX-78 build now includes equipped circuits (?c= URL param)",
        "Circuit details now have a 'View in Crafting Tab' jump button",
        "Status panel HP/Hunger/Sanity display now matches cooking-detail StatBox style — clearer view of max stat increase",
        "Status panel now lists per-circuit scrapbook effects, dimming buffs whose skill isn't learned",
        "Fixed circuit +/− buttons shifting position when slots are full",
        "Beta corner ribbon enlarged and bolder",
      ],
    },
  },
  {
    version: "0.21.6",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 서브탭 아이콘 교체 — 스킬트리(skill_eye), 회로판(wx78_moduleremover, 회로 추출기), 현황(scandata)",
      "feat(skills): 스크랩북 텍스트 가공 표시 — 첫 단락(회로판 호환·스캔) 제거, 둘째 단락에서 '소켓 N개 필요' 제거. 스킬 강화 단락은 학습 여부에 따라 정상/딤 처리 + indicator",
      "fix(skills): 회로 카드 카운트 뱃지 잘림 수정 — 이미지 박스 overflow-hidden 제거 + z-index",
      "fix(BetaBadge): 사선 띠를 더 진하게 (amber-500/85, ring 추가)",
      "fix(Footer): 푸터 압축 — SupportPill 패딩 축소 (py-1.5 → py-0.5, pt-1 → pt-0.5)",
    ],
    changes: {
      ko: [
        "WX-78 서브탭 아이콘 정정 (스킬트리/회로 추출기/생체 데이터)",
        "회로 상세 효과 표시 정리 — 중복되는 회로판 호환·소켓 정보 제거. 스킬 강화 효과는 학습 여부에 따라 진하게/흐리게 표시",
        "회로 카드 우하단 카운트 뱃지가 잘리던 문제 수정",
        "베타 사선 띠를 더 잘 보이게 진하게 변경",
        "푸터 두께 축소",
      ],
      en: [
        "Corrected WX-78 sub-tab icons (skill, module remover, scandata)",
        "Cleaned up circuit effect display — removed redundant board/socket info. Skill-buffed effects now dim when the buff skill isn't learned",
        "Fixed clipped count badge on circuit cards",
        "Made beta corner ribbon more visible",
        "Tightened footer padding",
      ],
    },
  },
  {
    version: "0.21.5",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 회로 상세 패널을 인게임 스크랩북 텍스트(specialinfo_ko/en)로 대체 — 우리가 다듬던 caps/buffs.caps 자리에 인게임 원문 통째 표시",
      "feat(BetaBadge): 베타 뱃지를 화면 좌상단 사선 띠로 변경 — 반투명 + pointer-events:none (터치 방해 X). Footer의 작은 뱃지 제거",
      "refactor(BetaBadge): AppShell에 1회 마운트하도록 위치 이동",
    ],
    changes: {
      ko: [
        "WX-78 회로 상세 패널의 효과 설명을 인게임 스크랩북 한국어 텍스트로 교체 — 인게임과 100% 일치",
        "베타 사이트 표시를 좌상단 사선 띠로 변경 (반투명 — 터치 방해 없음)",
      ],
      en: [
        "Replaced WX-78 circuit detail descriptions with in-game scrapbook text — matches the game exactly",
        "Beta site indicator is now a translucent diagonal corner ribbon (no touch interference)",
      ],
    },
  },
  {
    version: "0.21.4",
    date: "2026-05-08",
    dev: [
      "fix(skills): WX-78 회로 능력 텍스트 자연스럽게 다듬음 — 음의 정신력 오라/시계태엽/회전기/광전자/음악상자 등 직역 톤 제거, 인게임 동작 기준으로 재작성",
      "feat(data): SCAN_PREFAB_KO/EN 매핑 추가 — 스캔 대상 prefab(spider, butterfly...)을 ko.po STRINGS.NAMES 기반 인게임 한글/영문명으로 표시",
      "feat(skills): WX-78 서브탭에 아이콘 — 스킬트리(Brain), 회로판(scanner_item), 현황(scandata)",
      "fix(skills): 회로판/현황 탭에 Footer 추가 — FloatingSupportPill이 다른 페이지처럼 푸터로 docking",
      "fix(skills): 회로 카드 카운트 뱃지 UI를 ItemSlot 표준에 맞춤 (bottom-right + surface-hover 배경)",
      "fix(skills): 회로 라벨 '스캔 출처' → '스캔으로 획득'",
    ],
    changes: {
      ko: [
        "WX-78 회로 효과 설명을 인게임 동작 기준으로 자연스럽게 재작성 — 시계태엽 친화/광전자 시야/회전기 도구/음악상자 인어 동료화 등 표현 정확도 개선",
        "회로의 스캔 대상 동물명을 인게임 한글명으로 표시 (spider → 거미 등)",
        "회로판/현황 탭에 캐릭터 페이지처럼 후원 필이 부드럽게 흡수되는 푸터 추가",
        "WX-78 서브탭에 아이콘 추가",
      ],
      en: [
        "Rewrote WX-78 circuit effect descriptions to match in-game behavior more naturally",
        "Scanned-from creature names now use in-game localized names",
        "Circuit Board and Status tabs now dock the floating support pill into the footer",
        "Added icons to WX-78 sub-tabs",
      ],
    },
  },
  {
    version: "0.21.3",
    date: "2026-05-08",
    dev: [
      "fix(skills): WX-78 회로판 바 색상을 인게임에 맞춤 — 알파=빨강, 베타=파랑, 감마=노랑 (기존: 노랑/파랑/보라)",
      "fix(skills): 회로판/현황 탭 하단 클리핑 추가 수정 — safe-area-inset-bottom + 5rem 패딩으로 SupportPill·홈 인디케이터에 가려지지 않도록",
    ],
    changes: {
      ko: [
        "WX-78 회로판 바 색상을 인게임과 일치시킴 — 알파(빨강) / 베타(파랑) / 감마(노랑)",
        "핸드폰에서 회로판 하단의 마지막 카드가 가려지던 문제 수정",
      ],
      en: [
        "Match in-game colors for WX-78 circuit bars — Alpha (red) / Beta (blue) / Gamma (yellow)",
        "Fixed last card being clipped at the bottom on mobile",
      ],
    },
  },
  {
    version: "0.21.2",
    date: "2026-05-08",
    dev: [
      "fix(skills): WX-78 슬롯 바 시각화 — 같은 모듈에 속한 슬롯을 한 묶음으로 표시 (1칸짜리 2개 vs 2칸짜리 1개 구분). 모듈 묶음은 한 둥근 사각형 + 내부 분할선으로 N칸을 구분",
    ],
    changes: {
      ko: [
        "WX-78 회로판 슬롯 바에서 1칸 회로 2개와 2칸 회로 1개가 구분되지 않던 문제 수정 — 같은 회로의 슬롯은 한 덩어리로 묶이고, 칸 수는 안쪽 분할선으로 표시",
      ],
      en: [
        "Fixed WX-78 slot bar visualization — slots belonging to the same module are now grouped as one block with internal dividers, distinguishing two 1-slot circuits from one 2-slot circuit",
      ],
    },
  },
  {
    version: "0.21.1",
    date: "2026-05-08",
    dev: [
      "fix(skills): WX-78 회로판 슬롯 시스템을 인게임에 맞게 수정 — 알파/베타/감마 각각 6슬롯(스킬 시 7) 별도 운용 (기존: 통합 6슬롯)",
      "feat(skills): 회로판 레이아웃 그리드 + DetailPanel(bottom sheet)로 재설계 — 카드 클릭 시 효과/스킬강화/스캔출처/장착컨트롤 표시. 한 줄 한 카드 → 4열 그리드",
      "feat(skills): 슬롯 바를 알파/베타/감마 3개로 분리 표시 — 각 바마다 색상 구분(노랑/파랑/보라), 사용/총 슬롯 별도",
      "fix(skills): 회로판/현황 탭 하단 클리핑 수정 — flex-1 min-h-0 적용",
    ],
    changes: {
      ko: [
        "WX-78 회로판 인게임 동작에 맞게 수정 — 알파/베타/감마 회로가 각각 별도 6슬롯(스킬 시 7)을 사용",
        "회로판을 그리드 레이아웃 + 상세 패널 방식으로 변경 — 카드 누르면 효과·스킬 강화·스캔 출처를 자세히 보고 그 자리에서 장착",
        "회로판/현황 탭 하단이 잘리던 문제 수정",
      ],
      en: [
        "WX-78 Circuit Board fixed to match in-game: Alpha/Beta/Gamma each have 6 slots (7 with slot upgrade) — separate, not shared",
        "Circuit Board redesigned as grid layout + detail bottom sheet — tap a card to see effects, skill buffs, scan source, and equip in place",
        "Fixed bottom clipping on Circuit Board / Status tabs",
      ],
    },
  },
  {
    version: "0.21.0",
    date: "2026-05-08",
    dev: [
      "feat(skills): WX-78 스킬트리에 서브탭 3개 추가 — 스킬트리 / 회로판 / 현황",
      "feat(data): src/data/wx78-circuits.ts — 23개 회로 모듈 정의 (인게임 wx78_moduledefs.lua + tuning.lua 기반, 알파/베타/감마 분류, slots/effects/buffs 구조화)",
      "feat(skills): Wx78CircuitBoard 컴포넌트 — 슬롯 바(6/7) + 모듈 카탈로그(타입별 그룹) + 장착/해제 (+/−) + slot_1 스킬 학습 시 슬롯 +1 자동 반영",
      "feat(skills): Wx78StatusPanel 컴포넌트 — 장착 회로와 학습 스킬을 합산해 체력/정신력/허기/이동/온도/유틸/전투 카테고리별 누적 효과 표시. 빈 카테고리는 숨김",
      "feat(hooks): useWx78Circuits — 회로 장착 상태 관리, localStorage 'dst:wx78-circuits' 영속화 (다중 장착 지원)",
    ],
    changes: {
      ko: [
        "WX-78 스킬트리에 회로판/현황 서브탭 추가 — 회로(모듈) 23종을 슬롯에 직접 장착·해제하고, 스킬과 합산된 능력치 변화를 한눈에 확인할 수 있습니다",
      ],
      en: [
        "Added Circuit Board and Status sub-tabs to WX-78 skill tree — equip 23 circuits in slots, see combined skill+circuit effects at a glance",
      ],
    },
  },
  {
    version: "0.20.4",
    date: "2026-05-08",
    dev: [
      "fix(skill-tree): WX-78 details 인게임 코드 대조 검증 후 7건 수정 — alphabuffs_2 빈부스터 dapperness +25→+30%, Hardy 'combat damage' → 'damage taken' 의미 명확화, betabuffs_1 Thermal +50% → ×2 (1개)/면역(2개+), Refrigerant 화염·과열 → 화염 피해만, Chorusbox 버니맨 → 인어(merm), Rangebooster 스캐너 수치 0.5/0.75 → 0.65/0.8, betabuffs_2 Electrification 16/14/12 → 약 15/12/10회",
      "docs(analyze): learnings.md 5개 패턴 추가 — BASE vs SKILL 효과 분리, 코드 태그 vs 위키 표기, skipskillcbsetup 패턴, 합산/곱연산/오버라이드 누적 방식 분류",
    ],
    changes: {
      ko: [
        "WX-78 회로 제조 스킬 details 정확도 개선 — 빈부스터 정신력 회복 장비 효율(+25%→+30%), 발열/냉각 회로 효과 표기, 음악상자 자동 동료화 대상(버니맨→인어) 등 인게임 코드와 다르던 7건 수정",
      ],
      en: [
        "Improved accuracy of WX-78 circuit tinkering skill details — fixed 7 mismatches with in-game code, including Beanbooster sanity-regen effectiveness (+25%→+30%), Thermal/Refrigerant effects, and Chorusbox auto-recruit target (bunnymen→merms)",
      ],
    },
  },
  {
    version: "0.20.3",
    date: "2026-05-07",
    dev: [
      "feat(settings): 게임 데이터 기준 버전 표시 — DST Release 번호 + 데이터 갱신일을 설정 페이지 하단에 표시",
      "feat(data): src/data/game-version.ts 추가 — Steam 바이너리에서 추출한 릴리즈 번호/빌드ID/갱신일 관리",
    ],
    changes: {
      ko: [
        "설정 페이지에 게임 데이터 기준 버전(Release 번호) 표시 추가",
      ],
      en: [
        "Added game data source version (Release number) display on settings page",
      ],
    },
  },
  {
    version: "0.20.2",
    date: "2026-05-07",
    dev: [
      "fix(deploy): deploy-frontend.sh — 새 릴리즈에 이전 릴리즈의 _next/static/ 을 cp -Rn 으로 병합하여 배포 후 구 chunk 404 방지",
      "fix(layout): ChunkLoadError / Failed to load 감지 시 세션당 1회 자동 새로고침 (sessionStorage 'dst:chunk-retry' 플래그) — error + unhandledrejection 이벤트 양쪽 처리",
    ],
    changes: {
      ko: [
        "배포 직후 간헐적으로 페이지가 깨지던 문제(ChunkLoadError) 수정 — 자동 새로고침으로 즉시 복구",
      ],
      en: [
        "Fixed intermittent page breakage (ChunkLoadError) after deployments — auto-recovers with a seamless reload",
      ],
    },
  },
  {
    version: "0.20.1",
    date: "2026-05-06",
    dev: [
      "fix(seo/ItemPageContent): /item/[slug] 페이지의 '제작 가이드 열기' CTA 링크 수정 — 기존 href=`/?item=${id}`가 cat 파라미터 누락으로 useCraftingState에서 showCategoryGrid=true로 떨어져 홈(카테고리 그리드) 위에 detail panel이 뜨던 형태였음. 이제 `?cat=${item.category[0]||'tools'}&item=${id}` (캐릭터 전용은 char까지 포함)로 보내 해당 카테고리 아이템 리스트 뷰 + 상세 패널이 함께 열리도록 수정. 한국어 라우트(/ko)에도 routePrefix 적용",
      "docs(README): dstcraft.com 라이브 링크 추가",
    ],
    changes: {
      ko: [
        "검색 결과로 들어온 아이템 SEO 페이지(예: /item/wx78module-nightvision)에서 '제작 가이드 열기' 버튼이 홈으로만 이동하던 문제 수정 — 이제 해당 아이템이 속한 카테고리 화면에서 상세 패널이 함께 열림",
      ],
      en: [
        "Fixed the 'Open Crafting Guide' button on item SEO pages (e.g. /item/wx78module-nightvision) landing on the home grid — it now opens the item's detail panel inside the matching category view",
      ],
    },
  },
  {
    version: "0.20.0",
    date: "2026-05-02",
    dev: [
      "feat(feedback): 관리자 답변 기능 — PATCH /feedback에 reply 필드 추가, GET에 reply 포함, dst:feedback:reply Redis 해시 사용",
      "feat(feedback): GET /feedback/mine 공개 엔드포인트 — localStorage에 저장된 피드백 ID로 자신의 피드백 상태/답변 조회",
      "feat(feedback): POST /feedback에서 ID 반환 → 클라이언트가 localStorage에 저장",
      "feat(settings): '내 피드백' 섹션 — 제출한 피드백의 상태(확인 중/반영됨/보류/미반영)와 개발자 답변 표시",
      "fix(feedback): 복사 버튼을 IP 복사에서 내용 복사로 변경, 위치 이동",
    ],
    changes: {
      ko: [
        "피드백 답변 기능 추가: 보내신 피드백에 개발자 답변이 달리면 설정 페이지에서 확인할 수 있습니다",
      ],
      en: [
        "Feedback reply feature: developer replies to your feedback are now visible in the settings page",
      ],
    },
  },
  {
    version: "0.19.5",
    date: "2026-05-01",
    dev: [
      "feat(skill-tree): '불러오기' 버튼 추가 — 클립보드에서 공유 링크를 읽어 빌드 적용. 다른 캐릭터 빌드면 자동 전환",
    ],
    changes: {
      ko: [
        "스킬트리 '불러오기' 버튼 추가: 복사한 공유 링크를 클립보드에서 바로 불러올 수 있습니다",
      ],
      en: [
        "Skill tree 'Import' button: paste a shared build link from clipboard to load it instantly",
      ],
    },
  },
  {
    version: "0.19.4",
    date: "2026-05-01",
    dev: [
      "fix(skill-tree): 공유 링크(?b=...)로 진입 시 localStorage 데이터가 우선 로드되어 공유된 빌드가 무시되는 버그 수정 — useSkillTree에 initialSkills 파라미터 추가, URL 빌드가 localStorage보다 우선 적용되도록 경쟁 상태 제거",
    ],
    changes: {
      ko: [
        "스킬트리 공유 링크 버그 수정: 공유 링크로 접속 시 상대방의 빌드 대신 내 로컬 데이터가 표시되던 문제 해결",
      ],
      en: [
        "Skill tree share link fix: shared builds now display correctly instead of showing the viewer's local data",
      ],
    },
  },
  {
    version: "0.19.3",
    date: "2026-05-01",
    dev: [
      "fix(cookpot): 모바일에서 마지막 재료 터치 시 결과 카드의 '상세보기'가 자동 클릭되는 ghost-click 버그 수정 — ResultCard 마운트 후 350ms 동안 pointer interaction 비활성화",
    ],
    changes: {
      ko: [
        "요리솥 시뮬레이터: 모바일에서 마지막 재료 선택 시 요리 상세보기가 자동으로 열리던 버그 수정",
      ],
      en: [
        "Cooking simulator: fixed a mobile bug where selecting the last ingredient would automatically open recipe details",
      ],
    },
  },
  {
    version: "0.19.2",
    date: "2026-05-01",
    dev: [
      "feat(skill-tree/wx78): 게임 업데이트 반영 — wx78_scoutdrone_2(현장 조사 II) 삭제, wx78_extradronerange(Signal Booster) 신규 스킬 추가. scoutdrone_1의 connects 제거. 아이콘은 임시(scoutdrone_2 재사용), ko.po 번역 미반영 상태(한글모드 업데이트 대기)",
      "refactor(skill-tree): boss_kill + excludes 복합 잠금을 boss_kill + no_opposing_faction 개별 노드로 분리 (willow, walter). LockCondition 타입에서 excludes 필드 제거",
      "feat(skill-tree/ui): 같은 스킬 노드에 걸린 잠금 조건을 그룹화하여 한 줄에 표시 (LockConditionPill 컴포넌트). 단일 잠금은 기존 SkillLockIndicator 유지",
      "fix(skill-tree): isLockSatisfied에서 boss_kill 타입의 excludes 체크 제거 — 별도 no_opposing_faction 노드가 담당",
    ],
    changes: {
      ko: [
        "WX-78 스킬트리 게임 업데이트 반영 — Signal Booster 신규 스킬 추가",
        "스킬트리 잠금 조건 UI 개선 — 여러 잠금이 한 줄에 깔끔하게 표시",
      ],
      en: [
        "WX-78 skill tree updated — new Signal Booster skill added",
        "Skill tree lock UI improved — multiple lock conditions grouped in one row",
      ],
    },
  },
  {
    version: "0.19.1",
    date: "2026-04-30",
    dev: [
      "feat(seo/ko): /ko 한국어 전용 홈페이지 생성 (src/app/ko/page.tsx) — 한국어 title/description/keywords + FAQPage 구조화 데이터 (한국어 Q&A 2개)",
      "feat(seo): layout.tsx keywords에 한국어 키워드 12개 추가 — '굶지마 제작', '굶지마 제작법', '굶지마 투게더', '굶지마 요리솥', 'DST 제작', '돈스타브 제작' 등",
      "fix(seo): hreflang ko가 '/' (영문 홈)을 가리키던 것을 '/ko'로 수정",
      "feat(sitemap): /ko 홈페이지를 sitemap에 priority 0.9로 추가",
    ],
    changes: {
      ko: [
        "한국어 검색 노출 강화: '굶지마 제작', '굶지마 제작법' 등 한국어 검색어로 구글 노출을 위한 전용 홈페이지(/ko) 추가",
      ],
      en: [
        "Korean SEO: added dedicated Korean homepage (/ko) with localized metadata and keywords for better Google visibility",
      ],
    },
  },
  {
    version: "0.19.0",
    date: "2026-04-29",
    dev: [
      "fix(seo/layout): src/app/layout.tsx의 글로벌 FAQPage JSON-LD 제거 — 모든 상세 페이지(character/item/boss/food/skill-tree)가 자체 FAQPage를 출력하는데 layout 쪽까지 포함돼 페이지당 FAQPage 2개로 검출. Google Search Console에서 'FAQPage 입력란이 중복' 에러로 32개 색인 페이지가 'URL이 Google에 등록되어 있지만 문제가 있음' 표시되며 리치 결과 노출 차단됐음. 글로벌 FAQ는 홈(src/app/page.tsx)으로 이동",
      "feat(slug): 새 SEO slug 체계 도입 (src/lib/slug.ts) — 아이템/음식/보스의 URL slug를 게임 내부 prefab ID에서 영문 name 기반으로 변환 (hambat→ham-bat, nightsword→dark-sword, beequeen→bee-queen, lighter→willows-lighter 등). nameToSlug 유틸 + 양방향 인덱스(idToSlug, slugToId, legacySlugToId) + 중복 시 ID 접미사 fallback",
      "refactor(seo): ItemPageContent / FoodPageContent / BossPageContent의 로컬 slugToId/idToSlug 제거하고 resolveItemSlug / canonicalForItem 등 신규 유틸 사용. canonical URL은 항상 새 slug 기준으로 생성 (legacy 페이지에서도 새 slug를 가리킴)",
      "feat(routes): item/food/boss [slug] dynamic route(en + ko = 6개)의 generateStaticParams가 itemSlugs.allSlugs로 새 slug + 레거시 slug 양쪽 다 정적 생성 — 외부 링크가 옛 URL로 들어와도 200 응답 유지",
      "refactor(sitemap): src/app/sitemap.ts가 itemSlugs/foodSlugs/bossSlugs.idToSlug.values()로 새 slug만 노출 — 레거시 slug는 sitemap에서 제외해 Google이 새 slug로 색인 우선",
      "refactor(internal-links): SeoFooterLinks / BrowseContent / CookpotContent / SkillTreePageContent / CharacterPageContent의 모든 /item/* /food/* /boss/* 링크를 canonicalForItem/Food/Boss로 새 slug 사용",
      "근거: GSC URL 검사로 캐릭터 페이지(wilson 등) 'FAQPage 중복' 에러 직접 확인 + 1,050개 미색인 페이지 진단 과정에서 검색어와 slug 토큰 분리 안 되는 SEO 약점 발견. Static export(GitHub Pages)라 next.config.ts redirects 사용 불가 → 양쪽 slug 정적 생성 + canonical로 점진 이전",
    ],
    changes: {
      ko: [
        "검색엔진 노출 개선: 모든 상세 페이지에 FAQ 구조화 데이터(FAQPage)가 중복 출력되던 버그 수정 — Google이 '리치 결과 표시 거부' 처리하던 32개 페이지가 정상화 진행 예정",
        "URL 가독성 개선: 아이템·보스·음식 페이지 주소가 게임 내부 ID(hambat, nightsword)에서 검색에 친숙한 영문 표기(ham-bat, dark-sword, bee-queen)로 변경. 옛 주소로 들어와도 그대로 작동하므로 기존 공유 링크는 깨지지 않음",
      ],
      en: [
        "Search engine fix: removed duplicate FAQPage structured data on all detail pages — 32 pages that Google flagged as 'rich result blocked' should recover",
        "Friendlier URLs: item/boss/food pages now use English-name slugs (ham-bat, dark-sword, bee-queen) instead of internal game IDs (hambat, nightsword, beequeen). Old links still work, so previously shared URLs don't break",
      ],
    },
  },
  {
    version: "0.18.3",
    date: "2026-04-29",
    dev: [
      "fix(use-crafting-state, use-cooking-state): SSR_DEFAULT 초기 state + mount-time useEffect URL 동기화 패턴을 useState lazy initializer로 교체 — 클라이언트 첫 렌더 시 즉시 window.location.search를 파싱하여 urlState 구성. 결과적으로 hydration 직후 한 번 더 리렌더가 일어나는 step이 사라져 deep-link(/?cat=structures, /?item=foo 등) 첫 진입 시 home(카테고리 그리드)이 잠깐 떴다가 detail로 바뀌는 플리커 제거. popstate/pageshow/dst-tab-switch 리스너는 그대로 유지.",
      "근거: 첫 붙여넣기에서 home 화면만 보이고 새로고침해야 detail이 뜨는 사용자 보고. JS 번들 캐시되지 않은 cold-load에서 useEffect 실행 지연 → home view가 길게 노출되어 사용자가 '동작 안 함'으로 인식. 정적 HTML의 첫 페인트 자체는 SSR/dynamic 렌더링 없이는 변경 불가하므로 hydration 이후 단계만 단축.",
      "chore(skill): /push 슬래시 스킬 추가 (.claude/skills/push/SKILL.md) — 커밋+main 푸시 워크플로우 자동화. 변경 분류 → 버전 bump → 릴리즈노트 갱신 → 오답노트 점검 → 명시적 git add → push 절차 명문화.",
    ],
    changes: {
      ko: [
        "공유 링크(예: 카테고리/아이템 딥링크)를 처음 붙여넣고 열 때 홈 화면이 잠깐 보였다가 상세 패널로 넘어가던 문제 수정 — 이제 첫 진입과 새로고침 동작이 동일",
      ],
      en: [
        "Fixed deep-link URLs (category/item shares) flashing the home view before opening the detail panel on first paste — first-paste and refresh now behave identically",
      ],
    },
  },
  {
    version: "0.18.2",
    date: "2026-04-28",
    dev: [
      "fix(cookpot-ingredients): batnose의 dryable 플래그 제거 — 인게임 prefabs/meats.lua의 BATNOSE_DRYABLE_DATA.product='smallmeat_dried'라 박쥐 콧구멍을 말리면 작은 육포가 나옴(별도 prefab 없음). 존재하지 않는 batnose_dried.png 참조로 이미지 깨졌던 문제 해결",
      "docs(mistakes): cooking.lua의 _dried/_cooked 가상 재료를 실제 prefab으로 착각한 패턴 오답노트 추가",
    ],
    changes: {
      ko: [
        "크록팟 시뮬레이터에서 '말린 벌거숭이 콧구멍' 이미지가 깨지던 문제 수정 — 원래 인게임에서도 박쥐 콧구멍을 말리면 '작은 육포'가 되므로 중복 항목 제거",
      ],
      en: [
        "Crock Pot simulator: removed the broken 'dried batnose' entry — drying a batnose actually produces small jerky in-game, so the duplicate ingredient is gone",
      ],
    },
  },
  {
    version: "0.18.1",
    date: "2026-04-28",
    dev: [
      "feat(admin/feedback): DELETE /feedback?id=<id> 엔드포인트 추가 — 어드민 권한 체크 후 dst:feedback 리스트에서 LREM + dst:feedback:status 해시에서 HDEL",
      "feat(AdminFeedbackSection): DetailPanel에 삭제 버튼 추가 — 2단계 확인(첫 클릭 시 '정말 삭제? (다시 클릭)' 표시 후 재클릭 시 실행), 삭제 성공 시 패널 닫고 목록에서 제거",
      "feat(analytics): deleteFeedback(token, id) 클라이언트 함수 추가",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.18.0",
    date: "2026-04-28",
    dev: [
      "feat(seo): /ko/... prefix 라우트로 한국어 SEO 페이지 추가 — food/boss/item/character/skill-tree dynamic 5종 + browse/cookpot/characters static 3종",
      "feat(seo-text): 한글 SEO 텍스트 생성기 5종 추가 (generateFoodSeoTextKo, generateBossSeoTextKo, generateItemSeoTextKo, generateCharacterSeoTextKo, generateSkillTreeSeoTextKo) — 한글 조사 자동 처리(받침 기반 은/는, 이/가, 을/를)",
      "refactor: 기존 영어 SEO 페이지 본문을 src/components/seo/*Content.tsx 공유 컴포넌트로 추출 후 lang prop으로 분기 — 영어/한국어 양쪽이 동일 구조 사용, 라벨/SEO 텍스트만 분기",
      "feat(metadata): 모든 SEO 페이지에 hreflang alternates(en/ko/x-default) + locale별 OG locale 자동 설정",
      "feat(sitemap): /ko/... 모든 라우트를 sitemap.xml에 자동 등록",
      "근거: 영어 SEO 페이지만 있어 한국어 검색 트래픽을 놓치고 있음. ko.po 기반 정식 한국어 번역 활용",
    ],
    changes: {
      ko: [
        "한국어 SEO 페이지 추가 — `/ko/food/...`, `/ko/item/...`, `/ko/boss/...`, `/ko/character/...`, `/ko/skill-tree/...`, `/ko/cookpot`, `/ko/browse`, `/ko/characters` 모든 한국어 게임 가이드 페이지 신설",
        "구글 검색에서 한국어 키워드(아이템명/요리명/보스명 등)로 검색 시 정확한 한국어 페이지가 노출됩니다",
      ],
      en: [
        "Korean SEO pages added under /ko/... — full Korean guides for all foods, items, bosses, characters, and skill trees",
      ],
    },
  },
  {
    version: "0.17.0",
    date: "2026-04-28",
    dev: [
      "feat(SupporterStrip): 검색바 직후 위치에 후원자 닉네임 회전 strip 신설 — 모든 메인 탭(Crafting/Cooking/Crock Pot/Bosses/Skills/Console)에 일관 적용",
      "refactor(SupportPill): 푸터/DetailPanel용으로 정적 라벨('개발자 후원하기')로 복원 — ticker는 SupporterStrip로 분리",
      "i18n: support_thanks 키 추가 ('후원해주신' / 'Thanks to')",
      "변경 이유: v0.16.3에서 푸터 ticker는 모바일 스크롤 끝에서만 보이고 컨텍스트가 모호하다는 피드백 — 첫 화면 상단에 컨텍스트(\"후원해주신 ○○○님\") 명확화",
    ],
    changes: {
      ko: [
        "후원자 닉네임이 모든 탭의 검색바 바로 아래 얇은 줄에 표시됩니다 — 첫 화면에서 바로 확인 가능",
        "푸터의 후원 버튼은 다시 '개발자 후원하기' 정적 라벨로",
      ],
      en: [
        "Supporter names now appear in a thin strip just below the search bar on every tab — visible from first view",
        "Footer support button reverted to a static 'Support the developer' label",
      ],
    },
  },
  {
    version: "0.16.3",
    date: "2026-04-28",
    dev: [
      "fix(Footer): 메인 푸터의 ko-fi 버튼이 SupportPill 컴포넌트를 사용하도록 교체 — v0.16.0의 ticker 적용 누락 수정",
      "원인: SupportPill 컴포넌트만 ticker화했으나 Footer.tsx에 동일 디자인 ko-fi 버튼이 별도 하드코딩되어 있어 적용 안 됨",
    ],
    changes: {
      ko: [
        "후원자 닉네임 ticker가 메인 화면 푸터에도 정상 표시됩니다",
      ],
      en: [
        "Supporter ticker now correctly displays on the main page footer",
      ],
    },
  },
  {
    version: "0.16.2",
    date: "2026-04-28",
    dev: [
      "perf(worker): Cache-Control 일괄 조정 — /supporters·/rating no-store(즉시 반영), /popular·/combos·/top-countries 60s, /stats(공개) 60s 유지",
      "근거: Upstash 월 commands 110k/500k(22%), Workers 일 2k/100k(2%) — 모든 한도 충분히 여유, 캐시로 절약할 비용 없음",
    ],
    changes: {
      ko: [
        "후원자 닉네임·평점 변경이 즉시 반영됩니다 (이전 5분 캐시 → 즉시)",
      ],
      en: [
        "Supporter names and ratings now reflect instantly (previously cached for 5 min)",
      ],
    },
  },
  {
    version: "0.16.1",
    date: "2026-04-28",
    dev: [
      "fix(SeoFooterLinks): 푸터를 sr-only 처리 — 시각적으로 숨기되 크롤러/스크린리더에는 노출되어 SEO 내부 링크는 유지",
    ],
    changes: {
      ko: [
        "첫 화면 하단에 노출되던 SEO용 링크 목록을 시각적으로 숨김 (검색 엔진용 링크는 유지)",
      ],
      en: [
        "Hid the SEO link list that was visible at the bottom of the home page (still exposed to crawlers)",
      ],
    },
  },
  {
    version: "0.16.0",
    date: "2026-04-28",
    dev: [
      "feat(worker): POST /kofi-webhook — ko-fi 후원 이벤트 수신 (verification_token 검증, kofi_transaction_id 기반 중복 제거, 텔레그램 알림)",
      "feat(worker): GET /supporters — 누적 금액순 TOP 5 닉네임 (금액 비공개)",
      "feat(worker): POST /supporters — admin 전용 수동 backfill",
      "feat(SupportPill): CountryTicker 패턴으로 회전 ticker 개조 — 기본 라벨 + 후원자 닉네임 회전 (3초)",
      "feat: 익명 후원자(__anon__ 토큰)는 i18n로 'Anonymous'/'익명 후원자' 표시",
    ],
    changes: {
      ko: [
        "후원자 닉네임 표시 — Footer 후원 버튼이 후원해주신 분들의 닉네임을 회전하며 보여줍니다 ☕💖",
      ],
      en: [
        "Supporter names display — the Footer support button now rotates through ko-fi supporter names ☕💖",
      ],
    },
  },
  {
    version: "0.15.6",
    date: "2026-04-28",
    dev: [
      "refactor: 어드민 사용자 피드백 관리 화면을 /stats → 설정 탭으로 이동",
      "feat: AdminFeedbackSection — 모바일 최적화 한 줄 리스트(상태점/메시지 truncate/상대시간) + DetailPanel(전체 메시지/메타/상태 변경/IP·메시지 복사)",
      "ui: 좌우 스크롤 제거, 상태 변경 select → 4-grid 버튼, 필터칩에 카운트 인라인",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.15.5",
    date: "2026-04-28",
    dev: [
      "fix(worker): returnRate 분모를 totalPV로 변경 — 기존 PFCOUNT(totalUV) 분모는 단위 불일치로 100% 초과 가능했음",
      "fix(worker): excludeCountry 필터의 UV 차감을 PFCOUNT 산술 빼기 → PFMERGE 방식으로 교체 (HyperLogLog 차집합 부정확 문제)",
      "fix(worker): isRateLimited race condition — INCR + EXPIRE NX 한 pipeline으로 묶어 TTL 누락 시 영구 차단되는 코너케이스 제거",
      "perf(worker): /track rate limit 5/min → 30/min — NAT/공유 IP 환경에서 방문자 누락 감소",
      "ui(stats): 재방문율 sub 텍스트 'N명 재방문' → 'N회 재방문' (방문 횟수 단위로 정정)",
    ],
    changes: {
      ko: [
        "통계 페이지 정확도 개선 — 재방문율 계산식 정정, 국가 제외 필터 정확도 향상",
        "공유 IP(사무실/학교/모바일 캐리어) 환경에서 방문자 누락 감소",
      ],
      en: [
        "Stats page accuracy improvements — fixed return rate formula and country exclusion filter",
        "Reduced visitor undercount on shared IP networks (offices, schools, mobile carriers)",
      ],
    },
  },
  {
    version: "0.15.4",
    date: "2026-04-27",
    dev: [
      "fix: 와그펑크 작업장 레시피 8종의 station을 'none' → 'wagpunk_workstation'으로 정정 (인게임 recipes.lua TECH.WAGPUNK_WORKSTATION_TWO 기준)",
      "feat: CraftingStation 타입에 'wagpunk_workstation' 추가 + i18n 라벨(ko: 관념 조립기 / en: Notional Fabricator)",
      "feat: CraftingItem.numtogive 필드 추가, wagpunk_floor_kit(기질 추론기)에 numtogive: 4 반영",
    ],
    changes: {
      ko: [
        "와그펑크 작업장 레시피(기질 추론기, 게슈탈트 포획기, W.A.R.B.O.T. 키트 등) 제작대 정보 정정 — 이제 '관념 조립기' 근처에서만 제작 가능으로 표시",
      ],
      en: [
        "Fixed crafting station info for Wagpunk Workstation recipes (Substrate Extrapolator, Gestalt Cage, W.A.R.B.O.T. kits, etc.) — now correctly shown as Notional Fabricator-only",
      ],
    },
  },
  {
    version: "0.15.3",
    date: "2026-04-22",
    dev: [
      "feat: 스킬트리 빌드 서버 동기화 — Worker GET/POST /skills 엔드포인트, Redis Hash 저장",
      "feat: 로그인 시 서버→localStorage 동기화, 비로그인 시 localStorage fallback 유지",
      "feat: 첫 로그인 시 localStorage→서버 자동 마이그레이션",
      "feat: 변경 시 1초 debounce 후 fire-and-forget 서버 저장",
      "refactor: use-skill-tree에 refreshKey 파라미터 추가 (서버 동기화 후 재로드용)",
    ],
    changes: {
      ko: [
        "로그인 시 스킬트리 빌드가 서버에 저장되어 기기 간 동기화 지원",
      ],
      en: [
        "Skill tree builds now sync to server when logged in, enabling cross-device sync",
      ],
    },
  },
  {
    version: "0.15.2",
    date: "2026-04-22",
    dev: [
      "feat: 콘솔 탭 일반 공개 — adminOnly 플래그 제거",
      "rename: 'N일 건너뛰기' → '날짜 건너뛰기'",
    ],
    changes: {
      ko: [
        "콘솔 탭 일반 공개 — 이제 모든 유저가 이용 가능",
        "'N일 건너뛰기' → '날짜 건너뛰기'로 명칭 변경",
      ],
      en: [
        "Console tab now available to all users",
        "Renamed 'Skip N Days' → 'Skip Days'",
      ],
    },
  },
  {
    version: "0.15.1",
    date: "2026-04-21",
    dev: [
      "refactor: 콘솔 탭 UI 리디자인 — 카테고리별 컬러 액센트, 카드 가시성 개선",
      "feat: 명령어 텍스트 기본 숨김 + '명령어 보기' 토글로 필요시 확인",
      "feat: '명령어 복사' 버튼 — 명령어를 보지 않고도 바로 복사 가능",
      "feat: 카테고리 접기/펼치기 (collapsible sections)",
      "style: 라이트/다크 테마 모두 대응하는 컬러 시스템",
      "i18n: console_copy_command, console_show_command 번역 키 추가",
    ],
    changes: {
      ko: [
        "콘솔 탭 UI 리디자인 — 카테고리별 컬러 구분으로 가시성 개선",
        "명령어 코드를 숨기고 '복사' 버튼으로 간편하게 사용, 필요시 펼쳐보기 가능",
        "카테고리 접기/펼치기 지원",
      ],
      en: [
        "Console tab UI redesign — color-coded categories for better visibility",
        "Command code hidden by default with copy button, expandable on demand",
        "Collapsible category sections",
      ],
    },
  },
  {
    version: "0.15.0",
    date: "2026-04-21",
    dev: [
      "feat: 콘솔 명령어 탭 신규 추가 (ConsoleApp)",
      "feat: 아이템 소환 빌더 — 아이템 검색+선택+갯수 → c_give/c_spawn 명령어 자동 생성",
      "feat: 카테고리별 명령어 카드 — 캐릭터 상태/월드 제어/서버 관리/디버그",
      "feat: 파라미터 있는 명령어 인라인 편집 (시즌, 시간, 속도 등)",
      "data: console-commands.ts 명령어 데이터 정의",
      "i18n: 콘솔 탭 번역 키 ko/en 추가",
    ],
    changes: {
      ko: [
        "콘솔 명령어 탭 추가 — 자주 쓰는 DST 콘솔 명령어를 한곳에서 확인하고 복사",
        "아이템 소환 빌더 — 아이템 검색 후 갯수 지정하면 c_give/c_spawn 명령어 자동 생성",
        "캐릭터 상태/월드 제어/서버 관리/디버그 카테고리별 명령어 카드",
        "시즌 변경, 시간 설정 등 파라미터가 있는 명령어는 드롭다운으로 간편 선택",
      ],
      en: [
        "New Console Commands tab — browse and copy frequently used DST console commands",
        "Item Spawn Builder — search items, set quantity, auto-generate c_give/c_spawn commands",
        "Commands organized by category: Player Status, World Control, Server Admin, Debug",
        "Parameterized commands (season, time, speed) with inline dropdowns",
      ],
    },
  },
  {
    version: "0.14.2",
    date: "2026-04-21",
    dev: [
      "feat: 요리/보스 탭 상세에 콘솔명(프리팹 ID) 표시 + 클릭 복사",
      "refactor: 콘솔명 버튼을 PrefabIdButton 공유 컴포넌트로 추출 (제작/요리/보스 3곳 공통화)",
    ],
    changes: {
      ko: [
        "요리/보스 탭에서도 콘솔명(프리팹 ID) 확인 및 복사 가능",
      ],
      en: [
        "Console name (prefab ID) now shown in cooking and boss tabs with copy support",
      ],
    },
  },
  {
    version: "0.14.1",
    date: "2026-04-21",
    dev: [
      "feat: 보스 2차 보상(stashLoot) 시스템 추가 — Boss 인터페이스에 stashLoot 필드",
      "data: 클라우스 보따리 보상 추가 (klaussackloot.lua 기반 정확한 확률)",
      "data: 클라우스 직접 드랍에 수사슴의 뿔(klaussackkey) 추가",
      "data: 고대의 수호자 직접 드랍 수정 — 수호자의 뿔/기둥비계도면 추가, 상자 아이템을 stashLoot로 분리",
      "data: 고대의 수호자 화려한 상자 보상 추가 (고대열쇠, 툴레장비, 지팡이, 목걸이, 보석 등)",
      "fix: 전리품 검색에 stashLoot 아이템 반영",
      "data: lootNameKo에 신규 아이템 번역 추가 (ko.po 기반)",
    ],
    changes: {
      ko: [
        "클라우스 보따리 보상 표시 — 크람푸스 보따리(10%), 보스 재료, 도면 등 상세 확률 확인 가능",
        "고대의 수호자 보상 정정 — 수호자의 뿔 추가, 화려한 상자 보상(고대 열쇠, 툴레 장비 등) 별도 표시",
        "보따리/상자 아이템도 전리품 검색에 반영",
      ],
      en: [
        "Klaus Loot Stash rewards displayed — Krampus Sack (10%), boss materials, blueprints with exact drop rates",
        "Ancient Guardian loot corrected — Guardian's Horn added, Ornate Chest rewards shown separately",
        "Stash/chest items now included in loot search",
      ],
    },
  },
  {
    version: "0.14.0",
    date: "2026-04-21",
    dev: [
      "feat: 보스탭 전투 스탯 표시 (체력/공격력/정신력) — scrapbook 데이터 활용",
      "feat: scrapbook 별칭 56개 추가 (항해/제작대/체스말 등 ID 불일치 해소)",
      "data: scrapbook에 health 필드 추가 — 보스 포함 giant/creature 체력 표시",
      "fix: 스킬트리 manualLocks localStorage 영속화 (보스처치/수동잠금 유지)",
      "style: 콘솔명을 조회수 위로 이동 + 둥근 보더 추가",
    ],
    changes: {
      ko: [
        "보스탭에 전투 스탯 추가 — 체력/공격력/정신력 표시",
        "스크랩북 커버리지 확대 — 항해·제작대·포탑 등 12종 추가",
        "스킬트리 보스처치/수동잠금 상태가 탭 이동 후에도 유지",
        "아이템 상세 콘솔명 위치 변경 + 둥근 보더",
      ],
      en: [
        "Boss tab now shows combat stats — Health, Damage, Sanity aura",
        "Expanded scrapbook coverage — 12 new items (boats, forges, turrets)",
        "Skill tree manual lock state now persists across tab switches",
        "Console name repositioned above view count with pill border",
      ],
    },
  },
  {
    version: "0.13.2",
    date: "2026-04-21",
    dev: [
      "fix: 용파리 보석 드롭 확률 수정 (dragonfly.lua 원본 기준)",
      "fix: WX-78 기존 모듈 3개 레시피 오류 수정 (발광/광전자/추출기)",
      "feat: WX-78 모듈 7개 + 스킬트리 아이템 5개 신규 추가 (총 12개)",
      "feat: WX-78 스킬트리 노드에 제작법 링크 연결 (builderSkill 5개)",
      "asset: 누락 아이템 이미지 12개 위키에서 다운로드",
      "data: 재료 2종 추가 (batnose, slurtlehat), game-items-db 12개 추가",
      "i18n: 신규 아이템 13개 + 재료 2개 한글 번역 (ko.po 원본)",
    ],
    changes: {
      ko: [
        "WX-78 제작템 대폭 추가 — 모듈 7개 + 스킬트리 아이템 5개",
        "WX-78 스킬트리에서 해금 제작법 확인 가능",
        "용파리 보석 드롭 확률 수정 (인게임과 일치)",
        "WX-78 기존 모듈 레시피 오류 수정 (발광·광전자·추출기)",
      ],
      en: [
        "Added 12 WX-78 crafting items — 7 modules + 5 skill tree items",
        "WX-78 skill tree now shows unlockable recipes",
        "Fixed Dragonfly gem drop rates to match in-game",
        "Fixed 3 existing WX-78 module recipe errors",
      ],
    },
  },
  {
    version: "0.13.1",
    date: "2026-04-21",
    dev: [
      "feat: WX-78 스킬트리 데이터 추가 (4그룹, 27노드)",
      "asset: WX-78 스킬 아이콘 24개 위키에서 다운로드",
      "i18n: WX-78 스킬 한글/영문 번역 추가 (ko.po 기반)",
      "tooling: verify-skill-trees.py에 lua GROUPS 변수 해석 + connects_diff suppression 추가",
    ],
    changes: {
      ko: [
        "WX-78 스킬트리 시뮬레이터 추가 — 회로·동체·드론·진화 4개 트리",
      ],
      en: [
        "Added WX-78 skill tree simulator — Circuitry, Chassis, Drones, Allegiance",
      ],
    },
  },
  {
    version: "0.13.0",
    date: "2026-04-20",
    dev: [
      "feat: 아이템 스탯 시스템을 수작업 item-stats-v3 → 인게임 scrapbookdata.lua 기반으로 전면 교체",
      "tooling: scripts/convert-scrapbook.py — scrapbookdata.lua + strings.lua + ko.po 파싱 → scrapbook-stats.ts 자동 생성 (1541개 엔트리)",
      "ui: ItemStatsPanel 재작성 — ScrapbookStats 기반, 인게임 렌더 순서, specialinfo 한/영 텍스트 인라인 표시",
      "refactor: item-stats-v3.ts 삭제 (528줄), ItemDetail/dev 페이지 모두 scrapbook 기반으로 전환",
    ],
    changes: {
      ko: [
        "아이템 상세 스탯을 인게임 스크랩북 데이터로 교체 — 수치가 게임과 100% 일치",
        "번역 품질 대폭 개선 — 인게임 공식 한국어 번역 적용 (커뮤니티 한글모드 기반)",
        "커버리지 확대 — 기존 433개 → 817개 아이템 스탯 표시",
        "특수 효과 설명이 인게임과 동일하게 표시 (799개 아이템)",
      ],
      en: [
        "Item stats now sourced from in-game scrapbook data — 100% accurate values",
        "Translation quality improved — using official in-game Korean translations",
        "Coverage expanded from 433 → 817 items with stats",
        "Special effect descriptions now match in-game text (799 items)",
      ],
    },
  },
  {
    version: "0.12.2",
    date: "2026-04-16",
    dev: [
      "feat: 스킬트리 빌드 공유 — 비트필드→base64url 인코딩으로 URL 공유",
      "feat: skill-build-codec 유틸 추가 (encodeBuild/decodeBuild)",
      "feat: useSkillTree에 loadBuild 메서드 추가",
      "feat: 스킬트리 SEO 페이지 추가 — /skill-tree/[slug] 캐릭터별 정적 페이지",
      "seo: layout.tsx 메타데이터에 skill tree 키워드 추가",
      "seo: 사이트맵에 스킬트리 페이지 11개 추가",
      "seo: 캐릭터 SEO 페이지에서 스킬트리 링크 섹션 추가",
    ],
    changes: {
      ko: [
        "스킬트리 빌드 공유 기능 — 찍은 스킬을 URL로 공유 가능",
        "스킬트리 SEO 페이지 추가 — 캐릭터별 스킬트리 검색 노출 개선",
      ],
      en: [
        "Skill tree build sharing — share your skill build via URL",
        "Skill tree SEO pages — individual pages for each character's skill tree",
      ],
    },
  },
  {
    version: "0.12.1",
    date: "2026-04-15",
    dev: [
      "feat: 설정에 개발자 메뉴 토글 추가 (admin 전용) — localStorage `dst-dev-menu`에 저장, AppShell의 DevMenu 표시를 설정값으로 제어",
      "i18n: dev_menu / dev_menu_desc 키 추가 (ko/en)",
    ],
    changes: {
      ko: [
        "(관리자) 설정에서 우측 하단 개발자 메뉴 버튼을 끄고 켤 수 있습니다",
      ],
      en: [
        "(Admin) Toggle the bottom-right developer menu button from Settings",
      ],
    },
  },
  {
    version: "0.12.0",
    date: "2026-04-16",
    dev: [
      "feat: Skill Simulator 정식 공개 — AppShell의 skills 탭 adminOnly 플래그 제거",
      "feat: SkillsTourPopover — 첫 접속 시 스킬 탭으로 유도하는 일회성 팝오버. localStorage 키 dst:tour-skills-v0.11.8 로 노출 여부 추적, 사용자가 직접 스킬 탭 클릭하면 자동 dismiss",
      "ui: 탭 위에 펄싱 글로우 + 아래쪽 화살표 팝오버, '체험하기' 버튼으로 바로 이동",
    ],
    changes: {
      ko: [
        "🎉 스킬 시뮬레이터 정식 공개 — 11명 캐릭터의 스킬트리를 미리 짜볼 수 있어요",
        "보스 처치 / 커스텀 과제 해금 토글, 진영 상호 배타까지 인게임과 동일하게 동작",
        "첫 접속 시 스킬 탭 안내 팝오버 표시",
      ],
      en: [
        "🎉 Skill Simulator now publicly available — plan skill trees for all 11 characters",
        "Boss-kill toggles, custom-task unlocks, and faction mutual-exclusion all match in-game behavior",
        "First-visit popover guides new users to the Skills tab",
      ],
    },
  },
  {
    version: "0.11.7",
    date: "2026-04-16",
    dev: [
      "ui: 자물쇠/해금 아이콘 좌우 반전(horizontal flip) 적용",
      "ui: 눈 아이콘 위아래 반전(vertical flip) 추가 적용",
      "fix: 스킬트리 reset 버튼이 manualLocks를 초기화하지 않던 버그 — onReset에서 setManualLocks(new Set()) 함께 호출",
    ],
    changes: {
      ko: [
        "스킬트리 — 초기화 버튼이 보스 처치/커스텀 과제 토글도 함께 초기화되도록 수정",
        "자물쇠/눈 아이콘 방향 보정",
      ],
      en: [
        "Skill tree — reset button now also clears manual lock toggles",
        "Adjusted lock/eye icon orientations",
      ],
    },
  },
  {
    version: "0.11.5",
    date: "2026-04-16",
    dev: [
      "ui: lock 충족 시 인게임 unlocked.tex(skill_unlock_large) 아이콘 사용 — 토글 상태 시각화가 인게임과 동일",
      "fix: 0.11.4의 잘못된 180° 회전 되돌림 — 원본이 이미 올바른 방향이었음 (눈꺼풀이 위, 광선이 아래)",
      "extract_skill_ui_icons.py에서 rotate(180) 제거",
    ],
    changes: {
      ko: [
        "스킬트리 — lock 충족 시 인게임 열린 자물쇠 아이콘 표시 (체크 표시 대체)",
        "눈/자물쇠 아이콘 방향 바로잡음",
      ],
      en: [
        "Skill tree — show in-game open-lock icon when condition is satisfied",
        "Fixed eye/lock icon orientation",
      ],
    },
  },
  {
    version: "0.11.4",
    date: "2026-04-16",
    dev: [
      "fix: skilltree.tex 추출 아이콘들이 상하 반전된 상태로 저장되던 문제 — extract_skill_ui_icons.py에서 rotate(180°) 적용",
      "ui: SkillLockIndicator의 LockConditionPill에서 잠금 상태일 때 인게임 자물쇠 아이콘(skill_lock_large) 표시",
    ],
    changes: {
      ko: [
        "스킬트리 — 잠금 표시 아이콘을 인게임 자물쇠로 변경",
        "눈 아이콘 상하 반전 수정",
      ],
      en: [
        "Skill tree — lock indicator now uses the in-game lock icon",
        "Fixed eye icon being upside-down",
      ],
    },
  },
  {
    version: "0.11.3",
    date: "2026-04-16",
    dev: [
      "tooling: scripts/extract_skill_ui_icons.py — skilltree.tex 아틀라스에서 UI 아이콘 추출 (skill_icon, skill_icon_bw, locked, locked_skill, frame)",
      "ui: 스킬 탭 아이콘을 인게임 눈 모양 아이콘(skill_icon.tex)으로 교체",
      "ui: 스킬트리 헤더의 '습득/남은 포인트' 텍스트를 인게임 스타일로 변경 — 눈 아이콘 + '15 통찰력 남음' (인게임과 동일 표현)",
    ],
    changes: {
      ko: [
        "스킬트리 — 인게임과 동일한 눈 아이콘 + '통찰력 남음' 표시로 변경",
        "스킬 탭 아이콘도 인게임 눈 모양으로 교체",
      ],
      en: [
        "Skill tree — switched to in-game eye icon + 'insight left' display",
        "Skills tab now uses the in-game eye icon",
      ],
    },
  },
  {
    version: "0.11.2",
    date: "2026-04-16",
    dev: [
      "data: 19개 캐릭터 모두에 title/titleKo 필드 추가 (인게임 CHARACTER_TITLES + ko.po 한글모드 기준)",
      "i18n: characterTitle() 헬퍼 추가",
      "ui: 스킬트리 헤더, 스킬 시뮬레이터 캐릭터 그리드, 캐릭터 개별 페이지에 별명 표시",
      "fix: ko.ts characters에서 'wilson'/'wickerbottom'을 풀네임/존칭에서 짧은 이름으로 되돌림 — 게임 캐릭터 선택 화면은 CHARACTER_NAMES(풀네임)이 아닌 CHARACTER_TITLES(별명)을 표시함을 lobbyscreen.lua에서 확인",
    ],
    changes: {
      ko: [
        "캐릭터 이름 옆에 별명 표시 — 윌슨 → 윌슨 · 신사 과학자, 위그프리드 → 위그프리드 · 공연 예술가 등",
        "윌슨 풀네임을 게임 캐릭터 선택 화면과 동일하게 짧은 이름으로 변경",
      ],
      en: [
        "Show character epithet next to name — e.g., Wilson · The Gentleman Scientist, Wigfrid · The Performance Artist",
      ],
    },
  },
  {
    version: "0.11.1",
    date: "2026-04-16",
    dev: [
      "tooling: scripts/check-skill-translations.py — 스킬/그룹/락 번역 누락 검사 (skillTranslations + groupTranslations 비교)",
      "tooling: scripts/fill-skill-translations.py — strings.lua + ko.po + 캐릭터 lua의 명시적 SKILLTREESTRINGS 참조를 파싱하여 누락된 스킬 번역을 자동 생성",
      "fix: 48개 스킬 번역 자동 추가 (willow/winona/wolfgang/wormwood) — DST 커뮤니티 한글모드 ko.po 기반",
      "fix: 17개 그룹 번역 수동 추가 (allegiance1/2, charlie, combat, crafting, gathering, ghost_command, ghostflower, gravestone, lowshelf, midshelf, potion_upgrades, sisturn_upgrades, smallghost, wagstaff, wendy_alliegience, avengingghost)",
      "체커 정확도 개선: 표준 lock 타입(boss_kill/skill_count/no_opposing_faction)은 i18n.ts의 skills_gate_* 키로 번역되므로 lockTranslations 검사에서 제외 (35 false-positive 제거)",
      "결과: 스킬 333개, 그룹 44개, manual lock 모두 한글 번역 완료",
    ],
    changes: {
      ko: [
        "스킬트리 — 윌로우/위노나/울프강/웜우드의 스킬 48개에 누락됐던 한글 번역 추가 (DST 커뮤니티 한글모드 기반)",
        "스킬트리 — 누락됐던 17개 그룹 헤더 한글 번역 추가",
      ],
      en: [
        "Skill tree — added 48 missing Korean translations for Willow/Winona/Wolfgang/Wormwood skills",
        "Skill tree — added 17 missing group header translations",
      ],
    },
  },
  {
    version: "0.11.0",
    date: "2026-04-15",
    dev: [
      "fix: walter/willow의 shadow-lunar 진영 상호 배타 미구현 — lua는 한 lock에서 boss_kill + 반대 진영 미보유를 동시에 검사하지만, 우리 데이터는 boss_kill만 검사하던 버그",
      "type: LockCondition.boss_kill에 optional `excludes: 'lunar' | 'shadow'` 필드 추가 — 한 lock 노드에서 보스 처치 AND 반대 진영 미보유를 함께 검사",
      "use-skill-tree.ts, SkillTreeView.tsx: isLockSatisfied가 boss_kill의 excludes 필드도 검사하도록 확장",
      "walter (4 locks): walter_ammo_shadow_lock + walter_woby_shadow_lock에 excludes:'lunar', _lunar_lock 변형들에 excludes:'shadow' 추가",
      "willow (2 locks): willow_allegiance_lock_1에 excludes:'lunar', _lock_4에 excludes:'shadow' 추가",
      "전수 조사: 9개 캐릭터 lua에 mutual exclusion 패턴 존재. wilson/wendy/woodie/wigfrid/wortox/wurt/wolfgang은 이미 구현됨, walter/willow만 누락이었음",
    ],
    changes: {
      ko: [
        "월터/윌로우 — shadow ↔ lunar 진영 상호 배타 구현. 한쪽 진영 스킬을 찍으면 반대 진영 lock이 영구 잠금되어 인게임과 동일하게 동작",
      ],
      en: [
        "Walter / Willow — implemented shadow ↔ lunar mutual exclusion. Picking one faction's skill permanently locks the opposite faction, matching in-game behavior",
      ],
    },
  },
  {
    version: "0.10.9",
    date: "2026-04-15",
    dev: [
      "verify: factory lock 함수의 extra_data.group/connects override 파싱 추가 (웜우드 false-positive 해결)",
      "verify: EXPECTED_DIVERGENCES 화이트리스트 도입 — walter 시각그룹/카운트태그 분리(2 skills) + wortox infographic 장식 노드(3 skills) 의도적 divergence 문서화",
      "검증 결과: 11/11 캐릭터 0 errors, 0 warnings 달성",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.10.8",
    date: "2026-04-15",
    dev: [
      "fix: 같은 보스를 요구하는 lock 노드들이 서로 독립적으로 토글되던 버그 — manualLocks의 키를 node.id에서 lockType별 derived key(boss:<boss>)로 변경. lua는 lock_open이 TheGenericKV의 글로벌 보스 처치 상태를 참조하므로 시뮬레이터도 이를 미러링해야 함",
      "src/lib/skill-tree-keys.ts: manualLockKey 헬퍼 추가 (boss_kill → boss:<boss>, manual → manual:<id>)",
      "use-skill-tree.ts, SkillTreeView.tsx, SkillSimulatorApp.tsx: isLockSatisfied/toggleManualLock/canUnlockManualLock 모두 derived key 사용",
      "위그프리드는 캐릭터당 boss_kill lock이 1개씩이라 회귀 영향 없음",
    ],
    changes: {
      ko: [
        "스킬트리 — 같은 보스(퓨얼위버/대변자) 처치 조건을 공유하는 lock 노드들이 한 번의 토글로 함께 풀리도록 수정 (월터의 슬링샷 탄약/워비 영역 등)",
      ],
      en: [
        "Skill tree — lock nodes sharing the same boss-kill condition (Fuelweaver / Celestial Champion) now toggle together (e.g. Walter's slingshot ammo and Woby sections)",
      ],
    },
  },
  {
    version: "0.10.7",
    date: "2026-04-15",
    dev: [
      "tooling: scripts/verify-skill-trees.py — 인게임 skilltree_<char>.lua 정적 파싱 후 우리 TS 데이터와 ID/group/root/connects/locks/tags/lock_open 비교 (위그프리드를 정답지 회귀테스트로 사용)",
      "tooling: scripts/fix-skill-tree-tags.py — lua 후처리(group → tags 자동 추가)를 미러링하는 자동 수정 스크립트",
      "fix: 10개 캐릭터 스킬트리 데이터에서 누락된 그룹-태그 70개 자동 보정 (willow/winona/wolfgang/woodie/wormwood/wortox/wurt/walter)",
      "검증 결과 67 errors → 11 errors (84% 감소). 남은 11개는 의도적 divergence 후보 (walter/wormwood/wortox)",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.10.6",
    date: "2026-04-15",
    dev: [
      "dev: NODE_ENV=development일 때도 admin-only 탭(Skills)을 표시 — 로컬 개발 편의성",
    ],
    changes: { ko: [], en: [] },
  },
  {
    version: "0.10.5",
    date: "2026-04-15",
    dev: [
      "ui: 탭 바에 justify-between + gap-4 조합 — 평소에는 탭이 균등 분배되고, 폭을 넘으면 gap 간격으로 가로 스크롤",
    ],
    changes: {
      ko: [
        "탭 메뉴 간격이 화면 폭에 맞춰 균등 분배되도록 조정",
      ],
      en: [
        "Tab menu now distributes spacing evenly across the viewport width",
      ],
    },
  },
  {
    version: "0.10.4",
    date: "2026-04-15",
    dev: [
      "ui: 탭 바 레이아웃 조정 — flex-1 균등 분할 제거, 내용 폭 기반으로 변경",
      "ui: 탭 간 간격 gap-4로 확대, 아이콘-라벨 간격 gap-1로 축소",
      "ui: 탭 바 가로 스크롤 허용 + 스크롤바 시각적 숨김 (overflow-x-auto, scrollbar-width:none, ::-webkit-scrollbar:hidden)",
    ],
    changes: {
      ko: [
        "탭 메뉴 여백 조정 — 아이콘과 라벨은 더 붙이고, 탭 사이 간격은 넓힘",
        "탭 메뉴가 화면 폭을 넘으면 가로로 스크롤되도록 개선",
      ],
      en: [
        "Tab menu spacing — tighter icon-to-label, wider gap between tabs",
        "Tab bar scrolls horizontally when it exceeds the viewport width",
      ],
    },
  },
  {
    version: "0.10.3",
    date: "2026-04-15",
    dev: [
      "fix: 친화(allegiance) 스킬이 '총 12 스킬 + 보스 처치 토글' 조건 충족에도 잠금 상태로 남던 버그 — use-skill-tree.ts의 isLockSatisfied가 manualLocks를 받지 않아 boss_kill/manual lock의 AND 게이트 판정이 항상 실패",
      "feat: manual/boss_kill lock을 해제할 때, 해당 lock에 의존하는 습득된 스킬이 있으면 토글 차단 + shake 효과 — hook에 canUnlockManualLock 추가",
      "ui: 탭 메뉴 텍스트 줄바꿈 방지 — 'Crock Pot' 등 공백 포함 라벨이 두 줄로 깨지지 않도록 whitespace-nowrap 적용",
    ],
    changes: {
      ko: [
        "친화 스킬 잠금 버그 수정 — 12개 스킬 + 보스 처치 조건 충족 시 그림자/월광 스킬 정상 습득 가능",
        "커스텀 과제(예: 전투의 함성 10번 사용) 해제가 습득된 하위 스킬을 깨뜨릴 경우 차단하고 shake 효과로 알림",
        "탭 메뉴 텍스트가 두 줄로 깨지는 문제 수정",
      ],
      en: [
        "Fix Affinity skill lock bug — Shadow/Lunar skills now learnable when 12-skill + boss-kill conditions are met",
        "Prevent unlocking a custom task (e.g., 'Use Battle Cry 10 times') when it would break an already-learned downstream skill; shake on blocked action",
        "Fix tab menu text wrapping onto two lines",
      ],
    },
  },
  {
    version: "0.10.2",
    date: "2026-04-15",
    dev: [
      "ui: 스킬트리 필요 조건(prereq)을 노드 카드 내부 상단 pill로 이동",
      "ui: 헤드라이너/친화 등 lock 기반 게이트도 카드 내부로 이동 — 전용 lock만 흡수, 공유 lock(예: 친화 '총 12 스킬')은 그룹 상단에 게이트 라인으로 유지",
      "ui: 조건 pill들은 기본 한 줄, 넘치면 줄바꿈(flex-wrap)",
      "refactor: PrereqIndicator 제거, getPrereq/isLockSatisfied 헬퍼로 분리 — SkillNodeCard에 prereq/lockRequirements prop 전달",
      "refactor: SkillLockIndicator에서 LockConditionPill 분리 — 게이트 라인/카드 내부 모두에서 재사용",
    ],
    changes: {
      ko: [
        "스킬트리 — 각 스킬의 습득 조건(선행 스킬, 보스 처치, 커스텀 과제 등)이 노드 카드 안쪽으로 이동하여 레이아웃이 더 깔끔해짐",
        "여러 조건은 기본적으로 한 줄, 넘치면 줄바꿈으로 표시",
        "공유되는 조건(예: 친화의 '총 12개 스킬 습득')은 그룹 상단에 한 번만 표시",
      ],
      en: [
        "Skill tree — per-skill requirements (prerequisite skills, boss kills, custom tasks) are now displayed inside node cards for a cleaner layout",
        "Multiple requirements display on a single row by default, wrapping when they overflow",
        "Shared requirements (e.g., Affinity's 'Learn 12 skills') remain as a single group-level gate",
      ],
    },
  },
  {
    version: "0.10.0",
    date: "2026-04-15",
    dev: [
      "feat: 스킬트리 시뮬레이터 탭 추가 (Git Graph 스타일 UI)",
      "data: 11개 캐릭터 스킬트리 데이터 추출 — 게임 Lua → TypeScript 변환 (~403 노드)",
      "data: ko.po + strings.lua에서 스킬 번역 추출 (타이틀/설명/그룹명/잠금 조건)",
      "feat: 스킬 습득/해제 시뮬레이션 + 의존성 검증 + 상호 배제 (월광/그림자)",
      "feat: 스킬 상세 패널에서 해금 제작 아이템 크로스링크 (스킬→제작탭)",
      "feat: localStorage 기반 상태 저장 (캐릭터별)",
      "ui: SVG Rail + SkillNodeCard + SkillLockIndicator + SkillDetailSheet 컴포넌트",
      "ui: AppShell에 스킬 탭 추가 (6탭 구성)",
    ],
    changes: {
      ko: [
        "스킬트리 시뮬레이터 추가 — 11개 캐릭터의 스킬트리를 확인하고 습득 시뮬레이션",
        "스킬 상세 패널에서 해금 아이템 확인 및 제작탭 이동 지원",
      ],
      en: [
        "Skill tree simulator — browse and simulate skill allocation for 11 characters",
        "View unlocked crafting items from skill detail panel",
      ],
    },
  },
  {
    version: "0.9.2",
    date: "2026-04-15",
    dev: [
      "fix: 체류시간 중복 기록 — visibilitychange마다 샘플 전송 → sent 플래그로 세션당 1회만",
      "fix: 재방문율 공식 오류 — returnTotal/totalPV → returnTotal/totalUV",
      "fix: 관리자 IP 정제를 destructive 삭제에서 응답 시점 필터링(non-destructive)으로 변경",
      "feat: /track(5/분), /event(30/분) IP 기반 레이트 리밋 추가",
      "feat: 별점 IP 기반 중복 제출 방지 (변경은 허용)",
      "ui: KR 제외 시 필터 미적용 지표에 점선 테두리 + '필터 미적용' 표시",
      "fix: 'direct' referrer를 도메인 referrer와 분리 — 저장/표시에서 제외",
    ],
    changes: {
      ko: [
        "방문자 통계 정확도 개선 — 체류시간·재방문율 계산 수정",
        "봇 공격 방지를 위한 레이트 리밋 추가",
        "별점 중복 제출 방지",
      ],
      en: [
        "Analytics accuracy improvements — duration & return rate fixes",
        "Rate limiting for bot protection",
        "Prevent duplicate star rating submissions",
      ],
    },
  },
  {
    version: "0.9.1",
    date: "2026-04-15",
    dev: [
      "SEO: 정적 sitemap.xml 삭제 → 동적 sitemap.ts만 사용",
      "SEO: robots.txt에 dev/debug 경로 차단 추가",
      "SEO: 메인 페이지에 SSR 내부 링크 푸터 추가 (155개 링크 — item 60, food 40, boss 29, character 19)",
      "fix: CookingApp 빌드 에러 수정 (debouncedQuery, activeFilter 잔재 코드 제거)",
    ],
    changes: {
      ko: [
        "검색엔진 최적화 개선 — 구글 인덱싱 속도 향상",
      ],
      en: [
        "SEO improvements — faster Google indexing",
      ],
    },
  },
  {
    version: "0.9.0",
    date: "2026-04-14",
    dev: [
      "보스 8종 추가: 천상의 대변자, 고철덩이 늑대돼지, 그림자 체스 말, 서리턱상어, 트리가드, 바르그, 귀신들린 바르그, 초파리 대왕",
      "캐릭터 선호 음식 표시 (요리 탭 레시피 상세)",
      "v1/v2 아이템 스탯 시스템 폐기 → v3 전용",
      "버전 스위칭 훅(use-item-stats-version) 및 DevMenu 토글 제거",
      "PWA SW 캐시 자동 갱신 (빌드마다 커밋 SHA 해시 주입)",
    ],
    changes: {
      ko: [
        "보스 8종 추가 — 천상의 대변자, 서리턱상어, 트리가드 등",
        "요리 탭에서 캐릭터 선호 음식 표시",
        "PWA 캐시 갱신 문제 해결",
      ],
      en: [
        "Added 8 bosses — Celestial Champion, Frostjaw, Treeguard, and more",
        "Character favorite food indicator in cooking tab",
        "Fixed PWA cache refresh issues",
      ],
    },
  },
  {
    version: "0.8.3",
    date: "2026-04-06",
    dev: [
      "SEO 페이지 CTA 딥링크 적용 (food, item, boss, character → 해당 상세패널 직접 열기)",
      "Boss 탭 URL 파라미터 딥링크 지원 추가 (?tab=bosses&boss={id})",
      "SEO 페이지 영어 통일 — 아이템/보스/캐릭터 리스트에서 영어를 주요 이름으로 변경",
    ],
    changes: {
      ko: [
        "SEO 페이지에서 앱으로 이동 시 해당 아이템 상세를 바로 표시",
      ],
      en: [
        "SEO pages now deep-link to the specific item detail panel",
      ],
    },
  },
  {
    version: "0.8.0",
    date: "2026-03-26",
    dev: [
      "천상/대황간/그림자 공예/동물 친구 카테고리 4개 추가 + 아이템 54개 재분류",
      "카테고리 아이콘 인게임 제작탭 아이콘으로 교체 (위키 Station Icon)",
      "스테이션 태그 아이콘 통일 (celestial, lunar_forge, shadow_forge, critter_lab)",
      "상세 패널 스테이션-카테고리 태그 중복 표시 제거",
      "인게임 소스코드 기반 아이템 스탯 전수 검증 (tuning.lua + prefab 소스)",
      "usage 필드 141개 보강 — 특수 효과, 세트 보너스, on-hit/on-equip 효과 전부 추가",
      "삼지창/럭셔리팬/부적류 등 수치 오류 수정",
      "설정 페이지 익명 피드백 기능 + 텔레그램 알림 + 상태 관리",
      "피드백 textarea iOS 자동 확대 방지",
      "접속국가 티커 애니메이션 개선",
      "푸터에서 GitHub/이메일 → 설정 페이지로 이동",
      "SW 캐시 버전 bump (이미지 교체 반영)",
    ],
    changes: {
      ko: [
        "천상/대황간/그림자 공예/동물 친구 카테고리 추가",
        "인게임 소스코드 기반 아이템 특수 효과 전수 추가 (141개 아이템)",
        "설정 페이지에 익명 의견 보내기 기능 추가",
        "접속국가 티커 애니메이션 개선",
      ],
      en: [
        "Added Celestial/Lunar Forge/Shadow Forge/Critter Den categories",
        "Added item special effects based on game source code (141 items)",
        "Added anonymous feedback feature in settings",
        "Improved country ticker animation",
      ],
    },
  },
  {
    version: "0.7.2",
    date: "2026-03-24",
    dev: [
      "ItemDetail에 아이템 스탯 표시 추가 (공격력, 내구도, 방어력 등)",
      "item-stats.ts 데이터 보강 (slots, usage 다국어, shadow_bonus 실제 데미지 계산 표시)",
      "Beta 뱃지로 스탯 데이터 불완전 표시",
      "DevMenu 외부 클릭 감지 mousedown → pointerdown 수정 (모바일 대응)",
      "dev/stat-designs 페이지에 Beta 표시 디자인 비교 추가",
    ],
    changes: {
      ko: [
        "아이템 상세에 스탯 정보 표시 (공격력, 내구도, 방어력, 이동속도 등)",
        "스탯 데이터 보강 (107개 → 확장)",
      ],
      en: [
        "Item detail now shows stats (damage, durability, armor, speed, etc.)",
        "Expanded item stat data coverage",
      ],
    },
  },
  {
    version: "0.7.1",
    date: "2026-03-11",
    dev: [
      "설정 페이지 별점 섹션에 평가 분포 차트 추가 (별점 준 사용자 한정)",
      "설정 페이지에 국가별 접속 TOP 5 슬라이드 티커 추가",
      "Worker /rating 응답에 ratings 분포 데이터 추가",
      "Worker /top-countries 공개 엔드포인트 추가",
      "Worker 공개 엔드포인트 Redis pipeline 응답 파싱 버그 수정",
      "별점 평가 후 리뷰 프롬프트 반복 표시 버그 수정 (permanent dismiss 처리)",
      "별점 유도 패널에서 평가 시 즉시 닫고 상단 토스트로 변경",
      "통계 페이지 국가명에서 국가 코드 괄호 표기 제거",
    ],
    changes: {
      ko: [
        "설정 페이지에 별점 분포 차트 추가",
        "설정 페이지에 국가별 접속 순위 TOP 5 표시",
        "별점 평가 후 리뷰 요청이 반복되던 버그 수정",
        "별점 유도 패널 UX 개선 — 평가 시 즉시 닫힘",
      ],
      en: [
        "Added rating distribution chart in settings",
        "Added top 5 countries ticker in settings",
        "Fixed review prompt repeating after rating",
        "Improved rating prompt UX — closes immediately after rating",
      ],
    },
  },
  {
    version: "0.7.0",
    date: "2026-03-11",
    dev: [
      "캐릭터 데이터 보강: stats(HP/Hunger/Sanity), perks, motto, difficulty, 한국어 번역 추가",
      "캐릭터 목록 페이지 (/characters) — 전체 캐릭터 그리드, 난이도·스탯 표시",
      "캐릭터 개별 페이지 (/character/[slug]) — SEO 텍스트(Overview, Abilities, Playstyle), FAQ(FAQPage schema), 전용 아이템 링크, 관련 캐릭터 내부 링크",
      "캐릭터 SEO 텍스트 생성기 (generateCharacterSeoText) 추가",
      "sitemap.ts에 캐릭터 페이지 추가",
      "browse 페이지에 캐릭터 섹션 추가",
    ],
    changes: {
      ko: [
        "캐릭터 가이드 페이지 추가 — 19명 캐릭터별 스탯, 능력, 전용 아이템, FAQ",
        "캐릭터 목록 페이지 추가 (/characters)",
      ],
      en: [
        "Added character guide pages — stats, perks, exclusive items, and FAQ for all 19 characters",
        "Added characters listing page (/characters)",
      ],
    },
  },
  {
    version: "0.6.0",
    date: "2026-03-11",
    dev: [
      "SEO 텍스트 자동 생성 시스템 (src/lib/seo-text.ts) — food/boss/item 페이지 전체 적용",
      "Food 페이지: How to Cook, Stats Explanation, Best Ingredients 섹션 + FAQ(details/summary) + FAQPage schema + Related Recipes 내부 링크",
      "Boss 페이지: Overview, Loot Description, Strategy 섹션 + FAQ + FAQPage schema + Related Bosses 내부 링크",
      "Item 페이지: How to Craft, Uses and Tips 섹션 + FAQ + FAQPage schema",
      "모든 페이지 H1에 SEO 키워드 포함 (Recipe | DST, Boss Guide, Crafting Guide)",
      "meta description 강화 — 'Learn how to...' + 'See ingredients, stats, and tips' 형태로 변경",
      "통계 페이지에 일자별 누적 접속자 그래프 추가",
      "admin IP 누적 세트(dst:admin-ips) Worker 버그 수정",
    ],
    changes: {
      ko: [
        "음식/보스/아이템 개별 페이지에 설명 텍스트, FAQ, 관련 항목 링크 추가 (SEO 강화)",
        "통계 페이지에 일자별 누적 접속자 그래프 추가",
      ],
      en: [
        "Added SEO text sections (How to cook/craft, FAQ, tips) to all food/boss/item pages",
        "Added cumulative visitors chart to stats page",
      ],
    },
  },
  {
    version: "0.5.1",
    date: "2026-03-09",
    dev: [
      "보스 탭 즐겨찾기 기능 추가 (useFavorites 훅 연동, BossCard/BossDetail에 하트 토글)",
      "최근 조회 아이콘을 역행의 시계(pocketwatch_warp.png)로 변경 (제작/요리/보스 전체)",
      "공통 컴포넌트/훅 대규모 리팩토링: DetailPanel, SortDropdown, ViewCount, useDetailPanel, useSlideAnimation, stat-utils 추출",
      "BackToHome 컴포넌트에 iOS safe-area-inset-top 패딩 추가",
      "Footer/SupportPill 하단 여백 축소",
      "Admin 클릭 카운트 배지 스타일을 rounded-full 뱃지로 변경",
    ],
    changes: {
      ko: [
        "보스 탭 즐겨찾기 기능 추가",
        "최근 조회 아이콘 변경 (역행의 시계)",
        "릴리즈/통계 페이지 상단 상태바 겹침 수정",
        "푸터 하단 여백 조정",
      ],
      en: [
        "Added favorites to Bosses tab",
        "Changed recent icon to Backstep Watch",
        "Fixed status bar overlap on releases/stats pages",
        "Adjusted footer bottom padding",
      ],
    },
  },
  {
    version: "0.5.0",
    date: "2026-03-09",
    dev: [
      "iOS Safe Area: viewport-fit: cover + z-60 status bar cover div로 상세 패널 오픈 시 상태바 딤 방지",
      "하단 safe-area-inset-bottom 패딩 Footer/SupportPill에서 개별 처리",
      "Footer 리디자인: Ko-fi 도네이션 버튼 부각 + GitHub/Mail 아이콘 + sr-only SEO 링크",
      "SupportPill 컴포넌트 신규 — 모든 상세 패널 하단에 Ko-fi 도네이션 버튼 추가",
      "브레드크럼 개선: 탭 이름(Crafting Guide 등)을 중간 세그먼트로 추가",
      "탭 재탭 시 해당 탭 홈으로 이동 (dst-tab-go-home 커스텀 이벤트)",
      "클릭 수 표시: admin은 그리드 아이템에 카운트 표시, 전체 유저는 상세에서 조회수 표시",
      "요리솥 시뮬레이션 결과 추적 (trackItemClick sim: prefix) + 결과 카드에 cooked 횟수 표시",
      "최근 조회 카테고리: 모든 탭(제작/요리/보스)에 localStorage 기반 최근 본 항목 카테고리 추가",
      "use-recent.ts 훅 신규 (localStorage, MAX_RECENT=30)",
      "i18n: recent 키 추가",
    ],
    changes: {
      ko: [
        "iOS 상태바 딤 현상 수정",
        "푸터 디자인 개선 — 후원 버튼 부각",
        "모든 상세 패널 하단에 후원 버튼 추가",
        "브레드크럼에 탭 이름 표시",
        "탭 재탭 시 홈으로 이동",
        "아이템 조회수 표시 (상세 패널)",
        "요리솥 시뮬레이션 결과 횟수 표시",
        "최근 조회 카테고리 추가 (제작/요리/보스 전체 탭)",
      ],
      en: [
        "Fixed iOS status bar dimming when panels open",
        "Footer redesign — donation button prominence",
        "Added donation button to all detail panels",
        "Breadcrumb now shows tab name",
        "Re-tap active tab to go home",
        "Item view count display (detail panels)",
        "Cookpot simulation result tracking",
        "Recently viewed category added to all tabs",
      ],
    },
  },
  {
    version: "0.4.3",
    date: "2026-03-06",
    dev: [
      "요리 상세 스탯(체력/허기/정신력) UI를 카드형 → 가로 인라인으로 변경",
      "유통기한/조리시간/온도를 가로 인라인 한 줄로 통합, flex-1 균등 배치",
      "온도 라벨 'Temp' 번역 누락 수정 → i18n cooking_temp 키 추가",
      "단위 텍스트(일, 초) text-muted-foreground 적용",
      "재료 수량 표기 ×2 → 2 로 간소화 (비교 연산자 ≥ 등은 유지)",
      "데브 메뉴: 스탯 디자인 비교 페이지 추가",
    ],
    changes: {
      ko: [
        "요리 상세 스탯 UI 개선 — 가로 인라인 레이아웃으로 변경",
        "유통기한·조리시간·온도를 한 줄로 통합 표시",
        "온도 라벨 한국어 번역 추가",
        "재료 수량 표기 간소화 (×2 → 2)",
      ],
      en: [
        "Cooking detail stat UI redesign — horizontal inline layout",
        "Perish/cook time/temperature merged into a single row",
        "Added Korean translation for temperature label",
        "Simplified ingredient quantity display (×2 → 2)",
      ],
    },
  },
  {
    version: "0.4.2",
    date: "2026-03-06",
    dev: [
      "보스 전리품 검색: SearchWithSuggestions + TagChip 패턴 적용 (드롭다운 서제스천 + 태그)",
      "보스 블루프린트 pill 클릭 → 제작 탭 해당 아이템 상세로 이동 (cross-tab navigation)",
      "제작 탭 '블루프린트 필요' 칩 클릭 → 보스 전리품 검색으로 이동",
      "블루프린트 pill에 점선 밑줄(클릭 가능 힌트) 추가",
      "모든 상세 패널 하단 여백을 푸터와 동일하게 통일 (safe-area-inset-bottom)",
      "디바운스 전체 300ms 통일 (요리 200→300, 요리솥 신규 추가)",
      "i18n: boss_loot_search, boss_loot_search_result 키 추가",
    ],
    changes: {
      ko: [
        "보스 전리품 검색 기능 추가 — 드롭다운 + 태그 방식",
        "보스 블루프린트 클릭 시 제작법으로 이동",
        "제작 상세 '블루프린트 필요' 클릭 시 보스 전리품 검색으로 이동",
        "모든 상세 패널 하단 여백 통일 (아이폰 safe area)",
        "검색 디바운스 300ms 통일",
      ],
      en: [
        "Added boss loot search — dropdown suggestions + tag chips",
        "Blueprint loot click navigates to crafting recipe",
        "Crafting 'Blueprint Required' click navigates to boss loot search",
        "Unified bottom padding on all detail panels (iPhone safe area)",
        "Unified search debounce to 300ms",
      ],
    },
  },
  {
    version: "0.4.1",
    date: "2026-03-06",
    dev: [
      "보스/요리 탭 '전체' 카테고리에 2×2 합성 아이콘(bosses_all.png, cooking_all.png) 적용",
      "BossesApp: CSS 그리드 → 단일 합성 이미지로 교체",
      "CookingApp: meatballs.png → cooking_all.png로 교체",
      "허기 추천 임계값 75→62.5 (미트볼, 몬스터 타르타르 포함)",
      "Footer 하단 여백 0.75rem→1.5rem (아이폰 모서리 여유)",
      "보스 상세: 카테고리 뱃지 수동 span → TagChip 컴포넌트",
      "보스 상세: 전리품 표시를 TagChip 스타일 pill로 통일 (아이콘+라벨)",
      "블루프린트 전리품: BP 텍스트 → 블루프린트 아이콘 사용",
      "공포의 쌍둥이 nameKo를 ko.po 통칭('공포의 쌍둥이')으로 변경",
    ],
    changes: {
      ko: [
        "보스/요리 탭 '전체' 카테고리 아이콘 개선 (2×2 합성 이미지)",
        "허기 추천에 미트볼 포함",
        "보스 상세 전리품 UI 개선 — 칩 스타일로 통일",
        "블루프린트 전리품에 블루프린트 아이콘 표시",
        "공포의 쌍둥이 이름 수정",
        "푸터 하단 여백 추가 (아이폰 하단 여유)",
      ],
      en: [
        "Improved boss/cooking 'All' category icons (2×2 composite image)",
        "Meatballs now included in hunger recommendations",
        "Boss detail loot UI improved — unified chip style",
        "Blueprint loot now shows blueprint icon",
        "Fixed Twins of Terror Korean name",
        "Added footer bottom padding for iPhone",
      ],
    },
  },
  {
    version: "0.4.0",
    date: "2026-03-06",
    dev: [
      "CraftingItem 타입에 healthCost, nounlock, builderSkill 필드 추가",
      "워톡스 3개 아이템 버그 수정: characterOnly + station: character 추가",
      "맥스웰 리워크 반영: deprecated 그림자 인형 4개 제거 (Logger/Miner/Digger/Duelist)",
      "Codex Umbra에 healthCost: 50 추가",
      "111개 아이템에 builderSkill 메타데이터 추가 (10개 캐릭터)",
      "316개 아이템에 nounlock: true 추가",
      "14개 아이템에 healthCost 추가 (Telltale Heart, Meat Effigy, Wormwood 등)",
      "ItemDetail에 체력 소모/스킬트리/스테이션 필요 표시 UI 추가",
      "cookpot-ingredients: rawCookable 필드 추가, 꽃잎/나뭇잎 raw 버전 요리솥 제외",
      "Milkmade Hat(우유 짜는 모자) 요리 레시피 추가 + 시뮬레이터 매칭 함수",
      "FoodType에 nonfood 타입 추가",
      "i18n에 health_cost, skill_tree_required, station_required, prototypable, foodtype_nonfood 번역 키 추가",
    ],
    changes: {
      ko: [
        "워톡스 아이템 버그 수정 — 캐릭터 전용 + 스킬트리 표시",
        "맥스웰 리워크 반영 — deprecated 그림자 인형 제거",
        "아이템 상세에 체력 소모, 스킬트리, 스테이션 필요 정보 표시",
        "요리솥에 넣을 수 없는 raw 꽃잎/나뭇잎 제거 (말린 것만 유효)",
        "우유 짜는 모자 요리 레시피 추가 + 시뮬레이터 지원",
        "111개 스킬트리 레시피 + 316개 스테이션 전용 아이템 데이터 추가",
      ],
      en: [
        "Fixed Wortox items — added character-only + skill tree display",
        "Applied Maxwell rework — removed deprecated shadow puppets",
        "Added health cost, skill tree, and station-required info to item details",
        "Removed raw petals/foliage from crock pot (only dried versions valid)",
        "Added Milkmade Hat cooking recipe + simulator support",
        "Added 111 skill tree recipes + 316 station-only item data",
      ],
    },
  },
  {
    version: "0.3.1",
    date: "2026-03-05",
    dev: [
      "ReviewPrompt.tsx 신규 생성 — iOS 스타일 바텀시트 (별점 + GitHub Star + 공유)",
      "AppShell.tsx에 방문 횟수 카운트 + 리뷰 프롬프트 트리거 로직 추가",
      "Worker POST /rate 엔드포인트 추가 (HINCRBY dst:ratings)",
      "Worker /event에 share, github_star_click 이벤트 타입 추가",
      "Worker /stats에 ratings, avgRating, totalRatings 응답 필드 추가",
      "analytics.ts에 submitRating() 함수 + trackEvent 타입 확장",
      "i18n.ts에 review_* 번역 키 6개 추가 (ko/en)",
      "stats/page.tsx에 별점 분포 통계 카드 추가",
      "docs/terminology.md에 리뷰 프롬프트 용어 추가",
    ],
    changes: {
      ko: [
        "리뷰 프롬프트 추가 — 5회 이상 방문 시 별점 평가, GitHub Star, 공유 요청",
        "통계 페이지에 별점 분포 차트 추가",
      ],
      en: [
        "Added review prompt — star rating, GitHub Star, and share after 5+ visits",
        "Added rating distribution chart to stats page",
      ],
    },
  },
  {
    version: "0.3.0",
    date: "2026-03-04",
    dev: [
      "SettingsPage에 PWA 설치 가이드 섹션 추가 (beforeinstallprompt + iOS Safari 가이드)",
      "i18n.ts에 PWA 설치 관련 번역 키 6개 추가 (ko/en)",
      "로딩화면 MutationObserver + data-app-ready → DOMContentLoaded 기반으로 변경",
      "el.remove() → display:none으로 변경 (React hydration 불일치 방지)",
      "AppShell에서 data-app-ready 속성 제거",
    ],
    changes: {
      ko: [
        "설정에 앱 설치 가이드 추가 — 브라우저별 PWA 설치 안내",
        "통계/릴리즈 노트 페이지 진입 시 로딩화면이 오래 표시되던 문제 수정",
        "하위 페이지에서 뒤로가기 시 에러 발생하던 문제 수정",
      ],
      en: [
        "Added PWA install guide in settings — browser-specific installation instructions",
        "Fixed loading screen staying too long on stats/release notes pages",
        "Fixed back navigation error from sub-pages",
      ],
    },
  },
  {
    version: "0.2.1",
    date: "2026-03-01",
    dev: [
      "reqTranslations(CookingApp.tsx), cookpot-ingredients.ts nameKo, ko.ts foods를 DST 한글모드 ko.po 기준으로 전면 수정",
      "CLAUDE.md에 Korean Translation Rules 섹션 추가 — 번역 기준 문서화",
    ],
    changes: {
      ko: [
        "요리 재료/음식 이름을 한글모드 번역에 맞춰 수정",
      ],
      en: [
        "Fixed cooking ingredient/food names to match Korean community translation mod",
      ],
    },
  },
  {
    version: "0.2.0",
    date: "2026-03-01",
    dev: [
      "src/app/favicon.ico 삭제 — Next.js App Router route convention 충돌 해소, public/favicon.ico만 사용",
      "Worker: ADMIN_EMAILS 환경변수 추가 (wrangler.toml), Env 인터페이스 확장",
      "Worker /auth/google: 이메일 화이트리스트 매칭 시 JWT에 role: admin 포함",
      "Worker /stats: Bearer JWT 인증 + role === admin 검증 필수, 미인증 시 401",
      "use-auth.tsx: JWT payload에서 role 추출, isAdmin: boolean 컨텍스트에 노출",
      "favorites-api.ts: AuthUser에 role?: string 추가",
      "i18n.ts: insight 번역 키 추가 (ko: 통계, en: Insight)",
      "SettingsPage: isAdmin일 때 Insight 버튼 (BarChart3 아이콘) 표시",
      "analytics.ts: isAdmin() localStorage 방식 제거, trackVisit/initDurationTracking/trackEvent에 skipTracking 파라미터 추가",
      "analytics.ts: fetchAnalytics(token) — JWT를 Authorization 헤더에 포함",
      "stats/page.tsx: 비관리자 접근 시 홈 리다이렉트, 7일 추이 SVG 영역(area) 차트로 변경",
    ],
    changes: {
      ko: [
        "파비콘이 시크릿모드에서 정상 표시되도록 수정",
        "관리자 전용 통계 페이지 — 로그인 기반 접근 제어",
        "설정에 통계(Insight) 바로가기 추가 (관리자만 표시)",
        "7일 접속 추이 차트를 영역(area) 차트로 개선",
      ],
      en: [
        "Fixed favicon not showing in incognito mode",
        "Admin-only stats page with login-based access control",
        "Insight shortcut in settings (visible to admins only)",
        "7-day trend chart upgraded to area chart",
      ],
    },
  },
  {
    version: "0.1.1",
    date: "2026-03-01",
    dev: [
      "릴리즈 노트 페이지 다국어 지원 (changes를 { ko, en } 구조로 변경)",
      "releases/page.tsx를 client component로 전환 (useSettings 사용)",
      "i18n.ts에 release_notes 번역 키 추가",
      "SettingsPage Release Notes 링크 텍스트 다국어 처리",
    ],
    changes: {
      ko: [
        "릴리즈 노트 다국어 지원 — 언어 설정에 따라 한국어/영어 표시",
      ],
      en: [
        "Release notes now displayed in your selected language",
      ],
    },
  },
  {
    version: "0.1.0",
    date: "2026-03-01",
    dev: [
      "Google Identity Services (GIS) renderButton 방식 로그인 구현",
      "Worker에 JWT 발급/검증 (HMAC SHA-256) + /auth/google 엔드포인트 추가",
      "Worker에 GET/POST /favorites 엔드포인트 추가 (Redis Set)",
      "use-auth.tsx: AuthProvider + useAuth 훅 (GIS renderButton, JWT localStorage 저장)",
      "use-favorites.tsx: FavoritesProvider + useFavorites 훅 (비로그인=localStorage, 로그인=Redis)",
      "favorites-api.ts: Worker 즐겨찾기 API 클라이언트",
      "로그인/비로그인 즐겨찾기 완전 분리 (마이그레이션 없음)",
      "제작탭 즐겨찾기 카운트: 제작 아이템만 필터링 (요리 포함 안 됨)",
      "ItemIcon/ItemDetail/RecipeCard/RecipeDetail에 인게임 체력 아이콘 즐겨찾기 토글 추가",
      "CategoryGrid/CookingApp에 즐겨찾기 카테고리 타일 추가",
      "SettingsPage에 Google 로그인/프로필/로그아웃 UI (key prop으로 DOM 재사용 방지)",
      "비로그인 즐겨찾기 매번 경고 토스트 구현",
      "설정 브랜딩 텍스트 스타일 변경 + 버전정보 하단 이동",
      "wrangler.toml에 GOOGLE_CLIENT_ID 변수 추가",
      "CORS 헤더에 Authorization 허용 + localhost 지원",
    ],
    changes: {
      ko: [
        "즐겨찾기 기능 추가 — 아이템과 레시피를 즐겨찾기로 저장",
        "Google 로그인 — 기기 간 즐겨찾기 동기화",
        "모든 아이템 카드와 상세 패널에 즐겨찾기 토글",
        "제작/요리 홈 화면에 즐겨찾기 카테고리 타일",
        "설정에 계정 섹션 (로그인/로그아웃)",
        "비로그인 시 즐겨찾기 저장 경고 토스트",
      ],
      en: [
        "Added favorites — save items and recipes to your favorites",
        "Google sign-in — sync favorites across devices",
        "Favorite toggle on all item cards and detail panels",
        "Favorites category tile on crafting/cooking home screens",
        "Account section in settings (sign in/out)",
        "Warning toast when saving favorites without signing in",
      ],
    },
  },
  {
    version: "0.0.4",
    date: "2026-02-28",
    dev: [
      "Desktop grid max-width 4xl constraint + mx-auto center alignment",
      "AppShell title bar removed, branding moved to SettingsPage",
      "Release Notes page added at /releases route (server component)",
      "Analytics Worker ALLOWED_ORIGIN changed from github.io to vercel.app",
      "Worker parseOS() reordered: iOS check before macOS to fix UA matching",
      "Redis dst:os hash migrated via one-time /migrate-os endpoint",
      "public/favicon.ico replaced with icon-192.png derived ICO",
      "Removed Vercel template SVGs (vercel.svg, next.svg, file.svg, globe.svg, window.svg)",
      "CLAUDE.md updated with release notes workflow rules",
    ],
    changes: {
      ko: [
        "데스크톱 레이아웃 개선 (콘텐츠 중앙 정렬)",
        "깔끔한 UI: 타이틀 바 제거로 화면 공간 확보",
        "릴리즈 노트 페이지 추가 (설정 > 릴리즈 노트)",
        "새 도메인에서 통계가 로드되지 않던 문제 수정",
        "iOS 기기가 macOS로 잘못 표시되던 문제 수정",
        "앱 파비콘이 정상 표시되도록 수정",
      ],
      en: [
        "Improved desktop layout with centered content",
        "Cleaner UI: title bar removed for more screen space",
        "Release Notes page added (Settings > Release Notes)",
        "Fixed analytics not loading on new domain",
        "Fixed iOS devices incorrectly showing as macOS in stats",
        "App favicon now shows correctly",
      ],
    },
  },
  {
    version: "0.0.3",
    date: "2026-02-27",
    dev: [
      "Vercel migration: removed basePath, switched from static export to SSR",
      "SEO: added cooking keywords to metadata, updated OG tags",
      "Title rebranding + meta theme-color dark mode support",
      "Cooking tab category icons changed to meatballs",
      "SearchWithSuggestions extracted as shared component",
    ],
    changes: {
      ko: [
        "더 빠른 호스팅으로 이전 (Vercel)",
        "검색 엔진 노출 개선",
        "앱 브랜딩 업데이트",
        "요리 탭 아이콘 새로고침",
        "모든 탭에서 검색 추천 사용 가능",
      ],
      en: [
        "Migrated to faster hosting (Vercel)",
        "Improved search engine visibility",
        "Updated app branding",
        "Cooking tab icons refreshed",
        "Search suggestions now available across all tabs",
      ],
    },
  },
  {
    version: "0.0.2",
    date: "2026-02-26",
    dev: [
      "CookingApp component with full recipe browsing",
      "RecipeDetail bottom sheet with stats grid, requirements parser, effect badges",
      "CookingSearchInput with recipe suggestion dropdown",
      "TagChip + filter system for foodType/station/effect",
      "Recommend categories: health >= 40, sanity >= 15, hunger >= 75",
    ],
    changes: {
      ko: [
        "새 요리 탭: 모든 요리솥 레시피 탐색",
        "레시피 상세 정보 — 체력, 허기, 정신력 수치",
        "레시피 이름으로 검색",
        "음식 유형, 조리 기구, 특수 효과 필터",
        "체력, 정신력, 허기 추천 레시피",
      ],
      en: [
        "New Cooking tab: browse all crock pot recipes",
        "Recipe details with health, hunger, sanity stats",
        "Search recipes by name",
        "Filter by food type, cooking station, and special effects",
        "Recommended recipes for health, sanity, and hunger",
      ],
    },
  },
  {
    version: "0.0.1",
    date: "2026-02-25",
    dev: [
      "Initial release: Next.js 16 App Router + Tailwind v4 + shadcn/ui",
      "CraftingApp with category grid, item grid, item detail bottom sheet",
      "Tag-based search with SearchBar + useSearch hook",
      "CharacterSelector for character-specific items",
      "i18n system with 13 locales, client-side locale detection",
      "Dark/light/system theme via useSettings hook + localStorage",
      "PWA: manifest.json + service worker + installable",
      "Analytics: Cloudflare Worker + Upstash Redis",
    ],
    changes: {
      ko: [
        "첫 출시!",
        "카테고리별 모든 제작 레시피 탐색",
        "아이템 상세 정보: 재료, 제작대, 캐릭터 정보",
        "스마트 자동완성 검색",
        "캐릭터 전용 아이템 탐색",
        "13개 언어 지원",
        "다크/라이트 테마",
        "앱으로 설치 가능 (PWA)",
      ],
      en: [
        "First release!",
        "Browse all crafting recipes by category",
        "View item details: materials, crafting stations, character info",
        "Search items with smart autocomplete",
        "Browse character-specific items",
        "13 languages supported",
        "Dark and light theme",
        "Install as app (PWA)",
      ],
    },
  },
];

export default function ReleasesPage() {
  const { resolvedLocale } = useSettings();
  const changes = (release: Release) =>
    resolvedLocale === "ko" ? release.changes.ko : release.changes.en;

  const href = (link: string) =>
    resolvedLocale === "ko" ? `/ko${link.replace(/^\/(?=\?|$)/, "")}` : link;

  // 여기까지 왔으면 새 소식을 본 것이다 (#249)
  useEffect(() => { markNewsSeen("page"); }, []);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <BackToHome />

      <main className="mx-auto max-w-2xl px-4 py-6 space-y-8">
        <h1 className="text-lg font-bold">{t(resolvedLocale, "release_notes")}</h1>

        {releases.map((release) => (
          <section key={release.version} className="space-y-2">
            <div className="flex items-baseline gap-3">
              <h2 className="text-base font-semibold">v{release.version}</h2>
              <span className="text-xs text-muted-foreground">{release.date}</span>
            </div>
            <ul className="space-y-1 text-sm text-foreground/80">
              {changes(release).map((change, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">-</span>
                  <span>{change}</span>
                </li>
              ))}
            </ul>
            {release.link && (
              <a
                href={href(release.link)}
                className="inline-flex items-center gap-0.5 rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-hover/50 hover:text-foreground"
              >
                {t(resolvedLocale, "release_open")}
                <ChevronRight className="size-3.5" />
              </a>
            )}
          </section>
        ))}
      </main>
    </div>
  );
}
