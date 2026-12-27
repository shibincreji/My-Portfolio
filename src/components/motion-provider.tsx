"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";

const loadFeatures = () =>
  import("@/lib/motion-features").then((mod) => mod.default);

// LazyMotion keeps the first load small: components use the slim `m` element
// and the animation features arrive in a separate chunk after hydration.
// reducedMotion="user" follows the visitor's system setting.
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
