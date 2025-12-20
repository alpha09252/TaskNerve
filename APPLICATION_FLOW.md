
# ⚡ TaskNerve MVP - Application Flow & Architecture Walkthrough

## SECTION 1 — HIGH-LEVEL APPLICATION FLOW (OVERVIEW)

This is a Multi-Tenant, Governance-First platform. The flow moves from isolated tenant configuration to autonomous execution, with intelligence layered on top for leadership oversight.

**1. Authentication:** User Identity Verification → Role & Tenant Resolution
**2. Governance Setup:** Tenant Admin defines rules (Region, SLA, Working Hours)
**3. Execution Loop:** Managers create tasks → Teams execute → SLAs tracked automatically
**4. Intelligence Layer:** Engine scans data → Detects risks → Generates Intelligence Signals
**5. Leadership Oversight:** Leaders view Signals (not Tasks) → Drill down for Sanitized Evidence → Initiate Governance Interventions

---

## SECTION 2 — PAGE-BY-PAGE FLOW (IN ORDER)

### 1. Landing Page (`/`)
*   **Who Can Access:** Public
*   **Purpose:** Pitch the solution and capture Pilot Requests.
*   **What Happens:** User learns about the "Governance Paradox," submits a context-aware interest form, and is redirected to Login.

### 2. Login (`/login`)
*   **Who Can Access:** Public
*   **Purpose:** Secure entry point.
*   **What Happens:** User authenticates via Supabase Auth. System resolves `user_id` -> queries `user_profiles` to fetch `role` and `tenant_id`.

### 3. Tenant Governance Setup (`/admin/tenant-setup`)
*   **Who Can Access:** `TENANT_ADMIN` only
*   **Purpose:** Define the *rules of engagement* for the tenant before execution starts.
*   **What Happens:** Admin sets Primary Region, Timezone, Working Hours, and Default SLA Policy. This configures the "Governance Context."

### 4. Dashboard Router (`/dashboard`)
*   **Who Can Access:** Authenticated Users (All Roles)
*   **Purpose:** The central nervous system and traffic controller.
*   **What Happens:** The Server Component reads the user's Role.
    *   `LEADER` → Renders **Leader View** (Signals only).
    *   `MANAGER`/`TENANT_ADMIN` → Renders **Manager View** (Ops Center).
    *   `TEAM_MEMBER` → Renders **Team View** (My Tasks).

### 5. Team / Manager Dashboard (Component)
*   **Who Can Access:** `MANAGER`, `TEAM_MEMBER`
*   **Purpose:** Operational execution.
*   **What Happens:** Managers see high-level task metrics and bottleneck alerts. Teams see "My Active Tasks" sorted by priority.

### 6. Task List Page (`/dashboard/tasks`)
*   **Who Can Access:** `MANAGER`, `TEAM_MEMBER`
*   **Purpose:** Comprehensive inventory of work.
*   **What Happens:** Users filter, search, and sort tasks. Managers can assign tasks.

### 7. Task Detail Page (`/dashboard/tasks/[id]`)
*   **Who Can Access:** `MANAGER`, `TEAM_MEMBER` (RLS Enforced)
*   **Purpose:** The unit of work execution.
*   **What Happens:** View Description, Change Status (TODO → DONE), Post Internal Comments. *Leaders are strictly blocked from this page.*

### 8. Leader Dashboard (Component)
*   **Who Can Access:** `LEADER` (Tenant or Platform Scope)
*   **Purpose:** Governance oversight without micromanagement.
*   **What Happens:** Displays "Intelligence Signals" (e.g., "SLA Risk Detected"). No task lists are visible. Leaders click "View Evidence" to see sanitized proof.

### 9. Chatbot Interface (Embedded Widget)
*   **Who Can Access:** All Roles
*   **Purpose:** Conversational interface to the Intelligence Engine.
*   **What Happens:** User asks questions. AI answers *strictly based on the user's role context*.

---

## SECTION 3 — ROLE-BASED USER JOURNEYS

### TENANT_ADMIN
*   **Journey:** Login → **Governance Setup Config** → Dashboard (Ops Monitoring)
*   **Focus:** "Is the tenant configured correctly?"
*   *Note: If setup is incomplete, they see a warning banner immediately.*

### MANAGER
*   **Journey:** Login → **Manager Dashboard** → Create Task → Run Diagnostics → Dashboard
*   **Focus:** "Is my team blocked? Are we hitting our SLAs?"

### TEAM MEMBER
*   **Journey:** Login → **Team Dashboard** → Task Detail → Update Status → Done
*   **Focus:** "What is my next priority task?"

### LEADER (TENANT / PLATFORM)
*   **Journey:** Login → **Leader Dashboard** → Review Signal → View Sanitized Evidence → Initiate Intervention
*   **Focus:** "Are there systemic risks?" (Never enters execution pages).
*   *Platform Leaders see GOVERNANCE signals across tenants; Tenant Leaders see GOVERNANCE signals scoped to their tenant.*

---

## SECTION 4 — TASK EXECUTION LIFECYCLE (WHERE IT HAPPENS)

**1. Creation:**
*   **Where:** Manager Dashboard / Task List
*   **Action:** Manager defines Title, Description, Priority, Assignee.
*   **Constraint:** SLA is auto-calculated based on Tenant Governance Config.

**2. Updates:**
*   **Where:** Task Detail Page
*   **Action:** Assignee updates Status (`TODO` → `IN_PROGRESS`). Comments added for context.

**3. Completion:**
*   **Where:** Task Detail Page
*   **Action:** Assignee marks Status as `DONE`.
*   **Result:** SLA clock stops.

**4. SLA Tracking:**
*   **Where:** Background / Database
*   **Mechanism:** `sla_deadline` compared against `now()`. If breached, Intelligence Engine flags it next run.

---

## SECTION 5 — INTELLIGENCE & GOVERNANCE FLOW

**1. Triggering:**
*   **Manual (Primary for Demo):** Manager clicks "Run Diagnostics" on Dashboard.
*   **Automatic (Implemented):** `/api/cron/analyze` endpoint exists for scheduled background analysis (configured via Cron scheduler).

**2. Analysis:**
*   The Engine reads **Raw Task Data** (hidden from leaders).
*   It applies **Governance Rules** (SLA Risk, Bottleneck, Workload).

**3. Signal Generation:**
*   The Engine creates **Intelligence Signals** (e.g., "3 Low Priority Tasks blocking Critical Path").
*   Signals are stored in `intelligence_signals` table.

**4. Visibility:**
*   **Operational Signals:** Shown to Managers (to fix tactics).
*   **Governance Signals:** Shown to Leaders (to fix strategy).

---

## SECTION 6 — CHATBOT FLOW (HUMAN INTERFACE)

**Access:**
*   Floats on the bottom-right of every Dashboard page.

**Context Isolation:**
*   **Team Member Context:** "My Tasks", "My Due Dates".
*   **Manager Context:** "Team Load", "Pending Approvals", "Task Counts".
*   **Leader Context:** "Risk Pattern Summary", "Governance Signals".

**Example Interaction:**
*   *User:* "Why is the Alpha project late?"
*   *Chatbot to Leader:* "Intelligence indicates a widespread SLA breach pattern in the Engineering team." (Synthesized)
*   *Chatbot to Manager:* "Task #123 and #124 are overdue by 48 hours." (Specific)

**Core Principle:** “Chat is an interface to intelligence, not raw data.”

---

## SECTION 7 — KEY DESIGN PRINCIPLES

1.  **Governance Before Execution:** Tenants cannot operate until their governance context (Timezone, SLA) is defined.
2.  **Tenant Isolation by Default:** Data never leaks between tenants; strictly enforced by RLS.
3.  **Leadership Blindness by Design:** Leaders see aggressive signals, not passive task lists, preventing micromanagement.
4.  **Intelligence as Decision Support:** The system doesn't just display data; it interprets it into signals.
5.  **MVP Discipline:** No complex org charts or signup flows; purely focused on the Governance Loop.
