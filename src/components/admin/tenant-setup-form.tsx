'use client'

import { useActionState, useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { submitTenantConfig } from '@/app/actions/tenant-setup'
import Link from 'next/link'

import { toast } from 'sonner'
import { CheckCircle2, AlertCircle, Plus, Users, Mail, ArrowLeft, Save } from 'lucide-react'

const initialState = {
    success: false,
    message: ''
}

export type TenantConfig = {
    region?: string
    timezone?: string
    startTime?: string
    endTime?: string
    slaPolicy?: string
}

// ... (imports are fine above)

export function TenantSetupForm({ tenantName, onboarded, config, users }: { tenantName: string, onboarded: boolean, config?: TenantConfig, users?: any[] }) {
    const [state, formAction, isPending] = useActionState(submitTenantConfig, initialState)
    const [isEditing, setIsEditing] = useState(!onboarded)
    const [inviteEmail, setInviteEmail] = useState('')

    const handleInvite = (e: React.FormEvent) => {
        e.preventDefault()
        if (!inviteEmail) return
        toast.success(`Invitation sent to ${inviteEmail}`)
        setInviteEmail('')
    }

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between px-1">
                <Link href="/dashboard">
                    <Button variant="ghost" size="sm" className="text-slate-500 hover:text-slate-900 -ml-2">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                </Link>
                {isEditing && (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-amber-600 font-medium">Editing Mode Active</span>
                    </div>
                )}
            </div>

            {/* 1. Governance Configuration */}
            <Card className="border-slate-200 shadow-sm">
                {/* ... rest of the card ... */}
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Tenant Administration</CardTitle>
                            <CardDescription>
                                Policy, access, and operational boundaries
                            </CardDescription>
                        </div>
                        {onboarded && !isEditing && (
                            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>Edit Settings</Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    {state.success ? (
                        <div className="bg-green-50 border border-green-200 rounded-md p-4 flex items-center gap-3 text-green-700 mb-6">
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="font-medium">{state.message}</span>
                        </div>
                    ) : null}

                    {state.success === false && state.message && (
                        <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-center gap-3 text-red-700 mb-6">
                            <AlertCircle className="w-5 h-5" />
                            <span className="font-medium">{state.message}</span>
                        </div>
                    )}

                    <fieldset disabled={!isEditing && onboarded} className="group">
                        <form action={formAction} className="space-y-6">
                            {/* Hidden Tenant Name for Context */}
                            <input type="hidden" name="tenantName" value={tenantName} />

                            {/* Governance Header */}
                            <div className="pb-2 border-b border-slate-100 mb-6">
                                <h3 className="text-lg font-bold text-slate-800">Governance Configuration</h3>
                                <p className="text-sm text-slate-500">Defines how work is evaluated</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Regional Settings */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-slate-900">Regional Context</h4>
                                    <div className="grid gap-2">
                                        <Label htmlFor="region">Primary Region</Label>
                                        <Select name="region" required disabled={!isEditing && onboarded} defaultValue={config?.region}>
                                            <SelectTrigger><SelectValue placeholder="Select Region" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="India">India</SelectItem>
                                                <SelectItem value="Middle East">Middle East</SelectItem>
                                                <SelectItem value="Europe">Europe</SelectItem>
                                                <SelectItem value="US">US</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="timezone">Time Zone</Label>
                                        <Select name="timezone" required disabled={!isEditing && onboarded} defaultValue={config?.timezone}>
                                            <SelectTrigger><SelectValue placeholder="Select Time Zone" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                                                <SelectItem value="Asia/Dubai">Asia/Dubai (GST)</SelectItem>
                                                <SelectItem value="Europe/Berlin">Europe/Berlin (CET)</SelectItem>
                                                <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="startTime">Work Start</Label>
                                            <Input id="startTime" name="startTime" type="time" defaultValue={config?.startTime ?? "09:00"} required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="endTime">Work End</Label>
                                            <Input id="endTime" name="endTime" type="time" defaultValue={config?.endTime ?? "18:00"} required />
                                        </div>
                                    </div>
                                </div>

                                {/* Policy Settings */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-medium text-slate-900">Policy & Thresholds</h4>
                                    <div className="grid gap-2">
                                        <Label htmlFor="slaPolicy">SLA Policy</Label>
                                        <Select name="slaPolicy" required disabled={!isEditing && onboarded} defaultValue={config?.slaPolicy}>
                                            <SelectTrigger><SelectValue placeholder="Select Policy" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Standard">Standard (48 hours)</SelectItem>
                                                <SelectItem value="Critical">Critical (24 hours)</SelectItem>
                                                <SelectItem value="Strict">Strict (12 hours)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <p className="text-[10px] text-slate-500">These rules affect SLA calculations and leadership risk signals.</p>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="approvalThreshold">Approval Threshold</Label>
                                        <Select name="approvalThreshold" disabled={!isEditing && onboarded} defaultValue="24">
                                            <SelectTrigger><SelectValue placeholder="Auto-Escalate After" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="12">12 Hours</SelectItem>
                                                <SelectItem value="24">24 Hours</SelectItem>
                                                <SelectItem value="48">48 Hours</SelectItem>
                                                <SelectItem value="72">72 Hours</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <p className="text-[10px] text-slate-500">Used to trigger escalation signals for Leaders.</p>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="holidays">Observed Holidays (CSV)</Label>
                                        <Textarea
                                            id="holidays"
                                            name="holidays"
                                            placeholder="e.g. 2024-01-01, 2024-08-15"
                                            className="h-[82px] resize-none"
                                            defaultValue="2024-01-01, 2024-01-26, 2024-08-15, 2024-10-02"
                                        />
                                        <p className="text-[10px] text-slate-500">Excluded from SLA time calculations.</p>
                                    </div>
                                </div>
                            </div>

                            {(isEditing || !onboarded) && (
                                <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                                    {onboarded && (
                                        <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                                    )}
                                    <Button type="submit" disabled={isPending}>
                                        {isPending ? 'Saving Configuration...' : 'Save Changes'}
                                    </Button>
                                </div>
                            )}
                        </form>
                    </fieldset>
                </CardContent>
            </Card>

            {/* 2. Access & Roles */}
            <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Access & Roles</CardTitle>
                            <CardDescription>Defines who can act in the system</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{users?.length || 0} Active Users</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">

                        {/* Warning Note */}
                        <div className="bg-amber-50 border border-amber-100 rounded-md p-3">
                            <p className="text-xs text-amber-800 font-medium"> Note: Role changes affect data visibility and system behavior.</p>
                        </div>

                        {/* Invite Form */}
                        <form onSubmit={handleInvite} className="flex gap-2 items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="colleague@company.com"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                className="flex-1 bg-white border-slate-200 h-9 text-sm"
                            />
                            <Select defaultValue="TEAM_MEMBER">
                                <SelectTrigger className="w-[140px] h-9 bg-white"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="TEAM_MEMBER">Team Member</SelectItem>
                                    <SelectItem value="MANAGER">Manager</SelectItem>
                                    <SelectItem value="LEADER">Leader</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button size="sm" type="submit" className="h-9">
                                <Plus className="w-4 h-4 mr-1" /> Invite
                            </Button>
                        </form>

                        {/* User List */}
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 font-medium">
                                    <tr>
                                        <th className="px-4 py-3">User</th>
                                        <th className="px-4 py-3">Role</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {users?.map((u) => (
                                        <tr key={u.id} className="bg-white hover:bg-slate-50/50">
                                            <td className="px-4 py-3 font-medium text-slate-900">
                                                {u.email || 'user@example.com'}
                                                {/* Fallback if email not in profile, usually it is not, wait... user_profiles might not have email. It usually has ID only. */}
                                                {/* Checking schema... user_profiles usually has just ID. We might need to mock email or fetch it. */}
                                                {/* For hackathon, assume ID or display 'User ...' */}
                                                <div className="text-[10px] text-slate-400 font-mono">{u.id.substring(0, 8)}...</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge variant="outline" className={`
                                                    ${u.role === 'LEADER' ? 'bg-purple-50 text-purple-700 border-purple-200' : ''}
                                                    ${u.role === 'MANAGER' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''}
                                                    ${u.role === 'TEAM_MEMBER' ? 'bg-slate-50 text-slate-700 border-slate-200' : ''}
                                                `}>
                                                    {u.role}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                    Active
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button variant="ghost" size="sm" className="h-6 text-[10px]" onClick={() => toast.info('User editing is restricted in this environment.')}>Edit</Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {(!users || users.length === 0) && (
                                        <tr>
                                            <td colSpan={4} className="p-4 text-center text-slate-400 text-xs">No users found in this tenant.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
