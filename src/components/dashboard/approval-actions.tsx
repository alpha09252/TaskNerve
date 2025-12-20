'use client'

import { toast } from 'sonner'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { submitApproval } from '@/app/actions/approvals'
import { useRouter } from 'next/navigation'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface ApprovalActionsProps {
    taskId: string
    approvalId: string
    taskTitle: string
}

type ApprovalStatus = 'pending' | 'approved' | 'declined'

export function ApprovalActions({ taskId, approvalId, taskTitle }: ApprovalActionsProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [showApproveDialog, setShowApproveDialog] = useState(false)
    const [showRejectDialog, setShowRejectDialog] = useState(false)
    const [status, setStatus] = useState<ApprovalStatus>('pending')

    const handleApprove = async () => {
        setIsLoading(true)
        try {
            await submitApproval(taskId, approvalId, 'APPROVED')
            setStatus('approved')
            toast.success("Task Approved", { description: "Task has been moved to DONE status." })
            // Delay refresh to show success message
            setTimeout(() => {
                router.refresh()
            }, 1000)
        } catch (error) {
            console.error('Failed to approve:', error)
            toast.error('Approval Failed', { description: "Could not approve task. Please try again." })
            setStatus('pending')
        } finally {
            setIsLoading(false)
            setShowApproveDialog(false)
        }
    }

    const handleReject = async () => {
        setIsLoading(true)
        try {
            await submitApproval(taskId, approvalId, 'REJECTED')
            setStatus('declined')
            toast.info("Task Declined", { description: "Returned to backlog for revision." })
            // Delay refresh to show success message
            setTimeout(() => {
                router.refresh()
            }, 1000)
        } catch (error) {
            console.error('Failed to reject:', error)
            toast.error('Decline Failed', { description: "Could not decline task. Please try again." })
            setStatus('pending')
        } finally {
            setIsLoading(false)
            setShowRejectDialog(false)
        }
    }

    // Show success message after approval/rejection
    if (status === 'approved') {
        return (
            <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 animate-in fade-in duration-300">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Approved
            </Badge>
        )
    }

    if (status === 'declined') {
        return (
            <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 animate-in fade-in duration-300">
                <XCircle className="w-3 h-3 mr-1" />
                Declined
            </Badge>
        )
    }

    return (
        <>
            <div className="flex gap-1">
                <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                    onClick={() => setShowApproveDialog(true)}
                    disabled={isLoading}
                    title="Approve task"
                >
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <CheckCircle2 className="w-4 h-4" />
                    )}
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => setShowRejectDialog(true)}
                    disabled={isLoading}
                    title="Decline task"
                >
                    <XCircle className="w-4 h-4" />
                </Button>
            </div>

            {/* Approve Dialog */}
            <AlertDialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Approve Task</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to approve "{taskTitle}"? This will move the task to DONE status.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleApprove}
                            disabled={isLoading}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Approving...
                                </>
                            ) : (
                                'Approve'
                            )}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Reject Dialog */}
            <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Decline Task</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to decline "{taskTitle}"? This will move the task back to TODO status for corrections.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleReject}
                            disabled={isLoading}
                            variant="destructive"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Declining...
                                </>
                            ) : (
                                'Decline'
                            )}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
