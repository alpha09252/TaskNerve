# Architecture & Governance Model

## 1. Strict Multi-Tenancy (The Foundation)
TaskNerve enforces isolation at the **Database Level** using PostgreSQL Row Level Security (RLS).
- **Rule**: Every query is automatically filtered by `tenant_id`.
- **Impact**: It is mathematically impossible for Tenant A to query Tenant B's tasks.

## 2. Leadership Scopes (The Innovation)
We introduce a **Dual-Scope Leadership Model** to solve the privacy vs. visibility paradox.

### A. Tenant Scope Leader
- **Role**: VP of specific Business Unit.
- **Visibility**: Full access to **Operational Data** (Tasks) and **Operational Signals** within their tenant.
- **Action**: Can drill down into specific tickets.

### B. Platform Scope Leader
- **Role**: Global Governance Head / COO.
- **Visibility**: 
    - **BLOCKED**: Cannot see raw tasks (RLS Deny).
    - **BLOCKED**: Cannot see Operational Signals (Sanitization Policy).
    - **ALLOWED**: Can see `GOVERNANCE` layer signals (Abstracted patterns).
- **Impact**: Provides systemic oversight without exposing sensitive client data or PII.

## 3. The "Clean Room" Intelligence Engine
Analysis runs inside the database boundary.
1.  **Input**: Raw Operational Data (Private).
2.  **Process**: Heuristic Rules (e.g., `SLA_RISK`, `BOTTLENECK`).
3.  **Output**: Two distinct signal streams:
    - **Stream A (Operational)**: "Task #123 is late." (To Tenant Leader)
    - **Stream B (Governance)**: "Tenant X has systemic SLA drift." (To Platform Leader)

## 4. Manual Diagnostics (MVP Constraint)
In this MVP, the Intelligence Engine is triggered manually via **"RUN_DIAGNOSTICS"**. 
- **MVP Value**: Allows the jury to deterministically see "Cause and Effect" without waiting for cron schedules.

## 5. Technology Stack

-   **Framework:** Next.js 16 (App Router, Server Actions)
-   **Language:** TypeScript
-   **Database:** Supabase (PostgreSQL)
-   **Auth:** Supabase Auth (with RLS)
-   **AI Engine:** Groq (Llama 3.1 8b) (via Vercel AI SDK)
-   **Styling:** Tailwind CSS + Shadcn/UI

## 6. Directory Structure

-   `src/app`: Next.js App Router (Routes & Pages)
-   `src/components`: React UI Components
-   `src/lib/intelligence`: Core Rule Engine Logic
-   `supabase`: Database Schema & Migrations
-   `scripts`: Seed and Utility scripts

