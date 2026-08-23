import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  GitBranch,
  Inbox,
  ClipboardCheck,
  ScrollText,
  Cable,
  Bot,
  Settings,
  Fingerprint,
  Siren,
  Workflow,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'Admin',
    email: 'admin@automateit.dev',
    avatar: '/avatars/admin.png',
  },
  teams: [
    {
      name: 'AutomateIT',
      logo: ShieldCheck,
      plan: 'IAM Console',
    },
    {
      name: 'Prod Tenant',
      logo: Fingerprint,
      plan: 'Production',
    },
    {
      name: 'Staging Tenant',
      logo: Siren,
      plan: 'Staging',
    },
  ],
  navGroups: [
    {
      title: 'General',
      items: [
        {
          title: 'Overview',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: 'Employees',
          url: '/employees',
          icon: Users,
        },
        {
          title: 'Role Matrix',
          url: '/role-matrix',
          icon: ShieldCheck,
        },
      ],
    },
    {
      title: 'Lifecycle',
      items: [
        {
          title: 'JML Lifecycle',
          url: '/lifecycle',
          icon: GitBranch,
        },
        {
          title: 'Provisioning',
          url: '/provisioning',
          icon: Workflow,
        },
        {
          title: 'Access Requests',
          url: '/access-requests',
          badge: '8',
          icon: Inbox,
        },
        {
          title: 'Access Reviews',
          url: '/access-reviews',
          icon: ClipboardCheck,
        },
      ],
    },
    {
      title: 'Platform',
      items: [
        {
          title: 'Audit Log',
          url: '/audit-log',
          icon: ScrollText,
        },
        {
          title: 'Connectors',
          url: '/connectors',
          icon: Cable,
        },
        {
          title: 'Agents',
          url: '/agents',
          icon: Bot,
        },
        {
          title: 'Settings',
          url: '/settings',
          icon: Settings,
        },
      ],
    },
  ],
}
