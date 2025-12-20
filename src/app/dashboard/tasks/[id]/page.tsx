import { getTask } from '@/app/actions/tasks'
import { requestApproval, submitApproval } from '@/app/actions/approvals'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { notFound } from 'next/navigation'
import { ReassignSelect } from '@/components/dashboard/reassign-select'

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const task = await getTask(id)
    if (!task) notFound()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('user_profiles').select('role, tenant_id').eq('id', user?.id).single()

    // STRICT REQUIRMENT: Leaders cannot see detailed task views
    // 4. Role-Based Access Control (RBAC) - Page Level
    // LEADER: Strategic (No Operational View)
    // TENANT_ADMIN: Policy (No Operational View)
    if (profile?.role === 'LEADER' || profile?.role === 'TENANT_ADMIN') {
        return (
            <div className="p-12 text-center space-y-4">
                <h1 className="text-2xl font-bold text-slate-800">Governance View</h1>
                <p className="text-slate-600">
                    Execution surfaces are not rendered for {profile.role === 'LEADER' ? 'Leaders' : 'Policy Admins'} by design.
                    <br />
                    Please return to the Dashboard for high-level risk signals.
                </p>
                <Button variant="outline" asChild>
                    <a href="/dashboard">Return to Dashboard</a>
                </Button>
            </div>
        )
    }

    const isManager = profile?.role === 'MANAGER' || profile?.role === 'ADMIN'

    const isTeamMember = profile?.role === 'TEAM_MEMBER'

    // 5. Access Control for Team Members
    // Team Members can ONLY view tasks assigned to them
    if (isTeamMember) {
        if (user && task.assignee_id !== user.id) {
            return (
                <div className="p-12 text-center space-y-4">
                    <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800">Access Denied</h1>
                    <p className="text-slate-600">
                        As a Team Member, you can only view tasks assigned to you.
                    </p>
                    <Button variant="outline" asChild>
                        <a href="/dashboard">Return to My Tasks</a>
                    </Button>
                </div>
            )
        }
        return <TeamMemberTaskDetails task={task} />
    }

    // Parse Description and Notes
    // Format: "Desc... \n\n--- Note by email at timestamp ---\nNote content"
    const rawDescription = task.description || ''
    const parts = rawDescription.split('\n\n--- Note by ')
    const mainDescription = parts[0]
    
    interface NoteEntry {
        author: string
        date: string
        content: string
    }
    
    const noteEntries: NoteEntry[] = parts.slice(1).map((part: string) => {
        const headerEnd = part.indexOf(' ---\n')
        if (headerEnd === -1) return null
        const header = part.substring(0, headerEnd)
        const content = part.substring(headerEnd + 5)
        const [author, date] = header.split(' at ') // naive split, email might contain ' at ' unlikely but possible
        return { author, date, content }
    }).filter((n: NoteEntry | null) => n !== null) as NoteEntry[]


    // Fetch active approval if any
    const { data: approval } = await supabase
        .from('task_approvals')
        .select('*')
        .eq('task_id', task.id)
        .eq('status', 'PENDING')
        .single()

    // Fetch assignees for Manager Controls
    interface UserProfile {
        id: string
        role: string
    }
    let assignees: UserProfile[] = []
    const userMap: Record<string, string> = {}

    if (isManager) {
        const { data: users } = await supabase
            .from('user_profiles')
            .select('id, role')
            .eq('tenant_id', profile.tenant_id)
            .in('role', ['TEAM_MEMBER', 'MANAGER'])
        assignees = users || []

        // Fetch emails
        try {
            const adminClient = createAdminClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.SUPABASE_SERVICE_ROLE_KEY!,
                { auth: { persistSession: false } }
            )
            const { data: { users: authUsers } } = await adminClient.auth.admin.listUsers()
            if (authUsers) {
                authUsers.forEach(u => {
                    if (u.email) {
                        userMap[u.id] = u.email
                    }
                })
            }
        } catch (e) {
            console.error('Failed to fetch user emails', e)
        }
    } else {
        // optimization: no user fetch for non-managers
    }

    // Fetch upstream blockers - tenant-scoped
    const { data: blockers } = profile?.tenant_id ? await supabase
        .from('task_dependencies')
        .select(`
            blocker:blocker_task_id (
                id,
                title,
                status,
                priority,
                assignee_id,
                tenant_id
            )
        `)
        .eq('blocked_task_id', task.id)
        .eq('blocker.tenant_id', profile.tenant_id) : { data: null }

    // Safe blocker processing using explicit checking
    type BlockerJoin = { blocker: { id: string; title: string; status: string; priority: string; assignee_id: string } }
    let activeBlockers: BlockerJoin[] = []

    if (blockers) {
        activeBlockers = (blockers as unknown as BlockerJoin[]).filter(b => b && b.blocker && b.blocker.status !== 'DONE')
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            {/* Manager Action Banner */}
            {isManager && task.status === 'WAITING_APPROVAL' && approval && (
                <div className="bg-amber-50 border-l-4 border-amber-500 p-6 shadow-sm rounded-r-md mb-8">
                    <div className="flex items-start gap-4">
                        <div className="p-2 bg-amber-100 rounded-full text-amber-600">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </div>
                        <div className="flex-1 space-y-4">
                            <div>
                                <h2 className="text-lg font-bold text-amber-900">⚠️ APPROVAL REQUIRED: You are blocking execution</h2>
                                <p className="text-amber-800 mt-1">
                                    This task is paused. Your sign-off is required to proceed to DONE status.
                                    <span className="block font-semibold mt-1">SLA Countdown is paused pending your decision.</span>
                                </p>
                            </div>

                            {!task.sla_deadline ? (
                                <div className="bg-white p-4 rounded border border-red-200 text-red-700 font-semibold shadow-sm">
                                    🛑 Cannot approve task without SLA. Please set SLA deadline first.
                                </div>
                            ) : (
                                <div className="bg-white p-4 rounded border border-amber-200 shadow-sm space-y-4">
                                    <form className="space-y-4">
                                        <textarea
                                            name="comment"
                                            placeholder="Add an approval note (Optional)..."
                                            className="w-full text-sm p-3 rounded border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[80px]"
                                        />
                                        <div className="flex gap-4">
                                            <Button
                                                formAction={async (formData) => {
                                                    'use server'
                                                    const comment = formData.get('comment') as string
                                                    const { submitApproval } = await import('@/app/actions/approvals') // dynamic import
                                                    await submitApproval(task.id, approval.id, 'APPROVED', comment)
                                                }}
                                                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold h-10"
                                            >
                                                Approve & Queue for Execution
                                            </Button>
                                            <Button
                                                formAction={async (formData) => {
                                                    'use server'
                                                    const comment = formData.get('comment') as string
                                                    const { submitApproval } = await import('@/app/actions/approvals')
                                                    await submitApproval(task.id, approval.id, 'REJECTED', comment)
                                                }}
                                                variant="destructive"
                                                className="flex-1 font-bold h-10"
                                            >
                                                Request Changes
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                        {task.title}
                        {task.priority === 'CRITICAL' && <Badge variant="destructive" className="animate-pulse">CRITICAL</Badge>}
                    </h1>
                    <div className="flex gap-2 mt-2">
                        {task.priority !== 'CRITICAL' && <Badge variant="outline">{task.priority}</Badge>}
                        <Badge>{task.status}</Badge>
                    </div>
                </div>
                {/* Manager Quick Actions */}
                {isManager && task.status !== 'DONE' && (
                    task.priority === 'CRITICAL' ? (
                        <form action={async () => {
                            'use server'
                            const { deEscalateTask } = await import('@/app/actions/management')
                            await deEscalateTask(task.id)
                        }}>
                            <Button variant="outline" size="sm" type="submit" className="text-slate-600 hover:text-slate-900 border-slate-300">
                                De-escalate to Normal
                            </Button>
                        </form>
                    ) : (
                        <form action={async () => {
                            'use server'
                            const { escalateTask } = await import('@/app/actions/management')
                            await escalateTask(task.id)
                        }}>
                            <Button variant="destructive" size="sm" type="submit">Escalate to Critical</Button>
                        </form>
                    )
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Description</CardTitle></CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap text-slate-700">{mainDescription || 'No description provided.'}</p>
                        </CardContent>
                    </Card>

                    {/* Execution Notes */}
                    <Card>
                        <CardHeader><CardTitle>Execution Notes</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            {noteEntries.length > 0 ? (
                                <div className="space-y-4">
                                    {noteEntries.map((note, idx) => (
                                        <div key={idx} className="bg-slate-50 p-3 rounded border text-sm">
                                            <div className="flex justify-between text-xs text-slate-500 mb-1">
                                                <span className="font-semibold">{note.author}</span>
                                                <span>{note.date}</span>
                                            </div>
                                            <p className="whitespace-pre-wrap text-slate-800">{note.content}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-400 italic">No notes added yet.</p>
                            )}

                            {/* Add Note Form */}
                            <form action={async (formData) => {
                                'use server'
                                const { addTaskNote } = await import('@/app/actions/tasks')
                                await addTaskNote(task.id, formData.get('note') as string)
                            }} className="mt-4 border-t pt-4">
                                <textarea
                                    name="note"
                                    className="w-full text-sm p-3 rounded border border-slate-300 focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                                    placeholder="Add a progress update, blocking issue, or generic note..."
                                    required
                                />
                                <div className="mt-2 flex justify-end">
                                    <Button size="sm" type="submit">Add Note</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Actions Area */}
                    <Card className="border-t-4 border-t-blue-600 shadow-md">
                        <CardHeader><CardTitle className="flex items-center gap-2">Actions</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            {/* Standard State Transitions */}
                            {task.status === 'TODO' && (
                                <form action={async () => {
                                    'use server'
                                    const { updateTaskStatus } = await import('@/app/actions/tasks')
                                    await updateTaskStatus(task.id, 'IN_PROGRESS')
                                }}>
                                    <Button type="submit" className="w-full">Start Progress</Button>
                                </form>
                            )}

                            {/* Appproval Flow */}
                            {task.status === 'IN_PROGRESS' && (
                                <form action={async () => {
                                    'use server'
                                    await requestApproval(task.id)
                                }}>
                                    <Button variant="secondary" className="w-full">Submit for Final Review</Button>
                                </form>
                            )}

                            {/* Manager Review - Moved to Top Banner */}
                            {task.status === 'WAITING_APPROVAL' && isManager && approval && (
                                <p className="text-sm text-slate-400 italic text-center">
                                    See action required banner above.
                                </p>
                            )}

                            {task.status === 'WAITING_APPROVAL' && !isManager && (
                                <div className="bg-amber-50 border border-amber-200 p-4 rounded text-center">
                                    <p className="text-sm text-amber-800 font-medium">Pending Manager Authorization</p>
                                    <p className="text-xs text-amber-600 mt-1">This task is paused until approved.</p>
                                </div>
                            )}

                            {task.status === 'DONE' && (
                                <div className="text-center p-4 bg-emerald-50 border border-emerald-200 rounded text-emerald-800 font-medium">
                                    Task Completed
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Dependencies / Blockers */}
                    {activeBlockers.length > 0 && (
                        <Card className="border-l-4 border-l-red-500 shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-red-700">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                                    Blocked By ({activeBlockers.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <p className="text-sm text-slate-600">This task cannot be completed until the following dependencies are resolved:</p>
                                <div className="space-y-2">
                                    {activeBlockers.map(b => (
                                        <div key={b.blocker.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded text-sm">
                                            <div>
                                                <div className="font-semibold text-slate-800">{b.blocker.title}</div>
                                                <div className="text-xs text-slate-500 flex gap-2 mt-1">
                                                    <Badge variant="outline" className="text-[10px] h-4 px-1">{b.blocker.status}</Badge>
                                                    <span>Assignee: {userMap[b.blocker.assignee_id] || 'Unassigned'}</span>
                                                </div>
                                            </div>
                                            {isManager && (
                                                <form action={async () => {
                                                    'use server'
                                                    const { removeDependency } = await import('@/app/actions/management')
                                                    await removeDependency(task.id, b.blocker.id)
                                                }}>
                                                    <Button variant="ghost" size="sm" type="submit" className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-2" title="Force Unblock (Remove Dependency)">
                                                        Sever Link
                                                    </Button>
                                                </form>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
                        <CardContent className="text-sm space-y-4">
                            <div>
                                <span className="font-semibold block text-slate-500 text-xs uppercase mb-1">Assignee</span>
                                <div className="flex items-center justify-between">
                                    <span>{userMap[task.assignee?.id] || 'Unassigned'}</span>
                                    {/* Reassign Control */}
                                    {isManager && (task.status === 'TODO' || task.status === 'IN_PROGRESS') && (
                                        <ReassignSelect
                                            taskId={task.id}
                                            currentAssigneeId={task.assignee?.id || null}
                                            assignees={assignees.map(a => ({
                                                id: a.id,
                                                name: userMap[a.id] || 'Unknown',
                                                role: a.role
                                            }))}
                                        />
                                    )}
                                </div>
                            </div>
                            <div>
                                <span className="font-semibold block text-slate-500 text-xs uppercase mb-1">Created</span>
                                {new Date(task.created_at).toLocaleDateString()}
                            </div>
                            <div>
                                <span className="font-semibold block text-slate-500 text-xs uppercase mb-1">SLA Deadline</span>
                                {task.sla_deadline ? new Date(task.sla_deadline).toLocaleDateString() : 'None'}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )

}

interface Task {
    id: string
    title: string
    description?: string
    status: string
    priority: string
    assignee_id?: string
    created_at: string
    sla_deadline?: string
}

function TeamMemberTaskDetails({ task }: { task: Task }) {
    const rawDescription = task.description || ''
    const parts = rawDescription.split('\n\n--- Note by ')
    const mainDescription = parts[0]
    
    interface NoteEntry {
        author: string
        date: string
        content: string
    }
    
    const noteEntries: NoteEntry[] = parts.slice(1).map((part: string) => {
        const headerEnd = part.indexOf(' ---\n')
        if (headerEnd === -1) return null
        const header = part.substring(0, headerEnd)
        const content = part.substring(headerEnd + 5)
        const [author, date] = header.split(' at ')
        return { author, date, content }
    }).filter((n: NoteEntry | null) => n !== null) as NoteEntry[]

    const statusMap: Record<string, string> = {
        'WAITING_APPROVAL': '⏸ Blocked – Waiting for manager',
        'TODO': '▶ Ready to start',
        'IN_PROGRESS': '⏳ In progress',
        'DONE': '✅ Completed'
    }
    const statusText = statusMap[task.status] || task.status

    return (
        <div className="p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    {task.title}
                </h1>
                <div className="flex gap-2 mt-2 items-center text-sm">
                    <Badge variant="outline">{task.priority}</Badge>
                    <span className="text-slate-500">•</span>
                    <span className="font-medium text-slate-700">{statusText}</span>
                    <span className="text-slate-500">•</span>
                    <span className={task.sla_deadline && new Date(task.sla_deadline) < new Date() ? 'text-red-600' : 'text-slate-600'}>
                        Due: {task.sla_deadline ? new Date(task.sla_deadline).toLocaleDateString() : 'No Deadline'}
                    </span>
                </div>
            </div>

            <Card>
                <CardHeader><CardTitle className="text-base">Description</CardTitle></CardHeader>
                <CardContent>
                    <p className="whitespace-pre-wrap text-slate-700 text-sm leading-relaxed">{mainDescription || 'No description provided.'}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="text-base">Actions</CardTitle></CardHeader>
                <CardContent className="flex gap-3">
                    {task.status === 'TODO' && (
                        <form action={async () => {
                            'use server'
                            const { updateTaskStatus } = await import('@/app/actions/tasks')
                            await updateTaskStatus(task.id, 'IN_PROGRESS')
                        }}>
                            <Button type="submit">Start Task</Button>
                        </form>
                    )}
                    {task.status === 'IN_PROGRESS' && (
                        <form action={async () => {
                            'use server'
                            const { requestApproval } = await import('@/app/actions/approvals')
                            await requestApproval(task.id)
                        }}>
                            <Button type="submit">Submit for Review</Button>
                        </form>
                    )}
                    {task.status === 'WAITING_APPROVAL' && (
                        <div className="text-amber-600 font-medium bg-amber-50 px-4 py-2 rounded border border-amber-200 w-full text-center">
                            Status: Waiting for manager review
                        </div>
                    )}
                    {task.status === 'DONE' && (
                        <div className="text-emerald-600 font-medium bg-emerald-50 px-4 py-2 rounded border border-emerald-200 w-full text-center">
                            Task Completed
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle className="text-base">Execution Notes</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    {noteEntries.length > 0 ? (
                        <div className="space-y-4">
                            {noteEntries.map((note, idx) => (
                                <div key={idx} className="bg-slate-50 p-3 rounded border text-sm">
                                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                                        <span className="font-semibold">{note.author}</span>
                                        <span>{note.date}</span>
                                    </div>
                                    <p className="whitespace-pre-wrap text-slate-800">{note.content}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400 italic">No notes added yet.</p>
                    )}

                    <form action={async (formData) => {
                        'use server'
                        const { addTaskNote } = await import('@/app/actions/tasks')
                        const note = formData.get('note') as string
                        if (note) await addTaskNote(task.id, note)
                    }} className="mt-4 border-t pt-4">
                        <textarea
                            name="note"
                            className="w-full text-sm p-3 rounded border border-slate-300 focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                            placeholder="Add a progress update..."
                            required
                        />
                        <div className="mt-2 flex justify-end">
                            <Button size="sm" variant="outline" type="submit">Add Note</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
