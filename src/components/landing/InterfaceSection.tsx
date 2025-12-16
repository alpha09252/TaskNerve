'use client'

import React from 'react'
import { Section } from './Section'
import { EmbeddedChat } from '@/components/dashboard/embedded-chat'
import { Check } from 'lucide-react'

export function InterfaceSection() {
    return (
        <Section id="interface" className="bg-slate-900 border-y border-slate-800">
            <div className="grid lg:grid-cols-2 gap-16 items-center">

                {/* Chat Mockup */}
                <div className="relative">
                    <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg blur-lg opacity-20"></div>
                    <div className="relative h-[500px] border border-slate-700 rounded-lg overflow-hidden shadow-2xl">
                        <EmbeddedChat />
                    </div>
                </div>

                <div>
                    <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Interface</div>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Conversational Governance Interface</h2>
                    <p className="text-slate-400 text-lg leading-relaxed mb-8">
                        Query task status, identify risks, and understand bottlenecks through natural language. The interface understands context, respects boundaries, and provides actionable insights without exposing raw data.
                    </p>

                    <div className="bg-slate-950 p-6 rounded-lg border border-slate-800 mb-8">
                        <h4 className="text-white font-bold text-sm mb-4 uppercase tracking-wider">Example Queries</h4>
                        <div className="space-y-3">
                            {["What requires intervention today?", "Which departments are at SLA risk?", "Where are approval bottlenecks increasing?"].map((q, i) => (
                                <div key={i} className="flex items-center gap-3 text-slate-300 bg-slate-900 p-3 rounded border border-slate-800">
                                    <span className="text-blue-500 font-serif italic text-lg">"</span>
                                    {q}
                                    <span className="text-blue-500 font-serif italic text-lg">"</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        {[
                            { title: "Role-Aware", desc: "Responses adapt to user permissions" },
                            { title: "Tenant-Aware", desc: "Queries scoped to authorized boundaries" },
                            { title: "No Raw Data Exposure", desc: "Insights without exposing records" },
                            { title: "Decision Support", desc: "Recommendations, not automation" },
                        ].map((item, i) => (
                            <div key={i}>
                                <h4 className="text-white font-bold text-sm flex items-center gap-2">
                                    <Check className="w-4 h-4 text-emerald-500" />
                                    {item.title}
                                </h4>
                                <p className="text-slate-500 text-xs mt-1 ml-6">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Section>
    )
}
