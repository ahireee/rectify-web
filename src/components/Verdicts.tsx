import { useAppStore } from "../store/useAppStore";
import type { DetectionResult, DetectionSignal } from "../lib/detect";
import type { PlagiarismResult } from "../lib/plagiarism";

function Stamp({ tone, label }: { tone: "danger" | "clean" | "mute"; label: string }) {
  const color =
    tone === "danger"
      ? "text-danger border-danger"
      : tone === "clean"
        ? "text-clean border-clean"
        : "text-mute border-mute";
  return (
    <div
      className={`stamp-in absolute right-3 top-3 md:right-6 md:top-6 ${color}`}
      style={{ transform: "rotate(-8deg)" }}
      aria-hidden
    >
      <div
        className="font-mono text-[10px] tracking-[0.2em] uppercase border-2 px-3 py-1 opacity-90"
        style={{
          borderStyle: "double",
          letterSpacing: "0.32em",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function Bar({ value, tone }: { value: number; tone: "danger" | "clean" | "mute" }) {
  const fill =
    tone === "danger" ? "bg-danger" : tone === "clean" ? "bg-clean" : "bg-mute";
  return (
    <div className="w-full h-[3px] bg-rule overflow-hidden">
      <div
        className={`h-full ${fill}`}
        style={{ width: `${Math.max(2, Math.min(100, value))}%`, transition: "width 0.7s cubic-bezier(.2,.7,.2,1)" }}
      />
    </div>
  );
}

function FrameHeader({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 md:px-7 py-3 border-b border-rule">
      <div className="flex items-center gap-3 text-[10.5px] tracking-[0.18em] uppercase text-paper-mute">
        <span className="num text-paper">{index}</span>
        <span className="text-paper-ghost">/</span>
        <span>{label}</span>
      </div>
      <span className="text-[10.5px] tracking-[0.16em] uppercase text-paper-ghost">
        verdict
      </span>
    </div>
  );
}

function PendingState({ label }: { label: string }) {
  return (
    <div className="text-paper-dim font-mono text-[13px] py-12 text-center">
      <div className="eyebrow justify-center mb-4">{label}</div>
      <div className="serif-it text-paper text-3xl">awaiting sample.</div>
    </div>
  );
}

function RunningState({ progress }: { progress?: { checked: number; total: number } }) {
  return (
    <div className="py-12 px-5 md:px-7">
      <div className="font-mono text-[12px] text-paper-mute mb-3 tracking-[0.14em] uppercase flex items-center gap-2">
        <span className="text-danger">‖</span> running probes
        <span className="blink">_</span>
      </div>
      <div className="font-mono text-[13px] text-paper-dim space-y-1.5">
        <div>// dispatching probe</div>
        <div>// scanning ngrams</div>
        {progress && progress.total > 0 && (
          <div>
            <span className="text-paper">{progress.checked}</span>
            <span className="text-paper-mute"> / </span>
            <span className="num">{progress.total}</span> phrases checked
          </div>
        )}
        <div className="pt-3">
          <Bar
            value={progress && progress.total > 0 ? (progress.checked / progress.total) * 100 : 22}
            tone="mute"
          />
        </div>
      </div>
    </div>
  );
}

function ErrorState({ error }: { error: string }) {
  return (
    <div className="py-12 px-5 md:px-7">
      <div className="eyebrow text-danger mb-3">/ probe halted</div>
      <p className="font-mono text-[13px] text-paper-dim leading-relaxed">{error}</p>
    </div>
  );
}

/* ============ Detection ============ */

function DetectVerdict({ r }: { r: DetectionResult }) {
  const aiP = r.aiProbability;
  const tone: "danger" | "clean" | "mute" =
    r.verdict === "ai" ? "danger" : r.verdict === "human" ? "clean" : "mute";
  const stampLabel =
    r.verdict === "ai"
      ? "AI · DETECTED"
      : r.verdict === "human"
        ? "HUMAN · CLEAR"
        : "INDETERMINATE";

  const verdictWord =
    r.verdict === "ai"
      ? "AI-generated."
      : r.verdict === "human"
        ? "Human-written."
        : "Mixed origin.";

  return (
    <div className="relative px-5 md:px-7 py-7 md:py-8 fade-up">
      <Stamp tone={tone} label={stampLabel} />

      <div className="eyebrow mb-2">/ verdict</div>
      <div className="serif-it text-paper-bright text-[44px] md:text-[58px] leading-[1.02] tracking-[-0.02em] mb-2 pr-24 md:pr-32">
        {verdictWord}
      </div>
      <div className="text-paper-dim text-[14.5px] leading-relaxed pr-4 mb-6">
        {r.summary}
      </div>

      <div className="grid grid-cols-2 gap-5 mb-6">
        <div>
          <div className="text-[10.5px] tracking-[0.18em] uppercase text-paper-mute mb-2">
            AI probability
          </div>
          <div className="num text-paper-bright text-3xl">
            {String(aiP).padStart(2, "0")}
            <span className="text-paper-mute text-xl">%</span>
          </div>
          <div className="mt-2">
            <Bar value={aiP} tone={tone === "mute" ? "mute" : tone} />
          </div>
        </div>
        <div>
          <div className="text-[10.5px] tracking-[0.18em] uppercase text-paper-mute mb-2">
            Confidence
          </div>
          <div className="num text-paper-bright text-3xl">
            {String(r.confidence).padStart(2, "0")}
            <span className="text-paper-mute text-xl">%</span>
          </div>
          <div className="mt-2">
            <Bar value={r.confidence} tone="mute" />
          </div>
        </div>
      </div>

      <div className="text-[10.5px] tracking-[0.18em] uppercase text-paper-mute mb-3">
        Signals
      </div>
      <ul className="space-y-1.5">
        {r.signals.length === 0 && (
          <li className="text-paper-dim text-[13px]">No specific signals isolated.</li>
        )}
        {r.signals.map((s: DetectionSignal, i) => (
          <li
            key={i}
            className="flex items-start gap-3 text-[13.5px] text-paper-dim border-b border-rule pb-1.5"
          >
            <span className="num text-paper-mute text-[11px] mt-1.5 w-6">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span
              className={`mt-1.5 inline-block w-1.5 h-1.5 ${
                s.weight === "high"
                  ? tone === "danger"
                    ? "bg-danger"
                    : "bg-clean"
                  : s.weight === "medium"
                    ? "bg-paper-ghost"
                    : "bg-rule-2"
              }`}
            />
            <span className="flex-1 leading-relaxed">{s.label}</span>
            <span className="text-[10.5px] tracking-[0.14em] uppercase text-paper-mute">
              {s.weight}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-5 text-[10.5px] tracking-[0.16em] uppercase text-paper-ghost">
        source · {r.source === "byok" ? "byok / your key" : "shared key · rate-limited"}
      </div>
    </div>
  );
}

/* ============ Plagiarism ============ */

function PlagiarismVerdict({ r }: { r: PlagiarismResult }) {
  const score = r.originalityScore;
  const tone: "danger" | "clean" | "mute" =
    score >= 85 ? "clean" : score < 60 ? "danger" : "mute";

  const verdictWord =
    score >= 95
      ? "Original."
      : score >= 80
        ? "Mostly original."
        : score >= 50
          ? "Partially derived."
          : "Heavily derived.";

  const stampLabel =
    tone === "clean"
      ? "ORIGINAL · CLEAR"
      : tone === "danger"
        ? "DERIVED · MATCH"
        : "PARTIAL · MATCH";

  return (
    <div className="relative px-5 md:px-7 py-7 md:py-8 fade-up">
      <Stamp tone={tone} label={stampLabel} />

      <div className="eyebrow mb-2">/ verdict</div>
      <div className="serif-it text-paper-bright text-[44px] md:text-[58px] leading-[1.02] tracking-[-0.02em] mb-2 pr-28 md:pr-32">
        {verdictWord}
      </div>
      <div className="text-paper-dim text-[14.5px] leading-relaxed pr-4 mb-6">
        {r.matches.length > 0
          ? `${r.matches.length} phrase${r.matches.length === 1 ? "" : "s"} echo${r.matches.length === 1 ? "es" : ""} content already on the public web.`
          : `${r.totalChecked} phrase${r.totalChecked === 1 ? "" : "s"} probed; no clear matches surfaced.`}
      </div>

      <div className="grid grid-cols-2 gap-5 mb-6">
        <div>
          <div className="text-[10.5px] tracking-[0.18em] uppercase text-paper-mute mb-2">
            Originality
          </div>
          <div className="num text-paper-bright text-3xl">
            {String(score).padStart(2, "0")}
            <span className="text-paper-mute text-xl">/100</span>
          </div>
          <div className="mt-2">
            <Bar value={score} tone={tone === "mute" ? "mute" : tone} />
          </div>
        </div>
        <div>
          <div className="text-[10.5px] tracking-[0.18em] uppercase text-paper-mute mb-2">
            Phrases probed
          </div>
          <div className="num text-paper-bright text-3xl">
            {String(r.totalChecked).padStart(2, "0")}
          </div>
          <div className="mt-3 text-[11px] text-paper-mute">
            <span className="num text-paper">{r.matches.length}</span> match
            {r.matches.length === 1 ? "" : "es"}
          </div>
        </div>
      </div>

      <div className="text-[10.5px] tracking-[0.18em] uppercase text-paper-mute mb-3">
        Phrase-by-phrase
      </div>
      <ul className="space-y-2.5">
        {r.phrasesDetail.map((p, i) => {
          const matchedFromList = r.matches.find((m) => m.text === p.phrase);
          return (
            <li
              key={i}
              className="text-[13px] border-b border-rule pb-2.5 last:border-0"
            >
              <div className="flex items-start gap-3">
                <span className="num text-paper-mute text-[11px] mt-1 w-6 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={`mt-1.5 inline-block w-1.5 h-1.5 shrink-0 ${
                    p.matched ? "bg-danger" : "bg-clean"
                  }`}
                  aria-hidden
                />
                <div className="flex-1">
                  <div
                    className={`leading-relaxed ${p.matched ? "text-paper" : "text-paper-dim"}`}
                  >
                    "{p.phrase.length > 140 ? p.phrase.slice(0, 140) + "…" : p.phrase}"
                  </div>
                  {matchedFromList && (
                    <a
                      href={matchedFromList.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-2 text-[11.5px] text-danger hover:underline underline-offset-4"
                    >
                      <span className="num">
                        {matchedFromList.similarity}% match
                      </span>
                      <span className="text-paper-mute">↗</span>
                      <span className="truncate max-w-[260px]">
                        {matchedFromList.title}
                      </span>
                    </a>
                  )}
                  {!p.matched && (
                    <div className="mt-1 text-[11px] text-paper-mute tracking-[0.08em] uppercase">
                      no match · {p.resultsFound} candidate
                      {p.resultsFound === 1 ? "" : "s"}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
        {r.phrasesDetail.length === 0 && (
          <li className="text-paper-dim text-[13px]">
            Sample too short for phrase extraction.
          </li>
        )}
      </ul>

      <div className="mt-5 text-[10.5px] tracking-[0.16em] uppercase text-paper-ghost">
        source · duckduckgo instant answer
      </div>
    </div>
  );
}

/* ============ Pair ============ */

export function VerdictPair() {
  const detectStatus = useAppStore((s) => s.detectStatus);
  const detectResult = useAppStore((s) => s.detectResult);
  const detectError = useAppStore((s) => s.detectError);

  const plagStatus = useAppStore((s) => s.plagStatus);
  const plagResult = useAppStore((s) => s.plagResult);
  const plagError = useAppStore((s) => s.plagError);
  const plagProgress = useAppStore((s) => s.plagProgress);

  return (
    <section className="relative z-10 px-6 md:px-12 lg:px-20 mt-14 mb-20">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <div className="frame">
          <FrameHeader index="02·a" label="AI authorship" />
          {detectStatus === "idle" && <PendingState label="Section 02·a · awaiting verdicts" />}
          {detectStatus === "running" && <RunningState />}
          {detectStatus === "error" && (
            <ErrorState error={detectError || "Unknown error"} />
          )}
          {detectStatus === "done" && detectResult && <DetectVerdict r={detectResult} />}
        </div>

        <div className="frame">
          <FrameHeader index="02·b" label="Web overlap" />
          {plagStatus === "idle" && <PendingState label="Section 02·b · awaiting verdicts" />}
          {plagStatus === "running" && <RunningState progress={plagProgress} />}
          {plagStatus === "error" && (
            <ErrorState error={plagError || "Unknown error"} />
          )}
          {plagStatus === "done" && plagResult && <PlagiarismVerdict r={plagResult} />}
        </div>
      </div>
    </section>
  );
}
