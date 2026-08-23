import type { App, Entitlement } from '@/types/iam'

export const apps: App[] = [
  { id: 'email', name: 'Email & Calendar', category: 'All Employee', connectorType: 'SCIM' },
  { id: 'slack', name: 'Slack', category: 'All Employee', connectorType: 'SCIM' },
  { id: 'hris', name: 'HR Portal', category: 'All Employee', connectorType: 'API' },
  { id: 'intranet', name: 'Intranet', category: 'All Employee', connectorType: 'SAML' },
  { id: 'vpn', name: 'VPN', category: 'All Employee', connectorType: 'API' },
  { id: 'github', name: 'GitHub', category: 'Developer', connectorType: 'SCIM' },
  { id: 'jira', name: 'Jira', category: 'Developer', connectorType: 'SCIM' },
  { id: 'confluence', name: 'Confluence', category: 'Developer', connectorType: 'SCIM' },
  { id: 'ide', name: 'IDE Licenses', category: 'Developer', connectorType: 'Playbook' },
  { id: 'aws-dev', name: 'AWS (Dev)', category: 'Developer', connectorType: 'SCIM' },
  { id: 'cicd', name: 'CI/CD Pipelines', category: 'Developer', connectorType: 'Playbook' },
  { id: 'testrail', name: 'TestRail', category: 'QA', connectorType: 'SCIM' },
  { id: 'staging', name: 'Staging Environments', category: 'QA', connectorType: 'API' },
  { id: 'postman', name: 'Postman Team', category: 'QA', connectorType: 'SCIM' },
  { id: 'looker', name: 'Looker', category: 'Business', connectorType: 'SCIM' },
  { id: 'amplitude', name: 'Amplitude', category: 'Business', connectorType: 'SCIM' },
  { id: 'miro', name: 'Miro', category: 'Business', connectorType: 'SAML' },
  { id: 'aws-prod', name: 'AWS (Prod)', category: 'Privileged', connectorType: 'SAML' },
  { id: 'k8s-prod', name: 'Kubernetes (Prod)', category: 'Privileged', connectorType: 'API' },
  { id: 'exec', name: 'Executive Dashboards', category: 'Privileged', connectorType: 'SAML' },
  { id: 'badge', name: 'Badge System', category: 'All Employee', connectorType: 'Playbook' },
]

export const entitlements: Entitlement[] = [
  { id: 'e-email', appId: 'email', name: 'Mailbox + Calendar', scope: 'full', isRequestable: false, isTimeBound: false },
  { id: 'e-slack', appId: 'slack', name: 'Workspace Member', scope: 'member', isRequestable: false, isTimeBound: false },
  { id: 'e-hris', appId: 'hris', name: 'Self Service', scope: 'self', isRequestable: false, isTimeBound: false },
  { id: 'e-intranet', appId: 'intranet', name: 'Standard Intranet', scope: 'read', isRequestable: false, isTimeBound: false },
  { id: 'e-vpn', appId: 'vpn', name: 'VPN Access', scope: 'full', isRequestable: false, isTimeBound: false },
  { id: 'e-badge', appId: 'badge', name: 'Office Badge', scope: 'full', isRequestable: false, isTimeBound: false },

  { id: 'e-gh-read', appId: 'github', name: 'GitHub Read', scope: 'read', isRequestable: false, isTimeBound: false },
  { id: 'e-gh-team-write', appId: 'github', name: 'GitHub Team Write', scope: 'team-write', isRequestable: false, isTimeBound: false },
  { id: 'e-gh-admin', appId: 'github', name: 'GitHub Admin Repos', scope: 'admin', isRequestable: true, isTimeBound: true, defaultExpiryDays: 90 },
  { id: 'e-jira', appId: 'jira', name: 'Jira Project Member', scope: 'project', isRequestable: false, isTimeBound: false },
  { id: 'e-jira-admin', appId: 'jira', name: 'Jira Project Admin', scope: 'admin', isRequestable: true, isTimeBound: true, defaultExpiryDays: 60 },
  { id: 'e-confluence', appId: 'confluence', name: 'Confluence Editor', scope: 'edit', isRequestable: false, isTimeBound: false },
  { id: 'e-ide', appId: 'ide', name: 'IDE License', scope: 'full', isRequestable: false, isTimeBound: false },
  { id: 'e-aws-dev', appId: 'aws-dev', name: 'Dev AWS Role', scope: 'dev', isRequestable: false, isTimeBound: false },
  { id: 'e-aws-prod', appId: 'aws-prod', name: 'Prod AWS Role', scope: 'prod', isRequestable: true, isTimeBound: true, defaultExpiryDays: 7 },
  { id: 'e-cicd', appId: 'cicd', name: 'Pipeline Deploy', scope: 'deploy', isRequestable: true, isTimeBound: true, defaultExpiryDays: 30 },

  { id: 'e-testrail', appId: 'testrail', name: 'TestRail Writer', scope: 'edit', isRequestable: false, isTimeBound: false },
  { id: 'e-staging', appId: 'staging', name: 'Staging Env Access', scope: 'write', isRequestable: false, isTimeBound: false },
  { id: 'e-postman', appId: 'postman', name: 'Postman Team Workspace', scope: 'edit', isRequestable: false, isTimeBound: false },

  { id: 'e-looker', appId: 'looker', name: 'Looker Viewer', scope: 'read', isRequestable: false, isTimeBound: false },
  { id: 'e-amplitude', appId: 'amplitude', name: 'Amplitude Analyst', scope: 'read', isRequestable: false, isTimeBound: false },
  { id: 'e-miro', appId: 'miro', name: 'Miro Editor', scope: 'edit', isRequestable: false, isTimeBound: false },
  { id: 'e-sensitive-export', appId: 'looker', name: 'Sensitive Data Export', scope: 'export', isRequestable: true, isTimeBound: true, defaultExpiryDays: 3 },

  { id: 'e-k8s-prod', appId: 'k8s-prod', name: 'Prod Cluster Admin', scope: 'admin', isRequestable: true, isTimeBound: true, defaultExpiryDays: 1 },
  { id: 'e-exec', appId: 'exec', name: 'Executive Dashboard', scope: 'read', isRequestable: true, isTimeBound: false },
  { id: 'e-break-glass', appId: 'aws-prod', name: 'Break Glass (JIT)', scope: 'admin', isRequestable: true, isTimeBound: true, defaultExpiryDays: 1 },
]
