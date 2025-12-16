import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="flex h-screen w-full bg-slate-50">
            <aside className="w-64 bg-white border-r hidden md:flex flex-col">
                <div className="p-6 border-b">
                    <h1 className="font-bold text-xl tracking-tight text-slate-900">TaskNerve</h1>
                </div>
                <nav className="flex-1 p-4">
                    <ul className="space-y-2">
                        <li>
                            <Link href="/dashboard" className="block px-4 py-2 hover:bg-slate-100 rounded-md">
                                Overview
                            </Link>
                        </li>
                        <li>
                            <Link href="/dashboard/tasks" className="block px-4 py-2 hover:bg-slate-100 rounded-md">
                                Tasks
                            </Link>
                        </li>
                    </ul>
                </nav>
                <div className="p-4 border-t text-xs text-slate-500">
                    User: {user.email}
                </div>
            </aside>
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    )
}
