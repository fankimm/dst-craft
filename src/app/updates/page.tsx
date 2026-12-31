import { UpdatesContent, buildUpdatesMetadata } from "@/components/seo/UpdatesContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildUpdatesMetadata("en");

export default function UpdatesPage() {
  return <UpdatesContent lang="en" />;
}
