// Shared localStorage-backed store for Microsoft 365 Teams & Groups

const M365_GROUPS_KEY = 'ms_admin_m365_groups_v1';
const DIST_LISTS_KEY = 'ms_admin_dist_lists_v1';
const SEC_GROUPS_KEY = 'ms_admin_sec_groups_v1';
const DELETED_GROUPS_KEY = 'ms_admin_deleted_groups_v1';
const SHARED_MAILBOXES_KEY = 'ms_admin_shared_mailboxes_v1';

export const INITIAL_M365_GROUPS = [
  { id: 'grp-1', name: 'Account Archive emails', email: 'AccountArchiveemails@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 3, created: 'August 23, 2023 at 12:30 PM' },
  { id: 'grp-2', name: 'Admin', email: 'Admin@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'July 4, 2021 at 12:51 PM' },
  { id: 'grp-3', name: 'Agreements', email: 'Agreements@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 5, created: 'July 4, 2021 at 1:05 PM' },
  { id: 'grp-4', name: 'Akbar Agreements', email: 'AkbarAgreements@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 4, 2021 at 1:12 PM' },
  { id: 'grp-5', name: 'AkbarPrivate', email: 'AkbarPrivate@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 4, 2021 at 1:18 PM' },
  { id: 'grp-6', name: 'All Company', email: 'allcompany@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 34, created: 'July 4, 2021 at 12:26 PM' },
  { id: 'grp-7', name: 'Amir', email: 'Amir8899@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 5, 2023 at 2:10 PM' },
  { id: 'grp-8', name: 'Audits', email: 'Audits@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 8, created: 'July 5, 2023 at 2:45 PM' },
  { id: 'grp-9', name: 'CERTS', email: 'CERTS@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 11, created: 'July 5, 2023 at 10:15 AM' },
  { id: 'grp-10', name: 'Clients Feedback', email: 'ClientsFeedback@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 6, created: 'December 4, 2023 at 2:34 PM' },
  { id: 'grp-11', name: 'Compliance Review', email: 'ComplianceReview@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 5, created: 'July 10, 2023 at 1:10 PM' },
  { id: 'grp-12', name: 'EIAC', email: 'EIAC@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'July 10, 2023 at 3:02 PM' },
  { id: 'grp-13', name: 'Enas Emails Archived', email: 'EnasEmailsArchived@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'August 23, 2023 at 1:47 PM' },
  { id: 'grp-14', name: 'Events', email: 'Events@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 14, created: 'July 4, 2023 at 4:00 PM' },
  { id: 'grp-15', name: 'Export Cert', email: 'ExportCert@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 7, created: 'July 13, 2023 at 3:20 PM' },
  { id: 'grp-16', name: 'Food Tech', email: 'FoodTech@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 9, created: 'July 1, 2023 at 1:00 PM' },
  { id: 'grp-17', name: 'Foreign Accreditation requirement New', email: 'ForeignAccreditationrequirementNew@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'July 1, 2023 at 2:15 PM' },
  { id: 'grp-18', name: 'Foreign HCB', email: 'ForeignHCB@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 6, created: 'July 10, 2023 at 2:40 PM' },
  { id: 'grp-19', name: 'Forgein accreditation requirements', email: 'Forgeinaccreditationrequirements@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 3, created: 'September 8, 2023 at 12:57 PM' },
  { id: 'grp-20', name: 'FT Logsheets', email: 'FTLogsheets@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 5, created: 'July 10, 2023 at 3:12 PM' },
  { id: 'grp-21', name: 'FT Worksheet', email: 'FTWorksheet@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 5, created: 'October 3, 2023 at 5:34 PM' },
  { id: 'grp-22', name: 'Group for Answers in Viva Engage', email: 'groupforanswersinviva@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 22, created: 'May 3, 2023 at 2:00 PM' },
  { id: 'grp-23', name: 'GSO Scheme', email: 'GSOScheme@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'July 10, 2023 at 4:05 PM' },
  { id: 'grp-24', name: 'Haidir Personal', email: 'HaidirPersonal@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'June 5, 2023 at 3:30 PM' },
  { id: 'grp-25', name: 'Halal Food Authority', email: 'HalalFoodAuthority@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: true, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 28, created: 'July 4, 2021 at 12:36 PM' },
  { id: 'grp-26', name: 'Haris', email: 'Haris1@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 10, 2023 at 4:15 PM' },
  { id: 'grp-27', name: 'HFA', email: 'HFA@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: true, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 16, created: 'May 28, 2024 at 1:58 PM' },
  { id: 'grp-28', name: 'Hifza Emails archived', email: 'HifzaEmailsarchived@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'August 30, 2023 at 11:02 AM' },
  { id: 'grp-29', name: 'HQC & HFCE', email: 'HQCHFCE@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'October 1, 2023 at 5:19 PM' },
  { id: 'grp-30', name: 'Isreali Clients', email: 'IsrealiClients@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 3, created: 'April 25, 2023 at 1:40 PM' },
  { id: 'grp-31', name: 'IT', email: 'IT@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 5, created: 'July 12, 2023 at 9:15 AM' },
  { id: 'grp-32', name: 'KFC', email: 'KFC@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 6, created: 'July 11, 2023 at 10:20 AM' },
  { id: 'grp-33', name: 'KFC Audit Folder', email: 'KFCAuditFolder@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'March 2, 2023 at 2:10 PM' },
  { id: 'grp-34', name: 'Live chat requests', email: 'Livechatrequests@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: true, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 12, created: 'January 12, 2026 at 4:47 PM' },
  { id: 'grp-35', name: 'Management', email: 'Management@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 6, created: 'July 11, 2023 at 1:30 PM' },
  { id: 'grp-36', name: 'Miscellaneous', email: 'Miscellaneous@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 3, created: 'July 11, 2023 at 1:45 PM' },
  { id: 'grp-37', name: 'Muzamil', email: 'Muzamil2132@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 11, 2023 at 2:00 PM' },
  { id: 'grp-38', name: 'obsolete file folder', email: 'obsoletefilefolder@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 26, 2023 at 9:45 AM' },
  { id: 'grp-39', name: 'Proposal', email: 'Proposal@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 5, created: 'July 11, 2023 at 2:30 PM' },
  { id: 'grp-40', name: 'PUBLIC', email: 'PUBLIC@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Public', owners: ['muhayad ola'], membersCount: 20, created: 'July 4, 2023 at 3:15 PM' },
  { id: 'grp-41', name: 'Rashid', email: 'Rashid5734@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 5, 2023 at 11:10 AM' },
  { id: 'grp-42', name: 'Scans', email: 'Scans@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'July 11, 2023 at 3:05 PM' },
  { id: 'grp-43', name: 'SHEHAB', email: 'SHEHAB1822@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 11, 2023 at 3:20 PM' },
  { id: 'grp-44', name: 'Shirin Emails Archived', email: 'ShirinEmailsArchived@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'September 14, 2023 at 2:11 PM' },
  { id: 'grp-45', name: 'Shirina', email: 'Shirina@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'October 2, 2023 at 4:37 PM' },
  { id: 'grp-46', name: 'SUPERVISOR DOCU AND LOGS', email: 'SUPERVISORDOCUANDLOGS@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 6, created: 'July 11, 2023 at 3:40 PM' },
  { id: 'grp-47', name: 'Testtaoheed', email: 'Testtaoheed@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 2, created: 'July 11, 2023 at 4:00 PM' },
  { id: 'grp-48', name: 'Video', email: 'Video@halalfood2021.onmicrosoft.com', syncStatus: 'In cloud', teamsStatus: false, membership: 'Assigned', privacy: 'Private', owners: ['muhayad ola'], membersCount: 4, created: 'July 11, 2023 at 4:15 PM' },
];

export const LIVE_POLICIES = [
  {
    id: 'pol-1',
    name: 'AllOff',
    type: 'Meeting policy',
    description: '',
    scope: 'Custom policy',
    settings: {
      transcription: 'Off',
      cloudRecording: 'Off',
      anonymousJoin: 'Disabled',
      screenSharing: 'Disabled',
    },
  },
  {
    id: 'pol-2',
    name: 'AllOn',
    type: 'Meeting policy',
    description: 'Do not assign. This policy is similar to global defaults and would be deprecated',
    scope: 'Custom policy',
    settings: {
      transcription: 'On',
      cloudRecording: 'On',
      anonymousJoin: 'Enabled',
      screenSharing: 'Entire screen',
    },
  },
  {
    id: 'pol-3',
    name: 'Default',
    type: 'Teams policy',
    description: '',
    scope: 'Org-wide baseline',
    settings: {
      discoverPrivateTeams: 'On',
      createPrivateChannels: 'On',
      createSharedChannels: 'On',
      inviteExternalUsers: 'Allowed',
    },
  },
  {
    id: 'pol-4',
    name: 'Default',
    type: 'Meeting policy',
    description: 'ACMS auto updated Default',
    scope: 'Org-wide baseline',
    settings: {
      transcription: 'On',
      cloudRecording: 'On',
      anonymousJoin: 'Enabled',
      screenSharing: 'Entire screen',
    },
  },
  {
    id: 'pol-5',
    name: 'Global',
    type: 'Teams policy',
    description: '',
    scope: 'Global (Org-wide default)',
    settings: {
      discoverPrivateTeams: 'On',
      createPrivateChannels: 'On',
      createSharedChannels: 'On',
      inviteExternalUsers: 'Allowed',
    },
  },
  {
    id: 'pol-6',
    name: 'Global',
    type: 'Meeting policy',
    description: '',
    scope: 'Global (Org-wide default)',
    settings: {
      transcription: 'On',
      cloudRecording: 'On',
      anonymousJoin: 'Enabled',
      screenSharing: 'Entire screen',
    },
  },
  {
    id: 'pol-7',
    name: 'Kiosk',
    type: 'Meeting policy',
    description: 'ACMS auto updated Global Kiosk',
    scope: 'Kiosk / shared device policy',
    settings: {
      transcription: 'Off',
      cloudRecording: 'Off',
      anonymousJoin: 'Enabled',
      screenSharing: 'Single application',
    },
  },
  {
    id: 'pol-8',
    name: 'RestrictedAnonymousAccess',
    type: 'Meeting policy',
    description: 'Do not assign. This policy is same as global defaults and would be deprecated',
    scope: 'Restricted policy',
    settings: {
      transcription: 'Off',
      cloudRecording: 'Off',
      anonymousJoin: 'Disabled',
      screenSharing: 'Single application',
    },
  },
  {
    id: 'pol-9',
    name: 'RestrictedAnonymousNoRecording',
    type: 'Meeting policy',
    description: 'Do not assign. This policy is similar to global defaults and would be deprecated',
    scope: 'Restricted policy',
    settings: {
      transcription: 'Off',
      cloudRecording: 'Off',
      anonymousJoin: 'Disabled',
      screenSharing: 'Entire screen',
    },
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

export function loadM365Groups() {
  return safeRead(M365_GROUPS_KEY, INITIAL_M365_GROUPS);
}

export function saveM365Groups(list) {
  safeWrite(M365_GROUPS_KEY, list);
}

export function loadDistLists() {
  return safeRead(DIST_LISTS_KEY, []);
}

export function saveDistLists(list) {
  safeWrite(DIST_LISTS_KEY, list);
}

export function loadSecGroups() {
  return safeRead(SEC_GROUPS_KEY, []);
}

export function saveSecGroups(list) {
  safeWrite(SEC_GROUPS_KEY, list);
}

export function loadDeletedGroups() {
  return safeRead(DELETED_GROUPS_KEY, []);
}

export function saveDeletedGroups(list) {
  safeWrite(DELETED_GROUPS_KEY, list);
}

export function loadSharedMailboxes() {
  return safeRead(SHARED_MAILBOXES_KEY, []);
}

export function saveSharedMailboxes(list) {
  safeWrite(SHARED_MAILBOXES_KEY, list);
}

export function formatM365DateTime(date = new Date()) {
  const datePart = date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} at ${timePart}`;
}

export function createM365GroupRecord({ name, alias, privacy, teamsStatus, owner }) {
  const cleanAlias = (alias || name).replace(/[^a-zA-Z0-9._-]/g, '');
  return {
    id: `grp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: name.trim(),
    email: `${cleanAlias || 'group'}@halalfood2021.onmicrosoft.com`,
    syncStatus: 'In cloud',
    teamsStatus: Boolean(teamsStatus),
    membership: 'Assigned',
    privacy: privacy || 'Private',
    owners: owner ? [owner] : ['muhayad ola'],
    membersCount: 1,
    created: formatM365DateTime(),
  };
}

export function createSecurityGroupRecord({ name, description }) {
  return {
    id: `sec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: name.trim(),
    email: '—',
    description: description?.trim() || '',
    syncStatus: 'In cloud',
    created: formatM365DateTime(),
  };
}

export function createDeletedGroupRecord(group) {
  const now = new Date();
  const deadline = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    ...group,
    groupType: 'Microsoft 365',
    deletedOn: formatM365DateTime(now),
    restoreDeadline: formatM365DateTime(deadline),
  };
}

export function createSharedMailboxRecord({ name, alias, members }) {
  const cleanAlias = (alias || name).replace(/[^a-zA-Z0-9._-]/g, '').toLowerCase();
  return {
    id: `smb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: name.trim(),
    email: `${cleanAlias || 'shared'}@halalfood2021.onmicrosoft.com`,
    members: members || ['muhayad ola'],
    created: formatM365DateTime(),
  };
}
