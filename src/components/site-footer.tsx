import { site } from "@/content/site";
import { container } from "@/lib/ui";

const footerLink =
  "inline-flex min-h-11 items-center text-muted underline decoration-line-strong decoration-1 underline-offset-4 transition-colors duration-150 hover:text-fg";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div
        className={`${container} flex flex-col gap-2 py-8 text-sm sm:flex-row sm:items-center sm:justify-between`}
      >
        <p className="text-muted">
          {site.name}, {site.location}
        </p>
        <ul className="flex flex-wrap gap-x-6">
          <li>
            <a href={`mailto:${site.email}`} className={footerLink}>
              Email
            </a>
          </li>
          <li>
            <a href={site.linkedin} className={footerLink}>
              LinkedIn
            </a>
          </li>
          <li>
            <a href={site.github} className={footerLink}>
              GitHub
            </a>
          </li>
          <li>
            <a href={site.blog} className={footerLink}>
              Blog
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
