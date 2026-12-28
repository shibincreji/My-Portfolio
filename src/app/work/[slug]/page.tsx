import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
} from "@/components/icons";
import { PageTransition } from "@/components/page-transition";
import { ogImage, site } from "@/content/site";
import { caseStudies, getCaseStudy } from "@/content/work";
import { caseStudyContent } from "@/content/work/content";
import { container, textLink } from "@/lib/ui";

// Static export: every case study page is generated at build time and any
// other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: {
      type: "article",
      siteName: site.name,
      title: study.title,
      description: study.summary,
      url: `/work/${study.slug}`,
      locale: "en_IN",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: study.title,
      description: study.summary,
      images: [ogImage],
    },
  };
}

export default async function CaseStudyPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  const Content = caseStudyContent[slug];
  if (!study || !Content) notFound();

  const index = caseStudies.indexOf(study);
  const next = caseStudies[(index + 1) % caseStudies.length];

  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <article className={`${container} py-12 sm:py-20`}>
          <div className="mx-auto max-w-3xl">
            <Link
              href="/#work"
              className="-ml-1 inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm text-muted transition-colors duration-150 hover:text-fg"
            >
              <ArrowLeftIcon />
              All work
            </Link>

            <header className="mt-6">
              <p className="label text-accent">{study.kind}</p>
              <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
                {study.title}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-muted sm:text-xl">
                {study.summary}
              </p>
              <p className="mt-6 font-mono text-xs leading-relaxed text-muted">
                <span className="sr-only">Stack: </span>
                {study.stack.join(" / ")}
              </p>
              {study.repo || study.post ? (
                // Side by side where there is room; on a phone the second
                // link drops below the first.
                <p className="mt-4 flex flex-wrap gap-x-8">
                  {study.repo ? (
                    <a
                      href={study.repo}
                      className={`${textLink} inline-flex min-h-11 items-center gap-2 text-sm`}
                    >
                      View the code on GitHub
                      <ArrowUpRightIcon />
                    </a>
                  ) : null}
                  {study.post ? (
                    <a
                      href={study.post}
                      className={`${textLink} inline-flex min-h-11 items-center gap-2 text-sm`}
                    >
                      Read the story behind it
                      <ArrowUpRightIcon />
                    </a>
                  ) : null}
                </p>
              ) : null}
            </header>

            <div className="mt-14">
              <Content />
            </div>

            <nav
              aria-label="More work"
              className="mt-20 border-t border-line pt-8"
            >
              <p className="label text-muted">Next case study</p>
              <Link
                href={`/work/${next.slug}`}
                className="group mt-2 inline-flex min-h-11 items-center gap-2 text-xl font-semibold tracking-tight"
              >
                {next.title}
                <ArrowRightIcon className="text-accent transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
              </Link>
            </nav>
          </div>
        </article>
      </main>
    </PageTransition>
  );
}
