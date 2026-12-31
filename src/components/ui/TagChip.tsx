import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { assetPath } from "@/lib/asset-path";

interface TagChipProps {
  label: string;
  /** Image path relative to /images/ (e.g. "game-items/ice.png") */
  icon?: string;
  onClick?: () => void;
  onRemove?: () => void;
  /** 고르는 칩일 때 — 켜짐 여부를 색과 aria-pressed로 알린다 */
  pressed?: boolean;
  className?: string;
}

export function TagChip({ label, icon, onClick, onRemove, pressed, className }: TagChipProps) {
  const inner = (
    <>
      {icon && (
        <img
          src={assetPath(`/images/${icon}`)}
          alt=""
          className="size-4 object-contain shrink-0"
          loading="lazy"
        />
      )}
      {label}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-0.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <X className="size-3" />
        </button>
      )}
    </>
  );

  const base = cn(
    "inline-flex items-center gap-1 rounded-full border border-border bg-surface pr-2.5 py-1 text-xs font-medium h-7 transition-colors",
    icon ? "pl-1.5" : "pl-2.5",
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        aria-pressed={pressed}
        className={cn(base, "cursor-pointer hover:bg-surface-hover", pressed && "border-primary bg-primary/10 text-foreground", className)}
      >
        {inner}
      </button>
    );
  }

  return <span className={cn(base, className)}>{inner}</span>;
}
