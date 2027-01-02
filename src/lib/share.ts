import { trackEvent } from "./analytics";

/** 공유 종류 — 서버(`bun-api` eventHandler의 SHARE_KINDS)와 같은 목록이어야 한다. */
export type ShareKind = "item" | "recipe" | "trainer" | "skill";

/**
 * 공유 링크를 클립보드에 복사하고 공유 횟수를 센다 (#224).
 * 공유 버튼은 전부 이 함수를 거친다 — 따로 복사 코드를 쓰면 계측에서 빠진다.
 */
export async function copyShareLink(fullUrl: string, kind: ShareKind, toastMessage: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(fullUrl);
  } catch {
    // 클립보드 API가 막힌 브라우저용
    const ta = document.createElement("textarea");
    ta.value = fullUrl;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
  trackEvent("share", false, kind);
  // AppShell이 받아 토스트로 띄운다
  window.dispatchEvent(new CustomEvent("dst-toast", { detail: toastMessage }));
}

const SKILL_PATH_RE = /^\/(?:ko\/)?skill-tree\/([^/]+)\/?$/;

/**
 * 스킬 빌드 공유 주소 (#224). 캐릭터 페이지 경로를 쓴다 — 붙여넣었을 때 미리보기에
 * 그 캐릭터의 제목·이미지가 뜬다(정적 export라 쿼리로는 미리보기가 안 바뀐다).
 * 그 페이지의 `SharedBuildRedirect`가 시뮬레이터로 넘긴다.
 */
export function skillSharePath(charId: string, locale: string, query: URLSearchParams): string {
  const prefix = locale === "ko" ? "/ko" : "";
  const qs = query.toString();
  return `${prefix}/skill-tree/${charId}${qs ? `?${qs}` : ""}`;
}

/** 공유 주소에서 캐릭터를 읽는다. 새 형식(경로)과 옛 형식(`?char=`) 둘 다 받는다. */
export function skillShareChar(url: URL): string | null {
  return url.searchParams.get("char") ?? url.pathname.match(SKILL_PATH_RE)?.[1] ?? null;
}

/**
 * 그림 파일을 내보낸다 (#250). 파일 공유가 되는 손가락 기기는 공유 시트(사진첩 저장·메신저),
 * 그 밖에는 다운로드. 데스크톱 크롬도 `canShare`가 참이지만 거기선 파일로 받는 쪽이 자연스럽다.
 */
export async function shareOrDownloadImage(blob: Blob, filename: string): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], filename, { type: blob.type });
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
      // 그 밖의 실패(사용자 동작 만료 등)는 다운로드로
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 바로 해제하면 사파리에서 다운로드가 끊긴다
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return "downloaded";
}
