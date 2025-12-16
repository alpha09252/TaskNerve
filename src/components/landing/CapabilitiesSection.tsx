'use client'

import React from 'react'
import { Section } from './Section'
import { BarChart3, Bot, FileSearch, Lock, Network, ShieldCheck } from 'lucide-react'

export function CapabilitiesSection() {
    const caps = [
        {
            title: "Tenant-Isolated Task Execution",
            subtitle: "Secure operational boundaries",
            desc: "Each department or organization operates within strict data boundaries. Tasks, users, and analytics are completely isolated with no cross-tenant visibility possible by design.",
            icon: <Lock className="w-6 h-6 text-blue-400" />
        },
        {
            title: "Central Intelligence Layer",
            subtitle: "Predictive risk detection",
            desc: "Continuously evaluates task patterns, identifies bottlenecks, and predicts SLA risks before they materialize. Enables proactive intervention rather than reactive firefighting.",
            icon: <Network className="w-6 h-6 text-purple-400" />
        },
        {
            title: "Leadership Aggregation Dashboard",
            subtitle: "Governance without micromanagement",
            desc: "Provides leadership with aggregated, anonymized insights across tenants. See patterns and risks without accessing individual task details or compromising operational autonomy.",
            icon: <BarChart3 className="w-6 h-6 text-emerald-400" />
        },
        {
            title: "Conversational Governance Interface",
            subtitle: "Natural language access to insights",
            desc: "Query task status, risks, and bottlenecks through natural conversation. Role-aware responses ensure users only access information within their permission scope.",
            icon: <Bot className="w-6 h-6 text-amber-400" />
        },
        {
            title: "Explainable Recommendations",
            subtitle: "Transparent decision support",
            desc: "Every recommendation includes traceable reasoning. Understand why a task is flagged, what patterns triggered alerts, and what evidence supports each suggestion.",
            icon: <FileSearch className="w-6 h-6 text-cyan-400" />
        },
        {
            title: "Audit-Grade Security & Compliance",
            subtitle: "Government-ready infrastructure",
            desc: "Built for public sector scrutiny. Complete audit trails, RBAC, encryption at rest and in transit, and compliance with DPDP Act and IT Act requirements.",
            icon: <ShieldCheck className="w-6 h-6 text-red-400" />
        }
    ]

    return (
        <Section id="capabilities" className="bg-slate-950">
            <div className="mb-16">
                <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Capabilities</div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Core Platform Capabilities</h2>
                <p className="text-slate-400 max-w-2xl">Each capability is designed to address specific governance challenges while maintaining strict security boundaries and operational efficiency.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {caps.map((cap, i) => (
                    <div key={i} className="group p-8 bg-slate-900 border border-slate-800 hover:border-slate-600 transition-all rounded-sm hover:-translate-y-1">
                        <div className="mb-6 table p-3 bg-slate-950 border border-slate-800 rounded-lg group-hover:scale-110 transition-transform duration-300">
                            {cap.icon}
                        </div>
                        <h3 className="text-white font-bold text-xl mb-1">{cap.title}</h3>
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">{cap.subtitle}</div>
                        <p className="text-slate-400 text-sm leading-relaxed">{cap.desc}</p>
                    </div>
                ))}
            </div>
        </Section>
    )
}
