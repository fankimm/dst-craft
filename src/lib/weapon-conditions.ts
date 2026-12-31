/**
 * 무기 weapondamage_max(조건부 최대 피해)의 조건 설명.
 * scrapbookdata.lua의 "X-Y" 표기 출처는 각 prefab의 scrapbook_weapondamage = {min, max} 테이블이며,
 * 무기마다 조건이 다르다 (젖음/대상 종류/때리는 사람의 위치/탄약/비행거리). 스크랩북이 조건 자체를 안 들고 있어 코드 측에서 매핑.
 */
export const WEAPON_CONDITION_LABELS: Record<string, { ko: string; en: string }> = {
  spear_wathgrithr_lightning: { ko: "젖은 적에게", en: "vs wet target" },
  spear_wathgrithr_lightning_charged: { ko: "젖은 적에게", en: "vs wet target" },
  trident: { ko: "바다 위에서", en: "while at sea" },
  rabbitkingspear: { ko: "토끼인간에게", en: "vs Bunnyman" },
  slingshot: { ko: "최강 탄약", en: "strongest ammo" },
  voidcloth_boomerang: { ko: "최대 거리", en: "at max throw" },
};
