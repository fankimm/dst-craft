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
};

/** 제단 없이 천상의 구체로도 만들 수 있는 아이템 (TECH.CELESTIAL_ONE) */
export const celestialOrbItems: string[] = ["moonrockidol", "multiplayer_portal_moonrock_constr_plans", "moon_mushroomhat", "bathbomb"];

export const celestialOrbName = {"en": "Celestial Orb", "ko": "천상의 구체"};
