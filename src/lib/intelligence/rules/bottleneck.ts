import { Rule, SignalGenerated } from './interface'
import { createClient } from '@/lib/supabase/server'
import { SupabaseClient } from '@supabase/supabase-js'

export class BottleneckRule implements Rule {
    id = 'approval_bottleneck'
    name = 'Approval Bottleneck Detection'

    async evaluate(tenantId: string, injectedClient?: SupabaseClient): Promise<SignalGenerated[]> {
        const supabase = injectedClient || await createClient()

        // Threshold: 24 hours ago
        const threshold = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

        const { data: stuckTasks, error } = await supabase
            .from('tasks')
            .select('id, title, updated_at')
            .eq('tenant_id', tenantId)
            .eq('status', 'WAITING_APPROVAL')
            .lt('updated_at', threshold)

        if (error || !stuckTasks || stuckTasks.length === 0) return []

        const signals: SignalGenerated[] = []

        // A. OPERATIONAL
        signals.push({
            signal_type: 'BOTTLENECK',
            severity: 'MEDIUM',
            title: 'Approval Process Slow',
            description: `${stuckTasks.length} tasks have been waiting for approval for over 24 hours.`,
            metadata: {
                stuck_count: stuckTasks.length,
                task_ids: stuckTasks.map(t => t.id)
            },
            suggested_action: 'Ping pending approvers via Slack/Email integration.',
            action_type: 'REBALANCE',
            layer: 'OPERATIONAL'
        })

        // B. GOVERNANCE
        if (stuckTasks.length > 5) {
            signals.push({
                signal_type: 'BOTTLENECK',
                severity: 'HIGH',
                title: 'High-Friction Approval Gate Detected',
                description: `Approval queues exceed standard deviation. Process efficiency is degraded.`,
                metadata: {
                    vol_score: stuckTasks.length
                },
                suggested_action: 'Audit approval chain complexity.',
                action_type: 'INVESTIGATE',
                layer: 'GOVERNANCE'
            })
        }

        return signals
    }
}
