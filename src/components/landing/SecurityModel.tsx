'use client'

import React from 'react'
import { Section } from './Section'
import { Check, Shield } from 'lucide-react'

export function SecurityModel() {
    return (
        <Section id="architecture" className="bg-slate-900 border-y border-slate-800">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div>
                    <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Security Model</div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Multi-Tenant Governance Architecture</h2>
                    <p className="text-slate-400 text-lg leading-relaxed mb-8">
                        TaskNerve's architecture enforces data isolation at every layer — database, API, and analytics. This isn't a feature toggle; it's a foundational design principle that cannot be bypassed.
                    </p>

                    <div className="space-y-6">
                        {[
                            { title: "Zero Cross-Tenant Visibility", desc: "Database-level isolation ensures no tenant can access another tenant's data through any pathway." },
                            { title: "Tenant-Scoped Everything", desc: "Users, tasks, SLAs, and analytics are all scoped to tenant boundaries by default." },
                            { title: "Policy-Approved Aggregation", desc: "Leadership views receive only anonymized, aggregated data per governance policies." },
                            { title: "DPDP & IT Act Compliance", desc: "Architecture designed to meet Digital Personal Data Protection Act and IT Act requirements." },
                        ].map((item, i) => (
                            <div key={i} className="flex gap-4">
                                <div className="mt-1 w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50 shrink-0">
                                    <Check className="w-3 h-3 text-emerald-500" />
                                </div>
                                <div>
                                    <h4 className="text-white font-bold text-sm">{item.title}</h4>
                                    <p className="text-slate-500 text-sm mt-1">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative">
                    {/* Abstract Diagram */}
                    <div className="p-8 bg-slate-950 border border-slate-800 rounded-lg relative overflow-hidden">
                        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(68,68,68,.2)_50%,transparent_75%,transparent_100%)] bg-[length:250%_250%,100%_100%] bg-[position:-100%_0,0_0] animate-[shimmer_3s_infinite_linear]"></div>

                        <div className="relative z-10 space-y-4">
                            <div className="grid grid-cols-3 gap-4 mb-12">
                                {['Tenant A', 'Tenant B', 'Tenant C'].map((t, i) => (
                                    <div key={i} className="bg-slate-900 border border-slate-700 p-4 rounded text-center relative">
                                        <div className="text-xs font-mono text-slate-500 mb-2">ISOLATED</div>
                                        <div className="text-white font-bold">{t}</div>
                                        <div className="absolute -bottom-6 left-1/2 w-px h-6 bg-slate-700"></div>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-slate-800 border-dashed border border-slate-600 p-3 rounded text-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-12">
                                Hard Data Isolation Layer
                            </div>

                            <div className="bg-blue-900/20 border border-blue-500/30 p-6 rounded text-center">
                                <div className="inline-flex items-center justify-center p-3 bg-blue-500/20 rounded-full mb-3">
                                    <Shield className="w-6 h-6 text-blue-400" />
                                </div>
                                <h4 className="text-white font-bold text-lg">Aggregated Governance View</h4>
                                <p className="text-slate-400 text-xs mt-2 max-w-xs mx-auto">Leadership receives anonymized patterns and risk signals. No individual task details or user information crosses tenant boundaries.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Section>
    )
}
