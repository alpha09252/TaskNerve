export type SignalType = 'RISK' | 'BOTTLENECK' | 'ANOMALY' | 'TREND'
export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type ActionType = 'REBALANCE' | 'ESCALATE' | 'REVIEW' | 'INVESTIGATE'
export type Layer = 'OPERATIONAL' | 'GOVERNANCE'

export interface SignalGenerated {
    signal_type: SignalType
    severity: Severity
    title: string
    description: string
    metadata: Record<string, unknown>
    suggested_action: string
    action_type: ActionType
    layer: Layer
}

import { SupabaseClient } from '@supabase/supabase-js'

export interface Rule {
    id: string
    name: string
    evaluate(tenantId: string, injectedClient?: SupabaseClient): Promise<SignalGenerated[]>
}
