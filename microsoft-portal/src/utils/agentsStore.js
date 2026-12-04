const KEYS = {
  agents: 'ms_m365_agents_registry_v1',
  deletedAgents: 'ms_m365_agents_deleted_v1',
  agentTags: 'ms_m365_agents_tags_v1',
  agentSettings: 'ms_m365_agents_settings_v1',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export const INITIAL_AGENTS = [
  { id: 'ag-1', name: 'Copilot Code', badge: 'Copilot app', status: 'Available', platform: '', cluster: 'Microsoft', publisherType: 'Microsoft', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Microsoft', tags: ['Developer'], lastUpdated: '2 December 2026', lastUsed: 'Never', desc: 'Build and share interactive code and scripts directly within Microsoft 365.' },
  { id: 'ag-2', name: 'Cowork', badge: 'Copilot app', status: 'Available', platform: '', cluster: 'Microsoft', publisherType: 'Microsoft', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Microsoft', tags: ['Productivity'], lastUpdated: '2 December 2026', lastUsed: 'Never', desc: 'Delegate complex multi-step work grounded in Microsoft 365 and Work IQ.' },
  { id: 'ag-3', name: 'GitHub Copilot', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Teams', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'GitHub', tags: ['Developer'], lastUpdated: '2 December 2026', lastUsed: 'Never', desc: 'AI pair programmer for repositories, pull requests, and issue triage.' },
  { id: 'ag-4', name: 'Trak', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Trak AI', tags: ['Operations'], lastUpdated: '2 December 2026', lastUsed: 'Never', desc: 'Operations tracking and field inspection workflow agent.' },
  { id: 'ag-5', name: 'LogMeIn Resolve', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Teams', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'GoTo', tags: ['IT Support'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'IT helpdesk ticketing and remote device troubleshooting agent.' },
  { id: 'ag-6', name: 'Evidence Board', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Evidence Board', tags: ['Compliance'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Compile audit trails and compliance evidence across documents.' },
  { id: 'ag-7', name: 'Coveo', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Coveo', tags: ['Search'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Enterprise relevance and AI knowledge search assistant.' },
  { id: 'ag-8', name: 'InterMIND', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Teams', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'InterMIND', tags: ['Collaboration'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Multilingual meeting translation and collaboration agent.' },
  { id: 'ag-9', name: 'ProjectTeam', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Teams', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'ProjectTeam', tags: ['Operations'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Construction and project management documentation assistant.' },
  { id: 'ag-10', name: 'Tango', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Tango', tags: ['Training'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Step-by-step SOP and process guide creation agent.' },
  { id: 'ag-11', name: 'Informatica to Fabric', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Informatica', tags: ['Data'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Migrate and orchestrate Informatica pipelines in Microsoft Fabric.' },
  { id: 'ag-12', name: 'SQL to Fabric', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Microsoft', tags: ['Data'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Accelerate SQL Server workloads and schema migration to Fabric.' },
  { id: 'ag-13', name: 'Oracle to Fabric', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Oracle Partner', tags: ['Data'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Connect and transform Oracle databases into OneLake datasets.' },
  { id: 'ag-14', name: 'Azure to Fabric', badge: '', status: 'Available', platform: '', cluster: 'Microsoft', publisherType: 'Microsoft', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Microsoft', tags: ['Data'], lastUpdated: '1 December 2026', lastUsed: 'Never', desc: 'Streamline Azure data services integration with Microsoft Fabric.' },
  { id: 'ag-15', name: 'FullEnrich', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'FullEnrich', tags: ['Sales'], lastUpdated: '30 November 2026', lastUsed: 'Never', desc: 'Contact enrichment and B2B account verification agent.' },
  { id: 'ag-16', name: 'Fashable', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Fashable', tags: ['Creative'], lastUpdated: '30 November 2026', lastUsed: 'Never', desc: 'AI merchandising and product catalog assistant.' },
  { id: 'ag-17', name: 'Within', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Teams', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Within', tags: ['Analytics'], lastUpdated: '30 November 2026', lastUsed: 'Never', desc: 'Marketing performance and campaign attribution agent.' },
  { id: 'ag-18', name: 'Revenue 365 AI Agent', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'Revenue 365', tags: ['Sales'], lastUpdated: '29 November 2026', lastUsed: 'Never', desc: 'Pipeline forecasting and deal desk assistant for Dynamics 365.' },
  { id: 'ag-19', name: 'GETWAB Federal Procurement AI', badge: '', status: 'Available', platform: '', cluster: 'Third party', publisherType: 'External partners', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: '—', owner: 'GETWAB', tags: ['Compliance'], lastUpdated: '29 November 2026', lastUsed: 'Never', desc: 'RFP review and procurement compliance analysis assistant.' },
  { id: 'ag-20', name: 'HFA Certification Assistant', badge: '', status: 'Available', platform: 'Copilot Studio', cluster: 'Copilot Studio', publisherType: 'Your organization', channel: 'Teams', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: 'All users', owner: 'muhayad ola', tags: ['Compliance', 'Internal'], lastUpdated: '28 November 2026', lastUsed: 'Never', desc: 'Custom Halal Food Authority standards & audit checklist agent built in Copilot Studio.' },
  { id: 'ag-21', name: 'Researcher', badge: 'Copilot app', status: 'Available', platform: 'Microsoft', cluster: 'Microsoft', publisherType: 'Microsoft', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: 'All users', owner: 'Microsoft', tags: ['Productivity'], lastUpdated: '27 November 2026', lastUsed: 'Never', desc: 'Deep multi-step reasoning and research synthesis grounded in work and web data.' },
  { id: 'ag-22', name: 'Analyst', badge: 'Copilot app', status: 'Available', platform: 'Microsoft', cluster: 'Microsoft', publisherType: 'Microsoft', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: 'All users', owner: 'Microsoft', tags: ['Data'], lastUpdated: '27 November 2026', lastUsed: 'Never', desc: 'Data analysis and Python-backed insights agent for spreadsheets and reports.' },
  { id: 'ag-23', name: 'Facilitator', badge: '', status: 'Available', platform: 'Microsoft', cluster: 'Microsoft', publisherType: 'Microsoft', channel: 'Teams', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: 'All users', owner: 'Microsoft', tags: ['Collaboration'], lastUpdated: '26 November 2026', lastUsed: 'Never', desc: 'Real-time Teams meeting notes, agendas, and action tracking.' },
  { id: 'ag-24', name: 'Visual Creator', badge: '', status: 'Available', platform: 'Microsoft', cluster: 'Microsoft', publisherType: 'Microsoft', channel: 'Copilot Chat', risks: 0, activeUsers: 0, totalSessions: 0, sharedWith: 'All users', owner: 'Microsoft', tags: ['Creative'], lastUpdated: '25 November 2026', lastUsed: 'Never', desc: 'Generate brand-aligned graphics, banners, and illustrations.' },
];

export const INITIAL_TAGS = [
  { id: 'tag-1', name: 'Compliance', desc: 'Audit, legal, and regulatory verification agents' },
  { id: 'tag-2', name: 'Productivity', desc: 'Core Microsoft 365 everyday productivity assistants' },
  { id: 'tag-3', name: 'Developer', desc: 'Code generation, DevOps, and engineering tools' },
  { id: 'tag-4', name: 'Data', desc: 'Fabric, SQL, and analytics connectors & agents' },
  { id: 'tag-5', name: 'Internal', desc: 'Custom agents built by Halal Food Foundation' },
];

export function getAgents() {
  const stored = readJson(KEYS.agents, null);
  return Array.isArray(stored) && stored.length > 0 ? stored : INITIAL_AGENTS;
}

export function saveAgents(list) {
  writeJson(KEYS.agents, list);
  return list;
}

export function getDeletedAgents() {
  return readJson(KEYS.deletedAgents, []);
}

export function deleteAgentsToTrash(ids) {
  const idSet = new Set(ids);
  const current = getAgents();
  const existingDeleted = getDeletedAgents();
  const nowLabel = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const toMove = current
    .filter((a) => idSet.has(a.id))
    .map((a) => ({ ...a, deletedOn: nowLabel }));
  const remaining = current.filter((a) => !idSet.has(a.id));
  const nextDeleted = [...toMove, ...existingDeleted.filter((d) => !idSet.has(d.id))];
  saveAgents(remaining);
  writeJson(KEYS.deletedAgents, nextDeleted);
  return { remaining, deleted: nextDeleted };
}

export function restoreDeletedAgents(ids) {
  const idSet = new Set(ids);
  const deleted = getDeletedAgents();
  const restored = deleted
    .filter((a) => idSet.has(a.id))
    .map((a) => {
      const clean = { ...a };
      delete clean.deletedOn;
      return clean;
    });
  const remainingDeleted = deleted.filter((a) => !idSet.has(a.id));
  const nextActive = [...restored, ...getAgents().filter((a) => !idSet.has(a.id))];
  saveAgents(nextActive);
  writeJson(KEYS.deletedAgents, remainingDeleted);
  return { restored, remainingDeleted };
}

export function permanentlyDeleteAgents(ids) {
  const idSet = new Set(ids);
  const next = getDeletedAgents().filter((a) => !idSet.has(a.id));
  writeJson(KEYS.deletedAgents, next);
  return next;
}

export function getAgentTags() {
  const stored = readJson(KEYS.agentTags, null);
  return Array.isArray(stored) ? stored : INITIAL_TAGS;
}

export function saveAgentTags(list) {
  writeJson(KEYS.agentTags, list);
  return list;
}

export function getAgentSettingsState() {
  return readJson(KEYS.agentSettings, {
    access: { microsoft: true, org: true, external: true },
    feedbackSharing: true,
    userAccessScope: 'all',
    sharingMode: 'org',
    autoBlockRisky: false,
    policyTemplateName: 'Default Halal Food Foundation Agent Policy',
    gatewayEnabled: false,
  });
}

export function saveAgentSettingsState(next) {
  writeJson(KEYS.agentSettings, next);
  return next;
}
