'use client'

import React from 'react'
import { Section } from './Section'
import { Zap, Shield, BarChart3, Network, Lock, Eye } from 'lucide-react'

export function CapabilitiesSection() {
    return (
        <Section id="capabilities" className="bg-slate-950 border-t border-slate-900">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Core Capabilities</div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Orchestration at Scale</h2>
                <p className="text-slate-400 text-lg leading-relaxed">
                    Designed for complex enterprise environments where governance cannot slow down execution.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {[
                    {
                        title: "Role-Based Intelligence",
                        desc: "Leaders see risks. Managers see blocks. Workers see tasks. No noise, just context-aware signals.",
                        icon: <Eye className="w-6 h-6 text-blue-400" />
                    },
                    {
                        title: "SLA Prediction Engine",
                        desc: "Anticipate potential SLA breaches ahead of deadlines using execution patterns.",
                        icon: <BarChart3 className="w-6 h-6 text-purple-400" />
                    },
                    {
                        title: "Cross-Tenant Isolation",
                        desc: "Strict logical separation for multi-unit GCCs. One platform, infinite secure workspaces.",
                        icon: <Shield className="w-6 h-6 text-emerald-400" />
                    },
                    {
                        title: "Dependency Mapping",
                        desc: "Identify blocking tasks and upstream dependencies affecting delivery.",
                        icon: <Network className="w-6 h-6 text-amber-400" />
                    },
                    {
                        title: "Unified Governance",
                        desc: "Set policy once (SLA, Regions, Compliance) and enforce it across all operational units.",
                        icon: <Lock className="w-6 h-6 text-slate-400" />
                    },
                    {
                        title: "Frictionless Execution",
                        desc: "A clean, specialized workspace for execution teams that removes governance overhead.",
                        icon: <Zap className="w-6 h-6 text-indigo-400" />
                    }
                ].map((item, i) => (
                    <div key={i} className="group p-6 bg-slate-900/50 border border-slate-800 hover:border-blue-500/30 rounded-lg transition-all hover:bg-slate-900">
                        <div className="mb-4 p-3 bg-slate-950 rounded-lg w-fit group-hover:scale-110 transition-transform">{item.icon}</div>
                        <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                        <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                    </div>
                ))}
            </div>
        </Section>
    )
}
