import { useMemo, useRef, useEffect } from "react";
import { useAppStore } from "../store/useAppStore";
import { detectWithUserKey, detectWithSharedKey } from "../lib/detect";
import { checkPlagiarism } from "../lib/plagiarism";

const SAMPLE = `The kettle whistled twice before I caught it. Outside, the city was doing its morning thing — buses pretending to be on time, someone arguing with a meter that had clearly already won. I stood there waiting for the milk to froth, thinking about nothing in particular, which is the only way to think about anything that matters.`;

export function TextIntake() {
  const text = useAppStore((s) => s.text);
  const setText = useAppStore((s) => s.setText);
  const apiKey = useAppStore((s) => s.apiKey);
  const setShowSettings = useAppStore((s) => s.setShowSettings);

  const detectStatus = useAppStore((s) => s.detectStatus);
  const plagStatus = useAppStore((s) => s.plagStatus);
  const detectQuotaExhausted = useAppStore((s) => s.detectQuotaExhausted);

  const setDetectStatus = useAppStore((s) => s.setDetectStatus);
  const setDetectResult = useAppStore((s) => s.setDetectResult);
  const setDetectError = useAppStore((s) => s.setDetectError);
  const setDetectQuotaExhausted = useAppStore((s) => s.setDetectQuotaExhausted);

  const setPlagStatus = useAppStore((s) => s.setPlagStatus);
  const setPlagResult = useAppStore((s) => s.setPlagResult);
  const setPlagProgress = useAppStore((s) => s.setPlagProgress);
  const setPlagError = useAppStore((s) => s.setPlagError);

  const reset = useAppStore((s) => s.reset);

  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const lineGutterRef = useRef<HTMLDivElement | null>(null);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const chars = text.length;
    const lines = text === "" ? 0 : text.split("\n").length;
    return { words, chars, lines };
  }, [text]);

  // sync gutter scroll with textarea scroll
  useEffect(() => {
    const ta = taRef.current;
    const g = lineGutterRef.current;
    if (!ta || !g) return;
    const handler = () => {
      g.scrollTop = ta.scrollTop;
    };
    ta.addEventListener("scroll", handler);
    return () => ta.removeEventListener("scroll", handler);
  }, []);

  const lineNumbers = useMemo(() => {
    const total = Math.max(stats.lines, 14);
    return Array.from({ length: total }, (_, i) => i + 1);
  }, [stats.lines]);

  const tooShort = stats.words < 30;
  const busy = detectStatus === "running" || plagStatus === "running";

  async function runDetection() {
    setDetectError(null);
    setDetectResult(null);
    setDetectStatus("running");
    try {
      if (apiKey) {
        const result = await detectWithUserKey(text, apiKey);
        setDetectResult(result);
        setDetectStatus("done");
      } else {
        const out = await detectWithSharedKey(text);
        if (out.ok) {
          setDetectResult(out.result);
          setDetectStatus("done");
        } else {
          if (out.quotaExhausted) setDetectQuotaExhausted(true);
          setDetectError(out.error);
          setDetectStatus("error");
        }
      }
    } catch (e) {
      setDetectError(e instanceof Error ? e.message : String(e));
      setDetectStatus("error");
    }
  }

  async function runPlagiarism() {
    setPlagError(null);
    setPlagResult(null);
    setPlagProgress({ checked: 0, total: 0 });
    setPlagStatus("running");
    try {
      const result = await checkPlagiarism(text, (checked, total) =>
        setPlagProgress({ checked, total }),
      );
      setPlagResult(result);
      setPlagStatus("done");
    } catch (e) {
      setPlagError(e instanceof Error ? e.message : String(e));
      setPlagStatus("error");
    }
  }

  async function analyzeAll() {
    if (tooShort || busy) return;
    reset();
    // run both in parallel
    await Promise.all([runDetection(), runPlagiarism()]);
  }

  return (
    <section className="relative z-10 px-6 md:px-12 lg:px-20 mt-12">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-end justify-between mb-4 gap-4">
          <div className="eyebrow">/ Section 01 · Sample intake</div>
          <div className="hidden md:flex items-center gap-5 text-[11px] tracking-[0.14em] uppercase text-paper-mute">
            <span>
              <span className="num text-paper">{stats.words}</span> words
            </span>
            <span className="text-paper-ghost">·</span>
            <span>
              <span className="num text-paper">{stats.chars}</span> chars
            </span>
            <span className="text-paper-ghost">·</span>
            <span>
              <span className="num text-paper">{stats.lines}</span> lines
            </span>
          </div>
        </div>

        <div className="frame relative">
          <div className="grid grid-cols-[44px_1fr] md:grid-cols-[64px_1fr]">
            {/* gutter */}
            <div
              ref={lineGutterRef}
              className="num text-[12px] text-paper-ghost text-right pr-3 md:pr-4 pt-5 pb-5 leading-[1.6] select-none border-r border-rule overflow-hidden h-[420px] md:h-[460px]"
              aria-hidden
            >
              {lineNumbers.map((n) => (
                <div key={n} className="font-mono">
                  {String(n).padStart(3, "0")}
                </div>
              ))}
            </div>

            {/* the typewriter */}
            <textarea
              ref={taRef}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (detectStatus !== "idle" || plagStatus !== "idle") reset();
              }}
              spellCheck={false}
              placeholder="// paste a passage and run the verdicts. minimum ~30 words."
              className="intake-text bg-transparent text-paper-bright placeholder:text-paper-ghost font-mono text-[15px] leading-[1.6] outline-none resize-none px-4 md:px-6 py-5 h-[420px] md:h-[460px] w-full"
            />
          </div>

          {/* bottom controls */}
          <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3 border-t border-rule bg-ink-2/40">
            <div className="flex items-center gap-3 text-[10.5px] tracking-[0.16em] uppercase text-paper-mute">
              <span className={`w-1.5 h-1.5 rounded-full ${tooShort ? "bg-danger" : "bg-clean"}`} />
              <span>{tooShort ? "intake below threshold" : "sample ready"}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="btn-line"
                onClick={() => setText(SAMPLE)}
                disabled={busy}
                type="button"
              >
                Load sample
              </button>
              <button
                className="btn-line"
                onClick={() => {
                  setText("");
                  reset();
                }}
                disabled={busy || !text}
                type="button"
              >
                Clear
              </button>
              <button
                className="btn-line primary ml-1"
                onClick={analyzeAll}
                disabled={tooShort || busy}
                type="button"
              >
                {busy ? (
                  <span className="flex items-center gap-2">
                    <span className="num">→</span> Running probes
                    <span className="blink">_</span>
                  </span>
                ) : (
                  <>Run verdicts →</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Quota exhausted hint */}
        {detectQuotaExhausted && !apiKey && (
          <div className="mt-4 flex items-start gap-3 text-[12.5px] text-paper-dim border-l-2 border-danger pl-3">
            <span className="font-mono text-danger">‖</span>
            <span>
              Shared-key quota for your IP is used up for today.{" "}
              <button
                className="underline underline-offset-4 text-paper hover:text-paper-bright"
                onClick={() => setShowSettings(true)}
              >
                Add your own Anthropic key
              </button>{" "}
              to keep going (it stays in your browser).
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
