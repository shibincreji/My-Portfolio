import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";
import { Placeholder } from "@/components/placeholder";
import { DraftOnly, Todo } from "@/components/todo";
import { textLink } from "@/lib/ui";

// Styles for the HTML that MDX case studies produce, plus the components
// every case study can use without importing them (<Todo>, <Placeholder>,
// <DraftOnly>).
// Next.js requires this file for MDX in the App Router.

function slugify(children: ReactNode): string | undefined {
  if (typeof children !== "string") return undefined;
  return children
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const components = {
  h2: ({ children }) => (
    <h2
      id={slugify(children)}
      className="mt-16 scroll-mt-24 border-t border-line pt-10 text-2xl font-semibold tracking-tight first:mt-0 first:border-0 first:pt-0 sm:text-3xl"
    >
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      id={slugify(children)}
      className="mt-10 scroll-mt-24 text-lg font-semibold tracking-tight"
    >
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="mt-5 leading-relaxed">{children}</p>,
  ul: ({ children }) => (
    <ul className="mt-5 flex list-disc flex-col gap-2.5 pl-5 marker:text-muted">
      {children}
    </ul>
  ),
  li: ({ children }) => <li className="pl-1 leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  code: ({ children }) => (
    <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.875em]">
      {children}
    </code>
  ),
  a: ({ href, children }) => (
    <a href={href} className={textLink}>
      {children}
    </a>
  ),
  Todo,
  Placeholder,
  DraftOnly,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
