"use client";

import { useEffect } from "react";

/**
 * 스킬 빌드 공유 링크(`/skill-tree/<캐릭터>?b=…`)로 들어오면 그 빌드가 적용된
 * 시뮬레이터로 넘긴다 (#224). 빌드 파라미터가 없으면 아무것도 하지 않는다.
 */
export function SharedBuildRedirect({ charId }: { charId: string }) {
  useEffect(() => {
    const src = new URLSearchParams(window.location.search);
    if (!src.get("b") && !src.get("c")) return;
    const q = new URLSearchParams({ tab: "skills", char: charId });
    for (const key of ["b", "c", "u"]) {
      const v = src.get(key);
      if (v) q.set(key, v);
    }
    window.location.replace(`/?${q.toString()}`);
  }, [charId]);
  return null;
}
