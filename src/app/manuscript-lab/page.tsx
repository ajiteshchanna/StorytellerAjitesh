/* Phase 2 prototype of the pen animation. Development only. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManuscriptLab } from "./ManuscriptLab";

export const metadata: Metadata = { title: "Manuscript lab", robots: { index: false } };

export default function ManuscriptLabPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ManuscriptLab />;
}
