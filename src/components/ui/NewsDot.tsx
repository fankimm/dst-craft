import { cn } from "@/lib/utils";

/** 안 본 새 소식이 있다는 점 (#249). 언제 보일지는 `useUnseenNews`. */
export function NewsDot({ label, className }: { label: string; className?: string }) {
  return (
    <span role="img" aria-label={label} className={cn("size-1.5 shrink-0 rounded-full bg-red-500", className)} data-news-dot="" />
  );
}
