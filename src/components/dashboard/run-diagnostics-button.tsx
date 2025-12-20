'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Terminal, Loader2 } from 'lucide-react'
import { triggerAnalysis } from '@/app/actions/analyze'
import { toast } from 'sonner'

export function RunDiagnosticsButton() {
    const [isLoading, setIsLoading] = useState(false)

    const handleRun = async () => {
        setIsLoading(true)
        try {
            const result = await triggerAnalysis()
            if (result.success) {
                toast.success("Intelligence Engine Analysis Complete", {
                    description: `Analyzed ${result.taskCount} tasks. ${result.signalCount} new signals generated.`,
                    duration: 5000,
                })
            } else {
                toast.error("Analysis Failed", {
                    description: (result as { error?: string; message?: string } | undefined)?.error
                        || (result as { error?: string; message?: string } | undefined)?.message
                        || "An unknown error occurred.",
                })
            }
        } catch (error: unknown) {
            console.error(error)
            toast.error("Analysis Error", {
                description: error instanceof Error ? error.message : "Failed to trigger analysis.",
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Button
            size="sm"
            variant="outline"
            className="gap-2 text-xs font-mono border-slate-300 hover:bg-slate-100"
            onClick={handleRun}
            disabled={isLoading}
        >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Terminal className="w-3.5 h-3.5" />}
            {isLoading ? 'ANALYZING...' : 'RUN_DIAGNOSTICS'}
        </Button>
    )
}
