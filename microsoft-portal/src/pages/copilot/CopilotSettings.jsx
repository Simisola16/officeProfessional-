import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './Copilot.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const OPTIMIZE_GROUPS_META = [
  {
    id: 'deployment',
    title: 'Deployment essentials',
    desc: 'Take the required and recommended actions to deploy and start using Copilot and Copilot Chat.',
    totalActions: 4,
  },
  {
    id: 'security',
    title: 'Data security',
    desc: 'Copilot is secure by default and grounded in enterprise security, privacy, and compliance standards. To review and update data security controls, go to the Security tab in Copilot Hub.',
    totalActions: 4,
  },
  {
    id: 'workflow',
    title: 'Workflow enablement',
    desc: 'Allow users to access and use business data through Copilot connectors, and discover agents that automate tasks across your organisation.',
    totalActions: 6,
  },
  {
    id: 'experience',
    title: 'User experiences',
    desc: 'Enable smarter workflows and faster user onboarding by configuring high-value Copilot scenarios.',
    totalActions: 5,
  },
];

const INITIAL_OPTIMIZE_ROWS = [
  // Deployment essentials (4)
  { id: 'opt-1', group: 'deployment', name: 'Get users on a supported update channel', status: 'Completed', priority: 'Required', impact: 'Users not on supported channels: 0%' },
  { id: 'opt-2', group: 'deployment', name: 'Turn on web search for Microsoft 365 Copilot and Microsoft 365 Copilot Chat', status: 'Completed', priority: 'Required', impact: 'On for everyone' },
  { id: 'opt-3', group: 'deployment', name: 'Assign the AI Administrator role', status: 'Completed', priority: 'Recommended', impact: 'Admin assigned' },
  { id: 'opt-4', group: 'deployment', name: 'Allow Copilot access for your users', status: 'Completed', priority: 'Required', impact: 'On for everyone' },

  // Data security (4)
  { id: 'opt-5', group: 'security', name: 'Prevent data leakage in Copilot interactions', status: 'Action required', priority: 'Required', impact: 'Off for everyone' },
  { id: 'opt-6', group: 'security', name: 'Prevent SharePoint content from being overshared', status: 'Action required', priority: 'Required', impact: 'Files protected : 0%' },
  { id: 'opt-7', group: 'security', name: 'Enhance data compliance for Copilot interactions', status: 'Action recommended', priority: 'Recommended', impact: 'Actions completed : 55%' },
  { id: 'opt-8', group: 'security', name: 'Turn on audit logs for your org', status: 'Completed', priority: 'Required', impact: 'On for everyone' },

  // Workflow enablement (6)
  { id: 'opt-9', group: 'workflow', name: 'Enable connectors', status: 'Action required', priority: 'Required', impact: 'No connectors available to users' },
  { id: 'opt-10', group: 'workflow', name: 'Deploy agents to your organization', status: 'Action recommended', priority: 'Recommended', impact: 'Not on for everyone' },
  { id: 'opt-11', group: 'workflow', name: 'Allow agent access for users', status: 'Completed', priority: 'Recommended', impact: 'On for everyone' },
  { id: 'opt-12', group: 'workflow', name: 'Allow access to agents built by your org', status: 'Completed', priority: 'Recommended', impact: 'On for everyone' },
  { id: 'opt-13', group: 'workflow', name: 'Allow access to agents built by external providers', status: 'Completed', priority: 'Recommended', impact: 'On for everyone' },
  { id: 'opt-14', group: 'workflow', name: 'Allow access to agents built by Microsoft', status: 'Completed', priority: 'Recommended', impact: 'On for everyone' },

  // User experiences (4 visible rows, 3 completed of 5 reported)
  { id: 'opt-15', group: 'experience', name: 'Allow Anthropic as Microsoft subprocessor', status: 'Action recommended', priority: 'Recommended', impact: 'Off for everyone' },
  { id: 'opt-16', group: 'experience', name: 'Pin Copilot in the Microsoft 365 apps', status: 'Completed', priority: 'Recommended', impact: 'On for everyone' },
  { id: 'opt-17', group: 'experience', name: 'Turn on multimodal input and output for Copilot', status: 'Completed', priority: 'Recommended', impact: 'On for everyone' },
  { id: 'opt-18', group: 'experience', name: 'Copilot in Teams meetings', status: 'Completed', priority: 'Recommended', impact: 'On for everyone' },
];

const ALL_26_SETTINGS = [
  { id: 's-1', name: 'Web search for Microsoft Copilot', desc: 'Provide Copilot with additional functionality by allowing access to web search', appliesTo: ['Microsoft Copilot', 'Copilot Chat', 'Copilot Code'], enabled: true },
  { id: 's-2', name: 'Screen and camera sharing', desc: 'Allow users to share their screens and cameras in the Microsoft 365 Copilot', appliesTo: ['Microsoft Copilot', 'Microsoft Copilot app'], enabled: true },
  { id: 's-3', name: 'Pin Copilot Chat', desc: 'Choose whether users have Copilot Chat pinned across their experiences', appliesTo: ['Copilot Chat', 'Microsoft Copilot app', 'Microsoft 365', 'Windows'], enabled: true },
  { id: 's-4', name: 'Opal (Frontier)', desc: 'Choose which users in your organization can access Opal (Frontier)', appliesTo: ['Microsoft Copilot'], enabled: false },
  { id: 's-5', name: 'Fabric data in Microsoft Copilot', desc: 'Manage access to Microsoft Fabric data for Microsoft Copilot', appliesTo: ['Microsoft Copilot'], enabled: true },
  { id: 's-6', name: 'Experimental and preview AI models', desc: 'Manage external experimental and preview AI models', appliesTo: ['Copilot Studio', 'Microsoft Copilot', 'Microsoft 365', 'Cowork'], enabled: false },
  { id: 's-7', name: 'Custom link for blocked Microsoft Copilot app', desc: 'Provide a link to explain why the Microsoft Copilot app is blocked for the users', appliesTo: ['Microsoft Copilot app'], enabled: false },
  { id: 's-8', name: 'Copilot video generation', desc: 'Manage whether users can create generative AI videos with Copilot', appliesTo: ['Microsoft Copilot', 'Clipchamp'], enabled: true },
  { id: 's-9', name: 'Copilot response sharing', desc: 'Allow users to share Copilot responses and manage sharing restrictions for content with sensitivity labels', appliesTo: ['Microsoft Copilot'], enabled: true },
  { id: 's-10', name: 'Copilot pay-as-you-go billing', desc: 'Set up pay-as-you-go billing for Copilot and related agents to pay only for what people in your organization use', appliesTo: ['Copilot Chat'], enabled: false },
  { id: 's-11', name: 'Copilot in Teams meetings', desc: 'Go to the Microsoft Teams admin center to change how Copilot is used in meetings', appliesTo: ['Copilot in Microsoft Teams'], enabled: true },
  { id: 's-12', name: 'Copilot in Power Platform and Dynamics 365', desc: 'Manage more settings related to Copilot and agents in Power Platform and Dynamics 365', appliesTo: ['Microsoft Copilot'], enabled: true },
  { id: 's-13', name: 'Copilot in Edge', desc: 'Copilot in Edge gives your organization AI-powered chat for work with enterprise data protection', appliesTo: ['Microsoft Edge'], enabled: true },
  { id: 's-14', name: 'Copilot image generation', desc: 'Manage whether users can generate images with Copilot', appliesTo: ['Microsoft Copilot', 'Designer'], enabled: true },
  { id: 's-15', name: 'Copilot Frontier', desc: 'Enable exclusive early access program in your organization', appliesTo: ['Microsoft Copilot'], enabled: false },
  { id: 's-16', name: 'Copilot Custom Dictionary', desc: 'Manage custom dictionaries for your organization', appliesTo: ['Microsoft Teams'], enabled: false },
  { id: 's-17', name: 'Copilot connector email notification', desc: 'Allow Microsoft to send email notifications about issues with Microsoft 365 Copilot connectors', appliesTo: ['Microsoft Copilot'], enabled: true },
  { id: 's-18', name: 'Copilot AI disclaimer', desc: 'Choose how prominently the AI disclaimer is shown to users in Microsoft Copilot', appliesTo: ['Microsoft Copilot', 'Copilot Chat'], enabled: true },
  { id: 's-19', name: 'Business Applications data in Work IQ available to Copilot', desc: 'Manage access to business data for Copilot, and extend Copilot availability into Dynamics and Power Apps', appliesTo: ['Microsoft Copilot', 'Copilot Chat'], enabled: true },
  { id: 's-20', name: 'Azure DevOps data in Microsoft Copilot', desc: 'Connect Azure DevOps data to Microsoft Copilot', appliesTo: ['Microsoft Copilot'], enabled: false },
  { id: 's-21', name: 'AI providers operating as Microsoft subprocessors', desc: 'Manage external AI providers that are Microsoft subprocessors', appliesTo: ['Copilot Studio', 'Microsoft Copilot', 'Microsoft 365', 'Cowork'], enabled: false },
  { id: 's-22', name: 'AI providers operating as independent processors', desc: 'Manage third-party model providers running outside of Microsoft', appliesTo: ['Copilot Studio', 'Microsoft Copilot', 'Microsoft 365', 'Cowork'], enabled: false },
  { id: 's-23', name: 'AI experiences enabled by usage-based billing', desc: 'Manage consumptive features and services for your organization', appliesTo: ['Microsoft Copilot', 'Cowork'], enabled: false },
  { id: 's-24', name: 'Agents', desc: 'Control how your users can create and use agents', appliesTo: ['Microsoft Copilot'], enabled: true },
  { id: 's-25', name: 'Advanced package uploads', desc: 'Control who can upload advanced agent and plugin packages in Microsoft Copilot.', appliesTo: ['Microsoft Copilot'], enabled: false },
  { id: 's-26', name: 'Access requests to usage-based billing experiences', desc: 'Control how users discover and request access to features and agents that use usage-based billing', appliesTo: ['Cowork', 'Copilot Code'], enabled: false },
];

function StatusDot({ status }) {
  const cls =
    status === 'Completed'
      ? 'm365-cp-dot--green'
      : status === 'Action required'
      ? 'm365-cp-dot--red'
      : 'm365-cp-dot--amber';
  return <span className={`m365-cp-dot ${cls}`} />;
}

function GroupBadgeIcon({ rows }) {
  const hasReq = rows.some((r) => r.status === 'Action required');
  const hasRec = rows.some((r) => r.status === 'Action recommended');
  if (hasReq) {
    return (
      <svg width="16" height="16" viewBox="0 0 20 20" fill="#c42b1c" aria-hidden="true">
        <path d="M10 2l8 8-8 8-8-8 8-8z" />
        <rect x="9.1" y="6" width="1.8" height="5" rx="0.8" fill="#ffffff" />
        <circle cx="10" cy="13.4" r="1" fill="#ffffff" />
      </svg>
    );
  }
  if (hasRec) {
    return (
      <svg width="16" height="16" viewBox="0 0 20 20" fill="#d83b01" aria-hidden="true">
        <path d="M10 2.5L18.2 17H1.8L10 2.5z" />
        <rect x="9.1" y="7.5" width="1.8" height="4.8" rx="0.8" fill="#ffffff" />
        <circle cx="10" cy="14.4" r="1" fill="#ffffff" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="#107c10" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <path d="M6.4 10.2l2.4 2.4 4.8-4.8" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function CopilotSettings() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('Optimize'); // 'Optimize' | 'View all'
  const [optRows, setOptRows] = useState(INITIAL_OPTIMIZE_ROWS);
  const [optFilter, setOptFilter] = useState('All'); // 'All' | 'Required' | 'Recommended' | 'Optional'
  const [expandedGroups, setExpandedGroups] = useState({
    deployment: false,
    security: true,
    workflow: true,
    experience: true,
  });

  // View all state
  const [allSettings, setAllSettings] = useState(ALL_26_SETTINGS);
  const [viewAllSearch, setViewAllSearch] = useState('');
  const [sortDesc, setSortDesc] = useState(true);

  // Active configuration drawer
  const [selectedOptRow, setSelectedOptRow] = useState(null);
  const [selectedSetting, setSelectedSetting] = useState(null);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setSelectedOptRow(null);
        setSelectedSetting(null);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const requiredPendingCount = optRows.filter((r) => r.status === 'Action required').length;
  const recommendedPendingCount = optRows.filter((r) => r.status === 'Action recommended').length;
  const optionalPendingCount = 0;

  const filteredOptRows = useMemo(() => {
    if (optFilter === 'Required') return optRows.filter((r) => r.status === 'Action required');
    if (optFilter === 'Recommended') return optRows.filter((r) => r.status === 'Action recommended');
    if (optFilter === 'Optional') return [];
    return optRows;
  }, [optRows, optFilter]);

  const filteredAllSettings = useMemo(() => {
    const q = viewAllSearch.trim().toLowerCase();
    return [...allSettings]
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.desc.toLowerCase().includes(q) ||
          s.appliesTo.some((a) => a.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => (sortDesc ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)));
  }, [allSettings, viewAllSearch, sortDesc]);

  const toggleGroup = (gid) => {
    setExpandedGroups((prev) => ({ ...prev, [gid]: !prev[gid] }));
  };

  const handleSaveOptRow = (newStatus) => {
    if (!selectedOptRow) return;
    setOptRows((prev) =>
      prev.map((r) =>
        r.id === selectedOptRow.id
          ? {
              ...r,
              status: newStatus,
              impact: newStatus === 'Completed' ? 'On for everyone' : r.impact,
            }
          : r
      )
    );
    setToast(`Updated "${selectedOptRow.name}" to ${newStatus}.`);
    setSelectedOptRow(null);
  };

  const handleToggleSettingEnabled = (settingId, nextVal) => {
    setAllSettings((prev) =>
      prev.map((s) => (s.id === settingId ? { ...s, enabled: nextVal } : s))
    );
    setSelectedSetting((prev) => (prev ? { ...prev, enabled: nextVal } : null));
  };

  return (
    <div className="m365-cp-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-cp-float-btn-wrap">
        <button
          type="button"
          className="m365-cp-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Review Optimize recommendations or search all 26 Copilot settings.')}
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
        <span className="m365-cp-crumb-sep" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polyline points="6 4 10 8 6 12" />
          </svg>
        </span>
        <span className="m365-cp-crumb-current">Copilot settings</span>
      </nav>

      <h1 className="m365-cp-h1">Copilot settings</h1>

      {/* Tabs: Optimize | View all */}
      <div className="m365-cp-tabs" role="tablist" aria-label="Copilot settings views">
        {['Optimize', 'View all'].map((tab) => (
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
          <button type="button" className="m365-cp-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* ================= TAB: OPTIMIZE ================= */}
      {activeTab === 'Optimize' && (
        <>
          <p className="m365-cp-subtitle">
            Optimized Copilot settings help ensure your organization gets the best possible AI
            experience by improving security, accuracy, collaboration, and overall Copilot
            effectiveness. Learn more about{' '}
            <a
              href="https://go.microsoft.com/fwlink/?LinkId=2365722"
              target="_blank"
              rel="noreferrer"
              className="m365-cp-link"
            >
              Optimizing your Microsoft 365 Copilot configuration settings.
            </a>
          </p>

          {/* 4 Category Progress Cards */}
          <div className="m365-cp-grid-4">
            {OPTIMIZE_GROUPS_META.map((grp) => {
              const grpRows = optRows.filter((r) => r.group === grp.id);
              const completed = grpRows.filter((r) => r.status === 'Completed').length;
              const pct = Math.round((completed / grp.totalActions) * 100);
              return (
                <article key={grp.id} className="m365-cp-opt-card">
                  <strong style={{ fontSize: 14, color: '#242424' }}>{grp.title}</strong>
                  <div className="m365-cp-opt-top">
                    <span>Your progress:</span>
                    <span className="m365-cp-opt-pct">{pct}%</span>
                  </div>
                  <div className="m365-cp-progress-track">
                    <div
                      className={`m365-cp-progress-fill${pct === 100 ? ' m365-cp-progress-fill--done' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div style={{ fontSize: 11, color: '#616161', textAlign: 'right' }}>
                    {completed} out of {grp.totalActions} actions completed
                  </div>
                  <p style={{ margin: '4px 0 0 0', fontSize: 12, lineHeight: '17px', color: '#424242' }}>
                    {grp.desc}
                  </p>
                </article>
              );
            })}
          </div>

          {/* 3 Filter KPI Tiles: Required | Recommended | Optional */}
          <div className="m365-cp-kpi-filters" role="group" aria-label="Filter optimization actions">
            {[
              { id: 'Required', label: 'Required', count: requiredPendingCount },
              { id: 'Recommended', label: 'Recommended', count: recommendedPendingCount },
              { id: 'Optional', label: 'Optional', count: optionalPendingCount },
            ].map((tile) => {
              const active = optFilter === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  className={`m365-cp-kpi-tile${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setOptFilter((prev) => (prev === tile.id ? 'All' : tile.id))}
                >
                  <span className="m365-cp-kpi-tile-lbl">{tile.label}</span>
                  <span className="m365-cp-kpi-tile-num">{tile.count}</span>
                </button>
              );
            })}
          </div>

          {/* Grouped Table */}
          {filteredOptRows.length === 0 ? (
            <div className="m365-cp-empty-center" style={{ padding: '48px 16px' }}>
              <h4>We didn&apos;t find anything to show here</h4>
              <p>There are currently no {optFilter.toLowerCase()} actions pending.</p>
              <button type="button" className="m365-cp-link" onClick={() => setOptFilter('All')}>
                Show all actions
              </button>
            </div>
          ) : (
            <div className="m365-cp-table-wrap">
              <table className="m365-cp-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th style={{ width: 210 }}>Status ↓</th>
                    <th style={{ width: 260 }}>Impact</th>
                  </tr>
                </thead>
                <tbody>
                  {OPTIMIZE_GROUPS_META.map((grp) => {
                    const grpRows = filteredOptRows.filter((r) => r.group === grp.id);
                    if (grpRows.length === 0) return null;
                    const isExpanded = optFilter !== 'All' || expandedGroups[grp.id];
                    return (
                      <FragmentGroup
                        key={grp.id}
                        group={grp}
                        rows={grpRows}
                        expanded={isExpanded}
                        onToggle={() => toggleGroup(grp.id)}
                        onSelectRow={setSelectedOptRow}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ================= TAB: VIEW ALL (All 26 Settings) ================= */}
      {activeTab === 'View all' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
            <div className="m365-cp-search-wrap" style={{ width: 280 }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
                <circle cx="9" cy="9" r="5.8" />
                <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
              </svg>
              <input
                type="text"
                className="m365-cp-search-input"
                placeholder="Search all Copilot settings"
                aria-label="Search all Copilot settings"
                value={viewAllSearch}
                onChange={(e) => setViewAllSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="m365-cp-table-wrap">
            <table className="m365-cp-table">
              <thead>
                <tr>
                  <th style={{ width: '30%' }}>
                    <button
                      type="button"
                      className="m365-cp-link"
                      style={{ color: '#242424', fontWeight: 600, fontSize: 12 }}
                      onClick={() => setSortDesc((v) => !v)}
                    >
                      <span>Name</span>
                      <span>{sortDesc ? '↓' : '↑'}</span>
                    </button>
                  </th>
                  <th style={{ width: '44%' }}>Description</th>
                  <th style={{ width: '26%' }}>Applies to</th>
                </tr>
              </thead>
              <tbody>
                {filteredAllSettings.map((s) => (
                  <tr
                    key={s.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedSetting(s)}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 6,
                            background: 'linear-gradient(135deg, #ebf3fc 0%, #f3e8ff 100%)',
                            color: '#0f6cbd',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <circle cx="10" cy="10" r="3" />
                            <path d="M10 3v2M10 15v2M3 10h2M15 10h2" strokeLinecap="round" />
                          </svg>
                        </span>
                        <span style={{ fontWeight: 600, color: '#242424' }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ color: '#424242' }}>{s.desc}</td>
                    <td>
                      <div className="m365-cp-applies-wrap">
                        {s.appliesTo.map((prod) => (
                          <span key={prod} className="m365-cp-applies-pill">
                            {prod}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Drawer for Optimize Action Row */}
      {selectedOptRow && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOptRow(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label={selectedOptRow.name}>
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">{selectedOptRow.name}</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setSelectedOptRow(null)}>
                ×
              </button>
            </div>
            <div className="m365-cp-drawer-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <StatusDot status={selectedOptRow.status} />
                <strong>{selectedOptRow.status}</strong>
                <span style={{ color: '#616161', fontSize: 13 }}>• {selectedOptRow.impact}</span>
              </div>
              <p className="m365-cp-card-desc">
                Configure this optimization action for Halal Food Foundation. Marking this control
                as enabled updates your Copilot optimization score immediately.
              </p>
            </div>
            <div className="m365-cp-drawer-footer">
              <button
                type="button"
                className="m365-cp-btn m365-cp-btn--primary"
                onClick={() => handleSaveOptRow('Completed')}
              >
                Mark as completed
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setSelectedOptRow(null)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Drawer for View All Setting */}
      {selectedSetting && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSetting(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label={selectedSetting.name}>
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">{selectedSetting.name}</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setSelectedSetting(null)}>
                ×
              </button>
            </div>
            <div className="m365-cp-drawer-body">
              <p className="m365-cp-card-desc">{selectedSetting.desc}</p>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: '#616161', marginBottom: 6 }}>Applies to</div>
                <div className="m365-cp-applies-wrap">
                  {selectedSetting.appliesTo.map((prod) => (
                    <span key={prod} className="m365-cp-applies-pill">
                      {prod}
                    </span>
                  ))}
                </div>
              </div>
              <div className="m365-cp-radio-group">
                <label className={`m365-cp-radio-option${selectedSetting.enabled ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="setting-toggle"
                    checked={selectedSetting.enabled}
                    onChange={() => handleToggleSettingEnabled(selectedSetting.id, true)}
                  />
                  <span>
                    <span className="m365-cp-radio-title">Allow for all users</span>
                    <span className="m365-cp-radio-desc">Enabled across Halal Food Foundation.</span>
                  </span>
                </label>
                <label className={`m365-cp-radio-option${!selectedSetting.enabled ? ' is-selected' : ''}`}>
                  <input
                    type="radio"
                    name="setting-toggle"
                    checked={!selectedSetting.enabled}
                    onChange={() => handleToggleSettingEnabled(selectedSetting.id, false)}
                  />
                  <span>
                    <span className="m365-cp-radio-title">Do not allow</span>
                    <span className="m365-cp-radio-desc">Restrict this experience for all users.</span>
                  </span>
                </label>
              </div>
            </div>
            <div className="m365-cp-drawer-footer">
              <button
                type="button"
                className="m365-cp-btn m365-cp-btn--primary"
                onClick={() => {
                  setToast(`Saved "${selectedSetting.name}" setting.`);
                  setSelectedSetting(null);
                }}
              >
                Save
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setSelectedSetting(null)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}

function FragmentGroup({ group, rows, expanded, onToggle, onSelectRow }) {
  return (
    <>
      <tr className="m365-cp-group-row" onClick={onToggle}>
        <td colSpan={3}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: '#616161', width: 12 }}>
              {expanded ? '⌄' : '›'}
            </span>
            <GroupBadgeIcon rows={rows} />
            <span>{group.title}</span>
          </div>
        </td>
      </tr>
      {expanded &&
        rows.map((r) => (
          <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => onSelectRow(r)}>
            <td style={{ paddingLeft: 38 }}>{r.name}</td>
            <td>
              <span className="m365-cp-state-ready">
                <StatusDot status={r.status} />
                <span>{r.status}</span>
              </span>
            </td>
            <td style={{ color: '#424242' }}>{r.impact}</td>
          </tr>
        ))}
    </>
  );
}
