'use client'

import React from 'react'
import { Section } from './Section'

export function WorkflowSection() {
    const steps = [
        { title: "Task Creation", desc: "Teams create tasks under their tenant with full autonomy" },
        { title: "Independent Execution", desc: "Tasks execute within isolated tenant boundaries" },
        { title: "Continuous Evaluation", desc: "Intelligence layer evaluates risk continuously" },
        { title: "Proactive Alerts", desc: "Leadership receives alerts before failures occur" },
        { title: "Conversational Insight", desc: "Chatbot provides instant contextual information", highlight: true },
        { title: "Early Intervention", desc: "Intervention prevents SLA breach" }
    ]

    return (
        <Section id="workflow" className="bg-slate-950">
            <div className="text-center mb-16">
                <div className="text-blue-500 font-bold tracking-widest uppercase text-xs mb-4">Workflow</div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">End-to-End Execution Flow</h2>
                <p className="text-slate-400 max-w-2xl mx-auto">From task creation to intervention, TaskNerve maintains visibility and control while preserving operational autonomy.</p>
            </div>

            <div className="relative">
                {/* Connecting Line */}
                <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 hidden md:block"></div>

                <div className="grid grid-cols-2 md:grid-cols-6 gap-6 relative z-10">
                    {steps.map((step, i) => (
                        <div key={i} className="relative group">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-4 mb-6 relative z-10 transition-colors mx-auto md:mx-0 ${step.highlight
                                    ? 'bg-blue-600 border-slate-950 text-white shadow-[0_0_20px_rgba(37,99,235,0.5)]'
                                    : 'bg-slate-900 border-slate-950 text-slate-500 group-hover:bg-slate-800'
                                }`}>
                                {i + 1}
                            </div>
                            <div>
                                <h4 className={`font-bold text-sm mb-2 ${step.highlight ? 'text-blue-400' : 'text-white'}`}>{step.title}</h4>
                                <p className="text-slate-500 text-xs leading-relaxed">{step.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Section>
    )
}
