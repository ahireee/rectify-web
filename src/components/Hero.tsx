import { useEffect, useState } from "react";
import { useAppStore } from "../store/useAppStore";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function Hero() {
  const setShowSettings = useAppStore((s) => s.setShowSettings);
  const apiKey = useAppStore((s) => s.apiKey);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const ts = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())} UTC`;

  return (
    <header className="relative z-10 px-6 md:px-12 lg:px-20 pt-8 pb-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center justify-between gap-6 text-[11px] tracking-[0.16em] uppercase text-paper-mute mb-12">
          <a
            href="https://yashahire.com"
            className="flex items-center gap-3 hover:text-paper transition-colors"
            aria-label="Back to yashahire.com"
          >
            <span className="inline-block w-2 h-2 bg-danger blink" />
            <span>RECTIFY · vol. 01 / forensic textwork</span>
          </a>
          <div className="flex items-center gap-5">
            <span className="hidden md:inline num">{ts}</span>
            <span className="hidden md:inline text-paper-ghost">·</span>
            <button
              onClick={() => setShowSettings(true)}
              className="hover:text-paper transition-colors flex items-center gap-2 cursor-pointer"
              aria-label="Settings"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${apiKey ? "bg-clean" : "bg-mute"}`}
              />
              {apiKey ? "byok · ready" : "shared key"}
              <span className="text-paper-ghost">[ ⚙ ]</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6 items-end">
          <div className="col-span-12 md:col-span-9">
            <div className="eyebrow mb-6">/ a search for what was, and was not, written</div>
            <h1 className="font-display italic text-[14vw] md:text-[140px] lg:text-[180px] leading-[0.86] tracking-[-0.025em] text-paper-bright select-text">
              Rectify<span className="text-danger">.</span>
            </h1>
          </div>
          <div className="col-span-12 md:col-span-3 md:pb-6 text-paper-dim text-[15px] leading-relaxed">
            Paste a passage. The instrument returns two verdicts: was this
            written by a human, and is any of it borrowed.
            <br />
            <span className="text-paper-mute">No grammar. No rewriting. Two questions, answered.</span>
          </div>
        </div>

        <div className="mt-10 hr-tick" />
      </div>
    </header>
  );
}
