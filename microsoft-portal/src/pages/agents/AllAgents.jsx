import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  getAgents,
  saveAgents,
  deleteAgentsToTrash,
  INITIAL_AGENTS,
} from '../../utils/agentsStore';
import './Agents.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

export default function AllAgents() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(
    searchParams.get('tab') === 'requests' ? 'Requests' : 'Registry'
  );
  const [agents, setAgents] = useState(() => getAgents());
  const [selectedIds, setSelectedIds] = useState([]);
  const [statFilter, setStatFilter] = useState(
    searchParams.get('filter') === 'ownerless' ? 'ownerless' : 'total'
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [pubFilter, setPubFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [sortCol, setSortCol] = useState('lastUpdated');
  const [sortDir, setSortDir] = useState('desc');
  const [showTagBanner, setShowTagBanner] = useState(true);
  const [openMenu, setOpenMenu] = useState(null);

  // Requests tab search
  const [reqSearch, setReqSearch] = useState('');

  // Drawers
  const [addOpen, setAddOpen] = useState(false);
  const [detailAgent, setDetailAgent] = useState(null);
  const [platformsOpen, setPlatformsOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    platform: 'Copilot Studio',
    publisherType: 'Your organization',
    channel: 'Copilot Chat',
    owner: 'muhayad ola',
    tag: 'Internal',
    desc: '',
  });
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-ag-menu]')) setOpenMenu(null);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setAddOpen(false);
        setDetailAgent(null);
        setPlatformsOpen(false);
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
    const t = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const ownerlessCount = useMemo(
    () => agents.filter((a) => !a.owner || a.owner === '—').length,
    [agents]
  );

  const totalBadgeCount = 465 + (agents.length - INITIAL_AGENTS.length);

  const filteredAgents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agents
      .filter((a) => {
        if (statFilter === 'ownerless' && a.owner && a.owner !== '—') return false;
        if (q && !a.name.toLowerCase().includes(q) && !(a.platform || '').toLowerCase().includes(q)) {
          return false;
        }
        if (statusFilter !== 'All' && a.status !== statusFilter) return false;
        if (pubFilter !== 'All' && a.publisherType !== pubFilter) return false;
        if (platformFilter !== 'All' && (a.platform || 'Other') !== platformFilter) return false;
        if (channelFilter !== 'All' && a.channel !== channelFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortCol === 'name') {
          const cmp = a.name.localeCompare(b.name);
          return sortDir === 'asc' ? cmp : -cmp;
        }
        const cmp = a.lastUpdated.localeCompare(b.lastUpdated);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [agents, statFilter, search, statusFilter, pubFilter, platformFilter, channelFilter, sortCol, sortDir]);

  const allSelected =
    filteredAgents.length > 0 && filteredAgents.every((a) => selectedIds.includes(a.id));

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(filteredAgents.map((a) => a.id));
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const handleSetStatus = (ids, nextStatus) => {
    const idSet = new Set(ids);
    const next = agents.map((a) => (idSet.has(a.id) ? { ...a, status: nextStatus } : a));
    setAgents(next);
    saveAgents(next);
    if (detailAgent && idSet.has(detailAgent.id)) {
      setDetailAgent((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
    setOpenMenu(null);
    setToast(
      ids.length === 1
        ? `Agent marked as ${nextStatus}.`
        : `${ids.length} agents marked as ${nextStatus}.`
    );
  };

  const handleDeleteAgents = (ids) => {
    if (!ids.length) return;
    const { remaining } = deleteAgentsToTrash(ids);
    setAgents(remaining);
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    if (detailAgent && ids.includes(detailAgent.id)) setDetailAgent(null);
    setOpenMenu(null);
    setToast(
      ids.length === 1
        ? '1 agent moved to Deleted agents.'
        : `${ids.length} agents moved to Deleted agents.`
    );
  };

  const handleAddAgent = (e) => {
    e.preventDefault();
    if (!addForm.name.trim()) return;
    const created = {
      id: `ag-${Date.now()}`,
      name: addForm.name.trim(),
      badge: '',
      status: 'Available',
      platform: addForm.platform,
      cluster:
        addForm.platform === 'Copilot Studio'
          ? 'Copilot Studio'
          : addForm.publisherType === 'Microsoft'
          ? 'Microsoft'
          : 'Third party',
      publisherType: addForm.publisherType,
      channel: addForm.channel,
      risks: 0,
      activeUsers: 0,
      totalSessions: 0,
      sharedWith: 'All users',
      owner: addForm.owner.trim() || 'muhayad ola',
      tags: addForm.tag.trim() ? [addForm.tag.trim()] : [],
      lastUpdated: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      lastUsed: 'Never',
      desc: addForm.desc.trim() || 'Registered agent in Halal Food Foundation.',
    };
    const next = [created, ...agents];
    setAgents(next);
    saveAgents(next);
    setAddOpen(false);
    setAddForm({
      name: '',
      platform: 'Copilot Studio',
      publisherType: 'Your organization',
      channel: 'Copilot Chat',
      owner: 'muhayad ola',
      tag: 'Internal',
      desc: '',
    });
    setToast(`"${created.name}" added to the Agent registry.`);
  };

  const handleExportCsv = () => {
    const rows = [
      ['Name', 'Status', 'Platform', 'Active users', 'Total sessions', 'Shared with', 'Last updated'],
      ...filteredAgents.map((a) => [
        a.name,
        a.status,
        a.platform || '',
        a.activeUsers,
        a.totalSessions,
        a.sharedWith,
        a.lastUpdated,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'all-agents.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${filteredAgents.length} agents to CSV.`);
  };

  const hasSelection = selectedIds.length > 0;

  return (
    <div className="m365-ag-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-ag-float-wrap">
        <button
          type="button"
          className="m365-ag-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Filter, block, tag, or assign owners across all registered agents.')}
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
      <nav className="m365-ag-breadcrumb" aria-label="Breadcrumb">
        <a
          href="/ms-portal/dashboard"
          className="m365-ag-crumb-link"
          onClick={(e) => {
            e.preventDefault();
            navigate('/dashboard');
          }}
        >
          Home
        </a>
        <span aria-hidden="true">›</span>
        <span className="m365-ag-crumb-current">All agents</span>
      </nav>

      <h1 className="m365-ag-h1">All agents</h1>
      <p className="m365-ag-subtitle">
        Monitor and manage agents across your organization including agents needing attention,
        agents without owners, and agents at risk.{' '}
        <a
          href="https://learn.microsoft.com/en-us/microsoft-365/admin/manage/manage-copilot-agents-integrated-apps?view=o365-worldwide"
          target="_blank"
          rel="noreferrer"
          className="m365-ag-link"
        >
          Learn more about managing agents ↗
        </a>
      </p>

      {/* Tabs + Manage connected platforms link */}
      <div className="m365-ag-tabs-row">
        <div className="m365-ag-tabs" role="tablist" aria-label="All agents">
          {['Registry', 'Requests'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`m365-ag-tab${activeTab === tab ? ' is-active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'Registry' && (
          <button
            type="button"
            className="m365-ag-link"
            style={{ fontSize: 13 }}
            onClick={() => setPlatformsOpen(true)}
          >
            Manage connected platforms
          </button>
        )}
      </div>

      {toast && (
        <div className="m365-ag-toast" role="status">
          <span>{toast}</span>
          <button type="button" className="m365-ag-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* ================= TAB: REGISTRY ================= */}
      {activeTab === 'Registry' && (
        <>
          {showTagBanner && (
            <div className="m365-ag-banner">
              <div className="m365-ag-banner-left">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="#0f6cbd" strokeWidth="1.6">
                  <circle cx="10" cy="10" r="8" />
                  <line x1="10" y1="9" x2="10" y2="14" />
                  <circle cx="10" cy="6.5" r="0.8" fill="#0f6cbd" />
                </svg>
                <span>
                  Custom tagging is available. Organize your agents with tags to make them easier to
                  find, filter, and manage.
                </span>
              </div>
              <div className="m365-ag-banner-actions">
                <button
                  type="button"
                  className="m365-ag-btn"
                  style={{ height: 28, fontSize: 12 }}
                  onClick={() => navigate('/agents/settings')}
                >
                  Start tour
                </button>
                <button
                  type="button"
                  className="m365-ag-link"
                  style={{ fontSize: 12, color: '#424242' }}
                  onClick={() => setShowTagBanner(false)}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* KPI Stat Filter Cards */}
          <div className="m365-ag-stat-row">
            <button
              type="button"
              className={`m365-ag-stat-tile${statFilter === 'total' ? ' is-active' : ''}`}
              aria-pressed={statFilter === 'total'}
              onClick={() => setStatFilter('total')}
            >
              <span className="m365-ag-stat-lbl">Total</span>
              <span className="m365-ag-stat-val">{totalBadgeCount}</span>
              <span className="m365-ag-stat-desc">All agents that can be activated, used, or shared.</span>
            </button>

            <button
              type="button"
              className={`m365-ag-stat-tile${statFilter === 'ownerless' ? ' is-active' : ''}`}
              aria-pressed={statFilter === 'ownerless'}
              onClick={() => setStatFilter((prev) => (prev === 'ownerless' ? 'total' : 'ownerless'))}
            >
              <span className="m365-ag-stat-lbl">Without owners</span>
              <span className="m365-ag-stat-val">{ownerlessCount}</span>
              <span className="m365-ag-stat-desc">Filter to see shared agents that are missing an owner.</span>
            </button>
          </div>

          {/* Command Bar */}
          <div className="m365-ag-cmdbar" role="toolbar" aria-label="Agent commands">
            <div className="m365-ag-cmd-left">
              <button type="button" className="m365-ag-cmd-btn" onClick={() => setAddOpen(true)}>
                <span className="m365-ag-cmd-icon">+</span>
                <span>Add agent</span>
              </button>

              <button type="button" className="m365-ag-cmd-btn" onClick={handleExportCsv}>
                <span>Export</span>
              </button>

              <div className="m365-ag-menu-anchor" data-ag-menu="more-actions">
                <button
                  type="button"
                  className="m365-ag-cmd-btn"
                  onClick={() => setOpenMenu((m) => (m === 'more-actions' ? null : 'more-actions'))}
                >
                  <span>More actions</span>
                  <span>▾</span>
                </button>
                {openMenu === 'more-actions' && (
                  <div className="m365-ag-dropdown" role="menu">
                    <button
                      type="button"
                      className="m365-ag-dropdown-item"
                      onClick={() => {
                        setOpenMenu(null);
                        setToast('Manage pinned agents opened.');
                      }}
                    >
                      Manage pinned agents
                    </button>
                    <button
                      type="button"
                      className="m365-ag-dropdown-item"
                      disabled={!hasSelection}
                      onClick={() => handleSetStatus(selectedIds, 'Blocked')}
                    >
                      Block
                    </button>
                    <button
                      type="button"
                      className="m365-ag-dropdown-item"
                      disabled={!hasSelection}
                      onClick={() => handleSetStatus(selectedIds, 'Available')}
                    >
                      Unblock
                    </button>
                    <button
                      type="button"
                      className="m365-ag-dropdown-item"
                      disabled={!hasSelection}
                      onClick={() => {
                        setOpenMenu(null);
                        setToast(`Assigned owner to ${selectedIds.length} selected agent(s).`);
                      }}
                    >
                      Assign owner
                    </button>
                    <button
                      type="button"
                      className="m365-ag-dropdown-item is-danger"
                      disabled={!hasSelection}
                      onClick={() => handleDeleteAgents(selectedIds)}
                    >
                      Delete agent
                    </button>
                    <button
                      type="button"
                      className="m365-ag-dropdown-item"
                      onClick={() => {
                        setAgents(getAgents());
                        setOpenMenu(null);
                        setToast('Agent registry refreshed.');
                      }}
                    >
                      Refresh
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="m365-ag-cmd-right">
              <div className="m365-ag-search-wrap">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
                  <circle cx="9" cy="9" r="5.8" />
                  <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
                </svg>
                <input
                  type="text"
                  className="m365-ag-search-input"
                  placeholder="Search for an Agent"
                  aria-label="Search for an Agent"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Filter Pills + Row Count */}
          <div className="m365-ag-filters-bar">
            <div className="m365-ag-filter-group" role="group" aria-label="Filters">
              {/* Status */}
              <div className="m365-ag-menu-anchor" data-ag-menu="f-status">
                <button
                  type="button"
                  className={`m365-ag-filter-pill${statusFilter !== 'All' ? ' is-active' : ''}`}
                  onClick={() => setOpenMenu((m) => (m === 'f-status' ? null : 'f-status'))}
                >
                  <span>Status{statusFilter !== 'All' ? `: ${statusFilter}` : ''}</span>
                  <span>▾</span>
                </button>
                {openMenu === 'f-status' && (
                  <div className="m365-ag-dropdown" role="menu">
                    {['All', 'Available', 'Blocked'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="m365-ag-dropdown-item"
                        onClick={() => {
                          setStatusFilter(opt);
                          setOpenMenu(null);
                        }}
                      >
                        <span>{opt}</span>
                        {statusFilter === opt && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Publisher type */}
              <div className="m365-ag-menu-anchor" data-ag-menu="f-pub">
                <button
                  type="button"
                  className={`m365-ag-filter-pill${pubFilter !== 'All' ? ' is-active' : ''}`}
                  onClick={() => setOpenMenu((m) => (m === 'f-pub' ? null : 'f-pub'))}
                >
                  <span>Publisher type{pubFilter !== 'All' ? `: ${pubFilter}` : ''}</span>
                  <span>▾</span>
                </button>
                {openMenu === 'f-pub' && (
                  <div className="m365-ag-dropdown" role="menu">
                    {['All', 'Microsoft', 'External partners', 'Your organization'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="m365-ag-dropdown-item"
                        onClick={() => {
                          setPubFilter(opt);
                          setOpenMenu(null);
                        }}
                      >
                        <span>{opt}</span>
                        {pubFilter === opt && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Platform */}
              <div className="m365-ag-menu-anchor" data-ag-menu="f-plat">
                <button
                  type="button"
                  className={`m365-ag-filter-pill${platformFilter !== 'All' ? ' is-active' : ''}`}
                  onClick={() => setOpenMenu((m) => (m === 'f-plat' ? null : 'f-plat'))}
                >
                  <span>Platform{platformFilter !== 'All' ? `: ${platformFilter}` : ''}</span>
                  <span>▾</span>
                </button>
                {openMenu === 'f-plat' && (
                  <div className="m365-ag-dropdown" role="menu">
                    {['All', 'Copilot Studio', 'Microsoft', 'Other'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="m365-ag-dropdown-item"
                        onClick={() => {
                          setPlatformFilter(opt);
                          setOpenMenu(null);
                        }}
                      >
                        <span>{opt}</span>
                        {platformFilter === opt && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Channel */}
              <div className="m365-ag-menu-anchor" data-ag-menu="f-chan">
                <button
                  type="button"
                  className={`m365-ag-filter-pill${channelFilter !== 'All' ? ' is-active' : ''}`}
                  onClick={() => setOpenMenu((m) => (m === 'f-chan' ? null : 'f-chan'))}
                >
                  <span>Channel{channelFilter !== 'All' ? `: ${channelFilter}` : ''}</span>
                  <span>▾</span>
                </button>
                {openMenu === 'f-chan' && (
                  <div className="m365-ag-dropdown" role="menu">
                    {['All', 'Copilot Chat', 'Teams'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="m365-ag-dropdown-item"
                        onClick={() => {
                          setChannelFilter(opt);
                          setOpenMenu(null);
                        }}
                      >
                        <span>{opt}</span>
                        {channelFilter === opt && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <span style={{ fontSize: 12, color: '#616161' }}>
              Showing {filteredAgents.length} of {totalBadgeCount} total agents
            </span>
          </div>

          {/* 10-Column Agent Registry Table */}
          <div className="m365-ag-table-wrap">
            <table className="m365-ag-table">
              <thead>
                <tr>
                  <th style={{ width: 38 }}>
                    <input
                      type="checkbox"
                      checked={allSelected}
                      aria-label="Select all agents"
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th>
                    <button
                      type="button"
                      className="m365-ag-link"
                      style={{ color: '#424242', fontWeight: 600, fontSize: 12 }}
                      onClick={() => handleToggleSort('name')}
                    >
                      <span>Name</span>
                      {sortCol === 'name' && <span>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                    </button>
                  </th>
                  <th>Status</th>
                  <th>Platform</th>
                  <th title="Locked column — requires Agent 365">Risks 🔒</th>
                  <th>Active users</th>
                  <th>Total sessions</th>
                  <th>Shared with</th>
                  <th>
                    <button
                      type="button"
                      className="m365-ag-link"
                      style={{ color: '#424242', fontWeight: 600, fontSize: 12 }}
                      onClick={() => handleToggleSort('lastUpdated')}
                    >
                      <span>Last updated</span>
                      {sortCol === 'lastUpdated' && <span>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                    </button>
                  </th>
                  <th title="Locked column — requires Agent 365">Last used 🔒</th>
                </tr>
              </thead>

              <tbody>
                {filteredAgents.map((a) => {
                  const checked = selectedIds.includes(a.id);
                  const menuKey = `row-${a.id}`;
                  return (
                    <tr key={a.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={checked}
                          aria-label={`Select ${a.name}`}
                          onChange={() => toggleSelect(a.id)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="m365-ag-link"
                              style={{ color: '#242424', fontWeight: 600 }}
                              onClick={() => setDetailAgent(a)}
                            >
                              {a.name}
                            </button>
                            {a.badge && (
                              <span className="m365-ag-badge m365-ag-badge--copilot">{a.badge}</span>
                            )}
                          </div>

                          <div className="m365-ag-menu-anchor" data-ag-menu={menuKey}>
                            <button
                              type="button"
                              className="m365-ag-dots-btn"
                              aria-label={`Edit row ${a.name}`}
                              onClick={() => setOpenMenu((m) => (m === menuKey ? null : menuKey))}
                            >
                              <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
                                <circle cx="4.5" cy="10" r="1.4" />
                                <circle cx="10" cy="10" r="1.4" />
                                <circle cx="15.5" cy="10" r="1.4" />
                              </svg>
                            </button>
                            {openMenu === menuKey && (
                              <div className="m365-ag-dropdown m365-ag-dropdown--right" role="menu">
                                <button
                                  type="button"
                                  className="m365-ag-dropdown-item"
                                  onClick={() => {
                                    setOpenMenu(null);
                                    setDetailAgent(a);
                                  }}
                                >
                                  View details
                                </button>
                                <button
                                  type="button"
                                  className="m365-ag-dropdown-item"
                                  onClick={() =>
                                    handleSetStatus(
                                      [a.id],
                                      a.status === 'Blocked' ? 'Available' : 'Blocked'
                                    )
                                  }
                                >
                                  {a.status === 'Blocked' ? 'Unblock' : 'Block'}
                                </button>
                                <button
                                  type="button"
                                  className="m365-ag-dropdown-item is-danger"
                                  onClick={() => handleDeleteAgents([a.id])}
                                >
                                  Delete agent
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`m365-ag-badge ${
                            a.status === 'Blocked' ? 'm365-ag-badge--blocked' : 'm365-ag-badge--ok'
                          }`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td style={{ color: '#616161' }}>{a.platform}</td>
                      <td style={{ color: '#616161' }}>{a.risks}</td>
                      <td>{a.activeUsers}</td>
                      <td>{a.totalSessions}</td>
                      <td style={{ color: '#616161' }}>{a.sharedWith}</td>
                      <td style={{ color: '#424242', whiteSpace: 'nowrap' }}>{a.lastUpdated}</td>
                      <td style={{ color: '#616161' }}>{a.lastUsed}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredAgents.length === 0 && (
              <div className="m365-ag-empty">
                <h3>No agents found</h3>
                <p>Try changing or clearing your search or filters.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* ================= TAB: REQUESTS ================= */}
      {activeTab === 'Requests' && (
        <>
          <div className="m365-ag-cmdbar" role="toolbar" aria-label="Agent commands">
            <div className="m365-ag-cmd-left">
              <button
                type="button"
                className="m365-ag-cmd-btn"
                onClick={() => setToast('Agent requests refreshed.')}
              >
                <span>Refresh</span>
              </button>
            </div>
            <div className="m365-ag-cmd-right">
              <div className="m365-ag-search-wrap">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
                  <circle cx="9" cy="9" r="5.8" />
                  <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
                </svg>
                <input
                  type="text"
                  className="m365-ag-search-input"
                  placeholder="Search Agent"
                  aria-label="Search Agent"
                  value={reqSearch}
                  onChange={(e) => setReqSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="m365-ag-filters-bar">
            <div className="m365-ag-filter-group">
              <button type="button" className="m365-ag-filter-pill">State ▾</button>
              <button type="button" className="m365-ag-filter-pill">Channel ▾</button>
            </div>
          </div>

          <div className="m365-ag-table-wrap">
            <table className="m365-ag-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>State</th>
                  <th>Request type</th>
                  <th>Owner</th>
                  <th>Platform</th>
                  <th>Supported in</th>
                  <th>Last modified ↓</th>
                </tr>
              </thead>
            </table>
            <div className="m365-ag-empty">
              <h3>No agents requests pending</h3>
              <p>Requested agents for your organization will appear here.</p>
            </div>
          </div>
        </>
      )}

      {/* Add Agent Drawer */}
      {addOpen && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddOpen(false);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label="Add agent">
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">Add agent</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setAddOpen(false)}>
                ×
              </button>
            </div>
            <form id="add-agent-form" className="m365-ag-drawer-body" onSubmit={handleAddAgent}>
              <div className="m365-ag-form">
                <div className="m365-ag-field">
                  <label htmlFor="ag-name">Agent name *</label>
                  <input
                    id="ag-name"
                    type="text"
                    required
                    placeholder="e.g. Halal Compliance Reviewer"
                    value={addForm.name}
                    onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className="m365-ag-field">
                  <label htmlFor="ag-platform">Platform</label>
                  <select
                    id="ag-platform"
                    value={addForm.platform}
                    onChange={(e) => setAddForm((f) => ({ ...f, platform: e.target.value }))}
                  >
                    <option value="Copilot Studio">Copilot Studio</option>
                    <option value="Microsoft">Microsoft</option>
                    <option value="">Other</option>
                  </select>
                </div>
                <div className="m365-ag-field">
                  <label htmlFor="ag-pub">Publisher type</label>
                  <select
                    id="ag-pub"
                    value={addForm.publisherType}
                    onChange={(e) => setAddForm((f) => ({ ...f, publisherType: e.target.value }))}
                  >
                    <option value="Your organization">Your organization</option>
                    <option value="Microsoft">Microsoft</option>
                    <option value="External partners">External partners</option>
                  </select>
                </div>
                <div className="m365-ag-field">
                  <label htmlFor="ag-owner">Owner</label>
                  <input
                    id="ag-owner"
                    type="text"
                    value={addForm.owner}
                    onChange={(e) => setAddForm((f) => ({ ...f, owner: e.target.value }))}
                  />
                </div>
                <div className="m365-ag-field">
                  <label htmlFor="ag-tag">Tag</label>
                  <input
                    id="ag-tag"
                    type="text"
                    value={addForm.tag}
                    onChange={(e) => setAddForm((f) => ({ ...f, tag: e.target.value }))}
                  />
                </div>
                <div className="m365-ag-field">
                  <label htmlFor="ag-desc">Description</label>
                  <textarea
                    id="ag-desc"
                    rows={3}
                    value={addForm.desc}
                    onChange={(e) => setAddForm((f) => ({ ...f, desc: e.target.value }))}
                  />
                </div>
              </div>
            </form>
            <div className="m365-ag-drawer-footer">
              <button type="submit" form="add-agent-form" className="m365-ag-btn m365-ag-btn--primary">
                Add to registry
              </button>
              <button type="button" className="m365-ag-btn" onClick={() => setAddOpen(false)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Agent Details Drawer */}
      {detailAgent && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailAgent(null);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label={detailAgent.name}>
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">{detailAgent.name}</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setDetailAgent(null)}>
                ×
              </button>
            </div>
            <div className="m365-ag-drawer-body">
              <p className="m365-ag-card-cap" style={{ fontSize: 14, color: '#424242', marginBottom: 18 }}>
                {detailAgent.desc}
              </p>
              <div className="m365-ag-form">
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Status</div>
                  <div style={{ fontWeight: 600 }}>{detailAgent.status}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Publisher type</div>
                  <div>{detailAgent.publisherType}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Platform</div>
                  <div>{detailAgent.platform || 'Other'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Owner</div>
                  <div>{detailAgent.owner || 'Unassigned'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Last updated</div>
                  <div>{detailAgent.lastUpdated}</div>
                </div>
              </div>
            </div>
            <div className="m365-ag-drawer-footer">
              <button
                type="button"
                className="m365-ag-btn"
                onClick={() =>
                  handleSetStatus(
                    [detailAgent.id],
                    detailAgent.status === 'Blocked' ? 'Available' : 'Blocked'
                  )
                }
              >
                {detailAgent.status === 'Blocked' ? 'Unblock agent' : 'Block agent'}
              </button>
              <button
                type="button"
                className="m365-ag-btn m365-ag-btn--danger"
                onClick={() => handleDeleteAgents([detailAgent.id])}
              >
                Delete agent
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Manage Connected Platforms Drawer */}
      {platformsOpen && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPlatformsOpen(false);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label="Manage connected platforms">
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">Connected platforms</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setPlatformsOpen(false)}>
                ×
              </button>
            </div>
            <div className="m365-ag-drawer-body">
              <p className="m365-ag-card-cap" style={{ fontSize: 13, color: '#424242' }}>
                No external agent platforms connected yet. Connect Azure AI Foundry, ServiceNow, or
                other partner platforms to sync agents into your registry.
              </p>
            </div>
            <div className="m365-ag-drawer-footer">
              <button type="button" className="m365-ag-btn m365-ag-btn--primary" onClick={() => setPlatformsOpen(false)}>
                Done
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
