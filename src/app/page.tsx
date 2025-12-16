import { Navbar } from "@/components/landing/Navbar"
import { HeroSection } from "@/components/landing/HeroSection"
import { ContextSection } from "@/components/landing/ContextSection"
import { PlatformOverview } from "@/components/landing/PlatformOverview"
import { CapabilitiesSection } from "@/components/landing/CapabilitiesSection"
import { SecurityModel } from "@/components/landing/SecurityModel"
import { SecuritySection } from "@/components/landing/SecuritySection"
import { WorkflowSection } from "@/components/landing/WorkflowSection"
import { InterfaceSection } from "@/components/landing/InterfaceSection"
import { DeploymentSection } from "@/components/landing/DeploymentSection"
import { OutcomesSection } from "@/components/landing/OutcomesSection"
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
      {/* Architecture Section (SecurityModel) */}
      <SecurityModel />
      <WorkflowSection />
      <InterfaceSection />
      {/* Security Section */}
      <SecuritySection />
      <DeploymentSection />
      <OutcomesSection />
      <GetStartedSection />
      <Footer />
    </main>
  );
}
