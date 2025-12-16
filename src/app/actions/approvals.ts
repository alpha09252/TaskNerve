'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function requestApproval(taskId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // 1. Update task status AND create approval record transaction-like
    // Supabase doesn't support easy transactions via JS client without RPC, 
    // so we do it in two steps (checking errors).

    // Get current tenant
    const { data: profile } = await supabase.from('user_profiles').select('tenant_id').eq('id', user.id).single()

    // Create Approval Request
    const { error: approvalError } = await supabase.from('task_approvals').insert({
        tenant_id: profile?.tenant_id,
        task_id: taskId,
        approver_role: 'MANAGER',
        status: 'PENDING'
    })

    if (approvalError) throw new Error('Failed to create approval request')

    // Update Task Status
    const { error: taskError } = await supabase
        .from('tasks')
        .update({ status: 'WAITING_APPROVAL' })
        .eq('id', taskId)

    if (taskError) throw new Error('Failed to update task status')

    revalidatePath(`/dashboard/tasks/${taskId}`)
    revalidatePath('/dashboard/tasks')
}

export async function submitApproval(taskId: string, approvalId: string, decision: 'APPROVED' | 'REJECTED', comment?: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Verify user is Manager (RLS handles this but good to fail fast)
    // Actually RLS policy allows Managers to UPDATE approvals.

    const { error } = await supabase
        .from('task_approvals')
        .update({
            status: decision,
            approver_id: user?.id,
            comment: comment || null,
            updated_at: new Date().toISOString()
        })
        .eq('id', approvalId)

    if (error) throw new Error('Failed to submit approval')

    // If Approved, move task to IN_PROGRESS (or DONE depending on flow, let's say IN_PROGRESS)
    // If Rejected, move back to IN_PROGRESS or TODO for corrections.

    const newTaskStatus = decision === 'APPROVED' ? 'IN_PROGRESS' : 'TODO'

    await supabase.from('tasks').update({ status: newTaskStatus }).eq('id', taskId)

    revalidatePath(`/dashboard/tasks/${taskId}`)
}
