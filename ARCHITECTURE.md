# TaskNerve Architecture

## Overview
TaskNerve is a **Multi-Tenant Task Orchestration Platform** with an embedded **Intelligence Layer**.
It allows organizations to manage tasks while providing Leaders with high-level AI-driven insights, strictly separated from operational data.

## Tech Stack
- **Framework**: Next.js 14 (App Router, Server Actions)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **AI**: Google Gemini Pro (via Vercel AI SDK)
- **UI**: Tailwind CSS + Shadcn/UI

## Security Model (RLS)
Security is enforced at the database level using PostgreSQL Row Level Security (RLS).

### Roles
1.  **ADMIN**: Full access to all data within their Tenant.
2.  **MANAGER**: Can view and approve tasks. Can run AI analysis.
3.  **TEAM_MEMBER**: Can view assigned tasks.
4.  **LEADER**: **Restricted Access**. cannot `SELECT` from `tasks` table. Can only view `intelligence_signals`.

### Tenant Isolation
All tables have a `tenant_id` column. RLS policies enforce `tenant_id = auth.jwt() -> app_metadata -> tenant_id`.
Data never leaks between tenants.

## Intelligence Engine
The Intelligence Engine (`src/lib/intelligence`) runs a set of heuristic rules against tenant data to generate `Intelligence Signals`.

### Rules
1.  **SLA Risk**: Tasks approaching deadline.
2.  **Bottleneck**: Approvals pending > 24h.
3.  **Workload Imbalance**: Users with > 5 active tasks.
4.  **Cycle Time Anomaly**: Tasks in `IN_PROGRESS` > 3 days.

### Signals
Signals are stored in `intelligence_signals`.
- **Leaders** consume these signals via the Dashboard.
- **AI Chat** consumes these signals to answer context-aware questions.

## Data Flow
1.  **User Action**: Manager clicks "Run Analysis".
2.  **Server Action**: `runAnalysis()` fetches data (using Service Role to bypass RLS for calculation) -> Executes Rules -> Inserts Signals.
3.  **View**: Leader logs in -> `LeaderView` component fetches Signals (Standard RLS) -> Displays Feed.

## Deployment
- **Environment Variables**:
    - `NEXT_PUBLIC_SUPABASE_URL`
    - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    - `SUPABASE_SERVICE_ROLE_KEY` (for Analysis Engine)
    - `GOOGLE_GENERATIVE_AI_API_KEY` (for Chat)

## Directory Structure
- `src/app`: Next.js functionality (Routes, Pages).
- `src/components`: UI Components.
- `src/lib/intelligence`: Rule Engine logic.
- `supabase`: Schema and migrations.
