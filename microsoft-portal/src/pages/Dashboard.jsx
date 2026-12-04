import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AddUserModal from '../components/AddUserModal';
import './Dashboard.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const TRAINING_ITEMS = [
  {
    id: 'admins',
    title: 'Training for admins',
    desc: 'Microsoft 365 tutorials and videos',
    iconUrl:
      '/ms-portal/images/dashboard/card-1.svg',
    fallbackType: 'admins',
    path: '/support/help',
  },
  {
    id: 'guides',
    title: 'Advanced deployment guides & assistance',
    desc: 'Guides, automated tools, and optional FastTrack assistance for eligible customers',
    iconUrl:
      '/ms-portal/images/dashboard/card-2.svg',
    fallbackType: 'guides',
    path: '/setup',
  },
  {
    id: 'users',
    title: 'Training for users',
    desc: 'Learn to use Microsoft 365 and the Microsoft 365 apps',
    iconUrl:
      '/ms-portal/images/dashboard/card-3.svg',
    fallbackType: 'users',
    path: '/support/help',
  },
];

function StatusCheckIcon() {
  return (
    <svg className="m365-status-svg" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#107c10" />
      <path
        d="M6.2 10.3L8.8 12.9L14 7.5"
        stroke="#ffffff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatusInfoIcon() {
  return (
    <svg className="m365-status-svg" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#0f6cbd" />
      <circle cx="10" cy="6.2" r="1.15" fill="#ffffff" />
      <rect x="9.1" y="8.8" width="1.8" height="5.6" rx="0.9" fill="#ffffff" />
    </svg>
  );
}

function MoreDotsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <circle cx="4.5" cy="10" r="1.5" />
      <circle cx="10" cy="10" r="1.5" />
      <circle cx="15.5" cy="10" r="1.5" />
    </svg>
  );
}

function CopilotFallbackIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="m365-cp-a" x1="2" y1="4" x2="14" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00b4ff" />
          <stop offset="55%" stopColor="#2b7cf6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id="m365-cp-b" x1="10" y1="3" x2="22" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="50%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <path
        d="M5.5 6.8C6.3 4.8 8.3 3.5 10.6 3.5h1.1c2.1 0 3.7 1.6 3.5 3.7l-.9 8.8c-.2 2.2-2.1 3.9-4.3 3.9H6.2c-2.2 0-3.8-2-3.2-4.1l2.5-9z"
        fill="url(#m365-cp-a)"
      />
      <path
        d="M12.3 5.4c.4-1.2 1.6-1.9 2.9-1.9h2.2c2 0 3.6 1.5 3.9 3.5l1.1 7.8c.3 2.3-1.5 4.4-3.8 4.4h-3.8c-2.2 0-3.8-2-3.3-4.1l.8-9.7z"
        fill="url(#m365-cp-b)"
        opacity="0.92"
      />
    </svg>
  );
}

function TrainingFallbackIcon({ type }) {
  if (type === 'admins') {
    return (
      <div className="m365-training-fallback m365-training-fallback--teal">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="3.5" />
          <polygon points="16 11 22 14.5 16 18 16 11" fill="currentColor" stroke="none" />
        </svg>
      </div>
    );
  }
  if (type === 'guides') {
    return (
      <div className="m365-training-fallback m365-training-fallback--purple">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      </div>
    );
  }
  return (
    <div className="m365-training-fallback m365-training-fallback--blue">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M9 3v4h6V3" />
        <circle cx="12" cy="13.5" r="2.8" />
        <path d="M8.5 19c.7-1.6 2-2.5 3.5-2.5s2.8.9 3.5 2.5" />
      </svg>
    </div>
  );
}

const HERO_ROTATING_WORDS = ['Included', 'Compliant', 'Secure'];

const DEFAULT_HIDDEN_CARDS = ['security', 'apps', 'billing', 'teams', 'threats'];

const DASHBOARD_CARD_OPTIONS = [
  { id: 'users', label: 'User management' },
  { id: 'training', label: 'Training, guides, & assistance' },
  { id: 'security', label: 'Security' },
  { id: 'apps', label: 'Microsoft 365 apps' },
  { id: 'billing', label: 'Billing' },
  { id: 'teams', label: 'Microsoft Teams' },
  { id: 'threats', label: 'Threats and antivirus' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const dashboardRef = useRef(null);

  const [newDashboard, setNewDashboard] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [showHeroBanner, setShowHeroBanner] = useState(true);
  const [heroWordIdx, setHeroWordIdx] = useState(0);
  const [hiddenCards, setHiddenCards] = useState(DEFAULT_HIDDEN_CARDS);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const currentAuth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
  const isAdmin = Boolean(currentAuth?.isAdmin ?? currentAuth?.role === 'admin');
  const handleOpenAddUser = () => {
    if (!isAdmin) {
      window.alert('Access denied. Administrator role is required to add users.');
      return;
    }
    setAddUserOpen(true);
  };
  const [hoveredAppsSeries, setHoveredAppsSeries] = useState(null);
  const [hoveredSecSeries, setHoveredSecSeries] = useState(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotImgError, setCopilotImgError] = useState(false);
  const [failedTrainingIcons, setFailedTrainingIcons] = useState({});
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroWordIdx((prev) => (prev + 1) % HERO_ROTATING_WORDS.length);
    }, 3600);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('[data-menu-root]')) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setCopilotOpen(false);
        setCustomizeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!statusNotice) return;
    const t = setTimeout(() => setStatusNotice(''), 3200);
    return () => clearTimeout(t);
  }, [statusNotice]);

  const toggleMenu = (key) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const removeCard = (cardId) => {
    setHiddenCards((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]));
    setOpenMenu(null);
    setStatusNotice('Card removed. Use More actions > Customize dashboard to restore.');
  };

  const toggleCardVisibility = (cardId) => {
    setHiddenCards((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const restoreDefaultCards = () => {
    setHiddenCards(DEFAULT_HIDDEN_CARDS);
    setShowHeroBanner(true);
    setOpenMenu(null);
    setCustomizeOpen(false);
    setStatusNotice('Dashboard restored to default view.');
  };

  const isVisible = (cardId) => !hiddenCards.includes(cardId);
  const currentHeroWord = HERO_ROTATING_WORDS[heroWordIdx];

  return (
    <div
      ref={dashboardRef}
      className={`m365-dashboard${darkMode ? ' m365-dashboard--dark' : ''}`}
    >
      {/* Floating top-right Copilot button */}
      <div className="m365-copilot-float" data-menu-root="copilot">
        <button
          type="button"
          className="m365-copilot-btn"
          title="Copilot"
          aria-label="Copilot"
          aria-expanded={copilotOpen}
          onClick={() => setCopilotOpen((v) => !v)}
        >
          {copilotImgError ? (
            <CopilotFallbackIcon />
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

        {copilotOpen && (
          <div className="m365-copilot-popover" role="dialog" aria-label="Microsoft 365 Copilot">
            <div className="m365-copilot-popover-header">
              <span>Microsoft 365 Copilot</span>
              <button
                type="button"
                className="m365-popover-close"
                aria-label="Close"
                onClick={() => setCopilotOpen(false)}
              >
                ×
              </button>
            </div>
            <p className="m365-copilot-popover-text">
              Ask Copilot to help manage users, check security posture, or review billing for Halal Food Foundation.
            </p>
            <div className="m365-copilot-quick-prompts">
              <button type="button" onClick={() => { setCopilotOpen(false); navigate('/admin-centers/security'); }}>
                Summarize my 33 security settings at risk
              </button>
              <button type="button" onClick={() => { setCopilotOpen(false); navigate('/users/active'); }}>
                Show users who haven&apos;t installed Microsoft 365 apps
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top row: Try the new dashboard toggle */}
      <div className="m365-new-dash-bar">
        <button
          type="button"
          role="switch"
          aria-checked={newDashboard}
          aria-label="Try the new dashboard"
          className={`m365-toggle-switch${newDashboard ? ' is-on' : ''}`}
          onClick={() => setNewDashboard((v) => !v)}
        >
          <span className="m365-toggle-thumb" />
        </button>
        <span
          className="m365-toggle-text"
          onClick={() => setNewDashboard((v) => !v)}
        >
          Try the new dashboard
        </span>
      </div>

      {/* Sticky Command Bar */}
      <div className="m365-cmd-sticky-wrap">
        <div className="m365-command-bar" role="toolbar" aria-label="Dashboard actions">
          {/* Dashboard view dropdown */}
          <div className="m365-menu-anchor" data-menu-root="view">
            <button
              type="button"
              className={`m365-cmd-btn m365-cmd-view-btn${openMenu === 'view' ? ' is-open' : ''}`}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'view'}
              onClick={() => toggleMenu('view')}
            >
              <svg className="m365-cmd-icon" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                <rect x="2.5" y="3" width="15" height="14" rx="1.8" />
                <line x1="2.5" y1="8.5" x2="17.5" y2="8.5" />
                <line x1="9.5" y1="8.5" x2="9.5" y2="17" />
              </svg>
              <span>Dashboard view</span>
              <svg className="m365-cmd-chevron" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <polyline points="4 6 8 10 12 6" />
              </svg>
            </button>

            {openMenu === 'view' && (
              <div className="m365-dropdown-menu" role="menu">
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked="true"
                  className="m365-dropdown-item"
                  onClick={() => setOpenMenu(null)}
                >
                  <svg className="m365-menu-icon" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <rect x="2.5" y="3" width="15" height="14" rx="1.8" />
                    <line x1="2.5" y1="8.5" x2="17.5" y2="8.5" />
                    <line x1="9.5" y1="8.5" x2="9.5" y2="17" />
                  </svg>
                  <span>Dashboard view</span>
                  <span className="m365-menu-check m365-menu-check--end" aria-hidden="true">✓</span>
                </button>
              </div>
            )}
          </div>

          <span className="m365-cmd-divider" aria-hidden="true" />

          {/* Quick action buttons */}
          <button
            type="button"
            className="m365-cmd-btn"
            disabled={!isAdmin}
            title={!isAdmin ? 'Administrator role required' : undefined}
            onClick={handleOpenAddUser}
          >
            <svg className="m365-cmd-icon" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
              <circle cx="8" cy="6.2" r="3" />
              <path d="M2.8 16c0-2.6 2.3-4.3 5.2-4.3 1.4 0 2.6.4 3.5 1.1" strokeLinecap="round" />
              <line x1="15" y1="11.5" x2="15" y2="16.5" strokeLinecap="round" />
              <line x1="12.5" y1="14" x2="17.5" y2="14" strokeLinecap="round" />
            </svg>
            <span>Add user</span>
          </button>

          <button
            type="button"
            className="m365-cmd-btn"
            title="Reset password - select one or more users and reset all their passwords"
            onClick={() => navigate('/users/active')}
          >
            <svg className="m365-cmd-icon" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
              <circle cx="12.5" cy="7.5" r="3.8" />
              <path d="M9.8 10.2L3.5 16.5M5.5 14.5l1.8 1.8M7.5 12.5l1.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Reset password</span>
          </button>

          <button
            type="button"
            className="m365-cmd-btn"
            onClick={() => navigate('/groups/active')}
          >
            <svg className="m365-cmd-icon" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
              <circle cx="7.5" cy="6.5" r="2.7" />
              <path d="M2.5 15.8c0-2.3 2.1-3.9 5-3.9 2.9 0 5 1.6 5 3.9" strokeLinecap="round" />
              <circle cx="13.5" cy="7.2" r="2" />
              <path d="M13.5 11.4c1.9.1 3.6 1.2 3.8 3.2" strokeLinecap="round" />
            </svg>
            <span>Add team</span>
          </button>

          {/* More actions menu */}
          <div className="m365-menu-anchor" data-menu-root="cmd-more">
            <button
              type="button"
              className={`m365-cmd-icon-only${openMenu === 'cmd-more' ? ' is-open' : ''}`}
              aria-label="More actions"
              title="More actions"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'cmd-more'}
              onClick={() => toggleMenu('cmd-more')}
            >
              <MoreDotsIcon />
            </button>

            {openMenu === 'cmd-more' && (
              <div className="m365-dropdown-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="m365-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    setCustomizeOpen(true);
                  }}
                >
                  <svg className="m365-menu-icon" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <rect x="2.5" y="3" width="6" height="6" rx="1" />
                    <rect x="11.5" y="3" width="6" height="6" rx="1" />
                    <rect x="2.5" y="11" width="6" height="6" rx="1" />
                    <line x1="14.5" y1="11.5" x2="14.5" y2="16.5" strokeLinecap="round" />
                    <line x1="12" y1="14" x2="17" y2="14" strokeLinecap="round" />
                  </svg>
                  <span>Customize dashboard</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="m365-dropdown-item"
                  onClick={() => {
                    setDarkMode((v) => !v);
                    setOpenMenu(null);
                  }}
                >
                  <svg className="m365-menu-icon" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                    <path d="M16.2 12.6A6.8 6.8 0 0 1 7.4 3.8a6.8 6.8 0 1 0 8.8 8.8z" strokeLinejoin="round" />
                  </svg>
                  <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="m365-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/health/messages');
                  }}
                >
                  <svg className="m365-menu-icon" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10 2.8l1.7 4.1 4.1 1.7-4.1 1.7L10 14.4l-1.7-4.1-4.1-1.7 4.1-1.7L10 2.8z" />
                    <path d="M15.6 12.6l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7.7-1.6z" />
                  </svg>
                  <span>What&apos;s new?</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {statusNotice && (
        <div className="m365-toast" role="status">
          <span>{statusNotice}</span>
          {!showHeroBanner && (
            <button type="button" className="m365-toast-link" onClick={restoreDefaultCards}>
              Restore default
            </button>
          )}
        </div>
      )}

      {/* NEW Copilot Quick Start Guide Hero Banner (Transparent directly on #fafafa canvas) */}
      {showHeroBanner && (
        <section className="m365-copilot-hero" aria-label="Copilot is the UI for AI">
          <div className="m365-hero-more" data-menu-root="hero-more">
            <button
              type="button"
              className="m365-more-dots-btn"
              aria-label="More actions"
              title="More actions"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'hero-more'}
              onClick={() => toggleMenu('hero-more')}
            >
              <MoreDotsIcon />
            </button>
            {openMenu === 'hero-more' && (
              <div className="m365-dropdown-menu m365-dropdown-menu--right" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="m365-dropdown-item"
                  onClick={() => {
                    setShowHeroBanner(false);
                    setOpenMenu(null);
                    setStatusNotice('Banner dismissed.');
                  }}
                >
                  <span>Dismiss</span>
                </button>
              </div>
            )}
          </div>

          <div className="m365-copilot-hero-media">
            <img
              src="/ms-portal/bannerimage.png"
              alt="Admin Center dashboard illustration"
              className="m365-copilot-hero-img"
            />
          </div>

          <div className="m365-copilot-hero-body">
            <div className="m365-hero-eyebrow-wrap" aria-live="polite">
              <span key={currentHeroWord} className="m365-hero-eyebrow">
                {currentHeroWord}
              </span>
            </div>
            <h1 className="m365-hero-title">Copilot is the UI for AI</h1>
            <p className="m365-hero-desc">
              The Microsoft Copilot app is your starting place for AI at work—featuring secure,
              enterprise-ready Copilot Chat, quick access to agents, the Agent Store, Copilot Pages
              and more. It&apos;s included with Microsoft 365 at no extra cost, helping your team
              work smarter and faster with the tools they already use.
            </p>
            <div className="m365-hero-cta-wrap">
              <button
                type="button"
                className="m365-btn-primary m365-hero-cta"
                onClick={() => navigate('/copilot/overview')}
              >
                Tell me more
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Essentials Section */}
      <section className="m365-essentials-section" aria-label="Microsoft 365 dashboard">
        <h2 className="m365-section-heading">Essentials</h2>

        <div className="m365-masonry-grid">
          {/* LEFT COLUMN: User management -> Security -> Billing -> Microsoft Teams */}
          <div className="m365-masonry-col">
            {/* Default Live Card 1 (Left): User management */}
            {isVisible('users') && (
              <article className="m365-card m365-card--essentials" aria-label="User management">
                <div className="m365-card-header">
                  <a
                    href="#/users"
                    className="m365-card-title-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/users/active');
                    }}
                  >
                    User management
                  </a>
                  <div className="m365-menu-anchor" data-menu-root="card-users">
                    <button
                      type="button"
                      className="m365-more-dots-btn"
                      aria-label="More actions User management"
                      onClick={() => toggleMenu('card-users')}
                    >
                      <MoreDotsIcon />
                    </button>
                    {openMenu === 'card-users' && (
                      <div className="m365-dropdown-menu m365-dropdown-menu--right" role="menu">
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => removeCard('users')}>
                          <span>Remove</span>
                        </button>
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => setOpenMenu(null)}>
                          <span>Move Control</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="m365-card-big-heading m365-card-big-heading--users">User management</h3>
                <p className="m365-card-body-text">
                  Add, edit, and remove user accounts, and reset passwords.
                </p>

                <div className="m365-card-footer">
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    disabled={!isAdmin}
                    title={!isAdmin ? 'Administrator role required' : undefined}
                    onClick={handleOpenAddUser}
                  >
                    Add user
                  </button>
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/users/active')}
                  >
                    Edit a user
                  </button>
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/users/active')}
                  >
                    Reset password
                  </button>
                  <div className="m365-menu-anchor" data-menu-root="users-footer-more">
                    <button
                      type="button"
                      className="m365-footer-chevron-btn"
                      aria-label="Show menu"
                      title="Show menu"
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'users-footer-more'}
                      onClick={() => toggleMenu('users-footer-more')}
                    >
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="4 6 8 10 12 6" />
                      </svg>
                    </button>
                    {openMenu === 'users-footer-more' && (
                      <div className="m365-dropdown-menu" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className="m365-dropdown-item"
                          onClick={() => {
                            setOpenMenu(null);
                            navigate('/users/deleted');
                          }}
                        >
                          <span>Delete user</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )}

            {/* Optional Card: Security */}
            {isVisible('security') && (
              <article className="m365-card m365-card--row1" aria-label="Security">
                <h3 className="m365-security-heading">Security</h3>

                <div className="m365-security-subrow">
                  <span className="m365-security-mode">Baseline security mode</span>
                  <span className="m365-needs-action-badge">Needs action</span>
                </div>

                <div className="m365-security-risk-title">33 settings at risk</div>

                <div className="m365-security-progress-block">
                  <div className="m365-security-progress-labels">
                    <span>33 of 38 settings need attention</span>
                    <span>38</span>
                  </div>

                  <div className="m365-security-bar" role="img" aria-label="33 at risk, 0 in review, 5 meet standards out of 38">
                    <div
                      className={`m365-security-seg m365-security-seg--risk${hoveredSecSeries === 'standards' ? ' is-dimmed' : ''}`}
                      style={{ width: `${(33 / 38) * 100}%` }}
                      title="At risk: 33"
                      onMouseEnter={() => setHoveredSecSeries('risk')}
                      onMouseLeave={() => setHoveredSecSeries(null)}
                    />
                    <div
                      className={`m365-security-seg m365-security-seg--standards${hoveredSecSeries === 'risk' ? ' is-dimmed' : ''}`}
                      style={{ width: `${(5 / 38) * 100}%` }}
                      title="Meet standards: 5"
                      onMouseEnter={() => setHoveredSecSeries('standards')}
                      onMouseLeave={() => setHoveredSecSeries(null)}
                    />
                  </div>

                  <div className="m365-security-legend">
                    <span
                      className="m365-legend-item"
                      onMouseEnter={() => setHoveredSecSeries('risk')}
                      onMouseLeave={() => setHoveredSecSeries(null)}
                    >
                      <span className="m365-legend-swatch m365-swatch-risk" />
                      <span>At risk: 33</span>
                    </span>
                    <span className="m365-legend-item">
                      <span className="m365-legend-swatch m365-swatch-review" />
                      <span>In review: 0</span>
                    </span>
                    <span
                      className="m365-legend-item"
                      onMouseEnter={() => setHoveredSecSeries('standards')}
                      onMouseLeave={() => setHoveredSecSeries(null)}
                    >
                      <span className="m365-legend-swatch m365-swatch-standards" />
                      <span>Meet standards: 5</span>
                    </span>
                  </div>
                </div>

                <div className="m365-card-footer m365-card-footer--security">
                  <button
                    type="button"
                    className="m365-btn-primary"
                    onClick={() => navigate('/admin-centers/security')}
                  >
                    Review security settings
                  </button>
                </div>
              </article>
            )}

            {/* Card 3: Billing */}
            {isVisible('billing') && (
              <article className="m365-card m365-card--row2" aria-label="Billing">
                <div className="m365-card-header">
                  <a
                    href="#/subscriptions"
                    className="m365-card-title-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/billing/products');
                    }}
                  >
                    Billing
                  </a>
                  <div className="m365-menu-anchor" data-menu-root="card-billing">
                    <button
                      type="button"
                      className="m365-more-dots-btn"
                      aria-label="More actions Billing"
                      onClick={() => toggleMenu('card-billing')}
                    >
                      <MoreDotsIcon />
                    </button>
                    {openMenu === 'card-billing' && (
                      <div className="m365-dropdown-menu m365-dropdown-menu--right" role="menu">
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => removeCard('billing')}>
                          <span>Remove</span>
                        </button>
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => setOpenMenu(null)}>
                          <span>Move Control</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="m365-billing-body">
                  <div className="m365-billing-label">Billing account view</div>
                  <div className="m365-billing-connected">
                    Details connected to:{' '}
                    <a
                      href="#/billing/accounts"
                      className="m365-inline-link"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/billing/accounts');
                      }}
                    >
                      Halal Food Authority
                    </a>{' '}
                    (MCA)
                  </div>
                  <button
                    type="button"
                    className="m365-text-link-btn"
                    onClick={() => navigate('/billing/accounts')}
                  >
                    Change billing account
                  </button>

                  <div className="m365-billing-due-label">Total due for this billing account</div>
                  <div className="m365-billing-due-value">£0.00</div>
                </div>

                <div className="m365-card-footer">
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/billing/bills')}
                  >
                    View invoices
                  </button>
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/billing/payment')}
                  >
                    View payment methods
                  </button>
                  <div className="m365-menu-anchor" data-menu-root="billing-footer-more">
                    <button
                      type="button"
                      className="m365-footer-more-btn"
                      aria-label="Show menu"
                      title="Show menu"
                      onClick={() => toggleMenu('billing-footer-more')}
                    >
                      <MoreDotsIcon />
                    </button>
                    {openMenu === 'billing-footer-more' && (
                      <div className="m365-dropdown-menu" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className="m365-dropdown-item"
                          onClick={() => {
                            setOpenMenu(null);
                            navigate('/billing/accounts');
                          }}
                        >
                          <span>Manage billing profiles</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )}

            {/* Card 5: Microsoft Teams */}
            {isVisible('teams') && (
              <article className="m365-card m365-card--teams" aria-label="Microsoft Teams">
                <div className="m365-card-header">
                  <a
                    href="#/admin-centers/teams"
                    className="m365-card-title-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/admin-centers/teams');
                    }}
                  >
                    Microsoft Teams
                  </a>
                  <div className="m365-menu-anchor" data-menu-root="card-teams">
                    <button
                      type="button"
                      className="m365-more-dots-btn"
                      aria-label="More actions Microsoft Teams"
                      onClick={() => toggleMenu('card-teams')}
                    >
                      <MoreDotsIcon />
                    </button>
                    {openMenu === 'card-teams' && (
                      <div className="m365-dropdown-menu m365-dropdown-menu--right" role="menu">
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => removeCard('teams')}>
                          <span>Remove</span>
                        </button>
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => setOpenMenu(null)}>
                          <span>Move Control</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="m365-card-big-heading">Support remote workers with Teams</h3>
                <p className="m365-card-body-text">
                  Learn how to manage Teams for remote work, with setup guidance, short videos, and tips.
                </p>

                <div className="m365-checklist" role="list">
                  <div className="m365-checklist-row" role="listitem">
                    <StatusCheckIcon />
                    <button
                      type="button"
                      className="m365-checklist-btn"
                      onClick={() => navigate('/admin-centers/teams')}
                    >
                      Teams is on for your organization
                    </button>
                  </div>
                  <div className="m365-checklist-row" role="listitem">
                    <StatusInfoIcon />
                    <button
                      type="button"
                      className="m365-checklist-btn"
                      onClick={() => navigate('/admin-centers/teams')}
                    >
                      Check setup status for new Teams users
                    </button>
                  </div>
                  <div className="m365-checklist-row" role="listitem">
                    <StatusCheckIcon />
                    <button
                      type="button"
                      className="m365-checklist-btn"
                      onClick={() => navigate('/admin-centers/teams')}
                    >
                      Guest access is on
                    </button>
                  </div>
                  <div className="m365-checklist-row" role="listitem">
                    <StatusInfoIcon />
                    <button
                      type="button"
                      className="m365-checklist-btn"
                      onClick={() => navigate('/admin-centers/teams')}
                    >
                      Try new Teams Premium for more personalized, intelligent and secure meetings
                    </button>
                  </div>
                </div>

                <div className="m365-card-footer">
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/admin-centers/teams')}
                  >
                    Manage Teams
                  </button>
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/admin-centers/teams')}
                  >
                    Learn more
                  </button>
                </div>
              </article>
            )}
          </div>

          {/* RIGHT COLUMN: Microsoft 365 apps -> User management -> Training -> Threats and antivirus */}
          <div className="m365-masonry-col">
            {/* Card 2: Microsoft 365 apps */}
            {isVisible('apps') && (
              <article className="m365-card m365-card--row1" aria-label="Microsoft 365 apps">
                <div className="m365-card-header">
                  <a
                    href="#/settings/apps"
                    className="m365-card-title-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/settings/apps');
                    }}
                  >
                    Microsoft 365 apps
                  </a>
                  <div className="m365-menu-anchor" data-menu-root="card-apps">
                    <button
                      type="button"
                      className="m365-more-dots-btn"
                      aria-label="More actions Microsoft 365 apps"
                      onClick={() => toggleMenu('card-apps')}
                    >
                      <MoreDotsIcon />
                    </button>
                    {openMenu === 'card-apps' && (
                      <div className="m365-dropdown-menu m365-dropdown-menu--right" role="menu">
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => removeCard('apps')}>
                          <span>Remove</span>
                        </button>
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => setOpenMenu(null)}>
                          <span>Move Control</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="m365-apps-kpi-row">
                  <h3 className="m365-apps-kpi-num">18 of 21</h3>
                  <span className="m365-apps-kpi-label">licensed users have installed the apps</span>
                </div>

                <div className="m365-apps-chart-block">
                  <div className="m365-apps-updated">Updated on November 22, 2026</div>

                  <div className="m365-apps-bar" role="img" aria-label="Installed 18, Not yet installed 3">
                    <div
                      className={`m365-apps-seg m365-apps-seg--installed${hoveredAppsSeries === 'not-installed' ? ' is-dimmed' : ''}`}
                      style={{ width: `${(18 / 21) * 100}%` }}
                      title="Installed: 18"
                      onMouseEnter={() => setHoveredAppsSeries('installed')}
                      onMouseLeave={() => setHoveredAppsSeries(null)}
                    />
                    <div
                      className={`m365-apps-seg m365-apps-seg--not${hoveredAppsSeries === 'installed' ? ' is-dimmed' : ''}`}
                      style={{ width: `${(3 / 21) * 100}%` }}
                      title="Not yet installed: 3"
                      onMouseEnter={() => setHoveredAppsSeries('not-installed')}
                      onMouseLeave={() => setHoveredAppsSeries(null)}
                    />
                  </div>

                  <div className="m365-apps-legend" role="group" aria-label="Legends">
                    <button
                      type="button"
                      className={`m365-apps-legend-btn${hoveredAppsSeries === 'not-installed' ? ' is-dimmed' : ''}`}
                      onMouseEnter={() => setHoveredAppsSeries('installed')}
                      onMouseLeave={() => setHoveredAppsSeries(null)}
                    >
                      <span className="m365-legend-swatch m365-swatch-installed" />
                      <span>Installed</span>
                    </button>
                    <button
                      type="button"
                      className={`m365-apps-legend-btn${hoveredAppsSeries === 'installed' ? ' is-dimmed' : ''}`}
                      onMouseEnter={() => setHoveredAppsSeries('not-installed')}
                      onMouseLeave={() => setHoveredAppsSeries(null)}
                    >
                      <span className="m365-legend-swatch m365-swatch-not-installed" />
                      <span>Not Yet Installed</span>
                    </button>
                  </div>
                </div>

                <div className="m365-card-footer">
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/settings/apps')}
                  >
                    Email install link
                  </button>
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/settings/apps')}
                  >
                    Install apps
                  </button>
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/settings/apps')}
                  >
                    Other install options
                  </button>
                </div>
              </article>
            )}

            {/* Default Live Card 2 (Right): Training, guides, & assistance */}
            {isVisible('training') && (
              <article className="m365-card m365-card--essentials" aria-label="Training, guides, & assistance">
                <div className="m365-card-header">
                  <a
                    href="#/support/help"
                    className="m365-card-title-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/support/help');
                    }}
                  >
                    Training, guides, &amp; assistance
                  </a>
                  <div className="m365-menu-anchor" data-menu-root="card-training">
                    <button
                      type="button"
                      className="m365-more-dots-btn"
                      aria-label="More actions Training & guides"
                      onClick={() => toggleMenu('card-training')}
                    >
                      <MoreDotsIcon />
                    </button>
                    {openMenu === 'card-training' && (
                      <div className="m365-dropdown-menu m365-dropdown-menu--right" role="menu">
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => removeCard('training')}>
                          <span>Remove</span>
                        </button>
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => setOpenMenu(null)}>
                          <span>Move Control</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="m365-training-list">
                  {TRAINING_ITEMS.map((item) => (
                    <div key={item.id} className="m365-training-row">
                      <div className="m365-training-icon-box">
                        {failedTrainingIcons[item.id] ? (
                          <TrainingFallbackIcon type={item.fallbackType} />
                        ) : (
                          <img
                            src={item.iconUrl}
                            alt={item.title}
                            width="62"
                            height="62"
                            className="m365-training-img"
                            onError={() =>
                              setFailedTrainingIcons((prev) => ({ ...prev, [item.id]: true }))
                            }
                          />
                        )}
                      </div>
                      <button
                        type="button"
                        className="m365-compound-btn"
                        onClick={() => navigate(item.path)}
                      >
                        <span className="m365-compound-title">{item.title}</span>
                        <span className="m365-compound-desc">{item.desc}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* Card 7: Threats and antivirus */}
            {isVisible('threats') && (
              <article className="m365-card" aria-label="Threats and antivirus">
                <div className="m365-card-header">
                  <a
                    href="#/activethreats"
                    className="m365-card-title-link"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/admin-centers/security');
                    }}
                  >
                    Threats and antivirus
                  </a>
                  <div className="m365-menu-anchor" data-menu-root="card-threats">
                    <button
                      type="button"
                      className="m365-more-dots-btn"
                      aria-label="More actions Threats and antivirus"
                      onClick={() => toggleMenu('card-threats')}
                    >
                      <MoreDotsIcon />
                    </button>
                    {openMenu === 'card-threats' && (
                      <div className="m365-dropdown-menu m365-dropdown-menu--right" role="menu">
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => removeCard('threats')}>
                          <span>Remove</span>
                        </button>
                        <button type="button" role="menuitem" className="m365-dropdown-item" onClick={() => setOpenMenu(null)}>
                          <span>Move Control</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3
                  className="m365-threats-heading"
                  title="Protect your devices with Microsoft Defender Antivirus"
                >
                  Protect your devices with Microsoft Defender Antivirus
                </h3>

                <div className="m365-threats-status-row">
                  <StatusCheckIcon />
                  <button
                    type="button"
                    className="m365-checklist-btn"
                    onClick={() => navigate('/admin-centers/security')}
                  >
                    No active threats detected
                  </button>
                </div>

                <div className="m365-card-footer m365-card-footer--threats">
                  <button
                    type="button"
                    className="m365-btn-secondary"
                    onClick={() => navigate('/admin-centers/security')}
                  >
                    View report
                  </button>
                </div>
              </article>
            )}
          </div>
        </div>
      </section>

      {/* Customize Dashboard Slide-over Drawer */}
      {customizeOpen && (
        <div
          className="m365-customize-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCustomizeOpen(false);
          }}
        >
          <div className="m365-customize-drawer" role="dialog" aria-label="Customize dashboard">
            <div className="m365-customize-header">
              <h2>Customize dashboard</h2>
              <button
                type="button"
                className="m365-popover-close"
                aria-label="Close"
                onClick={() => setCustomizeOpen(false)}
              >
                ×
              </button>
            </div>
            <p className="m365-customize-desc">
              Choose which cards and banners appear on your Microsoft 365 admin center Home page.
            </p>
            <div className="m365-customize-list">
              <label className="m365-customize-item">
                <input
                  type="checkbox"
                  checked={showHeroBanner}
                  onChange={(e) => setShowHeroBanner(e.target.checked)}
                />
                <span>Copilot Quick Start banner</span>
              </label>
              <div className="m365-customize-divider" />
              {DASHBOARD_CARD_OPTIONS.map((card) => (
                <label key={card.id} className="m365-customize-item">
                  <input
                    type="checkbox"
                    checked={isVisible(card.id)}
                    onChange={() => toggleCardVisibility(card.id)}
                  />
                  <span>{card.label}</span>
                </label>
              ))}
            </div>
            <div className="m365-customize-footer">
              <button
                type="button"
                className="m365-btn-primary"
                onClick={() => setCustomizeOpen(false)}
              >
                Done
              </button>
              <button
                type="button"
                className="m365-btn-secondary"
                onClick={restoreDefaultCards}
              >
                Reset to default
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exact Microsoft 365 Add a user slide-over wizard */}
      <AddUserModal
        isOpen={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onUserCreated={(u) =>
          setStatusNotice(`${u.name} (${u.username}) added to active users.`)
        }
      />

    </div>
  );
}
