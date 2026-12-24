import { EventsListContent, buildEventsMetadata } from "@/components/seo/EventContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildEventsMetadata("en");

export default function EventsPage() {
  return <EventsListContent lang="en" />;
}
