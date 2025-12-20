'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

async function checkManagerRole() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data: profile } = await supabase.from('user_profiles').select('role, tenant_id').eq('id', user.id).single()
    if (!profile || !['MANAGER', 'ADMIN', 'TENANT_ADMIN'].includes(profile.role)) {
        throw new Error('Unauthorized: Only Managers can perform this action.')
    }
    return { supabase, user, profile }
}

export async function assignTask(taskId: string, assigneeId: string) {
    const { supabase, profile } = await checkManagerRole()

    const { error } = await supabase
        .from('tasks')
        .update({ assignee_id: assigneeId })
        .eq('id', taskId)
        .eq('tenant_id', profile.tenant_id) // Strict Tenant Enforcement

    if (error) throw new Error('Failed to reassign task')

    revalidatePath(`/dashboard/tasks/${taskId}`)
    revalidatePath('/dashboard/tasks')
    revalidatePath('/dashboard')
}

export async function escalateTask(taskId: string) {
    const { supabase, profile } = await checkManagerRole()

    const { error } = await supabase
        .from('tasks')
        .update({ priority: 'CRITICAL' })
        .eq('id', taskId)
        .eq('tenant_id', profile.tenant_id)

    if (error) throw new Error('Failed to escalate task')

    revalidatePath(`/dashboard/tasks/${taskId}`)
    revalidatePath('/dashboard/tasks')
    revalidatePath('/dashboard')
}

export async function deEscalateTask(taskId: string) {
    const { supabase, profile } = await checkManagerRole()

    const { error } = await supabase
        .from('tasks')
        .update({ priority: 'MEDIUM' }) // Revert to Standard
        .eq('id', taskId)
        .eq('tenant_id', profile.tenant_id)

    if (error) throw new Error('Failed to de-escalate task')

    revalidatePath(`/dashboard/tasks/${taskId}`)
    revalidatePath('/dashboard/tasks')
    revalidatePath('/dashboard')
}

export async function removeDependency(blockedTaskId: string, blockerTaskId: string) {
    const { supabase, profile } = await checkManagerRole()

    const { error } = await supabase
        .from('task_dependencies')
        .delete()
        .eq('blocked_task_id', blockedTaskId)
        .eq('blocker_task_id', blockerTaskId)
        .eq('tenant_id', profile.tenant_id)

    if (error) throw new Error('Failed to remove dependency')

    revalidatePath(`/dashboard/tasks/${blockedTaskId}`)
}
