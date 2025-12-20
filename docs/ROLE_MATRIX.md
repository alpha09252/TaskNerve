# TaskNerve User Role & Feature Matrix

This document defines the exact capabilities, permissions, and visible features for every user role in the TaskNerve platform.

---

## 1. Role Definitions

| Role | Operational Title | Primary Responsibility | Strategic Scope |
| :--- | :--- | :--- | :--- |
| **SYSTEM ADMIN** | Platform Administrator | **System Maintenance & Recovery** | **Global** (Cross-Tenant) |
| **LEADER** | Executive / VP | Strategic Risk Oversight & Governance | **Tenant** OR **Platform** (Dual Scope) |
| **MANAGER** | Operations Manager | Workflow Orchestration & Team Management | **Tenant** (Single Unit) |
| **TENANT ADMIN** | Governance Lead | Policy Configuration (SLA, Regions) | **Tenant** (Single Unit) |
| **TEAM MEMBER** | Associate / Analyst | Task Execution | **Tenant** (Single Unit) |

---

## 2. Feature Matrix: Who Can Do What?

### ✅ Feature Access (YES/NO)

| Feature | System Admin | Leader | Manager | Tenant Admin | Team Member |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Complete Tenant Setup** | ✅ | ❌ | ❌ | ✅ | ❌ |
| **Edit Global Settings** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **View Executive Dashboard** | ❌ | ✅ | ❌ | ✅ (Signals) | ❌ |
| **View Operational Dashboard**| ❌ | ❌ | ✅ | ❌ | ❌ |
| **View Task Execution Board** | ⚠️ (Debug Only) | ❌ | ✅ | ❌ | ❌ |
| **Create New Tasks** | ❌ | ❌ | ✅ | ❌ | ❌ |
| **View Detailed Ticket Data** | ⚠️ (Debug Only) | ❌ | ✅ | ❌ | ✅ (Own Only) |
| **Update Task Status** | ❌ | ❌ | ✅ | ❌ | ✅ (Own Only) |
| **Approve/Reject Tasks** | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Run Risk Diagnostics** | ❌ | ❌ | ✅ | ✅ | ❌ |
| **View Governance Signals** | ❌ | ✅ | ❌ | ✅ | ❌ |

---

## 3. Detailed Role Breakdown

### 👑 SYSTEM ADMIN (`ADMIN`)
**"The Maintainer"**
- **Purpose**: Technical maintenance, recovery, and debugging.
- **Scope**: Can access execution data **only** for incident recovery.
- **Key Actions**:
    - `Update Global Config`: Set system parameters.
    - `Debug Mode`: Read-only access to execution boards to troubleshoot errors.
- **Restrictions**:
    - ❌ **Cannot Create Tasks**.
    - ❌ **Cannot Execute Workflows**.

### 🦅 LEADER (`LEADER`)
**"The Strategic Eye"**
- **Purpose**: Monitor risk and governance health.
- **Access Policy**: **Execution surfaces are not rendered for Leaders by design.**
- **Key Actions**:
    - `View Intelligence Dashboard`: See Governance Health Scores.
    - `Receive Alerts`: Notified of systemic failures.
- **Restrictions**:
    - ❌ **Tasks Omitted**: Zero visibility into raw tasks.

### ⚙️ MANAGER (`MANAGER`)
**"The Orchestrator"**
- **Purpose**: Ensure work gets done on time and within SLA.
- **Unique Power**: **Operational Command Center**.
- **Key Actions**:
    - `Trigger Workflows`: Create new tasks.
    - `Assign Work`: Allocate resources.
    - `Run Diagnostics`: Manually trigger the AI Risk Engine.

### 🛡️ TENANT ADMIN (`TENANT_ADMIN`)
**"The Policy Maker"**
- **Purpose**: Define rules (SLA, Region).
- **Restrictions**:
    - ❌ **No Execution Visibility**: Cannot see tasks or boards.
- **Key Actions**:
    - `Set SLA Policies`: Define what "On Time" means.
    - `Monitor Signals`: View compliance feedback loops.

### 👷 TEAM MEMBER (`TEAM_MEMBER`)
**"The Executor"**
- **Purpose**: Complete assigned units of work.
- **Key Actions**:
    - `My Tasks`: View only what is assigned to them.
    - `Update Status`: Move work from "Todo" to "Done".
- **Isolation**:
    - ❌ **Block**: Cannot see tenant-wide task lists (`/dashboard/tasks`).

---
