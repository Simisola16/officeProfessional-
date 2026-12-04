// Shared localStorage-backed store and live catalog data for Microsoft 365 Setup section

const GUIDE_PROGRESS_KEY = 'ms_admin_setup_guide_progress_v1';
const GUIDE_FAVS_KEY = 'ms_admin_setup_guide_favs_v1';
const TRAINING_FAVS_KEY = 'ms_admin_setup_training_favs_v1';
const DEPLOYMENT_REQUESTS_KEY = 'ms_admin_deployment_requests_v1';

export const TOTAL_GUIDES_COUNT = 72;

export const FEATURED_CAROUSEL_CARDS = [
  {
    id: 'feat-agent365',
    title: 'Register: Govern and secure your AI agents',
    body: 'See how Microsoft Agent 365 helps you discover, govern, and secure agents. Live webinar Dec 9, 2 PM ET.',
    type: 'webinar',
    actionLabel: 'Explore Agent 365',
    route: '/agents/overview',
  },
  {
    id: 'feat-copilot',
    title: 'Set up Microsoft 365 Copilot',
    body: 'Check out our dashboard to access Microsoft 365 Copilot setup guides, and more.',
    type: 'guide',
    actionLabel: 'Open Copilot overview',
    route: '/copilot/overview',
  },
  {
    id: 'feat-accelerator',
    title: 'Get more value from Copilots and agents',
    body: 'Learn from Microsoft architects to scale Copilot, agents, and Copilot Cowork and manage agentic costs. Reserve a Microsoft Digital Accelerator spot.',
    type: 'webinar',
    actionLabel: 'Request assistance',
    route: '/setup/deployment',
  },
];

export const PRODUCT_AREAS = [
  'Suggested guides',
  'Microsoft Copilot',
  'Identity',
  'Security',
  'Collaboration and Voice',
  'Compliance',
  'Device Management',
  'Productivity',
  'All guides',
];

export const SETUP_GUIDES = [
  // Microsoft Copilot (4 exact live cards)
  {
    id: 'guide-copilot-quickstart',
    title: 'Quickstart',
    area: 'Microsoft Copilot',
    suggested: true,
    description: 'Accelerate setup for your Copilot users with this simplified deployment guide.',
    totalSteps: 6,
    steps: [
      'Verify Microsoft 365 Copilot license eligibility',
      'Assign Copilot licenses to pilot group users',
      'Enable Microsoft 365 Apps update channel (Current Channel)',
      'Review web search grounding and data protection settings',
      'Pin Copilot Chat across Teams, Outlook, and Microsoft 365 app',
      'Share onboarding quick-start email with licensed users',
    ],
  },
  {
    id: 'guide-copilot-foundations',
    title: 'Foundations+',
    area: 'Microsoft Copilot',
    suggested: true,
    description:
      'Build your Copilot infrastructure beyond the basics with increased data protection plus readiness and adoption resources.',
    totalSteps: 10,
    steps: [
      'Review SharePoint oversharing permissions and site access',
      'Configure Restricted SharePoint Search (RSS) policies',
      'Apply Microsoft Purview sensitivity labels to confidential files',
      'Set up Copilot connectors for enterprise knowledge sources',
      'Configure agent publishing and governance policies',
      'Enable Copilot usage analytics and Adoption Score tracking',
    ],
  },
  {
    id: 'guide-copilot-readiness',
    title: 'Readiness assessment',
    area: 'Microsoft Copilot',
    suggested: false,
    description:
      'Personalize task status and recommendations for guided Copilot deployment experiences.',
    totalSteps: 5,
    steps: [
      'Audit tenant license inventory and user eligibility',
      'Check network endpoints and Microsoft 365 Apps versions',
      'Assess SharePoint and OneDrive permission hygiene',
      'Evaluate Microsoft Entra Conditional Access readiness',
      'Generate personalized rollout plan',
    ],
  },
  {
    id: 'guide-copilot-chat',
    title: 'Discover Copilot Chat',
    area: 'Microsoft Copilot',
    suggested: true,
    description:
      'Copilot Chat empowers organizations of all sizes to enhance productivity with secure AI chat grounded in the web.',
    totalSteps: 4,
    steps: [
      'Verify Enterprise Data Protection (EDP) is active for your tenant',
      'Pin Microsoft 365 Copilot Chat in the navigation bar',
      'Configure pay-as-you-go billing for metered agents (optional)',
      'Notify users how to sign in with their work account',
    ],
  },
  // Device Management (3 exact live cards)
  {
    id: 'guide-intune-suite',
    title: 'Deploy and set up Microsoft Intune and Intune Suite',
    area: 'Device Management',
    suggested: true,
    description:
      "Deploy and set up Microsoft Intune to manage devices in your organization. For full control of corporate devices, use Intune's mobile device management (MDM) features. To manage your organization's data on shared and personal devices, use Intune's mobile application management (MAM) features.",
    totalSteps: 12,
    steps: [
      'Set MDM authority to Microsoft Intune',
      'Configure automatic Windows enrollment with Microsoft Entra ID',
      'Create baseline device compliance policies',
      'Assign Intune app protection policies (MAM) for iOS and Android',
      'Deploy Microsoft 365 Apps to managed Windows and macOS devices',
      'Monitor device compliance and endpoint health reports',
    ],
  },
  {
    id: 'guide-win365',
    title: 'Windows 365 Enterprise deployment checklist',
    area: 'Device Management',
    suggested: false,
    description:
      'Use the Windows 365 Enterprise deployment checklist to help you prepare Cloud PCs to fit your organization\'s needs. Administrators can deploy, manage and scale Cloud PCs from the Microsoft Cloud to any device.',
    totalSteps: 51,
    steps: [
      'Confirm Windows 365 Enterprise licenses and Intune prerequisites',
      'Configure Azure network connection or Microsoft Hosted Network',
      'Select Gallery or custom Windows 11 Cloud PC image',
      'Create Windows 365 provisioning policy',
      'Assign Cloud PC licenses and verify user sign-in',
    ],
  },
  {
    id: 'guide-comanagement',
    title: 'Intune and Configuration Manager co-management setup guide',
    area: 'Device Management',
    suggested: false,
    description:
      "Use this setup guide for existing Configuration Manager client devices and new internet-based devices that your org wants to co-manage with both Microsoft Intune and Configuration Manager.",
    totalSteps: 8,
    steps: [
      'Verify Configuration Manager version and hybrid Entra ID join',
      'Enable Cloud Attach in Configuration Manager console',
      'Configure pilot collection for compliance and Windows Update workloads',
      'Shift endpoint protection and client apps workloads to Intune',
    ],
  },
  // Identity
  {
    id: 'guide-entra-mfa',
    title: 'Protect users with multifactor authentication (MFA)',
    area: 'Identity',
    suggested: true,
    description:
      'Require phishing-resistant multifactor authentication and Conditional Access policies for administrators and users.',
    totalSteps: 7,
    steps: [
      'Enable Microsoft Authenticator app registration campaign',
      'Require MFA for all privileged administrator roles',
      'Block legacy authentication protocols (IMAP, POP3, Basic Auth)',
      'Create emergency break-glass administrator exclusion',
    ],
  },
  {
    id: 'guide-sspr',
    title: 'Set up self-service password reset (SSPR)',
    area: 'Identity',
    suggested: false,
    description:
      'Let users reset forgotten passwords securely without calling your IT helpdesk.',
    totalSteps: 5,
    steps: [
      'Select target user groups for SSPR rollout',
      'Require at least 2 authentication methods',
      'Enable combined security info registration experience',
    ],
  },
  // Security
  {
    id: 'guide-defender-o365',
    title: 'Configure Microsoft Defender for Office 365',
    area: 'Security',
    suggested: true,
    description:
      'Protect your organization against phishing, ransomware, and malicious links across email, Teams, and SharePoint.',
    totalSteps: 9,
    steps: [
      'Enable Preset Security Policies (Standard or Strict)',
      'Configure Safe Links and Safe Attachments policies',
      'Verify SPF, DKIM, and DMARC records for custom domains',
      'Enable Defender for Office 365 alerts for admins',
    ],
  },
  // Collaboration and Voice
  {
    id: 'guide-teams-rollout',
    title: 'Deploy Microsoft Teams across your organization',
    area: 'Collaboration and Voice',
    suggested: false,
    description:
      'Configure Teams channels, guest access, meeting policies, and external collaboration governance.',
    totalSteps: 8,
    steps: [
      'Review global Teams messaging and meeting policies',
      'Configure external access and guest permissions',
      'Deploy Teams desktop client via Microsoft 365 Apps',
      'Set up Teams rooms and audio conferencing defaults',
    ],
  },
  // Compliance
  {
    id: 'guide-purview-dlp',
    title: 'Set up Data Loss Prevention (DLP) policies',
    area: 'Compliance',
    suggested: false,
    description:
      'Identify, monitor, and automatically protect sensitive information across Exchange, SharePoint, OneDrive, and Teams.',
    totalSteps: 6,
    steps: [
      'Identify sensitive information types relevant to your organization',
      'Create DLP policies in simulation mode first',
      'Configure policy tips and incident report emails',
      'Turn on enforcement after reviewing simulation alerts',
    ],
  },
  // Productivity
  {
    id: 'guide-m365-apps',
    title: 'Deploy Microsoft 365 Apps for enterprise',
    area: 'Productivity',
    suggested: false,
    description:
      'Plan update channels, cloud policies, and OneDrive Known Folder Move for Word, Excel, PowerPoint, and Outlook.',
    totalSteps: 6,
    steps: [
      'Choose Monthly Enterprise or Current Channel',
      'Configure OneDrive Known Folder Move (Desktop, Documents, Pictures)',
      'Enable Microsoft 365 Apps admin center cloud updates',
    ],
  },
];

export const ONBOARDING_HEALTH_ENTERPRISE = [
  {
    id: 'oh-e3',
    name: 'Microsoft 365 E3',
    hubCount: 7,
    status: 'Unlicensed',
    hubs: [
      { id: 'oh-e3-copilot', name: 'Copilot', featureCount: 6, status: 'Unlicensed' },
      { id: 'oh-e3-sec', name: 'Security', featureCount: 5, status: 'Unlicensed' },
      { id: 'oh-e3-id', name: 'Identity', featureCount: 3, status: 'Unlicensed' },
      { id: 'oh-e3-dev', name: 'Device Management', featureCount: 5, status: 'Unlicensed' },
      { id: 'oh-e3-comp', name: 'Compliance', featureCount: 9, status: 'Unlicensed' },
      { id: 'oh-e3-collab', name: 'Collaboration and voice', featureCount: 1, status: 'Unlicensed' },
      { id: 'oh-e3-prod', name: 'Productivity', featureCount: 1, status: 'Unlicensed' },
    ],
  },
  {
    id: 'oh-e5',
    name: 'Microsoft 365 E5',
    hubCount: 7,
    status: 'Unlicensed',
    hubs: [
      { id: 'oh-e5-copilot', name: 'Copilot', featureCount: 6, status: 'Unlicensed' },
      { id: 'oh-e5-sec', name: 'Security', featureCount: 9, status: 'Unlicensed' },
      { id: 'oh-e5-id', name: 'Identity', featureCount: 5, status: 'Unlicensed' },
      { id: 'oh-e5-dev', name: 'Device Management', featureCount: 5, status: 'Unlicensed' },
      { id: 'oh-e5-comp', name: 'Compliance', featureCount: 12, status: 'Unlicensed' },
      { id: 'oh-e5-collab', name: 'Collaboration and voice', featureCount: 3, status: 'Unlicensed' },
      { id: 'oh-e5-prod', name: 'Productivity', featureCount: 2, status: 'Unlicensed' },
    ],
  },
  {
    id: 'oh-def',
    name: 'Microsoft Defender Suite',
    hubCount: 1,
    status: 'Unlicensed',
    hubs: [{ id: 'oh-def-sec', name: 'Security', featureCount: 8, status: 'Unlicensed' }],
  },
  {
    id: 'oh-purv',
    name: 'Microsoft Purview Suite',
    hubCount: 1,
    status: 'Unlicensed',
    hubs: [{ id: 'oh-purv-comp', name: 'Compliance', featureCount: 10, status: 'Unlicensed' }],
  },
  {
    id: 'oh-edisc',
    name: 'Microsoft 365 E5 eDiscovery and Audit',
    hubCount: 1,
    status: 'Unlicensed',
    hubs: [{ id: 'oh-edisc-comp', name: 'Compliance', featureCount: 4, status: 'Unlicensed' }],
  },
  {
    id: 'oh-ipg',
    name: 'Microsoft 365 E5 Information Protection and Governance',
    hubCount: 1,
    status: 'Unlicensed',
    hubs: [{ id: 'oh-ipg-comp', name: 'Compliance', featureCount: 6, status: 'Unlicensed' }],
  },
  {
    id: 'oh-irm',
    name: 'Microsoft 365 E5 Insider Risk Management',
    hubCount: 1,
    status: 'Unlicensed',
    hubs: [{ id: 'oh-irm-comp', name: 'Compliance', featureCount: 4, status: 'Unlicensed' }],
  },
];

export const ONBOARDING_HEALTH_BUSINESS = [
  {
    id: 'oh-bp',
    name: 'Microsoft 365 Business Premium',
    hubCount: 7,
    status: 'Unlicensed',
    hubs: [
      { id: 'oh-bp-copilot', name: 'Copilot', featureCount: 4, status: 'Unlicensed' },
      { id: 'oh-bp-sec', name: 'Security', featureCount: 5, status: 'Unlicensed' },
      { id: 'oh-bp-id', name: 'Identity', featureCount: 3, status: 'Unlicensed' },
      { id: 'oh-bp-dev', name: 'Device Management', featureCount: 5, status: 'Unlicensed' },
      { id: 'oh-bp-comp', name: 'Compliance', featureCount: 5, status: 'Unlicensed' },
      { id: 'oh-bp-collab', name: 'Collaboration and voice', featureCount: 1, status: 'Unlicensed' },
      { id: 'oh-bp-prod', name: 'Productivity', featureCount: 1, status: 'Unlicensed' },
    ],
  },
];

export const TRAINING_CATEGORIES = [
  { id: 'copilot', label: 'Microsoft Copilot', count: 28 },
  { id: 'identity', label: 'Identity', count: 45 },
  { id: 'security', label: 'Security', count: 21 },
  { id: 'device', label: 'Device management', count: 57 },
  { id: 'compliance', label: 'Compliance', count: 35 },
  { id: 'collab', label: 'Collaboration and voice', count: 9 },
  { id: 'productivity', label: 'Productivity', count: 29 },
];

export const TRAINING_RESOURCES = [
  // Microsoft Copilot — Videos (4 exact live items)
  { id: 'tr-1', category: 'copilot', type: 'Video', title: 'Disabling RSS in Microsoft Copilot Foundations+', description: "Learn about disabling RSS in Microsoft Copilot Foundations+ and how it helps manage data access and security. This video explains when and why to disable RSS to align with your organization's compliance and governance needs." },
  { id: 'tr-2', category: 'copilot', type: 'Video', title: 'How Microsoft Copilot works', description: "Learn how Microsoft Copilot combines large language models with your organization's data to help you work smarter. This video explains how Copilot integrates across Microsoft 365 apps to turn your words into powerful productivity outcomes." },
  { id: 'tr-3', category: 'copilot', type: 'Video', title: 'Overview of Microsoft Copilot Adoption Resources', description: 'Learn about Microsoft Copilot adoption resources and how they can help your organization plan, deploy, and drive user engagement. This video highlights tools and guidance available to support a smooth Copilot rollout.' },
  { id: 'tr-4', category: 'copilot', type: 'Video', title: 'Prerequisites for Rolling Out Microsoft Copilot', description: 'Learn about the prerequisites for rolling out Microsoft Copilot in your organization. This video explains the setup, licensing, and configuration requirements needed to prepare for a successful deployment.' },
  // Microsoft Copilot — Webinars (4 exact live items)
  { id: 'tr-5', category: 'copilot', type: 'Webinar', title: 'AI Transformation - Maximize Copilot value', description: 'Discover how to use the Microsoft Copilot Dashboard to maximize AI transformation, covering readiness, adoption, impact, and sentiment metrics.' },
  { id: 'tr-6', category: 'copilot', type: 'Webinar', title: 'Extend what your Copilot knows with Copilot connectors', description: "Learn how to improve Copilot's knowledge and discoverability by using Copilot connectors." },
  { id: 'tr-7', category: 'copilot', type: 'Webinar', title: 'Jump-start your Microsoft Copilot journey', description: 'Get practical guidance to jump-start your Microsoft Copilot deployment and unlock its full potential.' },
  { id: 'tr-8', category: 'copilot', type: 'Webinar', title: 'Microsoft Copilot ADG', description: 'Learn how the Microsoft Copilot Advanced Deployment Guide can help streamline your Copilot rollout.' },
  // Microsoft Copilot — Articles (12 exact live items + extras for Show more)
  { id: 'tr-9', category: 'copilot', type: 'Article', title: 'App and network requirements for Microsoft Copilot admins', description: 'Review required endpoints, Microsoft 365 Apps update channels, and network configuration for Copilot.' },
  { id: 'tr-10', category: 'copilot', type: 'Article', title: 'Data, Privacy, and Security for Microsoft Copilot', description: 'Understand how Microsoft 365 Copilot honors existing permissions, sensitivity labels, and tenant isolation.' },
  { id: 'tr-11', category: 'copilot', type: 'Article', title: 'Frequently asked questions about Copilot Chat', description: 'Answers to common admin and user questions about Copilot Chat with Enterprise Data Protection.' },
  { id: 'tr-12', category: 'copilot', type: 'Article', title: 'Frequently asked questions about Microsoft Copilot Chat', description: 'Detailed licensing, governance, and agent metering FAQ for Microsoft Copilot Chat.' },
  { id: 'tr-13', category: 'copilot', type: 'Article', title: 'Get started with Agents in Microsoft Copilot', description: 'Learn how to govern, discover, and manage declarative and custom agents across Microsoft 365.' },
  { id: 'tr-14', category: 'copilot', type: 'Article', title: 'Perform basic administrative tasks for Microsoft Copilot', description: 'Assign licenses, configure settings, and monitor usage reports in the Microsoft 365 admin center.' },
  { id: 'tr-15', category: 'copilot', type: 'Article', title: 'Prompting Best Practices & Prompt Gallery', description: 'Equip your users with proven prompt templates across Word, Excel, PowerPoint, Outlook, and Teams.' },
  { id: 'tr-16', category: 'copilot', type: 'Article', title: 'Agents for Microsoft Copilot', description: 'Architecture and governance guide for agents built in Copilot Studio and Microsoft 365.' },
  { id: 'tr-17', category: 'copilot', type: 'Article', title: 'Copilot Prompt Gallery', description: 'Explore curated prompts and learn how to publish organization-wide prompts for your teams.' },
  { id: 'tr-18', category: 'copilot', type: 'Article', title: 'Copilot in Microsoft 365 admin centers', description: 'See how admins can use Copilot directly inside the admin center to troubleshoot and query settings.' },
  { id: 'tr-19', category: 'copilot', type: 'Article', title: 'Copilot Tuning Admin Guide (Preview)', description: 'Configure domain-specific tuning datasets and access controls for enterprise Copilot scenarios.' },
  { id: 'tr-20', category: 'copilot', type: 'Article', title: 'Copilot user engagement tools and templates', description: 'Download email templates, launch kits, and champion guides to drive Copilot adoption.' },
  { id: 'tr-21', category: 'copilot', type: 'Article', title: 'Manage Copilot Studio capacity and pay-as-you-go billing', description: 'Configure Azure subscription billing policies and monitor message consumption.' },
  { id: 'tr-22', category: 'copilot', type: 'Article', title: 'Oversharing blueprint for SharePoint and Copilot', description: 'Step-by-step data security governance plan before expanding Copilot licenses org-wide.' },
  // Other 6 categories
  { id: 'tr-id-1', category: 'identity', type: 'Video', title: 'Zero Trust Identity fundamentals with Microsoft Entra ID', description: 'Learn how Conditional Access, MFA, and identity protection secure access to Microsoft 365.' },
  { id: 'tr-id-2', category: 'identity', type: 'Webinar', title: 'Migrating from per-user MFA to Conditional Access', description: 'Step-by-step transition guide for modernizing authentication policies across your tenant.' },
  { id: 'tr-id-3', category: 'identity', type: 'Article', title: 'Plan a passwordless authentication deployment', description: 'Roll out FIDO2 security keys, Windows Hello for Business, and Microsoft Authenticator.' },
  { id: 'tr-sec-1', category: 'security', type: 'Video', title: 'Getting started with Microsoft Defender XDR', description: 'Unified incident queue, automated investigation, and cross-domain threat hunting.' },
  { id: 'tr-sec-2', category: 'security', type: 'Article', title: 'Preset security policies in Exchange Online Protection', description: 'Apply Microsoft-recommended anti-phishing and anti-malware baselines quickly.' },
  { id: 'tr-dev-1', category: 'device', type: 'Video', title: 'Deploying Windows Autopilot with Microsoft Intune', description: 'Deliver zero-touch Windows 11 provisioning directly from OEM to end users.' },
  { id: 'tr-dev-2', category: 'device', type: 'Webinar', title: 'Endpoint compliance and App Protection Policies (MAM)', description: 'Protect corporate email and files on both managed and personal iOS/Android devices.' },
  { id: 'tr-dev-3', category: 'device', type: 'Article', title: 'Windows 365 Enterprise Cloud PC architecture guide', description: 'Design sizing, networking, and image management for Cloud PC deployments.' },
  { id: 'tr-comp-1', category: 'compliance', type: 'Video', title: 'Classify and protect data with Microsoft Purview sensitivity labels', description: 'Configure automatic labeling, encryption, and content markings across Microsoft 365.' },
  { id: 'tr-comp-2', category: 'compliance', type: 'Article', title: 'Design Data Loss Prevention (DLP) policies for Teams and SharePoint', description: 'Prevent accidental external sharing of sensitive customer or certification records.' },
  { id: 'tr-col-1', category: 'collab', type: 'Video', title: 'Managing Teams meeting policies and external collaboration', description: 'Balance seamless partner collaboration with strong meeting lobby and recording controls.' },
  { id: 'tr-col-2', category: 'collab', type: 'Article', title: 'Plan Teams Phone and Auto Attendant rollouts', description: 'Configure call queues, direct routing, and emergency calling policies.' },
  { id: 'tr-prod-1', category: 'productivity', type: 'Video', title: 'OneDrive Known Folder Move rollout guide', description: 'Automatically back up user Desktop, Documents, and Pictures folders to OneDrive.' },
  { id: 'tr-prod-2', category: 'productivity', type: 'Article', title: 'Microsoft 365 Apps update channel best practices', description: 'Compare Current Channel and Monthly Enterprise Channel for Microsoft 365 desktop apps.' },
];

export const MIGRATION_WORKLOADS = [
  {
    id: 'mig-email',
    title: 'Email migration',
    category: 'Exchange Online',
    sources: 'Google Workspace, Exchange Server, IMAP, GoDaddy, PST',
    description:
      'Move mailboxes, calendars, and contacts into Exchange Online with minimal user disruption using Exchange admin center migration batches.',
    steps: [
      'Verify and add your custom domain in Settings > Domains',
      'Assign Exchange Online licenses to target users',
      'Create a migration endpoint and select source server (Google Workspace / IMAP / Exchange)',
      'Run initial sync batch and cut over MX records once synced',
    ],
  },
  {
    id: 'mig-files',
    title: 'Files and SharePoint migration',
    category: 'Migration Manager',
    sources: 'File shares, Google Drive, Box, Dropbox, Egnyte, SharePoint Server',
    description:
      'Scan, assess, and migrate on-premises file shares and cloud storage providers into SharePoint document libraries and OneDrive.',
    steps: [
      'Install Migration Manager agents on file server or connect cloud storage OAuth app',
      'Run pre-migration scan to identify path length or unsupported file issues',
      'Map source folders to SharePoint sites or user OneDrive accounts',
      'Schedule incremental sync and verify permissions post-migration',
    ],
  },
  {
    id: 'mig-teams',
    title: 'Teams and chat migration',
    category: 'Microsoft Teams',
    sources: 'Slack, Google Chat, Tenant-to-Tenant Teams',
    description:
      'Migrate team channels, conversations, and shared files into Microsoft Teams workspaces with channel mapping.',
    steps: [
      'Inventory active channels and workspace memberships',
      'Create destination Microsoft 365 groups and Teams channels',
      'Import channel messages and files using Microsoft Graph Migration APIs',
      'Validate channel permissions and archive source workspaces',
    ],
  },
  {
    id: 'mig-pst',
    title: 'PST import and Microsoft 365 Archive',
    category: 'Microsoft Purview',
    sources: 'Network upload (.pst), Drive shipping',
    description:
      'Bulk-import legacy Outlook PST archive files securely into user primary or in-place archive mailboxes via Azure AzCopy.',
    steps: [
      'Generate SAS URL in Microsoft Purview Data Lifecycle Management',
      'Upload .pst files via AzCopy and submit CSV mapping file',
      'Filter by date range or folder and start import job',
    ],
  },
];

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function loadGuideProgress() {
  return safeReadJson(GUIDE_PROGRESS_KEY, {});
}

export function saveGuideProgress(map) {
  safeWriteJson(GUIDE_PROGRESS_KEY, map);
}

export function loadGuideFavs() {
  return safeReadJson(GUIDE_FAVS_KEY, []);
}

export function saveGuideFavs(arr) {
  safeWriteJson(GUIDE_FAVS_KEY, arr);
}

export function loadTrainingFavs() {
  return safeReadJson(TRAINING_FAVS_KEY, []);
}

export function saveTrainingFavs(arr) {
  safeWriteJson(TRAINING_FAVS_KEY, arr);
}

export function loadDeploymentRequests() {
  return safeReadJson(DEPLOYMENT_REQUESTS_KEY, []);
}

export function saveDeploymentRequests(arr) {
  safeWriteJson(DEPLOYMENT_REQUESTS_KEY, arr);
}

export function createDeploymentRequestRecord({ topic, workload, contactEmail, notes }) {
  return {
    id: `FT-${Math.floor(100000 + Math.random() * 899999)}`,
    topic: topic.trim(),
    workload,
    contactEmail: contactEmail.trim() || 'muhayad@halalfood2021.onmicrosoft.com',
    notes: notes.trim(),
    status: 'Submitted',
    createdOn: new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}
