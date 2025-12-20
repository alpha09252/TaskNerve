import { Navbar } from "@/components/landing/Navbar"
import { HeroSection } from "@/components/landing/HeroSection"
import { ContextSection } from "@/components/landing/ContextSection"
import { PlatformOverview } from "@/components/landing/PlatformOverview"
import { CapabilitiesSection } from "@/components/landing/CapabilitiesSection"
import { SecuritySection } from "@/components/landing/SecuritySection"
import { DeploymentSection } from "@/components/landing/DeploymentSection"
import { GetStartedSection } from "@/components/landing/GetStartedSection"
import { Footer } from "@/components/landing/Footer"

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 selection:bg-blue-500/30 font-sans">
      <Navbar />
      <HeroSection />
      <ContextSection />
      <PlatformOverview />
      <CapabilitiesSection />
      <SecuritySection />
      <DeploymentSection />
      <GetStartedSection />
      <Footer />
    </main>
  );
}
