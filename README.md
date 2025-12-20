# TaskNerve: Governance-First Task Orchestration for GCCs 🧠

TaskNerve is an intelligent orchestration platform designed for **Global Capability Centers (GCCs)** and large-scale public sector operations. Unlike standard task managers, TaskNerve prioritizes **governance**, **multi-tenant isolation**, and **predictive intelligence**.

It solves the **"Governance Paradox"**: providing leadership with deep oversight without imposing micromanagement on execution teams.

**[Live Deployment](https://task-nerve.vercel.app)**

---

## 🚀 Key Features

### 1. Multi-Tenant Architecture
*   **Strict Isolation:** Data is logically separated by `tenant_id` and enforced via Row Level Security (RLS).
*   **Governance Context:** Each tenant defines its own working hours, regions, and SLA policies (`/admin/tenant-setup`).

### 2. Role-Based Experience
*   **Managers:** Operational Command Center with real-time metrics, bottleneck analysis, and diagnostics.
*   **Team Members:** Focused "My Tasks" view to execute work without distraction.
*   **Leaders:** "Blind" dashboard that shows **Signals** (risks) rather than raw tasks, preventing micromanagement. 
    *   **Cluster Health Map:** Geospatial view of branch capacity and health (Leaflet Integration).
    *   *Tenant Leaders*: See signals for their specific tenant.
    *   *Platform Leaders*: See cross-tenant **GOVERNANCE** signals only (Sanitized Views).

### 3. Intelligence Engine
*   **Predictive Analysis:** Background engine scans for SLA breaches, workload imbalances, and process anomalies.
*   **Governance Signals:** Generates high-level alerts (e.g., "Systemic Risk in Cloud Team") for leaders.
*   **Chat Interface:** Context-aware AI assistant (powered by Google Gemini) that answers questions based on user role and visibility scope.

### 4. Enterprise Grade
*   **Audit Logging:** Critical actions are logged.
*   **Sanitized Evidence:** Leaders can verify risks via "Sanitized Views" that hide sensitive operational details.

---

## 📂 Project Structure

```bash
├── src/
│   ├── app/                # Next.js App Router (Routes & Pages)
│   ├── components/         # UI Components (Dashboard, Tenant Views, Chat)
│   ├── lib/
│   │   ├── intelligence/   # AI Engine & Rule Logic
│   │   └── supabase/       # Database Clients (Server & Client)
│   └── actions/            # Server Actions (Mutations)
├── supabase/               # SQL Migrations & Schema Definitions
├── public/                 # Static Assets
└── scripts/                # Utility Scripts (Seeding, verification)
```

---

## 🛠 Tech Stack

*   **Framework:** Next.js 16 (App Router, Server Actions)
*   **Language:** TypeScript
*   **Database:** Supabase (PostgreSQL, Auth, RLS)
*   **Styling:** Tailwind CSS v4 + Shadcn UI + Framer Motion
*   **AI/LLM:** Vercel AI SDK + Google Gemini
*   **Authentication:** Supabase Auth

---

## 🚦 Getting Started

### 1. Prerequisites
*   Node.js 18+
*   Supabase Project
*   Google Gemini API Key

### 2. Environment Setup
Create a `.env.local` file:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
CRON_SECRET=your_secret_string
GROK_GENERATIVE_AI_API_KEY=your_grok_api_key
```

### 3. Installation
```bash
npm install
```

### 4. Database Setup
Run the SQL migrations found in `supabase/` in the SQL Editor of your Supabase project to set up tables and RLS policies. It is recommended to run them in this order:
1.  `schema.sql` (Base Schema)
2.  `migration_tenant_setup.sql` (Governance Settings)
3.  `schema_governance.sql` (Leadership Scopes & Policies)
4.  `schema_phase3.sql` (Intelligence & Advanced Features)

### 5. Running Locally
```bash
npm run dev
```
Visit `http://localhost:3000`.

---

## 🧪 Demo & Testing Tools

### Reset Demo Data
To quickly populate the database with a "Demo Scenario" (including Tasks, Signals, and Profiles), use the provided utility script. This is useful for resetting the app state during presentations or testing.
```bash
node reset_demo_data.js
```

### Seeding (Alternative)
For a larger dataset:
```bash
npx tsx scripts/seed.ts
```

---

## 📚 Documentation

*   **[Application Flow](./APPLICATION_FLOW.md):** Detailed walkthrough of user journeys and logic.
*   **[Risk Assessment](./AUDIT_REPORT.md):** Security and architecture audit report.

---

*Built for the Smart India Hackathon / Enterprise Innovation Challenge.*
