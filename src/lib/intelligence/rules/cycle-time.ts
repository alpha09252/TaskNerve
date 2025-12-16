import { Rule, SignalGenerated } from './interface'
import { createClient } from '@/lib/supabase/server'
import { SupabaseClient } from '@supabase/supabase-js'

export class CycleTimeRule implements Rule {
    id = 'cycle_time'
    name = 'Cycle Time Anomaly Detection'

    async evaluate(tenantId: string, injectedClient?: SupabaseClient): Promise<SignalGenerated[]> {
        const supabase = injectedClient || await createClient()

        // Find tasks currently IN_PROGRESS
        // We use `updated_at` as a proxy for "last moved", OR we assume they moved to In Progress when created?
        // Ideally we track state transitions. For now, let's use `created_at` if status is in progress?
        // Or better: `updated_at`. If it's been IN PROGRESS and NOT updated for 3 days, it's "stalled".
        // If it IS updated but still in progress for 7 days, it's "Long Running".
        // Let's go with "Stalled" logic: In Progress and not updated for 3 days.

        const thresholdDate = new Date()
        thresholdDate.setDate(thresholdDate.getDate() - 3)

        const { data: stalledTasks, error } = await supabase
            .from('tasks')
            .select('id, title, updated_at')
            .eq('tenant_id', tenantId)
            .eq('status', 'IN_PROGRESS')
            .lt('updated_at', thresholdDate.toISOString())

        if (error) {
            console.error('Error fetching cycle time data:', error)
            return []
        }

        const signals: SignalGenerated[] = []

        if (stalledTasks && stalledTasks.length > 0) {
            signals.push({
                signal_type: 'ANOMALY',
                severity: 'LOW',
                title: 'Stalled Tasks Detected',
                description: `${stalledTasks.length} tasks have been In Progress but inactive for > 3 days.`,
                metadata: {
                    count: stalledTasks.length,
                    task_ids: stalledTasks.map(t => t.id)
                }
            })
        }

        return signals
    }
}
