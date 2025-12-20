'use client'

import React from 'react'
import { Section } from './Section'
import { ShieldCheck, Fingerprint, Server } from 'lucide-react'

export function SecuritySection() {
    return (
        <Section id="security" className="bg-slate-900 border-t border-slate-800">
            <div className="grid md:grid-cols-2 gap-16 items-center">
                <div>
                    <div className="text-emerald-500 font-bold tracking-widest uppercase text-xs mb-4">Security & Trust</div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Zero-Trust by Default</h2>
                    <p className="text-slate-400 text-lg leading-relaxed mb-8">
                        We assume hostile environments. Every query is filtered by Row-Level Security policies enforced at the database kernel.
                    </p>

                    <div className="space-y-6">
                        {[
                            {
                                label: "Row-Level Security (RLS)",
                                desc: "Mathematical guarantee that Tenant A cannot query Tenant B.",
                                icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />
                            },
                            {
                                label: "Role-Based Sanitization",
                                desc: "Leaders receive aggregated intelligence without PII exposure.",
                                icon: <Fingerprint className="w-5 h-5 text-blue-400" />
                            },
                            {
                                label: "Clean-Room AI Analysis",
                                desc: "Intelligence signals are generated inside the security boundary.",
                                icon: <Server className="w-5 h-5 text-purple-400" />
                            }
                        ].map((item, i) => (
                            <div key={i} className="flex gap-4">
                                <div className="mt-1">{item.icon}</div>
                                <div>
                                    <h4 className="text-white font-bold text-sm">{item.label}</h4>
                                    <p className="text-slate-400 text-sm">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-950 p-8 rounded-lg border border-slate-800 flex flex-col items-center justify-center text-center h-full">
                    <ShieldCheck className="w-16 h-16 text-slate-800 mb-6" />
                    <h3 className="text-white font-bold text-lg mb-2">Enterprise-Grade Security</h3>
                    <p className="text-slate-400 text-sm mb-8 max-w-sm">
                        Explore our comprehensive security whitepaper detailing RLS enforcement and data residency.
                    </p>
                    <div className="text-slate-500 text-sm font-medium flex items-center gap-2 cursor-not-allowed" aria-disabled="true">
                        Security Documentation Coming Soon
                        <span className="opacity-50">→</span>
                    </div>
                </div>
            </div>
        </Section>
    )
}
