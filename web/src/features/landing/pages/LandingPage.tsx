import { Seo } from "../../../components/Seo";
import { Hero } from "../components/Hero";
import { Navbar } from "../components/Navbar";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <Seo title="Indie: music promotion for independent artists" />
      <Navbar />
      <main>
        <Hero />
      </main>
    </div>
  );
}