import Link from "next/link";

// Phase A placeholder. The real home page is built in Phase B.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-6 py-24">
      <h1 className="text-3xl font-semibold tracking-tight">Shibin C Reji</h1>
      <p className="text-base opacity-80">
        Portfolio rebuild in progress on the <code>v2</code> branch.
      </p>
      <p>
        <Link href="/options" className="underline underline-offset-4">
          Compare palette, font and headline options
        </Link>
      </p>
    </main>
  );
}
