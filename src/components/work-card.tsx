import Link from "next/link";
import type { CaseStudy } from "@/content/work";
import { ArrowRightIcon } from "./icons";
import { TiltCard } from "./tilt-card";

export function WorkCard({
  study,
  className = "",
}: {
  study: CaseStudy;
  className?: string;
}) {
  return (
    <TiltCard className={`h-full ${className}`}>
      <Link
        href={`/work/${study.slug}`}
        className="group flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition-colors duration-150 hover:border-line-strong sm:p-8"
      >
        <p className="label text-muted">{study.kind}</p>
        <h3 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
          {study.title}
        </h3>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          {study.summary}
        </p>
        <p className="mt-5 font-mono text-xs leading-relaxed text-muted">
          {study.stack.join(" / ")}
        </p>
        <p className="mt-auto flex items-center gap-2 pt-8 text-sm font-medium text-accent">
          Read case study
          <ArrowRightIcon className="transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
        </p>
      </Link>
    </TiltCard>
  );
}
