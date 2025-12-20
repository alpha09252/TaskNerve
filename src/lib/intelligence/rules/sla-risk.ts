import { Rule, SignalGenerated } from './interface'
import { createClient } from '@/lib/supabase/server'
import { SupabaseClient } from '@supabase/supabase-js'

export class SLARiskRule implements Rule {
    id = 'sla_risk'
    name = 'SLA Deadline Risk Detection'

    async evaluate(tenantId: string, injectedClient?: SupabaseClient): Promise<SignalGenerated[]> {
        const supabase = injectedClient || await createClient()
        const now = new Date()

        const { data: overdueTasks, error } = await supabase
            .from('tasks')
            .select('id, title, sla_deadline, assignee_id')
            .eq('tenant_id', tenantId)
            .neq('status', 'DONE')
            .lt('sla_deadline', now.toISOString())

        if (error || !overdueTasks) return []

        const signals: SignalGenerated[] = []

        if (overdueTasks.length > 0) {
            // A. OPERATIONAL SIGNAL (Detailed, for Tenant Managers)
            signals.push({
                signal_type: 'RISK',
                severity: 'HIGH',
                title: 'SLA Breach Risk detected',
                description: `${overdueTasks.length} tasks are past their deadline. Immediate intervention required to mitigate penalty risks.`,
                metadata: {
                    overdue_count: overdueTasks.length,
                    task_ids: overdueTasks.map(t => t.id)
                },
                suggested_action: 'Reallocate resources to critical path or negotiate extension.',
                action_type: 'ESCALATE',
                layer: 'OPERATIONAL'
            })

            // B. GOVERNANCE SIGNAL (Sanitized Pattern, for Platform Leaders)
            // Only fire if significant
            if (overdueTasks.length >= 3) {
                signals.push({
                    signal_type: 'RISK',
                    severity: 'HIGH',
                    title: 'Systemic SLA Non-Compliance Pattern',
                    description: `Multiple execution units are failing to meet delivery gates. Governance review recommended.`,
                    metadata: {
                        risk_score: overdueTasks.length * 10
                    },
                    suggested_action: 'Initiate Governance Review for Tenant Operational Maturity.',
                    action_type: 'REVIEW',
                    layer: 'GOVERNANCE'
                })
            }
        }

        return signals
    }
}
