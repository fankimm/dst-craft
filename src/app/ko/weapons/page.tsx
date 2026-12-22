import { GearCompareContent, buildGearCompareMetadata } from "@/components/seo/GearCompareContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildGearCompareMetadata("weapons", "ko");

export default function WeaponsPageKo() {
  return <GearCompareContent kind="weapons" lang="ko" />;
}
