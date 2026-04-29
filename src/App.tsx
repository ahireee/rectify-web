import { Hero } from "./components/Hero";
import { TextIntake } from "./components/TextIntake";
import { VerdictPair } from "./components/Verdicts";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { Tape } from "./components/Tape";

export default function App() {
  return (
    <div className="min-h-screen bg-ink text-paper grain scan relative">
      <Hero />
      <TextIntake />
      <VerdictPair />
      <Tape />
      <SettingsDrawer />
    </div>
  );
}
