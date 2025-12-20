'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ListTodo, Activity, Server, Settings } from 'lucide-react'

interface DashboardNavProps {
    role?: string
}

export function DashboardNav({ role }: DashboardNavProps) {
    const pathname = usePathname()

    const isActive = (href: string) => pathname === href

    return (
        <nav className="flex-1 p-3 space-y-0.5">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-600 mb-3 mt-4">Platform</p>

            <Link
                href="/dashboard"
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive('/dashboard')
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700/50'
                    : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                    }`}
            >
                <LayoutDashboard className={`w-4 h-4 ${isActive('/dashboard') ? 'text-blue-400' : 'group-hover:text-blue-400'}`} />
                {role === 'TEAM_MEMBER' ? 'My Work' : 'Command Center'}
            </Link>

            {/* EXECUTION BOARD: Manager, Tenant Admin, Sys Admin */}
            {/* LEADER, TEAM MEMBER: BLOCKED */}
            {role !== 'LEADER' && role !== 'TEAM_MEMBER' && (
                <Link
                    href="/dashboard/tasks"
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive('/dashboard/tasks')
                        ? 'bg-slate-800 text-white shadow-sm border border-slate-700/50'
                        : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                        }`}
                >
                    <ListTodo className={`w-4 h-4 ${isActive('/dashboard/tasks') ? 'text-blue-400' : 'group-hover:text-blue-400'}`} />
                    Execution Board
                </Link>
            )}

            {/* NETWORK TOPOLOGY: Tenant Admin only */}
            {/* LEADER, MANAGER, TEAM MEMBER, ADMIN: BLOCKED */}
            {role === 'TENANT_ADMIN' && (
                <Link
                    href="/dashboard/network"
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive('/dashboard/network')
                        ? 'bg-slate-800 text-white shadow-sm border border-slate-700/50'
                        : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                        }`}
                >
                    <Activity className={`w-4 h-4 ${isActive('/dashboard/network') ? 'text-emerald-400' : 'group-hover:text-emerald-400'}`} />
                    Network Topology
                </Link>
            )}

            {/* CLUSTER HEALTH: Admin ONLY */}
            {role === 'ADMIN' && (
                <Link
                    href="/dashboard/cluster-health"
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive('/dashboard/cluster-health')
                        ? 'bg-slate-800 text-white shadow-sm border border-slate-700/50'
                        : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                        }`}
                >
                    <Server className={`w-4 h-4 ${isActive('/dashboard/cluster-health') ? 'text-amber-400' : 'group-hover:text-amber-400'}`} />
                    Cluster Health
                </Link>
            )}

            {/* GOVERNANCE CONFIG: Tenant Admin & Admin */}
            {(role === 'TENANT_ADMIN' || role === 'ADMIN') && (
                <Link
                    href="/admin/tenant-setup"
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive('/admin/tenant-setup')
                        ? 'bg-slate-800 text-white shadow-sm border border-slate-700/50'
                        : 'hover:bg-slate-800/50 hover:text-white text-slate-400'
                        }`}
                >
                    <Settings className={`w-4 h-4 ${isActive('/admin/tenant-setup') ? 'text-purple-400' : 'group-hover:text-purple-400'}`} />
                    Governance Config
                </Link>
            )}


        </nav>
    )
}