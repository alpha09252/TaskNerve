'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { MessageCircle, X, Send } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

export function ChatWidget({ context }: { context: Record<string, unknown> }) {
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!localInput.trim() || isLoading) return

        const userMsg = { role: 'user', content: localInput, id: Date.now().toString() }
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
            setMessages(prev => [...prev, { role: 'assistant', content: 'Error: Could not reach AI.', id: Date.now().toString() }])
        } finally {
            setIsLoading(false)
        }
    }

    if (!isOpen) {
        return (
            <Button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-4 right-4 h-12 w-12 rounded-full shadow-lg z-50"
            >
                <MessageCircle className="h-6 w-6" />
            </Button>
        )
    }

    return (
        <Card className="fixed bottom-4 right-4 w-80 md:w-96 h-[500px] flex flex-col shadow-xl z-50 bg-white">
            <CardHeader className="p-4 border-b flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-blue-500" />
                    TaskNerve Assistant
                </CardTitle>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsOpen(false)}>
                    <X className="h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="text-sm text-slate-500 text-center mt-20">
                        Ask me about your dashboard...
                    </div>
                )}
                {messages.map(m => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 text-sm ${m.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-900'
                            }`}>
                            {m.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-slate-100 rounded-lg p-3 text-sm animate-pulse">
                            Thinking...
                        </div>
                    </div>
                )}
            </CardContent>
            <CardFooter className="p-3 border-t">
                <form onSubmit={handleSubmit} className="flex w-full gap-2">
                    <Input
                        value={localInput}
                        onChange={(e) => setLocalInput(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={isLoading}>
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </CardFooter>
        </Card>
    )
}
