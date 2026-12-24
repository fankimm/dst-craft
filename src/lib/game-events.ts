import { allItems } from "@/data/items";
import { stationEvents, stationNames } from "@/data/station-names";
import { candleBlueprintNight } from "@/data/winters-feast";
import type { CraftingItem, CraftingStation } from "@/lib/types";

/**
 * 이벤트별 제작 아이템 묶음 — `/events`, `/event/<slug>` (#234).
 * 어느 이벤트 것인지는 제작대(`station`)로 가른다. 제작대는 `scripts/check-craft-stations.py`가 게임과 대조하고,
 * 여기 손으로 적은 것(까악제 이름·사당 공물)과 빠진 제작법은 `scripts/check-event-facts.py`가 본다.
 */

type Text = { en: string; ko: string };

export interface EventSection {
  id: string;
  title: Text;
  note?: Text;
  items: CraftingItem[];
}

export interface GameEvent {
  slug: string;
  name: Text;
  image: string;
  sections: EventSection[];
}

/** 설날 사당에 바치는 공물 — 각 사당 프리팹의 abletoaccepttest. 표시 순서 = 게임의 월드 설정 순서 */
const SHRINE_OFFERINGS: [CraftingStation, Text][] = [
  ["perdshrine", { en: "a dug-up Berry Bush or Juicy Berry Bush", ko: "뽑은 베리 덤불이나 즙 많은 베리 덤불" }],
  ["wargshrine", { en: "a Torch", ko: "횃불" }],
  ["pigshrine", { en: "Meat, Cooked Meat or Jerky", ko: "고기, 구운 고기, 육포 중 하나" }],
  ["yotc_carratshrine", { en: "a Carrot or any seeds", ko: "당근이나 씨앗" }],
  ["yotb_beefaloshrine", { en: "Beefalo Wool", ko: "비팔로 털" }],
  ["yot_catcoonshrine", { en: "a bird feather", ko: "새 깃털" }],
  ["yotr_rabbitshrine", { en: "a Carrot", ko: "당근" }],
  ["yotd_dragonshrine", { en: "Charcoal", ko: "숯" }],
  ["yots_snakeshrine", { en: "Monster Meat", ko: "괴물고기" }],
  ["yoth_knightshrine", { en: "Gears, Frazzled Wires or an Electrical Doodad", ko: "톱니바퀴, 낡아빠진 전선, 전기 장치 중 하나" }],
];

const at = (station: CraftingStation) => allItems.filter((i) => i.station === station);
const byId = (id: string) => allItems.find((i) => i.id === id)!;
const HAND: Text = { en: "Crafted by Hand", ko: "손으로 만드는 것" };

export const gameEvents: GameEvent[] = [
  {
    slug: "winters-feast",
    name: stationEvents.wintersfeastoven!,
    image: "wintersfeastoven.png",
    sections: [
      { id: "hand", title: HAND, items: at("winters_feast") },
      {
        id: "oven",
        title: stationNames.wintersfeastoven!.menu!,
        note: { en: "Cooked in the Masonry Oven.", ko: "석조 오븐에서 만듭니다." },
        items: at("wintersfeastoven"),
      },
      {
        id: "blueprints",
        title: { en: "Learned from Blueprints", ko: "설계도로 배우는 것" },
        note: {
          en: "The blueprints come in the gifts you get for defending a Winter's Feast Candle at night. They are listed in the order you get them, one per night defended.",
          ko: "설계도는 밤에 Winter's Feast Candle을 지켜 내면 받는 선물에 들어 있습니다. 지켜 낸 밤마다 하나씩, 아래 순서대로 나옵니다.",
        },
        items: Object.entries(candleBlueprintNight).sort((a, b) => a[1] - b[1]).map(([id]) => byId(id)),
      },
    ],
  },
  {
    slug: "hallowed-nights",
    name: stationEvents.madscience_lab!,
    image: "pumpkinhat.png",
    sections: [
      { id: "hand", title: HAND, items: at("hallowed_nights") },
      {
        id: "lab",
        title: stationNames.madscience_lab!.menu!,
        note: { en: "Made at the Mad Scientist Lab.", ko: "미치광이 과학 실험실에서 만듭니다." },
        items: at("madscience_lab"),
      },
    ],
  },
  {
    slug: "midsummer-cawnival",
    name: { en: "Midsummer Cawnival", ko: "한여름 까악제" },
    image: "carnival_plaza_kit.png",
    sections: [
      {
        id: "host",
        title: { en: "Corvus Goodfeather", ko: "코버스 차칸기털" },
        note: {
          en: "The Cawnival Sapling can be bought from him right away. The rest needs a decorated Cawnival Tree.",
          ko: "까악제 묘목은 바로 살 수 있고, 나머지는 까악제 나무를 꾸며야 살 수 있습니다.",
        },
        items: at("carnival_host").sort((a, b) => Number(b.id === "carnival_plaza_kit") - Number(a.id === "carnival_plaza_kit")),
      },
      {
        id: "prizes",
        title: { en: "Prize Booth", ko: "경품 교환소" },
        note: { en: "Bought with Prize Tickets.", ko: "경품 티켓으로 바꿉니다." },
        items: at("carnival_prizebooth"),
      },
    ],
  },
  {
    slug: "lunar-new-year",
    name: { en: "Lunar New Year", ko: "설날 이벤트" },
    image: "redlantern.png",
    sections: [
      {
        id: "shared",
        title: { en: "Every Year: Any Shrine", ko: "공통: 모든 설날 사당" },
        note: {
          en: "Any Lunar New Year shrine makes these once it has an offering.",
          ko: "어느 해의 사당이든 공물을 바치면 만들 수 있습니다.",
        },
        items: at("yot_shrine"),
      },
      ...SHRINE_OFFERINGS.map(([station, offering]) => ({
        id: station,
        title: stationEvents[station]!,
        note: { en: `Shrine offering: ${offering.en}.`, ko: `사당 공물: ${offering.ko}.` },
        items: [byId(station), ...at(station)],
      })),
    ],
  },
];

export const eventBySlug = (slug: string) => gameEvents.find((e) => e.slug === slug);
export const eventItems = (e: GameEvent) => e.sections.flatMap((s) => s.items);

const eventByItem = new Map(gameEvents.flatMap((e) => eventItems(e).map((i) => [i.id, e] as const)));
export const eventOfItem = (id: string) => eventByItem.get(id);
