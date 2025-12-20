'use client'

import { useState, useTransition, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Link from 'next/link'
import { Play, Check, ChevronRight, ChevronDown, Clock, AlertTriangle, Flame, Pause, Filter, X } from 'lucide-react'
import { updateTaskStatus } from '@/app/actions/tasks'
import { requestApproval } from '@/app/actions/approvals'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Task {
    id: string
    title: string
    priority: string
    status: string
    sla_deadline?: string
    tenant_id: string
}

export function TeamView({ userId, initialTasks = [] }: { userId: string, initialTasks?: Task[] }) {
    const [tasks, setTasks] = useState<Task[]>(initialTasks)
    const [showCompleted, setShowCompleted] = useState(false)
    const [isPending, startTransition] = useTransition()

    // Filters
    const [priorityFilter, setPriorityFilter] = useState<string>('ALL')
    const [timeFilter, setTimeFilter] = useState<string>('ALL') // ALL, TODAY, OVERDUE, WEEK
    const [statusFilter, setStatusFilter] = useState<string>('ALL')

    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        // Only fetch tasks if we don't have initialTasks
        if (initialTasks.length === 0) {
            async function loadTasks() {
                const { data } = await supabase
                    .from('tasks')
                    .select('*')
                    .eq('assignee_id', userId)
                    .neq('status', 'DELETED')
                    .order('created_at', { ascending: false })
                if (data) setTasks(data)
            }
            loadTasks()
        } else if (tasks.length === 0) {
            // Set initial tasks if we have them but haven't set them yet
            setTasks(initialTasks)
        }
    }, [userId, initialTasks, tasks.length, supabase])

    const handleStart = (id: string) => {
        startTransition(async () => {
            try {
                await updateTaskStatus(id, 'IN_PROGRESS')
                setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'IN_PROGRESS' } : t))
                toast.success('Task started')
            } catch (e) { toast.error('Error starting task') }
        })
    }

    const handlePause = (id: string) => {
        startTransition(async () => {
            try {
                await updateTaskStatus(id, 'TODO')
                setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'TODO' } : t))
                toast.success('Task paused')
            } catch (e) { toast.error('Error pausing task') }
        })
    }

    const handleSubmit = (id: string) => {
        startTransition(async () => {
            try {
                await requestApproval(id)
                setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'WAITING_APPROVAL' } : t))
                toast.success('Submitted for review')
            } catch (e) { toast.error('Error submitting task') }
        })
    }

    // --- Classification Helpers ---
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const parseDate = (d?: string) => {
        if (!d) return null
        const date = new Date(d)
        date.setHours(0, 0, 0, 0)
        return date
    }

    const isDueToday = (d?: string) => {
        const date = parseDate(d)
        return date ? date.getTime() === today.getTime() : false
    }
    const isOverdue = (d?: string) => {
        const date = parseDate(d)
        return date ? date.getTime() < today.getTime() : false
    }
    const isThisWeek = (d?: string) => {
        const date = parseDate(d)
        if (!date) return false
        const nextWeek = new Date(today)
        nextWeek.setDate(today.getDate() + 7)
        return date.getTime() <= nextWeek.getTime() && date.getTime() >= today.getTime()
    }

    // --- Filter Logic ---
    const filteredTasks = useMemo(() => {
        return tasks.filter(t => {
            // Priority Filter
            if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false

            // Status Filter
            if (statusFilter !== 'ALL') {
                if (statusFilter === 'ACTIVE' && !['TODO', 'IN_PROGRESS'].includes(t.status)) return false
                if (statusFilter === 'BLOCKED' && !['WAITING_APPROVAL', 'BLOCKED'].includes(t.status)) return false
                if (statusFilter === 'DONE' && t.status !== 'DONE') return false
            }

            // Time Filter
            if (timeFilter !== 'ALL') {
                if (timeFilter === 'TODAY' && !isDueToday(t.sla_deadline)) return false
                if (timeFilter === 'OVERDUE' && !isOverdue(t.sla_deadline)) return false
                if (timeFilter === 'WEEK' && !isThisWeek(t.sla_deadline)) return false
            }

            return true
        })
    }, [tasks, priorityFilter, timeFilter, statusFilter])


    // --- Categorization based on Filtered Tasks ---

    // 1. Filter Active Tasks (for rendering main list)
    const activeTasks = filteredTasks.filter(t => ['TODO', 'IN_PROGRESS'].includes(t.status))

    // 2. Sort Logic: Deadline > Priority
    const sortActive = (a: Task, b: Task) => {
        const pScore = (p: string) => {
            if (p === 'CRITICAL') return 3
            if (p === 'HIGH') return 2
            if (p === 'MEDIUM') return 1
            return 0
        }
        const dateA = a.sla_deadline ? new Date(a.sla_deadline).getTime() : Infinity
        const dateB = b.sla_deadline ? new Date(b.sla_deadline).getTime() : Infinity

        if (dateA !== dateB) return dateA - dateB
        return pScore(b.priority) - pScore(a.priority)
    }

    const sortedActive = [...activeTasks].sort(sortActive)

    const todayList = sortedActive.filter(t => isOverdue(t.sla_deadline) || isDueToday(t.sla_deadline))
    const upcomingList = sortedActive.filter(t => !isOverdue(t.sla_deadline) && !isDueToday(t.sla_deadline))
    const blocked = filteredTasks.filter(t => t.status === 'WAITING_APPROVAL' || t.status === 'BLOCKED')
    const completed = filteredTasks.filter(t => t.status === 'DONE')

    // --- Metrics (Dynamic based on filter) ---
    const activeCount = activeTasks.length
    const dueTodayCount = todayList.length
    const blockedCount = blocked.length
    const completedCount = completed.length

    const resetFilters = () => {
        setPriorityFilter('ALL')
        setTimeFilter('ALL')
        setStatusFilter('ALL')
    }
    const hasActiveFilters = priorityFilter !== 'ALL' || timeFilter !== 'ALL' || statusFilter !== 'ALL'


    // --- Components ---

    const TaskRow = ({ task }: { task: Task }) => {
        const isOver = isOverdue(task.sla_deadline)
        const isToday = isDueToday(task.sla_deadline)

        return (
            <div className="group flex items-center justify-between py-3 px-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors h-14">
                {/* Left: Title */}
                <div className="flex-1 min-w-0 pr-8">
                    <span className="text-sm font-medium text-slate-900 truncate block">
                        <Link href={`/dashboard/tasks/${task.id}`} className="hover:text-blue-600 hover:underline transition-colors block outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-sm">
                            {task.title}
                        </Link>
                    </span>
                </div>

                {/* Right: Meta & Action */}
                <div className="flex items-center gap-6 flex-shrink-0">
                    <Badge variant="outline" className={cn(
                        "text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 h-5 rounded border-slate-200 text-slate-500 bg-transparent min-w-[60px] justify-center",
                        task.priority === 'CRITICAL' && "text-red-600 border-red-200 bg-red-50/50",
                        task.priority === 'HIGH' && "text-orange-600 border-orange-200 bg-orange-50/50"
                    )}>
                        {task.priority}
                    </Badge>

                    <div className={cn(
                        "text-xs font-medium tabular-nums w-24 text-right",
                        isOver ? "text-red-600 flex items-center justify-end gap-1.5" :
                            isToday ? "text-red-600" : "text-slate-500"
                    )}>
                        {isOver && <AlertTriangle className="w-3.5 h-3.5" />}
                        {isToday ? "Due Today" : (task.sla_deadline ? new Date(task.sla_deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : "-")}
                    </div>

                    <div className="w-[140px] flex justify-end gap-2">
                        {task.status === 'TODO' && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-blue-50 px-3 transition-all"
                                onClick={() => handleStart(task.id)}
                                disabled={isPending}
                            >
                                Start
                            </Button>
                        )}
                        {task.status === 'IN_PROGRESS' && (
                            <>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all rounded-full"
                                    onClick={() => handlePause(task.id)}
                                    disabled={isPending}
                                    title="Pause Task"
                                >
                                    <Pause className="w-3.5 h-3.5 fill-current" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-blue-50 px-3 transition-all"
                                    onClick={() => handleSubmit(task.id)}
                                    disabled={isPending}
                                >
                                    Submit
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    const BlockedRow = ({ task }: { task: Task }) => (
        <div className="flex items-center justify-between py-3 px-4 border-b border-slate-100 last:border-0 text-slate-500 text-sm h-12">
            <div className="flex items-center gap-3">
                <Link href={`/dashboard/tasks/${task.id}`} className="font-medium truncate max-w-md text-slate-900 hover:text-blue-600 hover:underline transition-colors outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-sm">
                    {task.title}
                </Link>
                {task.status === 'WAITING_APPROVAL' && (
                    <span className="text-[10px] uppercase font-bold text-amber-600 tracking-wider">Waiting Approval</span>
                )}
                {task.status === 'BLOCKED' && (
                    <span className="text-[10px] uppercase font-bold text-red-600 tracking-wider">Blocked</span>
                )}
            </div>
            <div className="text-xs text-slate-400 tabular-nums">
                {task.sla_deadline ? new Date(task.sla_deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '-'}
            </div>
        </div>
    )

    return (
        <div className="w-full max-w-[1400px] mx-auto px-6 py-8 font-sans text-slate-900 min-h-screen bg-slate-50/30">
            {/* Header */}
            <div className="mb-8 pl-1 flex items-end justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Work</h1>
                    <p className="text-slate-500 text-sm mt-1">Tasks currently assigned to you for execution</p>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3">
                    {hasActiveFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={resetFilters}
                            className="h-8 text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 mr-2"
                        >
                            <X className="w-3 h-3" /> Clear
                        </Button>
                    )}

                    <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                        <SelectTrigger className="w-[110px] h-8 text-xs bg-white border-slate-200 shadow-sm">
                            <SelectValue placeholder="Priority" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Priorities</SelectItem>
                            <SelectItem value="CRITICAL">Critical</SelectItem>
                            <SelectItem value="HIGH">High</SelectItem>
                            <SelectItem value="MEDIUM">Medium</SelectItem>
                            <SelectItem value="LOW">Low</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={timeFilter} onValueChange={setTimeFilter}>
                        <SelectTrigger className="w-[110px] h-8 text-xs bg-white border-slate-200 shadow-sm">
                            <SelectValue placeholder="Date" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Any Time</SelectItem>
                            <SelectItem value="TODAY">Due Today</SelectItem>
                            <SelectItem value="OVERDUE">Overdue</SelectItem>
                            <SelectItem value="WEEK">Next 7 Days</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[110px] h-8 text-xs bg-white border-slate-200 shadow-sm">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Statuses</SelectItem>
                            <SelectItem value="ACTIVE">Active (Todo/In Prog)</SelectItem>
                            <SelectItem value="BLOCKED">Blocked</SelectItem>
                            <SelectItem value="DONE">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Card className="border-slate-200 shadow-sm bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">Active Tasks</CardTitle>
                        <Play className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-slate-900">{activeCount}</div>
                    </CardContent>
                </Card>
                <Card className="border-slate-200 shadow-sm bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">Due Today</CardTitle>
                        <Clock className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-slate-900">{dueTodayCount}</div>
                    </CardContent>
                </Card>
                <Card className="border-slate-200 shadow-sm bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">Blocked</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-slate-900">{blockedCount}</div>
                    </CardContent>
                </Card>
                <Card className="border-slate-200 shadow-sm bg-white">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">Completed</CardTitle>
                        <Check className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                        <div className="text-2xl font-bold text-slate-900">{completedCount}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                {/* SECTION: TODAY */}
                <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
                    <CardHeader className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                        <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                            <Flame className="w-4 h-4 text-orange-500" />
                            Due Today
                        </CardTitle>
                    </CardHeader>
                    <div className="px-0">
                        {todayList.length > 0 ? (
                            todayList.map(t => <TaskRow key={t.id} task={t} />)
                        ) : (
                            <div className="px-4 py-8 text-center text-sm font-medium text-slate-500 flex flex-col items-center gap-2">
                                <Check className="w-6 h-6 text-slate-300" />
                                {hasActiveFilters ? "No matching tasks for today." : "Execution clear. No active obligations for today."}
                            </div>
                        )}
                    </div>
                </Card>

                {/* SECTION: UPCOMING */}
                <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
                    <CardHeader className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-widest">Upcoming (Next 48 Hours)</CardTitle>
                            <Badge variant="secondary" className="font-mono text-xs">{upcomingList.length}</Badge>
                        </div>
                    </CardHeader>
                    <div className="px-0">
                        {upcomingList.length > 0 ? (
                            upcomingList.map(t => <TaskRow key={t.id} task={t} />)
                        ) : (
                            <div className="px-4 py-8 text-center text-sm text-slate-400 italic">No upcoming tasks scheduled.</div>
                        )}
                    </div>
                </Card>

                {/* SECTION: WAITING / BLOCKED */}
                {blocked.length > 0 && (
                    <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
                        <CardHeader className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-xs font-bold text-slate-900 uppercase tracking-widest">Waiting / Blocked</CardTitle>
                                <Badge variant="outline" className="border-amber-200 text-amber-700 bg-amber-50">{blocked.length}</Badge>
                            </div>
                        </CardHeader>
                        <div className="px-0">
                            {blocked.map(t => <BlockedRow key={t.id} task={t} />)}
                        </div>
                    </Card>
                )}

                {/* SECTION: COMPLETED */}
                {(completed.length > 0 || hasActiveFilters) && (
                    <div className="pt-4">
                        <button
                            onClick={() => setShowCompleted(!showCompleted)}
                            className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 pl-1 hover:text-slate-800 transition-colors"
                        >
                            {showCompleted ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                            Completed History
                        </button>

                        {showCompleted && (
                            <Card className="border-slate-200 shadow-sm bg-white overflow-hidden opacity-80">
                                <div className="px-0">
                                    {completed.length > 0 ? completed.map(t => (
                                        <div key={t.id} className="flex items-center justify-between py-3 px-4 border-b border-slate-100 last:border-0 text-xs text-slate-500">
                                            <span className="line-through truncate pr-4">{t.title}</span>
                                            <span className="text-emerald-600 font-medium flex items-center gap-1">
                                                <Check className="w-3 h-3" /> Done
                                            </span>
                                        </div>
                                    )) : <div className="p-4 text-xs text-slate-400 italic text-center">No completed tasks match filters.</div>}
                                </div>
                            </Card>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
