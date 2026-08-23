# AutomateIT — New Employee Onboarding Runbook

> **Audience:** IAM Admins, IT Operations, HR, Hiring Managers, Security
> **Version:** Prototype (frontend + mock data). All screens are navigable at `http://localhost:5173`.
> **Related:** Overview → Dashboard, Employees → `/employees`, Role Matrix → `/role-matrix`, JML Lifecycle → `/lifecycle`, Provisioning → `/provisioning`, Agents → `/agents`, Audit Log → `/audit-log`

---

## 1. What AutomateIT does

AutomateIT is the Identity & Access Management console that runs the organization's
**Joiner–Mover–Leaver (JML)** lifecycle. When a new employee is hired, the tool:

1. Recognizes the new hire from the HR system record.
2. Reads their **identity attributes** — department, client (consulting engagement),
   and project.
3. Computes the correct **access bundle** from the Role Matrix and applies **provisioning
   steps** that are assigned by client, department, or project.
4. Orchestrates **agents** to provision the applications and entitlements.
5. Records everything in the **Audit Log** for review and compliance.

This runbook focuses on **Step 3** — assigning access based on **client, department, and
project** — and the surrounding onboarding flow.

---

## 2. Roles and responsibilities

| Role | What they do in AutomateIT |
| --- | --- |
| **IAM / IT Admin** | Approves elevated requests, runs agents manually, monitors connectors, owns the step library. |
| **HR** | Feeds employee records into the system (simulated). Attributes such as department, client, and project originate from HRIS. |
| **Hiring Manager** | Reviews the new hire's assigned access and approves/denies additional requests. |
| **Employee** | Receives the welcome flow (email, Slack, checklist) after provisioning completes. |
| **Security / Governance** | Runs access reviews, resolves Separation of Duties (SoD) conflicts, reads the audit log. |

---

## 3. Key concepts

| Term | Meaning | Where it's managed |
| --- | --- | --- |
| **Identity attribute** | Data about the employee: `department`, `client`, `project`, `location`, `seniority`, `employmentType`, `clearance`. | Employee record (HR feed / `/employees`) |
| **Role** | A named bundle of baseline + elevated entitlements (e.g. `QA Engineer`). | `/role-matrix` |
| **Entitlement** | A grant inside an app (e.g. `GitHub Read`, `TestRail Writer`). | Data layer (`src/data/apps.ts`) |
| **Provisioning step** | A reusable rule: *"grant X access to everyone in Y"* where Y = a client, department, or project. | `/provisioning` |
| **Lifecycle event** | A joiner/mover/leaver pipeline built from agent steps. | `/lifecycle` |
| **Agent** | A specialized automated worker that performs a slice of provisioning. | `/agents` |

---

## 4. End-to-end: onboarding a new employee

### Step 0 — New hire record arrives
A new employee appears under **Employees → `/employees`** with status
`Onboarding`. Example: *Zara Khan, QA Engineer, joining 2026-08-10.*

### Step 1 — Verify identity attributes
Open the employee's **Access Map** (click the employee row / "Access" action).
Confirm the three attributes that drive access:

| Attribute | Example value | Drives |
| --- | --- | --- |
| **Department** | `QA` | Role + department-based provisioning steps |
| **Client** | `Acme Corp` | Client-based provisioning steps (consulting engagements) |
| **Project** | `Checkout-Revamp` | Project-based provisioning steps |

> If any attribute is missing or wrong, fix it in the HR record before continuing —
> the attribute values are the input to every downstream access decision.

### Step 2 — Assign the role
Go to **Role Matrix → `/role-matrix`** and confirm the new hire's role
(here: `QA Engineer` → `role-qa`). Each role defines:

- **Baseline entitlements** — granted automatically (e.g. TestRail, staging, Postman).
- **Elevated entitlements** — gated behind approvals (e.g. sensitive data export).

The role card shows the full entitlement set and any restrictions (e.g. *"No prod write"*).

### Step 3 — Provisioning steps apply the target-based access
Go to **Provisioning → `/provisioning`**. This is the screen for assigning access
**by client, department, or project**:

- The **Step library** lists every step, its target (`Client · Acme Corp`,
  `Department · QA`, `Project · Checkout-Revamp`), the application it provisions,
  and a live **"Applies to N"** count of matching employees.
- To add a new rule: **Add step** → pick **Assign based on** (`Client` / `Department` /
  `Project`) → pick the value → choose the application and entitlements → toggle
  **Enabled** → **Add step**.

Every employee whose attributes match a step's target is automatically a candidate for
that step during onboarding (see Section 5 for worked examples).

### Step 4 — The lifecycle runs
Go to **JML Lifecycle → `/lifecycle`** and open the joiner event. The pipeline
executes as a sequence of agent steps:

1. **Onboarding Coordinator** — gathers attributes, selects the playbook.
2. **Role & Entitlement Agent** — computes the role bundle + ABAC conditions.
3. **Identity / IdP Agent** — creates the identity, assigns groups, enrolls MFA.
4. **QA Tools Agent** — provisions the department-targeted bundle
   (chip: `department · QA`).
5. **Developer Tools / Collaboration Agent** — provisions app access.
6. **Notification & Experience Agent** — sends the welcome email + checklist.

Steps that are gated by a client/department/project target show a scope chip
(e.g. `department · QA`, `project · Platform-Migration`).

### Step 5 — Approve elevated access
If the new hire needs access that is **elevated** or **time-bound**, it becomes an
**Access Request → `/access-requests`**. The hiring manager or IAM admin opens the
request and clicks **Approve** or **Deny**. Approvals are recorded in the audit log.

### Step 6 — Verify the final access map
Re-open the employee's **Access Map** in `/employees`. It lists every application and
entitlement the employee holds after the role bundle + provisioning steps + approved
requests. Use this as the source of truth before day 1.

### Step 7 — Confirm the welcome flow
The employee receives their welcome email + Slack message and day-1 checklist
(from the **Notification & Experience Agent**). Onboarding is complete when the
lifecycle event reaches `Completed`.

### Step 8 — Audit
Every action taken above is in **Audit Log → `/audit-log`** (who, what, when, before/after,
reason, IP). The log is immutable and searchable for compliance.

---

## 5. Assigning access by client, department, and project

Provisioning steps can target **any one of three dimensions**:

### By department (function-wide access)
```
Target: Department = "QA"
Grant:  TestRail Writer, Staging Env Access, Postman Team Workspace
Applies to: 5 employees
```
**Use when:** a whole function needs the same tools regardless of engagement.

### By client (consulting engagement)
```
Target: Client = "Acme Corp"
Grant:  Slack Workspace Member (client-specific channel)
Applies to: 1 employee (consultant on the engagement)
```
**Use when:** consultants assigned to a specific client engagement need client-only
tooling or restricted workspaces.

### By project (delivery team)
```
Target: Project = "Checkout-Revamp"
Grant:  Jira Project Member
Applies to: 8 employees
```
**Use when:** a cross-functional delivery team needs shared project tooling, even though
members span several departments.

### Worked example — one new hire, three targets
New hire: **Zara Khan**, `department = QA`, `client = Acme Corp`, `project = Checkout-Revamp`

| Source of access | Matched rule | Result |
| --- | --- | --- |
| Role Matrix | `role-qa` baseline | TestRail, staging, Postman, GitHub read |
| Step library | `Department · QA` | QA tooling bundle |
| Step library | `Client · Acme Corp` | Client Slack workspace |
| Step library | `Project · Checkout-Revamp` | Jira project membership |
| Access Request (approved) | Elevated entitlement | Sensitive export (time-bound) |

> **Rule of thumb:** put **role-gated** access in the Role Matrix, **function-wide**
> access in department steps, **engagement-specific** access in client steps, and
> **delivery-team** access in project steps.

---

## 6. Day-2 operations

- **Run an agent manually** — **Agents → `/agents`**, click **Run now** on any agent
  card (or the header button to run the whole mesh). Runs stream into **Recent Runs**
  with per-tool-call status.
- **Trigger a connector sync** — **Connectors → `/connectors`**, click the sync action
  on a connector row.
- **Change a step at any time** — editing/enabling a step affects the next lifecycle
  event; existing assignments are reconciled at the next access review.
- **Offboarding** — handled by the **Offboarding Agent** pipeline (identity disable,
  token/session revoke, asset reclaim), visible under **JML Lifecycle → leaver events**.

---

## 7. Governance

- **Access Reviews → `/access-reviews`** — periodic campaigns ask managers to
  **Keep** or **Revoke** each employee's access.
- **Separation of Duties** — the tool flags conflicting entitlement combinations;
  an IAM admin can **Mitigate** each conflict.
- **Audit Log → `/audit-log`** — immutable record of every provisioning, approval,
  review decision, and sync.

---

## 8. Current prototype scope

This runbook describes the **working frontend prototype**. Behavior that is currently
**simulated with mock data** (no real backend):

- HR record ingestion (employees are seeded, including `client` / `department` / `project`)
- Actual application provisioning (connector syncs and agent runs are simulated)
- Real approvals/notifications (they are interactive but do not persist to a server)

The **data layer is centralized** (`src/data/index.ts`), so real APIs can replace the
mock store without changing any page.

---

## 9. Glossary

- **JML** — Joiner, Mover, Leaver lifecycle events.
- **RBAC** — role-based access control; access tied to the employee's role.
- **ABAC** — attribute-based access control; access tied to attributes such as
  department, client, project, clearance, seniority.
- **SoD** — Separation of Duties; preventing one person from holding conflicting rights.
- **Provisioning step** — a reusable rule that grants access to all employees matching
  a client/department/project target.
- **Entitlement** — a specific access grant inside an application.
