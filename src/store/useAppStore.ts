import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DetectionResult } from "../lib/detect";
import type { PlagiarismResult } from "../lib/plagiarism";

interface AppState {
  // user input
  text: string;
  setText: (t: string) => void;

  // settings (persisted)
  apiKey: string;
  setApiKey: (k: string) => void;
  showSettings: boolean;
  setShowSettings: (b: boolean) => void;

  // detect
  detectStatus: "idle" | "running" | "done" | "error";
  detectResult: DetectionResult | null;
  detectError: string | null;
  detectQuotaExhausted: boolean;
  setDetectStatus: (s: AppState["detectStatus"]) => void;
  setDetectResult: (r: DetectionResult | null) => void;
  setDetectError: (e: string | null) => void;
  setDetectQuotaExhausted: (b: boolean) => void;

  // plagiarism
  plagStatus: "idle" | "running" | "done" | "error";
  plagResult: PlagiarismResult | null;
  plagProgress: { checked: number; total: number };
  plagError: string | null;
  setPlagStatus: (s: AppState["plagStatus"]) => void;
  setPlagResult: (r: PlagiarismResult | null) => void;
  setPlagProgress: (p: { checked: number; total: number }) => void;
  setPlagError: (e: string | null) => void;

  reset: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      text: "",
      setText: (t) => set({ text: t }),

      apiKey: "",
      setApiKey: (k) => set({ apiKey: k }),
      showSettings: false,
      setShowSettings: (b) => set({ showSettings: b }),

      detectStatus: "idle",
      detectResult: null,
      detectError: null,
      detectQuotaExhausted: false,
      setDetectStatus: (s) => set({ detectStatus: s }),
      setDetectResult: (r) => set({ detectResult: r }),
      setDetectError: (e) => set({ detectError: e }),
      setDetectQuotaExhausted: (b) => set({ detectQuotaExhausted: b }),

      plagStatus: "idle",
      plagResult: null,
      plagProgress: { checked: 0, total: 0 },
      plagError: null,
      setPlagStatus: (s) => set({ plagStatus: s }),
      setPlagResult: (r) => set({ plagResult: r }),
      setPlagProgress: (p) => set({ plagProgress: p }),
      setPlagError: (e) => set({ plagError: e }),

      reset: () =>
        set({
          detectStatus: "idle",
          detectResult: null,
          detectError: null,
          plagStatus: "idle",
          plagResult: null,
          plagProgress: { checked: 0, total: 0 },
          plagError: null,
        }),
    }),
    {
      name: "rectify-web",
      partialize: (s) => ({ apiKey: s.apiKey }),
    },
  ),
);
