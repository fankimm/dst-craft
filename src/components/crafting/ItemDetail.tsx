"use client";

import type { CraftingItem, CraftingStation, CategoryId } from "@/lib/types";
import { TagChip } from "@/components/ui/TagChip";
import { MaterialSlot } from "./MaterialSlot";
import { ItemSlot } from "@/components/ui/ItemSlot";
import { getCategoryById, getCharacterById, getMaterialById, stationImages } from "@/lib/crafting-data";
import { useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { useFavorites } from "@/hooks/use-favorites";
import { t, itemName, itemNameWithYield, itemAltName, itemDesc, categoryName, characterName, stationName, skillName, materialName } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { assetPath, bossThumbPath } from "@/lib/asset-path";
import { usePopularity } from "@/hooks/use-popularity";
import { ViewCount } from "@/components/ui/ViewCount";
import { ShareButton } from "@/components/ui/ShareButton";
import { PrefabIdButton } from "@/components/ui/PrefabIdButton";
import { scrapbookStats } from "@/data/scrapbook-stats";
import { ItemStatsPanel } from "./ItemStatsPanel";
import { bossDropBlueprintItems, bosses } from "@/data/bosses";
import { figureSketchSources, figureSketchId, sketchIcon, sketchName, sculptResultImages, sketchSourceLabel } from "@/data/sketches";

// Higher-tier stations that can also craft items of the base station
const stationUpgrades: Partial<Record<CraftingStation, CraftingStation[]>> = {
  science_1: ["science_2"],
  magic_1: ["magic_2"],
};

interface ItemDetailProps {
  item: CraftingItem | null;
  onMaterialClick?: (materialId: string) => void;
  onCategoryClick?: (categoryId: CategoryId) => void;
  onCharacterClick?: (characterId: string) => void;
  onStationClick?: (stationLabel: string, station?: string) => void;
  onBlueprintClick?: (itemId: string) => void;
  onSkillClick?: (skillId: string) => void;
  /** 상세 패널 안에서 다른 제작 아이템으로 이동 (예: 제작 가능한 도면) */
  onItemClick?: (itemId: string) => void;
}

export function ItemDetail({ item, onMaterialClick, onCategoryClick, onCharacterClick, onStationClick, onBlueprintClick, onSkillClick, onItemClick }: ItemDetailProps) {
  const [imgError, setImgError] = useState(false);
  const { resolvedLocale } = useSettings();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { getClicks } = usePopularity();
  const clicks = item ? getClicks(item.id) : 0;

  if (!item) {
    return (
      <div className="flex items-center justify-center py-6 text-muted-foreground text-sm">
        {t(resolvedLocale, "selectItem")}
      </div>
    );
  }

  // 도예가의 돌림판 조각상: 필요 도면 + 입수처, 조각 재료별 결과물
  const sketchSources = figureSketchSources[item.id];
  const sketchId = figureSketchId(item.id);
  const sculptResults = item.materials.some((m) => m.materialId === "sculpting_material")
    ? sculptResultImages(item.id)
    : [];

  return (
    <div className="flex gap-4 p-4">
      {/* Item image */}
      <div className="flex items-start justify-center shrink-0">
        <div className="flex items-center justify-center size-16 rounded-md border border-input bg-surface">
          {imgError ? (
            <span className="text-xs text-muted-foreground text-center px-1">
              {itemName(item, resolvedLocale)}
            </span>
          ) : (
            <img
              src={assetPath(`/images/game-items/${item.image}`)}
              alt={itemName(item, resolvedLocale)}
              className="size-14 object-contain"
              onError={() => setImgError(true)}
              loading="lazy"
            />
          )}
        </div>
      </div>

      {/* Item info */}
      <div className="flex-1 min-w-0 space-y-2">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-foreground">
              {itemNameWithYield(item, resolvedLocale)}
            </h3>
            <button
              onClick={() => toggleFavorite(item.id)}
              className="p-0.5 rounded-full transition-colors shrink-0"
              aria-label="favorite"
            >
              <img src={assetPath("/images/ui/health.webp")} alt="" className={cn("size-4", !isFavorite(item.id) && "opacity-30 grayscale")} loading="lazy" />
            </button>
            <ShareButton
              url={`/?cat=${item.category[0] || "tools"}&item=${item.id}`}
              kind="item"
              toastMessage={resolvedLocale === "ko" ? "링크가 복사되었습니다" : "Link copied"}
            />
          </div>
          {itemAltName(item, resolvedLocale) && (
            <p className="text-xs text-muted-foreground">
              {itemAltName(item, resolvedLocale)}
            </p>
          )}
          <PrefabIdButton id={item.id} locale={resolvedLocale} />
          <ViewCount clicks={clicks} />
        </div>

        <p className="text-xs text-dim leading-relaxed line-clamp-2">
          {itemDesc(item, resolvedLocale)}
        </p>

        {/* Badges: station, character, categories */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Station badges (hidden for character-only items since character badge conveys this) */}
          {!item.characterOnly && [item.station, ...(stationUpgrades[item.station] ?? [])].map((station) => {
            const label = stationName(station, resolvedLocale);
            return (
              <TagChip
                key={station}
                label={label}
                icon={stationImages[station] ?? undefined}
                onClick={onStationClick ? () => onStationClick(label, station) : undefined}
              />
            );
          })}
          {/* Character badge (clickable) */}
          {item.characterOnly && (() => {
            const char = getCharacterById(item.characterOnly);
            return (
              <TagChip
                label={char ? characterName(char, resolvedLocale) : item.characterOnly}
                icon={char ? `category-icons/characters/${char.portrait}.webp` : undefined}
                onClick={onCharacterClick ? () => onCharacterClick(item.characterOnly!) : undefined}
                className="border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50"
              />
            );
          })()}
          {/* Category badges (exclude "character" when characterOnly is set) */}
          {item.category
            .filter((catId) => !(item.characterOnly && catId === "character"))
            .filter((catId) => catId !== item.station)
            .map((catId) => {
              const cat = getCategoryById(catId);
              if (!cat) return null;
              return (
                <TagChip
                  key={catId}
                  label={categoryName(cat, resolvedLocale)}
                  icon={`category-icons/${catId}.webp`}
                  onClick={onCategoryClick ? () => onCategoryClick(catId) : undefined}
                  className="text-muted-foreground"
                />
              );
            })}
          {/* Skill badge */}
          {item.builderSkill && (
            <TagChip
              label={resolvedLocale === "ko"
                ? `${skillName(item.builderSkill, resolvedLocale)} 스킬 필요`
                : `${skillName(item.builderSkill, resolvedLocale)} Skill Required`}
              icon={`skill-icons/${item.builderSkill}.png`}
              onClick={onSkillClick ? () => onSkillClick(item.builderSkill!) : undefined}
              className="border-[#dab74e] bg-[#dab74e] text-black dark:border-[#dab74e] dark:bg-[#dab74e] dark:text-black"
            />
          )}
          {/* Sketch badge — 조각상은 블루프린트 대신 도면(sketch)으로 해금. 입수처는 아래 도면 블록에 */}
          {item.blueprint && !item.characterOnly && sketchSources && (
            <TagChip
              label={t(resolvedLocale, "sketch_required")}
              icon={`game-items/${sketchIcon(sketchId)}`}
              className="border-[#3975ce] bg-[#3975ce] text-white dark:border-[#3975ce] dark:bg-[#3975ce] dark:text-white"
            />
          )}
          {/* Blueprint badge */}
          {item.blueprint && !item.characterOnly && !sketchSources && (() => {
            const isBossBlueprint = bossDropBlueprintItems.has(item.id);
            return (
              <div className="flex flex-col items-center">
                <TagChip
                  label={t(resolvedLocale, "blueprint_required")}
                  icon="game-items/blueprint.png"
                  onClick={isBossBlueprint && onBlueprintClick ? () => onBlueprintClick(item.id) : undefined}
                  className="border-[#3975ce] bg-[#3975ce] text-white dark:border-[#3975ce] dark:bg-[#3975ce] dark:text-white"
                />
                {isBossBlueprint && onBlueprintClick && (
                  <span className="w-3/4 border-b-2 border-dotted border-[#3975ce]/60 mt-0.5" />
                )}
              </div>
            );
          })()}
        </div>

        {/* Stats */}
        {scrapbookStats[item.id] && (
          <ItemStatsPanel
            itemId={item.id}
            stats={scrapbookStats[item.id]}
            locale={resolvedLocale}
          />
        )}

        {/* Materials */}
        <div className="flex flex-wrap gap-4 pt-1">
          {[...item.materials, ...(item.constructionMaterials ?? [])].map((mat) => (
            <MaterialSlot
              key={mat.materialId}
              materialId={mat.materialId}
              quantity={mat.quantity}
              onMaterialClick={onMaterialClick}
            />
          ))}
          {/* Health cost — displayed as a material-style slot */}
          {item.healthCost && (
            <ItemSlot
              iconPath="/images/ui/health.webp"
              label={t(resolvedLocale, "health_cost")}
              badge={`-${item.healthCost}`}
            />
          )}
          {item.sanityCost && (
            <ItemSlot
              iconPath="/images/ui/sanity.webp"
              label={t(resolvedLocale, "sanity_cost")}
              badge={`-${item.sanityCost}`}
            />
          )}
        </div>

        {/* Sculpting: 돌림판에 올린 재료(대리석/석재/달 파편)에 따라 다른 조각상이 나온다 */}
        {sculptResults.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] text-muted-foreground">{t(resolvedLocale, "sculpt_results")}</p>
            <div className="flex flex-wrap gap-4">
              {sculptResults.map(({ materialId, image }) => {
                const mat = getMaterialById(materialId);
                return (
                  <ItemSlot
                    key={materialId}
                    icon={image}
                    label={mat ? materialName(mat, resolvedLocale) : materialId}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Sketch: 필요 도면 + 입수처 (보스 → 보스탭 전리품 검색, 제작 도면 → 그 아이템 상세) */}
        {sketchSources && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] text-muted-foreground">{t(resolvedLocale, "sketch_source")}</p>
            <div className="flex items-start gap-3 flex-wrap">
              <ItemSlot icon={sketchIcon(sketchId)} label={sketchName(sketchId, resolvedLocale)} />
              <div className="flex flex-wrap gap-2 pt-1.5">
                {sketchSources.map((src, i) => {
                  if (src.kind === "boss") {
                    const boss = bosses.find((b) => b.id === src.bossId);
                    const img = boss ? (Array.isArray(boss.image) ? boss.image[0] : boss.image) : null;
                    return (
                      <TagChip
                        key={i}
                        label={boss ? (resolvedLocale === "ko" ? boss.nameKo : boss.name) : src.bossId}
                        icon={img ? bossThumbPath(`/images/bosses/${img}`).replace(/^\/images\//, "") : undefined}
                        onClick={boss && onBlueprintClick ? () => onBlueprintClick(sketchId) : undefined}
                      />
                    );
                  }
                  if (src.kind === "craft") {
                    return (
                      <TagChip
                        key={i}
                        label={sketchName(sketchId, resolvedLocale)}
                        icon={`game-items/${sketchIcon(sketchId)}`}
                        onClick={onItemClick ? () => onItemClick(src.itemId) : undefined}
                      />
                    );
                  }
                  return (
                    <TagChip
                      key={i}
                      label={sketchSourceLabel(src, resolvedLocale)}
                      icon={src.kind === "pigking_trinket" ? `game-items/${src.trinket}.png` : undefined}
                      className="text-muted-foreground"
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
