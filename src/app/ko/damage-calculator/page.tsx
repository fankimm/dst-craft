import { DamageCalculatorContent, buildDamageCalculatorMetadata } from "@/components/seo/DamageCalculatorContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildDamageCalculatorMetadata("ko");

export default function DamageCalculatorPageKo() {
  return <DamageCalculatorContent lang="ko" />;
}
