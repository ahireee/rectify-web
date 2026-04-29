import { useEffect, useState } from "react";
import { useAppStore } from "../store/useAppStore";

export function SettingsDrawer() {
  const open = useAppStore((s) => s.showSettings);
  const setOpen = useAppStore((s) => s.setShowSettings);
  const apiKey = useAppStore((s) => s.apiKey);
  const setApiKey = useAppStore((s) => s.setApiKey);

  const [draft, setDraft] = useState(apiKey);
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    if (open) setDraft(apiKey);
  }, [open, apiKey]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, setOpen]);

  if (!open) return null;

  function save() {
    setApiKey(draft.trim());
    setOpen(false);
  }

  function clear() {
    setDraft("");
    setApiKey("");
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-[3px]"
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <aside
        className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[460px] bg-ink-2 border-l border-rule overflow-y-auto fade-up"
        role="dialog"
        aria-label="Settings"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-rule sticky top-0 bg-ink-2/95 backdrop-blur z-10">
          <div className="eyebrow">/ addendum · settings</div>
          <button
            onClick={() => setOpen(false)}
            className="w-8 h-8 border border-rule-2 flex items-center justify-center text-paper-dim hover:border-danger hover:text-danger transition-colors text-sm"
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-7 space-y-9">
          <div>
            <h2 className="serif-it text-paper-bright text-4xl leading-[1.05] mb-3">
              Bring your own key.
            </h2>
            <p className="text-paper-dim text-[14px] leading-relaxed">
              Detection runs against Anthropic's Claude. Without a key, you get
              a small daily allowance on the shared key. Paste your own to lift
              the cap and keep the request entirely between your browser and
              Anthropic.
            </p>
          </div>

          <div>
            <label className="block text-[10.5px] tracking-[0.18em] uppercase text-paper-mute mb-2">
              Anthropic API key
            </label>
            <div className="relative">
              <input
                type={reveal ? "text" : "password"}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="sk-ant-…"
                spellCheck={false}
                autoComplete="off"
                className="w-full bg-transparent border border-rule-2 px-4 py-3 pr-20 text-[13.5px] font-mono text-paper-bright placeholder:text-paper-ghost outline-none focus:border-paper transition-colors"
              />
              <button
                type="button"
                onClick={() => setReveal((r) => !r)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[10.5px] tracking-[0.16em] uppercase text-paper-mute hover:text-paper px-2 py-1"
              >
                {reveal ? "hide" : "show"}
              </button>
            </div>
            <p className="text-[11.5px] text-paper-mute mt-2 leading-relaxed">
              Stored only in this browser's localStorage. Never sent anywhere
              else. Get a key at{" "}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-paper underline underline-offset-4 hover:text-paper-bright"
              >
                console.anthropic.com
              </a>
              .
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="btn-line primary flex-1" onClick={save}>
              Save key
            </button>
            <button
              className="btn-line"
              onClick={clear}
              disabled={!draft && !apiKey}
            >
              Clear
            </button>
          </div>

          <div className="hr-tick" />

          <div>
            <div className="eyebrow mb-3">/ what is shared</div>
            <ul className="space-y-2.5 text-[13px] text-paper-dim leading-relaxed">
              <li className="flex gap-3">
                <span className="text-clean mt-0.5">✓</span>
                <span>
                  With your key, text goes browser → Anthropic. Direct.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-clean mt-0.5">✓</span>
                <span>
                  Without a key, text goes browser → this site → Anthropic. The
                  shared key is rate-limited per IP.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-clean mt-0.5">✓</span>
                <span>
                  Plagiarism phrases go to DuckDuckGo's public Instant Answer
                  API. No account, no logging on this end.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-mute mt-0.5">·</span>
                <span className="text-paper-mute">
                  No transcripts, no analytics on the text itself. Cloudflare
                  sees the request as any other; this site keeps no record of
                  what you paste.
                </span>
              </li>
            </ul>
          </div>

          <div className="hr-tick" />

          <div className="text-[11.5px] text-paper-mute leading-relaxed">
            Built by{" "}
            <a
              href="https://yashahire.com"
              className="text-paper underline underline-offset-4 hover:text-paper-bright"
            >
              Yash Ahire
            </a>
            . Source on{" "}
            <a
              href="https://github.com/ahireee/rectify-web"
              target="_blank"
              rel="noopener noreferrer"
              className="text-paper underline underline-offset-4 hover:text-paper-bright"
            >
              GitHub
            </a>
            .
          </div>
        </div>
      </aside>
    </>
  );
}
