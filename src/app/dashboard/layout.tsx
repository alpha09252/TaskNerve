import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import React from 'react'
import { SystemContextBar } from '@/components/layout/system-context-bar'
import { DashboardNav } from '@/components/dashboard/dashboard-nav'
import { DashboardErrorBoundary } from './dashboard-error-boundary'
import { ErrorFallback } from './error-fallback'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    try {
        const supabase = await createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        
        if (authError) {
            console.error('Auth error:', authError)
            redirect('/login')
        }
        
        if (!user) {
            redirect('/login')
        }

        // Fetch profile for role with error handling
        const { data: profile, error: profileError } = await supabase
            .from('user_profiles')
            .select('role')
            .eq('id', user.id)
            .single()

        if (profileError) {
            console.error('Profile error:', profileError)
            // Continue without profile - user can still access dashboard with limited functionality
        }

        return (
            <DashboardErrorBoundary>
                <div className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans">
                    <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden md:flex flex-col text-slate-300">
                        <div className="h-14 flex items-center px-6 border-b border-slate-800 bg-slate-950">
                            <div className="font-bold text-lg tracking-wider text-white flex items-center gap-2">
                                <div className="w-3 h-3 bg-blue-500 rounded-sm" />
                                TaskNerve
                            </div>
                        </div>
                        <DashboardNav role={profile?.role} />
                        <div className="p-4 border-t border-slate-800 bg-slate-950">
                            <form action={async () => {
                                'use server'
                                await import('@/app/actions/auth').then(m => m.signOut())
                            }}>
                                <button className="text-xs text-red-400 hover:text-red-300 font-medium uppercase tracking-wide flex items-center gap-2">
                                    Log out
                                </button>
                            </form>
                        </div>
                    </aside>
                    <main className="flex-1 flex flex-col overflow-hidden">
                        <SystemContextBar userEmail={user.email || 'User'} role={profile?.role} />
                        <div className="flex-1 overflow-auto bg-slate-50/50">
                            {children}
                        </div>
                    </main>
                </div>
            </DashboardErrorBoundary>
        )
    } catch (error) {
        console.error('Dashboard layout error:', error)
        return <ErrorFallback 
            title="Dashboard Error" 
            message="Unable to load dashboard. Please try refreshing the page." 
        />
    }
}
