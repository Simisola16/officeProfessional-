// Shared localStorage-backed store for Microsoft 365 Apps & Integrated Apps

const DEPLOYED_KEY = 'ms_admin_integrated_deployed_v1';
const AVAILABLE_KEY = 'ms_admin_integrated_available_v1';
const BLOCKED_KEY = 'ms_admin_integrated_blocked_v1';
const REQUESTED_KEY = 'ms_admin_integrated_requested_v1';

export const POPULAR_APPS = [
  {
    id: 'pop-breakthru',
    name: 'Breakthru',
    publisher: 'Breakthru',
    description:
      'Tiny breaks to share and play, built right into your day: 2 minutes reset mind, mood, metabolism',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    category: 'Wellness & Productivity',
    accent: '#0f6cbd',
    badge: 'B',
  },
  {
    id: 'pop-polly',
    name: 'Polly',
    publisher: 'Polly.ai',
    description:
      'Capture instant feedback, pulse surveys, and team check-ins directly inside Microsoft Teams and Outlook.',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    category: 'Collaboration',
    accent: '#5c2d91',
    badge: 'P',
  },
  {
    id: 'pop-lucidchart',
    name: 'Lucidchart',
    publisher: 'Lucid Software Inc.',
    description:
      'Create flowcharts, architecture diagrams, and process maps with real-time team collaboration.',
    hostProducts: ['Microsoft 365', 'Teams'],
    category: 'Diagramming',
    accent: '#e36c09',
    badge: 'L',
  },
  {
    id: 'pop-docusign',
    name: 'DocuSign for Microsoft 365',
    publisher: 'DocuSign',
    description:
      'Send, sign, and approve agreements electronically without leaving Outlook, Word, or Teams.',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    category: 'Workflow & Approvals',
    accent: '#107c10',
    badge: 'D',
  },
  {
    id: 'pop-miro',
    name: 'Miro',
    publisher: 'Miro',
    description:
      'Visual workspace for innovation where distributed teams brainstorm, plan sprints, and co-create.',
    hostProducts: ['Microsoft 365', 'Teams'],
    category: 'Whiteboarding',
    accent: '#ffd02f',
    badge: 'M',
  },
];

export const INITIAL_DEPLOYED_APPS = [
  {
    id: 'dep-org-explorer',
    name: 'Org Explorer',
    description: 'Visualize your entire organization in a single, intuitive and interactive view.',
    publisher: 'Microsoft Corporation',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    status: 'OK',
    testDeployment: 'No',
    lastModified: '',
    assignedUsers: 'Entire organization',
    version: '1.4.2',
  },
  {
    id: 'dep-bookings',
    name: 'Bookings',
    description: 'A simpler way to organize schedules and manage appointments.',
    publisher: 'Microsoft Corporation',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    status: 'OK',
    testDeployment: 'No',
    lastModified: '',
    assignedUsers: 'Entire organization',
    version: '2.1.0',
  },
  {
    id: 'dep-planner',
    name: 'Planner',
    description: 'A simple way to organize tasks and projects',
    publisher: 'Microsoft Corporation',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    status: 'OK',
    testDeployment: 'No',
    lastModified: '',
    assignedUsers: 'Entire organization',
    version: '3.0.4',
  },
];

export const INITIAL_AVAILABLE_APPS = [
  {
    id: 'avail-1',
    name: '(Legacy) Chronograph xConnect',
    publisher: 'Chronograph',
    description: 'Connect portfolio analytics and financial datasets directly inside Excel workbooks.',
    hostProducts: ['Excel'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-2',
    name: '1&1 Business Phone Meet&Share',
    publisher: '1&1 Versatel',
    description: 'Schedule and join 1&1 Business Phone audio and video meetings from Outlook.',
    hostProducts: ['Outlook'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-3',
    name: '1-800-Flowers.com – Gifts & Flower Delivery',
    publisher: '1-800-FLOWERS.COM, Inc.',
    description: 'Send thoughtful flowers and gifts to colleagues and clients straight from Outlook.',
    hostProducts: ['Outlook'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-4',
    name: '10 Studio',
    publisher: '10 Studio',
    description: 'Financial modeling and structured spreadsheet utilities for Excel power users.',
    hostProducts: ['Excel'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-5',
    name: '123 Notetaker AI',
    publisher: '123 AI Labs',
    description: 'Automated meeting notes, transcripts, and action items for Outlook and Teams.',
    hostProducts: ['Outlook', 'Teams'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-6',
    name: '123 Polls & Surveys',
    publisher: '123 Software',
    description: 'Create quick polls and structured employee surveys across Microsoft 365.',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-7',
    name: '15Five AI',
    publisher: '15Five',
    description: 'Continuous performance management, OKR check-ins, and manager coaching insights.',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-8',
    name: '24sessions for Outlook add-in',
    publisher: '24sessions',
    description: 'Book and launch customer video meetings directly from your Outlook calendar.',
    hostProducts: ['Outlook'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-9',
    name: 'Adobe Acrobat for Microsoft 365',
    publisher: 'Adobe Inc.',
    description: 'View, convert, annotate, and sign PDF documents inside Microsoft 365 and Teams.',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-10',
    name: 'Asana for Microsoft Teams',
    publisher: 'Asana, Inc.',
    description: 'Turn conversations into trackable tasks and stay updated on project milestones.',
    hostProducts: ['Microsoft 365', 'Teams'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-11',
    name: 'Jira Cloud',
    publisher: 'Atlassian',
    description: 'Search, create, and update Jira issues directly from Outlook and Teams.',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-12',
    name: 'Salesforce for Outlook',
    publisher: 'Salesforce',
    description: 'Log emails, view CRM records, and update opportunities right inside Outlook.',
    hostProducts: ['Outlook'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-13',
    name: 'ServiceNow for Microsoft 365',
    publisher: 'ServiceNow',
    description: 'Manage IT requests, approvals, and incident alerts from Microsoft 365 apps.',
    hostProducts: ['Microsoft 365', 'Outlook', 'Teams'],
    availabilityStatus: 'All users in the organization can install',
  },
  {
    id: 'avail-14',
    name: 'Zoom for Outlook',
    publisher: 'Zoom Video Communications',
    description: 'Add Zoom meeting links and manage webinar invites directly in Outlook.',
    hostProducts: ['Outlook'],
    availabilityStatus: 'All users in the organization can install',
  },
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDeployedApps() {
  return safeRead(DEPLOYED_KEY, INITIAL_DEPLOYED_APPS);
}

export function saveDeployedApps(apps) {
  safeWrite(DEPLOYED_KEY, apps);
}

export function loadAvailableApps() {
  return safeRead(AVAILABLE_KEY, INITIAL_AVAILABLE_APPS);
}

export function saveAvailableApps(apps) {
  safeWrite(AVAILABLE_KEY, apps);
}

export function loadBlockedApps() {
  return safeRead(BLOCKED_KEY, []);
}

export function saveBlockedApps(apps) {
  safeWrite(BLOCKED_KEY, apps);
}

export function loadRequestedApps() {
  return safeRead(REQUESTED_KEY, []);
}

export function saveRequestedApps(apps) {
  safeWrite(REQUESTED_KEY, apps);
}

export function formatTodayM365() {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function createDeployedAppEntry(app) {
  return {
    id: `dep-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: app.name,
    description: app.description || 'Deployed from Microsoft 365 Integrated apps.',
    publisher: app.publisher || 'Microsoft Partner',
    hostProducts: Array.isArray(app.hostProducts)
      ? app.hostProducts
      : ['Microsoft 365', 'Outlook', 'Teams'],
    status: 'OK',
    testDeployment: 'No',
    lastModified: formatTodayM365(),
    assignedUsers: 'Entire organization',
    version: '1.0.0',
  };
}
