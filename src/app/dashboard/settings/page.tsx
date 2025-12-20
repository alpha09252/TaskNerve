import { Lock, Shield, Users, Bell, AlertTriangle, Target, Zap, Server, Key, Trash2, RefreshCw, ShieldCheck } from 'lucide-react'
import React from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { RefreshButton } from './refresh-button'

export default async function SettingsPage() {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
        console.error('Auth error:', authError)
        redirect('/login')
    }
    
    if (!user) {
        redirect('/login')
    }

    try {
        const { data: profile, error: profileError } = await supabase
            .from('user_profiles')
            .select('role')
            .eq('id', user.id)
            .single()

        if (profileError) {
            console.error('Profile error:', profileError)
            // Handle profile error - user might not have a profile
            return (
                <div className="p-8">
                    <div className="bg-white border border-red-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                            <h3 className="font-bold text-slate-900">Profile Error</h3>
                        </div>
                        <p className="text-slate-500">Unable to load user profile. Please contact support.</p>
                    </div>
                </div>
            )
        }

        const userRole = profile?.role
        
        return (
            <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">System Configuration</h1>
                        <p className="text-slate-500">Global governance policies and platform administration.</p>
                    </div>
                </div>

            {userRole === 'ADMIN' ? (
                <div className="space-y-8">
                    {/* 1. Execution Governance */}
                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Target className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">Execution Governance</h3>
                                <p className="text-slate-500 text-sm">SLA policies, intelligence thresholds, and analysis frequency.</p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Default SLA Policy</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Standard</option>
                                    <option>Critical</option>
                                    <option>Expedited</option>
                                </select>
                                <p className="text-xs text-slate-500">Applied to new tenants during onboarding</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Standard Task SLA (hours)</label>
                                <input type="number" defaultValue={48} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Default deadline for standard priority tasks</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Critical Task SLA (hours)</label>
                                <input type="number" defaultValue={4} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Default deadline for critical priority tasks</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">SLA Breach Threshold (%)</label>
                                <input type="number" defaultValue={10} min="0" max="100" className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Alert when breach rate exceeds this percentage</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Bottleneck Detection Threshold</label>
                                <input type="number" defaultValue={5} step="0.1" className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Average cycle time multiplier to trigger bottleneck signal</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Analysis Frequency (minutes)</label>
                                <input type="number" defaultValue={60} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">How often the intelligence engine runs analysis</p>
                            </div>
                        </div>
                    </div>

                    {/* 2. Tenant & User Governance */}
                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Users className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">Tenant & User Governance</h3>
                                <p className="text-slate-500 text-sm">Tenant onboarding & limits, roles, permissions, leader caps.</p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Require Onboarding Approval</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">New tenants require admin approval before activation</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Default Tenant Region</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Asia Pacific</option>
                                    <option>North America</option>
                                    <option>Europe</option>
                                    <option>South America</option>
                                </select>
                                <p className="text-xs text-slate-500">Default region for new tenant deployments</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Max Tenants per Organization</label>
                                <input type="number" defaultValue={50} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Maximum number of tenants allowed in the system</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Default New User Role</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>TEAM_MEMBER</option>
                                    <option>MANAGER</option>
                                    <option>LEADER</option>
                                </select>
                                <p className="text-xs text-slate-500">Role assigned to newly registered users</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Require Role Approval</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Elevated roles require admin approval</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Max Leaders per Tenant</label>
                                <input type="number" defaultValue={5} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Maximum number of leaders allowed per tenant</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Auto-Provision Resources</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Automatically allocate resources for new tenants</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Session Timeout (minutes)</label>
                                <input type="number" defaultValue={480} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Automatic logout after inactivity period</p>
                            </div>
                        </div>
                    </div>

                    {/* 3. Security & Compliance */}
                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-red-100 rounded-lg">
                                <Shield className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">Security & Compliance</h3>
                                <p className="text-slate-500 text-sm">Auth rules, 2FA, IP controls, data retention & encryption, audit log governance.</p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Require Strong Passwords</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Enforce password complexity requirements</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Two-Factor Authentication</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Optional</option>
                                    <option>Required for Admins</option>
                                    <option>Required for All</option>
                                </select>
                                <p className="text-xs text-slate-500">2FA enforcement policy</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">IP Whitelist Enforcement</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Disabled</option>
                                    <option>Admin Only</option>
                                    <option>All Roles</option>
                                </select>
                                <p className="text-xs text-slate-500">Restrict access to whitelisted IP addresses</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enforce Multi-Tenant Isolation</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Strict</option>
                                    <option>Moderate</option>
                                    <option>Relaxed</option>
                                </select>
                                <p className="text-xs text-slate-500">Data isolation level between tenants</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Data Encryption</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Encrypt sensitive data at rest and in transit</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Audit Log Retention (days)</label>
                                <input type="number" defaultValue={730} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Compliance requirement for audit trail retention</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Task History Retention (days)</label>
                                <input type="number" defaultValue={365} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">How long to retain completed task records</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Signal History Retention (days)</label>
                                <input type="number" defaultValue={180} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">How long to retain intelligence signal records</p>
                            </div>
                        </div>
                    </div>

                    {/* 4. Intelligence & AI Controls */}
                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Zap className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">Intelligence & AI Controls</h3>
                                <p className="text-slate-500 text-sm">Rule enablement, explainability & confidence, human override policies.</p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">SLA Risk Warning (hours before deadline)</label>
                                <input type="number" defaultValue={24} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Generate warning signal when task is this close to deadline</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Workload Imbalance Threshold (%)</label>
                                <input type="number" defaultValue={30} min="0" max="100" className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Variance in workload distribution to trigger alert</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Rule Engine</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Activate intelligence rule processing</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Confidence Threshold (%)</label>
                                <input type="number" defaultValue={75} min="0" max="100" className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Minimum confidence level for AI recommendations</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Human Override Policy</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Allowed for Leaders</option>
                                    <option>Allowed for Managers+</option>
                                    <option>AI-Only</option>
                                </select>
                                <p className="text-xs text-slate-500">Who can override AI recommendations</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Explainability</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Provide reasoning for AI decisions</p>
                            </div>
                        </div>
                    </div>

                    {/* 5. Integrations & Notifications */}
                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                                <Bell className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">Integrations & Notifications</h3>
                                <p className="text-slate-500 text-sm">Channels, webhooks, rate limits & kill switches.</p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Email Notifications</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Send email alerts for critical signals and SLA breaches</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Signal Severity Threshold</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>HIGH</option>
                                    <option>MEDIUM</option>
                                    <option>LOW</option>
                                    <option>CRITICAL</option>
                                </select>
                                <p className="text-xs text-slate-500">Minimum severity level to trigger notifications</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Notification Batch Interval (minutes)</label>
                                <input type="number" defaultValue={15} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Group notifications within this time window</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Real-time Alerts</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Immediate alerts for critical system events</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Webhook Rate Limit (requests/minute)</label>
                                <input type="number" defaultValue={100} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Maximum webhook requests per minute</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Webhooks</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Allow external webhook integrations</p>
                            </div>
                        </div>
                    </div>

                    {/* 6. Environment & Operations */}
                    <div className="bg-white border border-slate-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <Server className="w-5 h-5 text-orange-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">Environment & Operations</h3>
                                <p className="text-slate-500 text-sm">Sandbox / Prod modes, feature flags, usage limits.</p>
                            </div>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Environment Mode</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Production</option>
                                    <option>Sandbox</option>
                                    <option>Staging</option>
                                </select>
                                <p className="text-xs text-slate-500">Current operational environment</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Feature Flags</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Enabled</option>
                                    <option>Disabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Allow dynamic feature toggling</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Max API Calls per Hour</label>
                                <input type="number" defaultValue={10000} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Rate limit for API usage</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Storage Quota per Tenant (GB)</label>
                                <input type="number" defaultValue={100} className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                <p className="text-xs text-slate-500">Maximum storage allocation per tenant</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Enable Debug Mode</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Disabled</option>
                                    <option>Enabled for Admins</option>
                                    <option>Enabled for All</option>
                                </select>
                                <p className="text-xs text-slate-500">Verbose logging and debug information</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Maintenance Mode</label>
                                <select className="w-full p-2 border border-slate-300 rounded-md text-sm">
                                    <option>Disabled</option>
                                    <option>Enabled</option>
                                </select>
                                <p className="text-xs text-slate-500">Block user access for maintenance</p>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-4">
                        <button className="px-6 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded hover:bg-slate-50">
                            Reset to Defaults
                        </button>
                        <button className="px-6 py-2 bg-slate-900 text-white text-sm font-medium rounded hover:bg-slate-800">
                            Save All Configuration
                        </button>
                    </div>

                    {/* 7. Danger Zone */}
                    <div className="bg-white border border-red-200 rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                            <div>
                                <h3 className="font-bold text-slate-900">Danger Zone</h3>
                                <p className="text-slate-500 text-sm">Tenant deletion, key rotation, intelligence reset, emergency shutdown.</p>
                            </div>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <button className="px-4 py-3 bg-red-50 text-red-600 border border-red-200 text-sm font-medium rounded hover:bg-red-100 text-left">
                                <div className="flex items-center gap-2">
                                    <Trash2 className="w-4 h-4" />
                                    <span>Delete All Tenants</span>
                                </div>
                                <p className="text-xs text-red-500 mt-1">Permanently remove all tenant data</p>
                            </button>
                            <button className="px-4 py-3 bg-red-50 text-red-600 border border-red-200 text-sm font-medium rounded hover:bg-red-100 text-left">
                                <div className="flex items-center gap-2">
                                    <Key className="w-4 h-4" />
                                    <span>Rotate All API Keys</span>
                                </div>
                                <p className="text-xs text-red-500 mt-1">Invalidate all existing API keys</p>
                            </button>
                            <button className="px-4 py-3 bg-red-50 text-red-600 border border-red-200 text-sm font-medium rounded hover:bg-red-100 text-left">
                                <div className="flex items-center gap-2">
                                    <RefreshCw className="w-4 h-4" />
                                    <span>Reset Intelligence Engine</span>
                                </div>
                                <p className="text-xs text-red-500 mt-1">Clear all learned patterns and signals</p>
                            </button>
                            <button className="px-4 py-3 bg-red-50 text-red-600 border border-red-200 text-sm font-medium rounded hover:bg-red-100 text-left">
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>Emergency Shutdown</span>
                                </div>
                                <p className="text-xs text-red-500 mt-1">Immediately stop all system operations</p>
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <h3 className="font-bold text-slate-900">Tenant Parameters</h3>
                        <p className="text-slate-500 text-sm">Configure isolation levels and resource quotas.</p>
                    </div>
                    <div className="p-12 text-center bg-slate-50">
                        <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Lock className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-slate-900 font-bold text-lg mb-2">Restricted Access</h3>
                        <p className="text-slate-500 max-w-md mx-auto mb-8">
                            Modifying global configuration requires root administrative privileges. Your session token does not have the required scope.
                        </p>
                        <button disabled className="px-4 py-2 bg-slate-200 text-slate-400 font-bold text-sm rounded cursor-not-allowed">
                            Request Access Elevation
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
    } catch (error) {
        console.error('Settings page error:', error)
        return (
            <div className="p-8">
                <div className="bg-white border border-red-200 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                        <h3 className="font-bold text-slate-900">Settings Error</h3>
                    </div>
                    <p className="text-slate-500 mb-4">
                        Unable to load settings. Please try refreshing the page.
                    </p>
                    <RefreshButton />
                </div>
            </div>
        )
    }
}
