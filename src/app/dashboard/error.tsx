'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export default function DashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('Dashboard Error:', error)
    }, [error])

    return (
        <div className="flex h-[80vh] flex-col items-center justify-center p-8 text-center">
            <div className="bg-red-50 p-4 rounded-full mb-4">
                <AlertTriangle className="h-10 w-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
                Something went wrong
            </h2>
            <p className="text-slate-600 mb-6 max-w-md">
                We encountered an error while loading your dashboard. This might be a temporary connectivity issue or a permission problem.
            </p>
            <div className="flex gap-4">
                <Button onClick={() => reset()}>
                    Try again
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/login'}>
                    Sign In Again
                </Button>
            </div>
            {error.digest && (
                <p className="mt-8 text-xs text-slate-400 font-mono">
                    Error ID: {error.digest}
                </p>
            )}
        </div>
    )
}
