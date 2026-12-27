import type { ReactNode } from "react";

// A visible marker for content that is still missing. Honest-content rule:
// when a fact has not been supplied, show a TODO instead of inventing one.
// Search the codebase for "<Todo" to list everything outstanding.
export function Todo({ children }: { children: ReactNode }) {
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
