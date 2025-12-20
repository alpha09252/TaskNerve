import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { SystemContextBar } from '@/components/layout/system-context-bar'
import { LayoutDashboard, ListTodo, Activity, Server, Settings } from 'lucide-react'
import { DashboardNav } from '@/components/dashboard/dashboard-nav'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch profile for role
    const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', user.id).single()

    return (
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
                <SystemContextBar userEmail={user.email!} role={profile?.role} />
                <div className="flex-1 overflow-auto bg-slate-50/50">
                    {children}
                </div>
            </main>
        </div>
    )
}
