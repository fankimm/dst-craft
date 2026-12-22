import { GearCompareContent, buildGearCompareMetadata } from "@/components/seo/GearCompareContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildGearCompareMetadata("armor", "ko");

export default function ArmorPageKo() {
  return <GearCompareContent kind="armor" lang="ko" />;
}
