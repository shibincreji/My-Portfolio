import Link from "next/link";
import { site } from "@/content/site";
import { container } from "@/lib/ui";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { href: "/#about", label: "About", mobile: false },
  { href: "/#experience", label: "Experience", mobile: false },
  { href: "/#work", label: "Work", mobile: true },
  { href: "/#contact", label: "Contact", mobile: true },
];

const navLink =
  "inline-flex min-h-11 items-center rounded-md px-3 text-sm text-muted transition-colors duration-150 hover:text-fg";

export function SiteHeader() {
  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-40 border-b border-line bg-bg"
    >
      <div className={`${container} flex h-16 items-center justify-between`}>
        <Link
          href="/"
          className="-ml-2 inline-flex min-h-11 items-center rounded-md px-2 font-medium tracking-tight"
        >
          {site.name}
        </Link>
        <nav aria-label="Main">
          <ul className="-mr-2 flex items-center">
            {NAV.map((item) => (
              <li key={item.href} className={item.mobile ? "" : "hidden sm:block"}>
                <Link href={item.href} className={navLink}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
