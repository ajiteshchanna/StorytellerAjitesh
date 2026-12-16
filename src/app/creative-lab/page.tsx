import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";

export const metadata: Metadata = { title: "Works in Progress" };

export default function CreativeLabPage() {
  return <PagePlaceholder title="Works in Progress" route="/creative-lab" />;
}
