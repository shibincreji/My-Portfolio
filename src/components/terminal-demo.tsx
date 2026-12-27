"use client";

import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

// A terminal-style walkthrough for the WhatsApp MCP case study.
//
// Every chat, name and message below is MADE UP for this demo. Nothing here
// comes from a real conversation, and the output format is simplified. Keep
// it that way: never paste real chat data into this file.

type Line = {
  who: "you" | "tool" | "result" | "claude";
  text: string;
};

type Scene = { id: string; tab: string; lines: Line[] };

const SCENES: Scene[] = [
  {
    id: "unread",
    tab: "Unread",
    lines: [
      { who: "you", text: "What's unread on WhatsApp?" },
      { who: "tool", text: 'get_unread { "limit": 50 }' },
      {
        who: "result",
        text: [
          "Asha Menon (2 unread)",
          "  09:12 Are we still on for Saturday?",
          "  09:13 I can bring the tent",
          "Weekend Trek, group (3 unread)",
          "  08:40 Ravi: Bus leaves at 6 am sharp",
          "  08:41 Meera: I'll get the tickets",
          "  08:47 Ravi: Carry a rain jacket",
        ].join("\n"),
      },
      {
        who: "claude",
        text: "Two chats are waiting. Asha is checking that Saturday is still on, and the trek group has settled on a 6 am bus, with Meera buying the tickets.",
      },
    ],
  },
  {
    id: "search",
    tab: "Search",
    lines: [
      { who: "you", text: "Find the message about the electricity bill." },
      { who: "tool", text: 'search_messages { "query": "electricity bill" }' },
      {
        who: "result",
        text: [
          "Flat 4B, group, 2026-11-03 19:20",
          "  Kiran: Electricity bill is 1,840,",
          "  split three ways",
        ].join("\n"),
      },
      {
        who: "claude",
        text: "Kiran posted it in Flat 4B on 3 November: 1,840 for the month, split three ways.",
      },
    ],
  },
  {
    id: "excluded",
    tab: "Excluded chat",
    lines: [
      { who: "you", text: "Summarise the Family group." },
      { who: "tool", text: 'summarize_chat { "chat": "Family" }' },
      { who: "result", text: 'No chat matches "Family".' },
      {
        who: "claude",
        text: "I can't see a chat with that name. Chats on the exclusion list never appear in any tool, so there is nothing for me to read.",
      },
    ],
  },
  {
    id: "send",
    tab: "Send a reply",
    lines: [
      { who: "you", text: "Tell Asha I'll be there." },
      {
        who: "claude",
        text: "I can't send that. This server is read-only: it has no tool that sends, edits or deletes messages.",
      },
    ],
  },
];

const WHO_STYLE: Record<Line["who"], string> = {
  you: "text-fg",
  tool: "text-accent",
  result: "text-muted",
  claude: "text-fg",
};

export function TerminalDemo() {
  const [sceneId, setSceneId] = useState(SCENES[0].id);
  const reduceMotion = useReducedMotion();
  const scene = SCENES.find((s) => s.id === sceneId) ?? SCENES[0];

  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-lg border border-line bg-bg">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-surface px-4 py-2.5">
          <span className="font-mono text-xs text-muted">whatsapp-mcp</span>
          <span className="label text-accent">Sample data, made up</span>
        </div>

        <div
          role="group"
          aria-label="Sample questions"
          className="flex flex-wrap gap-2 border-b border-line px-4 py-3"
        >
          {SCENES.map((s) => {
            const active = s.id === scene.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSceneId(s.id)}
                className={`min-h-9 cursor-pointer rounded-md border px-3 font-mono text-xs transition-colors duration-150 ${
                  active
                    ? "border-accent text-accent"
                    : "border-line-strong text-muted hover:border-fg hover:text-fg"
                }`}
              >
                {s.tab}
              </button>
            );
          })}
        </div>

        <div
          aria-live="polite"
          className="min-h-[27rem] px-4 py-4 font-mono text-xs leading-relaxed sm:min-h-[19rem] sm:text-[0.8125rem]"
        >
          <AnimatePresence initial={false} mode="wait">
            <m.div
              key={scene.id}
              initial="hidden"
              animate="shown"
              exit="hidden"
              variants={{
                hidden: {},
                shown: {
                  transition: { staggerChildren: reduceMotion ? 0 : 0.14 },
                },
              }}
              className="flex flex-col gap-3"
            >
              {scene.lines.map((line) => (
                <m.div
                  key={`${scene.id}-${line.who}`}
                  variants={{
                    hidden: { opacity: 0, y: 6 },
                    shown: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: reduceMotion ? 0 : 0.25 }}
                  className="grid gap-x-3 gap-y-0.5 sm:grid-cols-[3.5rem_minmax(0,1fr)]"
                >
                  <span className="text-muted">{line.who}</span>
                  <pre
                    className={`whitespace-pre-wrap break-words font-mono ${WHO_STYLE[line.who]}`}
                  >
                    {line.text}
                  </pre>
                </m.div>
              ))}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted">
        An illustrative session. The chats, names and messages are made up for
        this demo, and the tool output is simplified.
      </figcaption>
    </figure>
  );
}
