'use client'

import React from 'react'
import { Section } from './Section'
import { BadgeCheck, Lock, Shield, FileCheck, Eye, Server } from 'lucide-react'
import Link from 'next/link'

export function SecuritySection() {
    return (
        <Section id="security" className="bg-slate-950">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Security</div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Security, Compliance & Trust</h2>
                <p className="text-slate-400 text-lg leading-relaxed">
                    Built for public sector scrutiny. TaskNerve's security posture is designed to meet the requirements of government ministries, CPSUs, and regulated enterprises.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-16">
                {[
                    { icon: <Shield className="w-5 h-5" />, title: "Zero-Trust Architecture", desc: "Every request authenticated and authorized. No implicit trust at any layer." },
                    { icon: <Lock className="w-5 h-5" />, title: "Database-Level Isolation", desc: "Tenant identity enforced at database, API, and analytics layers. No cross-tenant joins possible." },
                    { icon: <BadgeCheck className="w-5 h-5" />, title: "Strict RBAC", desc: "Role-based access control with principle of least privilege. Granular permission management." },
                    { icon: <Eye className="w-5 h-5" />, title: "Complete Audit Trails", desc: "Every action logged with user, timestamp, and context. Immutable audit records for compliance." },
                    { icon: <Lock className="w-5 h-5" />, title: "Encryption Everywhere", desc: "Data encrypted at rest and in transit. Industry-standard encryption protocols." },
                    { icon: <Server className="w-5 h-5" />, title: "No Cross-Tenant Visibility", desc: "Architectural guarantee — not a policy setting. Impossible to bypass by design." },
                ].map((item, i) => (
                    <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-sm hover:border-emerald-500/30 transition-colors group">
                        <div className="mb-4 bg-slate-950 w-10 h-10 flex items-center justify-center rounded-sm border border-slate-800 text-emerald-500 group-hover:bg-emerald-500/10 transition-colors">
                            {item.icon}
                        </div>
                        <h3 className="text-white font-bold text-sm mb-2">{item.title}</h3>
                        <p className="text-slate-500 text-xs leading-relaxed">{item.desc}</p>
                    </div>
                ))}
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center bg-slate-900/50 border border-slate-800 p-8 rounded-lg">
                <div>
                    <h4 className="text-white font-bold text-lg mb-4">Compliance Framework</h4>
                    <ul className="space-y-3">
                        {[
                            "Digital Personal Data Protection Act (DPDP)",
                            "IT Act 2000 & Amendments",
                            "CERT-In Guidelines",
                            "ISO 27001 Aligned Practices"
                        ].map((c, i) => (
                            <li key={i} className="flex items-center gap-3 text-slate-300 text-sm">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                                {c}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="text-center md:text-left">
                    <h4 className="text-white font-bold text-lg mb-2">Security Commitment</h4>
                    <p className="text-slate-400 text-sm mb-6 max-w-sm">Security is non-negotiable. Our architecture documentation and security practices are available for review during procurement and audit processes.</p>
                    <Link href="#" className="inline-flex items-center justify-center px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-widest rounded-sm border border-slate-700 transition-colors">
                        View Security Documentation
                    </Link>
                </div>
            </div>
        </Section>
    )
}
