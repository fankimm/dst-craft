import { EventsListContent, buildEventsMetadata } from "@/components/seo/EventContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildEventsMetadata("ko");

export default function EventsPageKo() {
  return <EventsListContent lang="ko" />;
}
