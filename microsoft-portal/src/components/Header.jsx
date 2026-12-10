import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { notifyPresenceLogout } from '../utils/presence';
import './Header.css';

const WaffleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <circle cx="2.5" cy="2.5" r="1.35" />
    <circle cx="8" cy="2.5" r="1.35" />
    <circle cx="13.5" cy="2.5" r="1.35" />
    <circle cx="2.5" cy="8" r="1.35" />
    <circle cx="8" cy="8" r="1.35" />
    <circle cx="13.5" cy="8" r="1.35" />
    <circle cx="2.5" cy="13.5" r="1.35" />
    <circle cx="8" cy="13.5" r="1.35" />
    <circle cx="13.5" cy="13.5" r="1.35" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="8.8" cy="8.8" r="5.6" />
    <line x1="13" y1="13" x2="17" y2="17" />
  </svg>
);

const CloudShellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2.2" y="3.5" width="15.6" height="13" rx="1.6" />
    <polyline points="5.8 7.5 8.8 10.2 5.8 12.9" />
    <line x1="10.4" y1="12.9" x2="14.2" y2="12.9" />
  </svg>
);

const MobileAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5.4" y="2.4" width="9.2" height="15.2" rx="1.6" />
    <line x1="8.6" y1="14.8" x2="11.4" y2="14.8" />
  </svg>
);

const MoonIcon = () => (
  <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16.2 12.4A6.8 6.8 0 0 1 7.6 3.8a6.8 6.8 0 1 0 8.6 8.6z" />
  </svg>
);

const BellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14.8 13.5H5.2c1-1.2 1.4-2.5 1.4-4.7a3.4 3.4 0 0 1 6.8 0c0 2.2.4 3.5 1.4 4.7z" />
    <path d="M8.5 15.7a1.7 1.7 0 0 0 3 0" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="10" cy="10" r="2.7" />
    <path d="M10 2.6v1.8M10 15.6v1.8M2.6 10h1.8M15.6 10h1.8M4.8 4.8l1.3 1.3M13.9 13.9l1.3 1.3M15.2 4.8l-1.3 1.3M6.1 13.9l-1.3 1.3" />
  </svg>
);

const HelpQuestionIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.4 7.3a2.7 2.7 0 1 1 4.1 2.3c-.9.6-1.5 1.1-1.5 2.2v.4" />
    <circle cx="10" cy="15.3" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

const SEARCH_QUICK_ITEMS = [
  { label: 'Active users', category: 'Users', path: '/users/active' },
  { label: 'Billing accounts', category: 'Billing', path: '/billing/accounts' },
  { label: 'Bills & payments', category: 'Billing', path: '/billing/bills' },
  { label: 'Licenses', category: 'Billing', path: '/billing/licenses' },
  { label: 'Active teams & groups', category: 'Teams & groups', path: '/groups/active' },
  { label: 'Service health', category: 'Health', path: '/health/service' },
  { label: 'Message center', category: 'Health', path: '/health/messages' },
  { label: 'Org settings', category: 'Settings', path: '/settings/org' },
  { label: 'Domains', category: 'Settings', path: '/settings/domains' },
  { label: 'Guided setup', category: 'Setup', path: '/setup' },
];

const APP_LAUNCHER_APPS = [
  { name: 'Admin', icon: '/ms-portal/icons/m365/admin.svg', path: '/dashboard' },
  { name: 'Microsoft 365 Copilot', icon: '/ms-portal/icons/m365/copilot.svg', path: '/copilot/overview' },
  { name: 'Outlook', icon: '/ms-portal/icons/m365/outlook.svg', path: '/admin-centers/exchange' },
  { name: 'OneDrive', icon: '/ms-portal/icons/m365/onedrive.svg', path: '/admin-centers/sharepoint' },
  { name: 'Teams', icon: '/ms-portal/icons/m365/teams.svg', path: '/admin-centers/teams' },
  { name: 'SharePoint', icon: '/ms-portal/icons/m365/sharepoint.svg', path: '/admin-centers/sharepoint' },
  { name: 'Word', icon: '/ms-portal/icons/m365/word.svg', path: '/apps/integrated' },
  { name: 'Excel', icon: '/ms-portal/icons/m365/excel.svg', path: '/apps/integrated' },
  { name: 'PowerPoint', icon: '/ms-portal/icons/m365/powerpoint.svg', path: '/apps/integrated' },
  { name: 'OneNote', icon: '/ms-portal/icons/m365/onenote.svg', path: '/apps/integrated' },
  { name: 'Viva', icon: '/ms-portal/icons/m365/viva.svg', path: '/admin-centers/all' },
  { name: 'Bookings', icon: '/ms-portal/icons/m365/bookings.svg', path: '/admin-centers/all' },
];

function computeInitials(name = '', email = '') {
  const source = String(name || email.split('@')[0] || 'U').trim();
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Header({ user }) {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  const [openMenu, setOpenMenu] = useState(null); // 'launcher' | 'notifications' | 'tenant' | 'settings' | 'user' | null
  const [searchVal, setSearchVal] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);

  const isSupportAdmin = Boolean(user?.isSupportAdmin || user?.role === 'support');
  const accountEmail = (user?.email || '').trim();
  const accountName =
    (user?.displayName || user?.name || '').trim() ||
    (accountEmail ? accountEmail.split('@')[0] : 'User');
  const accountInitials = computeInitials(accountName, accountEmail);

  const notifications = [
    {
      id: 1,
      title: 'Baseline security mode: 33 settings need attention',
      body: 'Review recommended baseline security settings for Halal Food Foundation.',
      time: 'Today',
      type: 'warning',
      path: '/admin-centers/security',
    },
  ];

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-header-menu]')) {
        setOpenMenu(null);
      }
      if (!e.target.closest('.o365-search-wrap')) {
        setSearchFocused(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setSearchFocused(false);
      }
      if (e.altKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  const handleLogout = () => {
    notifyPresenceLogout();
    localStorage.removeItem('ms_admin_auth');
    navigate('/login');
  };

  const handleToggleDarkMode = () => {
    const dash = document.querySelector('.m365-dashboard');
    if (dash) {
      dash.classList.toggle('m365-dashboard--dark');
    }
  };

  const filteredSearch = searchVal.trim()
    ? SEARCH_QUICK_ITEMS.filter(
        (item) =>
          item.label.toLowerCase().includes(searchVal.trim().toLowerCase()) ||
          item.category.toLowerCase().includes(searchVal.trim().toLowerCase())
      )
    : [];

  return (
    <header className="ms-header" id="O365_NavHeader" role="banner">
      {/* Left Region: App Launcher + Brand Title */}
      <div className="o365-header-left">
        <div className="header-icon-wrapper" data-header-menu="launcher">
          <button
            type="button"
            id="O365_MainLink_NavMenu"
            className={`o365-nav-btn${openMenu === 'launcher' ? ' is-open' : ''}`}
            onClick={() => toggleMenu('launcher')}
            aria-label="App launcher"
            aria-haspopup="dialog"
            aria-expanded={openMenu === 'launcher'}
            title="App launcher"
          >
            <WaffleIcon />
          </button>

          {openMenu === 'launcher' && (
            <div className="header-dropdown o365-launcher-dropdown" role="dialog" aria-label="Apps">
              <div className="o365-launcher-top">
                <a
                  href="/ms-portal/dashboard"
                  className="o365-launcher-m365-link"
                  onClick={(e) => {
                    e.preventDefault();
                    setOpenMenu(null);
                    navigate('/dashboard');
                  }}
                >
                  <span>Microsoft 365</span>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </a>
              </div>
              <div className="o365-launcher-header">Apps</div>
              <div className="o365-launcher-grid">
                {APP_LAUNCHER_APPS.map((app) => (
                  <button
                    key={app.name}
                    type="button"
                    className="o365-launcher-tile"
                    onClick={() => {
                      setOpenMenu(null);
                      navigate(app.path);
                    }}
                  >
                    <img
                      src={app.icon}
                      alt=""
                      width="24"
                      height="24"
                      className="o365-launcher-icon"
                      aria-hidden="true"
                    />
                    <span className="o365-launcher-name">{app.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <a
          id="O365_AppName"
          href="/ms-portal/dashboard"
          className="o365-brand-link"
          onClick={(e) => {
            e.preventDefault();
            navigate('/dashboard');
          }}
        >
          Microsoft 365 admin center
        </a>
      </div>

      {/* Center Region: Search Box */}
      <div className="o365-search-center">
        <div className="o365-search-wrap">
          <form
            className={`o365-search-box${searchFocused ? ' is-focused' : ''}`}
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (filteredSearch.length > 0) {
                navigate(filteredSearch[0].path);
                setSearchVal('');
                setSearchFocused(false);
              }
            }}
          >
            <span className="o365-search-icon">
              <SearchIcon />
            </span>
            <input
              ref={searchInputRef}
              id="o365-global-search"
              name="search"
              type="text"
              className="o365-search-input"
              placeholder="Search"
              aria-label="Search box. Suggestions appear as you type"
              aria-keyshortcuts="Alt+S"
              autoComplete="off"
              value={searchVal}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchVal(e.target.value)}
            />
            {searchVal && (
              <button
                type="button"
                className="o365-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearchVal('');
                  searchInputRef.current?.focus();
                }}
              >
                ×
              </button>
            )}
          </form>

          {searchFocused && searchVal.trim().length > 0 && (
            <div className="o365-search-suggestions" role="menu">
              {filteredSearch.length > 0 ? (
                filteredSearch.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    role="menuitem"
                    className="o365-search-suggestion-item"
                    onClick={() => {
                      navigate(item.path);
                      setSearchVal('');
                      setSearchFocused(false);
                    }}
                  >
                    <span className="o365-suggestion-label">{item.label}</span>
                    <span className="o365-suggestion-cat">{item.category}</span>
                  </button>
                ))
              ) : (
                <div className="o365-search-empty">No matching pages for &ldquo;{searchVal}&rdquo;</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Utility Region (Exact M365 Order) */}
      <div className="o365-header-right">
        {/* 1. Cloud Shell */}
        <button
          type="button"
          className="o365-nav-btn"
          title="Cloud Shell"
          aria-label="Cloud Shell"
        >
          <CloudShellIcon />
        </button>

        {/* 2. Microsoft 365 Admin app */}
        <button
          type="button"
          className="o365-nav-btn"
          title="Microsoft 365 Admin app"
          aria-label="Microsoft 365 Admin app"
        >
          <MobileAppIcon />
        </button>

        {/* 3. Switch to Dark Mode */}
        <button
          type="button"
          className="o365-nav-btn"
          title="Switch to Dark Mode"
          aria-label="Switch to Dark Mode"
          onClick={handleToggleDarkMode}
        >
          <MoonIcon />
        </button>

        {/* 4. Notifications (with red "1" unread badge) */}
        <div className="header-icon-wrapper" data-header-menu="notifications">
          <button
            type="button"
            className={`o365-nav-btn${openMenu === 'notifications' ? ' is-open' : ''}`}
            onClick={() => toggleMenu('notifications')}
            title={unreadCount > 0 ? `Notifications, ${unreadCount} unread items` : 'Notifications'}
            aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread items` : 'Notifications'}
            aria-expanded={openMenu === 'notifications'}
          >
            <BellIcon />
            {unreadCount > 0 && <span className="o365-notif-badge">{unreadCount}</span>}
          </button>

          {openMenu === 'notifications' && (
            <div className="header-dropdown notif-dropdown">
              <div className="dropdown-header">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ fontSize: 12 }}
                    onClick={() => setUnreadCount(0)}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="notif-item"
                  onClick={() => {
                    setUnreadCount(0);
                    setOpenMenu(null);
                    navigate(n.path);
                  }}
                >
                  <div className={`notif-dot ${n.type}`} />
                  <div>
                    <div className="notif-title">{n.title}</div>
                    <div className="notif-body">{n.body}</div>
                    <div className="notif-time">{n.time}</div>
                  </div>
                </div>
              ))}
              <div className="dropdown-footer">
                <a
                  href="/ms-portal/health/messages"
                  onClick={(e) => {
                    e.preventDefault();
                    setOpenMenu(null);
                    navigate('/health/messages');
                  }}
                >
                  View all notifications
                </a>
              </div>
            </div>
          )}
        </div>

        {/* 5. Current Tenant ("Halal Food Foundation" — between Notifications and Settings) */}
        <div className="header-icon-wrapper" data-header-menu="tenant">
          <button
            type="button"
            id="TenantSwitcher"
            className={`o365-tenant-btn${openMenu === 'tenant' ? ' is-open' : ''}`}
            title="Current Tenant"
            aria-label="Current Tenant"
            aria-expanded={openMenu === 'tenant'}
            onClick={() => toggleMenu('tenant')}
          >
            <span className="o365-tenant-name">Halal Food Foundation</span>
          </button>

          {openMenu === 'tenant' && (
            <div className="header-dropdown o365-tenant-dropdown">
              <div className="dropdown-header">
                <span>Current tenant</span>
              </div>
              <div className="o365-tenant-card">
                <div className="o365-tenant-card-name">Halal Food Foundation</div>
                <div className="o365-tenant-card-domain">halalfood2021.onmicrosoft.com</div>
              </div>
              <div className="dropdown-footer">
                <a
                  href="/ms-portal/settings/org"
                  onClick={(e) => {
                    e.preventDefault();
                    setOpenMenu(null);
                    navigate('/settings/org');
                  }}
                >
                  Manage organization profile
                </a>
              </div>
            </div>
          )}
        </div>

        {/* 6. Settings */}
        <div className="header-icon-wrapper" data-header-menu="settings">
          <button
            type="button"
            className={`o365-nav-btn${openMenu === 'settings' ? ' is-open' : ''}`}
            title="Settings"
            aria-label="Settings"
            aria-expanded={openMenu === 'settings'}
            onClick={() => toggleMenu('settings')}
          >
            <SettingsIcon />
          </button>

          {openMenu === 'settings' && (
            <div className="header-dropdown o365-settings-dropdown">
              <div className="dropdown-header">
                <span>Settings</span>
              </div>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setOpenMenu(null);
                  navigate('/settings/org');
                }}
              >
                Org settings
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setOpenMenu(null);
                  navigate('/settings/domains');
                }}
              >
                Domains
              </button>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  setOpenMenu(null);
                  handleToggleDarkMode();
                }}
              >
                Toggle dark mode
              </button>
            </div>
          )}
        </div>

        {/* 7. Help */}
        <button
          type="button"
          className="o365-nav-btn"
          title="Help"
          aria-label="Help"
          onClick={() => navigate('/support/contact')}
        >
          <HelpQuestionIcon />
        </button>

        {/* 8. Account Manager ("MO") */}
        <div className="header-icon-wrapper" data-header-menu="user">
          <button
            type="button"
            id="mectrl_main_trigger"
            className={`o365-nav-btn o365-account-btn${openMenu === 'user' ? ' is-open' : ''}`}
            onClick={() => toggleMenu('user')}
            title={`Account manager for ${accountName}`}
            aria-label={`Account manager for ${accountName}`}
            aria-expanded={openMenu === 'user'}
          >
            <span className="o365-avatar-circle">{accountInitials}</span>
          </button>

          {openMenu === 'user' && (
            <div className="header-dropdown user-dropdown">
              <div className="user-dropdown-header">
                <span>Halal Food Foundation</span>
                <button type="button" className="user-dropdown-signout" onClick={handleLogout}>
                  Sign out
                </button>
              </div>

              <div className="user-dropdown-body">
                <div className="user-profile-circle">{accountInitials}</div>
                <div className="user-details-main">
                  <div className="user-details-name">{accountName}</div>
                  <div className="user-details-email">{accountEmail}</div>

                  <div className="user-details-links">
                    <a
                      href="/ms-portal/profile"
                      className="user-link-item"
                      onClick={(e) => {
                        e.preventDefault();
                        setOpenMenu(null);
                        navigate('/profile');
                      }}
                    >
                      View account
                    </a>
                    <div className="user-details-actions">
                      <a
                        href="/ms-portal/profile"
                        className="user-link-item"
                        onClick={(e) => {
                          e.preventDefault();
                          setOpenMenu(null);
                          navigate('/profile');
                        }}
                      >
                        My Microsoft 365 profile
                      </a>
                      <button type="button" className="user-dots-btn" aria-label="More account options">
                        ···
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {isSupportAdmin && (
                <div style={{ padding: '8px 24px', borderTop: '1px solid #edebe9', borderBottom: '1px solid #edebe9' }}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/administrator');
                      setOpenMenu(null);
                    }}
                    style={{
                      color: '#0f6cbd',
                      fontSize: 13,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 0',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                    Administrator Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/admin/tickets');
                      setOpenMenu(null);
                    }}
                    style={{
                      color: '#0f6cbd',
                      fontSize: 13,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 0',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    Admin Ticket Support
                  </button>
                </div>
              )}

              <div className="user-dropdown-footer">
                <button type="button" onClick={handleLogout} className="user-footer-btn">
                  <div className="footer-icon-circle">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                      <line x1="16" y1="18" x2="19" y2="18" strokeWidth="2" />
                      <line x1="17.5" y1="16.5" x2="17.5" y2="19.5" strokeWidth="2" />
                    </svg>
                  </div>
                  <span>Sign in with a different account</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
