'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2, Check } from 'lucide-react'
import { executeSignalAction } from '@/app/actions/governance'

interface Props {
    signalId: string
    actionType: string
}

export function SignalActionButton({ signalId, actionType }: Props) {
    const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'DONE' | 'ERROR'>('IDLE')
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const handleExecute = async () => {
        setErrorMessage(null)
        setStatus('LOADING')
        try {
            await executeSignalAction(signalId, actionType)
            setStatus('DONE')
        } catch (e) {
            console.error('Signal action execution failed:', e)
            setStatus('ERROR')
            // Avoid leaking overly-technical details to the user, but surface that something went wrong.
            setErrorMessage('Unable to execute action. Please try again or contact an administrator.')
        }
    }

    if (status === 'DONE') {
        return (
            <Button size="sm" variant="outline" className="h-6 text-[10px] px-2 text-emerald-600 border-emerald-200 bg-emerald-50" disabled>
                <Check className="w-3 h-3 mr-1" /> Executed
            </Button>
        )
    }

    return (
        <div className="flex flex-col gap-1">
            <Button
                size="sm"
                variant={status === 'ERROR' ? 'destructive' : 'outline'}
                className="h-6 text-[10px] px-2"
                onClick={handleExecute}
                disabled={status === 'LOADING'}
            >
                {status === 'LOADING' ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                {status === 'LOADING' ? 'Executing...' : status === 'ERROR' ? 'Retry' : 'Execute'}
            </Button>
            {status === 'ERROR' && errorMessage && (
                <span className="text-[10px] text-red-500">{errorMessage}</span>
            )}
        </div>
    )
}
