
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function resetDemoData() {
    console.log('--- Resetting Demo Data for user1@alpha.com (TEAM_MEMBER) ---');

    // Initialize Supabase Admin Client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        console.error('Missing env vars');
        process.exit(1);
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Get User ID
    const { data: usersData, error: userError } = await supabase.auth.admin.listUsers();
    if (userError) {
        console.error('Error listing users:', userError);
        return;
    }

    const user1 = usersData.users.find(u => u.email === 'user1@alpha.com');
    const leaderUser = usersData.users.find(u => u.email === 'leader@alpha.com');

    if (!user1 && !leaderUser) {
        console.error('Neither user1@alpha.com nor leader@alpha.com found.');
        return;
    }

    const targetUser = user1 || leaderUser;
    console.log('Found target user:', targetUser.id);

    // Fetch a real tenant ID
    const { data: tenants } = await supabase.from('tenants').select('id').limit(1);
    let tenantId = leaderUser ? leaderUser.user_metadata.tenant_id : targetUser.user_metadata.tenant_id;

    // Validate if it is a UUID (simple check)
    const isUuid = (str) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

    if (!tenantId || !isUuid(tenantId)) {
        if (tenants && tenants.length > 0) {
            tenantId = tenants[0].id;
            console.log('User tenant_id invalid/missing. Using first found tenant:', tenantId);
        } else {
            console.error('No valid tenant found to assign tasks to.');
            return;
        }
    } else {
        console.log('Using Tenant ID from Ref:', tenantId);
    }

    // 2. Fetch User's Tasks IDs to handle dependencies
    let taskIds = [];
    if (!targetUser) {
        console.log('targetUser not found, skipping task cleanup.');
    } else {
        const { data: userTasks, error: fetchError } = await supabase
            .from('tasks')
            .select('id')
            .eq('assignee_id', targetUser.id);

        if (fetchError) {
            console.error('Error fetching tasks:', fetchError);
            return;
        }

        taskIds = userTasks.map(t => t.id);
        console.log(`Found ${taskIds.length} existing tasks to clear.`);
    }

    if (taskIds.length > 0) {
        // 3. Clear Dependents (Approvals)
        console.log('Deleting approvals...');
        const { error: approvalError } = await supabase
            .from('task_approvals')
            .delete()
            .in('task_id', taskIds);

        if (approvalError) {
            console.error('Error deleting approvals:', approvalError);
            return;
        }

        // 4. Clear Tasks
        console.log('Deleting tasks...');
        const { error: deleteError } = await supabase
            .from('tasks')
            .delete()
            .in('id', taskIds);

        if (deleteError) {
            console.error('Error deleting tasks:', deleteError);
            return;
        }
    } else {
        console.log('No existing tasks to delete.');
    }

    // 5. Create New Tasks
    const today = new Date();
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    const twoDaysAgo = new Date(today); twoDaysAgo.setDate(today.getDate() - 2);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
    const threeDaysFromNow = new Date(today); threeDaysFromNow.setDate(today.getDate() + 3);
    const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 7);

    // Note: removed 'created_by' as it is not in the schema
    const tasks = [
        {
            title: "Q3 Financial Report Analysis",
            description: "Deep dive into Q3 numbers for the board meeting.",
            priority: "CRITICAL",
            status: "TODO",
            sla_deadline: twoDaysAgo.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        },
        {
            title: "Update Security Protocols",
            description: "Review and update the SOP for data handling.",
            priority: "HIGH",
            status: "TODO",
            sla_deadline: today.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        },
        {
            title: "Client Onboarding Documentation",
            description: "Finalize the PDF guide for new enterprise clients.",
            priority: "MEDIUM",
            status: "TODO",
            sla_deadline: today.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        },
        {
            title: "API Integration Beta Testing",
            description: "Run the test suite against the v2 endpoints.",
            priority: "HIGH",
            status: "IN_PROGRESS",
            sla_deadline: tomorrow.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        },
        {
            title: "Mobile App Asset Handover",
            description: "Waiting for design team to send SVGs.",
            priority: "MEDIUM",
            status: "BLOCKED",
            sla_deadline: nextWeek.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        },
        {
            title: "Legal Review for Terms of Service",
            description: "Submitted to Legal, waiting for sign-off.",
            priority: "HIGH",
            status: "WAITING_APPROVAL",
            sla_deadline: nextWeek.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        },
        {
            title: "Team Sync Preparation",
            description: "Prepare slides for the weekly standup.",
            priority: "MEDIUM",
            status: "TODO",
            sla_deadline: threeDaysFromNow.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        },
        {
            title: "Weekly Analytics Export",
            description: "Generated and sent to management.",
            priority: "LOW",
            status: "DONE",
            sla_deadline: yesterday.toISOString(),
            assignee_id: targetUser.id,
            tenant_id: tenantId
        }
    ];

    console.log('Inserting new tasks...');
    const { data: newTasks, error: insertError } = await supabase
        .from('tasks')
        .insert(tasks)
        .select();

    if (insertError) {
        console.error('Error inserting tasks:', insertError);
    } else {
        console.log(`Successfully created ${newTasks.length} tasks!`);

        // Create an approval record for the WAITING_APPROVAL task
        const waitingTask = newTasks.find(t => t.status === 'WAITING_APPROVAL');
        if (waitingTask) {
            const { error: approvalInsertError } = await supabase
                .from('task_approvals')
                .insert({
                    task_id: waitingTask.id,
                    status: 'PENDING',
                    approver_role: 'MANAGER',
                    tenant_id: tenantId
                });
            if (approvalInsertError) console.error('Error creating approval:', approvalInsertError);
            else console.log('Created approval for waiting task.');
        }

        // 6. Seed Signals for Leader View
        console.log('Seeding Intelligence Signals...');

        // Clear existing
        const { error: deleteSignalsError } = await supabase
            .from('intelligence_signals')
            .delete()
            .eq('tenant_id', tenantId);

        if (deleteSignalsError) {
            console.error('Error deleting intelligence signals:', deleteSignalsError);
            return;
        }

        const waitingTaskObj = newTasks.find(t => t.status === 'WAITING_APPROVAL');
        const activeTaskObj = newTasks.find(t => t.status === 'IN_PROGRESS');
        const criticalTaskObj = newTasks.find(t => t.priority === 'CRITICAL');

        const newSignals = [
            {
                tenant_id: tenantId,
                title: "Accelerated SLA Breach Pattern",
                signal_type: "RISK",
                description: "3 tasks in the 'Financial' cluster are at risk of missing critical deadlines due to resource contention.",
                severity: "CRITICAL",
                metadata: {
                    layer: "GOVERNANCE",
                    suggested_action: "ESCALATE",
                    affected_departments: ["Finance", "Legal"],
                    task_ids: [criticalTaskObj ? criticalTaskObj.id : newTasks[0].id]
                }
            },
            {
                tenant_id: tenantId,
                title: "Approval Bottle-neck Detected",
                signal_type: "RISK",
                description: "Manager approval cycle time has increased by 45% this week, impacting downstream execution.",
                severity: "HIGH",
                metadata: {
                    layer: "OPERATIONAL",
                    suggested_action: "INVESTIGATE",
                    avg_delay_hours: 12,
                    task_ids: waitingTaskObj ? [waitingTaskObj.id] : []
                }
            },

            {
                tenant_id: tenantId,
                title: "Capacity Utilization Warning",
                signal_type: "RISK",
                description: "Team Member user1 is at 120% allocation for the next sprint.",
                severity: "MEDIUM",
                metadata: {
                    layer: "OPERATIONAL",
                    suggested_action: "ACKNOWLEDGE",
                    utilization_rate: 1.2,
                    task_ids: [activeTaskObj ? activeTaskObj.id : newTasks[1].id, newTasks[2].id]
                }
            },
            {
                tenant_id: tenantId,
                title: "High Workload Detected",
                signal_type: "RISK",
                description: "User user1 has 6 active tasks, exceeding the threshold of 5.",
                severity: "HIGH",
                metadata: {
                    layer: "OPERATIONAL",
                    suggested_action: "REASSIGN",
                    threshold: 5,
                    current: 6,
                    task_ids: newTasks.slice(0, 3).map(t => t.id)
                }
            },
            {
                tenant_id: tenantId,
                title: "Systemic SLA Non-Compliance Pattern",
                signal_type: "RISK",
                description: "Multiple execution units are falling to meet delivery gates. Governance review recommended.",
                severity: "CRITICAL",
                metadata: {
                    layer: "GOVERNANCE",
                    suggested_action: "REVIEW",
                    compliance_rate: 0.85,
                    task_ids: newTasks.slice(4, 6).map(t => t.id)
                }
            },
            {
                tenant_id: tenantId,
                title: "Stalled Tasks Detected",
                signal_type: "RISK",
                description: "5 tasks have been In Progress but inactive for > 3 days.",
                severity: "MEDIUM",
                metadata: {
                    layer: "OPERATIONAL",
                    suggested_action: "VERIFY",
                    inactive_days: 4,
                    task_ids: [newTasks[3].id, newTasks[6].id]
                }
            },
            {
                tenant_id: tenantId,
                title: "Resourcing Gap Identification",
                signal_type: "RISK",
                description: "Consistent delay in 'Legal' phase suggests implicit headcount shortage.",
                severity: "HIGH",
                metadata: {
                    layer: "GOVERNANCE",
                    suggested_action: "PLAN",
                    department: "Legal",
                    gap_estimate: 1.5
                }
            },
            {
                tenant_id: tenantId,
                title: "Repeated Rejection Anomaly",
                signal_type: "RISK",
                description: "Tasks in 'Mobile' workstream have 30% higher rejection rate than average.",
                severity: "MEDIUM",
                metadata: {
                    layer: "OPERATIONAL",
                    suggested_action: "TRAINING",
                    rejection_rate: 0.35,
                    task_ids: [newTasks[4].id]
                }
            }
        ];

        const { error: signalError } = await supabase.from('intelligence_signals').insert(newSignals);
        if (signalError) console.error('Error creating signals:', signalError);
        else console.log('Successfully seeded intelligence signals!');
    }
}

resetDemoData();
