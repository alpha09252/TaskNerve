# TaskNerve: 5-Minute Live Demo Script

**Host**: "Welcome to TaskNerve. We solve the 'Execution Black Box' in large Enterprises."

## Phase 1: The Operational Reality (Persona: Manager)
1.  **Login** as **Manager** (Tenant A).
2.  **Navigate** to `Creation Board`.
3.  **Action**: Create a new Task.
    - *Context*: "We are starting a critical Financial Audit workflow."
    - *Constraint*: Set Deadline to **Yesterday** (simulate immediate risk).
4.  **Observation**: The task appears on the board. It is just a "Late Task". In Jira, this gets buried.

## Phase 2: The Intelligence Trigger (The "Clean Room")
1.  **Action**: Click **"RUN_DIAGNOSTICS"** in the top right.
2.  **Narrative**: "In production, this runs every 5 minutes. For this demo, we trigger it manually to show you the logic in real-time."
3.  **Result**: The system detects the breach and generates a **Signal**.

## Phase 3: The Governance View (Persona: Platform Leader)
1.  **Switch Window / Login** as **Platform Leader**.
2.  **Narrative**: "I am now the Global COO. I do NOT want to see 50,000 tasks. I want to see Governance Risks."
3.  **Observation**: 
    - **Dashboard**: I see a "Global Governance Score".
    - **Signal Feed**: I see "Systemic SLA Non-Compliance Pattern".
    - **Sanitization**: Note that I do **NOT** see the specific task title or client name. I see the *Pattern*.
4.  **Action**: Click "Execute" on the Signal.
    - **Result**: The system recommends `INITIATE_AUDIT`.

## Phase 4: Closing Statement
"TaskNerve didn't just track the task; it recognized the risk pattern, sanitized it for leadership, and recommended a governance action. This is the difference between a Task Tracker and an Execution Orchestrator."
