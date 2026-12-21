import { sketchIcon, sketchName } from "./sketches";
import { bossLootNames } from "./boss-loot-names";

export interface BossLoot {
  item: string;
  chance: number; // 1.0 = 100%
  count?: number;
  blueprint?: boolean;
  /** 이 항목부터 시작하는 전리품 묶음의 소제목 (직전 항목과 다를 때만 표시). 한국어 */
  label?: string;
  /** label의 영문 — 없으면 label을 그대로 쓴다 */
  labelEn?: string;
  pool?: string;
  poolCount?: number;
  poolChance?: number;
}

export interface StashBundle {
  label: string;
  labelEn: string;
  items: BossLoot[];
  filler?: string;
  fillerEn?: string;
}

export interface BossStashLoot {
  label: string;
  labelEn: string;
  note: string;
  noteEn: string;
  icon: string;
  items?: BossLoot[];
  bundles?: StashBundle[];
}

export type BossCategoryId =
  | "seasonal"
  | "story"
  | "underground"
  | "raid"
  | "ocean"
  | "event"
  | "mini"
  | "all";

export interface Boss {
  id: string;
  name: string;
  nameKo: string;
  /** 다중 카테고리 — 한 보스가 여러 분류에 동시에 속할 수 있음. 첫 번째 항목이 primary(SEO/뱃지용). */
  categories: BossCategoryId[];
  image: string | string[]; // filename(s) in /images/bosses/
  loot: BossLoot[];
  stashLoot?: BossStashLoot; // secondary loot from a stash/chest mechanic (e.g., Klaus Loot Stash)
}

export const bosses: Boss[] = [
  {
    id: "deerclops",
    name: "Deerclops",
    nameKo: "외눈사슴",
    categories: ["seasonal"],
    image: "deerclops.png",
    loot: [
      { item: "meat", chance: 1, count: 8 },
      { item: "deerclops_eyeball", chance: 1, count: 1 },
      { item: "chesspiece_deerclops_sketch", chance: 1 },
    ],
  },
  {
    id: "moose",
    name: "Moose/Goose",
    nameKo: "큰거위사슴/큰사슴거위",
    categories: ["seasonal"],
    image: "moose.png",
    loot: [
      { item: "meat", chance: 1, count: 6 },
      { item: "drumstick", chance: 1, count: 2 },
      { item: "goose_feather", chance: 1, count: 3 },
      { item: "goose_feather", chance: 0.33, count: 2 },
      { item: "chesspiece_moosegoose_sketch", chance: 1 },
    ],
  },
  {
    id: "bearger",
    name: "Bearger",
    nameKo: "곰소리",
    categories: ["seasonal"],
    image: "bearger.png",
    loot: [
      { item: "meat", chance: 1, count: 8 },
      { item: "bearger_fur", chance: 1, count: 1 },
      { item: "chesspiece_bearger_sketch", chance: 1 },
    ],
  },
  {
    id: "antlion",
    name: "Antlion",
    nameKo: "개미사자",
    categories: ["seasonal"],
    image: "antlion.png",
    loot: [
      { item: "townportal_blueprint", chance: 1, blueprint: true },
      { item: "antlionhat_blueprint", chance: 1, blueprint: true },
      { item: "chesspiece_antlion_sketch", chance: 1 },
      { item: "townportaltalisman", chance: 1, count: 6 },
      { item: "townportaltalisman", chance: 0.5, count: 2 },
      { item: "meat", chance: 1, count: 4 },
      { item: "rocks", chance: 1, count: 2 },
      { item: "rocks", chance: 0.5, count: 2 },
      // AddRandomLoot 가중치 2·2·2·2·1, numrandomloot = 2 — 1개 이상 나올 확률 1-(7/9)²=40%, 1-(8/9)²=21%
      { item: "trinket_1", chance: 0.4, label: "잡동사니 2개 (무작위, 겹칠 수 있음)", labelEn: "2 random trinkets (may repeat)" },
      { item: "trinket_3", chance: 0.4, label: "잡동사니 2개 (무작위, 겹칠 수 있음)", labelEn: "2 random trinkets (may repeat)" },
      { item: "trinket_8", chance: 0.4, label: "잡동사니 2개 (무작위, 겹칠 수 있음)", labelEn: "2 random trinkets (may repeat)" },
      { item: "trinket_9", chance: 0.4, label: "잡동사니 2개 (무작위, 겹칠 수 있음)", labelEn: "2 random trinkets (may repeat)" },
      { item: "antliontrinket", chance: 0.21, label: "잡동사니 2개 (무작위, 겹칠 수 있음)", labelEn: "2 random trinkets (may repeat)" },
    ],
  },
  {
    id: "dragonfly",
    name: "Dragonfly",
    nameKo: "용파리",
    categories: ["raid"],
    image: "dragonfly.png",
    loot: [
      { item: "dragon_scales", chance: 1 },
      { item: "dragonflyfurnace_blueprint", chance: 1, blueprint: true },
      { item: "chesspiece_dragonfly_sketch", chance: 1 },
      { item: "lavae_egg", chance: 0.33 },
      { item: "meat", chance: 1, count: 6 },
      { item: "goldnugget", chance: 1, count: 4 },
      { item: "goldnugget", chance: 0.5, count: 4 },
      { item: "redgem", chance: 1, count: 2 },
      { item: "bluegem", chance: 1, count: 2 },
      { item: "purplegem", chance: 1 },
      { item: "purplegem", chance: 0.5 },
      { item: "orangegem", chance: 1 },
      { item: "orangegem", chance: 0.5 },
      { item: "yellowgem", chance: 1 },
      { item: "yellowgem", chance: 0.5 },
      { item: "greengem", chance: 1 },
      { item: "greengem", chance: 0.5 },
    ],
  },
  {
    id: "beequeen",
    name: "Bee Queen",
    nameKo: "여왕벌",
    categories: ["raid"],
    image: "beequeen.png",
    loot: [
      { item: "royal_jelly", chance: 1, count: 6 },
      { item: "royal_jelly", chance: 0.5 },
      { item: "honeycomb", chance: 1 },
      { item: "honeycomb", chance: 0.5 },
      { item: "honey", chance: 1, count: 3 },
      { item: "honey", chance: 0.5 },
      { item: "stinger", chance: 1 },
      { item: "hivehat", chance: 1 },
      { item: "bundlewrap_blueprint", chance: 1, blueprint: true },
      { item: "chesspiece_beequeen_sketch", chance: 1 },
    ],
  },
  {
    id: "klaus",
    name: "Klaus",
    nameKo: "클라우스",
    categories: ["raid"],
    image: "klaus.png",
    loot: [
      { item: "monstermeat", chance: 1 },
      { item: "charcoal", chance: 1 },
      { item: "chesspiece_klaus_sketch", chance: 1 },
    ],
    stashLoot: {
      label: "전리품 보따리",
      labelEn: "Loot Stash",
      note: "수사슴의 뿔로 보따리를 열면 4개의 번들 획득",
      noteEn: "Open the Loot Stash with the Stag Antler to receive 4 bundles",
      icon: "klaus_sack.png",
      bundles: [
        {
          label: "번들 1", labelEn: "Bundle 1",
          items: [
            { item: "amulet", chance: 1 },
            { item: "goldnugget", chance: 1 },
            { item: "charcoal", chance: 1 },
            { item: "charcoal", chance: 0.5 },
          ],
        },
        {
          label: "번들 2", labelEn: "Bundle 2",
          items: [
            { item: "amulet", chance: 0.5 },
            { item: "goldnugget", chance: 1 },
            // FillItems: 묶음이 3~4개가 될 때까지 숯 — 부적이 나오면 숯이 하나 줄어든다
            { item: "charcoal", chance: 1 },
            { item: "charcoal", chance: 0.75 },
            { item: "charcoal", chance: 0.25 },
          ],
        },
        {
          label: "번들 3", labelEn: "Bundle 3",
          items: [
            { item: "krampus_sack", chance: 0.1 },
            { item: "goldnugget", chance: 1 },
            { item: "charcoal", chance: 1 },
            { item: "charcoal", chance: 0.95 },
            { item: "charcoal", chance: 0.45 },
          ],
        },
        {
          label: "번들 4", labelEn: "Bundle 4",
          items: [
            // giant_loot1: pick 1 from 6
            { item: "deerclops_eyeball", chance: 1, pool: "giant1" },
            { item: "dragon_scales", chance: 1, pool: "giant1" },
            { item: "hivehat", chance: 1, pool: "giant1" },
            { item: "shroom_skin", chance: 1, pool: "giant1" },
            { item: "armor_rocky", chance: 1, pool: "giant1" },
            { item: "bat_bosscorpsehat", chance: 1, pool: "giant1" },
            // giant_loot2: 50% chance, pick 1 from 9
            { item: "dragonflyfurnace_blueprint", chance: 1, pool: "giant2", poolChance: 0.5, blueprint: true },
            { item: "red_mushroomhat_blueprint", chance: 1, pool: "giant2", blueprint: true },
            { item: "green_mushroomhat_blueprint", chance: 1, pool: "giant2", blueprint: true },
            { item: "blue_mushroomhat_blueprint", chance: 1, pool: "giant2", blueprint: true },
            { item: "mushroom_light2_blueprint", chance: 1, pool: "giant2", blueprint: true },
            { item: "mushroom_light_blueprint", chance: 1, pool: "giant2", blueprint: true },
            { item: "townportal_blueprint", chance: 1, pool: "giant2", blueprint: true },
            { item: "bundlewrap_blueprint", chance: 1, pool: "giant2", blueprint: true },
            { item: "trident_blueprint", chance: 1, pool: "giant2", blueprint: true },
            // giant_loot3: pick 2 from 8
            { item: "bearger_fur", chance: 1, pool: "giant3", poolCount: 2 },
            { item: "royal_jelly", chance: 1, pool: "giant3" },
            { item: "goose_feather", chance: 1, count: 5, pool: "giant3" },
            { item: "lavae_egg", chance: 1, pool: "giant3" },
            { item: "spiderhat", chance: 1, pool: "giant3" },
            { item: "steelwool", chance: 1, pool: "giant3" },
            { item: "townportaltalisman", chance: 1, pool: "giant3" },
            { item: "malbatross_beak", chance: 1, pool: "giant3" },
          ],
        },
      ],
    },
  },
  {
    id: "toadstool",
    name: "Toadstool",
    nameKo: "독꺼비버섯",
    categories: ["underground", "raid"],
    image: "toadstool.png",
    loot: [
      { item: "shroom_skin", chance: 1 },
      { item: "chesspiece_toadstool_sketch", chance: 1 },
      { item: "froglegs", chance: 1 },
      { item: "meat", chance: 1, count: 3 },
      { item: "meat", chance: 0.5 },
      { item: "meat", chance: 0.25 },
      { item: "red_cap", chance: 1 },
      { item: "red_cap", chance: 0.33, count: 2 },
      { item: "blue_cap", chance: 1 },
      { item: "blue_cap", chance: 0.33, count: 2 },
      { item: "green_cap", chance: 1 },
      { item: "green_cap", chance: 0.33, count: 2 },
      // AddSpecialLoot(toadstool.lua)
      { item: "red_mushroomhat_blueprint", chance: 0.33, blueprint: true, label: "버섯 모자 도면 3종 중 1개", labelEn: "One of three Funcap blueprints" },
      { item: "green_mushroomhat_blueprint", chance: 0.33, blueprint: true, label: "버섯 모자 도면 3종 중 1개", labelEn: "One of three Funcap blueprints" },
      { item: "blue_mushroomhat_blueprint", chance: 0.33, blueprint: true, label: "버섯 모자 도면 3종 중 1개", labelEn: "One of three Funcap blueprints" },
      { item: "mushroom_light_blueprint", chance: 0.67, blueprint: true, label: "버섯 조명 도면 2종 중 1개", labelEn: "One of two mushroom light blueprints" },
      { item: "mushroom_light2_blueprint", chance: 0.33, blueprint: true, label: "버섯 조명 도면 2종 중 1개", labelEn: "One of two mushroom light blueprints" },
      // PickSomeWithDups(3, 빨강·초록·파랑) — 앞 2개 100%, 3번째 50%. 색마다 1개 이상 나올 확률 1-(2/3)²×(5/6) = 63%
      { item: "spore_medium", chance: 0.63, label: "포자 2~3개 (색은 무작위)", labelEn: "2–3 Spores of random colors" },
      { item: "spore_small", chance: 0.63, label: "포자 2~3개 (색은 무작위)", labelEn: "2–3 Spores of random colors" },
      { item: "spore_tall", chance: 0.63, label: "포자 2~3개 (색은 무작위)", labelEn: "2–3 Spores of random colors" },
    ],
  },
  {
    id: "toadstool_dark",
    name: "Misery Toadstool",
    nameKo: "비참해진 독꺼비버섯",
    categories: ["underground", "raid"],
    image: "toadstool_dark.png",
    loot: [
      { item: "shroom_skin", chance: 1, count: 2 },
      { item: "chesspiece_toadstool_sketch", chance: 1 },
      { item: "mushroom_light2_blueprint", chance: 1, blueprint: true },
      { item: "sleepbomb_blueprint", chance: 1, blueprint: true },
      { item: "froglegs", chance: 1 },
      { item: "meat", chance: 1, count: 3 },
      { item: "meat", chance: 0.5 },
      { item: "meat", chance: 0.25 },
      { item: "red_cap", chance: 1 },
      { item: "red_cap", chance: 0.33, count: 2 },
      { item: "blue_cap", chance: 1 },
      { item: "blue_cap", chance: 0.33, count: 2 },
      { item: "green_cap", chance: 1 },
      { item: "green_cap", chance: 0.33, count: 2 },
      // AddSpecialLootDark(toadstool.lua)
      { item: "red_mushroomhat_blueprint", chance: 0.67, blueprint: true, label: "버섯 모자 도면 3종 중 2개", labelEn: "Two of three Funcap blueprints" },
      { item: "green_mushroomhat_blueprint", chance: 0.67, blueprint: true, label: "버섯 모자 도면 3종 중 2개", labelEn: "Two of three Funcap blueprints" },
      { item: "blue_mushroomhat_blueprint", chance: 0.67, blueprint: true, label: "버섯 모자 도면 3종 중 2개", labelEn: "Two of three Funcap blueprints" },
      // PickSomeWithDups(3, 빨강·초록·파랑) — 앞 2개 100%, 3번째 50%. 색마다 1개 이상 나올 확률 1-(2/3)²×(5/6) = 63%
      { item: "spore_medium", chance: 0.63, label: "포자 2~3개 (색은 무작위)", labelEn: "2–3 Spores of random colors" },
      { item: "spore_small", chance: 0.63, label: "포자 2~3개 (색은 무작위)", labelEn: "2–3 Spores of random colors" },
      { item: "spore_tall", chance: 0.63, label: "포자 2~3개 (색은 무작위)", labelEn: "2–3 Spores of random colors" },
    ],
  },
  {
    // 같은 이름의 두 형태 — 동굴에서 되살리면 stalker, 지상에서 되살리면 stalker_forest (fossil_mound.lua)
    id: "stalker",
    name: "Reanimated Skeleton",
    nameKo: "되살아난 해골",
    categories: ["underground", "mini"],
    image: ["stalker.png", "stalker_forest.png"],
    loot: [
      { item: "shadowheart", chance: 1 },
      { item: "fossil_piece", chance: 1, count: 8 },
      { item: "nightmarefuel", chance: 1, count: 2, label: "동굴에서 되살렸을 때", labelEn: "When revived in the Caves" },
      { item: "nightmarefuel", chance: 0.5, count: 2, label: "동굴에서 되살렸을 때", labelEn: "When revived in the Caves" },
      { item: "nightmarefuel", chance: 0.5, label: "지상에서 되살렸을 때", labelEn: "When revived on the surface" },
    ],
  },
  {
    id: "stalker_atrium",
    name: "Ancient Fuelweaver",
    nameKo: "고대의 연료직공",
    categories: ["underground", "story", "raid"],
    image: "stalker_atrium.png",
    loot: [
      { item: "shadowheart", chance: 1 },
      { item: "thurible", chance: 1 },
      { item: "armorskeleton", chance: 1 },
      { item: "skeletonhat", chance: 1 },
      { item: "chesspiece_stalker_sketch", chance: 1 },
      { item: "fossil_piece", chance: 1, count: 8 },
      { item: "nightmarefuel", chance: 1, count: 4 },
      { item: "nightmarefuel", chance: 0.5, count: 2 },
    ],
  },
  {
    id: "crabking",
    name: "Crab King",
    nameKo: "대게왕",
    categories: ["ocean", "raid"],
    image: "crabking.png",
    loot: [
      { item: "trident_blueprint", chance: 1, blueprint: true },
      { item: "chesspiece_crabking_sketch", chance: 1 },
      { item: "boat_bumper_crabking_kit", chance: 1 },
      { item: "barnacle", chance: 1, count: 2 },
      { item: "barnacle", chance: 0.25, count: 2 },
      { item: "meat", chance: 1, count: 5 },
      { item: "meat", chance: 0.5 },
      { item: "messagebottle", chance: 1, count: 2 },
      { item: "messagebottle", chance: 0.5 },
      { item: "messagebottle", chance: 0.25 },
      { item: "singingshell_octave3", chance: 1 },
      { item: "singingshell_octave3", chance: 0.5 },
      { item: "singingshell_octave3", chance: 0.25 },
      { item: "singingshell_octave4", chance: 1, count: 2 },
      { item: "singingshell_octave4", chance: 0.5 },
      { item: "singingshell_octave4", chance: 0.25 },
      { item: "singingshell_octave5", chance: 1, count: 3 },
      { item: "singingshell_octave5", chance: 0.5 },
      { item: "singingshell_octave5", chance: 0.25 },
      // SGcrabking deathtimeline — gemcount.pearl >= 1
      { item: "moon_altar_crown", chance: 1, label: "진주의 진주를 끼우고 처치하면 추가", labelEn: "Extra if Pearl's Pearl was socketed" },
    ],
  },
  {
    id: "daywalker",
    name: "Nightmare Werepig",
    nameKo: "악몽화된 늑대돼지",
    categories: ["underground", "raid"],
    image: "daywalker.png",
    loot: [
      { item: "horrorfuel", chance: 1, count: 4 },
      { item: "horrorfuel", chance: 0.5 },
      { item: "nightmarefuel", chance: 0.5 },
      { item: "armordreadstone_blueprint", chance: 1, blueprint: true },
      { item: "dreadstonehat_blueprint", chance: 1, blueprint: true },
      { item: "wall_dreadstone_item_blueprint", chance: 1, blueprint: true },
      { item: "chesspiece_daywalker_sketch", chance: 1 },
      // LootSetupFn(daywalker.lua) — 갇혀 있던 기둥이 모두 없어져 "prison" 위치를 잊었을 때
      { item: "support_pillar_dreadstone_scaffold_blueprint", chance: 1, blueprint: true, label: "금 간 기둥이 모두 없어진 뒤 처치하면 추가", labelEn: "Extra if its Cracked Pillars are all gone" },
    ],
  },
  {
    id: "malbatross",
    name: "Malbatross",
    nameKo: "꽉새치",
    categories: ["ocean", "raid"],
    image: "malbatross.png",
    loot: [
      { item: "meat", chance: 1, count: 7 },
      { item: "malbatross_beak", chance: 1 },
      { item: "bluegem", chance: 1, count: 2 },
      { item: "bluegem", chance: 0.3 },
      { item: "yellowgem", chance: 0.05 },
      { item: "chesspiece_malbatross_sketch", chance: 1 },
    ],
  },
  {
    id: "minotaur",
    name: "Ancient Guardian",
    nameKo: "고대의 수호자",
    categories: ["underground", "story"],
    image: "minotaur.png",
    loot: [
      { item: "meat", chance: 1, count: 8 },
      { item: "minotaurhorn", chance: 1 },
      { item: "support_pillar_scaffold_blueprint", chance: 1, blueprint: true },
      { item: "chesspiece_minotaur_sketch", chance: 1 },
    ],
    stashLoot: {
      label: "크고 화려한 상자",
      labelEn: "Large Ornate Chest",
      note: "처치 후 출현하는 상자에서 획득. 고대의 열쇠는 그 월드에서 아직 얻은 적이 없을 때만 들어 있고, 나머지 9종은 그중 7~9종만 나온다. 개수는 평균값",
      noteEn: "Spawns after defeating the Ancient Guardian. The Ancient Key is only inside if it has not been found in that world yet; 7–9 of the other 9 entries appear. Amounts are averages",
      icon: "treasurechest_ancient.png",
      items: [
        // Always guaranteed (placed first, outside random selection)
        { item: "atrium_key", chance: 1 },
        // chest_loot 9종에서 PickSome(7~9) — 종류마다 들어 있을 확률 평균 8/9 = 89%
        // Pool: thulecite equipment (pick 1 from 3)
        { item: "armorruins", chance: 1, pool: "thulecite_equip", poolChance: 0.89 },
        { item: "ruinshat", chance: 1, pool: "thulecite_equip" },
        { item: "ruins_bat", chance: 1, pool: "thulecite_equip" },
        // Pool: staves (pick 1 from 2)
        { item: "orangestaff", chance: 1, pool: "staff", poolChance: 0.89 },
        { item: "yellowstaff", chance: 1, pool: "staff" },
        // Pool: amulets (pick 1 from 2)
        { item: "orangeamulet", chance: 1, pool: "amulet", poolChance: 0.89 },
        { item: "yellowamulet", chance: 1, pool: "amulet" },
        // Gems & materials (each is its own slot)
        { item: "yellowgem", chance: 0.89, count: 3 },
        { item: "orangegem", chance: 0.89, count: 3 },
        { item: "greengem", chance: 0.89, count: 2 },
        { item: "thulecite", chance: 0.89, count: 11 },
        { item: "thulecite_pieces", chance: 0.89, count: 24 },
        { item: "gears", chance: 0.89, count: 4 },
      ],
    },
  },
  {
    id: "eyeofterror",
    name: "Eye of Terror",
    nameKo: "공포의 눈",
    categories: ["event", "raid"],
    image: "eyeofterror.png",
    loot: [
      { item: "chesspiece_eyeofterror_sketch", chance: 1 },
      { item: "eyemaskhat", chance: 1 },
      { item: "milkywhites", chance: 1, count: 3 },
      { item: "milkywhites", chance: 0.5, count: 2 },
      { item: "monstermeat", chance: 1, count: 2 },
      { item: "monstermeat", chance: 0.5, count: 2 },
    ],
  },
  {
    id: "twinsofterror",
    name: "Twins of Terror",
    nameKo: "공포의 쌍둥이",
    categories: ["event", "raid"],
    image: ["retinazor.png", "spazmatism.png"],
    loot: [
      { item: "chesspiece_twinsofterror_sketch", chance: 1 },
      { item: "shieldofterror", chance: 1 },
      { item: "yellowgem", chance: 1, label: "레티나이저", labelEn: "Retinazor" },
      { item: "gears", chance: 1, count: 3, label: "레티나이저", labelEn: "Retinazor" },
      { item: "gears", chance: 0.5, count: 2, label: "레티나이저", labelEn: "Retinazor" },
      { item: "transistor", chance: 1, count: 2, label: "레티나이저", labelEn: "Retinazor" },
      { item: "transistor", chance: 0.75, label: "레티나이저", labelEn: "Retinazor" },
      { item: "nightmarefuel", chance: 1, count: 2, label: "레티나이저", labelEn: "Retinazor" },
      { item: "nightmarefuel", chance: 0.5, count: 2, label: "레티나이저", labelEn: "Retinazor" },
      { item: "trinket_6", chance: 1, label: "레티나이저", labelEn: "Retinazor" },
      { item: "trinket_6", chance: 0.5, label: "레티나이저", labelEn: "Retinazor" },
      { item: "greengem", chance: 1, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "gears", chance: 1, count: 3, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "gears", chance: 0.5, count: 2, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "transistor", chance: 1, count: 2, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "transistor", chance: 0.75, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "nightmarefuel", chance: 1, count: 2, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "nightmarefuel", chance: 0.5, count: 2, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "trinket_6", chance: 1, label: "스파즈마티즘", labelEn: "Spazmatism" },
      { item: "trinket_6", chance: 0.5, label: "스파즈마티즘", labelEn: "Spazmatism" },
    ],
  },
  {
    id: "spiderqueen",
    name: "Spider Queen",
    nameKo: "여왕 거미",
    categories: ["mini"],
    image: "spiderqueen.png",
    loot: [
      { item: "monstermeat", chance: 1, count: 4 },
      { item: "silk", chance: 1, count: 4 },
      { item: "spidereggsack", chance: 1 },
      { item: "spiderhat", chance: 1 },
    ],
  },
  {
    id: "alterguardian_phase3",
    name: "Celestial Champion",
    nameKo: "천상의 대변자",
    categories: ["story", "raid"],
    image: "alterguardian_phase3.png",
    loot: [
      { item: "alterguardianhatshard", chance: 1 },
      { item: "chesspiece_guardianphase3_sketch", chance: 1 },
      { item: "moonglass", chance: 1, count: 9 },
      { item: "moonglass", chance: 0.66, count: 5 },
      { item: "moonglass", chance: 0.33, count: 5 },
      { item: "moonglass_charged", chance: 1, count: 6 },
      { item: "moonglass_charged", chance: 0.66, count: 3 },
      { item: "moonglass_charged", chance: 0.33, count: 3 },
      { item: "moonrocknugget", chance: 1, count: 4 },
      { item: "moonrocknugget", chance: 0.66, count: 2 },
      // alterguardian_phase3dead.lua — 남은 잔해를 캐면 나오는 표
      { item: "alterguardianhat", chance: 1, label: "쓰러진 천상의 대변자를 채굴하면", labelEn: "From mining the Defeated Celestial Champion" },
      { item: "moonglass", chance: 1, count: 4, label: "쓰러진 천상의 대변자를 채굴하면", labelEn: "From mining the Defeated Celestial Champion" },
      { item: "moonglass", chance: 0.66, count: 3, label: "쓰러진 천상의 대변자를 채굴하면", labelEn: "From mining the Defeated Celestial Champion" },
      { item: "moonglass", chance: 0.33, count: 3, label: "쓰러진 천상의 대변자를 채굴하면", labelEn: "From mining the Defeated Celestial Champion" },
      { item: "moonrocknugget", chance: 1, count: 4, label: "쓰러진 천상의 대변자를 채굴하면", labelEn: "From mining the Defeated Celestial Champion" },
      { item: "moonrocknugget", chance: 0.66, count: 4, label: "쓰러진 천상의 대변자를 채굴하면", labelEn: "From mining the Defeated Celestial Champion" },
    ],
  },
  {
    id: "daywalker2",
    name: "Scrappy Werepig",
    nameKo: "고철덩이 늑대돼지",
    categories: ["raid"],
    image: "daywalker2.png",
    loot: [
      { item: "wagpunk_bits", chance: 1, count: 4 },
      { item: "wagpunk_bits", chance: 0.5 },
      { item: "scrap_monoclehat", chance: 1 },
      { item: "gears", chance: 0.5 },
      { item: "chesspiece_daywalker2_sketch", chance: 1 },
      // lootsetfn(daywalker2.lua) — GetLunarRiftsEnabled 이면 WAGPUNK_ITEMS 도면 중 1개(근처 플레이어가 못 배운 것 우선), 아니면 자동 수리-0 1개
      { item: "wagpunkbits_kit", chance: 1, label: "달 균열이 열리기 전", labelEn: "Before lunar rifts are active" },
      { item: "wagpunkhat_blueprint", chance: 0.25, blueprint: true, label: "달 균열이 열린 월드: 4종 중 1개", labelEn: "If lunar rifts are active: one of four" },
      { item: "armorwagpunk_blueprint", chance: 0.25, blueprint: true, label: "달 균열이 열린 월드: 4종 중 1개", labelEn: "If lunar rifts are active: one of four" },
      { item: "chestupgrade_stacksize_blueprint", chance: 0.25, blueprint: true, label: "달 균열이 열린 월드: 4종 중 1개", labelEn: "If lunar rifts are active: one of four" },
      { item: "wagpunkbits_kit_blueprint", chance: 0.25, blueprint: true, label: "달 균열이 열린 월드: 4종 중 1개", labelEn: "If lunar rifts are active: one of four" },
    ],
  },
  {
    id: "shadow_chess",
    name: "Shadow Pieces",
    nameKo: "그림자 체스 말",
    categories: ["raid"],
    image: ["shadow_rook.png", "shadow_knight.png", "shadow_bishop.png"],
    loot: [
      // shadowchesspieces.lua — 공유 표(모든 단계) + lootsetfn 의 단계별 추가. 다른 말이 쓰러질 때마다 한 단계씩 오른다
      { item: "nightmarefuel", chance: 1 },
      { item: "nightmarefuel", chance: 0.5 },
      { item: "nightmarefuel", chance: 1, count: 2, label: "2단계 이상이면 추가", labelEn: "Extra at level 2 or higher" },
      { item: "nightmarefuel", chance: 0.5, label: "2단계 이상이면 추가", labelEn: "Extra at level 2 or higher" },
      { item: "shadowheart", chance: 1, label: "3단계면 추가", labelEn: "Extra at level 3" },
      { item: "armor_sanity", chance: 1, label: "3단계면 추가", labelEn: "Extra at level 3" },
      { item: "nightsword", chance: 1, label: "3단계면 추가", labelEn: "Extra at level 3" },
      { item: "nightmarefuel", chance: 1, label: "3단계면 추가", labelEn: "Extra at level 3" },
    ],
  },
  {
    id: "sharkboi",
    name: "Frostjaw",
    nameKo: "서리턱상어",
    categories: ["ocean", "raid"],
    image: "sharkboi.png",
    loot: [
      // sharkboi.lua — 죽을 때 떨어뜨리는 표가 없다(lootdropper 주석 처리). 이기면 물고기를 받는 상인이 된다: OnGivenItem·GiveReward
      { item: "bootleg", chance: 1, label: "이긴 뒤 무게 150 이상 바닷물고기를 줄 때마다 (5번까지)", labelEn: "Per ocean fish of weight 150+ given after you win (up to 5)" },
      { item: "bootleg", chance: 1, count: 2, label: "그 물고기가 무거운 개체(상위 20%)면", labelEn: "If that fish is a heavy one (top 20% of its weight range)" },
      { item: "chesspiece_sharkboi_sketch", chance: 1, label: "그 물고기가 무거운 개체(상위 20%)면", labelEn: "If that fish is a heavy one (top 20% of its weight range)" },
      { item: "iceskaterhat", chance: 1, label: "5번을 다 받은 뒤 무거운 물고기를 하나 더 주면", labelEn: "For one more heavy fish after all 5 trades" },
    ],
  },
  {
    id: "leif",
    name: "Treeguard",
    nameKo: "트리가드",
    categories: ["mini"],
    image: "leif.png",
    loot: [
      { item: "livinglog", chance: 1, count: 6 },
      { item: "monstermeat", chance: 1 },
    ],
  },
  {
    id: "warg",
    name: "Varg",
    nameKo: "바르그",
    categories: ["mini"],
    image: "warg.png",
    loot: [
      { item: "monstermeat", chance: 1, count: 4 },
      { item: "monstermeat", chance: 0.5, count: 2 },
      { item: "houndstooth", chance: 1 },
      { item: "houndstooth", chance: 0.66 },
      { item: "houndstooth", chance: 0.33 },
    ],
  },
  {
    id: "mutatedwarg",
    name: "Possessed Varg",
    nameKo: "귀신들린 바르그",
    categories: ["story", "mini"],
    image: "mutatedwarg.png",
    loot: [
      { item: "chesspiece_warg_mutated_sketch", chance: 1 },
      { item: "purebrilliance", chance: 1 },
      { item: "purebrilliance", chance: 0.75 },
      { item: "moonglass", chance: 1, count: 3 },
      { item: "moonglass", chance: 0.75, count: 2 },
      { item: "moonglass", chance: 0.25 },
      { item: "spoiled_food", chance: 1, count: 2 },
      { item: "spoiled_food", chance: 0.5 },
      // LootSetupFn_mutated — IsWagbossDefeated() 일 때 COOLANT_LOOT
      { item: "coolant", chance: 1, label: "천상의 귀공자를 처치한 월드면 추가", labelEn: "Extra once the Celestial Scion has been defeated in the world" },
    ],
  },
  {
    id: "lordfruitfly",
    name: "Lord of the Fruit Flies",
    nameKo: "초파리 대왕",
    categories: ["mini"],
    image: "lordfruitfly.png",
    loot: [
      { item: "plantmeat", chance: 1 },
      // LordLootSetupFunction — 친절한 초파리가 이미 있으면 대신 무작위 작물 씨앗(확정 4 + 25% 4)
      { item: "fruitflyfruit", chance: 1, label: "친절한 초파리가 없을 때 (있으면 작물 씨앗 4개 이상)", labelEn: "If no Friendly Fruit Fly exists (otherwise 4 or more crop seeds)" },
    ],
  },
  {
    id: "mutateddeerclops",
    name: "Crystal Deerclops",
    nameKo: "수정체 외눈사슴",
    categories: ["seasonal", "story"],
    image: "mutateddeerclops.png",
    loot: [
      { item: "spoiled_food", chance: 1, count: 3 },
      { item: "spoiled_food", chance: 0.5 },
      { item: "purebrilliance", chance: 1 },
      { item: "purebrilliance", chance: 0.75 },
      { item: "ice", chance: 1 },
      { item: "ice", chance: 0.75 },
      { item: "chesspiece_deerclops_mutated_sketch", chance: 1 },
      // LootSetupFn_mutated — IsWagbossDefeated() 일 때 COOLANT_LOOT
      { item: "coolant", chance: 1, label: "천상의 귀공자를 처치한 월드면 추가", labelEn: "Extra once the Celestial Scion has been defeated in the world" },
    ],
  },
  {
    id: "mutatedbearger",
    name: "Armored Bearger",
    nameKo: "무장한 곰소리",
    categories: ["seasonal", "story"],
    image: "mutatedbearger.png",
    loot: [
      { item: "spoiled_food", chance: 1, count: 3 },
      { item: "spoiled_food", chance: 0.5 },
      { item: "purebrilliance", chance: 1 },
      { item: "purebrilliance", chance: 0.75 },
      { item: "chesspiece_bearger_mutated_sketch", chance: 1 },
      // LootSetupFn_mutated — IsWagbossDefeated() 일 때 COOLANT_LOOT
      { item: "coolant", chance: 1, label: "천상의 귀공자를 처치한 월드면 추가", labelEn: "Extra once the Celestial Scion has been defeated in the world" },
    ],
  },
  {
    id: "alterguardian_phase1_lunarrift",
    name: "Celestial Revenant",
    nameKo: "천상의 복수자",
    categories: ["story", "raid"],
    image: "alterguardian_phase1_lunarrift.png",
    loot: [
      { item: "moonrocknugget", chance: 1, count: 3 },
      { item: "moonrocknugget", chance: 0.66, count: 2 },
      { item: "moonglass", chance: 1, count: 2 },
      { item: "moonglass", chance: 0.66, count: 2 },
      { item: "moonglass", chance: 0.33 },
      { item: "moonglass_charged", chance: 1, count: 2 },
      { item: "moonglass_charged", chance: 0.66 },
      { item: "moonglass_charged", chance: 0.34, count: 2 },
      { item: "purebrilliance", chance: 1, count: 2 },
    ],
  },
  {
    id: "alterguardian_phase4_lunarrift",
    name: "Celestial Scion",
    nameKo: "천상의 귀공자",
    categories: ["story", "raid"],
    image: "alterguardian_phase4.png",
    loot: [
      { item: "lunar_seed", chance: 1, count: 5 },
      { item: "purebrilliance", chance: 1, count: 5 },
      { item: "purebrilliance", chance: 0.7 },
      { item: "purebrilliance", chance: 0.3 },
      { item: "trinket_6", chance: 1, count: 2 },
      { item: "trinket_6", chance: 0.7 },
      { item: "gears", chance: 1 },
      { item: "gears", chance: 0.5 },
      { item: "chesspiece_wagboss_lunar_sketch", chance: 1 },
      // WAGSTAFF_LOOT — SGalterguardian_phase4_lunarrift 의 death: IsWagbossDefeated() 가 아니고 투기장 안일 때
      { item: "wagstaff_item_1", chance: 1, label: "투기장에서 월드 첫 처치면 추가", labelEn: "Extra for the world's first defeat, in the arena" },
      { item: "wagstaff_item_2", chance: 1, label: "투기장에서 월드 첫 처치면 추가", labelEn: "Extra for the world's first defeat, in the arena" },
    ],
  },
  {
    id: "rabbitking_aggressive",
    name: "Wrathful Rabbit King",
    nameKo: "분노한 토끼왕",
    categories: ["event", "mini"],
    image: "rabbitking_aggressive.png",
    loot: [
      { item: "monstermeat", chance: 1 },
      { item: "beardhair", chance: 1, count: 2 },
      { item: "rabbitkingspear", chance: 1 },
    ],
  },
  {
    id: "worm_boss",
    name: "Great Depths Worm",
    nameKo: "거대 동굴지렁이",
    categories: ["underground", "raid"],
    image: "worm_boss.png",
    loot: [
      { item: "monstermeat", chance: 1, count: 3 },
      { item: "monstermeat", chance: 0.66 },
      { item: "monstermeat", chance: 0.66 },
      { item: "wormlight", chance: 1 },
      { item: "chesspiece_wormboss_sketch", chance: 1 },
    ],
  },
  {
    id: "wagboss_robot",
    name: "W.A.R.B.O.T.",
    nameKo: "워.보.트.",
    categories: ["story", "raid"],
    image: "wagboss_robot.png",
    loot: [
      { item: "wagpunk_bits", chance: 1 },
      { item: "wagpunk_bits", chance: 0.5 },
      { item: "gears", chance: 0.5 },
      { item: "transistor", chance: 0.5 },
      { item: "chesspiece_wagboss_robot_sketch", chance: 1 },
    ],
  },
  // ── Cursed Confrontation Part 2 (#138) — 전리품은 각 prefab의 SetSharedLootTable 그대로 ──
  {
    id: "charlie_boss",
    name: "Shrouded Queen",
    nameKo: "장막의 여왕",
    categories: ["story", "raid"],
    image: "charlie_boss.png",
    loot: [
      { item: "horrorfuel", chance: 1, count: 5 },
      { item: "horrorfuel", chance: 0.75 },
      { item: "nightmarefuel", chance: 1, count: 2 },
      { item: "nightmarefuel", chance: 0.75 },
      { item: "chesspiece_charlie_boss_sketch", chance: 1 },
    ],
  },
  {
    // 장막의 여왕 처치 직후 같은 아레나에서 등장. 죽으면 "shrouden" 표 + 웅덩이 상태(SGshrouden death)에서 "shrouden2" 표를 추가로 떨군다
    id: "shrouden",
    name: "Umbral Abomination",
    nameKo: "본영의 흉물",
    categories: ["story", "raid"],
    image: "shrouden.png",
    loot: [
      { item: "horrorfuel", chance: 1, count: 5 },
      { item: "horrorfuel", chance: 0.75 },
      { item: "nightmarefuel", chance: 1, count: 2 },
      { item: "nightmarefuel", chance: 0.75 },
      { item: "dreadstone", chance: 1, count: 4 },
      { item: "dreadstone", chance: 0.75 },
      { item: "dreadstone", chance: 0.5 },
      { item: "voidcloth", chance: 1, count: 4 },
      { item: "voidcloth", chance: 0.75 },
      { item: "voidcloth", chance: 0.5 },
      { item: "chesspiece_shrouden_sketch", chance: 1 },
    ],
  },
  {
    id: "bat_boss",
    name: "Hound Batilisk",
    nameKo: "사냥개 바틸리스크",
    categories: ["underground", "mini"],
    image: "bat_boss.png",
    loot: [
      { item: "bat_bosscorpsehat", chance: 1 },
    ],
  },
  {
    // 사냥개 바틸리스크를 고대 연료직조자/타락한 왕의 지팡이로 물들인 형태 (아트리움 의식 중)
    id: "bat_boss_shadow",
    name: "Blighted Hound Batilisk",
    nameKo: "먹빛 사냥개 바틸리스크",
    categories: ["story", "underground", "mini"],
    image: "bat_boss_shadow.png",
    loot: [
      { item: "atrium_ritual_organ_bat", chance: 1 },
      { item: "horrorfuel", chance: 1 },
      { item: "horrorfuel", chance: 0.67 },
      { item: "nightmarefuel", chance: 1 },
      { item: "nightmarefuel", chance: 0.33 },
      { item: "chesspiece_batboss_shadow_sketch", chance: 1 },
    ],
  },
  {
    id: "rocky_boss",
    name: "Rock Master",
    nameKo: "장수돌가재",
    categories: ["underground", "mini"],
    image: "rocky_boss.png",
    loot: [
      { item: "armor_rocky", chance: 1 },
      { item: "rocks", chance: 1, count: 2 },
      { item: "flint", chance: 1, count: 2 },
      { item: "meat", chance: 1 },
      // 산성비로 초석이 자란 상태(SetNitre → NITRELOOT)에서만 추가
      { item: "nitre", chance: 1, count: 4, label: "산성비로 초석이 자랐을 때 추가", labelEn: "Extra when nitre-grown (Acid Rain)" },
    ],
  },
  {
    id: "rocky_boss_shadow",
    name: "Blighted Rock Master",
    nameKo: "먹빛 장수돌가재",
    categories: ["story", "underground", "mini"],
    image: "rocky_boss_shadow.png",
    loot: [
      { item: "atrium_ritual_organ_rocky", chance: 1 },
      { item: "horrorfuel", chance: 1, count: 2 },
      { item: "horrorfuel", chance: 0.5 },
      { item: "nightmarefuel", chance: 1 },
      { item: "nightmarefuel", chance: 0.67 },
      { item: "chesspiece_rockyboss_shadow_sketch", chance: 1 },
    ],
  },
  {
    id: "worm_boss_shadow",
    name: "Blighted Great Depths Worm",
    nameKo: "먹빛 거대 동굴지렁이",
    categories: ["story", "underground", "raid"],
    image: "worm_boss_shadow.png",
    loot: [
      { item: "atrium_ritual_organ_worm", chance: 1 },
      { item: "horrorfuel", chance: 1, count: 2 },
      { item: "horrorfuel", chance: 0.67 },
      { item: "nightmarefuel", chance: 1 },
      { item: "nightmarefuel", chance: 0.33 },
      { item: "nightmarefuel", chance: 0.33 },
      { item: "fused_shadeling_bomb", chance: 1 },
      { item: "chesspiece_wormboss_shadow_sketch", chance: 1 },
    ],
  },
];

/** Resolve image path for a loot item */
export function lootImage(itemId: string): string {
  const base = itemId.replace(/_blueprint$/, "");
  if (base.endsWith("_sketch")) return `/images/game-items/${sketchIcon(base)}`;
  return `/images/game-items/${base}.png`;
}

/** Resolve loot display name — 이름은 `boss-loot-names.ts`(게임 STRINGS.NAMES, 자동 생성)에서만 온다 */
export function lootDisplayName(itemId: string, locale: string): string {
  const baseId = itemId.replace(/_blueprint$/, "");
  if (baseId.endsWith("_sketch")) return sketchName(baseId, locale);
  const names = bossLootNames[baseId];
  if (!names) return baseId.replace(/_/g, " ");
  return locale === "ko" ? names[1] : names[0];
}

export const bossCategories: { id: BossCategoryId; representativeBoss: string }[] = [
  { id: "all", representativeBoss: "deerclops" },
  { id: "seasonal", representativeBoss: "deerclops" },
  { id: "story", representativeBoss: "stalker_atrium" },
  { id: "underground", representativeBoss: "minotaur" },
  { id: "raid", representativeBoss: "dragonfly" },
  { id: "ocean", representativeBoss: "malbatross" },
  { id: "event", representativeBoss: "eyeofterror" },
  { id: "mini", representativeBoss: "spiderqueen" },
];

export const bossDropBlueprintItems = new Set(
  bosses.flatMap((b) => b.loot)
    .filter((l) => l.item.endsWith("_blueprint"))
    .map((l) => l.item.replace(/_blueprint$/, ""))
);
