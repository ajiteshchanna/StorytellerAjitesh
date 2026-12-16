import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";

export const metadata: Metadata = { title: "The Journey" };

export default function JourneyPage() {
  return <PagePlaceholder title="The Journey" route="/journey" />;
}
