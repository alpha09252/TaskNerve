import { Rule, SignalGenerated } from './interface'
import { createClient } from '@/lib/supabase/server'
import { SupabaseClient } from '@supabase/supabase-js'

export class CycleTimeRule implements Rule {
    id = 'cycle_time'
    name = 'Cycle Time Anomaly Detection'

    async evaluate(tenantId: string, injectedClient?: SupabaseClient): Promise<SignalGenerated[]> {
        const supabase = injectedClient || await createClient()

        const thresholdDate = new Date()
        thresholdDate.setDate(thresholdDate.getDate() - 3)

        const { data: stalledTasks, error } = await supabase
            .from('tasks')
            .select('id, title, updated_at')
            .eq('tenant_id', tenantId)
            .eq('status', 'IN_PROGRESS')
            .lt('updated_at', thresholdDate.toISOString())

        if (error || !stalledTasks || stalledTasks.length === 0) return []

        const signals: SignalGenerated[] = []

        // A. OPERATIONAL
        signals.push({
            signal_type: 'ANOMALY',
            severity: 'LOW',
            title: 'Stalled Tasks Detected',
            description: `${stalledTasks.length} tasks have been In Progress but inactive for > 3 days.`,
            metadata: {
                count: stalledTasks.length,
                task_ids: stalledTasks.map(t => t.id)
            },
            suggested_action: 'Verify task status with assignee.',
            action_type: 'INVESTIGATE',
            layer: 'OPERATIONAL'
        })

        // B. GOVERNANCE
        // No specific governance signal for cycle time unless huge
        if (stalledTasks.length > 10) {
            signals.push({
                signal_type: 'ANOMALY',
                severity: 'MEDIUM',
                title: 'Process Stagnation Detected',
                description: `Significant portion of WIP is stalled. Velocity is impacted.`,
                metadata: {
                    count: stalledTasks.length
                },
                suggested_action: 'Conduct root cause analysis on blocking factors.',
                action_type: 'REVIEW',
                layer: 'GOVERNANCE'
            })
        }

        return signals
    }
}
