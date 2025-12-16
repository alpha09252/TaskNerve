'use client'

import React from 'react'
import { Section } from './Section'
import { ArrowDown, ArrowUp } from 'lucide-react'

export function OutcomesSection() {
    return (
        <Section id="outcomes" className="bg-slate-900 border-y border-slate-800">
            <div className="grid lg:grid-cols-2 gap-16">
                <div>
                    <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Outcomes</div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Expected Impact</h2>
                    <p className="text-slate-400 text-lg mb-8">
                        Measured improvements based on comparable implementations in enterprise and government operations environments.
                    </p>

                    <div className="grid sm:grid-cols-2 gap-6">
                        <div className="p-6 bg-slate-950 border border-slate-800 rounded">
                            <div className="flex items-end gap-2 mb-2">
                                <span className="text-4xl font-bold text-emerald-400">30-40%</span>
                                <ArrowDown className="w-6 h-6 text-emerald-500 mb-1" />
                            </div>
                            <div className="text-white font-bold text-sm mb-1">SLA Breach Reduction</div>
                            <p className="text-slate-500 text-xs">Predictive alerts enable intervention before deadlines are missed</p>
                        </div>
                        <div className="p-6 bg-slate-950 border border-slate-800 rounded">
                            <div className="flex items-end gap-2 mb-2">
                                <span className="text-4xl font-bold text-emerald-400">25%</span>
                                <ArrowDown className="w-6 h-6 text-emerald-500 mb-1" />
                            </div>
                            <div className="text-white font-bold text-sm mb-1">Coordination Overhead</div>
                            <p className="text-slate-500 text-xs">Automated status visibility eliminates manual reporting cycles</p>
                        </div>
                        <div className="p-6 bg-slate-950 border border-slate-800 rounded">
                            <div className="flex items-end gap-2 mb-2">
                                <span className="text-2xl font-bold text-emerald-400">Hours → Minutes</span>
                            </div>
                            <div className="text-white font-bold text-sm mb-1">Leadership Reporting</div>
                            <p className="text-slate-500 text-xs">Real-time dashboards replace periodic manual compilation</p>
                        </div>
                        <div className="p-6 bg-slate-950 border border-slate-800 rounded">
                            <div className="flex items-end gap-2 mb-2">
                                <span className="text-2xl font-bold text-emerald-400">Measurable</span>
                                <ArrowUp className="w-6 h-6 text-emerald-500 mb-1" />
                            </div>
                            <div className="text-white font-bold text-sm mb-1">Workforce Utilization</div>
                            <p className="text-slate-500 text-xs">Teams focus on execution, not coordination and status updates</p>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Adoption</div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Target Users</h2>
                    <div className="space-y-4">
                        {[
                            { title: "Government Ministries & CPSUs", desc: "Central ministries, departments, and public sector undertakings requiring secure, auditable task orchestration." },
                            { title: "State IT Departments", desc: "State-level IT bodies managing digital transformation initiatives across multiple agencies." },
                            { title: "GCC Leadership", desc: "Global Capability Center executives managing large-scale operations with distributed teams." },
                            { title: "Program Management Offices", desc: "PMOs overseeing complex, multi-stakeholder programs requiring visibility without micromanagement." },
                        ].map((item, i) => (
                            <div key={i} className="p-6 bg-slate-800/30 border border-slate-800 hover:border-slate-700 transition-colors rounded-sm">
                                <h4 className="text-white font-bold text-lg mb-2">{item.title}</h4>
                                <p className="text-slate-400 text-sm">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Section>
    )
}
