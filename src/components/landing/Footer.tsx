'use client'

import React from 'react'
import Link from 'next/link'

export function Footer() {
    return (
        <footer className="bg-slate-950 border-t border-slate-900 pt-16 pb-8">
            <div className="container mx-auto px-6">
                <div className="grid md:grid-cols-4 gap-12 mb-16">
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-6 h-6 bg-blue-600 rounded-sm flex items-center justify-center">
                                <span className="text-white font-bold text-xs">TN</span>
                            </div>
                            <span className="text-white font-bold tracking-wider text-sm">TaskNerve</span>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed mb-6">
                            Designed for Governance-Grade Execution. Built to support India's digital transformation initiatives under Digital India and aligned with the National AI Strategy.
                        </p>
                        <div className="text-slate-600 text-xs">
                            © 2025 TaskNerve. All rights reserved.
                        </div>
                    </div>

                    <div>
                        <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-6">Platform</h4>
                        <ul className="space-y-4">
                            <li><Link href="#capabilities" className="text-slate-400 hover:text-white text-sm transition-colors">Core Capabilities</Link></li>
                            <li><Link href="#architecture" className="text-slate-400 hover:text-white text-sm transition-colors">Architecture</Link></li>
                            <li><Link href="#security" className="text-slate-400 hover:text-white text-sm transition-colors">Security & Compliance</Link></li>
                            <li><Link href="#deployment" className="text-slate-400 hover:text-white text-sm transition-colors">Implementation</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-6">Contact</h4>
                        <ul className="space-y-4">
                            <li><Link href="#get-started" className="text-slate-400 hover:text-white text-sm transition-colors">Pilot Request</Link></li>
                            <li><Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors">Research Collaboration</Link></li>
                            <li><Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors">Government Deployment</Link></li>
                        </ul>
                    </div>

                    <div>
                        <div className="p-4 border border-slate-800 rounded bg-slate-900/50">
                            <h4 className="text-emerald-400 font-bold text-xs uppercase tracking-wider mb-2">Aligned with</h4>
                            <p className="text-slate-300 text-sm font-medium">Digital India initiatives and National AI Strategy objectives.</p>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}
