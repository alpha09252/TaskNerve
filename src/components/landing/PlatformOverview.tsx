'use client'

import React from 'react'
import { Section } from './Section'
import { Brain, CheckCircle2, GitMerge, Lock } from 'lucide-react'

export function PlatformOverview() {
    return (
        <Section id="architecture" className="bg-slate-900 border-y border-slate-800">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Platform Overview</div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">A Digital Nervous System <br /> for Execution</h2>
                <p className="text-slate-400 text-lg leading-relaxed">
                    TaskNerve functions as the <span className="text-blue-400 font-medium">intelligence layer</span> between operational teams and leadership. It observes task execution patterns, identifies emerging risks before they impact delivery, and enables informed intervention without micromanagement.
                </p>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
                {[
                    {
                        title: "Not a Task Tracker",
                        desc: "TaskNerve is an intelligence layer, not another checkbox list.",
                        icon: <CheckCircle2 className="w-6 h-6 text-slate-400" />
                    },
                    {
                        title: "Not Workflow Automation",
                        desc: "We orchestrate execution context, not just sequences.",
                        icon: <GitMerge className="w-6 h-6 text-slate-400" />
                    },
                    {
                        title: "Governance-First",
                        desc: "Multi-tenant isolation and compliance built into the foundation.",
                        icon: <Lock className="w-6 h-6 text-emerald-400" />,
                        active: true
                    },
                    {
                        title: "Explainable Intelligence",
                        desc: "Every recommendation comes with traceable reasoning.",
                        icon: <Brain className="w-6 h-6 text-purple-400" />
                    },
                ].map((item, i) => (
                    <div
                        key={i}
                        className={`p-8 rounded-sm border transition-all duration-300 ${item.active
                            ? 'bg-slate-800 border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.1)]'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                            }`}
                    >
                        <div className="mb-6">{item.icon}</div>
                        <h3 className="text-white font-bold text-lg mb-3">{item.title}</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                    </div>
                ))}
            </div>

            <div className="mt-16 text-center">
                <div className="inline-flex gap-8 text-sm font-medium text-slate-500 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Multi-tenant by Design</span>
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div> Predictive, Not Reactive</span>
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> Zero Data Leakage</span>
                </div>
            </div>
        </Section>
    )
}
