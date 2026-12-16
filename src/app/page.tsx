import { PagePlaceholder } from "@/components/ui/PagePlaceholder";
import { site } from "@/content/site";

export default function HomePage() {
  return (
    <PagePlaceholder title={site.name} route="/">
      <p className="mt-2 font-serif text-2xl italic">{site.tagline}</p>
    </PagePlaceholder>
  );
}
