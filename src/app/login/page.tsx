'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardFooter } from '@/components/ui/card' // Simplified imports
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Loader2, ShieldCheck, Lock } from 'lucide-react'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        console.log('Login attempt:', { email, supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL })

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            console.log('Supabase auth response:', { data: data ? 'success' : null, error })

            if (error) {
                console.error('Auth error details:', error)
                setError(error.message)
                setLoading(false)
            } else {
                console.log('Login successful, redirecting to dashboard')
                router.refresh()
                router.push('/dashboard')
            }
        } catch (err) {
            console.error('Login error:', err)
            setError('Connection failed. Please check your .env.local configuration and network.')
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 dark:bg-slate-950 p-4">

            {/* Enterprise Header */}
            <div className="mb-8 text-center space-y-2">
                <div className="flex items-center justify-center gap-2 text-slate-900 dark:text-white">
                    <ShieldCheck className="h-8 w-8 text-blue-700" />
                    <h1 className="text-3xl font-bold tracking-tight uppercase">TaskNerve</h1>
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-widest">
                    Execution Intelligence for Global Capability Centers
                </p>
            </div>

            <Card className="w-full max-w-[400px] border-t-4 border-t-blue-700 shadow-xl rounded-sm">
                <CardContent className="pt-8 space-y-6">
                    <div className="text-center space-y-1 pb-2 border-b border-slate-100 dark:border-slate-800">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Authorized Access Only</h2>
                        <p className="text-xs text-slate-500">Secure • Governed • Explainable</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        {error && (
                            <Alert variant="destructive" className="rounded-sm py-2">
                                <AlertTitle className="text-xs font-bold">Access Denied</AlertTitle>
                                <AlertDescription className="text-xs">{error}</AlertDescription>
                            </Alert>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-xs uppercase tracking-wide font-semibold text-slate-500">Corporate ID</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="user@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="rounded-sm border-slate-300 focus:border-blue-600 focus:ring-blue-600"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-xs uppercase tracking-wide font-semibold text-slate-500">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="rounded-sm border-slate-300 focus:border-blue-600 focus:ring-blue-600"
                            />
                        </div>
                        <Button type="submit" className="w-full rounded-sm bg-slate-900 hover:bg-slate-800 text-white font-medium shadow-sm transition-all" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lock className="mr-2 h-4 w-4 opacity-70" />}
                            Authenticate
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="bg-slate-50 dark:bg-slate-900 py-3 text-center justify-center border-t border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" />
                        System monitored for compliance auditing.
                    </p>
                </CardFooter>
            </Card>
        </div>
    )
}
