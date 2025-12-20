import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createTask } from '@/app/actions/tasks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Info, AlertTriangle, ShieldCheck } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

async function CreateTaskForm() {
    const supabase = await createClient()

    // Get current user and tenant
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data: profile } = await supabase.from('user_profiles').select('tenant_id').eq('id', user.id).single()
    if (!profile) throw new Error('Profile not found')

    // Fetch assignees: users in same tenant with roles TEAM_MEMBER or MANAGER
    const { data: assignees } = await supabase
        .from('user_profiles')
        .select('id, role')
        .eq('tenant_id', profile.tenant_id)
        .in('role', ['TEAM_MEMBER', 'MANAGER'])

    // Get emails for display
    const userMap: Record<string, string> = {}
    try {
        const adminClient = createAdminClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!,
            { auth: { persistSession: false } }
        )
        const { data: { users } } = await adminClient.auth.admin.listUsers()
        if (users) {
            users.forEach(u => {
                userMap[u.id] = u.email || 'Unknown'
            })
        }
    } catch (e) {
        console.error('Failed to fetch user emails', e)
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex items-center gap-2 mb-2">
                <h1 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">New Execution Workflow</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Form */}
                <div className="lg:col-span-2">
                    <Card className="border-t-4 border-t-blue-600">
                        <CardHeader>
                            <CardTitle>Task Parameters</CardTitle>
                            <CardDescription>Define the scope and constraints of the new unit of work.</CardDescription>
                        </CardHeader>
                        <form action={createTask}>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title" className="uppercase text-xs font-bold text-slate-500">Operation Title</Label>
                                    <Input id="title" name="title" placeholder="e.g., Q3 Financial Audit Review" required className="font-medium" />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description" className="uppercase text-xs font-bold text-slate-500">Operational Context</Label>
                                    <Textarea id="description" name="description" placeholder="Provide detailed execution steps and acceptance criteria..." rows={5} />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="priority" className="uppercase text-xs font-bold text-slate-500">Urgency Level</Label>
                                        <Select name="priority" defaultValue="MEDIUM">
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select priority" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="LOW">Low (Backlog)</SelectItem>
                                                <SelectItem value="MEDIUM">Medium (Standard)</SelectItem>
                                                <SelectItem value="HIGH">High (Expedited)</SelectItem>
                                                <SelectItem value="CRITICAL">Critical (Immediate)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="sla_deadline" className="uppercase text-xs font-bold text-slate-500">SLA Deadline</Label>
                                        <Input id="sla_deadline" name="sla_deadline" type="date" required />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="assignee_id" className="uppercase text-xs font-bold text-slate-500">Assign To</Label>
                                    <Select name="assignee_id">
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select assignee" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {assignees?.map((assignee) => (
                                                <SelectItem key={assignee.id} value={assignee.id}>
                                                    {userMap[assignee.id] || 'Unknown'} ({assignee.role})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                            <CardFooter className="bg-slate-50 border-t p-6">
                                <SubmitButton />
                            </CardFooter>
                        </form>
                    </Card>
                </div>

                {/* Right: Decision Support */}
                <div className="space-y-6">
                    <Card className="bg-slate-50 border-slate-200">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold uppercase text-slate-500 flex items-center gap-2">
                                <Info className="w-4 h-4" /> Execution Rules
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-slate-600 leading-relaxed">
                            <p>
                                <strong>SLA Compliance:</strong> All tasks must have a valid deadline. Critical tasks without a 24h deadline will flag a risk event.
                            </p>
                            <p>
                                <strong>Approval Chain:</strong> Any task marked <span className="font-mono text-xs text-red-600 font-bold">CRITICAL</span> will automatically trigger a Manager Review cycle.
                            </p>
                            <p>
                                <strong>Assignment:</strong> Assign tasks to team members or managers within your tenant for proper execution tracking.
                            </p>
                        </CardContent>
                    </Card>

                    <Alert className="border-amber-200 bg-amber-50">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <AlertTitle className="text-amber-800 font-bold text-xs uppercase">Dependency Warning</AlertTitle>
                        <AlertDescription className="text-amber-700 text-xs mt-1">
                            Ensure the assignee has appropriate access within this tenant.
                        </AlertDescription>
                    </Alert>
                </div>
            </div>
        </div>
    )
}

function SubmitButton() {
    return (
        <Button type="submit" className="w-full bg-slate-900 text-white hover:bg-slate-800">
            Initiate Workflow
        </Button>
    )
}

export default function CreateTaskPage() {
    return <CreateTaskForm />
}
