import type { Metadata } from "next";
import { HeroPoster } from "@/components/hero/hero-poster";
import { HeroVisual } from "@/components/hero/hero-visual";
import { ArrowUpRightIcon } from "@/components/icons";
import { PageTransition } from "@/components/page-transition";
import { Reveal } from "@/components/reveal";
import { Section } from "@/components/section";
import { WorkCard } from "@/components/work-card";
import {
  about,
  certifications,
  education,
  experience,
  site,
  skills,
} from "@/content/site";
import { caseStudies } from "@/content/work";
import { buttonPrimary, buttonSecondary, container, textLink } from "@/lib/ui";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Structured data for search engines. Facts only, same as the visible page.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Trivandrum",
    addressCountry: "IN",
  },
  worksFor: { "@type": "Organization", name: experience.company },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Rajarajeswari College of Engineering",
  },
  sameAs: [site.linkedin, site.github, site.blog],
};

const CONTACT = [
  { label: "Email", text: site.email, href: `mailto:${site.email}` },
  {
    label: "LinkedIn",
    text: "linkedin.com/in/shibincreji",
    href: site.linkedin,
  },
  { label: "GitHub", text: "github.com/shibincreji", href: site.github },
  { label: "Blog", text: "My Thoughts, Obviously", href: site.blog },
];

function Hero() {
  return (
    // `isolate` and `overflow-x-clip` contain the 3D canvas, which is a little
    // larger than its slot and sits behind the text.
    <section aria-labelledby="hero-title" className="isolate overflow-x-clip">
      <div
        className={`${container} grid items-center gap-10 py-16 sm:py-24 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8 lg:py-16`}
      >
        <div>
          <p className="label text-accent">
            {site.role} / {site.location}
          </p>
          <h1
            id="hero-title"
            className="mt-5 text-[2.75rem] leading-[1.05] font-semibold tracking-tight sm:text-6xl lg:text-7xl"
          >
            {site.name}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            {site.headline}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#work" className={buttonPrimary}>
              View work
            </a>
            <a href={site.resumePath} className={buttonSecondary}>
              Resume
            </a>
          </div>
        </div>
        {/* The poster is always rendered. On capable devices the 3D scene
            loads after the page is interactive and fades in over it. */}
        <div className="-z-10 mx-auto w-full max-w-md lg:max-w-none">
          <HeroVisual>
            <HeroPoster className="h-auto w-full" />
          </HeroVisual>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <PageTransition>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <Hero />

        <Section id="about" number="01" title="About">
          <Reveal className="flex max-w-2xl flex-col gap-5 text-lg leading-relaxed sm:text-xl">
            {about.map((paragraph, index) => (
              <p key={paragraph} className={index > 0 ? "text-muted" : undefined}>
                {paragraph}
              </p>
            ))}
          </Reveal>
        </Section>

        <Section id="experience" number="02" title="Experience">
          <Reveal>
            <h3 className="text-xl font-semibold tracking-tight">
              {experience.company}
            </h3>
            <p className="mt-1 text-muted">{experience.companyNote}</p>
            <ol className="mt-8 border-t border-line">
              {experience.roles.map((role) => (
                <li
                  key={role.title}
                  className="flex flex-col gap-1 border-b border-line py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span className="font-medium">{role.title}</span>
                  <span className="shrink-0 font-mono text-xs text-muted">
                    {role.period}
                  </span>
                </li>
              ))}
            </ol>
            <ul className="mt-8 flex max-w-2xl list-disc flex-col gap-3 pl-5 leading-relaxed marker:text-muted">
              {experience.highlights.map((item) => (
                <li key={item} className="pl-1">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>

        <Section id="work" number="03" title="Selected work">
          <ul className="grid gap-5 md:grid-cols-2">
            {caseStudies.map((study, i) => (
              <li key={study.slug} className={i === 0 ? "md:col-span-2" : ""}>
                <Reveal className="h-full" delay={i === 0 ? 0 : 0.06 * i}>
                  <WorkCard study={study} />
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal>
            <p className="mt-8 text-muted">
              Earlier projects are on{" "}
              <a href={site.github} className={textLink}>
                GitHub
              </a>
              .
            </p>
          </Reveal>
        </Section>

        <Section id="skills" number="04" title="Skills">
          <Reveal>
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {skills.map((group) => (
                <div key={group.group}>
                  <dt className="label text-muted">{group.group}</dt>
                  <dd className="mt-2 leading-relaxed">
                    {group.items.join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Section>

        <Section
          id="education"
          number="05"
          title="Education and certifications"
        >
          <Reveal className="grid gap-12 sm:grid-cols-2 sm:gap-10">
            <div>
              <h3 className="label text-muted">Education</h3>
              <p className="mt-3 font-medium">{education.degree}</p>
              <p className="mt-1 text-muted">{education.school}</p>
              <p className="mt-3 font-mono text-xs text-muted">
                {education.period}
              </p>
              <p className="mt-3">{education.notes.join(", ")}</p>
            </div>
            <div>
              <h3 className="label text-muted">Certifications</h3>
              <ul className="mt-3 flex flex-col gap-2.5 leading-relaxed">
                {certifications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Section>

        <Section id="contact" number="06" title="Contact">
          <Reveal>
            <ul className="border-t border-line">
              {CONTACT.map((item) => (
                <li key={item.label} className="border-b border-line">
                  <a
                    href={item.href}
                    className="group flex min-h-16 flex-col justify-center gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <span className="label text-muted">{item.label}</span>
                    <span className="flex items-center gap-2 text-lg font-medium break-all decoration-accent decoration-1 underline-offset-4 group-hover:underline sm:text-xl">
                      {item.text}
                      <ArrowUpRightIcon className="shrink-0 text-accent" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>
      </main>
    </PageTransition>
  );
}
