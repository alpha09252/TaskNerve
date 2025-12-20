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

        if (error || !tasks) return []

        const counts: Record<string, number> = {}
        for (const t of tasks) {
            const assignee = t.assignee_id as string
            counts[assignee] = (counts[assignee] || 0) + 1
        }

        const signals: SignalGenerated[] = []
        const WORKLOAD_THRESHOLD = 5
        let overloadedUserCount = 0

        for (const [assigneeId, count] of Object.entries(counts)) {
            if (count > WORKLOAD_THRESHOLD) {
                overloadedUserCount++
                // A. OPERATIONAL
                signals.push({
                    signal_type: 'RISK',
                    severity: 'MEDIUM',
                    title: 'High Workload Detected',
                    description: `User ${assigneeId} has ${count} active tasks, exceeding the threshold of ${WORKLOAD_THRESHOLD}.`,
                    metadata: {
                        assignee_id: assigneeId,
                        task_count: count
                    },
                    suggested_action: 'Reassign low-priority tasks to backlog.',
                    action_type: 'REBALANCE',
                    layer: 'OPERATIONAL'
                })
            }
        }

        // B. GOVERNANCE (Burnout Risk)
        if (overloadedUserCount >= 2) {
            signals.push({
                signal_type: 'RISK',
                severity: 'HIGH',
                title: 'Workforce Burnout Risk Pattern',
                description: `${overloadedUserCount} resources are operating above capacity limits.`,
                metadata: {
                    overloaded_count: overloadedUserCount
                },
                suggested_action: 'Assess capacity planning for upcoming sprint.',
                action_type: 'REVIEW',
                layer: 'GOVERNANCE'
            })
        }

        return signals
    }
}
