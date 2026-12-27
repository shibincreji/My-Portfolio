"use client";

import type { ReactNode } from "react";
import * as m from "motion/react-m";

// Fades and lifts its children into place the first time they scroll into
// view. Runs once. With reduced motion or without JavaScript, CSS in
// globals.css and a <noscript> rule in the layout keep the content visible.
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <m.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </m.div>
  );
}
