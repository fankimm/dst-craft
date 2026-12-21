import type { TranslationKey } from "@/lib/i18n";

/**
 * 콘솔 명령어 — 콘솔 탭과 `/console` 페이지가 같이 쓴다.
 * 명령과 설명은 게임 `consolecommands.lua`·`components/*.lua`를 읽고 적은 것이다 (#229).
 * `scripts/check-console-commands.py`가 함수·이벤트·선택값이 게임에 있는지, 함수 본문이 그대로인지 본다.
 */

// ---------------------------------------------------------------------------
// Console command category & command types
// ---------------------------------------------------------------------------

export type CommandCategoryId = "player" | "world" | "server" | "debug";

export interface CommandCategory {
  id: CommandCategoryId;
  labelKey: TranslationKey;
  icon: string; // image path relative to /images/
}

export interface ConsoleCommand {
  id: string;
  nameKo: string;
  nameEn: string;
  /** Command template. Use {param} for user-editable parameters. */
  command: string;
  descKo?: string;
  descEn?: string;
  /** Image path relative to /images/ (e.g. "game-items/reviver.png" or "ui/health.webp") */
  icon?: string;
  /** Parameter definitions for editable commands */
  params?: CommandParam[];
}

export interface CommandParam {
  key: string;
  label: string;
  defaultValue: string;
  /** Options for select-type params */
  options?: { value: string; labelKo: string; labelEn: string }[];
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const commandCategories: CommandCategory[] = [
  { id: "player", labelKey: "console_player", icon: "game-items/reviver.png" },
  { id: "world", labelKey: "console_world", icon: "game-items/moon_altar_idol.png" },
  { id: "server", labelKey: "console_server", icon: "game-items/gears.png" },
  { id: "debug", labelKey: "console_debug", icon: "game-items/compass.png" },
];

// ---------------------------------------------------------------------------
// Commands per category
// ---------------------------------------------------------------------------

const seasonOptions: CommandParam["options"] = [
  { value: "autumn", labelKo: "가을", labelEn: "Autumn" },
  { value: "winter", labelKo: "겨울", labelEn: "Winter" },
  { value: "spring", labelKo: "봄", labelEn: "Spring" },
  { value: "summer", labelKo: "여름", labelEn: "Summer" },
];

const phaseOptions: CommandParam["options"] = [
  { value: "day", labelKo: "낮", labelEn: "Day" },
  { value: "dusk", labelKo: "황혼", labelEn: "Dusk" },
  { value: "night", labelKo: "밤", labelEn: "Night" },
];

const moonPhaseOptions: CommandParam["options"] = [
  { value: "full", labelKo: "보름달", labelEn: "Full moon" },
  { value: "new", labelKo: "달 없는 밤", labelEn: "New moon" },
];

export const consoleCommands: Record<CommandCategoryId, ConsoleCommand[]> = {
  player: [
    {
      id: "sethealth",
      nameKo: "체력 최대",
      nameEn: "Max Health",
      command: "c_sethealth(1)",
      icon: "ui/health.webp",
    },
    {
      id: "sethunger",
      nameKo: "허기 최대",
      nameEn: "Max Hunger",
      command: "c_sethunger(1)",
      icon: "ui/hunger.webp",
    },
    {
      id: "setsanity",
      nameKo: "정신력 최대",
      nameEn: "Max Sanity",
      command: "c_setsanity(1)",
      icon: "ui/sanity.webp",
    },
    {
      id: "setmoisture",
      nameKo: "젖음 제거",
      nameEn: "Remove Wetness",
      command: "c_setmoisture(0)",
      icon: "game-items/umbrella.png",
    },
    {
      id: "supergodmode",
      nameKo: "슈퍼 갓모드",
      nameEn: "Super God Mode",
      command: "c_supergodmode()",
      descKo: "무적을 켜고 체력·허기·정신력을 채운 뒤 젖음 제거, 체온 25로. 다시 입력하면 무적 해제",
      descEn: "Invincible, plus health, hunger and sanity filled, wetness cleared and temperature set to 25. Enter again to turn invincibility off",
      icon: "game-items/armor_ruins_arcane.png",
    },
    {
      id: "godmode",
      nameKo: "갓모드",
      nameEn: "God Mode",
      command: "c_godmode()",
      descKo: "무적. 다시 입력하면 해제되고, 유령일 때는 부활",
      descEn: "Invincible. Enter again to turn it off; as a ghost it revives you instead",
      icon: "game-items/armorruins.png",
    },
    {
      id: "revive",
      nameKo: "부활",
      nameEn: "Revive",
      command: 'ThePlayer:PushEvent("respawnfromghost")',
      descKo: "유령 상태에서 부활",
      descEn: "Revives you when you are a ghost",
      icon: "game-items/reviver.png",
    },
    {
      id: "speedmult",
      nameKo: "이동속도",
      nameEn: "Speed",
      command: "c_speedmult({speed})",
      icon: "game-items/cane.png",
      params: [{ key: "speed", label: "배율", defaultValue: "4" }],
    },
    {
      id: "freecrafting",
      nameKo: "무료 제작",
      nameEn: "Free Crafting",
      command: "c_freecrafting()",
      descKo: "재료 없이 모든 아이템 제작. 다시 입력하면 해제",
      descEn: "Craft anything without materials. Enter again to turn it off",
      icon: "game-items/blueprint.png",
    },
    {
      id: "settemperature",
      nameKo: "체온 설정",
      nameEn: "Set Temperature",
      command: "c_settemperature({temp})",
      icon: "game-items/heatrock.png",
      params: [{ key: "temp", label: "체온", defaultValue: "25" }],
    },
    {
      id: "maintainall",
      nameKo: "상태 계속 유지",
      nameEn: "Keep Stats Full",
      command: "c_maintainall()",
      descKo: "3초마다 체력·정신력·허기를 채우고 젖음 0, 체온 25로 되돌림",
      descEn: "Every 3 seconds refills health, sanity and hunger, and resets wetness to 0 and temperature to 25",
      icon: "game-items/reviver.png",
    },
    {
      id: "cancelmaintaintasks",
      nameKo: "상태 유지 끄기",
      nameEn: "Stop Keeping Stats Full",
      command: "c_cancelmaintaintasks()",
      icon: "game-items/reviver.png",
    },
    {
      id: "despawn",
      nameKo: "캐릭터 다시 고르기",
      nameEn: "Change Character",
      command: "c_despawn()",
      descKo: "캐릭터 선택 화면으로 돌아감",
      descEn: "Return to the character select screen",
      icon: "game-items/townportal.png",
    },
  ],

  world: [
    {
      id: "nextcycle",
      nameKo: "다음 날",
      nameEn: "Next Day",
      command: 'TheWorld:PushEvent("ms_nextcycle")',
      icon: "game-items/nightmare_timepiece.png",
    },
    {
      id: "skip",
      nameKo: "날짜 건너뛰기",
      nameEn: "Skip Days",
      command: "c_skip({days})",
      icon: "game-items/pocketwatch_portal.png",
      params: [{ key: "days", label: "일수", defaultValue: "1" }],
    },
    {
      id: "setseason",
      nameKo: "시즌 변경",
      nameEn: "Change Season",
      command: 'TheWorld:PushEvent("ms_setseason", "{season}")',
      icon: "game-items/winterometer.png",
      params: [
        {
          key: "season",
          label: "시즌",
          defaultValue: "winter",
          options: seasonOptions,
        },
      ],
    },
    {
      id: "setphase",
      nameKo: "낮·황혼·밤 바꾸기",
      nameEn: "Set Time of Day",
      command: 'TheWorld:PushEvent("ms_setphase", "{phase}")',
      icon: "game-items/moondial.png",
      params: [{ key: "phase", label: "시간대", defaultValue: "day", options: phaseOptions }],
    },
    {
      id: "setmoonphase",
      nameKo: "달 모양 바꾸기",
      nameEn: "Set Moon Phase",
      command: 'TheWorld:PushEvent("ms_setmoonphase", {moonphase="{moon}", iswaxing=true})',
      icon: "game-items/moondial.png",
      params: [{ key: "moon", label: "달", defaultValue: "full", options: moonPhaseOptions }],
    },
    {
      id: "precipitation",
      nameKo: "비/눈 내리기",
      nameEn: "Force Rain/Snow",
      command: 'TheWorld:PushEvent("ms_forceprecipitation")',
      icon: "game-items/book_rain.png",
    },
    {
      id: "stopprecipitation",
      nameKo: "비/눈 멈추기",
      nameEn: "Stop Rain/Snow",
      command: 'TheWorld:PushEvent("ms_forceprecipitation", false)',
      icon: "game-items/raincoat.png",
    },
    {
      id: "lightning",
      nameKo: "번개 소환",
      nameEn: "Lightning Strike",
      command: 'TheWorld:PushEvent("ms_sendlightningstrike", ThePlayer:GetPosition())',
      icon: "game-items/lightning_rod.png",
    },
    {
      id: "revealmap",
      nameKo: "지도 공개",
      nameEn: "Reveal Map",
      command: "for x=-1600,1600,35 do for y=-1600,1600,35 do ThePlayer.player_classified.MapExplorer:RevealArea(x,0,y) end end",
      icon: "game-items/mapscroll.png",
    },
  ],

  server: [
    {
      id: "save",
      nameKo: "월드 저장",
      nameEn: "Save World",
      command: "c_save()",
      icon: "game-items/cookbook.png",
    },
    {
      id: "reset",
      nameKo: "마지막 저장으로 되돌리기",
      nameEn: "Reload Last Save",
      command: "c_reset()",
      descKo: "마지막 저장 시점으로 월드를 다시 불러옴",
      descEn: "Reloads the world from the last save",
      icon: "game-items/pocketwatch_portal.png",
    },
    {
      id: "rollback",
      nameKo: "롤백",
      nameEn: "Rollback",
      command: "c_rollback({count})",
      descKo: "입력한 횟수만큼 이전 저장으로 되돌림",
      descEn: "Rolls back that many saves",
      icon: "game-items/nightmare_timepiece_warn.png",
      params: [{ key: "count", label: "횟수", defaultValue: "1" }],
    },
    {
      id: "shutdown",
      nameKo: "서버 종료",
      nameEn: "Shutdown",
      command: "c_shutdown(true)",
      descKo: "저장 후 종료",
      descEn: "Save & shutdown",
      icon: "game-items/gears.png",
    },
    {
      id: "announce",
      nameKo: "서버 공지",
      nameEn: "Announce",
      command: 'c_announce("{msg}")',
      icon: "game-items/horn.png",
      params: [{ key: "msg", label: "메시지", defaultValue: "Hello!" }],
    },
    {
      id: "listplayers",
      nameKo: "플레이어 목록",
      nameEn: "List Players",
      command: "c_listallplayers()",
      icon: "game-items/compass.png",
    },
    {
      id: "regenerateworld",
      nameKo: "월드 재생성",
      nameEn: "Regenerate World",
      command: "c_regenerateworld()",
      descKo: "주의: 지상·동굴 월드를 모두 지우고 새로 만듦",
      descEn: "Warning: permanently deletes every world on the server and generates new ones",
      icon: "game-items/moon_altar_idol.png",
    },
  ],

  debug: [
    {
      id: "gonext",
      nameKo: "엔티티로 텔포",
      nameEn: "Teleport to Entity",
      command: 'c_gonext("{prefab}")',
      descKo: "월드에 있는 해당 개체로 이동. 다시 입력하면 다음 개체로",
      descEn: "Moves you to one in the world. Enter again to go to the next one",
      icon: "game-items/telestaff.png",
      params: [{ key: "prefab", label: "프리팹 ID", defaultValue: "pigking" }],
    },
    {
      id: "countprefabs",
      nameKo: "엔티티 수 세기",
      nameEn: "Count Entities",
      command: 'c_countprefabs("{prefab}")',
      icon: "game-items/stash_map.png",
      params: [{ key: "prefab", label: "프리팹 ID", defaultValue: "beefalo" }],
    },
    {
      id: "removeall",
      nameKo: "엔티티 모두 제거",
      nameEn: "Remove All",
      command: 'c_removeall("{prefab}")',
      icon: "game-items/skull_wilson.png",
      params: [{ key: "prefab", label: "프리팹 ID", defaultValue: "hound" }],
      descKo: "주의: 되돌릴 수 없음",
      descEn: "Warning: irreversible",
    },
    {
      id: "select",
      nameKo: "커서 아래 선택",
      nameEn: "Select Under Cursor",
      command: "c_select()",
      descKo: "커서 아래 개체를 선택. 플레이어를 선택하면 상태 명령이 그 플레이어에게 적용됨",
      descEn: "Selects the entity under the cursor. If it is a player, the status commands then apply to them",
      icon: "game-items/compass.png",
    },
    {
      id: "giveingredients",
      nameKo: "제작 재료 받기",
      nameEn: "Get Recipe Ingredients",
      command: 'c_giveingredients("{prefab}")',
      descKo: "입력한 아이템의 제작 재료를 인벤토리에 넣음",
      descEn: "Puts the crafting materials for that item in your inventory",
      icon: "game-items/blueprint.png",
      params: [{ key: "prefab", label: "프리팹 ID", defaultValue: "researchlab2" }],
    },
  ],
};

/** 자리표시자를 채운 명령. 값을 안 주면 기본값 */
export function resolveCommand(cmd: ConsoleCommand, values: Record<string, string> = {}): string {
  let result = cmd.command;
  for (const p of cmd.params ?? []) result = result.replace(`{${p.key}}`, values[p.key] ?? p.defaultValue);
  return result;
}
