import { GearCompareContent, buildGearCompareMetadata } from "@/components/seo/GearCompareContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildGearCompareMetadata("weapons", "en");

export default function WeaponsPage() {
  return <GearCompareContent kind="weapons" lang="en" />;
}
