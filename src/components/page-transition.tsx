import { ViewTransition, type ReactNode } from "react";

// Wraps a page's content so navigating between pages cross-fades. The
// animation itself is CSS (see ::view-transition rules in globals.css), is
// skipped by browsers without the View Transitions API, and is switched off
// under prefers-reduced-motion. It goes in each page, not the layout, because
// layouts persist across navigations and never enter or exit.
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
