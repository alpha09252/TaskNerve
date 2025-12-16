'use client'

import React from 'react'
import { Section } from './Section'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

export function GetStartedSection() {
    return (
        <Section id="get-started" className="bg-slate-950">
            <div className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col md:flex-row shadow-2xl">
                <div className="p-8 md:p-12 md:w-1/2 bg-blue-600 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,.1)_50%,transparent_75%,transparent_100%)] bg-[length:250%_250%,100%_100%] bg-[position:-100%_0,0_0] animate-[shimmer_5s_infinite_linear]"></div>
                    <div className="relative z-10">
                        <div className="text-blue-200 font-bold tracking-widest uppercase text-xs mb-4">Get Started</div>
                        <h2 className="text-3xl font-bold mb-6">Request Pilot Access</h2>
                        <p className="text-blue-100 mb-8 leading-relaxed">
                            Explore TaskNerve for your organization. Submit your details and our team will contact you to discuss pilot program options tailored to your requirements.
                        </p>
                        <ul className="space-y-3 mb-8">
                            <li className="flex items-center gap-2 text-sm font-medium"><div className="w-1.5 h-1.5 bg-white rounded-full"></div> Pilot Programs</li>
                            <li className="flex items-center gap-2 text-sm font-medium"><div className="w-1.5 h-1.5 bg-white rounded-full"></div> RFP Ready Documentation</li>
                            <li className="flex items-center gap-2 text-sm font-medium"><div className="w-1.5 h-1.5 bg-white rounded-full"></div> GeM Compatible</li>
                        </ul>
                    </div>
                    <div className="relative z-10 text-xs text-blue-200 opacity-70">
                        Your information will be handled in accordance with government data protection guidelines.
                    </div>
                </div>

                <div className="p-8 md:p-12 md:w-1/2 bg-slate-950">
                    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
                            <Input className="bg-slate-900 border-slate-800 text-white focus:ring-blue-500" placeholder="Dr. Aditi Sharma" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase">Official Email</label>
                            <Input className="bg-slate-900 border-slate-800 text-white focus:ring-blue-500" placeholder="aditi.s@gov.in" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase">Organization</label>
                                <Input className="bg-slate-900 border-slate-800 text-white focus:ring-blue-500" placeholder="Ministry of..." />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase">Role</label>
                                <Select>
                                    <SelectTrigger className="bg-slate-900 border-slate-800 text-white">
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="leadership">Leadership</SelectItem>
                                        <SelectItem value="technical">Technical Lead</SelectItem>
                                        <SelectItem value="pm">Project Manager</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase">Use Case</label>
                            <Textarea className="bg-slate-900 border-slate-800 text-white focus:ring-blue-500 min-h-[80px]" placeholder="Briefly describe your requirements..." />
                        </div>

                        <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-12 uppercase tracking-wide mt-4">
                            Submit Pilot Request
                        </Button>
                    </form>
                </div>
            </div>
        </Section>
    )
}
