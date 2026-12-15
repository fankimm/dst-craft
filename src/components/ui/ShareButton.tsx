"use client";

import { useCallback } from "react";
import { Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { copyShareLink, type ShareKind } from "@/lib/share";

interface ShareButtonProps {
  url: string;
  /** 무엇을 공유하는지 — 종류별 공유 횟수 집계에 쓴다 */
  kind: ShareKind;
  toastMessage?: string;
  className?: string;
  /** 아이콘 옆 텍스트 (없으면 아이콘만) */
  label?: string;
}

/** 딥링크를 클립보드에 복사하고 토스트를 띄운다. 복사·계측은 `copyShareLink`가 한다. */
export function ShareButton({ url, kind, toastMessage = "링크가 복사되었습니다", className, label }: ShareButtonProps) {
  const handleShare = useCallback(
    () => copyShareLink(`${window.location.origin}${url}`, kind, toastMessage),
    [url, kind, toastMessage],
  );

  return (
    <button
      onClick={handleShare}
      className={cn("p-0.5 rounded-full transition-colors shrink-0 text-muted-foreground hover:text-foreground", className)}
      aria-label={label ?? "share"}
    >
      <Link2 className="size-4" />
      {label}
    </button>
  );
}
