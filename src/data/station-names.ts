// 자동 생성 — scripts/extract-station-names.py. 손으로 고치지 말 것 (#219)
import type { CraftingStation } from "@/lib/types";

interface StationNames {
  /** 제작대 자체의 이름 (STRINGS.NAMES) */
  name: { en: string; ko: string };
  /** 제작 메뉴의 분류 이름 (PROTOTYPER_DEFS filter_text) */
  menu?: { en: string; ko: string };
}

export const stationNames: Partial<Record<CraftingStation, StationNames>> = {
  science_1: {"name": {"en": "Science Machine", "ko": "과학 기계"}},
  science_2: {"name": {"en": "Alchemy Engine", "ko": "연금술 엔진"}},
  magic_1: {"name": {"en": "Prestihatitator", "ko": "요술 모자 장치"}},
  magic_2: {"name": {"en": "Shadow Manipulator", "ko": "그림자 조작기"}},
  ancient: {"name": {"en": "Ancient Pseudoscience Station", "ko": "고대 유사과학 장치"}, "menu": {"en": "Ancient Pseudoscience", "ko": "고대 유사과학"}},
  celestial: {"name": {"en": "Celestial Altar", "ko": "천상의 제단"}, "menu": {"en": "Celestial", "ko": "천상"}},
  think_tank: {"name": {"en": "Think Tank", "ko": "싱크 탱크"}},
  cartography: {"name": {"en": "Cartographer's Desk", "ko": "지도 제작대"}, "menu": {"en": "Cartography", "ko": "지도 제작"}},
  tackle_station: {"name": {"en": "Tackle Receptacle", "ko": "낚시도구 거치대"}},
  potter_wheel: {"name": {"en": "Potter's Wheel", "ko": "도예가의 돌림판"}, "menu": {"en": "Sculptures", "ko": "조각"}},
  bookstation: {"name": {"en": "Bookcase", "ko": "책장"}},
  portableblender: {"name": {"en": "Portable Grinding Mill", "ko": "휴대용 제분기"}, "menu": {"en": "Seasonings", "ko": "향신료"}},
  lunar_forge: {"name": {"en": "Brightsmithy", "ko": "대황간"}, "menu": {"en": "Brightsmithy", "ko": "대황간"}},
  shadow_forge: {"name": {"en": "Shadowcraft Plinth", "ko": "암영술 재단사"}, "menu": {"en": "Shadowcraft", "ko": "그림자 공예"}},
  carpentry_station: {"name": {"en": "Sawhorse", "ko": "톱마탕"}, "menu": {"en": "Carpentry", "ko": "목공"}},
  turfcraftingstation: {"name": {"en": "Terra Firma Tamper", "ko": "땅다지개"}},
  wagpunk_workstation: {"name": {"en": "Notional Fabricator", "ko": "관념 조립기"}, "menu": {"en": "Fabrication", "ko": "제조"}},
  vault_refiner: {"name": {"en": "Sanctum Smithy", "ko": "성소 대장간"}, "menu": {"en": "Sanctum Smithy", "ko": "성소 대장간"}},
  critter_lab: {"name": {"en": "Rock Den", "ko": "작은 굴"}, "menu": {"en": "Critters", "ko": "동물 친구"}},
  madscience_lab: {"name": {"en": "Mad Scientist Lab", "ko": "미치광이 과학 실험실"}, "menu": {"en": "Mad Science", "ko": "미치광이 과학"}},
  shellweaver: {"name": {"en": "Combriner", "ko": "염합기"}, "menu": {"en": "Combrining", "ko": "염합"}},
  wintersfeastoven: {"name": {"en": "Masonry Oven", "ko": "석조 오븐"}, "menu": {"en": "Winter's Feast Cooking", "ko": "겨울 축제 요리"}},
  perdshrine: {"name": {"en": "Gobbler Shrine", "ko": "칠면조 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  wargshrine: {"name": {"en": "Varg Shrine", "ko": "바르그 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  pigshrine: {"name": {"en": "Pig Shrine", "ko": "돼지 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  yotc_carratshrine: {"name": {"en": "Carrat Shrine", "ko": "당근이쥐 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  yotb_beefaloshrine: {"name": {"en": "Beefalo Shrine", "ko": "비팔로 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  yot_catcoonshrine: {"name": {"en": "Catcoon Shrine", "ko": "캣쿤 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  yotr_rabbitshrine: {"name": {"en": "Bunnyman Shrine", "ko": "토끼인간 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  yotd_dragonshrine: {"name": {"en": "Dragonfly Shrine", "ko": "용파리 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  yots_snakeshrine: {"name": {"en": "Depths Worm Shrine", "ko": "동굴지렁이 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
  yoth_knightshrine: {"name": {"en": "Clockwork Knight Shrine", "ko": "시계태엽 나이트 사당"}, "menu": {"en": "Offerings", "ko": "공물"}},
};

/** 제단 없이 천상의 구체로도 만들 수 있는 아이템 (TECH.CELESTIAL_ONE) */
export const celestialOrbItems: string[] = ["moonrockidol", "multiplayer_portal_moonrock_constr_plans", "moon_mushroomhat", "bathbomb"];

export const celestialOrbName = {"en": "Celestial Orb", "ko": "천상의 구체"};

/** 그 이벤트 기간에만 지을 수 있는 제작대 → 이벤트 이름 */
export const stationEvents: Partial<Record<CraftingStation, { en: string; ko: string }>> = {
  madscience_lab: {"en": "Hallowed Nights", "ko": "신비의 밤"},
  wintersfeastoven: {"en": "Winter's Feast", "ko": "겨울 축제"},
  perdshrine: {"en": "Year of the Gobbler", "ko": "칠면조의 해"},
  wargshrine: {"en": "Year of the Varg", "ko": "바르그의 해"},
  pigshrine: {"en": "Year of the Pig King", "ko": "돼지왕의 해"},
  yotc_carratshrine: {"en": "Year of the Carrat", "ko": "당근이쥐의 해"},
  yotb_beefaloshrine: {"en": "Year of the Beefalo", "ko": "비팔로의 해"},
  yot_catcoonshrine: {"en": "Year of the Catcoon", "ko": "캣쿤의 해"},
  yotr_rabbitshrine: {"en": "Year of the Bunnyman", "ko": "토끼인간의 해"},
  yotd_dragonshrine: {"en": "Year of the Dragonfly", "ko": "용파리의 해"},
  yots_snakeshrine: {"en": "Year of the Depths Worm", "ko": "동굴지렁이의 해"},
  yoth_knightshrine: {"en": "Year of the Clockwork Knight", "ko": "시계태엽 나이트의 해"},
};

/** 염합기 2단계에서만 만드는 아이템 (TECH.SHELLWEAVER_THREE)과 2단계가 열리는 은둔자 집 꾸미기 점수 */
export const combrinerTier2Items: string[] = ["shellweaver_icestaff3", "shellweaver_nonslipgritboosted", "shellweaver_desiccantboosted", "shellweaver_hermitcrab_shell"];
export const COMBRINER_TIER2_SCORE = 40;
