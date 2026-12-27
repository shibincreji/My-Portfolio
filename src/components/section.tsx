import type { ReactNode } from "react";
import { container } from "@/lib/ui";
import { Reveal } from "./reveal";

// A home page section: number and heading in a narrow left column on wide
// screens, content on the right. Stacks on small screens.
export function Section({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-t border-line py-20 sm:py-28"
    >
      <div
        className={`${container} grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12`}
      >
        <Reveal>
          <p className="label text-muted" aria-hidden="true">
            {number}
          </p>
          <h2
            id={`${id}-title`}
            className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {title}
          </h2>
        </Reveal>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
