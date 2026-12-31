import { DamageCalculatorContent, buildDamageCalculatorMetadata } from "@/components/seo/DamageCalculatorContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildDamageCalculatorMetadata("en");

export default function DamageCalculatorPage() {
  return <DamageCalculatorContent lang="en" />;
}
