// TEMPORARY: Phase A design options. Delete this route in Phase B once a
// palette, font pairing and headline are chosen.
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  IBM_Plex_Mono,
  Instrument_Sans,
} from "next/font/google";

export const metadata: Metadata = {
  title: "Design options (temporary)",
  robots: { index: false, follow: false },
};

const geist = Geist({ subsets: ["latin"], variable: "--font-o1-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-o1-mono" });
const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-o2-sans",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-o2-mono",
});

type Palette = {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
};

type Option = {
  id: string;
  name: string;
  fonts: string;
  note: string;
  fontClass: string;
  sans: string;
  mono: string;
  dark: Palette;
  light: Palette;
};

const OPTIONS: Option[] = [
  {
    id: "1",
    name: "Option 1: Graphite and lime",
    fonts: "Geist + Geist Mono",
    note: "Cool, neutral greys with a sharp lime accent. Reads as technical and precise.",
    fontClass: `${geist.variable} ${geistMono.variable}`,
    sans: "var(--font-o1-sans)",
    mono: "var(--font-o1-mono)",
    dark: {
      bg: "#0B0C0E",
      surface: "#121417",
      border: "#24272D",
      text: "#ECEEF1",
      muted: "#9BA1AB",
      accent: "#C5F24A",
      onAccent: "#0B0C0E",
    },
    light: {
      bg: "#F7F8F9",
      surface: "#FFFFFF",
      border: "#DFE2E6",
      text: "#101214",
      muted: "#565D68",
      accent: "#3F6212",
      onAccent: "#FFFFFF",
    },
  },
  {
    id: "2",
    name: "Option 2: Ink and amber",
    fonts: "Instrument Sans + IBM Plex Mono",
    note: "Warm near-black and paper tones with an amber accent. Reads as editorial and personal.",
    fontClass: `${instrument.variable} ${plexMono.variable}`,
    sans: "var(--font-o2-sans)",
    mono: "var(--font-o2-mono)",
    dark: {
      bg: "#100F0D",
      surface: "#181613",
      border: "#2C2924",
      text: "#EFEBE4",
      muted: "#A9A397",
      accent: "#F2A63B",
      onAccent: "#16110A",
    },
    light: {
      bg: "#FAF7F2",
      surface: "#FFFFFF",
      border: "#E6E0D6",
      text: "#1C1A16",
      muted: "#625C51",
      accent: "#9A4A06",
      onAccent: "#FFFFFF",
    },
  },
];

const HEADLINES = [
  "Software engineer building full-stack fintech systems and practical AI tools.",
  "Software engineer working on banking product and pricing software, with a growing focus on AI engineering.",
  "Software engineer across the stack: fintech platforms at Zafin, AI tooling with Claude and MCP.",
];

// WCAG 2.x relative luminance and contrast ratio, computed from the hex values
// above so the numbers shown on this page are never hand-typed.
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function Panel({
  option,
  theme,
}: {
  option: Option;
  theme: "dark" | "light";
}) {
  const p = option[theme];
  const checks: [string, number][] = [
    ["Text on background", contrast(p.text, p.bg)],
    ["Muted on background", contrast(p.muted, p.bg)],
    ["Muted on card", contrast(p.muted, p.surface)],
    ["Accent on background", contrast(p.accent, p.bg)],
    ["Button label on accent", contrast(p.onAccent, p.accent)],
  ];
  const vars = {
    "--bg": p.bg,
    "--surface": p.surface,
    "--border": p.border,
    "--text": p.text,
    "--muted": p.muted,
    "--accent": p.accent,
    "--on-accent": p.onAccent,
    fontFamily: option.sans,
  } as CSSProperties;

  return (
    <section
      style={vars}
      aria-label={`${option.name}, ${theme} theme`}
      className="flex flex-col gap-8 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 text-[var(--text)] sm:p-8"
    >
      <p
        style={{ fontFamily: option.mono }}
        className="text-xs uppercase tracking-widest text-[var(--muted)]"
      >
        {theme} theme
      </p>

      <div className="flex flex-col gap-4">
        <p
          style={{ fontFamily: option.mono }}
          className="text-xs uppercase tracking-widest text-[var(--accent)]"
        >
          Software Engineer / Trivandrum, India
        </p>
        <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Shibin C Reji
        </p>
        <p className="max-w-md text-lg leading-relaxed text-[var(--muted)]">
          {HEADLINES[0]}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <span className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--on-accent)]">
            View work
          </span>
          <span className="rounded-md border border-[var(--muted)] px-4 py-2 text-sm font-medium">
            Resume
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <p
          style={{ fontFamily: option.mono }}
          className="text-xs uppercase tracking-widest text-[var(--muted)]"
        >
          Case study
        </p>
        <p className="pt-2 text-xl font-semibold tracking-tight">
          WhatsApp MCP server
        </p>
        <p className="pt-2 text-sm leading-relaxed text-[var(--muted)]">
          A local, read-only MCP server that lets Claude read WhatsApp Desktop
          chats, with privacy guardrails.
        </p>
        <p
          style={{ fontFamily: option.mono }}
          className="pt-4 text-xs text-[var(--muted)]"
        >
          TypeScript / Node / MCP SDK / SQLite
        </p>
        <p className="pt-4 text-sm font-medium text-[var(--accent)] underline underline-offset-4">
          Read the case study
        </p>
      </div>

      <table
        style={{ fontFamily: option.mono }}
        className="w-full text-left text-xs"
      >
        <caption className="pb-2 text-left uppercase tracking-widest text-[var(--muted)]">
          Contrast (WCAG AA needs 4.5:1)
        </caption>
        <tbody>
          {checks.map(([label, ratio]) => (
            <tr key={label} className="border-t border-[var(--border)]">
              <th scope="row" className="py-1.5 pr-3 font-normal">
                {label}
              </th>
              <td className="py-1.5 text-right tabular-nums">
                {ratio.toFixed(2)}:1 {ratio >= 4.5 ? "pass" : "FAIL"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function OptionsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-12 sm:px-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          Design options
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed opacity-80">
          Temporary page for the Phase A checkpoint. Pick one palette and font
          option and one headline. This page is deleted in Phase B.
        </p>
      </header>

      {OPTIONS.map((option) => (
        <section
          key={option.id}
          className={`flex flex-col gap-5 ${option.fontClass}`}
        >
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold tracking-tight">
              {option.name}
            </h2>
            <p className="text-sm opacity-80">
              {option.fonts}. {option.note}
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Panel option={option} theme="dark" />
            <Panel option={option} theme="light" />
          </div>
        </section>
      ))}

      <section className="flex flex-col gap-5">
        <h2 className="text-xl font-semibold tracking-tight">
          Headline options
        </h2>
        <ol className="flex flex-col gap-4">
          {HEADLINES.map((headline, i) => (
            <li
              key={headline}
              className="rounded-lg border border-white/15 p-5 text-lg leading-relaxed"
            >
              <span className="block pb-1 font-mono text-xs uppercase tracking-widest opacity-70">
                Headline {i + 1}
              </span>
              {headline}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
