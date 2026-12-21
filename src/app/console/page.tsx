import { ConsoleContent, buildConsoleMetadata } from "@/components/seo/ConsoleContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildConsoleMetadata("en");

export default function ConsolePage() {
  return <ConsoleContent lang="en" />;
}
