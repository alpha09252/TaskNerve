'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ChevronDown } from 'lucide-react'

export function HeroSection() {
    return (
        <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-950 pt-32 pb-20">
            {/* Background Effects */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20"></div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none"></div>
            </div>

            <div className="container mx-auto px-6 relative z-10 text-center mb-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm mb-8 text-xs font-medium text-blue-400">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        The Intelligence Layer for Multi-Tenant Execution
                    </div>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                    className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white mb-8"
                >
                    TaskNerve
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                    className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto mb-12 leading-relaxed"
                >
                    A governance-first task orchestration platform enabling <span className="text-white">secure autonomy</span>, <span className="text-white">predictive oversight</span>, and <span className="text-white">nationally scalable execution</span> for GCCs and public sector operations.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <Link
                        href="#get-started"
                        className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm uppercase tracking-widest rounded-sm transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] flex items-center gap-2 group w-full sm:w-auto justify-center"
                    >
                        Request Pilot Access
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                        href="#architecture"
                        className="px-8 py-4 bg-transparent border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-bold text-sm uppercase tracking-widest rounded-sm transition-all w-full sm:w-auto justify-center"
                    >
                        View Architecture
                    </Link>
                </motion.div>
            </div>

            {/* Dashboard Visual - Priority 1 Fix */}
            <motion.div
                initial={{ opacity: 0, y: 50, rotateX: 20 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                className="container mx-auto px-6 relative z-10 perspective-[2000px] group"
            >
                <div className="relative rounded-xl border border-slate-700/50 bg-slate-900/50 shadow-[0_0_50px_rgba(59,130,246,0.1)] overflow-hidden transform transition-transform duration-700 group-hover:scale-[1.01]">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-50" />
                    <Image
                        src="/dashboard-preview.png"
                        alt="TaskNerve Operational Dashboard"
                        width={1400}
                        height={800}
                        className="w-full h-auto rounded-xl shadow-2xl"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-40 pointer-events-none" />
                </div>
            </motion.div>

            {/* Clients Strip */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.8 }}
                className="container mx-auto px-6 mt-20 pt-10 border-t border-slate-800/50 text-center"
            >
                <p className="text-slate-500 text-xs font-bold tracking-widest uppercase mb-6">Designed For</p>
                <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                    {['Government Ministries', 'GCC Operations', 'CPSUs', 'State IT Bodies'].map((client, i) => (
                        <div key={i} className="flex items-center gap-2 text-slate-300 font-semibold">
                            <div className="w-2 h-2 bg-slate-600 rounded-sm rotate-45"></div>
                            {client}
                        </div>
                    ))}
                </div>
            </motion.div>
        </section>
    )
}
