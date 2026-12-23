import { infoPageMetadata } from "@/lib/info-metadata";

export const metadata = infoPageMetadata(
  "/privacy",
  "Privacy Policy — dstcraft.com",
  "What dstcraft.com collects when you visit, how cookies and Google AdSense are used, and which third-party services process data.",
);

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
