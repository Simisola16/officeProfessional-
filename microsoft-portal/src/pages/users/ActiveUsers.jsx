import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../../config';
import AddUserModal from '../../components/AddUserModal';
import { moveUsersToDeleted } from '../../utils/userStore';
import './ActiveUsers.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const ALL_LICENSES = [
  'Microsoft 365 Business Premium',
  'Microsoft 365 Business Standard',
  'Microsoft 365 Business Basic',
  'Microsoft Power Automate Free',
];

const NO_ADMIN_ROLE = 'User (no administrator access)';

const ADMIN_ROLE_OPTIONS = [
  { name: 'Global Administrator', desc: 'Full access to all administrative features in Microsoft 365.' },
  { name: 'User Administrator', desc: 'Create and manage users, reset passwords, and manage groups.' },
  { name: 'Exchange Administrator', desc: 'Manage Exchange Online mailboxes, mail flow, and settings.' },
  { name: 'Teams Administrator', desc: 'Manage Microsoft Teams settings, policies, and meetings.' },
  { name: 'SharePoint Administrator', desc: 'Manage SharePoint sites, storage, and sharing policies.' },
  { name: 'Billing Administrator', desc: 'Make purchases, manage subscriptions, and view invoices.' },
  { name: 'Helpdesk Administrator', desc: 'Reset passwords for non-admins and manage support tickets.' },
  { name: 'Security Administrator', desc: 'Manage security settings, alerts, and threat protection.' },
  { name: 'AI Administrator', desc: 'Manage AI and Copilot settings across the organization.' },
];

const LIVE_LICENSE_OVERRIDES = {
  'akbar@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Premium , Microsoft 365 Business Standard , Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'ali@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Premium , Microsoft 365 Business Standard , Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'amir@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Premium , Microsoft 365 Business Standard , Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'Caner@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'enas@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Standard , Microsoft Power Automate Free',
  'haidir@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic',
  'Hameed@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Standard',
  'hifza@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic',
  'imtiaz@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'jaweria@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic',
  'Khadija@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Standard',
  'wahab@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Standard , Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'muhammed@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'rashid@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Premium , Microsoft 365 Business Standard , Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'riaz@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Standard',
  'sadia@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic',
  'shabeeb@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic , Microsoft Power Automate Free',
  'shahriar@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Standard',
  'shehab@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic',
  'shirin@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Basic',
  'ict@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Premium , Microsoft 365 Business Standard',
  'lekan@halalfood2021.onmicrosoft.com':
    'Microsoft 365 Business Premium , Microsoft 365 Business Standard',
  'uroos@halalfood2021.onmicrosoft.com': 'Unlicensed',
};

const EXTRA_LIVE_USERS = [
  {
    id: 101,
    name: 'Akbar Akbar',
    username: 'akbar@halalfoodauthority.com',
    licenses: 'Microsoft 365 Business Basic',
    signInStatus: 'Allowed',
    location: 'United Kingdom',
    groups: ['Halal Food Authority'],
    roles: ['User (no administrator access)'],
  },
  {
    id: 102,
    name: 'Ali Niaz',
    username: 'ali@halalfoodauthority.com',
    licenses: 'Microsoft 365 Business Basic , Microsoft Power Automate Free',
    signInStatus: 'Allowed',
    location: 'United Kingdom',
    groups: ['Halal Food Authority'],
    roles: ['User (no administrator access)'],
  },
  {
    id: 103,
    name: 'Amir Masoom',
    username: 'amir@halalfoodauthority.com',
    licenses: 'Microsoft 365 Business Basic , Microsoft Power Automate Free',
    signInStatus: 'Allowed',
    location: 'United Kingdom',
    groups: ['Halal Food Authority'],
    roles: ['User (no administrator access)'],
  },
  {
    id: 104,
    name: 'muhayad ola',
    username: 'muhayad@halalfoodauthority.com',
    licenses: 'Microsoft 365 Business Standard',
    signInStatus: 'Allowed',
    location: 'United Kingdom',
    groups: ['Halal Food Authority'],
    roles: ['AI Administrator', 'Teams Administrator', 'Exchange Administrator'],
    extraRolesCount: 8,
  },
  {
    id: 105,
    name: 'nagla.ahmed',
    username: 'nagla.ahmed@halalfood2021.onmicrosoft.com',
    licenses: 'Unlicensed',
    signInStatus: 'Allowed',
    location: 'United Kingdom',
    groups: ['Halal Food Authority'],
    roles: ['User (no administrator access)'],
  },
  {
    id: 106,
    name: 'Portal - Halal Food Authority',
    username: 'portal@halalfoodauthority.com',
    licenses: 'Microsoft 365 Business Basic',
    signInStatus: 'Allowed',
    location: 'United Kingdom',
    groups: ['Halal Food Authority'],
    roles: ['User (no administrator access)'],
  },
];

function getInitials(name = '') {
  const parts = name.trim().split(/[\s.-]+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function splitName(name = '') {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ') || '',
  };
}

const GLOBAL_ADMIN_EMAILS = new Set([
  'ict@halalfood2021.onmicrosoft.com',
  'lekan@halalfood2021.onmicrosoft.com',
  'ameer@halalfood2021.onmicrosoft.com',
]);

function enrichUser(u) {
  const upgradedLicense =
    u.licenses === 'Unlicensed' && LIVE_LICENSE_OVERRIDES[u.username]
      ? LIVE_LICENSE_OVERRIDES[u.username]
      : u.licenses || 'Unlicensed';
  return {
    ...u,
    licenses: upgradedLicense,
    signInStatus: u.signInStatus || 'Allowed',
    location: u.location || 'United Kingdom',
    domain: (u.username || '').split('@')[1] || 'halalfood2021.onmicrosoft.com',
    groups: u.groups || ['Halal Food Authority'],
    roles:
      u.roles ||
      (GLOBAL_ADMIN_EMAILS.has((u.username || '').toLowerCase())
        ? ['Global Administrator']
        : ['User (no administrator access)']),
  };
}

const FALLBACK_BASE_USERS = [
  { id: 1, name: 'Akbar Hussain', username: 'akbar@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 2, name: 'Ali Niaz', username: 'ali@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 3, name: 'Amir Masoom', username: 'amir@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 4, name: 'Caner Guzelgonul', username: 'Caner@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 5, name: 'Enas Alqatarneh (HFA)', username: 'enas@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 6, name: 'Haidir H', username: 'haidir@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 7, name: 'Hameed Yakubu', username: 'Hameed@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 8, name: 'Hifza Ibrahim', username: 'hifza@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 9, name: 'Imtiaz Hussain', username: 'imtiaz@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 10, name: 'Jaweria Asad', username: 'jaweria@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 11, name: 'Khadija Xie', username: 'Khadija@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 12, name: 'Mufty AbdulWahab', username: 'wahab@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 13, name: 'Muhammed Amir', username: 'muhammed@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 14, name: 'Rashid Abasi', username: 'rashid@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 15, name: 'Riaz Patel', username: 'riaz@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 16, name: 'Sadia Anjum', username: 'sadia@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 17, name: 'Shabeeb Ali', username: 'shabeeb@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 18, name: 'Shahriar Ahmed Sizan', username: 'shahriar@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 19, name: 'Shehab Udeen', username: 'shehab@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 20, name: 'Shirin Aghaei', username: 'shirin@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 21, name: 'Taoheed Ogundapo', username: 'ict@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 22, name: 'Taoheed Olalekan', username: 'lekan@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 23, name: 'Umme Uroos', username: 'uroos@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
  { id: 24, name: 'Ameer', username: 'ameer@halalfood2021.onmicrosoft.com', licenses: 'Unlicensed' },
];

function mergeUsers(apiUsers, isFallback = false) {
  if (!isFallback && Array.isArray(apiUsers)) {
    return apiUsers.map(enrichUser);
  }
  const list = FALLBACK_BASE_USERS.map(enrichUser);
  const existingEmails = new Set(list.map((u) => (u.username || '').toLowerCase()));
  EXTRA_LIVE_USERS.forEach((extra) => {
    if (!existingEmails.has(extra.username.toLowerCase())) {
      list.push(enrichUser(extra));
    }
  });
  return list;
}

function generatePassword(length = 12) {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*';
  const all = upper + lower + digits + symbols;
  let pw =
    upper[Math.floor(Math.random() * upper.length)] +
    lower[Math.floor(Math.random() * lower.length)] +
    digits[Math.floor(Math.random() * digits.length)] +
    symbols[Math.floor(Math.random() * symbols.length)];
  for (let i = pw.length; i < length; i++) {
    pw += all[Math.floor(Math.random() * all.length)];
  }
  return pw;
}

/* Monochrome Fluent UI v9 Icons */
const Icons = {
  addUser: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <circle cx="8" cy="6.2" r="3" />
      <path d="M2.8 16c0-2.6 2.3-4.3 5.2-4.3 1.4 0 2.6.4 3.5 1.1" />
      <line x1="15" y1="11.5" x2="15" y2="16.5" />
      <line x1="12.5" y1="14" x2="17.5" y2="14" />
    </svg>
  ),
  templates: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="2.8" width="11.5" height="14.4" rx="1.4" />
      <circle cx="9.2" cy="7.6" r="1.8" />
      <path d="M6.4 12.6c.5-1.2 1.5-1.8 2.8-1.8s2.3.6 2.8 1.8" />
    </svg>
  ),
  addMultiple: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <circle cx="7.2" cy="6.5" r="2.6" />
      <path d="M2.4 15.8c0-2.3 2.1-3.9 4.8-3.9 2.7 0 4.8 1.6 4.8 3.9" />
      <circle cx="13.2" cy="7.2" r="2" />
      <path d="M13.2 11.4c1.7.1 3.2 1 3.6 2.6" />
      <line x1="16" y1="3.5" x2="16" y2="7.5" />
      <line x1="14" y1="5.5" x2="18" y2="5.5" />
    </svg>
  ),
  mfa: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2.6l5.8 2.4v4.6c0 3.6-2.5 6.3-5.8 7.4-3.3-1.1-5.8-3.8-5.8-7.4V5L10 2.6z" />
      <circle cx="10" cy="9.2" r="1.4" />
      <line x1="10" y1="10.6" x2="10" y2="12.8" />
    </svg>
  ),
  trash: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3.5" y1="5.2" x2="16.5" y2="5.2" />
      <path d="M7.5 5.2V3.6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.6" />
      <path d="M5.2 5.2l.8 11a1.2 1.2 0 0 0 1.2 1.1h5.6a1.2 1.2 0 0 0 1.2-1.1l.8-11" />
    </svg>
  ),
  refresh: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.2 9.8a6.2 6.2 0 1 1-1.6-4.2" />
      <polyline points="15.2 2.8 15.2 6.4 11.6 6.4" />
    </svg>
  ),
  key: (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12.5" cy="7.5" r="3.6" />
      <path d="M9.9 10.1L3.6 16.4M5.6 14.4l1.7 1.7M7.6 12.4l1.4 1.4" />
    </svg>
  ),
  moreH: (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
      <circle cx="4.5" cy="10" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="15.5" cy="10" r="1.4" />
    </svg>
  ),
  moreV: (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
      <circle cx="10" cy="4.5" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="10" cy="15.5" r="1.4" />
    </svg>
  ),
  search: (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="8.8" cy="8.8" r="5.5" />
      <line x1="13" y1="13" x2="17" y2="17" />
    </svg>
  ),
  chevronDown: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 6 8 10 12 6" />
    </svg>
  ),
  chevronRight: (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 4 10 8 6 12" />
    </svg>
  ),
  columns: (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.8" y="3.5" width="14.4" height="13" rx="1.4" />
      <line x1="7.6" y1="3.5" x2="7.6" y2="16.5" />
      <line x1="12.4" y1="3.5" x2="12.4" y2="16.5" />
    </svg>
  ),
  block: (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round">
      <circle cx="10" cy="10" r="6.8" />
      <line x1="5.2" y1="5.2" x2="14.8" y2="14.8" />
    </svg>
  ),
  info: (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="10" cy="10" r="7.4" />
      <circle cx="10" cy="6.6" r="0.8" fill="currentColor" stroke="none" />
      <line x1="10" y1="9.2" x2="10" y2="13.8" />
    </svg>
  ),
};

export default function ActiveUsers() {
  const navigate = useNavigate();

  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortCol, setSortCol] = useState('name'); // 'name' | 'username'
  const [sortDir, setSortDir] = useState('asc'); // 'asc' | 'desc'

  // Filters
  const [filterSet, setFilterSet] = useState('Commonly used');
  const [licenseFilter, setLicenseFilter] = useState('All');
  const [signInFilter, setSignInFilter] = useState('All');
  const [domainFilter, setDomainFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');

  // Visible columns
  const [visibleCols, setVisibleCols] = useState({
    username: true,
    licenses: true,
    signInStatus: false,
    location: false,
  });

  // Popups / Drawers
  const [openMenu, setOpenMenu] = useState(null);
  const [activeUserId, setActiveUserId] = useState(null);
  const [detailsTab, setDetailsTab] = useState('Account');
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [resetPwUser, setResetPwUser] = useState(null);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  const [submittingAction, setSubmittingAction] = useState(false);

  // Current user RBAC state
  const [currentUserInfo, setCurrentUserInfo] = useState(() => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    return {
      email: (auth?.email || '').trim().toLowerCase(),
      isAdmin: Boolean(auth?.isAdmin ?? auth?.role === 'admin'),
    };
  });
  const isAdmin = currentUserInfo.isAdmin;
  const currentUserEmail = currentUserInfo.email;
  const isCurrentUser = useCallback(
    (u) => Boolean(currentUserEmail && (u?.username || '').trim().toLowerCase() === currentUserEmail),
    [currentUserEmail]
  );

  // Manage roles drawer state
  const [rolesUser, setRolesUser] = useState(null);
  const [roleAccessMode, setRoleAccessMode] = useState('user'); // 'user' | 'admin'
  const [selectedAdminRoles, setSelectedAdminRoles] = useState([]);

  // Reset password form state
  const [autoGenPw, setAutoGenPw] = useState(true);
  const [customPw, setCustomPw] = useState('');
  const [requireChangePw, setRequireChangePw] = useState(true);

  const getAuthToken = useCallback(() => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    return auth?.token || '';
  }, []);

  const fetchUsersList = useCallback(() => {
    const token = getAuthToken();

    return fetch(`${API_URL}/api/users`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        if (!res.ok) return mergeUsers([], true);
        const data = await res.json();
        return mergeUsers(data, false);
      })
      .catch(() => mergeUsers([], true));
  }, [getAuthToken]);

  const loadUsers = () => {
    setLoading(true);
    fetchUsersList().then((merged) => {
      setUsersData(merged);
      setLoading(false);
    });
  };

  useEffect(() => {
    let active = true;
    const token = getAuthToken();
    if (token) {
      fetch(`${API_URL}/api/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((me) => {
          if (!active || !me) return;
          setCurrentUserInfo({
            email: (me.email || '').trim().toLowerCase(),
            isAdmin: Boolean(me.isAdmin),
          });
          const existing = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
          if (existing) {
            localStorage.setItem(
              'ms_admin_auth',
              JSON.stringify({
                ...existing,
                displayName: me.name || existing.displayName,
                role: me.role,
                roles: me.roles,
                isAdmin: Boolean(me.isAdmin),
              })
            );
          }
        })
        .catch(() => {});
    }
    fetchUsersList().then((merged) => {
      if (!active) return;
      setUsersData(merged);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchUsersList, getAuthToken]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-au-menu]')) {
        setOpenMenu(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setActiveUserId(null);
        setResetPwUser(null);
        setRolesUser(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleMenu = (key) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return usersData
      .filter((u) => {
        if (q && !u.name.toLowerCase().includes(q) && !u.username.toLowerCase().includes(q)) {
          return false;
        }
        if (licenseFilter === 'Licensed' && u.licenses === 'Unlicensed') return false;
        if (licenseFilter === 'Unlicensed' && u.licenses !== 'Unlicensed') return false;
        if (
          licenseFilter !== 'All' &&
          licenseFilter !== 'Licensed' &&
          licenseFilter !== 'Unlicensed' &&
          !u.licenses.includes(licenseFilter)
        ) {
          return false;
        }
        if (signInFilter !== 'All' && u.signInStatus !== signInFilter) return false;
        if (domainFilter !== 'All' && u.domain !== domainFilter) return false;
        if (locationFilter !== 'All' && u.location !== locationFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const valA = (sortCol === 'name' ? a.name : a.username).toLowerCase();
        const valB = (sortCol === 'name' ? b.name : b.username).toLowerCase();
        const cmp = valA.localeCompare(valB);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [usersData, search, licenseFilter, signInFilter, domainFilter, locationFilter, sortCol, sortDir]);

  const activeUser = useMemo(
    () => usersData.find((u) => u.id === activeUserId) || null,
    [usersData, activeUserId]
  );

  const allSelected =
    filteredUsers.length > 0 && filteredUsers.every((u) => selectedIds.includes(u.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredUsers.map((u) => u.id));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const openUserDetails = (user, tab = 'Account') => {
    setActiveUserId(user.id);
    setDetailsTab(tab);
    setSelectedIds([user.id]);
    setOpenMenu(null);
  };

  const handleDeleteUsers = async (idsToDelete) => {
    if (!isAdmin) {
      setToast('Access denied. Only administrators can delete users.');
      return;
    }
    if (!idsToDelete.length) {
      setToast('Select one or more users first to delete.');
      return;
    }
    const deletedObjs = usersData.filter((u) => idsToDelete.includes(u.id));
    if (deletedObjs.some((u) => isCurrentUser(u))) {
      setToast('You cannot delete your own account.');
      return;
    }
    const count = deletedObjs.length || idsToDelete.length;
    const token = getAuthToken();

    try {
      const res = await fetch(`${API_URL}/api/users/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ ids: idsToDelete }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setToast(err.message || 'Failed to delete user(s).');
        return;
      }

      if (deletedObjs.length > 0) {
        moveUsersToDeleted(deletedObjs);
      }
      setUsersData((prev) => prev.filter((u) => !idsToDelete.includes(u.id)));
      setSelectedIds((prev) => prev.filter((id) => !idsToDelete.includes(id)));
      if (idsToDelete.includes(activeUserId)) {
        setActiveUserId(null);
      }
      setOpenMenu(null);
      setToast(
        count === 1
          ? '1 user deleted and moved to Deleted users.'
          : `${count} users deleted and moved to Deleted users.`
      );
    } catch (err) {
      console.error('Delete users error:', err);
      setToast('Network error while deleting user(s).');
    }
  };

  const handleToggleUserBlock = async (user) => {
    if (!isAdmin) {
      setToast('Access denied. Only administrators can change sign-in status.');
      return;
    }
    const nextStatus = user.signInStatus === 'Blocked' ? 'Allowed' : 'Blocked';
    const token = getAuthToken();

    try {
      const res = await fetch(`${API_URL}/api/users/${user.id}/signin-status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ signInStatus: nextStatus }),
      });

      if (!res.ok) {
        setToast('Failed to update sign-in status.');
        return;
      }

      setUsersData((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, signInStatus: nextStatus } : u))
      );
      setToast(
        nextStatus === 'Blocked'
          ? `Sign-in blocked for ${user.name}.`
          : `Sign-in allowed for ${user.name}.`
      );
    } catch (err) {
      console.error('Toggle sign-in error:', err);
      setToast('Network error updating sign-in status.');
    }
  };

  const handleToggleUserLicense = async (user, licenseName) => {
    if (!isAdmin) {
      setToast('Access denied. Only administrators can manage product licenses.');
      return;
    }
    const currentList =
      user.licenses === 'Unlicensed'
        ? []
        : user.licenses.split(',').map((s) => s.trim()).filter(Boolean);
    const exists = currentList.includes(licenseName);
    const nextList = exists
      ? currentList.filter((l) => l !== licenseName)
      : [...currentList, licenseName];
    const nextStr = nextList.length > 0 ? nextList.join(' , ') : 'Unlicensed';
    const token = getAuthToken();

    setUsersData((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, licenses: nextStr } : u))
    );

    try {
      const res = await fetch(`${API_URL}/api/users/${user.id}/licenses`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ licenses: nextStr }),
      });
      if (!res.ok) {
        setUsersData((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, licenses: user.licenses } : u))
        );
        setToast('Failed to update user licenses.');
      }
    } catch (err) {
      console.error('Update license error:', err);
    }
  };

  const openManageRoles = (user) => {
    if (!isAdmin) {
      setToast('Access denied. Only administrators can manage roles.');
      return;
    }
    const existingAdminRoles = (user.roles || []).filter(
      (r) => r && r.toLowerCase() !== NO_ADMIN_ROLE.toLowerCase()
    );
    setRolesUser(user);
    setRoleAccessMode(existingAdminRoles.length > 0 ? 'admin' : 'user');
    setSelectedAdminRoles(existingAdminRoles);
  };

  const handleToggleRoleOption = (roleName) => {
    setSelectedAdminRoles((prev) =>
      prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName]
    );
  };

  const handleSaveRoles = async (e) => {
    e.preventDefault();
    if (!rolesUser || !isAdmin) return;
    if (roleAccessMode === 'admin' && selectedAdminRoles.length === 0) {
      setToast('Select at least one administrator role, or choose User (no administrator access).');
      return;
    }

    const nextRoles = roleAccessMode === 'admin' ? selectedAdminRoles : [NO_ADMIN_ROLE];
    const token = getAuthToken();
    setSubmittingAction(true);

    try {
      const res = await fetch(`${API_URL}/api/users/${rolesUser.id}/roles`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ roles: nextRoles }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast(data.message || 'Failed to update roles.');
        return;
      }

      const updatedRoles = data.user?.roles || nextRoles;
      setUsersData((prev) =>
        prev.map((u) =>
          u.id === rolesUser.id ? { ...u, roles: updatedRoles, extraRolesCount: 0 } : u
        )
      );
      setRolesUser(null);
      setToast(`Roles updated for ${rolesUser.name}.`);
    } catch (err) {
      console.error('Update roles error:', err);
      setToast('Network error updating user roles.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      setToast('Access denied. Only administrators can reset passwords.');
      return;
    }
    const targets = resetPwUser?.id
      ? [resetPwUser]
      : selectedIds.map((id) => usersData.find((u) => u.id === id)).filter(Boolean);

    if (targets.length === 0) return;

    const newPassword = autoGenPw ? generatePassword() : customPw.trim();
    if (!newPassword) {
      setToast('Please enter a new password.');
      return;
    }

    const token = getAuthToken();
    setSubmittingAction(true);

    try {
      for (const target of targets) {
        const res = await fetch(`${API_URL}/api/users/${target.id}/password`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            password: newPassword,
            autoGenerated: autoGenPw,
            requireChangePassword: requireChangePw,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setToast(err.message || `Failed to reset password for ${target.name}.`);
          return;
        }
      }

      const targetName =
        targets.length === 1 ? targets[0].name : `${targets.length} selected user(s)`;
      setResetPwUser(null);
      setCustomPw('');
      setToast(`Password reset completed for ${targetName}. New password: ${newPassword}`);
    } catch (err) {
      console.error('Reset password error:', err);
      setToast('Network error while resetting password.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Display name', 'Username', 'Licenses', 'Sign-in status', 'Location'],
      ...filteredUsers.map((u) => [u.name, u.username, u.licenses, u.signInStatus, u.location]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'active-users.csv';
    link.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
    setToast(`Exported ${filteredUsers.length} users to CSV.`);
  };

  const hasSelection = selectedIds.length > 0;
  const anyFilterActive =
    licenseFilter !== 'All' ||
    signInFilter !== 'All' ||
    domainFilter !== 'All' ||
    locationFilter !== 'All';

  return (
    <div className="m365-au-page">
      {/* Floating top-right Copilot button */}
      <div className="m365-au-copilot-float">
        <button
          type="button"
          className="m365-au-copilot-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Ask Copilot to help add users, assign licenses, or audit MFA.')}
        >
          {copilotImgError ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#0f6cbd" strokeWidth="2" />
            </svg>
          ) : (
            <img
              src={COPILOT_ICON_URL}
              alt="Copilot"
              width="24"
              height="24"
              onError={() => setCopilotImgError(true)}
            />
          )}
        </button>
      </div>

      {/* Breadcrumb */}
      <nav className="m365-au-breadcrumb" aria-label="Breadcrumb">
        <a
          href="/ms-portal/dashboard"
          className="m365-au-crumb-link"
          onClick={(e) => {
            e.preventDefault();
            navigate('/dashboard');
          }}
        >
          Home
        </a>
        <span className="m365-au-crumb-sep" aria-hidden="true">
          {Icons.chevronRight}
        </span>
        <span className="m365-au-crumb-current">Active users</span>
      </nav>

      {/* Page Title */}
      <h1 className="m365-au-title">Active users</h1>

      {/* Command Bar */}
      <div className="m365-au-cmdbar" role="menubar" aria-label="Active users actions">
        <div className="m365-au-cmd-left">
          <button
            type="button"
            className="m365-au-cmd-btn"
            role="menuitem"
            disabled={!isAdmin}
            title={!isAdmin ? 'Administrator role required' : undefined}
            onClick={() => {
              if (!isAdmin) {
                setToast('Access denied. Only administrators can add users.');
                return;
              }
              setAddUserOpen(true);
            }}
          >
            <span className="m365-au-cmd-icon">{Icons.addUser}</span>
            <span>Add a user</span>
          </button>

          {!hasSelection ? (
            <>
              {/* User templates dropdown */}
              <div className="m365-au-menu-anchor" data-au-menu="templates">
                <button
                  type="button"
                  className={`m365-au-cmd-btn${openMenu === 'templates' ? ' is-open' : ''}`}
                  role="menuitem"
                  aria-haspopup="menu"
                  aria-expanded={openMenu === 'templates'}
                  onClick={() => toggleMenu('templates')}
                >
                  <span className="m365-au-cmd-icon">{Icons.templates}</span>
                  <span>User templates</span>
                  <span className="m365-au-cmd-chev">{Icons.chevronDown}</span>
                </button>
                {openMenu === 'templates' && (
                  <div className="m365-au-dropdown" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      className="m365-au-dropdown-item"
                      onClick={() => {
                        setOpenMenu(null);
                        setAddUserOpen(true);
                      }}
                    >
                      <span className="m365-au-menu-plus">+</span>
                      <span>Add template</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="m365-au-dropdown-item"
                      onClick={() => {
                        setOpenMenu(null);
                        setToast('No saved user templates yet.');
                      }}
                    >
                      <span>Manage templates</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="m365-au-cmd-btn"
                role="menuitem"
                onClick={() => setToast('Import CSV ready for adding multiple users.')}
              >
                <span className="m365-au-cmd-icon">{Icons.addMultiple}</span>
                <span>Add multiple users</span>
              </button>

              <button
                type="button"
                className="m365-au-cmd-btn"
                role="menuitem"
                onClick={() => navigate('/admin-centers/entra')}
              >
                <span className="m365-au-cmd-icon">{Icons.mfa}</span>
                <span>Multi-factor authentication</span>
              </button>

              <button
                type="button"
                className="m365-au-cmd-btn"
                role="menuitem"
                onClick={() => handleDeleteUsers(selectedIds)}
              >
                <span className="m365-au-cmd-icon">{Icons.trash}</span>
                <span>Delete a user</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="m365-au-cmd-btn"
                role="menuitem"
                onClick={() => navigate('/admin-centers/entra')}
              >
                <span className="m365-au-cmd-icon">{Icons.mfa}</span>
                <span>Multi-factor authentication</span>
              </button>

              <button
                type="button"
                className="m365-au-cmd-btn"
                role="menuitem"
                onClick={loadUsers}
              >
                <span className="m365-au-cmd-icon">{Icons.refresh}</span>
                <span>Refresh</span>
              </button>

              <button
                type="button"
                className="m365-au-cmd-btn"
                role="menuitem"
                disabled={!isAdmin}
                title={!isAdmin ? 'Administrator role required' : undefined}
                onClick={() => handleDeleteUsers(selectedIds)}
              >
                <span className="m365-au-cmd-icon">{Icons.trash}</span>
                <span>Delete user</span>
              </button>

              <button
                type="button"
                className="m365-au-cmd-btn"
                role="menuitem"
                disabled={!isAdmin}
                title={!isAdmin ? 'Administrator role required' : undefined}
                onClick={() => {
                  if (!isAdmin) {
                    setToast('Access denied. Only administrators can reset passwords.');
                    return;
                  }
                  const first = usersData.find((u) => u.id === selectedIds[0]);
                  setResetPwUser(first || { name: `${selectedIds.length} selected users`, username: '' });
                }}
              >
                <span className="m365-au-cmd-icon">{Icons.key}</span>
                <span>Reset password</span>
              </button>
            </>
          )}

          {/* Command bar overflow (...) */}
          <div className="m365-au-menu-anchor" data-au-menu="cmd-more">
            <button
              type="button"
              className={`m365-au-cmd-icon-btn${openMenu === 'cmd-more' ? ' is-open' : ''}`}
              role="menuitem"
              aria-label="More actions"
              title="More actions"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'cmd-more'}
              onClick={() => toggleMenu('cmd-more')}
            >
              {Icons.moreH}
            </button>
            {openMenu === 'cmd-more' && (
              <div className="m365-au-dropdown" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="m365-au-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    loadUsers();
                  }}
                >
                  <span className="m365-au-dd-icon">{Icons.refresh}</span>
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="m365-au-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    const target = selectedIds.length
                      ? usersData.find((u) => u.id === selectedIds[0])
                      : filteredUsers[0];
                    if (target) setResetPwUser(target);
                  }}
                >
                  <span className="m365-au-dd-icon">{Icons.key}</span>
                  <span>Reset password</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="m365-au-dropdown-item"
                  onClick={handleExportCsv}
                >
                  <span className="m365-au-dd-icon">↗</span>
                  <span>Export users</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="m365-au-dropdown-item m365-au-dropdown-item--between"
                  onClick={() => {
                    setOpenMenu(null);
                    setToast('Standard list view is active.');
                  }}
                >
                  <span>Change view</span>
                  <span>{Icons.chevronRight}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="m365-au-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    setToast('Directory synchronization is healthy.');
                  }}
                >
                  <span>Directory synchronization</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="m365-au-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/admin-centers/teams');
                  }}
                >
                  <span>Teams setup status</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right side: Underlined Search Box */}
        <div className="m365-au-search">
          <span className="m365-au-search-icon" aria-hidden="true">
            {Icons.search}
          </span>
          <input
            id="active-users-search"
            name="activeUsersSearch"
            type="text"
            placeholder="Search active users list"
            aria-label="Search active users list"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className="m365-au-search-clear"
              aria-label="Clear search"
              onClick={() => setSearch('')}
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Filter Set & Pill Chips Row */}
      <div className="m365-au-filter-row">
        <span className="m365-au-filter-label">Filter set:</span>

        <div className="m365-au-menu-anchor" data-au-menu="filter-set">
          <button
            type="button"
            className="m365-au-filterset-btn"
            aria-haspopup="menu"
            aria-expanded={openMenu === 'filter-set'}
            onClick={() => toggleMenu('filter-set')}
          >
            <span>{filterSet}</span>
            {Icons.chevronDown}
          </button>
          {openMenu === 'filter-set' && (
            <div className="m365-au-dropdown" role="menu">
              <button
                type="button"
                role="menuitem"
                className="m365-au-dropdown-item"
                onClick={() => {
                  setOpenMenu(null);
                  setToast('Custom filter creator opened.');
                }}
              >
                <span className="m365-au-menu-plus">+</span>
                <span>New filter</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="m365-au-dropdown-item m365-au-dropdown-item--between"
                onClick={() => {
                  setFilterSet('Custom filters set');
                  setOpenMenu(null);
                }}
              >
                <span>Custom filters set</span>
                <span>{Icons.chevronRight}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="m365-au-dropdown-item m365-au-dropdown-item--between"
                onClick={() => {
                  setFilterSet('Commonly used');
                  setOpenMenu(null);
                }}
              >
                <span>Standard filters set</span>
                <span>{Icons.chevronRight}</span>
              </button>
            </div>
          )}
        </div>

        {/* Licenses pill */}
        <div className="m365-au-menu-anchor" data-au-menu="pill-licenses">
          <button
            type="button"
            className={`m365-au-pill${licenseFilter !== 'All' ? ' is-active' : ''}`}
            onClick={() => toggleMenu('pill-licenses')}
          >
            {licenseFilter === 'All' ? 'Licenses' : `Licenses: ${licenseFilter}`}
          </button>
          {openMenu === 'pill-licenses' && (
            <div className="m365-au-dropdown" role="menu">
              {['All', 'Licensed', 'Unlicensed', ...ALL_LICENSES].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="menuitem"
                  className={`m365-au-dropdown-item${licenseFilter === opt ? ' is-selected' : ''}`}
                  onClick={() => {
                    setLicenseFilter(opt);
                    setOpenMenu(null);
                  }}
                >
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sign-in status pill */}
        <div className="m365-au-menu-anchor" data-au-menu="pill-signin">
          <button
            type="button"
            className={`m365-au-pill${signInFilter !== 'All' ? ' is-active' : ''}`}
            onClick={() => toggleMenu('pill-signin')}
          >
            {signInFilter === 'All' ? 'Sign-in status' : `Sign-in status: ${signInFilter}`}
          </button>
          {openMenu === 'pill-signin' && (
            <div className="m365-au-dropdown" role="menu">
              {['All', 'Allowed', 'Blocked'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="menuitem"
                  className={`m365-au-dropdown-item${signInFilter === opt ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSignInFilter(opt);
                    setOpenMenu(null);
                  }}
                >
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Domain pill */}
        <div className="m365-au-menu-anchor" data-au-menu="pill-domain">
          <button
            type="button"
            className={`m365-au-pill${domainFilter !== 'All' ? ' is-active' : ''}`}
            onClick={() => toggleMenu('pill-domain')}
          >
            {domainFilter === 'All' ? 'Domain' : `Domain: ${domainFilter}`}
          </button>
          {openMenu === 'pill-domain' && (
            <div className="m365-au-dropdown" role="menu">
              {['All', 'halalfoodauthority.com', 'halalfood2021.onmicrosoft.com'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="menuitem"
                  className={`m365-au-dropdown-item${domainFilter === opt ? ' is-selected' : ''}`}
                  onClick={() => {
                    setDomainFilter(opt);
                    setOpenMenu(null);
                  }}
                >
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Location pill */}
        <div className="m365-au-menu-anchor" data-au-menu="pill-location">
          <button
            type="button"
            className={`m365-au-pill${locationFilter !== 'All' ? ' is-active' : ''}`}
            onClick={() => toggleMenu('pill-location')}
          >
            {locationFilter === 'All' ? 'Location' : `Location: ${locationFilter}`}
          </button>
          {openMenu === 'pill-location' && (
            <div className="m365-au-dropdown" role="menu">
              {['All', 'United Kingdom'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="menuitem"
                  className={`m365-au-dropdown-item${locationFilter === opt ? ' is-selected' : ''}`}
                  onClick={() => {
                    setLocationFilter(opt);
                    setOpenMenu(null);
                  }}
                >
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {anyFilterActive && (
          <button
            type="button"
            className="m365-au-clear-filters"
            onClick={() => {
              setLicenseFilter('All');
              setSignInFilter('All');
              setDomainFilter('All');
              setLocationFilter('All');
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {toast && (
        <div className="m365-au-toast" role="status">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      {/* Users Table */}
      <div className="m365-au-table-wrap">
        {loading ? (
          <div className="m365-au-loading">Loading active users...</div>
        ) : (
          <table className="m365-au-table">
            <thead>
              <tr>
                <th className="m365-au-col-check">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={allSelected}
                    aria-label="Toggle selection for all items"
                    className={`m365-au-checkbox${allSelected ? ' is-checked' : ''}`}
                    onClick={toggleSelectAll}
                  >
                    {allSelected && (
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 8.5 6.5 12 13 4.5" />
                      </svg>
                    )}
                  </button>
                </th>
                <th className="m365-au-col-name">
                  <button
                    type="button"
                    className="m365-au-sort-btn"
                    onClick={() => handleSort('name')}
                  >
                    <span>Display name</span>
                    {sortCol === 'name' && (
                      <span className="m365-au-sort-arrow" aria-hidden="true">
                        {sortDir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                {visibleCols.username && (
                  <th className="m365-au-col-username">
                    <button
                      type="button"
                      className="m365-au-sort-btn"
                      onClick={() => handleSort('username')}
                    >
                      <span>Username</span>
                      {sortCol === 'username' && (
                        <span className="m365-au-sort-arrow" aria-hidden="true">
                          {sortDir === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  </th>
                )}
                {visibleCols.licenses && <th className="m365-au-col-licenses">Licenses</th>}
                {visibleCols.signInStatus && <th className="m365-au-col-extra">Sign-in status</th>}
                {visibleCols.location && <th className="m365-au-col-extra">Location</th>}
                <th className="m365-au-col-choose">
                  <div className="m365-au-menu-anchor" data-au-menu="choose-cols">
                    <button
                      type="button"
                      className="m365-au-choose-btn"
                      onClick={() => toggleMenu('choose-cols')}
                    >
                      {Icons.columns}
                      <span>Choose columns</span>
                    </button>
                    {openMenu === 'choose-cols' && (
                      <div className="m365-au-dropdown m365-au-dropdown--right m365-au-cols-menu" role="menu">
                        <div className="m365-au-cols-title">Choose columns</div>
                        {[
                          { key: 'username', label: 'Username' },
                          { key: 'licenses', label: 'Licenses' },
                          { key: 'signInStatus', label: 'Sign-in status' },
                          { key: 'location', label: 'Location' },
                        ].map((col) => (
                          <label key={col.key} className="m365-au-col-check-label">
                            <input
                              type="checkbox"
                              checked={visibleCols[col.key]}
                              onChange={() =>
                                setVisibleCols((prev) => ({
                                  ...prev,
                                  [col.key]: !prev[col.key],
                                }))
                              }
                            />
                            <span>{col.label}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="m365-au-empty">
                    No active users match your search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSelected = selectedIds.includes(user.id);
                  const rowMenuKey = `row-${user.id}`;
                  return (
                    <tr
                      key={user.id}
                      className={`m365-au-row${isSelected ? ' is-selected' : ''}`}
                    >
                      <td className="m365-au-col-check">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isSelected}
                          aria-label={`Select ${user.name}`}
                          className={`m365-au-checkbox${isSelected ? ' is-checked' : ''}`}
                          onClick={() => toggleSelectRow(user.id)}
                        >
                          {isSelected && (
                            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 8.5 6.5 12 13 4.5" />
                            </svg>
                          )}
                        </button>
                      </td>

                      <td className="m365-au-col-name">
                        <div className="m365-au-name-cell">
                          <button
                            type="button"
                            className="m365-au-name-btn"
                            onClick={() => openUserDetails(user, 'Account')}
                          >
                            {user.name}
                          </button>

                          <div className="m365-au-row-actions">
                            <button
                              type="button"
                              className="m365-au-row-key-btn"
                              disabled={!isAdmin}
                              title={!isAdmin ? 'Administrator role required' : `Reset password for ${user.name}`}
                              aria-label={`Reset password for ${user.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isAdmin) {
                                  setToast('Access denied. Only administrators can reset passwords.');
                                  return;
                                }
                                setResetPwUser(user);
                              }}
                            >
                              {Icons.key}
                            </button>

                            <div className="m365-au-menu-anchor" data-au-menu={rowMenuKey}>
                              <button
                                type="button"
                                className={`m365-au-row-dots-btn${openMenu === rowMenuKey ? ' is-open' : ''}`}
                                title="More actions"
                                aria-label={`View more actions for ${user.name}`}
                                aria-haspopup="menu"
                                aria-expanded={openMenu === rowMenuKey}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleMenu(rowMenuKey);
                                }}
                              >
                                {Icons.moreV}
                              </button>
                              {openMenu === rowMenuKey && (
                                <div className="m365-au-dropdown m365-au-dropdown--row" role="menu">
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="m365-au-dropdown-item"
                                    onClick={() => openUserDetails(user, 'Licenses and apps')}
                                  >
                                    <span>Manage product licenses</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="m365-au-dropdown-item"
                                    onClick={() => openUserDetails(user, 'Account')}
                                  >
                                    <span>Manage groups</span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="m365-au-dropdown-item"
                                    disabled={!isAdmin || isCurrentUser(user)}
                                    title={
                                      !isAdmin
                                        ? 'Administrator role required'
                                        : isCurrentUser(user)
                                          ? 'You cannot delete your own account'
                                          : undefined
                                    }
                                    onClick={() => handleDeleteUsers([user.id])}
                                  >
                                    <span>
                                      {isCurrentUser(user) ? 'Delete user (own account)' : 'Delete user'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    className="m365-au-dropdown-item"
                                    onClick={() => openUserDetails(user, 'Account')}
                                  >
                                    <span>Manage sign-in details...</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {visibleCols.username && (
                        <td className="m365-au-cell-muted">{user.username}</td>
                      )}

                      {visibleCols.licenses && (
                        <td
                          className="m365-au-cell-muted m365-au-cell-licenses"
                          colSpan={!visibleCols.signInStatus && !visibleCols.location ? 2 : 1}
                        >
                          {user.licenses}
                        </td>
                      )}

                      {visibleCols.signInStatus && (
                        <td className="m365-au-cell-muted">{user.signInStatus}</td>
                      )}

                      {visibleCols.location && (
                        <td className="m365-au-cell-muted" colSpan={2}>
                          {user.location}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Right-Hand Slide-Over User Details Panel */}
      {activeUser && (
        <div
          className="m365-au-drawer-backdrop"
          onClick={() => setActiveUserId(null)}
        >
          <aside
            className="m365-au-drawer"
            role="dialog"
            aria-label={activeUser.name}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="m365-au-drawer-topbar">
              <button
                type="button"
                className="m365-au-drawer-icon-btn"
                title="Refresh"
                aria-label="Refresh"
                onClick={() => setToast(`Refreshed details for ${activeUser.name}.`)}
              >
                {Icons.refresh}
              </button>
              <button
                type="button"
                className="m365-au-drawer-icon-btn"
                title="Close"
                aria-label="Close"
                onClick={() => setActiveUserId(null)}
              >
                ×
              </button>
            </div>

            {/* Drawer Header Block */}
            <div className="m365-au-drawer-header">
              <div className="m365-au-drawer-avatar-col">
                <div className="m365-au-drawer-avatar">{getInitials(activeUser.name)}</div>
                <button
                  type="button"
                  className="m365-au-blue-link m365-au-change-photo"
                  onClick={() => setToast('Photo upload is managed in Microsoft Entra.')}
                >
                  Change photo
                </button>
              </div>

              <div className="m365-au-drawer-title-col">
                <h2 className="m365-au-drawer-name">{activeUser.name}</h2>
                <div className="m365-au-drawer-actions">
                  <button
                    type="button"
                    className="m365-au-drawer-action-btn"
                    disabled={!isAdmin}
                    title={!isAdmin ? 'Administrator role required' : undefined}
                    onClick={() => {
                      if (!isAdmin) {
                        setToast('Access denied. Only administrators can reset passwords.');
                        return;
                      }
                      setResetPwUser(activeUser);
                    }}
                  >
                    {Icons.key}
                    <span>Reset password</span>
                  </button>
                  <button
                    type="button"
                    className="m365-au-drawer-action-btn"
                    disabled={!isAdmin}
                    title={!isAdmin ? 'Administrator role required' : undefined}
                    onClick={() => handleToggleUserBlock(activeUser)}
                  >
                    {Icons.block}
                    <span>
                      {activeUser.signInStatus === 'Blocked' ? 'Unblock sign-in' : 'Block sign-in'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="m365-au-drawer-action-btn"
                    disabled={!isAdmin || isCurrentUser(activeUser)}
                    title={
                      !isAdmin
                        ? 'Administrator role required'
                        : isCurrentUser(activeUser)
                          ? 'You cannot delete your own account'
                          : undefined
                    }
                    onClick={() => handleDeleteUsers([activeUser.id])}
                  >
                    {Icons.trash}
                    <span>Delete user</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Pivot Tabs */}
            <div className="m365-au-pivot" role="tablist">
              {['Account', 'Devices', 'Licenses and apps', 'Mail', 'OneDrive'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={detailsTab === tab}
                  className={`m365-au-pivot-btn${detailsTab === tab ? ' is-active' : ''}`}
                  onClick={() => setDetailsTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Drawer Body */}
            <div className="m365-au-drawer-body">
              {detailsTab === 'Account' && (
                <>
                  <div className="m365-au-info-grid">
                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Username and email</div>
                      <div className="m365-au-info-val">{activeUser.username}</div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => setToast('Username and email management opened.')}
                      >
                        Manage username and email
                      </button>
                    </div>

                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Aliases</div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => setToast('Alias management opened.')}
                      >
                        Manage username and email
                      </button>
                    </div>

                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Last sign-in</div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => setToast('Last sign-in: Today from London, GB.')}
                      >
                        View last 30 days
                      </button>
                    </div>

                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label m365-au-info-label--icon">
                        <span>Sign-out</span>
                        <span className="m365-au-muted-icon">{Icons.info}</span>
                      </div>
                      <div className="m365-au-info-val">
                        Sign this user out of all Microsoft 365 sessions.
                      </div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() =>
                          setToast(`Signed ${activeUser.name} out of all Microsoft 365 sessions.`)
                        }
                      >
                        Sign out of all sessions
                      </button>
                    </div>

                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Alternate email address</div>
                      <div className="m365-au-info-val">None provided</div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => setToast('Alternate email editor opened.')}
                      >
                        Add address
                      </button>
                    </div>

                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Groups</div>
                      {activeUser.groups.map((g) => (
                        <div key={g} className="m365-au-info-val">
                          {g}
                        </div>
                      ))}
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => navigate('/groups/active')}
                      >
                        Manage groups
                      </button>
                    </div>

                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Roles</div>
                      {activeUser.roles.map((r) => (
                        <div key={r} className="m365-au-info-val">
                          {r}
                        </div>
                      ))}
                      {activeUser.extraRolesCount > 0 && (
                        <div className="m365-au-info-val">{activeUser.extraRolesCount} more</div>
                      )}
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => openManageRoles(activeUser)}
                      >
                        Manage roles
                      </button>
                    </div>

                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Manager</div>
                      <div className="m365-au-info-val">None provided</div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => setToast('Manager picker opened.')}
                      >
                        Add manager
                      </button>
                    </div>
                  </div>

                  <hr className="m365-au-drawer-divider" />

                  <h3 className="m365-au-drawer-section-title">Contact information</h3>
                  <div className="m365-au-info-grid">
                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Display name</div>
                      <div className="m365-au-info-val">{activeUser.name}</div>
                    </div>
                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">First name</div>
                      <div className="m365-au-info-val">
                        {splitName(activeUser.name).firstName || '—'}
                      </div>
                    </div>
                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Phone number</div>
                      <div className="m365-au-info-val">None provided</div>
                    </div>
                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Last name</div>
                      <div className="m365-au-info-val">
                        {splitName(activeUser.name).lastName || '—'}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      className="m365-au-blue-link"
                      onClick={() => setToast('Contact information editor opened.')}
                    >
                      Manage contact information
                    </button>
                  </div>

                  <hr className="m365-au-drawer-divider" />

                  <div className="m365-au-info-grid">
                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Microsoft 365 activations</div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => setToast('1 active Microsoft 365 desktop installation.')}
                      >
                        View Microsoft 365 activations
                      </button>
                    </div>
                    <div className="m365-au-info-block">
                      <div className="m365-au-info-label">Multifactor authentication</div>
                      <button
                        type="button"
                        className="m365-au-blue-link"
                        onClick={() => navigate('/admin-centers/entra')}
                      >
                        Manage multifactor authentication
                      </button>
                    </div>
                  </div>
                </>
              )}

              {detailsTab === 'Licenses and apps' && (
                <div className="m365-au-tab-section">
                  <div className="m365-au-info-label" style={{ marginBottom: 6 }}>
                    Select location
                  </div>
                  <div className="m365-au-info-val" style={{ marginBottom: 20 }}>
                    {activeUser.location}
                  </div>
                  <div className="m365-au-info-label" style={{ marginBottom: 10 }}>
                    Licenses
                  </div>
                  <div className="m365-au-license-checks">
                    {ALL_LICENSES.map((lic) => {
                      const assigned =
                        activeUser.licenses !== 'Unlicensed' && activeUser.licenses.includes(lic);
                      return (
                        <label key={lic} className="m365-au-license-row">
                          <input
                            type="checkbox"
                            checked={assigned}
                            disabled={!isAdmin}
                            onChange={() => handleToggleUserLicense(activeUser, lic)}
                          />
                          <span>{lic}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {detailsTab === 'Devices' && (
                <div className="m365-au-tab-section">
                  <h3 className="m365-au-drawer-section-title">Managed devices</h3>
                  <p className="m365-au-info-val">
                    No Intune-managed devices are currently assigned to {activeUser.name}.
                  </p>
                </div>
              )}

              {detailsTab === 'Mail' && (
                <div className="m365-au-tab-section">
                  <h3 className="m365-au-drawer-section-title">Mailbox usage</h3>
                  <p className="m365-au-info-val">
                    Primary email address: <strong>{activeUser.username}</strong>
                  </p>
                  <p className="m365-au-info-val" style={{ marginTop: 8 }}>
                    0.82 GB used of 50 GB mailbox quota.
                  </p>
                </div>
              )}

              {detailsTab === 'OneDrive' && (
                <div className="m365-au-tab-section">
                  <h3 className="m365-au-drawer-section-title">OneDrive storage</h3>
                  <p className="m365-au-info-val">
                    2.14 GB used of 1,024 GB allocated OneDrive for Business storage.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Exact Microsoft 365 Add a user Slide-Over Wizard */}
      <AddUserModal
        isOpen={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onUserCreated={(u) => {
          const created = enrichUser(u);
          setUsersData((prev) => [
            created,
            ...prev.filter(
              (x) => x.username.toLowerCase() !== created.username.toLowerCase()
            ),
          ]);
          setToast(`${created.name} (${created.username}) was added to Active users.`);
        }}
      />

      {/* Reset Password Slide-Over Drawer */}
      {resetPwUser && (
        <div className="m365-au-drawer-backdrop" onClick={() => setResetPwUser(null)}>
          <aside
            className="m365-au-drawer m365-au-drawer--narrow"
            role="dialog"
            aria-label="Reset password"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="m365-au-drawer-topbar">
              <button
                type="button"
                className="m365-au-drawer-icon-btn"
                aria-label="Close"
                onClick={() => setResetPwUser(null)}
              >
                ×
              </button>
            </div>
            <div className="m365-au-drawer-body">
              <h2 className="m365-au-drawer-name" style={{ marginBottom: 6 }}>
                Reset password
              </h2>
              <p className="m365-au-info-val" style={{ marginBottom: 20 }}>
                {resetPwUser.name}
                {resetPwUser.username ? ` (${resetPwUser.username})` : ''}
              </p>
              <form className="m365-au-form" onSubmit={handleResetPasswordSubmit}>
                <label className="m365-au-license-row">
                  <input
                    type="checkbox"
                    checked={autoGenPw}
                    onChange={(e) => setAutoGenPw(e.target.checked)}
                  />
                  <span>Automatically create a password</span>
                </label>
                {!autoGenPw && (
                  <label className="m365-au-field">
                    <span>New password</span>
                    <input
                      type="password"
                      value={customPw}
                      onChange={(e) => setCustomPw(e.target.value)}
                      required
                    />
                  </label>
                )}
                <label className="m365-au-license-row">
                  <input
                    type="checkbox"
                    checked={requireChangePw}
                    onChange={(e) => setRequireChangePw(e.target.checked)}
                  />
                  <span>Require this user to change their password when they first sign in</span>
                </label>
                <div className="m365-au-form-actions">
                  <button
                    type="submit"
                    className="m365-au-btn-primary"
                    disabled={submittingAction}
                  >
                    {submittingAction ? 'Resetting...' : 'Reset password'}
                  </button>
                  <button
                    type="button"
                    className="m365-au-btn-secondary"
                    onClick={() => setResetPwUser(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Manage Roles Slide-Over Drawer */}
      {rolesUser && (
        <div className="m365-au-drawer-backdrop" onClick={() => setRolesUser(null)}>
          <aside
            className="m365-au-drawer m365-au-drawer--narrow"
            role="dialog"
            aria-label="Manage admin roles"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="m365-au-drawer-topbar">
              <button
                type="button"
                className="m365-au-drawer-icon-btn"
                aria-label="Close"
                onClick={() => setRolesUser(null)}
              >
                ×
              </button>
            </div>
            <div className="m365-au-drawer-body">
              <h2 className="m365-au-drawer-name" style={{ marginBottom: 6 }}>
                Manage admin roles
              </h2>
              <p className="m365-au-info-val" style={{ marginBottom: 18 }}>
                {rolesUser.name} ({rolesUser.username})
              </p>

              <form className="m365-au-form" onSubmit={handleSaveRoles}>
                <label className="m365-au-license-row">
                  <input
                    type="radio"
                    name="roleAccessMode"
                    checked={roleAccessMode === 'user'}
                    onChange={() => setRoleAccessMode('user')}
                  />
                  <span>{NO_ADMIN_ROLE}</span>
                </label>

                <label className="m365-au-license-row">
                  <input
                    type="radio"
                    name="roleAccessMode"
                    checked={roleAccessMode === 'admin'}
                    onChange={() => setRoleAccessMode('admin')}
                  />
                  <span>Admin center access</span>
                </label>

                {roleAccessMode === 'admin' && (
                  <div
                    className="m365-au-license-checks"
                    style={{
                      marginLeft: 22,
                      padding: '10px 12px',
                      background: '#faf9f8',
                      border: '1px solid #edebe9',
                      borderRadius: 4,
                    }}
                  >
                    {ADMIN_ROLE_OPTIONS.map((roleOpt) => {
                      const checked = selectedAdminRoles.includes(roleOpt.name);
                      return (
                        <label
                          key={roleOpt.name}
                          className="m365-au-license-row"
                          style={{ alignItems: 'flex-start' }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleRoleOption(roleOpt.name)}
                            style={{ marginTop: 3 }}
                          />
                          <span>
                            <strong style={{ display: 'block', fontSize: 13 }}>
                              {roleOpt.name}
                            </strong>
                            <span style={{ fontSize: 12, color: '#605e5c' }}>
                              {roleOpt.desc}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <div className="m365-au-form-actions">
                  <button
                    type="submit"
                    className="m365-au-btn-primary"
                    disabled={submittingAction}
                  >
                    {submittingAction ? 'Saving...' : 'Save changes'}
                  </button>
                  <button
                    type="button"
                    className="m365-au-btn-secondary"
                    onClick={() => setRolesUser(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
