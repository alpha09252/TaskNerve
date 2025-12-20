'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { X, Send, Sparkles, BrainCircuit, Loader2 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

export function ChatWidget({ context, role }: { context: Record<string, unknown>, role?: string }) {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Array<{ role: string, content: string, id: string }>>([])
    const [localInput, setLocalInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const roleBasedSuggestions: Record<string, string[]> = {
        'LEADER': [
            "Draft an intervention email for the SLA breach",
            "Show governance risk heatmap",
            "Synthesize recent signals into a 3-bullet summary"
        ],
        'MANAGER': [
            "List tasks that I should re-assign",
            "Show who is overloaded right now",
            "Analyze workflow bottlenecks"
        ],
        'TEAM_MEMBER': [
            "What is my next priority?",
            "Do I have any overdue tasks?",
            "Summarize my recent work"
        ]
    }

    const suggestions = roleBasedSuggestions[role as string] || [
        "What are the top risks?",
        "Show critical SLA breaches",
        "Explain the intelligence signals"
    ]

    const handleSend = async (text: string) => {
        if (!text.trim() || isLoading) return

        const userMsg = { role: 'user', content: text, id: Date.now().toString() }
        setMessages(prev => [...prev, userMsg])
        setLocalInput('')
        setIsLoading(true)

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMsg],
                    dataContext: context
                })
            })

            if (!response.ok) throw new Error(response.statusText)

            // Stream handling
            const reader = response.body?.getReader()
            const decoder = new TextDecoder()
            let aiMsgContent = ''
            const aiMsgId = (Date.now() + 1).toString()

            setMessages(prev => [...prev, { role: 'assistant', content: '', id: aiMsgId }])

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read()
                    if (done) break
                    const text = decoder.decode(value, { stream: true })
                    aiMsgContent += text
                    setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, content: aiMsgContent } : m))
                }
            }
        } catch (err) {
            console.error('Chat failed', err)
            setMessages(prev => [...prev, { role: 'assistant', content: 'Error: Could not reach Intelligence Engine.', id: Date.now().toString() }])
        } finally {
            setIsLoading(false)
        }
    }

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        handleSend(localInput)
    }

    if (!isOpen) {
        return (
            <Button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-xl z-50 bg-blue-600 hover:bg-blue-700 transition-transform hover:scale-105"
            >
                <Sparkles className="h-6 w-6 text-white" />
            </Button>
        )
    }

    return (
        <Card className="fixed bottom-6 right-6 w-96 h-[600px] flex flex-col shadow-2xl z-50 bg-white border-none ring-1 ring-slate-900/5">
            <CardHeader className="p-4 border-b bg-slate-900 text-white rounded-t-lg flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-bold flex items-center gap-2 uppercase tracking-wide">
                    <BrainCircuit className="h-4 w-4 text-blue-400" />
                    Intelligence Assistant
                </CardTitle>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-300 hover:text-white hover:bg-slate-800" onClick={() => setIsOpen(false)}>
                    <X className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="mt-8 space-y-6">
                        <div className="text-center space-y-2">
                            <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Sparkles className="w-6 h-6 text-blue-600" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">How can I help you optimize?</h3>
                            <p className="text-xs text-slate-500 max-w-[200px] mx-auto">
                                I have access to real-time risk data and tenant intelligence.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            {suggestions.map((s) => (
                                <button
                                    key={s}
                                    onClick={() => handleSend(s)}
                                    className="w-full text-left p-3 text-xs bg-white rounded-md border border-slate-200 hover:border-blue-300 hover:text-blue-700 transition-colors shadow-sm"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                {messages.map(m => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${m.role === 'user'
                            ? 'bg-blue-600 text-white rounded-tr-sm'
                            : 'bg-white text-slate-800 border border-slate-100 rounded-tl-sm'
                            }`}>
                            {m.role === 'assistant' && (
                                <div className="flex items-center gap-1 mb-1 opacity-50 text-[10px] font-bold uppercase tracking-wider">
                                    <BrainCircuit className="w-3 h-3" /> System
                                </div>
                            )}
                            {m.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm p-4 text-sm flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            <span className="text-slate-500 text-xs">Processing signals...</span>
                        </div>
                    </div>
                )}
            </CardContent>
            <CardFooter className="p-3 border-t bg-white rounded-b-lg">
                <form onSubmit={onSubmit} className="flex w-full gap-2 relative">
                    <Input
                        value={localInput}
                        onChange={(e) => setLocalInput(e.target.value)}
                        placeholder="Query the intelligence engine..."
                        className="flex-1 pr-10 border-slate-200 focus-visible:ring-blue-600"
                    />
                    <Button type="submit" size="icon" disabled={isLoading} className="absolute right-1 top-1 h-8 w-8 bg-blue-600 hover:bg-blue-700">
                        <Send className="h-3 w-3" />
                    </Button>
                </form>
            </CardFooter>
        </Card>
    )
}
