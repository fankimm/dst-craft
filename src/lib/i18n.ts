import type { CraftingItem, CraftingStation, Material, Category, Character } from "@/lib/types";
import { allLocales } from "@/data/locales";
import type { LocaleData } from "@/data/locales/types";
import { skillNames } from "@/data/skill-names";
import { stationNames } from "@/data/station-names";

export type Locale =
  | "ko" | "en"
  | "zh_CN" | "zh_TW"
  | "fr" | "de" | "it" | "ja"
  | "pl" | "pt_BR" | "ru"
  | "es" | "es_MX";
export type LocaleSetting = Locale | "system";

const translations = {
  ko: {
    craftingGuide: "제작",
    searchPlaceholder: "아이템 검색...",
    searchResults: "검색 결과",
    catalogSearchResults: "도감",
    catalogKindItem: "아이템",
    catalogKindCreature: "생물",
    catalogKindIngredient: "요리솥 재료",
    selectItem: "아이템을 선택하세요",
    noItems: "아이템이 없습니다",
    all: "전체",
    itemDetail: "아이템 상세",
    settings: "설정",
    theme: "테마",
    language: "언어",
    light: "라이트",
    dark: "다크",
    system: "시스템",
    korean: "한국어",
    english: "English",
    station_none: "손 제작",
    station_hallowed_nights: "신비의 밤",
    station_wanderingtradershop: "떠돌이 상인 거래",
    station_hermitcrabshop: "게팍한 은둔자 거래",
    station_carnival_host: "코버스 차칸기털 거래",
    station_carnival_prizebooth: "경품 교환소",
    station_rabbitking_passive: "자애로운 토끼왕 거래",
    station_winters_feast: "겨울 축제",
    station_yot_event: "설날 이벤트",
    station_yot_shrine: "설날 사당",
    station_character: "캐릭터 고유",
    tab_crafting: "제작",
    tab_cooking: "요리",
    tab_cookpot: "요리솥",
    tab_bosses: "보스",
    tab_settings: "설정",
    cooking_all: "전체",
    cooking_cookpot: "요리솥",
    cooking_portablecookpot: "휴대용 요리솥",
    cooking_campfire: "구이/조리",
    cooking_dryingrack: "건조대",
    cooking_teashop: "진주네 찻집",
    cooking_raw: "생식 가능",
    cooking_teashop_level: "찻집 레벨",
    cooking_teashop_level_help: "펄 할머니 집 장식 점수에 따라 재료 수량 감소 (Lv1: <50점, Lv2: 50~74점, Lv3: ≥75점)",
    cooking_health: "체력",
    cooking_hunger: "허기",
    cooking_sanity: "정신력",
    cooking_perish: "유통기한",
    cooking_cooktime: "조리시간",
    cooking_temp: "온도",
    cooking_or: "또는",
    cooking_days: "일",
    cooking_seconds: "초",
    cooking_ingredients: "추천 재료",
    cooking_warly_exclusive: "왈리 전용",
    cooking_no_perish: "썩지 않음",
    cooking_effect: "특수 효과",
    cooking_requirements: "조리법",
    cooking_req_needed: "재료",
    cooking_req_excluded: "금지",
    foodtype_meat: "육류",
    foodtype_veggie: "채소류",
    foodtype_goodies: "간식",
    foodtype_roughage: "섬유질",
    foodtype_nonfood: "비식품",
    foodtype_generic: "일반",
    foodtype_seeds: "씨앗류",
    foodtype_monster: "괴물",
    cooking_recommend_health: "체력회복 추천",
    cooking_recommend_sanity: "정신력 회복 추천",
    cooking_recommend_hunger: "허기 추천",
    cookpot_station_cookpot: "요리솥",
    cookpot_station_portable: "휴대용 요리솥",
    cookpot_slot_empty: "재료 추가",
    cookpot_result: "결과",
    cookpot_no_result: "재료를 넣으면 될 수 있는 요리를 보여줘요",
    cookpot_candidates: "될 수 있는 요리",
    cookpot_candidates_none: "이 조합으로는 곤죽만 나와요",
    cookpot_random_result: "랜덤 결과",
    cookpot_clear: "초기화",
    cookpot_combo_save: "저장",
    cookpot_combo_saved: "저장됨",
    cookpot_combo_mine: "내 조합",
    cookpot_combo_load: "불러오기",
    cookpot_combo_remove: "삭제",
    cookpot_select_ingredient: "재료 선택",
    cookpot_search_ingredients: "재료 검색...",
    cookpot_category_favorites: "즐겨찾기",
    cookpot_category_recent: "최근",
    cookpot_category_all: "전체",
    cookpot_category_fruits: "과일",
    cookpot_category_veggies: "채소",
    cookpot_category_meats: "고기",
    cookpot_category_fish: "생선",
    cookpot_category_eggs: "알",
    cookpot_category_sweeteners: "감미료",
    cookpot_category_misc: "기타",
    favorites: "즐겨찾기",
    recent: "최근 조회",
    favorites_login_prompt: "로그인하면 즐겨찾기가 기기 간 동기화됩니다",
    favorites_local_warning: "로그인하지 않으면 이 브라우저에서만 저장됩니다",
    sign_in_with_google: "Google로 로그인",
    sign_out: "로그아웃",
    account: "계정",
    release_notes: "릴리즈 노트",
    news_unseen: "새 소식 있음",
    release_open: "보러 가기",
    about: "소개",
    legacy_pwa_notice:
      "화면 하단이 흰 여백으로 잘려 보이는 문제를 고쳤습니다. 홈 화면에서 앱을 삭제한 뒤 다시 추가하면 적용됩니다.",
    notice_dismiss: "닫기",
    privacy_policy: "개인정보처리방침",
    terms_of_service: "이용약관",
    insight: "통계",
    pwa_install_title: "앱 설치",
    pwa_install_desc: "앱으로 설치하면 더 빠르고 편리합니다",
    pwa_install_button: "설치",
    install_card_text: "홈 화면에 추가하면 앱처럼 바로 열 수 있어요",
    install_card_ios: "공유 버튼에서 '홈 화면에 추가'를 누르면 앱처럼 바로 열 수 있어요",
    pwa_install_ios_step1: "하단의 공유 버튼을 탭하세요",
    pwa_install_ios_step2: "'홈 화면에 추가'를 선택하세요",
    pwa_install_generic: "브라우저 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 선택하세요",
    review_thanks: "감사합니다!",
    rating_title: "앱 평점",
    rating_count: "명 참여",
    rating_my: "내 평점",
    top_countries: "접속 국가 TOP 5",
    rating_dist_count: "건",
    support_kofi: "개발자 후원하기",
    support_anonymous: "익명 후원자",
    support_thanks: "후원해주신",
    health_cost: "체력 소모",
    sanity_cost: "정신력 소모",
    skill_tree_required: "스킬트리",
    station_required: "스테이션 필요",
    blueprint_required: "블루프린트 필요",
    sketch_required: "도면 필요",
    sketch_source: "도면 입수처",
    sculpt_results: "재료별 결과물",
    prototypable: "프로토타입 가능",
    sort_default: "기본",
    sort_popular: "인기순",
    boss_all: "전체",
    boss_seasonal: "시즌 보스",
    boss_story: "스토리 보스",
    boss_underground: "지하 보스",
    boss_raid: "레이드 보스",
    boss_ocean: "해양 보스",
    boss_event: "이벤트 보스",
    boss_mini: "미니 보스",
    boss_loot: "전리품",
    boss_blueprint: "블루프린트",
    boss_loot_search: "전리품 검색...",
    boss_loot_search_result: "전리품 검색결과",
    effect_health_regen: "체력 재생",
    effect_sleep_resistance: "수면 저항",
    effect_sanity_regen: "정신력 재생",
    effect_beefalo_food: "비팔로 사료",
    effect_sleep: "수면",
    effect_swap_health_sanity: "체력↔정신력",
    effect_electric_attack: "전기 공격",
    effect_glow: "발광",
    effect_moisture_immunity: "방수",
    effect_heat_resistance: "내열",
    effect_cold_resistance: "내한",
    effect_dust_moth_food: "먼지 나방 먹이",
    effect_hunger_regen: "허기 재생",
    effect_tea_petals_buff: "정신력 +1/초 (45초)",
    effect_tea_petals_evil_buff: "정신력 -2/초 (60초)",
    effect_tea_foliage_buff: "광역 정신 데미지 -10% (3분)",
    effect_tea_tillweed_buff: "체력 +1/0.5초 (15초)",
    effect_tea_moon_tree_blossom_buff: "그림자 생물 위협 (3분)",
    effect_tea_forgetmelots_buff: "정신력 +2/초 (45초)",
    effect_tea_wintersfeast_buff: "공격 시 적 빙결 (60초)",
    feedback_title: "의견 보내기",
    feedback_placeholder: "버그 제보, 기능 요청, 건의사항 등을 자유롭게 남겨주세요 (익명)",
    feedback_submit: "보내기",
    feedback_thanks: "의견이 전달되었습니다!",
    feedback_too_many: "1시간에 한 번만 보낼 수 있습니다",
    feedback_empty: "내용을 입력해주세요",
    tab_skills: "스킬",
    tab_skins: "스킨",
    tab_console: "콘솔",
    tab_quests: "퀘스트",
    tab_farming: "농사",
    skins_search_placeholder: "스킨 이름 검색...",
    skins_filter_rarity: "희귀도",
    skins_filter_character: "캐릭터/카테고리",
    skins_filter_all: "전체",
    skins_filter_clear: "필터 초기화",
    skins_no_results: "검색 결과가 없습니다",
    skins_count: "개",
    skins_set_label: "세트",
    skins_release_group: "릴리즈 그룹",
    skins_base_prefab: "기본 아이템",
    skins_tags: "태그",
    skins_sort_rarity: "희귀도순",
    skins_sort_name: "이름순",
    skins_sort_release_new: "최신순",
    skins_sort_release_old: "오래된순",
    skins_section_characters: "캐릭터",
    skins_section_kinds: "종류",
    skins_kind_body: "본체 의상",
    skins_rarity_modifier_Woven: "직조",
    skins_rarity_modifier_CharacterModifier: "캐릭터",
    skins_rarity_modifier_Inspired: "영감",
    skins_rarity_modifier_Lustrous: "광택",
    rarity_Common: "일반",
    rarity_Classy: "고급",
    rarity_Spiffy: "특수",
    rarity_Distinguished: "정교",
    rarity_Elegant: "우아",
    rarity_Loyal: "충성",
    rarity_Timeless: "영원",
    rarity_Event: "이벤트",
    rarity_Reward: "보상",
    rarity_Character: "캐릭터",
    rarity_ProofOfPurchase: "구매보상",
    rarity_Resurrected: "부활",
    rarity_Complimentary: "기념",
    rarity_HeirloomClassy: "가보 고급",
    rarity_HeirloomSpiffy: "가보 특수",
    rarity_HeirloomDistinguished: "가보 정교",
    rarity_HeirloomElegant: "가보 우아",
    quests_header: "퀘스트 체크리스트",
    quests_subheader: "은둔자·연료직공·대변자·천상의 귀공자 진행. 체크는 이 기기에만 저장됩니다.",
    quests_reset: "초기화",
    quests_reset_confirm: "이 퀘스트의 모든 체크를 초기화할까요?",
    quests_reset_all: "전체 초기화",
    quests_reset_all_confirm: "모든 퀘스트의 체크를 초기화할까요?",
    console_item_spawn: "아이템 소환",
    console_entity_spawn: "엔티티 소환",
    console_search_items: "아이템 검색...",
    console_quantity: "갯수",
    console_copied: "클립보드에 복사됨",
    console_player: "캐릭터 상태",
    console_world: "월드 제어",
    console_server: "서버 관리",
    console_debug: "디버그",
    console_spawn_mode_give: "인벤토리",
    console_spawn_mode_spawn: "커서 위치",
    console_copy_command: "명령어 복사",
    console_show_command: "명령어 보기",
    skills_points: "습득",
    skills_learn: "습득",
    skills_unlearn: "해제",
    skills_locked: "잠금",
    skills_reset: "초기화",
    skills_requirements: "습득 조건",
    skills_unlocks_items: "해금 아이템",
    skills_select_character: "캐릭터 선택",
    skills_gate_skill_count: "스킬 {count}개를 습득하세요.",
    skills_gate_boss_fuelweaver: "고대의 연료직공을 찾아 쓰러뜨리세요.",
    skills_gate_boss_celestialchampion: "천상의 대변자를 찾아 쓰러뜨리세요.",
    skills_gate_no_shadow: "그림자 진영 스킬을 배우지 마세요.",
    skills_gate_no_lunar: "달 진영 스킬을 배우지 마세요.",
    skills_gate_total_skills: "스킬 {count}개를 습득하세요.",
    game_data_version: "게임 데이터 기준",
    game_data_release: "Release",
    game_data_updated: "갱신일",
    dev_menu: "개발자 메뉴",
    dev_menu_desc: "우측 하단에 개발자 도구 버튼 표시",
    skills_share: "공유",
    skills_share_copied: "빌드 링크가 복사되었습니다",
    skills_save_image: "이미지로 저장",
    skills_image_saved: "빌드 이미지를 저장했습니다",
    skills_image_failed: "이미지를 만들지 못했습니다",
    skills_image_subtitle: "스킬 빌드 · 통찰력 {count}/{max}",
    skills_image_subtitle_unlimited: "스킬 빌드 · 스킬 {count}개",
    skills_image_circuits: "장착한 회로",
    skills_build_loaded: "공유된 빌드를 불러왔습니다",
    skills_import: "불러오기",
    skills_import_invalid: "유효한 빌드 링크가 아닙니다",
    skills_import_failed: "클립보드를 읽을 수 없습니다",
  },
  en: {
    craftingGuide: "Crafting Guide",
    searchPlaceholder: "Search items...",
    searchResults: "Search Results",
    catalogSearchResults: "Catalog",
    catalogKindItem: "Items",
    catalogKindCreature: "Creatures",
    catalogKindIngredient: "Crock Pot ingredients",
    selectItem: "Select an item",
    noItems: "No items found",
    all: "All",
    itemDetail: "Item Detail",
    settings: "Settings",
    theme: "Theme",
    language: "Language",
    light: "Light",
    dark: "Dark",
    system: "System",
    korean: "한국어",
    english: "English",
    station_none: "Hand Craft",
    station_hallowed_nights: "Hallowed Nights",
    station_wanderingtradershop: "Wandering Trader (Trade)",
    station_hermitcrabshop: "Crabby Hermit (Trade)",
    station_carnival_host: "Corvus Goodfeather (Trade)",
    station_carnival_prizebooth: "Prize Booth",
    station_rabbitking_passive: "Benevolent Rabbit King (Trade)",
    station_winters_feast: "Winter's Feast",
    station_yot_event: "Lunar New Year Event",
    station_yot_shrine: "Lunar New Year Shrine",
    station_character: "Character Specific",
    tab_crafting: "Crafting",
    tab_cooking: "Cooking",
    tab_cookpot: "Crock Pot",
    tab_bosses: "Bosses",
    tab_settings: "Settings",
    cooking_all: "All",
    cooking_cookpot: "Crock Pot",
    cooking_portablecookpot: "Portable Crock Pot",
    cooking_campfire: "Roasted/Cooked",
    cooking_dryingrack: "Drying Rack",
    cooking_teashop: "Pearl's Tea Shop",
    cooking_raw: "Raw Food",
    cooking_teashop_level: "Shop Level",
    cooking_teashop_level_help: "Pearl's house decoration score lowers ingredient cost (Lv1: <50, Lv2: 50–74, Lv3: ≥75).",
    cooking_health: "Health",
    cooking_hunger: "Hunger",
    cooking_sanity: "Sanity",
    cooking_perish: "Perish",
    cooking_cooktime: "Cook Time",
    cooking_temp: "Temp",
    cooking_or: "or",
    cooking_days: "d",
    cooking_seconds: "s",
    cooking_ingredients: "Ingredients",
    cooking_warly_exclusive: "Warly Exclusive",
    cooking_no_perish: "Never",
    cooking_effect: "Special Effect",
    cooking_requirements: "Requirements",
    cooking_req_needed: "Ingredients",
    cooking_req_excluded: "Excluded",
    foodtype_meat: "Meat",
    foodtype_veggie: "Veggie",
    foodtype_goodies: "Goodies",
    foodtype_roughage: "Roughage",
    foodtype_nonfood: "Non-Food",
    foodtype_generic: "Generic",
    foodtype_seeds: "Seeds",
    foodtype_monster: "Monster",
    cooking_recommend_health: "Health Recovery",
    cooking_recommend_sanity: "Sanity Recovery",
    cooking_recommend_hunger: "Best Hunger",
    cookpot_station_cookpot: "Crock Pot",
    cookpot_station_portable: "Portable Crock Pot",
    cookpot_slot_empty: "Add Ingredient",
    cookpot_result: "Result",
    cookpot_no_result: "Add an ingredient to see possible dishes",
    cookpot_candidates: "Possible dishes",
    cookpot_candidates_none: "Only Wet Goop can come out of this",
    cookpot_random_result: "Random Result",
    cookpot_clear: "Clear",
    cookpot_combo_save: "Save",
    cookpot_combo_saved: "Saved",
    cookpot_combo_mine: "My combos",
    cookpot_combo_load: "Load",
    cookpot_combo_remove: "Remove",
    cookpot_select_ingredient: "Select Ingredient",
    cookpot_search_ingredients: "Search ingredients...",
    cookpot_category_favorites: "Favorites",
    cookpot_category_recent: "Recent",
    cookpot_category_all: "All",
    cookpot_category_fruits: "Fruits",
    cookpot_category_veggies: "Veggies",
    cookpot_category_meats: "Meats",
    cookpot_category_fish: "Fish",
    cookpot_category_eggs: "Eggs",
    cookpot_category_sweeteners: "Sweeteners",
    cookpot_category_misc: "Misc",
    favorites: "Favorites",
    recent: "Recent",
    favorites_login_prompt: "Sign in to sync favorites across devices",
    favorites_local_warning: "Favorites will only be saved in this browser",
    sign_in_with_google: "Sign in with Google",
    sign_out: "Sign out",
    account: "Account",
    release_notes: "Release Notes",
    news_unseen: "New updates",
    release_open: "Open",
    about: "About",
    legacy_pwa_notice:
      "We fixed an issue where the bottom of the screen was cut off with blank space. Remove the app from your Home Screen and add it again to apply the fix.",
    notice_dismiss: "Dismiss",
    privacy_policy: "Privacy Policy",
    terms_of_service: "Terms of Service",
    insight: "Insight",
    pwa_install_title: "Install App",
    pwa_install_desc: "Install for a faster and better experience",
    pwa_install_button: "Install",
    install_card_text: "Install dstcraft to open it straight from your device",
    install_card_ios: "Tap Share, then Add to Home Screen, to open dstcraft like an app",
    pwa_install_ios_step1: "Tap the Share button at the bottom",
    pwa_install_ios_step2: "Select 'Add to Home Screen'",
    pwa_install_generic: "Select 'Install App' or 'Add to Home Screen' from the browser menu",
    review_thanks: "Thank you!",
    rating_title: "App Rating",
    rating_count: " ratings",
    rating_my: "My rating",
    top_countries: "Top Countries",
    rating_dist_count: "",
    support_kofi: "Support the developer",
    support_anonymous: "Anonymous",
    support_thanks: "Thanks to",
    health_cost: "Health Cost",
    sanity_cost: "Sanity Cost",
    skill_tree_required: "Skill Tree",
    station_required: "Station Required",
    blueprint_required: "Blueprint Required",
    sketch_required: "Sketch Required",
    sketch_source: "Where to get the sketch",
    sculpt_results: "Result by material",
    prototypable: "Prototypable",
    sort_default: "Default",
    sort_popular: "Popular",
    boss_all: "All",
    boss_seasonal: "Seasonal",
    boss_story: "Story",
    boss_underground: "Underground",
    boss_raid: "Raid",
    boss_ocean: "Ocean",
    boss_event: "Event",
    boss_mini: "Mini",
    boss_loot: "Loot",
    boss_blueprint: "Blueprint",
    boss_loot_search: "Search loot...",
    boss_loot_search_result: "Loot Search Results",
    effect_health_regen: "HP Regen",
    effect_sleep_resistance: "Sleep Resist",
    effect_sanity_regen: "Sanity Regen",
    effect_beefalo_food: "Beefalo",
    effect_sleep: "Sleep",
    effect_swap_health_sanity: "HP↔Sanity",
    effect_electric_attack: "Electric",
    effect_glow: "Glow",
    effect_moisture_immunity: "Waterproof",
    effect_heat_resistance: "Heat Resist",
    effect_cold_resistance: "Cold Resist",
    effect_dust_moth_food: "Dust Moth Food",
    effect_hunger_regen: "Hunger Regen",
    effect_tea_petals_buff: "Sanity +1/sec (45s)",
    effect_tea_petals_evil_buff: "Sanity -2/sec (60s)",
    effect_tea_foliage_buff: "-10% Sanity Aura (3 min)",
    effect_tea_tillweed_buff: "Health +1/0.5s (15s)",
    effect_tea_moon_tree_blossom_buff: "Panics Shadow Creatures (3 min)",
    effect_tea_forgetmelots_buff: "Sanity +2/sec (45s)",
    effect_tea_wintersfeast_buff: "Attacks Freeze Enemies (60s)",
    feedback_title: "Send Feedback",
    feedback_placeholder: "Bug reports, feature requests, suggestions... (anonymous)",
    feedback_submit: "Send",
    feedback_thanks: "Feedback sent!",
    feedback_too_many: "You can only send once per hour",
    feedback_empty: "Please enter a message",
    tab_skills: "Skills",
    tab_skins: "Skins",
    tab_console: "Console",
    tab_quests: "Quests",
    tab_farming: "Farming",
    skins_search_placeholder: "Search skins...",
    skins_filter_rarity: "Rarity",
    skins_filter_character: "Character/Category",
    skins_filter_all: "All",
    skins_filter_clear: "Reset filters",
    skins_no_results: "No skins match your filters",
    skins_count: "skins",
    skins_set_label: "Set",
    skins_release_group: "Release",
    skins_base_prefab: "Base item",
    skins_tags: "Tags",
    skins_sort_rarity: "Rarity",
    skins_sort_name: "Name",
    skins_sort_release_new: "Newest",
    skins_sort_release_old: "Oldest",
    skins_section_characters: "Characters",
    skins_section_kinds: "Item kinds",
    skins_kind_body: "Character outfits",
    skins_rarity_modifier_Woven: "Woven",
    skins_rarity_modifier_CharacterModifier: "Character",
    skins_rarity_modifier_Inspired: "Inspired",
    skins_rarity_modifier_Lustrous: "Lustrous",
    rarity_Common: "Common",
    rarity_Classy: "Classy",
    rarity_Spiffy: "Spiffy",
    rarity_Distinguished: "Distinguished",
    rarity_Elegant: "Elegant",
    rarity_Loyal: "Loyal",
    rarity_Timeless: "Timeless",
    rarity_Event: "Event",
    rarity_Reward: "Reward",
    rarity_Character: "Character",
    rarity_ProofOfPurchase: "Proof of Purchase",
    rarity_Resurrected: "Resurrected",
    rarity_Complimentary: "Complimentary",
    rarity_HeirloomClassy: "Heirloom Classy",
    rarity_HeirloomSpiffy: "Heirloom Spiffy",
    rarity_HeirloomDistinguished: "Heirloom Distinguished",
    rarity_HeirloomElegant: "Heirloom Elegant",
    quests_header: "Quest Checklist",
    quests_subheader: "Track Hermit / Fuelweaver / Celestial Champion / Celestial Scion progression. Checks saved only on this device.",
    quests_reset: "Reset",
    quests_reset_confirm: "Reset all checks for this quest?",
    quests_reset_all: "Reset all",
    quests_reset_all_confirm: "Reset all checks across every quest?",
    console_item_spawn: "Item Spawn",
    console_entity_spawn: "Entity Spawn",
    console_search_items: "Search items...",
    console_quantity: "Qty",
    console_copied: "Copied to clipboard",
    console_player: "Player Status",
    console_world: "World Control",
    console_server: "Server Admin",
    console_debug: "Debug",
    console_spawn_mode_give: "Inventory",
    console_spawn_mode_spawn: "At Cursor",
    console_copy_command: "Copy Command",
    console_show_command: "Show Command",
    skills_points: "Learned",
    skills_learn: "Learn",
    skills_unlearn: "Unlearn",
    skills_locked: "Locked",
    skills_reset: "Reset",
    skills_requirements: "Requirements",
    skills_unlocks_items: "Unlocked Items",
    skills_select_character: "Select Character",
    skills_gate_skill_count: "Learn {count} skills to unlock.",
    skills_gate_boss_fuelweaver: "Find and defeat the Ancient Fuelweaver.",
    skills_gate_boss_celestialchampion: "Find and defeat the Celestial Champion.",
    skills_gate_no_shadow: "Have no Shadow Allegiance Skills.",
    skills_gate_no_lunar: "Have no Lunar Allegiance Skills.",
    skills_gate_total_skills: "Learn {count} skills to unlock.",
    game_data_version: "Game Data Source",
    game_data_release: "Release",
    game_data_updated: "Updated",
    dev_menu: "Developer Menu",
    dev_menu_desc: "Show developer tools button at bottom right",
    skills_share: "Share",
    skills_share_copied: "Build link copied",
    skills_save_image: "Save as image",
    skills_image_saved: "Build image saved",
    skills_image_failed: "Couldn't create the image",
    skills_image_subtitle: "Skill build · Insight {count}/{max}",
    skills_image_subtitle_unlimited: "Skill build · {count} skills",
    skills_image_circuits: "Equipped circuits",
    skills_build_loaded: "Shared build loaded",
    skills_import: "Import",
    skills_import_invalid: "Not a valid build link",
    skills_import_failed: "Cannot read clipboard",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["ko"];

// Locale registry — all generated + hand-curated locales
const locales: Record<string, LocaleData> = allLocales;

/** All supported locale codes (for UI dropdowns etc.) */
export const supportedLocales: Locale[] = [
  "ko", "en", "ja", "zh_CN", "zh_TW",
  "fr", "de", "it", "pl", "pt_BR", "ru", "es", "es_MX",
];

/** Human-readable locale labels (always displayed in native language) */
export const localeLabels: Record<Locale, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  zh_CN: "简体中文",
  zh_TW: "繁體中文",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
  pl: "Polski",
  pt_BR: "Português (BR)",
  ru: "Русский",
  es: "Español",
  es_MX: "Español (MX)",
};

export function t(locale: Locale, key: TranslationKey): string {
  if (locale === "ko") return translations.ko[key];
  return translations.en[key];
}

// Domain-specific localized name helpers (fallback to English name)

export function itemName(item: Pick<CraftingItem, "id" | "name">, locale: string): string {
  return locales[locale]?.items[item.id]?.name ?? item.name;
}

/** 한 번에 여러 개 나오는 제작법은 게임 제작 메뉴처럼 이름 뒤에 (x4)를 붙인다 (STRINGS.UI.CRAFTING.NUMTOGIVEFMT, #246) */
export function itemNameWithYield(item: Pick<CraftingItem, "id" | "name" | "numtogive">, locale: string): string {
  const name = itemName(item, locale);
  if (!item.numtogive || item.numtogive <= 1) return name;
  return locale === "ko" ? `${name}(x${item.numtogive})` : `${name} (x${item.numtogive})`;
}

export function itemDesc(item: Pick<CraftingItem, "id" | "description">, locale: string): string {
  return locales[locale]?.items[item.id]?.desc ?? item.description;
}

export function materialName(mat: Pick<Material, "id" | "name">, locale: string): string {
  return locales[locale]?.materials[mat.id]?.name ?? mat.name;
}

export function lookupName(id: string, locale: string): string {
  const loc = locales[locale];
  return loc?.items[id]?.name ?? loc?.materials[id]?.name ?? id.replace(/_/g, " ");
}

export function categoryName(cat: Pick<Category, "id" | "name">, locale: string): string {
  return locales[locale]?.categories[cat.id]?.name ?? cat.name;
}

export function characterName(char: Pick<Character, "id" | "name">, locale: string): string {
  return locales[locale]?.characters[char.id]?.name ?? char.name;
}

/** Character epithet (e.g., "신사 과학자" / "The Gentleman Scientist"). Returns null if not defined. */
export function characterTitle(
  char: Pick<Character, "title" | "titleKo">,
  locale: string,
): string | null {
  if (locale === "ko") return char.titleKo ?? char.title ?? null;
  return char.title ?? null;
}

export function foodName(food: { id: string; name: string }, locale: string): string {
  return locales[locale]?.foods?.[food.id]?.name ?? food.name;
}

export function ingredientName(ing: { id: string; name: string; nameKo?: string }, locale: string): string {
  // 1. ko.ts items section (shared game items)
  const localeItem = locales[locale]?.items[ing.id]?.name;
  if (localeItem) return localeItem;
  // 2. Ingredient-level Korean name
  if (locale === "ko" && ing.nameKo) return ing.nameKo;
  // 3. English fallback
  return ing.name;
}

/** Get the "other language" name for display (e.g. show English when locale is Korean) */
export function itemAltName(item: Pick<CraftingItem, "id" | "name">, locale: string): string {
  if (locale === "en") return "";
  return item.name;
}

export function detectLocale(): Locale {
  if (typeof navigator === "undefined") return "ko";
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith("ko")) return "ko";
  if (lang.startsWith("ja")) return "ja";
  if (lang === "zh-cn" || lang === "zh-hans" || lang === "zh-sg") return "zh_CN";
  if (lang.startsWith("zh")) return "zh_TW";
  if (lang.startsWith("fr")) return "fr";
  if (lang.startsWith("de")) return "de";
  if (lang.startsWith("it")) return "it";
  if (lang.startsWith("pl")) return "pl";
  if (lang === "pt-br") return "pt_BR";
  if (lang.startsWith("pt")) return "pt_BR";
  if (lang.startsWith("ru")) return "ru";
  if (lang === "es-mx") return "es_MX";
  if (lang.startsWith("es")) return "es";
  return "en";
}

// --- Station name: derived from item name (single source of truth) ---

/** Maps CraftingStation → item ID for stations that have a corresponding item */
const stationItemId: Partial<Record<CraftingStation, string>> = {
  science_1: "researchlab",
  science_2: "researchlab2",
  magic_1: "researchlab4",
  magic_2: "researchlab3",
  think_tank: "seafaring_prototyper",
  cartography: "cartographydesk",
  tackle_station: "tacklestation",
  potter_wheel: "sculptingtable",
  portableblender: "portableblender_item",
  bookstation: "bookstation",
  carpentry_station: "carpentry_station",
  turfcraftingstation: "turfcraftingstation",
  madscience_lab: "madscience_lab",
  shellweaver: "shellweaver",
  wintersfeastoven: "wintersfeastoven",
  perdshrine: "perdshrine",
  wargshrine: "wargshrine",
  pigshrine: "pigshrine",
  yotc_carratshrine: "yotc_carratshrine",
  yotb_beefaloshrine: "yotb_beefaloshrine",
  yot_catcoonshrine: "yot_catcoonshrine",
  yotr_rabbitshrine: "yotr_rabbitshrine",
  yotd_dragonshrine: "yotd_dragonshrine",
  yots_snakeshrine: "yots_snakeshrine",
  yoth_knightshrine: "yoth_knightshrine",
};

/**
 * Get localized station name.
 * 제작대 이름은 게임에서 뽑은 stationNames 한 곳에서 나온다 (#219). 순서:
 * 제작대가 아이템이면 그 언어의 아이템 이름 → stationNames → 번역 키(손 제작·거래·이벤트 등 제작대가 아닌 것).
 * 천상은 구체·제단 어느 쪽에서든 만들 수 있어 제작 메뉴의 분류 이름을 쓴다.
 */
export function stationName(station: CraftingStation, locale: string): string {
  const itemId = stationItemId[station];
  const localeItemName = itemId && locales[locale]?.items[itemId]?.name;
  if (localeItemName) return localeItemName;

  const lang = locale === "ko" ? "ko" : "en";
  const game = stationNames[station];
  if (game) return (station === "celestial" && game.menu ? game.menu : game.name)[lang];

  return translations[lang][`station_${station}` as TranslationKey] ?? station;
}

/**
 * Get localized skill name from builderSkill ID.
 */
export function skillName(skillId: string, locale: string): string {
  const entry = skillNames[skillId];
  if (!entry) return skillId;
  if (locale === "ko") return entry.ko;
  return entry.en;
}
