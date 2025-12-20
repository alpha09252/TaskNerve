import { createClient } from '@/lib/supabase/server'
import { Rule, SignalGenerated } from './rules/interface'
import { SLARiskRule } from './rules/sla-risk'
import { BottleneckRule } from './rules/bottleneck'
import { WorkloadRule } from './rules/workload'
import { CycleTimeRule } from './rules/cycle-time'

const REGISTERED_RULES: Rule[] = [
    new SLARiskRule(),
    new BottleneckRule(),
    new WorkloadRule(),
    new CycleTimeRule()
]

import { SupabaseClient } from '@supabase/supabase-js'

export async function runAnalysis(tenantId: string, injectedClient?: SupabaseClient) {
    const supabase = injectedClient || await createClient()
    const allSignals: SignalGenerated[] = []

    console.log(`Running Analysis for Tenant: ${tenantId}`)

    // 1. Evaluate all rules
    for (const rule of REGISTERED_RULES) {
        try {
            const signals = await rule.evaluate(tenantId, supabase)
            allSignals.push(...signals)
        } catch (e) {
            console.error(`Rule ${rule.name} failed:`, e)
        }
    }

    // 2. Persist Signals
    if (allSignals.length > 0) {
        const { error } = await supabase.from('intelligence_signals').insert(
            allSignals.map(s => ({
                tenant_id: tenantId,
                signal_type: s.signal_type,
                severity: s.severity,
                title: s.title,
                description: s.description,
                metadata: {
                    ...s.metadata,
                    suggested_action: s.suggested_action,
                    action_type: s.action_type,
                    layer: s.layer
                }
            }))
        )

        if (error) {
            console.error('Failed to save signals:', error)
            throw new Error('Signal persistence failed')
        }
        console.log(`Saved ${allSignals.length} new signals.`)
    } else {
        console.log('No signals generated.')
    }

    return allSignals
}
