import { ConsoleContent, buildConsoleMetadata } from "@/components/seo/ConsoleContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildConsoleMetadata("ko");

export default function ConsolePageKo() {
  return <ConsoleContent lang="ko" />;
}
