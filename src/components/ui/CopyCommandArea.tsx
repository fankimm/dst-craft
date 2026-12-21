"use client";

import { useCallback, type MouseEvent, type ReactNode } from "react";

/**
 * 안쪽 버튼을 누르면 콘솔 명령을 복사하는 영역 (#229).
 * 소환 코드가 천 개가 넘어 버튼마다 클라이언트 컴포넌트를 두지 않고 여기서 한 번에 받는다.
 * - `<button data-copy="c_save()">` — 그 값을 복사
 * - 조상에 `data-copy-template='c_give("%s")'`가 있으면 버튼 글자(id)를 끼워 복사
 * 복사되면 1.5초 동안 버튼에 `data-copied`가 붙는다.
 */
export function CopyCommandArea({ className, children }: { className?: string; children: ReactNode }) {
  const onClick = useCallback((e: MouseEvent<HTMLDivElement>) => {
    const button = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!button) return;
    const template = button.closest<HTMLElement>("[data-copy-template]")?.dataset.copyTemplate;
    const text = button.dataset.copy ?? template?.replace("%s", button.textContent ?? "");
    if (!text) return;
    navigator.clipboard.writeText(text).then(
      () => {
        button.dataset.copied = "";
        setTimeout(() => delete button.dataset.copied, 1500);
      },
      () => {},
    );
  }, []);
  return (
    <div className={className} onClick={onClick}>
      {children}
    </div>
  );
}
