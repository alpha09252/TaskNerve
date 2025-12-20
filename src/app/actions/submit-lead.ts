'use server'

import { createClient } from '@/lib/supabase/server'

export interface LeadState {
    success: boolean
    message?: string
    errors?: Record<string, string[]>
}

export async function submitLead(_prevState: LeadState | undefined, formData: FormData) {
    console.log('📝 Submitting Lead...')

    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const org = formData.get('org') as string
    const role = formData.get('role') as string
    const usecase = formData.get('usecase') as string

    // 1. Validate
    if (!name || !email || !org) {
        return { success: false, message: 'Missing required fields' }
    }

    // 2. Insert into DB
    const supabase = await createClient()

    // Note: If using anon client (which createClient returns by default for unauth users),
    // we need the RLS policy 'Enable insert for anon' to be active.

    const { error } = await supabase.from('leads').insert({
        name,
        email,
        org,
        role,
        usecase
    })

    if (error) {
        console.error('submitLead: Insert Error')
        if (error.code) console.error('submitLead error code:', error.code)
        return { success: false, message: 'Failed to submit request. Please try again.' }
    }

    // 3. Simulate Email Sending
    // In a real app, use Resend or Nodemailer here.
    console.log(`📧 [MOCK EMAIL] Sending confirmation to user`)
    console.log(`📧 [MOCK EMAIL] Alerting Sales Team: New Lead Received`)
    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail) {
        console.log(`To: ${adminEmail}`)
    } else {
        console.warn('ADMIN_EMAIL not set; skipping email log.')
    }

    return { success: true, message: 'Request received successfully' }
}
