'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const navClasses = `fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-slate-950/80 backdrop-blur-md border-b border-slate-800 py-3' : 'bg-transparent py-6'}`

    return (
        <nav className={navClasses}>
            <div className="container mx-auto px-6 flex justify-between items-center">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-blue-600 rounded-sm flex items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-blue-400 opacity-20 group-hover:opacity-40 transition-opacity animate-pulse"></div>
                        <span className="text-white font-bold text-lg relative z-10">TN</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-white font-bold tracking-wider text-sm leading-none">TaskNerve</span>
                        <span className="text-slate-400 text-[10px] tracking-widest uppercase leading-none">Platform</span>
                    </div>
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-8">
                    {[
                        { label: 'The Gap', href: '#context' },
                        { label: 'Platform', href: '#architecture' },
                        { label: 'Capabilities', href: '#capabilities' },
                        { label: 'Security', href: '#security' }
                    ].map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="text-slate-300 hover:text-white text-sm font-medium tracking-wide transition-colors relative group"
                        >
                            {item.label}
                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full"></span>
                        </Link>
                    ))}
                    <Link
                        href="#get-started"
                        className="px-5 py-2 bg-white text-slate-950 hover:bg-slate-200 text-xs font-bold uppercase tracking-wider rounded-sm transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                    >
                        Request Pilot Access
                    </Link>
                    <Link
                        href="/login"
                        className="text-slate-400 hover:text-white text-xs font-medium uppercase tracking-wide"
                    >
                        Sign In
                    </Link>
                </div>

                {/* Mobile Menu Toggle */}
                <button
                    className="md:hidden text-white"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 bg-slate-950 border-b border-slate-800 p-6 md:hidden flex flex-col gap-4 shadow-xl"
                >
                    {[
                        { label: 'The Gap', href: '#context' },
                        { label: 'Platform', href: '#architecture' },
                        { label: 'Capabilities', href: '#capabilities' },
                        { label: 'Security', href: '#security' }
                    ].map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="text-slate-300 hover:text-white text-sm font-medium"
                        >
                            {item.label}
                        </Link>
                    ))}
                    <Link
                        href="#get-started"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="px-5 py-3 bg-blue-600 text-white text-center font-bold uppercase tracking-wider rounded-sm"
                    >
                        Request Pilot Access
                    </Link>
                </motion.div>
            )}
        </nav>
    )
}
