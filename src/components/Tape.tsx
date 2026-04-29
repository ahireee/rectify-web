/**
 * Footer ticker — runs an oscilloscope-style readout of small status notes
 * across the bottom of the page.
 */
const ENTRIES = [
  "RCTFY · forensic textwork",
  "section 01 · sample intake",
  "probe a · authorship",
  "probe b · web overlap",
  "model · claude-haiku-4-5",
  "search · duckduckgo",
  "no transcript retained",
  "byok available",
  "rate-limit · 5/day · per ip",
  "back to yashahire.com",
];

export function Tape() {
  // duplicate so the marquee loop is seamless
  const items = [...ENTRIES, ...ENTRIES];
  return (
    <footer className="relative z-10 border-t border-rule mt-6">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 lg:px-20 py-3 flex items-center gap-6 text-[10.5px] tracking-[0.16em] uppercase text-paper-mute">
        <span className="shrink-0 flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-clean blink" />
          <span>tape</span>
        </span>
        <div className="overflow-hidden flex-1 whitespace-nowrap mask-fade">
          <div className="tape-marquee inline-flex gap-7" style={{ width: "max-content" }}>
            {items.map((e, i) => (
              <span key={i} className="flex items-center gap-7">
                <span>{e}</span>
                <span className="text-paper-ghost">·</span>
              </span>
            ))}
          </div>
        </div>
        <span className="shrink-0 hidden md:inline-block num text-paper-ghost">
          /// © 2026
        </span>
      </div>
    </footer>
  );
}
