import type { ReactNode } from "react";
import { showDrafts } from "@/lib/drafts";

// A marker for content that is still missing. Honest-content rule: when a
// fact has not been supplied, leave a TODO instead of inventing one. It is
// drawn only when running locally (see src/lib/drafts.ts); visitors never
// see it. Search the codebase for "<Todo" to list everything outstanding.
export function Todo({ children }: { children: ReactNode }) {
  if (!showDrafts) return null;
  return (
    <div
      data-todo
      className="my-6 flex gap-3 rounded-md border border-dashed border-accent px-4 py-3 text-sm leading-relaxed"
    >
      <span className="label shrink-0 pt-0.5 font-medium text-accent">Todo</span>
      <span className="text-muted">{children}</span>
    </div>
  );
}

// Wraps a whole section that has nothing to show yet, heading included, so
// the public page does not end on an empty heading.
export function DraftOnly({ children }: { children: ReactNode }) {
  if (!showDrafts) return null;
  return <>{children}</>;
}
