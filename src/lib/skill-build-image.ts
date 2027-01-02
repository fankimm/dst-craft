import { characters } from "@/data/characters";
import type { CharacterSkillTree } from "@/data/skill-trees/types";
import { WX78_CIRCUITS } from "@/data/wx78-circuits";
import type { CircuitCounts } from "@/hooks/use-wx78-circuits";
import { assetPath } from "@/lib/asset-path";
import { characterName, t, type Locale, type TranslationKey } from "@/lib/i18n";
import { branchName, MAX_SKILL_POINTS, skillTitle } from "@/lib/skill-tree-text";

/** 스킬 빌드 이미지(#250)에 들어갈 내용. 그리기와 나눠 두어 테스트할 수 있다 */
export interface BuildImageModel {
  name: string;
  subtitle: string;
  portrait: string | null;
  sections: { name: string; color: string; entries: { icon: string; label: string }[] }[];
  url: string;
}

interface BuildImageInput {
  tree: CharacterSkillTree;
  activatedSkills: ReadonlySet<string>;
  circuitCounts: CircuitCounts;
  unlimited: boolean;
  locale: Locale;
}

export function buildImageModel({ tree, activatedSkills, circuitCounts, unlimited, locale }: BuildImageInput): BuildImageModel {
  const char = characters.find((c) => c.id === tree.characterId);
  const learned = tree.nodes.filter((n) => n.icon && activatedSkills.has(n.id));

  const sections: BuildImageModel["sections"] = [];
  for (const group of tree.groups) {
    const entries = learned
      .filter((n) => n.group === group.id)
      .map((n) => ({ icon: assetPath(`/images/skill-icons/${n.icon}.png`), label: skillTitle(n.id, locale) }));
    if (!entries.length) continue;
    const name = branchName(group.id, locale);
    // 웜우드의 친화 둘처럼 이름이 같은 갈래는 하나로 (skillBranches와 같은 규칙)
    const same = sections.find((s) => s.name === name);
    if (same) same.entries.push(...entries);
    else sections.push({ name, color: group.color, entries });
  }

  if (tree.characterId === "wx-78") {
    const entries = WX78_CIRCUITS.filter((c) => circuitCounts[c.id] > 0).map((c) => ({
      icon: assetPath(`/images/game-items/${c.id}.png`),
      label: `${locale === "ko" ? c.nameI18n.ko : c.nameI18n.en} ×${circuitCounts[c.id]}`,
    }));
    if (entries.length) {
      sections.push({ name: t(locale, "skills_image_circuits" as TranslationKey), color: "#64748b", entries });
    }
  }

  return {
    name: char ? characterName(char, locale) : tree.characterId,
    subtitle: t(locale, (unlimited ? "skills_image_subtitle_unlimited" : "skills_image_subtitle") as TranslationKey)
      .replace("{count}", String(learned.length))
      .replace("{max}", String(MAX_SKILL_POINTS)),
    portrait: char ? assetPath(`/images/category-icons/characters/${char.portrait}.webp`) : null,
    sections,
    url: `dstcraft.com${locale === "ko" ? "/ko" : ""}/skill-tree/${tree.characterId}`,
  };
}

const WIDTH = 1080;
const PAD = 56;
const HEADER = 136;
const SECTION_TITLE = 60;
const ROW = 92;
const ICON = 72;
const FOOTER = 84;
const COLUMNS = 2;
const COL_WIDTH = (WIDTH - PAD * 2) / COLUMNS;

// 스킬 아이콘이 검은 선화라 인게임 스킬트리처럼 밝은 종이색 위에 그린다 (SkillIcon 참고)
const PAPER = "#f4ecd8";
const INK = "#2b2118";
const INK_SOFT = "#7a6a55";

export function buildImageHeight(model: BuildImageModel): number {
  const body = model.sections.reduce((h, s) => h + SECTION_TITLE + Math.ceil(s.entries.length / COLUMNS) * ROW, 0);
  return PAD + HEADER + body + FOOTER + PAD / 2;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    // 그림 하나가 없어도 빌드는 저장된다 — 이름은 글자로 남는다
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** 비율을 지키며 상자 가운데에 */
function drawContained(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, size: number) {
  const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
}

/** 최대 두 줄로 나눈다. 그래도 넘치면 말줄임 */
export function wrapTwoLines(text: string, fits: (s: string) => boolean): string[] {
  if (fits(text)) return [text];
  const words = text.split(" ");
  let first = words[0];
  let i = 1;
  while (i < words.length && fits(`${first} ${words[i]}`)) first += ` ${words[i++]}`;
  let second = words.slice(i).join(" ");
  if (!second) return [first];
  if (!fits(second)) {
    while (second && !fits(`${second}…`)) second = second.slice(0, -1);
    second = `${second.trimEnd()}…`;
  }
  return [first, second];
}

export async function renderBuildImage(model: BuildImageModel): Promise<Blob> {
  const family = getComputedStyle(document.body).fontFamily;
  const allText = [model.name, model.subtitle, ...model.sections.flatMap((s) => [s.name, ...s.entries.map((e) => e.label)])].join("");
  const [portrait, icons] = await Promise.all([
    model.portrait ? loadImage(model.portrait) : null,
    Promise.all(model.sections.map((s) => Promise.all(s.entries.map((e) => loadImage(e.icon))))),
    // 한글 글꼴은 조각으로 나뉘어 있어, 화면에 없던 글자는 미리 불러야 그려진다
    Promise.all([500, 700].map((w) => document.fonts.load(`${w} 30px ${family}`, allText))).catch(() => null),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = buildImageHeight(model);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d context unavailable");
  const text = (s: string, x: number, y: number, size: number, weight: number, color: string) => {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  };

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "middle";

  let y = PAD;
  const portraitSize = 104;
  // 초상화 원본은 둘레가 비어 있어 그만큼 키워 그린다
  if (portrait) drawContained(ctx, portrait, PAD - 20, y - 20, portraitSize + 40);
  const headX = portrait ? PAD + portraitSize + 28 : PAD;
  text(model.name, headX, y + 34, 52, 700, INK);
  text(model.subtitle, headX, y + 84, 30, 500, INK_SOFT);
  y += HEADER;

  model.sections.forEach((section, si) => {
    ctx.fillStyle = section.color;
    ctx.beginPath();
    ctx.arc(PAD + 9, y + 24, 9, 0, Math.PI * 2);
    ctx.fill();
    text(section.name, PAD + 32, y + 25, 28, 700, INK_SOFT);
    y += SECTION_TITLE;

    section.entries.forEach((entry, i) => {
      const x = PAD + (i % COLUMNS) * COL_WIDTH;
      const top = y + Math.floor(i / COLUMNS) * ROW;
      const icon = icons[si][i];
      if (icon) drawContained(ctx, icon, x, top, ICON);
      ctx.font = `500 28px ${family}`;
      const maxWidth = COL_WIDTH - ICON - 36;
      const lines = wrapTwoLines(entry.label, (s) => ctx.measureText(s).width <= maxWidth);
      const mid = top + ICON / 2;
      lines.forEach((line, li) => text(line, x + ICON + 18, mid + (li - (lines.length - 1) / 2) * 34, 28, 500, INK));
    });
    y += Math.ceil(section.entries.length / COLUMNS) * ROW;
  });

  ctx.fillStyle = `${INK_SOFT}55`;
  ctx.fillRect(PAD, y + 14, WIDTH - PAD * 2, 2);
  text(model.url, PAD, y + 56, 28, 700, INK_SOFT);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob returned null"))), "image/png"),
  );
}
