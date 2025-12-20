'use client'

import React from 'react'
import { Section } from './Section'
import { Clock, EyeOff, Layers, ShieldAlert } from 'lucide-react'

export function ContextSection() {
    return (
        <Section id="context" className="bg-slate-950">
            <div className="grid md:grid-cols-2 gap-16 items-start">
                <div>
                    <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">The Challenge</div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                        Leadership Lacks Visibility. <br />
                        Managers Lack Autonomy.
                    </h2>
                    <p className="text-slate-400 text-lg leading-relaxed mb-8">
                        In large GCCs, Leaders need strategic oversight but get drowned in operational noise. Managers need autonomy but get stuck seeking approvals.
                        <br /><br />
                        Trying to solve this with standard task tools leads to <strong>Data Leaks</strong> and <strong>Micromanagement</strong>.
                    </p>
                    <p className="p-4 bg-blue-950/30 border border-blue-900/50 rounded text-blue-200 text-sm font-medium leading-relaxed mb-8">
                        “TaskNerve bridges this gap with a <span className="text-white">Dual-Scope Architecture</span>, enforcing strict data isolation while surfacing aggregated risk signals to leadership.”
                    </p>

                    <div className="grid grid-cols-3 gap-6 border-t border-slate-800 pt-8">
                        <div>
                            <div className="text-3xl md:text-4xl font-bold text-white mb-2">1,600+</div>
                            <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold">GCCs in India</div>
                            <div className="text-slate-600 text-[10px] mt-1">Rapid scale expansion</div>
                        </div>
                        <div>
                            <div className="text-3xl md:text-4xl font-bold text-white mb-2">1.6M+</div>
                            <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold">GCC Workforce</div>
                            <div className="text-slate-600 text-[10px] mt-1">Professionals requiring sync</div>
                        </div>
                        <div>
                            <div className="text-3xl md:text-4xl font-bold text-amber-500 mb-2">30-35%</div>
                            <div className="text-slate-500 text-xs uppercase tracking-wide font-semibold">Time Lost</div>
                            <div className="text-slate-600 text-[10px] mt-1">To coordination overhead</div>
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-600 mt-4 italic">Indicative industry estimates based on publicly available GCC and operations research data.</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    {[
                        { title: "Scale Without Visibility", desc: "Leadership lacks real-time insight into task execution across departments and tenants.", icon: <EyeOff className="w-5 h-5 text-red-400" /> },
                        { title: "Coordination Overhead", desc: "Significant operational time consumed by status updates, approvals, and inter-team handoffs.", icon: <Clock className="w-5 h-5 text-amber-400" /> },
                        { title: "The Governance Paradox", desc: "Organizations oscillate between leadership blindness and micromanagement. Neither is sustainable.", icon: <ShieldAlert className="w-5 h-5 text-purple-400" /> },
                        { title: "Tool Fragmentation", desc: "Existing task tools fail in multi-tenant governance scenarios with strict data isolation requirements.", icon: <Layers className="w-5 h-5 text-blue-400" /> },
                    ].map((item, i) => (
                        <div key={i} className="p-6 bg-slate-900/50 border border-slate-800 rounded-sm hover:border-slate-700 transition-colors group">
                            <div className="mb-4 bg-slate-950 w-10 h-10 flex items-center justify-center rounded-sm border border-slate-800 group-hover:border-slate-600 transition-colors">
                                {item.icon}
                            </div>
                            <h3 className="text-white font-bold text-sm mb-2">{item.title}</h3>
                            <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </Section>
    )
}
