"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { LockCondition } from "@/data/skill-trees/types";
import type { Locale } from "@/lib/i18n";
import { lockLabel } from "@/lib/skill-tree-text";

interface Props {
  lockId?: string;
  lockType: LockCondition;
  isSatisfied: boolean;
  locale: Locale;
  onToggle?: () => void;
}

interface PillProps {
  lockId?: string;
  lockType: LockCondition;
  isSatisfied: boolean;
  locale: Locale;
  onToggle?: () => void;
}

export function LockConditionPill({ lockId, lockType, isSatisfied, locale, onToggle }: PillProps) {
  const isManual = lockType.type === "manual" || lockType.type === "boss_kill";
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border",
        isSatisfied
          ? "border-green-500/40 text-green-600 dark:text-green-400 bg-green-500/5"
          : "border-border text-muted-foreground bg-surface",
        isManual && "cursor-pointer hover:border-ring transition-colors",
      )}
      onClick={isManual && onToggle ? (e) => { e.stopPropagation(); onToggle(); } : undefined}
      role={isManual ? "button" : undefined}
    >
      <Image
        src={isSatisfied ? "/images/ui/skill_unlock_large.webp" : "/images/ui/skill_lock_large.webp"}
        alt=""
        width={14}
        height={14}
        className="size-3.5 shrink-0"
      />
      {lockLabel(lockType, locale, lockId)}
    </div>
  );
}

export function SkillLockIndicator({ lockId, lockType, isSatisfied, locale, onToggle }: Props) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5">
      <div className="flex-1 h-px bg-border" />
      <LockConditionPill lockId={lockId} lockType={lockType} isSatisfied={isSatisfied} locale={locale} onToggle={onToggle} />
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}
