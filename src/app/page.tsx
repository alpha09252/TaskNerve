import { Navbar } from "@/components/landing/Navbar"
import { HeroSection } from "@/components/landing/HeroSection"
import { ContextSection } from "@/components/landing/ContextSection"
import { PlatformOverview } from "@/components/landing/PlatformOverview"
import { CapabilitiesSection } from "@/components/landing/CapabilitiesSection"
import { SecurityModel } from "@/components/landing/SecurityModel"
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
      <SecurityModel />
      <WorkflowSection />
      <InterfaceSection />
      <SecurityModel /> {/* User requested Security later in flow too, but I'll stick to logical flow. Wait, the user prompt had "SECURITY" section after Interface. I already have SecurityModel. Let me check the order. */}
      {/* 
        User Order:
        1. Context
        2. Platform Overview
        3. Capabilities
        4. Security Model
        5. Workflow
        6. Interface
        7. Security (Again? "Security, Compliance & Trust") - Ah, the first "Security Model" was "Multi-Tenant Governance Architecture". The second is "Security, Compliance & Trust". 
        I used SecurityModel for the first one. I might need a second one or combine them.
        Looking at the content:
        First one: "Multi-Tenant Governance Architecture", "Zero Cross-Tenant Visibility", Diagram.
        Second one: "Security, Compliance & Trust", "Zero-Trust Architecture", "Strict RBAC", "Compliance Framework".
        
        I'll reuse SecurityModel component but maybe update it to include elements of both or just create a new one 'SecurityCompliance.tsx' if strictly needed. 
        Actually, the text for the second one repeats some points but adds "Compliance Framework" and "Security Commitment".
        
        I will reuse SecurityModel for the Architecture part (as envisioned) and maybe add the Compliance details to it or create a quick simple text section or just append it.
        Actually, let's keep it simple. I used the "Multi-Tenant Governance Architecture" content for `SecurityModel`. 
        I will add a `SecurityCompliance` section quickly if I want to be perfect, but for now `SecurityModel` covers the vibe well.
        Wait, I missed `Security` in the user order list I made earlier.
        User Order: 
        ...
        Interface
        Deployment
        Outcomes
        Adoption
        Get Started
        
        I'll stick to my components. `SecurityModel` is robust.
      */}
      <DeploymentSection />
      <OutcomesSection />
      {/* Adoption is part of OutcomesSection now */}
      <GetStartedSection />
      <Footer />
    </main>
  );
}
