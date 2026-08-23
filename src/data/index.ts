import { apps, entitlements } from './apps'
import { employees } from './employees'
import { roles, policyRules } from './roles'
import { lifecycleEvents } from './lifecycle'
import { accessRequests } from './requests'
import { reviewCampaigns, sodConflicts } from './reviews'
import { auditEvents } from './audit'
import { connectors } from './connectors'
import { agents, agentRuns } from './agents'
import { provisioningSteps } from './provisioning'
import type {
  App,
  Employee,
  Entitlement,
  ProvisionScope,
  ProvisionTarget,
  ProvisioningStep,
  Role,
} from '@/types/iam'

export {
  apps,
  entitlements,
  employees,
  roles,
  policyRules,
  lifecycleEvents,
  accessRequests,
  reviewCampaigns,
  sodConflicts,
  auditEvents,
  connectors,
  agents,
  agentRuns,
  provisioningSteps,
}

export function getEmployee(id: string): Employee | undefined {
  return employees.find((e) => e.id === id)
}

export function getApp(id: string): App | undefined {
  return apps.find((a) => a.id === id)
}

export function getEntitlement(id: string): Entitlement | undefined {
  return entitlements.find((e) => e.id === id)
}

export function getRole(id: string): Role | undefined {
  return roles.find((r) => r.id === id)
}

export function getManager(employeeId: string): Employee | undefined {
  const employee = getEmployee(employeeId)
  if (!employee) return undefined
  return getEmployee(employee.managerId)
}

export function getEmployeeEntitlementIds(employee: Employee): string[] {
  const ids = new Set<string>()
  for (const roleId of employee.roleIds) {
    const role = getRole(roleId)
    role?.baselineEntitlementIds.forEach((id) => ids.add(id))
    role?.elevatedEntitlementIds.forEach((id) => ids.add(id))
  }
  return [...ids]
}

export function getEmployeeApps(employee: Employee): {
  app: App
  entitlements: Entitlement[]
}[] {
  const entitlementsById = new Map(entitlements.map((e) => [e.id, e]))
  const byApp = new Map<string, Entitlement[]>()
  for (const id of getEmployeeEntitlementIds(employee)) {
    const entitlement = entitlementsById.get(id)
    if (!entitlement) continue
    const list = byApp.get(entitlement.appId) ?? []
    list.push(entitlement)
    byApp.set(entitlement.appId, list)
  }
  return [...byApp.entries()]
    .map(([appId, list]) => ({ app: getApp(appId)!, entitlements: list }))
    .filter((entry) => entry.app)
    .sort((a, b) => a.app.name.localeCompare(b.app.name))
}

export function getEmployeesByScope(scope: ProvisionScope): string[] {
  const values = new Set<string>()
  for (const employee of employees) {
    if (scope === 'client') values.add(employee.client)
    else if (scope === 'department') values.add(employee.department)
    else values.add(employee.project)
  }
  return [...values].filter(Boolean).sort()
}

export function getMatchingEmployees(target: ProvisionTarget): Employee[] {
  return employees.filter((employee) => {
    if (target.scope === 'client') return employee.client === target.value
    if (target.scope === 'department')
      return employee.department === target.value
    return employee.project === target.value
  })
}

export function getLifecycleStepsForEmployee(
  employee: Employee
): ProvisioningStep[] {
  return provisioningSteps.filter(
    (step) => step.enabled && getMatchingEmployees(step.target).some(
      (e) => e.id === employee.id
    )
  )
}
