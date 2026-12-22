import { SupportPill } from "@/components/ui/SupportPill";
import { FooterLegalLinks } from "@/components/ui/FooterLegalLinks";

export function Footer() {
  return (
    <footer className="mt-auto flex flex-col items-center px-4 text-xs text-muted-foreground/60 border-t border-border/50">
      <SupportPill />

      <FooterLegalLinks />

      {/* SEO internal links — hidden from users, visible to crawlers */}
      <nav className="sr-only" aria-hidden="true">
        <a href="/browse">Browse All Items</a>
        <a href="/cookpot">Cookpot Simulator</a>
        <a href="/ko/browse">전체 둘러보기</a>
        <a href="/ko/cookpot">요리솥 시뮬레이터</a>
      </nav>
    </footer>
  );
}
