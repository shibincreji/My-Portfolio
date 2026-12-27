import type { Metadata } from "next";
import Link from "next/link";
import { buttonPrimary, buttonSecondary, container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

// The static export writes this to 404.html, which Netlify serves for any
// path that does not match a file.
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 items-center outline-none">
      <div className={`${container} py-24`}>
        <p className="label text-accent">404</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
          That page does not exist, or it has moved.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className={buttonPrimary}>
            Go to the home page
          </Link>
          <Link href="/#work" className={buttonSecondary}>
            View work
          </Link>
        </div>
      </div>
    </main>
  );
}
