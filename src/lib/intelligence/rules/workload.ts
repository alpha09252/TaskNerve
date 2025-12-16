import { Rule, SignalGenerated } from './interface'
import { createClient } from '@/lib/supabase/server'
import { SupabaseClient } from '@supabase/supabase-js'

export class WorkloadRule implements Rule {
    id = 'workload_imbalance'
    name = 'Workload Imbalance Detection'

    async evaluate(tenantId: string, injectedClient?: SupabaseClient): Promise<SignalGenerated[]> {
        const supabase = injectedClient || await createClient()

        // Get counts of active tasks per assignee
        const { data: tasks, error } = await supabase
            .from('tasks')
            .select('assignee_id')
            .eq('tenant_id', tenantId)
            .neq('status', 'DONE')
            .not('assignee_id', 'is', null)

        if (error) {
            console.error('Error fetching workload:', error)
            return []
        }

        if (!tasks) return []

        // Aggregation
        const counts: Record<string, number> = {}
        for (const t of tasks) {
            const assignee = t.assignee_id as string
            counts[assignee] = (counts[assignee] || 0) + 1
        }

        const signals: SignalGenerated[] = []
        const WORKLOAD_THRESHOLD = 5

        for (const [assigneeId, count] of Object.entries(counts)) {
            if (count > WORKLOAD_THRESHOLD) {
                // Fetch user email for better description? 
                // For speed, strict RLS might block accessing `auth.users` directly if not Admin.
                // But `user_profiles` is accessible.

                signals.push({
                    signal_type: 'RISK',
                    severity: 'MEDIUM',
                    title: 'High Workload Detected',
                    description: `User ${assigneeId} has ${count} active tasks, exceeding the threshold of ${WORKLOAD_THRESHOLD}.`,
                    metadata: {
                        assignee_id: assigneeId,
                        task_count: count
                    }
                })
            }
        }

        return signals
    }
}
