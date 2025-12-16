import { Rule, SignalGenerated } from './interface'
import { createClient } from '@/lib/supabase/server'

import { SupabaseClient } from '@supabase/supabase-js'

export class SLARiskRule implements Rule {
    id = 'sla_risk'
    name = 'SLA Deadline Risk Detection'

    async evaluate(tenantId: string, injectedClient?: SupabaseClient): Promise<SignalGenerated[]> {
        const supabase = injectedClient || await createClient()
        const now = new Date()

        // Find tasks in this tenant that are NOT Done and have passed their deadline
        // Note: Using Service Role would be better for background jobs, but here we assume "Admin" context triggers it.
        // If triggered by Admin, strict RLS is ignored? No, Admin usually bypasses RLS via Policy or we use Service Role.
        // Since we are using `createClient` from user context, this MUST be run by someone with permission (Admin or Manager).
        // BUT wait, this is "Intelligence Layer". Leaders trigger it? No, System triggers it.
        // We will assume this runs in a context that CAN read tasks (Admin/System).

        const { data: overdueTasks, error } = await supabase
            .from('tasks')
            .select('id, title, sla_deadline, assignee_id')
            .eq('tenant_id', tenantId)
            .neq('status', 'DONE')
            .lt('sla_deadline', now.toISOString())

        if (error) {
            console.error('Error fetching overdue tasks:', error)
            return []
        }

        if (overdueTasks && overdueTasks.length > 0) {
            return [{
                signal_type: 'RISK',
                severity: 'HIGH',
                title: 'SLA Breach Risk',
                description: `${overdueTasks.length} tasks are past their deadline. Immediate attention required.`,
                metadata: {
                    overdue_count: overdueTasks.length,
                    task_ids: overdueTasks.map(t => t.id)
                }
            }]
        }

        return []
    }
}
