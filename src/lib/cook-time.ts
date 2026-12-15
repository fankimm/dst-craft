/**
 * 요리솥 조리 시간 (#225). 변환은 여기 한 곳에서만 한다.
 *
 * 게임: `stewer.lua` — `cooktime = TUNING.BASE_COOK_TIME * cooktime * self.cooktimemult`.
 * 아래 두 상수는 `scripts/check-cook-time.py`가 tuning.lua와 대조한다(sync에 연결).
 * `recipes.ts`의 `cookTime`은 게임 `preparedfoods.lua`의 배수(`cooktime`)지 초가 아니다.
 */

/** TUNING.BASE_COOK_TIME = night_time(seg_time 30 × night_segs 2) × .3333 */
export const BASE_COOK_SECONDS = 60 * 0.3333;
/** TUNING.PORTABLE_COOK_POT_TIME_MULTIPLIER — 휴대용 요리솥(월리) */
export const PORTABLE_COOK_POT_TIME_MULTIPLIER = 0.8;

/**
 * 그 요리가 다 되는 데 걸리는 초. 요리솥·휴대용 요리솥 요리만 값이 있다 —
 * 모닥불·건조대·찻집은 이 공식이 아니라 null (화면에 조리 시간을 적지 않는다).
 * 월리 전용 요리는 휴대용 요리솥에서만 만들 수 있어 그 배수를 곱한다.
 */
export function cookSeconds(recipe: { cookTime: number; station: string }): number | null {
  let mult: number;
  if (recipe.station === "cookpot") mult = 1;
  else if (recipe.station === "portablecookpot") mult = PORTABLE_COOK_POT_TIME_MULTIPLIER;
  else return null;
  return Math.round(BASE_COOK_SECONDS * recipe.cookTime * mult * 10) / 10;
}
