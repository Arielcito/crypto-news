import Link from "next/link";
import { BookOpen } from "lucide-react";

import { relatedGuideFor } from "@/lib/related-guide";

/** Recuadro con la guía evergreen más relacionada con la nota. */
export function RelatedGuide({ title, content }: { title: string; content: string }) {
  const guide = relatedGuideFor(title, content);
  if (!guide) return null;
  return (
    <aside className="not-prose my-8 rounded-xl border bg-muted/40 p-5">
      <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <BookOpen aria-hidden className="h-4 w-4" />
        Guía relacionada
      </p>
      <Link href={`/guias/${guide.slug}`} className="text-lg font-semibold no-underline hover:text-primary">
        {guide.title}
      </Link>
      <p className="mt-1 text-sm text-muted-foreground">{guide.description}</p>
    </aside>
  );
}
