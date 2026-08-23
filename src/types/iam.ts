export type EmployeeStatus =
  | 'active'
  | 'onboarding'
  | 'offboarding'
  | 'disabled'

export type EmploymentType =
  | 'fulltime'
  | 'contractor'
  | 'intern'
  | 'parttime'

export type Employee = {
  id: string
  name: string
  email: string
  department: string
  client: string
  location: string
  seniority: string
  employmentType: EmploymentType
  project: string
  clearance: string
  managerId: string
  roleIds: string[]
  status: EmployeeStatus
  startDate: string
  endDate?: string
}

export type ConnectorType = 'SCIM' | 'SAML' | 'API' | 'Playbook'

export type AppCategory =
  | 'All Employee'
  | 'Developer'
  | 'Collaboration'
  | 'QA'
  | 'Business'
  | 'Privileged'

export type App = {
  id: string
  name: string
  category: AppCategory
  connectorType: ConnectorType
}

export type Entitlement = {
  id: string
  appId: string
  name: string
  scope: string
  isRequestable: boolean
  isTimeBound: boolean
  defaultExpiryDays?: number
}

export type RoleLevel =
  | 'base'
  | 'standard'
  | 'elevated'
  | 'privileged'

export type Role = {
  id: string
  name: string
  description: string
  level: RoleLevel
  baselineEntitlementIds: string[]
  elevatedEntitlementIds: string[]
  restrictions: string
}

export type PolicyRule = {
  id: string
  version: number
  condition: string
  action: string
  createdBy: string
  createdAt: string
  status: 'active' | 'draft' | 'archived'
}

export type LifecycleType = 'joiner' | 'mover' | 'leaver'

export type LifecycleStatus =
  | 'queued'
  | 'running'
  | 'waiting_approval'
  | 'completed'
  | 'failed'

export type StepStatus =
  | 'pending'
  | 'running'
  | 'success'
  | 'failed'
  | 'retrying'
  | 'escalated'
  | 'skipped'

export type AgentStep = {
  id: string
  agentId: string
  agentName: string
  task: string
  status: StepStatus
  target?: ProvisionTarget
  startedAt?: string
  durationSec?: number
  attempts: number
  result?: string
  error?: string
}

export type ProvisionScope = 'client' | 'department' | 'project'

export type ProvisionTarget = {
  scope: ProvisionScope
  value: string
}

export type ProvisioningStep = {
  id: string
  name: string
  description?: string
  target: ProvisionTarget
  appId: string
  entitlementIds: string[]
  enabled: boolean
  order: number
}

export type LifecycleEvent = {
  id: string
  employeeId: string
  type: LifecycleType
  status: LifecycleStatus
  initiatedAt: string
  reason: string
  steps: AgentStep[]
}

export type ApprovalStatus =
  | 'pending'
  | 'approved'
  | 'denied'
  | 'expired'

export type AccessRequest = {
  id: string
  employeeId: string
  entitlementId: string
  reason: string
  requestedAt: string
  requestedFor: string
  expiresAt?: string
  approvalStatus: ApprovalStatus
  approver?: string
}

export type ReviewDecision = 'pending' | 'keep' | 'revoke' | 'expire'

export type ReviewItem = {
  id: string
  employeeId: string
  appName: string
  entitlementName: string
  decision: ReviewDecision
  attestingManagerId: string
}

export type ReviewCampaignStatus =
  | 'draft'
  | 'open'
  | 'in_progress'
  | 'completed'

export type ReviewCampaign = {
  id: string
  name: string
  deadline: string
  owner: string
  status: ReviewCampaignStatus
  progress: { decided: number; total: number }
  items: ReviewItem[]
}

export type SoDConflict = {
  id: string
  employeeId: string
  entitlementA: string
  entitlementB: string
  severity: 'high' | 'medium' | 'low'
  detectedAt: string
  status: 'open' | 'mitigated'
}

export type AuditEvent = {
  id: string
  timestamp: string
  actor: string
  action: string
  resource: string
  before: string
  after: string
  reason: string
  ip: string
}

export type ConnectorHealth = 'healthy' | 'degraded' | 'down'

export type Connector = {
  id: string
  appId: string
  type: ConnectorType
  health: ConnectorHealth
  lastSync: string
  successRate: number
  retryCount: number
  status: 'active' | 'paused' | 'error'
}

export type ToolCallStatus = 'success' | 'error' | 'running' | 'pending'

export type ToolCall = {
  id: string
  name: string
  input: string
  output: string
  status: ToolCallStatus
  durationSec: number
}

export type AgentStatus = 'active' | 'idle' | 'busy' | 'paused'

export type Agent = {
  id: string
  name: string
  description: string
  role: string
  status: AgentStatus
  runsToday: number
  errorRate: number
  lastRun?: string
}

export type AgentRun = {
  id: string
  agentId: string
  agentName: string
  task: string
  status: 'idle' | 'running' | 'waiting' | 'success' | 'error'
  employeeId?: string
  startedAt?: string
  toolCalls: ToolCall[]
}
