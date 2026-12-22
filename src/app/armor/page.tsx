import { GearCompareContent, buildGearCompareMetadata } from "@/components/seo/GearCompareContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildGearCompareMetadata("armor", "en");

export default function ArmorPage() {
  return <GearCompareContent kind="armor" lang="en" />;
}
