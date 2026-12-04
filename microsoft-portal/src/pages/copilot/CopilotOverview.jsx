import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './Copilot.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const NO_DATA_ILLUSTRATION =
  '/ms-portal/images/copilot/overview-copilot-hero.png';

const ASSISTED_HOURS_PREVIEW =
  '/ms-portal/images/copilot/overview-security-hero.png';

const CONNECTOR_RECOMMENDATIONS = [
  {
    id: 'enterprise-web',
    name: 'Enterprise websites',
    tag: 'Recommended',
    icon: '/ms-portal/images/connectors/enterprisewebsite_default.png',
  },
  {
    id: 'ado',
    name: 'Azure DevOps work items',
    tag: 'Popular',
    icon: '/ms-portal/images/connectors/ado_catalogue2.png',
  },
  {
    id: 'servicenow',
    name: 'ServiceNow catalogue',
    tag: 'Popular',
    icon: '/ms-portal/images/connectors/servicenow_catalogue2.png',
  },
];

const INITIAL_TOP_ACTIONS = [
  {
    id: 'pinning',
    title: 'Copilot Chat not pinned',
    category: 'Configuration',
    status: 'Needs action',
    statusTone: 'warn',
    priority: 1,
  },
  {
    id: 'mobile',
    title: 'Increase Copilot usage on mobile',
    category: 'Adoption',
    status: 'Recommended',
    statusTone: 'info',
    priority: 2,
  },
  {
    id: 'connectors',
    title: 'Copilot responses are limited',
    category: 'Adoption',
    status: 'Recommended',
    statusTone: 'info',
    priority: 3,
  },
  {
    id: 'community',
    title: 'Create a Copilot community',
    category: 'Adoption',
    status: 'Recommended',
    statusTone: 'info',
    priority: 4,
  },
];

const SENSITIVE_TYPES = [
  { label: 'IP Address v4', count: 3, color: '#0f6cbd' },
  { label: 'New Zealand Inland Revenue number', count: 2, color: '#7719aa' },
  { label: 'Thai Population Identification Code', count: 2, color: '#0099bc' },
  { label: 'New Zealand Ministry of Health Number', count: 1, color: '#ca5010' },
  { label: 'New Zealand Social Welfare Number', count: 1, color: '#498205' },
];

const COMPLIANCE_BARS = [
  { label: 'Protect Copilot when it is deployed', ms: 25, org: 0, total: 66 },
  { label: 'Manage, govern, and ensure transparency on data', ms: 78, org: 0, total: 141 },
  { label: 'Proactively identify, manage and reduce risks', ms: 67, org: 0, total: 128 },
];

const UNLICENSED_TREND = [
  4, 5, 4, 5, 1, 1, 4, 4, 2, 4, 2, 2, 1, 3, 2, 3, 2, 1, 1, 1, 3, 3, 3, 3, 4, 1, 2, 3,
];

function CheckCircleIcon({ color = '#107c10' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
      <circle cx="10" cy="10" r="8.5" stroke={color} strokeWidth="1.5" />
      <path d="M6.5 10.2l2.3 2.3 4.8-4.8" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UnlicensedLineChart() {
  const w = 440;
  const h = 132;
  const padL = 24;
  const padR = 12;
  const padT = 12;
  const padB = 24;
  const maxVal = 6;
  const stepX = (w - padL - padR) / (UNLICENSED_TREND.length - 1);

  const pts = UNLICENSED_TREND.map((v, i) => {
    const x = padL + i * stepX;
    const y = padT + (h - padT - padB) * (1 - v / maxVal);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#242424', marginBottom: 4 }}>
        Active users over time
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 132, display: 'block' }} aria-label="Unlicensed active users over time">
        {[0, 2, 4, 6].map((tick) => {
          const y = padT + (h - padT - padB) * (1 - tick / maxVal);
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#ededed" strokeWidth="1" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#707070">
                {tick}
              </text>
            </g>
          );
        })}
        <polyline
          fill="none"
          stroke="#881798"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={pts}
        />
        <text x={padL} y={h - 4} fontSize="10" fill="#707070">
          11/03/2026
        </text>
        <text x={w / 2} y={h - 4} textAnchor="middle" fontSize="10" fill="#707070">
          11/16/2026
        </text>
        <text x={w - padR} y={h - 4} textAnchor="end" fontSize="10" fill="#707070">
          11/30/2026
        </text>
      </svg>
      <div className="m365-cp-legend-inline" style={{ marginTop: 4 }}>
        <span className="m365-cp-legend-row">
          <span className="m365-cp-swatch" style={{ backgroundColor: '#881798' }} />
          <span>Unlicensed active users</span>
        </span>
      </div>
    </div>
  );
}

export default function CopilotOverview() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('Overview'); // 'Overview' | 'Security' | 'Usage'
  const [analyticsExpanded, setAnalyticsExpanded] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState('Priority');
  const [dismissedCards, setDismissedCards] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);
  const [drawer, setDrawer] = useState(null); // null | 'pinning' | 'mobile' | 'community'
  const [pinningOption, setPinningOption] = useState('pin');
  const [pinningSaved, setPinningSaved] = useState(false);
  const [mobileNotifyAudience, setMobileNotifyAudience] = useState('all');
  const [communityName, setCommunityName] = useState('Copilot Champions - Halal Food Authority');
  const [showMoreSensitive, setShowMoreSensitive] = useState(false);
  const [showMoreCompliance, setShowMoreCompliance] = useState(false);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);
  const [brokenIcons, setBrokenIcons] = useState({});

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-cp-menu]')) setOpenMenu(null);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setDrawer(null);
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
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const visibleActions = useMemo(() => {
    return INITIAL_TOP_ACTIONS.filter((card) => {
      if (dismissedCards.includes(card.id)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(card.category)) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'Name') return a.title.localeCompare(b.title);
      if (sortBy === 'Category') return a.category.localeCompare(b.category);
      return a.priority - b.priority;
    });
  }, [dismissedCards, selectedCategories, sortBy]);

  return (
    <div
      className={`m365-cp-page${activeTab === 'Overview' ? ' m365-cp-page--hero-gradient' : ''}`}
    >
      {/* Floating top-right Copilot icon */}
      <div className="m365-cp-float-btn-wrap">
        <button
          type="button"
          className="m365-cp-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() =>
            setToast('Copilot admin assistant is ready to help with configuration and adoption.')
          }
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
      <nav className="m365-cp-breadcrumb" aria-label="Breadcrumb">
        <a
          href="/ms-portal/dashboard"
          className="m365-cp-crumb-link"
          onClick={(e) => {
            e.preventDefault();
            navigate('/dashboard');
          }}
        >
          Home
        </a>
        {activeTab === 'Overview' && (
          <>
            <span className="m365-cp-crumb-sep" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polyline points="6 4 10 8 6 12" />
              </svg>
            </span>
            <span className="m365-cp-crumb-current">Overview</span>
          </>
        )}
      </nav>

      {/* Page Header */}
      <h1 className="m365-cp-h1">Copilot controls</h1>
      <p className="m365-cp-subtitle">
        Manage everything related to Copilot. View insights about how people are using and learning
        about Copilot, assign licenses, find training, change settings, and more.
      </p>

      {/* Pivot Tabs */}
      <div className="m365-cp-tabs" role="tablist" aria-label="Copilot controls views">
        {['Overview', 'Security', 'Usage'].map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`m365-cp-tab${activeTab === tab ? ' is-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {toast && (
        <div className="m365-cp-toast" role="status">
          <span>{toast}</span>
          <button
            type="button"
            className="m365-cp-toast-close"
            aria-label="Dismiss"
            onClick={() => setToast('')}
          >
            ×
          </button>
        </div>
      )}

      {/* ================= TAB 1: OVERVIEW ================= */}
      {activeTab === 'Overview' && (
        <>
          {/* Section 1: Copilot analytics */}
          <section className="m365-cp-section" aria-label="Copilot analytics">
            <button
              type="button"
              className="m365-cp-section-toggle"
              aria-expanded={analyticsExpanded}
              onClick={() => setAnalyticsExpanded((v) => !v)}
            >
              <span>Copilot analytics</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                style={{
                  transform: analyticsExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.14s ease',
                }}
              >
                <polyline points="4 6 8 10 12 6" />
              </svg>
            </button>

            {analyticsExpanded && (
              <div className="m365-cp-grid-2">
                {/* Card 1: Active Copilot users */}
                <article className="m365-cp-card">
                  <div>
                    <div className="m365-cp-card-top">
                      <h3 className="m365-cp-card-title">Active Copilot users</h3>
                    </div>
                    <div className="m365-cp-kpi-big">0</div>
                    <div className="m365-cp-kpi-sub">Total licensed Copilot users</div>

                    <div className="m365-cp-hbar-list">
                      <div className="m365-cp-hbar-row">
                        <span>Microsoft Copilot</span>
                        <div className="m365-cp-hbar-track">
                          <div className="m365-cp-hbar-fill m365-cp-hbar-fill--blue" style={{ width: '0%' }} />
                        </div>
                        <span className="m365-cp-hbar-val">0</span>
                      </div>

                      <div className="m365-cp-hbar-row">
                        <span>Copilot Chat</span>
                        <div className="m365-cp-hbar-track">
                          <div className="m365-cp-hbar-fill m365-cp-hbar-fill--purple" style={{ width: '100%' }} />
                        </div>
                        <span className="m365-cp-hbar-val">10</span>
                      </div>

                      <div className="m365-cp-hbar-row">
                        <span>Copilot agents</span>
                        <div className="m365-cp-hbar-track">
                          <div className="m365-cp-hbar-fill m365-cp-hbar-fill--teal" style={{ width: '0%' }} />
                        </div>
                        <span className="m365-cp-hbar-val">0</span>
                      </div>
                    </div>
                  </div>

                  <div className="m365-cp-card-footer">
                    <button
                      type="button"
                      className="m365-cp-btn"
                      onClick={() => setActiveTab('Usage')}
                    >
                      View details
                    </button>
                  </div>
                </article>

                {/* Card 2: Satisfaction rate */}
                <article className="m365-cp-card">
                  <div className="m365-cp-card-top">
                    <h3 className="m365-cp-card-title">Satisfaction rate</h3>
                  </div>
                  <div className="m365-cp-card-empty">
                    <h4 className="m365-cp-card-empty-title">No feedback from users yet</h4>
                    <p className="m365-cp-card-empty-text">
                      When people start using Copilot and providing feedback, track their
                      satisfaction rate here.
                    </p>
                  </div>
                </article>
              </div>
            )}
          </section>

          {/* Section 2: Top actions */}
          <section className="m365-cp-section" aria-label="Top actions">
            <h2 className="m365-cp-section-heading">Top actions</h2>

            <div className="m365-cp-actions-bar">
              <div className="m365-cp-pills" role="group" aria-label="Filter top actions">
                {['Configuration', 'Adoption'].map((cat) => {
                  const active = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`m365-cp-pill${active ? ' is-selected' : ''}`}
                      aria-pressed={active}
                      onClick={() => toggleCategory(cat)}
                    >
                      {active && <span>✓</span>}
                      <span>{cat}</span>
                    </button>
                  );
                })}
                {dismissedCards.length > 0 && (
                  <button
                    type="button"
                    className="m365-cp-pill"
                    onClick={() => setDismissedCards([])}
                  >
                    Restore dismissed ({dismissedCards.length})
                  </button>
                )}
              </div>

              <select
                className="m365-cp-sort-select"
                aria-label="Sort top actions"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="Priority">Priority</option>
                <option value="Category">Category</option>
                <option value="Name">Name</option>
              </select>
            </div>

            <div className="m365-cp-grid-2">
              {visibleActions.map((card) => (
                <article key={card.id} className="m365-cp-card">
                  <div>
                    <div className="m365-cp-card-top">
                      <div>
                        <h3 className="m365-cp-card-title">{card.title}</h3>
                        <div className="m365-cp-card-category">{card.category}</div>
                      </div>
                      <div className="m365-cp-card-badges">
                        <span
                          className={`m365-cp-badge ${
                            card.id === 'pinning' && pinningSaved
                              ? 'm365-cp-badge--ok'
                              : card.statusTone === 'warn'
                              ? 'm365-cp-badge--warn'
                              : 'm365-cp-badge--info'
                          }`}
                        >
                          {card.id === 'pinning' && pinningSaved ? 'Configured' : card.status}
                        </span>
                        {card.id !== 'pinning' && (
                          <div className="m365-cp-menu-anchor" data-cp-menu={card.id}>
                            <button
                              type="button"
                              className="m365-cp-dots-btn"
                              aria-label="Additional options for card"
                              onClick={() =>
                                setOpenMenu((prev) => (prev === card.id ? null : card.id))
                              }
                            >
                              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                                <circle cx="4.5" cy="10" r="1.4" />
                                <circle cx="10" cy="10" r="1.4" />
                                <circle cx="15.5" cy="10" r="1.4" />
                              </svg>
                            </button>
                            {openMenu === card.id && (
                              <div className="m365-cp-dropdown" role="menu">
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="m365-cp-dropdown-item"
                                  onClick={() => {
                                    setDismissedCards((prev) => [...prev, card.id]);
                                    setOpenMenu(null);
                                    setToast(`"${card.title}" dismissed.`);
                                  }}
                                >
                                  Dismiss recommendation
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {card.id === 'pinning' && (
                      <>
                        <div className="m365-cp-kpi-big">0</div>
                        <div className="m365-cp-kpi-sub">
                          Microsoft 365 users without Copilot pinned
                        </div>
                        <p className="m365-cp-card-desc">
                          Pinning Copilot Chat makes it easier for Microsoft 365 users to find and
                          use it in their apps.
                        </p>
                      </>
                    )}

                    {card.id === 'mobile' && (
                      <>
                        <div className="m365-cp-kpi-big">12%</div>
                        <div className="m365-cp-kpi-sub">
                          of Copilot weekly usage is on mobile vs desktop and web. Recommend the
                          Copilot mobile app to your users with a notification.
                        </div>
                        <div className="m365-cp-hbar-list">
                          <div className="m365-cp-hbar-row">
                            <span>Desktop and web users</span>
                            <div className="m365-cp-hbar-track">
                              <div className="m365-cp-hbar-fill m365-cp-hbar-fill--blue" style={{ width: '100%' }} />
                            </div>
                            <span className="m365-cp-hbar-val">8</span>
                          </div>
                          <div className="m365-cp-hbar-row">
                            <span>Mobile app users</span>
                            <div className="m365-cp-hbar-track">
                              <div className="m365-cp-hbar-fill m365-cp-hbar-fill--teal" style={{ width: '12.5%' }} />
                            </div>
                            <span className="m365-cp-hbar-val">1</span>
                          </div>
                        </div>
                      </>
                    )}

                    {card.id === 'connectors' && (
                      <>
                        <p className="m365-cp-card-desc">
                          Connect Enterprise websites so Copilot can use your intranet data to
                          surface more relevant results for your users.
                        </p>
                        <ul className="m365-cp-conn-list">
                          {CONNECTOR_RECOMMENDATIONS.map((conn) => (
                            <li key={conn.id} className="m365-cp-conn-row">
                              <div className="m365-cp-conn-left">
                                {brokenIcons[conn.id] ? (
                                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#0f6cbd" strokeWidth="1.5">
                                    <circle cx="10" cy="10" r="7.5" />
                                    <path d="M2.5 10h15M10 2.5a11 11 0 0 1 0 15" />
                                  </svg>
                                ) : (
                                  <img
                                    src={conn.icon}
                                    alt=""
                                    className="m365-cp-conn-icon"
                                    onError={() =>
                                      setBrokenIcons((prev) => ({ ...prev, [conn.id]: true }))
                                    }
                                  />
                                )}
                                <span className="m365-cp-conn-name">{conn.name}</span>
                              </div>
                              <span
                                className={`m365-cp-conn-tag${
                                  conn.tag === 'Recommended' ? ' m365-cp-conn-tag--rec' : ''
                                }`}
                              >
                                {conn.tag}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}

                    {card.id === 'community' && (
                      <>
                        <p className="m365-cp-card-desc">
                          Set up a shared Viva Engage learning space to help teams adopt Copilot
                          faster and build skills together.
                        </p>
                        <div className="m365-cp-donut-wrap">
                          <div className="m365-cp-donut-svg-box">
                            <svg width="92" height="92" viewBox="0 0 92 92" aria-label="30% community lift">
                              <circle cx="46" cy="46" r="36" fill="none" stroke="#e6e6e6" strokeWidth="10" />
                              <circle
                                cx="46"
                                cy="46"
                                r="36"
                                fill="none"
                                stroke="#0f6cbd"
                                strokeWidth="10"
                                strokeDasharray={`${2 * Math.PI * 36 * 0.3} ${2 * Math.PI * 36 * 0.7}`}
                                strokeDashoffset={2 * Math.PI * 36 * 0.25}
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="m365-cp-donut-center">
                              <span className="m365-cp-donut-num">30%</span>
                            </div>
                          </div>
                          <div className="m365-cp-legend-list">
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#242424' }}>
                              Communities drive 30% higher Copilot adoption
                            </div>
                            <span className="m365-cp-legend-row">
                              <span className="m365-cp-swatch" style={{ backgroundColor: '#0f6cbd' }} />
                              <span>Community Lift</span>
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="m365-cp-card-footer">
                    {card.id === 'pinning' && (
                      <button type="button" className="m365-cp-btn" onClick={() => setDrawer('pinning')}>
                        Manage pinning
                      </button>
                    )}
                    {card.id === 'mobile' && (
                      <button type="button" className="m365-cp-btn" onClick={() => setDrawer('mobile')}>
                        Set up notification
                      </button>
                    )}
                    {card.id === 'connectors' && (
                      <button
                        type="button"
                        className="m365-cp-btn"
                        onClick={() => navigate('/copilot/connectors')}
                      >
                        Connect websites
                      </button>
                    )}
                    {card.id === 'community' && (
                      <button type="button" className="m365-cp-btn" onClick={() => setDrawer('community')}>
                        Set up community
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Section 3: What's new */}
          <section className="m365-cp-section" aria-label="What's new">
            <h2 className="m365-cp-section-heading">What&apos;s new</h2>
            <article className="m365-cp-card m365-cp-card--compact">
              <div>
                <div className="m365-cp-card-top" style={{ marginBottom: 6 }}>
                  <h3 className="m365-cp-card-title">Message center</h3>
                </div>
                <div className="m365-cp-card-category" style={{ marginBottom: 14 }}>
                  0 unread messages
                </div>
                <p className="m365-cp-card-empty-text">No messages to display</p>
              </div>
              <div className="m365-cp-card-footer">
                <button
                  type="button"
                  className="m365-cp-btn"
                  onClick={() => navigate('/health/messages')}
                >
                  View all
                </button>
              </div>
            </article>
          </section>
        </>
      )}

      {/* ================= TAB 2: SECURITY (Exact Live Purview Security View) ================= */}
      {activeTab === 'Security' && (
        <>
          <div className="m365-cp-purview-banner">
            <div className="m365-cp-purview-badge">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M10 2.5l6 2.5v4.8c0 3.7-2.6 6.5-6 7.7-3.4-1.2-6-4-6-7.7V5l6-2.5z" />
              </svg>
              <span>Protected by Microsoft Purview</span>
            </div>
            <div style={{ fontSize: 13, color: '#242424' }}>
              Microsoft 365 Copilot already includes built-in security controls powered by Microsoft
              Purview. Review the Copilot security information on this page for insights and to
              further protect your data.{' '}
              <a
                href="https://learn.microsoft.com/copilot/microsoft-365/enterprise-data-protection"
                target="_blank"
                rel="noreferrer"
                className="m365-cp-link"
              >
                Learn about data protection in Copilot ↗
              </a>
            </div>
          </div>

          <div className="m365-cp-info-strip">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="#0f6cbd" strokeWidth="1.6">
              <circle cx="10" cy="10" r="8" />
              <line x1="10" y1="9" x2="10" y2="14" />
              <circle cx="10" cy="6.5" r="0.8" fill="#0f6cbd" />
            </svg>
            <span>
              Discover and assess end-to-end AI and agent risk across Purview, Microsoft Defender,
              and Microsoft Entra.{' '}
              <a
                href="https://ai.security.microsoft.com/"
                target="_blank"
                rel="noreferrer"
                className="m365-cp-link"
              >
                Go to Microsoft Security Dashboard for AI ↗
              </a>
            </span>
          </div>

          {/* Security Section 1: Prevent data leaks */}
          <section className="m365-cp-section">
            <h2 className="m365-cp-section-heading">Prevent data leaks</h2>
            <p className="m365-cp-section-sub">
              Review the protections in place and recommended actions to prevent sensitive data from
              being exposed through Copilot.{' '}
              <button
                type="button"
                className="m365-cp-link"
                onClick={() => setToast('Opening Microsoft Purview DLP documentation for Copilot.')}
              >
                Learn more
              </button>
            </p>

            <div className="m365-cp-sec-split">
              <article className="m365-cp-card">
                <div>
                  <h3 className="m365-cp-card-title" style={{ marginBottom: 8 }}>
                    Protection summary
                  </h3>
                  <p className="m365-cp-card-desc">
                    Protections are in place to help prevent sensitive data from being shared
                    through Microsoft 365 Copilot interactions. Policies scan prompts and responses
                    for sensitive information types and take action to block or monitor potential
                    data leaks.
                  </p>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Protections available
                  </div>
                  <ul className="m365-cp-prot-list">
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon color="#0f6cbd" />
                        <div>
                          <div>
                            Prevent data leakage in Copilot interactions for all users. Currently
                            enabled for only 0.
                          </div>
                          <div style={{ fontSize: 12, color: '#616161', marginTop: 2 }}>
                            Policy running: Protect sensitive Microsoft 365 Copilot and Copilot Chat
                            interactions
                          </div>
                        </div>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--info">Recommended</span>
                    </li>
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon />
                        <span>All Copilot interactions are scanned for sensitive info.</span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--ok">Protected by default</span>
                    </li>
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon />
                        <span>Sensitive info monitored for all users.</span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--ok">Protected by default</span>
                    </li>
                  </ul>
                </div>
              </article>

              <article className="m365-cp-card">
                <div>
                  <h3 className="m365-cp-card-title" style={{ marginBottom: 4 }}>
                    Recommendations
                  </h3>
                  <p className="m365-cp-card-desc" style={{ marginBottom: 10 }}>
                    Take these recommended actions to strengthen your organization&apos;s protections
                    against data leakage.
                  </p>
                  <div className="m365-cp-rec-inner">
                    <div>
                      <span className="m365-cp-badge m365-cp-badge--neutral" style={{ marginBottom: 10 }}>
                        No policy detected
                      </span>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
                        Prevent data leakage in Copilot interactions
                      </div>
                      <p className="m365-cp-card-desc" style={{ marginBottom: 12 }}>
                        We&apos;ve detected the following sensitive info types in your org. Turn on a
                        policy to prevent sensitive info from being used in Copilot.
                      </p>
                      <button type="button" className="m365-cp-btn" disabled>
                        Manage policy
                      </button>
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                        Current status
                      </div>
                      <div style={{ fontSize: 12, color: '#616161' }}>
                        Prompts with sensitive info types
                      </div>
                      <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>1 /499</div>

                      <div style={{ fontSize: 12, color: '#616161' }}>
                        Top sensitive info types found in interactions: <strong>9</strong>
                      </div>
                      <div className="m365-cp-stacked-bar" aria-label="Sensitive info breakdown">
                        {SENSITIVE_TYPES.map((s) => (
                          <div
                            key={s.label}
                            title={`${s.label}: ${s.count}`}
                            style={{
                              width: `${(s.count / 9) * 100}%`,
                              backgroundColor: s.color,
                            }}
                          />
                        ))}
                      </div>
                      <div className="m365-cp-legend-inline" style={{ marginTop: 6 }}>
                        <span className="m365-cp-legend-row">
                          <span className="m365-cp-swatch" style={{ backgroundColor: '#0f6cbd' }} />
                          <span>IP Address v4</span>
                        </span>
                        <button
                          type="button"
                          className="m365-cp-link"
                          style={{ fontSize: 12 }}
                          onClick={() => setShowMoreSensitive((v) => !v)}
                        >
                          {showMoreSensitive ? 'Show less' : '+4 more'}
                        </button>
                      </div>
                      {showMoreSensitive && (
                        <div className="m365-cp-legend-list" style={{ marginTop: 8 }}>
                          {SENSITIVE_TYPES.slice(1).map((s) => (
                            <span key={s.label} className="m365-cp-legend-row">
                              <span className="m365-cp-swatch" style={{ backgroundColor: s.color }} />
                              <span>
                                {s.label} ({s.count})
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>

          {/* Security Section 2: Manage data oversharing */}
          <section className="m365-cp-section">
            <h2 className="m365-cp-section-heading">Manage data oversharing</h2>
            <p className="m365-cp-section-sub">
              Apply sensitivity labels and tighten permissions to limit access to sensitive files
              and sites in Copilot.{' '}
              <button
                type="button"
                className="m365-cp-link"
                onClick={() => setToast('Opening SharePoint oversharing controls guidance.')}
              >
                Learn more
              </button>
            </p>

            <div className="m365-cp-sec-split">
              <article className="m365-cp-card">
                <div>
                  <h3 className="m365-cp-card-title" style={{ marginBottom: 8 }}>
                    Protection summary
                  </h3>
                  <p className="m365-cp-card-desc">
                    Controls are in place to help reduce oversharing risks in Microsoft 365 Copilot
                    and Copilot Chat. Sensitivity labels and site-level restrictions limit what
                    content Copilot can access and surface to users.
                  </p>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Protections available
                  </div>
                  <ul className="m365-cp-prot-list">
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon color="#0f6cbd" />
                        <span>Reduce oversharing risks</span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--info">Recommended</span>
                    </li>
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon />
                        <span>
                          Copilot honors sensitivity labels and permissions for files, preventing
                          potential oversharing.
                        </span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--ok">Protected by default</span>
                    </li>
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon />
                        <span>
                          Specific SharePoint sites can be prevented from being used in Copilot.
                        </span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--ok">Protected by default</span>
                    </li>
                  </ul>
                </div>
              </article>

              <article className="m365-cp-card">
                <div>
                  <h3 className="m365-cp-card-title" style={{ marginBottom: 4 }}>
                    Recommendations
                  </h3>
                  <p className="m365-cp-card-desc" style={{ marginBottom: 10 }}>
                    Take these recommended actions to reduce oversharing risks across your
                    environment.
                  </p>
                  <div className="m365-cp-rec-inner">
                    <div>
                      <span className="m365-cp-badge m365-cp-badge--neutral" style={{ marginBottom: 10 }}>
                        Not started
                      </span>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
                        Reduce oversharing risks
                      </div>
                      <p className="m365-cp-card-desc">
                        Apply sensitivity labels and tighten permissions to limit access to
                        sensitive files and sites in Copilot.
                      </p>
                      <div className="m365-cp-card-footer" style={{ paddingTop: 4 }}>
                        <button
                          type="button"
                          className="m365-cp-btn m365-cp-btn--primary"
                          onClick={() => navigate('/copilot/settings')}
                        >
                          Improve permissions
                        </button>
                        <button
                          type="button"
                          className="m365-cp-btn"
                          onClick={() => setToast('Opening Microsoft Purview Data Security Posture Management.')}
                        >
                          Manage in Purview
                        </button>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                        What we found
                      </div>
                      <div className="m365-cp-kpi-pair" style={{ marginTop: 4 }}>
                        <div>
                          <div className="m365-cp-kpi-mini-label">Sharepoint sites referenced</div>
                          <div className="m365-cp-kpi-mini-val">2</div>
                        </div>
                        <div>
                          <div className="m365-cp-kpi-mini-label">Files referenced</div>
                          <div className="m365-cp-kpi-mini-val">6</div>
                        </div>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8 }}>
                        Sensitive data prevented from oversharing
                      </div>
                      <div style={{ fontSize: 12, color: '#616161', marginTop: 4 }}>
                        File referenced with labeling protection: <strong>0 /6</strong>
                      </div>
                      <div style={{ fontSize: 12, color: '#616161', marginTop: 4 }}>
                        0% in the last 30 days
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>

          {/* Security Section 3: Strengthen data compliance */}
          <section className="m365-cp-section">
            <h2 className="m365-cp-section-heading">Strengthen data compliance</h2>
            <p className="m365-cp-section-sub">
              Complete the suggested actions to meet Microsoft recommended AI compliance standards
              and keep Copilot interactions secure.
            </p>

            <div className="m365-cp-sec-split">
              <article className="m365-cp-card">
                <div>
                  <h3 className="m365-cp-card-title" style={{ marginBottom: 8 }}>
                    Protection summary
                  </h3>
                  <p className="m365-cp-card-desc">
                    Compliance controls are in place to ensure Microsoft 365 Copilot and Copilot
                    Chat interactions meet AI compliance standards. Actions are monitored and
                    enforced to maintain security and regulatory alignment.
                  </p>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    Protections available
                  </div>
                  <ul className="m365-cp-prot-list">
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon color="#0f6cbd" />
                        <span>Enhance compliance for Copilot interactions</span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--info">Recommended</span>
                    </li>
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon />
                        <span>
                          Copilot is checked against Microsoft recommended AI compliance standards.
                        </span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--ok">Protected by default</span>
                    </li>
                    <li className="m365-cp-prot-item">
                      <div className="m365-cp-prot-left">
                        <CheckCircleIcon />
                        <span>Essential actions are enforced to keep Copilot interactions secure.</span>
                      </div>
                      <span className="m365-cp-badge m365-cp-badge--ok">Protected by default</span>
                    </li>
                  </ul>
                </div>
              </article>

              <article className="m365-cp-card">
                <div>
                  <h3 className="m365-cp-card-title" style={{ marginBottom: 4 }}>
                    Recommendations
                  </h3>
                  <p className="m365-cp-card-desc" style={{ marginBottom: 10 }}>
                    Take these recommended actions to meet compliance standards for Copilot
                    interactions.
                  </p>
                  <div className="m365-cp-rec-inner">
                    <div>
                      <span className="m365-cp-badge m365-cp-badge--info" style={{ marginBottom: 10 }}>
                        In progress
                      </span>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
                        Enhance compliance for Copilot interactions
                      </div>
                      <p className="m365-cp-card-desc">
                        Complete the suggested actions to meet Microsoft recommended AI compliance
                        standards and keep Copilot interactions secure.
                      </p>
                      <div className="m365-cp-kpi-pair">
                        <div>
                          <div className="m365-cp-kpi-mini-label">Completed by Microsoft</div>
                          <div className="m365-cp-kpi-mini-val">96</div>
                        </div>
                        <div>
                          <div className="m365-cp-kpi-mini-label">Completed by your organization</div>
                          <div className="m365-cp-kpi-mini-val">0/80</div>
                        </div>
                      </div>
                      <div className="m365-cp-card-footer" style={{ paddingTop: 4 }}>
                        <button
                          type="button"
                          className="m365-cp-btn"
                          onClick={() => navigate('/copilot/settings')}
                        >
                          View details
                        </button>
                        <button
                          type="button"
                          className="m365-cp-btn"
                          onClick={() => setToast('Opening Microsoft Purview Compliance Manager.')}
                        >
                          Manage in Purview
                        </button>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                        Breakdown of recommended actions
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {COMPLIANCE_BARS.map((b) => (
                          <div key={b.label}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: 12,
                                color: '#424242',
                              }}
                            >
                              <span>{b.label}</span>
                              <strong>{b.total}</strong>
                            </div>
                            <div className="m365-cp-stacked-bar">
                              <div
                                style={{
                                  width: `${(b.ms / b.total) * 100}%`,
                                  backgroundColor: '#0f6cbd',
                                }}
                                title={`Completed by Microsoft: ${b.ms}/${b.total}`}
                              />
                              <div
                                style={{
                                  width: `${((b.total - b.ms) / b.total) * 100}%`,
                                  backgroundColor: '#d9d9d9',
                                }}
                                title={`Remaining: ${b.total - b.ms}/${b.total}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="m365-cp-legend-inline" style={{ marginTop: 8 }}>
                        <span className="m365-cp-legend-row">
                          <span className="m365-cp-swatch" style={{ backgroundColor: '#0f6cbd' }} />
                          <span>Completed by Microsoft</span>
                        </span>
                        <button
                          type="button"
                          className="m365-cp-link"
                          style={{ fontSize: 12 }}
                          onClick={() => setShowMoreCompliance((v) => !v)}
                        >
                          {showMoreCompliance ? 'Show less' : '+2 more'}
                        </button>
                      </div>
                      {showMoreCompliance && (
                        <div className="m365-cp-legend-list" style={{ marginTop: 6 }}>
                          <span className="m365-cp-legend-row">
                            <span className="m365-cp-swatch" style={{ backgroundColor: '#107c10' }} />
                            <span>Completed by your organization</span>
                          </span>
                          <span className="m365-cp-legend-row">
                            <span className="m365-cp-swatch" style={{ backgroundColor: '#d9d9d9' }} />
                            <span>Remaining actions</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>
        </>
      )}

      {/* ================= TAB 3: USAGE (Exact Live Usage View) ================= */}
      {activeTab === 'Usage' && (
        <>
          {/* Top Summary Row */}
          <div className="m365-cp-usage-top">
            <article className="m365-cp-card">
              <div className="m365-cp-card-top">
                <h3 className="m365-cp-card-title">Copilot adoption summary</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '6px 0 10px 0' }}>
                <div className="m365-cp-donut-svg-box" style={{ width: 152, height: 152 }}>
                  <svg width="152" height="152" viewBox="0 0 152 152" aria-label="10 active Copilot users out of 117">
                    <circle cx="76" cy="76" r="64" fill="none" stroke="#767676" strokeWidth="6" />
                    <circle
                      cx="76"
                      cy="76"
                      r="64"
                      fill="none"
                      stroke="#881798"
                      strokeWidth="6"
                      strokeDasharray={`${2 * Math.PI * 64 * (10 / 117)} ${2 * Math.PI * 64 * (107 / 117)}`}
                      strokeDashoffset={2 * Math.PI * 64 * 0.25}
                    />
                  </svg>
                  <div className="m365-cp-donut-center">
                    <span style={{ fontSize: 36, fontWeight: 600, lineHeight: '42px', color: '#242424' }}>
                      10
                    </span>
                    <span className="m365-cp-donut-lbl">Active Copilot Users</span>
                  </div>
                </div>
              </div>
              <div className="m365-cp-legend-list" style={{ marginTop: 8 }}>
                <span className="m365-cp-legend-row">
                  <span className="m365-cp-swatch" style={{ backgroundColor: '#5b79e7' }} />
                  <span>Active Microsoft 365 Copilot Users</span>
                </span>
                <span className="m365-cp-legend-row">
                  <span className="m365-cp-swatch" style={{ backgroundColor: '#881798' }} />
                  <span>Active Copilot Chat Users</span>
                </span>
                <span className="m365-cp-legend-row">
                  <span className="m365-cp-swatch" style={{ backgroundColor: '#767676' }} />
                  <span>Microsoft 365 Users not using Copilot</span>
                </span>
              </div>
            </article>

            <article className="m365-cp-card">
              <div className="m365-cp-card-top">
                <h3 className="m365-cp-card-title">Copilot adoption breakdown</h3>
              </div>
              <div className="m365-cp-breakdown-rows">
                <div className="m365-cp-breakdown-row">
                  <span>Total Microsoft 365 licenses</span>
                  <strong>117</strong>
                </div>
                <div className="m365-cp-breakdown-row">
                  <span>Total Microsoft 365 Copilot licenses</span>
                  <strong>0</strong>
                </div>
                <div className="m365-cp-breakdown-row">
                  <span>Microsoft 365 Copilot licenses assigned</span>
                  <strong>0</strong>
                </div>
                <div className="m365-cp-breakdown-row">
                  <span>All Active Copilot Users</span>
                  <strong>10</strong>
                </div>
              </div>
              <div className="m365-cp-stacked-bar" style={{ height: 9 }}>
                <div style={{ width: '0%', backgroundColor: '#5b79e7' }} />
                <div style={{ width: '100%', backgroundColor: '#881798' }} />
              </div>
              <div className="m365-cp-legend-inline">
                <span className="m365-cp-legend-row">
                  <span className="m365-cp-swatch" style={{ backgroundColor: '#5b79e7' }} />
                  <span>Active Microsoft 365 Copilot Users</span>
                </span>
                <span className="m365-cp-legend-row">
                  <span className="m365-cp-swatch" style={{ backgroundColor: '#881798' }} />
                  <span>Active Copilot Chat Users</span>
                </span>
              </div>
            </article>
          </div>

          {/* Detailed adoption (6 Cards) */}
          <section className="m365-cp-section" aria-label="Detailed adoption">
            <h2 className="m365-cp-section-heading">Detailed adoption</h2>
            <p className="m365-cp-section-sub">Usage over the last 30 days</p>

            <div className="m365-cp-usage-card-grid">
              {/* 1. Copilot Chat usage (unlicensed) */}
              <article className="m365-cp-card">
                <div>
                  <div className="m365-cp-card-top">
                    <div>
                      <h3 className="m365-cp-card-title">Copilot Chat usage (unlicensed)</h3>
                      <div className="m365-cp-card-category">Last updated: 11/30/26</div>
                    </div>
                  </div>
                  <div className="m365-cp-kpi-pair">
                    <div>
                      <div className="m365-cp-kpi-mini-label">Active users</div>
                      <div className="m365-cp-kpi-mini-val">10</div>
                    </div>
                    <div>
                      <div className="m365-cp-kpi-mini-label">Avg daily active users</div>
                      <div className="m365-cp-kpi-mini-val">2</div>
                    </div>
                  </div>
                  <p className="m365-cp-card-desc">
                    Copilot Chat is the secure and compliant generative AI chat experience
                    that&apos;s already available to everyone in your organization — even for users
                    without a Microsoft 365 Copilot license.
                  </p>
                  <UnlicensedLineChart />
                </div>
                <div className="m365-cp-card-footer">
                  <button
                    type="button"
                    className="m365-cp-btn"
                    onClick={() => navigate('/reports/usage')}
                  >
                    View more
                  </button>
                </div>
              </article>

              {/* 2. Microsoft 365 Copilot usage (licensed) */}
              <article className="m365-cp-card">
                <div>
                  <div className="m365-cp-card-top">
                    <div>
                      <h3 className="m365-cp-card-title">Microsoft 365 Copilot usage (licensed)</h3>
                      <div className="m365-cp-card-category">Last updated: 11/30/26</div>
                    </div>
                  </div>
                  <div className="m365-cp-kpi-pair">
                    <div>
                      <div className="m365-cp-kpi-mini-label">Enabled users</div>
                      <div className="m365-cp-kpi-mini-val">0</div>
                    </div>
                    <div>
                      <div className="m365-cp-kpi-mini-label">Active users</div>
                      <div className="m365-cp-kpi-mini-val">0</div>
                    </div>
                  </div>
                  <p className="m365-cp-card-desc">
                    Microsoft 365 Copilot is embedded in the apps you already use every day,
                    connected to your work data, and backed with enterprise-grade security, privacy,
                    and compliance.
                  </p>
                  <div className="m365-cp-nodata-box">
                    <img src={NO_DATA_ILLUSTRATION} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      No Licensed Copilot usage available
                    </div>
                    <div style={{ fontSize: 12, color: '#616161', marginBottom: 6 }}>
                      When your licensed users start using Copilot, your org&apos;s usage data will
                      show up here.
                    </div>
                    <a
                      href="https://learn.microsoft.com/en-US/copilot/overview"
                      target="_blank"
                      rel="noreferrer"
                      className="m365-cp-link"
                      style={{ fontSize: 12 }}
                    >
                      Learn more about Copilot licenses ↗
                    </a>
                  </div>
                </div>
                <div className="m365-cp-card-footer">
                  <button
                    type="button"
                    className="m365-cp-btn"
                    onClick={() => navigate('/billing/purchase')}
                  >
                    View more
                  </button>
                </div>
              </article>

              {/* 3. Agent usage */}
              <article className="m365-cp-card">
                <div>
                  <div className="m365-cp-card-top">
                    <div>
                      <h3 className="m365-cp-card-title">Agent usage</h3>
                      <div className="m365-cp-card-category">
                        Last activity detected date: 12/02/26 19:49:07 (UTC)
                      </div>
                    </div>
                  </div>
                  <div className="m365-cp-kpi-pair">
                    <div>
                      <div className="m365-cp-kpi-mini-label">Active agents</div>
                      <div className="m365-cp-kpi-mini-val">0</div>
                    </div>
                    <div>
                      <div className="m365-cp-kpi-mini-label">Active users</div>
                      <div className="m365-cp-kpi-mini-val">0</div>
                    </div>
                  </div>
                  <p className="m365-cp-card-desc">
                    Agents allow your employees to delegate time-intensive tasks so they can
                    reallocate time doing more productive work.
                  </p>
                  <div className="m365-cp-nodata-box">
                    <img src={NO_DATA_ILLUSTRATION} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>No Agent usage available</div>
                    <div style={{ fontSize: 12, color: '#616161', marginBottom: 6 }}>
                      When you start using Agents, your org&apos;s Agent usage data will show up
                      here.
                    </div>
                    <a
                      href="https://learn.microsoft.com/en-US/copilot/agents"
                      target="_blank"
                      rel="noreferrer"
                      className="m365-cp-link"
                      style={{ fontSize: 12 }}
                    >
                      Learn more about Agents ↗
                    </a>
                  </div>
                </div>
                <div className="m365-cp-card-footer">
                  <button
                    type="button"
                    className="m365-cp-btn"
                    onClick={() => navigate('/agents/overview')}
                  >
                    View more
                  </button>
                </div>
              </article>

              {/* 4. Copilot search usage */}
              <article className="m365-cp-card">
                <div>
                  <div className="m365-cp-card-top">
                    <div>
                      <h3 className="m365-cp-card-title">Copilot search usage</h3>
                      <div className="m365-cp-card-category">
                        Last activity detected date: 12/02/26 19:49:07 (UTC)
                      </div>
                    </div>
                  </div>
                  <div className="m365-cp-kpi-pair">
                    <div>
                      <div className="m365-cp-kpi-mini-label">Active users</div>
                      <div className="m365-cp-kpi-mini-val">0</div>
                    </div>
                    <div>
                      <div className="m365-cp-kpi-mini-label">Total searches</div>
                      <div className="m365-cp-kpi-mini-val">0</div>
                    </div>
                  </div>
                  <p className="m365-cp-card-desc">
                    Copilot app helps employees be more productive by providing a single place to
                    access Copilot search, chat, agents, and more.
                  </p>
                  <div className="m365-cp-nodata-box">
                    <img src={NO_DATA_ILLUSTRATION} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      No Copilot search usage available
                    </div>
                    <div style={{ fontSize: 12, color: '#616161', marginBottom: 6 }}>
                      When you start using Copilot Search, your org&apos;s consumption data will
                      show up here.
                    </div>
                    <a
                      href="https://go.microsoft.com/fwlink/p/?linkid=2330630"
                      target="_blank"
                      rel="noreferrer"
                      className="m365-cp-link"
                      style={{ fontSize: 12 }}
                    >
                      Learn more about Copilot Search ↗
                    </a>
                  </div>
                </div>
                <div className="m365-cp-card-footer">
                  <button
                    type="button"
                    className="m365-cp-btn"
                    onClick={() => navigate('/copilot/connectors')}
                  >
                    View more
                  </button>
                </div>
              </article>

              {/* 5. Credit usage */}
              <article className="m365-cp-card">
                <div>
                  <div className="m365-cp-card-top">
                    <div>
                      <h3 className="m365-cp-card-title">Credit usage</h3>
                      <div className="m365-cp-card-category">
                        Last activity detected date: 12/02/26 19:48:59 (UTC)
                      </div>
                    </div>
                  </div>
                  <div className="m365-cp-kpi-pair">
                    <div>
                      <div className="m365-cp-kpi-mini-label">Credits used</div>
                      <div className="m365-cp-kpi-mini-val">0</div>
                    </div>
                  </div>
                  <p className="m365-cp-card-desc">
                    Copilot credits help you manage metered consumption costs for Microsoft 365
                    Copilot Chat. This gives you visibility into credits used associated with your
                    Microsoft 365 Copilot Chat.
                  </p>
                  <div className="m365-cp-nodata-box">
                    <img src={NO_DATA_ILLUSTRATION} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>No credit usage available</div>
                    <div style={{ fontSize: 12, color: '#616161', marginBottom: 6 }}>
                      When you start using Copilot Chat, your org&apos;s credit consumption data
                      will show up here.
                    </div>
                    <a
                      href="https://learn.microsoft.com/en-US/copilot/agents"
                      target="_blank"
                      rel="noreferrer"
                      className="m365-cp-link"
                      style={{ fontSize: 12 }}
                    >
                      Learn more about credits ↗
                    </a>
                  </div>
                </div>
                <div className="m365-cp-card-footer">
                  <button
                    type="button"
                    className="m365-cp-btn"
                    onClick={() => navigate('/copilot/cost')}
                  >
                    View more
                  </button>
                </div>
              </article>

              {/* 6. Copilot Assisted Hours */}
              <article className="m365-cp-card">
                <div>
                  <div className="m365-cp-card-top">
                    <h3 className="m365-cp-card-title">Copilot Assisted Hours</h3>
                  </div>
                  <div className="m365-cp-kpi-big">-</div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
                    Understand the impact of Copilot usage in your organisation
                  </div>
                  <p className="m365-cp-card-desc">
                    Explore analytics about how Copilot is adding value for your organization.
                  </p>
                  <img
                    src={ASSISTED_HOURS_PREVIEW}
                    alt="Copilot assisted hours dashboard preview"
                    style={{
                      width: '100%',
                      maxHeight: 170,
                      objectFit: 'contain',
                      borderRadius: 6,
                      border: '1px solid #f0f0f0',
                      marginBottom: 12,
                    }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <div className="m365-cp-card-footer">
                  <a
                    href="https://insights.cloud.microsoft/"
                    target="_blank"
                    rel="noreferrer"
                    className="m365-cp-link"
                    style={{ fontWeight: 600 }}
                  >
                    View Copilot dashboard ↗
                  </a>
                </div>
              </article>
            </div>
          </section>
        </>
      )}

      {/* ================= SLIDE-OVER ACTION DRAWERS ================= */}
      {drawer === 'pinning' && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawer(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label="Pin Microsoft 365 Copilot Chat">
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">Pin Microsoft 365 Copilot Chat</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setDrawer(null)}>
                ×
              </button>
            </div>
            <div className="m365-cp-drawer-body">
              <p className="m365-cp-card-desc">
                Choose whether Microsoft 365 Copilot Chat is pinned to the navigation bar in Teams,
                Outlook, and the Microsoft 365 Copilot app.
              </p>
              <div className="m365-cp-radio-group">
                <label className={`m365-cp-radio-option${pinningOption === 'pin' ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="pinning"
                    checked={pinningOption === 'pin'}
                    onChange={() => setPinningOption('pin')}
                  />
                  <span>
                    <span className="m365-cp-radio-title">Pin Copilot Chat (recommended)</span>
                    <span className="m365-cp-radio-desc">
                      Pins Copilot Chat to the navigation bar for all eligible users.
                    </span>
                  </span>
                </label>
                <label className={`m365-cp-radio-option${pinningOption === 'unpin' ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="pinning"
                    checked={pinningOption === 'unpin'}
                    onChange={() => setPinningOption('unpin')}
                  />
                  <span>
                    <span className="m365-cp-radio-title">Do not pin Copilot Chat</span>
                    <span className="m365-cp-radio-desc">
                      Users can still open Copilot Chat manually from the app launcher.
                    </span>
                  </span>
                </label>
              </div>
            </div>
            <div className="m365-cp-drawer-footer">
              <button
                type="button"
                className="m365-cp-btn m365-cp-btn--primary"
                onClick={() => {
                  setPinningSaved(true);
                  setDrawer(null);
                  setToast('Copilot Chat pinning settings saved.');
                }}
              >
                Save
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setDrawer(null)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

      {drawer === 'mobile' && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawer(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label="Recommend Copilot mobile app">
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">Set up mobile app notification</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setDrawer(null)}>
                ×
              </button>
            </div>
            <div className="m365-cp-drawer-body">
              <p className="m365-cp-card-desc">
                Send an organizational message encouraging active desktop and web Copilot users to
                install the Microsoft 365 Copilot mobile app.
              </p>
              <div className="m365-cp-radio-group">
                <label className={`m365-cp-radio-option${mobileNotifyAudience === 'all' ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="mobileAudience"
                    checked={mobileNotifyAudience === 'all'}
                    onChange={() => setMobileNotifyAudience('all')}
                  />
                  <span>
                    <span className="m365-cp-radio-title">All desktop &amp; web Copilot users (8)</span>
                    <span className="m365-cp-radio-desc">
                      Target users who used Copilot on desktop or web in the last 28 days.
                    </span>
                  </span>
                </label>
                <label className={`m365-cp-radio-option${mobileNotifyAudience === 'org' ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="mobileAudience"
                    checked={mobileNotifyAudience === 'org'}
                    onChange={() => setMobileNotifyAudience('org')}
                  />
                  <span>
                    <span className="m365-cp-radio-title">Entire organization</span>
                    <span className="m365-cp-radio-desc">
                      Notify all licensed Microsoft 365 users in Halal Food Foundation.
                    </span>
                  </span>
                </label>
              </div>
            </div>
            <div className="m365-cp-drawer-footer">
              <button
                type="button"
                className="m365-cp-btn m365-cp-btn--primary"
                onClick={() => {
                  setDrawer(null);
                  setToast('Copilot mobile app recommendation notification scheduled.');
                }}
              >
                Schedule notification
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setDrawer(null)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

      {drawer === 'community' && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawer(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label="Create a Copilot community">
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">Create a Copilot community</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setDrawer(null)}>
                ×
              </button>
            </div>
            <div className="m365-cp-drawer-body">
              <p className="m365-cp-card-desc">
                Create a Viva Engage Copilot adoption community where team members can share prompts,
                ask questions, and learn best practices together.
              </p>
              <div className="m365-cp-field" style={{ marginTop: 14 }}>
                <label htmlFor="cp-comm-name">Community name</label>
                <input
                  id="cp-comm-name"
                  type="text"
                  value={communityName}
                  onChange={(e) => setCommunityName(e.target.value)}
                />
              </div>
            </div>
            <div className="m365-cp-drawer-footer">
              <button
                type="button"
                className="m365-cp-btn m365-cp-btn--primary"
                disabled={!communityName.trim()}
                onClick={() => {
                  setDrawer(null);
                  setToast(`Viva Engage community "${communityName.trim()}" created.`);
                }}
              >
                Create community
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setDrawer(null)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
