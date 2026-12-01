import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

const SNIPPETS = {
  "Single event": {
    code: `curl -X POST https://api.ingestly.dev/v1/events \\
  -H "x-api-key: $INGESTLY_KEY" \\
  -H "content-type: application/json" \\
  -d '{
    "event": "signup",
    "userId": "user_42",
    "properties": { "plan": "pro" }
  }'`,
    response: `HTTP/1.1 202 Accepted

{ "data": { "eventId": "0192f6c4-…", "receivedAt": "2026-12-01T09:30:00.000Z" } }`,
  },
  Batch: {
    code: `curl -X POST https://api.ingestly.dev/v1/events/batch \\
  -H "x-api-key: $INGESTLY_KEY" \\
  -H "content-type: application/json" \\
  -d '{ "events": [
    { "event": "page_view", "userId": "user_42" },
    { "event": "purchase",  "userId": "user_43",
      "properties": { "amount": 49.9 } }
  ]}'`,
    response: `HTTP/1.1 202 Accepted

{ "data": { "accepted": 2, "eventIds": ["0192f6c4-…", "0192f6c4-…"] } }`,
  },
} as const;

type Tab = keyof typeof SNIPPETS;

export function CodeShowcase() {
  const [tab, setTab] = useState<Tab>("Single event");
  const [copied, setCopied] = useState(false);
  const snippet = SNIPPETS[tab];

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0a09] shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <div className="flex items-center gap-1.5 pl-1">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <div className="flex gap-1" role="tablist">
          {(Object.keys(SNIPPETS) as Tab[]).map((name) => (
            <button
              key={name}
              role="tab"
              aria-selected={tab === name}
              onClick={() => setTab(name)}
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1 text-xs transition-colors",
                tab === name ? "bg-white/10 text-white" : "text-stone-500 hover:text-stone-300",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <button
          onClick={copy}
          aria-label="Copy snippet"
          className="cursor-pointer rounded-md p-1.5 text-stone-500 transition-colors hover:text-white"
        >
          {copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-stone-300">
        {snippet.code}
      </pre>
      <pre className="overflow-x-auto border-t border-white/10 bg-white/[0.02] p-5 font-mono text-[13px] leading-relaxed text-emerald-300/90">
        {snippet.response}
      </pre>
    </div>
  );
}
