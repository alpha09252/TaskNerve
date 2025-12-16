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

        // Query tasks waiting for approval and NOT updated recently? 
        // Or just updated_at < threshold?
        // Let's rely on `tasks` table `updated_at` (assuming it updates when status changes)

        const { data: stuckTasks, error } = await supabase
            .from('tasks')
            .select('id, title, updated_at')
            .eq('tenant_id', tenantId)
            .eq('status', 'WAITING_APPROVAL')
            .lt('updated_at', threshold)

        if (error) {
            console.error('Error fetching stuck tasks:', error)
            return []
        }

        if (stuckTasks && stuckTasks.length > 0) {
            return [{
                signal_type: 'BOTTLENECK',
                severity: 'MEDIUM',
                title: 'Approval Process Slow',
                description: `${stuckTasks.length} tasks have been waiting for approval for over 24 hours.`,
                metadata: {
                    stuck_count: stuckTasks.length,
                    task_ids: stuckTasks.map(t => t.id)
                }
            }]
        }

        return []
    }
}
