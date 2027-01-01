"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { Share, X } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";
import {
  markInstallCardDone, markInstallCardShown, useInstallPrompt, visitAndCheckCard,
} from "@/hooks/use-install-prompt";
import { trackItemClick } from "@/lib/analytics";
import { t } from "@/lib/i18n";

/**
 * 다른 날 다시 온 사람에게 뜨는 한 줄 설치 카드 (#248). 언제 뜨는지는 `src/lib/install-card.ts`.
 * 안드로이드·데스크톱 크롬 계열은 설치 창을 바로 띄우고, iOS는 방법을 글로 알려 준다.
 * 설치할 방법이 없는 브라우저(파이어폭스, 앱 속 브라우저)에서는 뜨지 않는다.
 */
export function InstallCard() {
  const { resolvedLocale } = useSettings();
  const { isPwa, isIos, inApp, canPrompt, install } = useInstallPrompt();
  const [due, setDue] = useState(false);

  useEffect(() => { setDue(visitAndCheckCard()); }, []);

  const show = due && !isPwa && !inApp && (canPrompt || isIos);

  useEffect(() => {
    if (!show) return;
    markInstallCardShown();
    trackItemClick("pwa:card-show");
  }, [show]);

  if (!show) return null;

  const close = () => {
    markInstallCardDone();
    setDue(false);
    trackItemClick("pwa:card-dismiss");
  };
  const onInstall = async () => {
    trackItemClick("pwa:card-install");
    // 설치 창에서 취소해도 다시 권하지 않는다
    markInstallCardDone();
    const accepted = await install();
    setDue(false);
    if (accepted) trackItemClick("pwa:card-installed");
  };

  return createPortal(
    <div
      // z-30: 후원 버튼과 같은 층 — 상세 시트(z-40/50)가 열리면 그 아래로 들어간다
      className="fixed inset-x-0 z-30 flex justify-center pointer-events-none"
      // 후원 버튼(높이 약 30px) 위, 하단 앵커 광고 위 (#195)
      style={{ bottom: "calc(var(--ad-anchor-h, 0px) + env(safe-area-inset-bottom, 0px) + 56px)" }}
      data-install-card=""
    >
      <div className="pointer-events-auto mx-4 flex max-w-md items-center gap-2.5 rounded-xl border border-border/70 bg-surface/95 p-2.5 text-xs leading-relaxed text-foreground/90 shadow-lg shadow-black/20 backdrop-blur-sm animate-in fade-in duration-200">
        <Image src="/icons/icon-192.png" alt="" width={32} height={32} className="size-8 shrink-0 rounded-lg" />
        <span className="flex-1 break-keep">
          {canPrompt ? t(resolvedLocale, "install_card_text") : (
            <>
              <Share className="mr-1 inline size-3.5 align-text-bottom" />
              {t(resolvedLocale, "install_card_ios")}
            </>
          )}
        </span>
        {canPrompt && (
          <button
            onClick={onInstall}
            className="shrink-0 rounded-md bg-foreground px-3 py-1.5 font-medium text-background transition-colors hover:bg-foreground/90"
          >
            {t(resolvedLocale, "pwa_install_button")}
          </button>
        )}
        <button
          onClick={close}
          aria-label={t(resolvedLocale, "notice_dismiss")}
          className="shrink-0 rounded p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>,
    document.body,
  );
}
