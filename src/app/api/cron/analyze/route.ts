import { NextRequest, NextResponse } from 'next/server'
import { runAnalysis } from '@/lib/intelligence/engine'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// This route is intended to be called by a Scheduler (e.g. Vercel Cron, pg_cron, or manual curl)
// GET /api/cron/analyze?key=SECRET
export async function GET(req: NextRequest) {
    console.log('⏰ Cron Job Triggered via HTTP')

    const cronSecret = process.env.CRON_SECRET

    // If the secret isn't configured, fail fast but don't leak config details to the caller.
    if (!cronSecret) {
        console.error('❌ Cron misconfiguration: CRON_SECRET is not set in the environment')
        return NextResponse.json({ error: 'Service unavailable' }, { status: 503 })
    }

    // 1. Security Check (API key via Authorization header or `key` query param)
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${cronSecret}`) {
        // Allow query param ONLY in development for ease of testing
        if (process.env.NODE_ENV === 'development') {
            const url = new URL(req.url)
            if (url.searchParams.get('key') !== cronSecret) {
                console.warn('⚠️ Unauthorized cron attempt rejected (Dev Mode)')
                return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
            } else {
                console.info('ℹ️ Cron allowed via query param (Development Only)')
            }
        } else {
            console.warn('⚠️ Unauthorized cron attempt rejected')
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
    }

    // 2. Run Analysis for ALL Tenants
    // In a real system, we might query all tenants and loop.
    // Here we query specific tenants we know exist or all.

    // Note: 'tenants' table access requires Service Role usually, but the function using 'createClient' uses standard headers.
    // If called from Cron, there are no user cookies. 'createClient' returns an anon client.
    // AND 'runAnalysis' assumes it acts on behalf of a user? 
    // Let's check 'runAnalysis' signature.
    // It takes (tenantId, client).

    // We need a SERVICE ROLE client to run analysis as "System".
    // We cannot use `@/lib/supabase/server`'s createClient for this because it tries to use cookies.
    // We must use `supabase-js` with `SUPABASE_SERVICE_ROLE_KEY`.

    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (!supabaseUrl || !serviceRoleKey) {
            throw new Error('Supabase configuration missing (URL or Service Role Key)')
        }

        const serviceClient = createSupabaseClient(supabaseUrl, serviceRoleKey)

        const { data: tenants } = await serviceClient.from('tenants').select('id, slug')

        const results = []
        if (tenants) {
            for (const tenant of tenants) {
                console.log(`🔍 Analyzing Tenant: ${tenant.slug} (${tenant.id})`)
                await runAnalysis(tenant.id, serviceClient)
                results.push({ tenant: tenant.slug, status: 'Analyzed' })
            }
        }

        return NextResponse.json({ success: true, results })
    } catch (e: unknown) {
        // Log the full error server-side but keep the response generic for security.
        console.error('❌ Cron Job Failed')
        if (e instanceof Error && e.message) {
            console.error('Cron Error Message:', e.message)
        }
        return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
    }
}
