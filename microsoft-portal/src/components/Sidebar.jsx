import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

/* Monochrome Fluent UI v9 16px Outline Icons matching admin.cloud.microsoft */
const Icons = {
  hamburger: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <line x1="2.5" y1="5" x2="17.5" y2="5" />
      <line x1="2.5" y1="10" x2="17.5" y2="10" />
      <line x1="2.5" y1="15" x2="17.5" y2="15" />
    </svg>
  ),
  home: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.2L10 3.2l7 6V16.5a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1V9.2z" />
    </svg>
  ),
  users: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="6.2" r="3.2" />
      <path d="M4.2 16.5c0-2.9 2.6-4.8 5.8-4.8s5.8 1.9 5.8 4.8" />
    </svg>
  ),
  copilot: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.4 5.5c.6-1.4 2-2.2 3.5-2.2h1.2c1.4 0 2.5 1.1 2.4 2.5l-.6 6.2c-.2 1.6-1.5 2.8-3.1 2.8H5.6c-1.5 0-2.6-1.4-2.2-2.9l2-6.4z" />
      <path d="M10.4 4.8c.3-1 1.2-1.5 2.2-1.5h1.6c1.5 0 2.7 1.1 2.9 2.6l.8 5.4c.2 1.7-1.1 3.2-2.8 3.2h-2.8c-1.5 0-2.6-1.4-2.2-2.8" />
      <path d="M6.8 14.8c.5 1.1 1.6 1.9 3.2 1.9s2.7-.8 3.2-1.9" />
    </svg>
  ),
  agents: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2.8l1.6 3.7 3.7 1.6-3.7 1.6L10 13.4l-1.6-3.7-3.7-1.6 3.7-1.6L10 2.8z" />
      <path d="M15.2 12.2l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9z" />
    </svg>
  ),
  apps: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3.5" width="5.2" height="5.2" rx="1" />
      <rect x="3" y="11.3" width="5.2" height="5.2" rx="1" />
      <rect x="11.3" y="11.3" width="5.2" height="5.2" rx="1" />
      <rect x="12.2" y="2.8" width="4.8" height="4.8" rx="1" transform="rotate(15 14.6 5.2)" />
    </svg>
  ),
  teamsGroups: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7.4" cy="6.6" r="2.7" />
      <path d="M2.6 16.2c0-2.4 2.1-4.1 4.8-4.1s4.8 1.7 4.8 4.1" />
      <circle cx="13.8" cy="7.4" r="2" />
      <path d="M13.8 11.7c2 .1 3.6 1.3 3.8 3.5" />
    </svg>
  ),
  devices: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.2" y="4" width="13.6" height="9.2" rx="1.2" />
      <line x1="1.8" y1="15.8" x2="18.2" y2="15.8" />
    </svg>
  ),
  roles: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7.8" cy="6.4" r="2.8" />
      <path d="M2.8 16.2c0-2.5 2.2-4.2 5-4.2 1 0 1.9.2 2.7.6" />
      <circle cx="14.5" cy="12.5" r="2.2" />
      <path d="M12.9 14.1L10.8 16.2" />
    </svg>
  ),
  resources: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="3" width="9" height="14" rx="1" />
      <path d="M12.5 8h4v9h-4" />
      <line x1="6.3" y1="6.2" x2="6.3" y2="6.3" strokeWidth="1.8" />
      <line x1="9.7" y1="6.2" x2="9.7" y2="6.3" strokeWidth="1.8" />
      <line x1="6.3" y1="9.6" x2="6.3" y2="9.7" strokeWidth="1.8" />
      <line x1="9.7" y1="9.6" x2="9.7" y2="9.7" strokeWidth="1.8" />
      <line x1="6.3" y1="13" x2="6.3" y2="13.1" strokeWidth="1.8" />
    </svg>
  ),
  billing: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" />
      <line x1="2.5" y1="8.2" x2="17.5" y2="8.2" />
      <line x1="5.5" y1="12.2" x2="8.5" y2="12.2" />
    </svg>
  ),
  support: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 11.5v-1.5a6.5 6.5 0 0 1 13 0v1.5" />
      <rect x="2.5" y="10.8" width="2.8" height="4.4" rx="1" />
      <rect x="14.7" y="10.8" width="2.8" height="4.4" rx="1" />
      <path d="M16 15.2v.6a2 2 0 0 1-2 2h-2.5" />
    </svg>
  ),
  settings: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="10" r="2.6" />
      <path d="M10 2.8v1.7M10 15.5v1.7M2.8 10h1.7M15.5 10h1.7M4.9 4.9l1.2 1.2M13.9 13.9l1.2 1.2M15.1 4.9l-1.2 1.2M6.1 13.9l-1.2 1.2" />
    </svg>
  ),
  setup: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="14" height="14" rx="1.6" />
      <path d="M6.2 7.5l1.3 1.3 2.3-2.3" />
      <line x1="11.4" y1="7.8" x2="14" y2="7.8" />
      <path d="M6.2 12.5l1.3 1.3 2.3-2.3" />
      <line x1="11.4" y1="12.8" x2="14" y2="12.8" />
    </svg>
  ),
  reports: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="16.8" x2="17" y2="16.8" />
      <rect x="4.5" y="10.5" width="2.4" height="6.3" rx="0.5" />
      <rect x="8.8" y="6.8" width="2.4" height="10" rx="0.5" />
      <rect x="13.1" y="3.8" width="2.4" height="13" rx="0.5" />
    </svg>
  ),
  health: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 16.6S3.2 12.3 3.2 7.6A3.6 3.6 0 0 1 10 5.6a3.6 3.6 0 0 1 6.8 2c0 4.7-6.8 9-6.8 9z" />
      <path d="M6.6 10h1.8l1.1-2.2 1.4 3.8 1-1.6h1.6" />
    </svg>
  ),
  security: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2.6l6 2.5v4.8c0 3.7-2.6 6.4-6 7.5-3.4-1.1-6-3.8-6-7.5V5.1l6-2.5z" />
      <path d="M7.5 10l1.8 1.8 3.4-3.4" />
    </svg>
  ),
  purview: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="10" r="4.3" />
      <circle cx="12.2" cy="10" r="4.3" />
    </svg>
  ),
  intune: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.6" y="4" width="11.5" height="8.5" rx="1" />
      <line x1="1.8" y1="14.5" x2="11" y2="14.5" />
      <rect x="12.8" y="8.5" width="4.6" height="8" rx="1" />
    </svg>
  ),
  identity: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="10 2.6 17 11.4 10 17.2 3 11.4 10 2.6" />
      <polyline points="10 2.6 10 17.2" />
      <polyline points="3 11.4 10 9.4 17 11.4" />
    </svg>
  ),
  azure: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.4 3.2L4.2 15.8h4.2l2-4.2 2.4 4.2h3.4L10.4 3.2z" />
    </svg>
  ),
  exchange: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="4.2" width="15" height="11.6" rx="1.4" />
      <polyline points="3.2 5.2 10 10.6 16.8 5.2" />
    </svg>
  ),
  sharepoint: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9.8" cy="7" r="3.4" />
      <circle cx="13.8" cy="11.5" r="2.6" />
      <circle cx="8.2" cy="13.6" r="2.5" />
    </svg>
  ),
  teams: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.8" y="5.8" width="8.6" height="8.6" rx="1.2" />
      <line x1="5.2" y1="8.3" x2="9" y2="8.3" />
      <line x1="7.1" y1="8.3" x2="7.1" y2="12.4" />
      <circle cx="14.5" cy="7.2" r="1.8" />
      <path d="M12.5 14.5h3.8a1.2 1.2 0 0 0 1.2-1.2v-1.8a1.8 1.8 0 0 0-1.8-1.8h-2.5" />
    </svg>
  ),
  powerPlatform: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="10 2.8 16.5 6.8 10 10.8 3.5 6.8 10 2.8" />
      <polyline points="3.5 10.8 10 14.8 16.5 10.8" />
      <polyline points="3.5 13.8 10 17.4 16.5 13.8" />
    </svg>
  ),
  allAdminCenters: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="5.5" height="5.5" rx="1" />
      <rect x="11.5" y="3" width="5.5" height="5.5" rx="1" />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="1" />
      <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1" />
    </svg>
  ),
  customize: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <line x1="3" y1="5.5" x2="17" y2="5.5" />
      <circle cx="7" cy="5.5" r="1.6" fill="#ebebeb" />
      <line x1="3" y1="10" x2="17" y2="10" />
      <circle cx="13" cy="10" r="1.6" fill="#ebebeb" />
      <line x1="3" y1="14.5" x2="17" y2="14.5" />
      <circle cx="8.5" cy="14.5" r="1.6" fill="#ebebeb" />
    </svg>
  ),
  showAll: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
      <circle cx="4.8" cy="10" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="15.2" cy="10" r="1.4" />
    </svg>
  ),
  chevron: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 6 8 10 12 6" />
    </svg>
  ),
  pin: (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.8 2.4l3.8 3.8-1.4 1.4-1.2-.5-2.6 2.6.5 1.8-1.1 1.1-2.5-2.5L2.4 13l2.9-2.9L2.8 7.6l1.1-1.1 1.8.5 2.6-2.6-.5-1.2 2-0.8z" />
    </svg>
  ),
  unpin: (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.8 2.4l3.8 3.8-1.4 1.4-1.2-.5-2.6 2.6.5 1.8-1.1 1.1-2.5-2.5L2.4 13l2.9-2.9L2.8 7.6l1.1-1.1 1.8.5 2.6-2.6-.5-1.2 2-0.8z" fill="currentColor" fillOpacity="0.18" />
      <line x1="2.2" y1="2.2" x2="13.8" y2="13.8" />
    </svg>
  ),
};

const DEFAULT_PINNED_IDS = [
  'users',
  'copilot',
  'agents',
  'apps',
  'teams-groups',
  'devices',
  'billing',
  'setup',
];

const PRIMARY_NAV_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    path: '/dashboard',
    icon: Icons.home,
    alwaysPinned: true,
  },
  {
    id: 'users',
    label: 'Users',
    icon: Icons.users,
    children: [
      { id: 'active-users', label: 'Active users', path: '/users/active' },
      { id: 'contacts', label: 'Contacts', path: '/users/contacts' },
      { id: 'guest-users', label: 'Guest users', path: '/users/guests' },
      { id: 'deleted-users', label: 'Deleted users', path: '/users/deleted' },
    ],
  },
  {
    id: 'copilot',
    label: 'Copilot',
    icon: Icons.copilot,
    children: [
      { id: 'copilot-overview', label: 'Overview', path: '/copilot/overview' },
      { id: 'copilot-connectors', label: 'Connectors', path: '/copilot/connectors' },
      { id: 'copilot-prompts', label: 'Prompts', path: '/copilot/prompts' },
      { id: 'copilot-settings', label: 'Settings', path: '/copilot/settings' },
      { id: 'copilot-cost', label: 'Cost management', path: '/copilot/cost' },
    ],
  },
  {
    id: 'agents',
    label: 'Agents',
    icon: Icons.agents,
    children: [
      { id: 'agents-overview', label: 'Overview', path: '/agents/overview' },
      { id: 'agents-all', label: 'All agents', path: '/agents/all' },
      { id: 'agents-map', label: 'Agent map', path: '/agents/map' },
      { id: 'agents-deleted', label: 'Deleted agents', path: '/agents/deleted' },
      { id: 'agents-tools', label: 'Tools', path: '/agents/tools' },
      { id: 'agents-settings', label: 'Settings', path: '/agents/settings' },
    ],
  },
  {
    id: 'apps',
    label: 'Apps',
    icon: Icons.apps,
    children: [
      { id: 'apps-overview', label: 'Overview', path: '/apps/overview' },
    ],
  },
  {
    id: 'teams-groups',
    label: 'Teams & groups',
    icon: Icons.teamsGroups,
    children: [
      { id: 'active-groups', label: 'Active teams & groups', path: '/groups/active' },
      { id: 'policies', label: 'Policies', path: '/groups/policies' },
      { id: 'deleted-groups', label: 'Deleted groups', path: '/groups/deleted' },
      { id: 'shared-mailboxes', label: 'Shared mailboxes', path: '/groups/mailboxes' },
    ],
  },
  {
    id: 'devices',
    label: 'Devices',
    icon: Icons.devices,
    children: [
      { id: 'active-devices', label: 'Active devices', path: '/devices/active' },
      { id: 'windows-autopilot', label: 'Windows Autopilot', path: '/devices/autopilot' },
    ],
  },
  {
    id: 'roles',
    label: 'Roles',
    icon: Icons.roles,
    children: [
      { id: 'role-assignments', label: 'Role assignments', path: '/roles' },
      { id: 'admin-units', label: 'Administrative units', path: '/roles/admin-units' },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    icon: Icons.resources,
    children: [
      { id: 'rooms', label: 'Rooms & equipment', path: '/resources/rooms' },
      { id: 'sites', label: 'Sites', path: '/resources/sites' },
    ],
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: Icons.billing,
    children: [
      { id: 'purchase', label: 'Purchase services', path: '/billing/purchase' },
      { id: 'your-products', label: 'Your products', path: '/billing/products' },
      { id: 'licenses', label: 'Licenses', path: '/billing/licenses' },
      { id: 'license-requests', label: 'License requests', path: '/billing/license-requests' },
      { id: 'bills', label: 'Bills & payments', path: '/billing/bills' },
      { id: 'billing-accounts', label: 'Billing accounts', path: '/billing/accounts' },
      { id: 'payment-methods', label: 'Payment methods', path: '/billing/payment' },
      { id: 'billing-notifications', label: 'Billing notifications', path: '/billing/notifications' },
      { id: 'pay-as-you-go', label: 'Pay-as-you-go', path: '/billing/pay-as-you-go' },
      { id: 'cost-management', label: 'Cost Management', path: '/billing/cost' },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    icon: Icons.support,
    children: [
      { id: 'help-support', label: 'Help & support', path: '/support/contact' },
      { id: 'service-requests', label: 'View service requests', path: '/support/requests' },
      { id: 'surface-support', label: 'Microsoft Surface support', path: '/support/surface' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Icons.settings,
    children: [
      { id: 'domains', label: 'Domains', path: '/settings/domains' },
      { id: 'search-intelligence', label: 'Search & intelligence', path: '/settings/search' },
      { id: 'org-settings', label: 'Org settings', path: '/settings/org' },
      { id: 'm365-backup', label: 'Microsoft 365 Backup', path: '/settings/backup' },
      { id: 'integrated-apps', label: 'Integrated apps', path: '/settings/apps' },
      { id: 'viva', label: 'Viva', path: '/settings/viva' },
      { id: 'partner-relationships', label: 'Partner relationships', path: '/settings/partner' },
      { id: 'microsoft-edge', label: 'Microsoft Edge', path: '/settings/edge' },
    ],
  },
  {
    id: 'setup',
    label: 'Setup',
    icon: Icons.setup,
    children: [
      { id: 'guided-setup', label: 'Guided setup', path: '/setup' },
      { id: 'onboarding-health', label: 'Onboarding health', path: '/setup/onboarding-health' },
      { id: 'training-resources', label: 'Training resources', path: '/setup/training' },
      { id: 'migration-resources', label: 'Migration resources', path: '/setup/migrations' },
      { id: 'deployment-assistance', label: 'Deployment assistance', path: '/setup/deployment' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: Icons.reports,
    children: [
      { id: 'adoption-score', label: 'Adoption Score', path: '/reports/productivity' },
      { id: 'usage', label: 'Usage', path: '/reports/usage' },
      { id: 'org-messages', label: 'Organizational messages', path: '/reports/org-messages' },
    ],
  },
  {
    id: 'health',
    label: 'Health',
    icon: Icons.health,
    children: [
      { id: 'service-health', label: 'Service health', path: '/health/service' },
      { id: 'windows-release-health', label: 'Windows release health', path: '/health/windows' },
      { id: 'message-center', label: 'Message center', path: '/health/messages' },
      { id: 'product-feedback', label: 'Product feedback', path: '/health/feedback' },
      { id: 'network-connectivity', label: 'Network connectivity', path: '/health/network' },
      { id: 'threats-antivirus', label: 'Threats & antivirus', path: '/health/threats' },
      { id: 'software-updates', label: 'Software updates', path: '/health/software-updates' },
    ],
  },
];

const ADMIN_CENTER_ITEMS = [
  { id: 'ac-security', label: 'Security', path: '/admin-centers/security', icon: Icons.security },
  { id: 'ac-purview', label: 'Microsoft Purview', path: '/admin-centers/compliance', icon: Icons.purview },
  { id: 'ac-intune', label: 'Microsoft Intune', path: '/admin-centers/intune', icon: Icons.intune },
  { id: 'ac-identity', label: 'Identity', path: '/admin-centers/entra', icon: Icons.identity },
  { id: 'ac-azure', label: 'Azure', path: '/admin-centers/azure', icon: Icons.azure },
  { id: 'ac-exchange', label: 'Exchange', path: '/admin-centers/exchange', icon: Icons.exchange },
  { id: 'ac-sharepoint', label: 'SharePoint', path: '/admin-centers/sharepoint', icon: Icons.sharepoint },
  { id: 'ac-teams', label: 'Teams', path: '/admin-centers/teams', icon: Icons.teams },
  { id: 'ac-power', label: 'Power Platform', path: '/admin-centers/power-platform', icon: Icons.powerPlatform },
  { id: 'ac-all', label: 'All admin centers', path: '/admin-centers/all', icon: Icons.allAdminCenters },
];

export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef(null);

  const [showAll, setShowAll] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});
  const [pinnedIds, setPinnedIds] = useState(DEFAULT_PINNED_IDS);
  const [flyoutGroup, setFlyoutGroup] = useState(null); // { item, top }
  const [customizeOpen, setCustomizeOpen] = useState(false);

  // Close flyout on outside click or Escape
  useEffect(() => {
    const handleOutside = (e) => {
      if (flyoutGroup && !e.target.closest('.m365-rail-flyout') && !e.target.closest('.nav-item')) {
        setFlyoutGroup(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setFlyoutGroup(null);
        setCustomizeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [flyoutGroup]);

  const toggleExpand = (id) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePin = (id, e) => {
    if (e) e.stopPropagation();
    setPinnedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const isActivePath = (path) => location.pathname === path;

  const isActiveItem = (item) => {
    if (item.path) return location.pathname === item.path;
    if (item.children) return item.children.some((c) => location.pathname === c.path);
    return false;
  };

  const visiblePrimaryItems = showAll
    ? PRIMARY_NAV_ITEMS
    : PRIMARY_NAV_ITEMS.filter((item) => item.alwaysPinned || pinnedIds.includes(item.id));

  const visibleAdminCenters = showAll
    ? ADMIN_CENTER_ITEMS
    : ADMIN_CENTER_ITEMS.filter((item) => pinnedIds.includes(item.id));

  const handlePrimaryClick = (item, e) => {
    if (item.children) {
      if (collapsed) {
        const rect = e.currentTarget.getBoundingClientRect();
        setFlyoutGroup((prev) =>
          prev?.item.id === item.id ? null : { item, top: Math.min(rect.top, window.innerHeight - 280) }
        );
      } else {
        toggleExpand(item.id);
      }
    } else if (item.path) {
      setFlyoutGroup(null);
      navigate(item.path);
    }
  };

  const handleToggleCollapse = () => {
    setFlyoutGroup(null);
    onToggle();
  };

  const renderPinButton = (item) => {
    if (collapsed || !showAll || item.alwaysPinned) return null;
    const isPinned = pinnedIds.includes(item.id);
    return (
      <span
        role="button"
        tabIndex={0}
        className={`nav-pin-btn ${isPinned ? 'is-pinned' : ''}`}
        title={isPinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
        aria-label={isPinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
        onClick={(e) => togglePin(item.id, e)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            togglePin(item.id, e);
          }
        }}
      >
        {isPinned ? Icons.unpin : Icons.pin}
      </span>
    );
  };

  return (
    <aside ref={sidebarRef} className={`ms-sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Top hamburger toggle button */}
      <button
        type="button"
        className="nav-hamburger-btn"
        onClick={handleToggleCollapse}
        aria-label="Navigation menu"
        aria-expanded={!collapsed}
        title="Navigation menu"
      >
        <span className="nav-icon">{Icons.hamburger}</span>
      </button>

      {/* Scrollable Navigation Tree */}
      <nav className="sidebar-nav" aria-label="Main navigation">
        {visiblePrimaryItems.map((item) => {
          const expanded = Boolean(expandedItems[item.id]);
          const active = isActiveItem(item);
          const parentHighlighted = active && (!item.children || collapsed || !expanded);

          return (
            <div key={item.id} className="nav-group">
              <button
                type="button"
                className={`nav-item ${parentHighlighted ? 'active' : ''}`}
                aria-expanded={item.children ? (collapsed ? flyoutGroup?.item.id === item.id : expanded) : undefined}
                aria-haspopup={collapsed && item.children ? 'menu' : undefined}
                onClick={(e) => handlePrimaryClick(item, e)}
                title={collapsed ? item.label : undefined}
              >
                <span className="nav-icon">{item.icon}</span>
                {!collapsed && (
                  <>
                    <span className="nav-label">{item.label}</span>
                    {renderPinButton(item)}
                    {item.children && (
                      <span className={`nav-chevron ${expanded ? 'open' : ''}`}>
                        {Icons.chevron}
                      </span>
                    )}
                  </>
                )}
              </button>

              {!collapsed && item.children && expanded && (
                <div className="nav-children" role="group" aria-label={item.label}>
                  {item.children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      className={`nav-child-item ${isActivePath(child.path) ? 'active' : ''}`}
                      onClick={() => navigate(child.path)}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Admin centers section (shown in Show all, or if any admin center is pinned) */}
        {visibleAdminCenters.length > 0 && (
          <>
            <div className="nav-divider" role="separator" />
            {!collapsed && <div className="nav-section-header">Admin centers</div>}
            {visibleAdminCenters.map((item) => {
              const active = isActivePath(item.path);
              return (
                <div key={item.id} className="nav-group">
                  <button
                    type="button"
                    className={`nav-item ${active ? 'active' : ''}`}
                    onClick={() => {
                      setFlyoutGroup(null);
                      navigate(item.path);
                    }}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {!collapsed && (
                      <>
                        <span className="nav-label">{item.label}</span>
                        {renderPinButton(item)}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </>
        )}

        <div className="nav-divider" role="separator" />

        {/* Customize navigation */}
        <button
          type="button"
          className="nav-item"
          onClick={() => {
            setFlyoutGroup(null);
            setCustomizeOpen(true);
          }}
          title={collapsed ? 'Customize navigation' : undefined}
        >
          <span className="nav-icon">{Icons.customize}</span>
          {!collapsed && <span className="nav-label">Customize navigation</span>}
        </button>

        {/* Show all / Show pinned toggle */}
        <button
          type="button"
          className="nav-item"
          onClick={() => {
            setFlyoutGroup(null);
            setShowAll((v) => !v);
          }}
          title={collapsed ? (showAll ? 'Show pinned' : 'Show all') : undefined}
        >
          <span className="nav-icon">{Icons.showAll}</span>
          {!collapsed && <span className="nav-label">{showAll ? 'Show pinned' : 'Show all'}</span>}
        </button>
      </nav>

      {/* Collapsed Mini-Rail Flyout Menu */}
      {collapsed && flyoutGroup && (
        <div
          className="m365-rail-flyout"
          role="menu"
          aria-label={flyoutGroup.item.label}
          style={{ top: `${Math.max(54, flyoutGroup.top)}px` }}
        >
          <div className="m365-rail-flyout-title">{flyoutGroup.item.label}</div>
          {flyoutGroup.item.children.map((child) => (
            <button
              key={child.id}
              type="button"
              role="menuitem"
              className={`m365-rail-flyout-item ${isActivePath(child.path) ? 'active' : ''}`}
              onClick={() => {
                setFlyoutGroup(null);
                navigate(child.path);
              }}
            >
              {child.label}
            </button>
          ))}
        </div>
      )}

      {/* Customize Navigation Slide-Over Panel */}
      {customizeOpen && (
        <div className="m365-customize-backdrop" onClick={() => setCustomizeOpen(false)}>
          <div
            className="m365-customize-panel"
            role="dialog"
            aria-label="Customize navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="m365-customize-header">
              <h2>Customize navigation</h2>
              <button
                type="button"
                className="m365-customize-close"
                aria-label="Close"
                onClick={() => setCustomizeOpen(false)}
              >
                ×
              </button>
            </div>
            <p className="m365-customize-desc">
              Select the navigation items you want pinned in the left navigation pane.
            </p>
            <div className="m365-customize-list">
              {PRIMARY_NAV_ITEMS.filter((i) => !i.alwaysPinned).map((item) => (
                <label key={item.id} className="m365-customize-check">
                  <input
                    type="checkbox"
                    checked={pinnedIds.includes(item.id)}
                    onChange={() => togglePin(item.id)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
              <div className="m365-customize-subhead">Admin centers</div>
              {ADMIN_CENTER_ITEMS.map((item) => (
                <label key={item.id} className="m365-customize-check">
                  <input
                    type="checkbox"
                    checked={pinnedIds.includes(item.id)}
                    onChange={() => togglePin(item.id)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
            <div className="m365-customize-footer">
              <button
                type="button"
                className="m365-customize-save"
                onClick={() => setCustomizeOpen(false)}
              >
                Save changes
              </button>
              <button
                type="button"
                className="m365-customize-reset"
                onClick={() => setPinnedIds(DEFAULT_PINNED_IDS)}
              >
                Reset to default
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
