import { infoPageMetadata } from "@/lib/info-metadata";

export const metadata = infoPageMetadata(
  "/about",
  "About dstcraft.com — Unofficial Don't Starve Together Guide",
  "Who makes dstcraft.com, what the site does, and where its Don't Starve Together data comes from: crafting recipes, cooking conditions and item stats extracted from the game's own files.",
);

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
