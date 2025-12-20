# TaskNerve: Governance-First Task Orchestration for GCCs 🧠

TaskNerve is an intelligent orchestration platform designed for **Global Capability Centers (GCCs)** and large-scale public sector operations. Unlike standard task managers, TaskNerve prioritizes **governance**, **multi-tenant isolation**, and **predictive intelligence**.

It solves the **"Governance Paradox"**: providing leadership with deep oversight without imposing micromanagement on execution teams.

---

## 🚀 Key Features

### 1. Multi-Tenant Architecture
*   **Strict Isolation:** Data is logically separated by `tenant_id` and enforced via Row Level Security (RLS).
*   **Governance Context:** Each tenant defines its own working hours, regions, and SLA policies (`/admin/tenant-setup`).

### 2. Role-Based Experience
*   **Managers:** Operational Command Center with real-time metrics, bottleneck analysis, and diagnostics.
*   **Team Members:** Focused "My Tasks" view to execute work without distraction.
*   **Leaders:** "Blind" dashboard that shows **Signals** (risks) rather than raw tasks, preventing micromanagement.

### 3. Intelligence Engine
*   **Predictive Analysis:** Background engine scans for SLA breaches, workload imbalances, and process anomalies.
*   **Governance Signals:** Generates high-level alerts (e.g., "Systemic Risk in Cloud Team") for leaders.
*   **Chat Interface:** Context-aware AI assistant that answers questions based on user role and visibility scope.

### 4. Enterprise Grade
*   **Audit Logging:** Critical actions are logged.
*   **Sanitized Evidence:** Leaders can verify risks via "Sanitized Views" that hide sensitive operational details.

---

## 🛠 Tech Stack

*   **Framework:** Next.js 14 (App Router, Server Actions)
*   **Language:** TypeScript
*   **Database:** Supabase (PostgreSQL)
*   **Styling:** Tailwind CSS + Shadcn UI + Framer Motion
*   **AI/LLM:** Vercel AI SDK + Google Gemini
*   **Authentication:** Supabase Auth

---

## 🚦 Getting Started

### 1. Prerequisites
*   Node.js 18+
*   Supabase Project

### 2. Environment Setup
Create a `.env.local` file:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key
CRON_SECRET=your_secret
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_key
```

### 3. Installation
```bash
npm install
```

### 4. Database Setup
Run the SQL migrations found in `supabase/` to set up tables and RLS policies.
*   `schema.sql` (Base)
*   `migration_tenant_setup.sql` (Governance)

### 5. Running Locally
```bash
npm run dev
```
Visit `http://localhost:3000`.

---

## 📚 Documentation

*   **[Application Flow](./APPLICATION_FLOW.md):** Detailed walkthrough of user journeys and logic.
*   **[Architecture](./docs/ARCHITECTURE_GOVERNANCE.md):** Deep dive into the governance model.

---

## 🧪 Testing
Run the seed script to populate test data:
```bash
npx tsx scripts/seed.ts
```

---
*Built for the Smart India Hackathon / Enterprise Innovation Challenge.*
