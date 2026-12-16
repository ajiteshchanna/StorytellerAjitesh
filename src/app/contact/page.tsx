import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/ui/PagePlaceholder";

export const metadata: Metadata = { title: "Connect" };

export default function ContactPage() {
  return <PagePlaceholder title="Connect" route="/contact" />;
}
