'use client'

import { Card, CardContent } from '@/components/ui/card'
import { MoreHorizontal, Send, Paperclip } from 'lucide-react'

export function EmbeddedChat() {
    return (
        <Card className="flex flex-col h-full border-slate-200 shadow-sm bg-slate-50/50">
            <div className="p-3 border-b bg-white rounded-t-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1 rounded">
                        <img
                            src="/sparkles.svg"
                            alt="AI"
                            className="w-3 h-3 invert"
                            onError={(e) => e.currentTarget.style.display = 'none'}
                        />
                        <span className="text-white text-[10px] font-bold">AI</span>
                    </div>
                    <span className="text-xs font-bold text-slate-700">TaskNerve Intelligence Assistant</span>
                </div>
                <div className="flex gap-1">
                    <MoreHorizontal className="w-4 h-4 text-slate-400" />
                </div>
            </div>
            <CardContent className="flex-1 p-4 space-y-4 overflow-auto">
                <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-slate-900">How can I assist you today?</h3>
                </div>

                <div className="space-y-2">
                    {["Explain why Cluster Delta is at risk?", "Which tasks were flagged for policy violations?", "Show trends for Finance Shared Services"].map((q, i) => (
                        <div key={i} className="bg-emerald-50/50 hover:bg-emerald-100 text-emerald-800 text-xs px-3 py-2 rounded-lg cursor-pointer border border-emerald-100 transition-colors">
                            {q}
                        </div>
                    ))}
                </div>
            </CardContent>
            <div className="p-3 border-t bg-white rounded-b-lg">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Ask about your dashboard..."
                        className="w-full pl-3 pr-10 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <Paperclip className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                        <div className="bg-blue-600 p-1 rounded-sm cursor-pointer">
                            <Send className="w-3 h-3 text-white" />
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    )
}
