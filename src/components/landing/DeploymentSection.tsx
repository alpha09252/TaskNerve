'use client'

import React from 'react'
import { Section } from './Section'
import { Cloud, Code2, Cpu, Database } from 'lucide-react'

export function DeploymentSection() {
    return (
        <Section id="deployment" className="bg-slate-950">
            <div className="text-center mb-16">
                <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Deployment</div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Implementation & Feasibility</h2>
                <p className="text-slate-400 max-w-2xl mx-auto">TaskNerve is designed for modular rollout — from pilot to national scale. The architecture supports progressive deployment with minimal infrastructure overhead.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mb-20">
                {[
                    { phase: "Phase 1", time: "4-6 weeks", title: "Pilot Deployment", desc: "Single tenant deployment with core features. Validate integration and user workflows." },
                    { phase: "Phase 2", time: "8-12 weeks", title: "Scale", desc: "Multi-tenant expansion. Add departments, refine intelligence models, enable governance views." },
                    { phase: "Phase 3", time: "Ongoing", title: "National Deployment", desc: "Full-scale rollout with 1000+ tenant capacity. Advanced analytics and cross-agency insights." }
                ].map((item, i) => (
                    <div key={i} className="bg-slate-900 p-8 border border-slate-800 rounded-sm relative overflow-hidden group hover:border-blue-500/30 transition-colors">
                        <div className="absolute top-0 right-0 p-4 opacity-10 font-black text-6xl text-slate-500 group-hover:scale-110 transition-transform">{i + 1}</div>
                        <div className="text-blue-500 font-bold text-xs uppercase tracking-wider mb-2">{item.phase} • {item.time}</div>
                        <h3 className="text-white font-bold text-xl mb-4">{item.title}</h3>
                        <p className="text-slate-400 text-sm">{item.desc}</p>
                    </div>
                ))}
            </div>

            <div className="grid md:grid-cols-4 gap-6">
                {[
                    { icon: <Code2 />, title: "Frontend", sub: "React + TypeScript" },
                    { icon: <Database />, title: "Backend", sub: "PostgreSQL + Edge Functions" },
                    { icon: <Cloud />, title: "Infrastructure", sub: "Cloud-Native" },
                    { icon: <Cpu />, title: "Intelligence", sub: "ML Pipeline" },
                ].map((tech, i) => (
                    <div key={i} className="flex items-center gap-4 bg-slate-900/50 p-4 border border-slate-800 rounded-sm">
                        <div className="text-slate-400">{tech.icon}</div>
                        <div>
                            <div className="text-white font-bold text-sm">{tech.title}</div>
                            <div className="text-slate-500 text-xs">{tech.sub}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-12 p-6 bg-blue-900/10 border border-blue-500/20 rounded-sm text-center">
                <h4 className="text-blue-400 font-bold uppercase tracking-wider text-sm mb-2">Hackathon Feasibility</h4>
                <p className="text-slate-400 text-sm max-w-3xl mx-auto">Core MVP demonstrable within 36-hour hackathon timeline. Production deployment path to 1000+ tenants validated through architecture review.</p>
            </div>
        </Section>
    )
}
