'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Send, Loader2, BrainCircuit } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

export function EmbeddedChat({ context, role }: { context?: Record<string, unknown>, role?: string }) {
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
            "Which teams are consistently late?",
            "Where are approval delays happening?",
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
                    dataContext: context || {}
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

    return (
        <Card className="flex flex-col h-full border-slate-200 shadow-sm bg-slate-50/50">
            <div className="p-3 border-b bg-white rounded-t-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1 rounded flex items-center justify-center w-5 h-5">
                        <BrainCircuit className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-xs font-bold text-slate-700">TaskNerve Intelligence Assistant</span>
                </div>
            </div>
            <CardContent className="flex-1 p-4 space-y-4 overflow-auto" ref={scrollRef}>
                {messages.length === 0 ? (
                    <>
                        <div className="space-y-1">
                            <h3 className="text-sm font-semibold text-slate-900">How can I assist you today?</h3>
                        </div>

                        <div className="space-y-2">
                            {suggestions.map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSend(q)}
                                    className="w-full text-left bg-emerald-50/50 hover:bg-emerald-100 text-emerald-800 text-xs px-3 py-2 rounded-lg cursor-pointer border border-emerald-100 transition-colors"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="space-y-3">
                        {messages.map(m => (
                            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-lg px-3 py-2 text-xs shadow-sm ${m.role === 'user'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-slate-800 border border-slate-100'
                                    }`}>
                                    {m.role === 'assistant' && (
                                        <div className="flex items-center gap-1 mb-1 opacity-50 text-[9px] font-bold uppercase tracking-wider">
                                            <BrainCircuit className="w-2.5 h-2.5" /> System
                                        </div>
                                    )}
                                    {m.content.split('\n').map((line, i) => (
                                        <div key={i} className={`min-h-[20px] ${line.match(/^\d+\.|^-/) ? "pl-2 mb-1" : "mb-1"}`}>
                                            {line.split(/(\*\*.*?\*\*)/g).map((part, j) =>
                                                part.startsWith('**') && part.endsWith('**')
                                                    ? <strong key={j} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>
                                                    : part
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-slate-100 rounded-lg p-3 text-xs flex items-center gap-2">
                                    <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
                                    <span className="text-slate-500">Processing signals...</span>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
            <div className="p-3 border-t bg-white rounded-b-lg">
                <form onSubmit={onSubmit} className="relative">
                    <input
                        type="text"
                        value={localInput}
                        onChange={(e) => setLocalInput(e.target.value)}
                        placeholder="Ask about your dashboard..."
                        className="w-full pl-3 pr-10 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !localInput.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 p-1 rounded-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
                    >
                        {isLoading ? (
                            <Loader2 className="w-3 h-3 text-white animate-spin" />
                        ) : (
                            <Send className="w-3 h-3 text-white" />
                        )}
                    </button>
                </form>
            </div>
        </Card>
    )
}
