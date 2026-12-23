/**
 * 겨울 축제 양초(wintersfeastcandle) 이벤트 보상 (#245).
 * 출처: 게임 `prefabs/wintersfeastcandle.lua` NIGHTSBURNT_GIFTS — 밤에 양초를 지켜 낸 횟수에 따라
 * 선물 안에 든 설계도가 다르다. `scripts/check-recipes.py`가 이 표를 게임과 대조한다.
 */
export const candleBlueprintNight: Record<string, number> = {
  wintersfeaststocking: 1,
  wintersfeastbug_ornament: 2,
  armor_wintersfeastbug: 3,
  singingshell_wintersfeastbug_item: 4,
  wintersfeastbug_bugbell: 5,
};

const ORDINAL_EN = ["", "first", "second", "third", "fourth", "fifth"];
const ORDINAL_KO = ["", "첫", "두", "세", "네", "다섯"];

/** 그 제작법의 설계도를 어디서 얻는지 한 문장. 양초 보상이 아니면 undefined. 양초 이름은 ko.po에 아직 없어 영어로 둔다 */
export function candleBlueprintSource(id: string, lang: "en" | "ko"): string | undefined {
  const night = candleBlueprintNight[id];
  if (!night) return undefined;
  return lang === "ko"
    ? `설계도는 겨울 축제의 Winter's Feast Candle을 ${ORDINAL_KO[night]} 번째로 지켜 낸 밤의 선물에 들어 있습니다.`
    : `Its blueprint is in the gift from the ${ORDINAL_EN[night]} night you successfully defend a Winter's Feast Candle.`;
}
