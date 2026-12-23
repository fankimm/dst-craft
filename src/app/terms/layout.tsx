import { infoPageMetadata } from "@/lib/info-metadata";

export const metadata = infoPageMetadata(
  "/terms",
  "Terms of Service — dstcraft.com",
  "Terms for using dstcraft.com, an unofficial, non-commercial Don't Starve Together fan guide: copyright, accuracy of information and user responsibilities.",
);

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
