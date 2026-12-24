import { EventPageContent, buildEventMetadata } from "@/components/seo/EventContent";
import { gameEvents } from "@/lib/game-events";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return gameEvents.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return buildEventMetadata((await params).slug, "ko");
}

export default async function EventPageKo({ params }: Props) {
  return <EventPageContent slug={(await params).slug} lang="ko" />;
}
