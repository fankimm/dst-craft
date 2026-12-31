import { UpdatesContent, buildUpdatesMetadata } from "@/components/seo/UpdatesContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildUpdatesMetadata("ko");

export default function UpdatesPageKo() {
  return <UpdatesContent lang="ko" />;
}
