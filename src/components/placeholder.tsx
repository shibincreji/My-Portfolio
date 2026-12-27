import { showDrafts } from "@/lib/drafts";

// A clearly labelled stand-in for a visual Shibin still needs to supply.
// Never replace this with a mocked-up screenshot of a real product. Like
// <Todo>, it is drawn only when running locally.
export function Placeholder({
  title,
  note,
}: {
  title: string;
  note: string;
}) {
  if (!showDrafts) return null;
  return (
    <figure className="my-8">
      <div
        role="img"
        aria-label={`Placeholder: ${title}`}
        className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface px-6 text-center"
      >
        <span className="label text-muted">Placeholder</span>
        <span className="font-medium">{title}</span>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted">
        {note}
      </figcaption>
    </figure>
  );
}
