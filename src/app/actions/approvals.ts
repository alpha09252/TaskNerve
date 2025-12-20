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

    if (!user) throw new Error('Unauthorized')

    // Verify user is Manager and checks Tenant isolation
    const { data: profile } = await supabase.from('user_profiles').select('id, role, tenant_id').eq('id', user.id).single()

    if (!profile || !['MANAGER', 'ADMIN', 'TENANT_ADMIN'].includes(profile.role)) {
        throw new Error('Unauthorized: Only Managers can approve tasks.')
    }

    const { data: updatedApproval, error } = await supabase
        .from('task_approvals')
        .update({
            status: decision,
            approver_id: user?.id,
            comment: comment || null,
            updated_at: new Date().toISOString()
        })
        .eq('id', approvalId)
        .eq('tenant_id', profile.tenant_id) // Strict Tenant Enforcement
        .eq('status', 'PENDING') // Optimistic locking: only touch if still pending
        .select()

    if (error) throw new Error('Failed to submit approval')

    // If no rows updated, it means it was already approved/rejected or deleted
    if (!updatedApproval || updatedApproval.length === 0) {
        throw new Error('Approval request is no longer active.')
    }

    // If Approved, move task to DONE (Complete)
    // If Rejected, move back to TODO for corrections.

    const newTaskStatus = decision === 'APPROVED' ? 'DONE' : 'TODO'

    const { error: taskUpdateError } = await supabase
        .from('tasks')
        .update({ status: newTaskStatus })
        .eq('id', taskId)
        .eq('tenant_id', profile.tenant_id) // Tenant isolation

    if (taskUpdateError) {
        console.error('Failed to update task status', { taskId, error: taskUpdateError })
        throw new Error('Failed to update task status')
    }

    revalidatePath(`/dashboard/tasks/${taskId}`)
}
