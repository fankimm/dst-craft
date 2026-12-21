import { Wx78CircuitsContent, buildWx78CircuitsMetadata } from "@/components/seo/Wx78CircuitsContent";
import type { Metadata } from "next";

export const metadata: Metadata = buildWx78CircuitsMetadata("en");

export default function Wx78CircuitsPage() {
  return <Wx78CircuitsContent lang="en" />;
}
