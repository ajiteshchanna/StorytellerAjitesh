import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";

export const metadata: Metadata = { title: "The Storyteller" };

export default function AboutPage() {
  return <PagePlaceholder title="The Storyteller" route="/about" />;
}
