'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export type Task = {
    id: string
    title: string
    description: string | null
    status: 'TODO' | 'IN_PROGRESS' | 'WAITING_APPROVAL' | 'BLOCKED' | 'DONE'
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    assignee_id: string | null
    sla_deadline: string | null
    created_at: string
}

export async function getTasks() {
    const supabase = await createClient()

    // RLS automatically filters by tenant
    const { data: tasks, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching tasks:', error)
        throw new Error('Failed to fetch tasks')
    }

    return tasks as Task[]
}

export async function createTask(formData: FormData) {
    const supabase = await createClient()

    // Get current user's tenant (RLS enforces read, but for insert we should be explicit or rely on default)
    // Actually best practice: We need to set tenant_id on insert.
    // But since we can't trust client input for tenant_id, we derive it from the user's profile on server.

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // Fetch user's tenant_id securely
    const { data: profile } = await supabase.from('user_profiles').select('tenant_id').eq('id', user.id).single()
    if (!profile) throw new Error('Profile not found')

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const priority = formData.get('priority') as string
    const sla_deadline = formData.get('sla_deadline') as string

    const { error } = await supabase.from('tasks').insert({
        title,
        description,
        priority,
        status: 'TODO',
        tenant_id: profile.tenant_id,
        reporter_id: user.id,
        sla_deadline: sla_deadline || null
    })

    if (error) {
        console.error('Error creating task:', error)
        // In a real app, return form errors
        throw new Error('Failed to create task')
    }

    revalidatePath('/dashboard/tasks')
    redirect('/dashboard/tasks')
}

export async function updateTaskStatus(taskId: string, newStatus: Task['status']) {
    const supabase = await createClient()

    // 1. Dependency Check: If moving to DONE, check for incomplete blockers
    if (newStatus === 'DONE') {
        // Find blockers that are NOT done
        const { data: blockers, error } = await supabase
            .from('task_dependencies')
            .select(`
                blocker:blocker_task_id (
                    status
                )
            `)
            .eq('blocked_task_id', taskId)

        if (error) throw new Error('Failed to check deps')

        // Define type for blocker check
        type Blocker = { blocker: { status: string } | null }
        const incompleteBlockers = blockers?.filter((d: unknown) => {
            const b = d as Blocker
            return b.blocker?.status !== 'DONE'
        })

        if (incompleteBlockers && incompleteBlockers.length > 0) {
            throw new Error('Cannot complete task: Waiting on dependencies.')
        }
    }

    const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId)

    if (error) {
        console.error('Error updating task:', error)
        throw new Error('Failed to update task')
    }

    revalidatePath('/dashboard/tasks')
}

export async function getTask(taskId: string) {
    const supabase = await createClient()

    const { data: task, error } = await supabase
        .from('tasks')
        .select(`
            *,
            assignee:assignee_id(id),
            reporter:reporter_id(id)
        `)
        .eq('id', taskId)
        .single()

    if (error) {
        console.error('Error fetching task:', error)
        return null
    }

    return task
}
