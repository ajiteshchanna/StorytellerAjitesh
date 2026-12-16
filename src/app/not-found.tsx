import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-container py-16">
      <h1 className="text-5xl text-ink">This page is missing from the manuscript.</h1>
      <Link href="/" className="mt-6 inline-block text-ink underline underline-offset-4">
        Return home
      </Link>
    </section>
  );
}
