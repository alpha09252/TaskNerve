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
        console.error('getTasks: Failed to fetch tasks')
        return []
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
    const assignee_id = formData.get('assignee_id') as string

    const { error } = await supabase.from('tasks').insert({
        title,
        description,
        priority,
        status: 'TODO',
        tenant_id: profile.tenant_id,
        reporter_id: user.id,
        assignee_id: assignee_id || null,
        sla_deadline: sla_deadline || null
    })

    if (error) {
        console.error('createTask: Failed to create task')
        if (error.code) console.error('createTask error code:', error.code)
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
        console.error('updateTaskStatus: Failed to update task')
        if (error.code) console.error('updateTaskStatus error code:', error.code)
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
        console.error('getTask: Failed to fetch task')
        return null
    }

    return task
}

export async function addTaskNote(taskId: string, note: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const maxRetries = 3
    let retryCount = 0

    while (retryCount < maxRetries) {
        try {
            // Get current task description and updated_at for optimistic locking
            const { data: task, error: taskError } = await supabase
                .from('tasks')
                .select('description, updated_at')
                .eq('id', taskId)
                .single()
            
            if (taskError) throw new Error(`Failed to fetch task: ${taskError.message || taskError}`)
            if (!task) throw new Error('Task not found')

            const timestamp = new Date().toISOString()
            const email = user.email || 'User'
            const newEntry = `\n\n--- Note by ${email} at ${timestamp} ---\n${note}`

            // Append
            const newDescription = (task.description || '') + newEntry
            const newUpdatedAt = new Date().toISOString()

            // Attempt atomic update with optimistic locking using updated_at
            const { error: updateError, data: updatedRows } = await supabase
                .from('tasks')
                .update({ 
                    description: newDescription,
                    updated_at: newUpdatedAt
                })
                .eq('id', taskId)
                .eq('updated_at', task.updated_at) // Only update if not modified
                .select()

            if (updateError) {
                if (retryCount === maxRetries - 1) {
                    throw new Error('Failed to add note after multiple attempts')
                }
                retryCount++
                continue // Retry on conflict
            }

            // If no rows were updated, it means the task was modified by another process
            if (!updatedRows || updatedRows.length === 0) {
                if (retryCount === maxRetries - 1) {
                    throw new Error('Task was modified by another process')
                }
                retryCount++
                continue // Retry
            }

            // Success
            revalidatePath(`/dashboard/tasks/${taskId}`)
            return

        } catch (error) {
            if (retryCount === maxRetries - 1) {
                throw error
            }
            retryCount++
            // Wait before retry (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 100))
        }
    }
}
