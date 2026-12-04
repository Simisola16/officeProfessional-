import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAgents, INITIAL_AGENTS } from '../../utils/agentsStore';
import './Agents.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

export default function AgentMap() {
  const navigate = useNavigate();

  const [agents] = useState(() => getAgents());
  const [workspaceTabs, setWorkspaceTabs] = useState([{ id: 'all', label: 'All agents' }]);
  const [activeTabId, setActiveTabId] = useState('all');

  // Filter panel
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [activeStat, setActiveStat] = useState('total'); // 'total' | 'risk' | 'ownerless' | 'unmanaged'
  const [clusterBy, setClusterBy] = useState('Platform'); // 'Platform' | 'Tag'
  const [statusFilter, setStatusFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');

  // Canvas state
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [expandedClusters, setExpandedClusters] = useState({
    'Copilot Studio platform': false,
    'Microsoft platform': true,
    'Third party platform': false,
  });
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setSelectedAgent(null);
        setFullscreen(false);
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

  const totalCount = 465 + (agents.length - INITIAL_AGENTS.length);
  const hasFilter =
    Boolean(search.trim()) ||
    activeStat !== 'total' ||
    statusFilter !== 'All' ||
    platformFilter !== 'All';

  const filteredAgents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agents.filter((a) => {
      if (activeStat === 'risk' && a.risks === 0) return false;
      if (activeStat === 'ownerless' && a.owner && a.owner !== '—') return false;
      if (activeStat === 'unmanaged') return false;
      if (q && !a.name.toLowerCase().includes(q)) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (platformFilter !== 'All' && a.cluster !== platformFilter) return false;
      return true;
    });
  }, [agents, activeStat, search, statusFilter, platformFilter]);

  const clusters = useMemo(() => {
    if (clusterBy === 'Tag') {
      const tagMap = new Map();
      filteredAgents.forEach((a) => {
        const tag = (a.tags && a.tags[0]) || 'Untagged';
        if (!tagMap.has(tag)) tagMap.set(tag, []);
        tagMap.get(tag).push(a);
      });
      return Array.from(tagMap.entries()).map(([tag, list]) => ({
        id: `Tag: ${tag}`,
        title: tag,
        totalLabel: list.length,
        color: '#0f6cbd',
        items: list,
      }));
    }

    const csItems = filteredAgents.filter((a) => a.cluster === 'Copilot Studio');
    const msItems = filteredAgents.filter((a) => a.cluster === 'Microsoft');
    const tpItems = filteredAgents.filter((a) => a.cluster === 'Third party');

    return [
      {
        id: 'Copilot Studio platform',
        title: 'Copilot Studio platform',
        totalLabel: hasFilter ? csItems.length : Math.max(1, csItems.length),
        color: '#7719aa',
        items: csItems,
      },
      {
        id: 'Microsoft platform',
        title: 'Microsoft platform',
        totalLabel: hasFilter ? msItems.length : 30,
        color: '#0f6cbd',
        items: msItems,
      },
      {
        id: 'Third party platform',
        title: 'Third party platform',
        totalLabel: hasFilter ? tpItems.length : 434 + (agents.length - INITIAL_AGENTS.length),
        color: '#038387',
        items: tpItems,
      },
    ];
  }, [clusterBy, filteredAgents, hasFilter, agents.length]);

  const toggleCluster = (id) => {
    setExpandedClusters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExpandAll = () => {
    const next = {};
    clusters.forEach((c) => {
      next[c.id] = true;
    });
    setExpandedClusters(next);
  };

  const handleSpawnTab = () => {
    if (!hasFilter) return;
    const label = search.trim()
      ? `Search: ${search.trim()}`
      : platformFilter !== 'All'
      ? platformFilter
      : statusFilter !== 'All'
      ? `Status: ${statusFilter}`
      : `Filtered view`;
    const id = `tab-${Date.now()}`;
    setWorkspaceTabs((prev) => [...prev, { id, label }]);
    setActiveTabId(id);
    setToast(`Opened "${label}" in a new workspace tab.`);
  };

  return (
    <div className="m365-ag-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-ag-float-wrap">
        <button
          type="button"
          className="m365-ag-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Click any platform cluster on the Agent map to expand its agents.')}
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
        <span className="m365-ag-crumb-current">Agent map</span>
      </nav>

      <h1 className="m365-ag-h1">Agent map</h1>
      <p className="m365-ag-subtitle">
        Visualize how agents are distributed across platforms. Explore connections, filter by
        status, and zoom into specific clusters to understand your agent ecosystem.{' '}
        <a
          href="https://learn.microsoft.com/microsoft-365/admin/manage/agent-map?view=o365-worldwide"
          target="_blank"
          rel="noreferrer"
          className="m365-ag-link"
        >
          Learn more ↗
        </a>
      </p>

      {/* Workspace Tabs */}
      <div className="m365-ag-tabs-row">
        <div className="m365-ag-tabs" role="tablist" aria-label="Agent workspace tabs">
          {workspaceTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTabId === t.id}
              className={`m365-ag-tab${activeTabId === t.id ? ' is-active' : ''}`}
              onClick={() => setActiveTabId(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="m365-ag-toast" role="status">
          <span>{toast}</span>
          <button type="button" className="m365-ag-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* Interactive Agent Relationship Graph Canvas */}
      <div
        className={`m365-ag-map-canvas${fullscreen ? ' is-fullscreen' : ''}`}
        aria-label="Agent relationship graph"
      >
        {/* Left Overlay Filter Panel */}
        <aside
          className={`m365-ag-map-panel${panelCollapsed ? ' is-collapsed' : ''}`}
          aria-label="Agent map filters"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <strong style={{ fontSize: 14 }}>Filters</strong>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 12 }}
              onClick={() => setPanelCollapsed((v) => !v)}
            >
              {panelCollapsed ? 'Show filters' : 'Less filters'}
            </button>
          </div>

          {!panelCollapsed && (
            <>
              <div className="m365-ag-search-wrap" style={{ width: '100%' }}>
                <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
                  <circle cx="9" cy="9" r="5.8" />
                  <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
                </svg>
                <input
                  type="text"
                  className="m365-ag-search-input"
                  placeholder="Search agents"
                  aria-label="Search agents"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="m365-ag-map-kpis">
                {[
                  { id: 'total', label: 'Total agents', val: totalCount },
                  { id: 'risk', label: 'Agents at risk', val: 0 },
                  { id: 'ownerless', label: 'Agents without owners', val: 0 },
                  { id: 'unmanaged', label: 'Unmanaged agents', val: 0 },
                ].map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    className={`m365-ag-map-kpi${activeStat === k.id ? ' is-active' : ''}`}
                    aria-pressed={activeStat === k.id}
                    onClick={() => setActiveStat(k.id)}
                  >
                    <div style={{ fontSize: 11, color: '#616161', lineHeight: '14px' }}>{k.label}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{k.val}</div>
                  </button>
                ))}
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Cluster by</div>
                <div style={{ display: 'flex', gap: 16 }}>
                  {['Platform', 'Tag'].map((mode) => (
                    <label key={mode} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="clusterBy"
                        checked={clusterBy === mode}
                        onChange={() => setClusterBy(mode)}
                      />
                      <span>{mode}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Filter by</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <select
                    className="m365-ag-time-select"
                    style={{ height: 30 }}
                    aria-label="Filter by Status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="All">Status: All</option>
                    <option value="Available">Status: Available</option>
                    <option value="Blocked">Status: Blocked</option>
                  </select>

                  <select
                    className="m365-ag-time-select"
                    style={{ height: 30 }}
                    aria-label="Filter by Platform"
                    value={platformFilter}
                    onChange={(e) => setPlatformFilter(e.target.value)}
                  >
                    <option value="All">Platform: All</option>
                    <option value="Copilot Studio">Copilot Studio</option>
                    <option value="Microsoft">Microsoft</option>
                    <option value="Third party">Third party</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </aside>

        {/* Top-Right Canvas Toolbar (9 Controls) */}
        <div className="m365-ag-map-toolbar" role="toolbar" aria-label="Agent map canvas controls">
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title="Select agents"
            onClick={() => setToast('Click any agent node inside a cluster to inspect it.')}
          >
            Select agents
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            disabled={!hasFilter}
            title="Apply a filter to open this view in a new tab"
            onClick={handleSpawnTab}
          >
            + New tab
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title="Fit to View"
            onClick={() => setZoom(1)}
          >
            Fit
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title="Zoom In"
            onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.15).toFixed(2)))}
          >
            +
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title="Zoom Out"
            onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
          >
            −
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title="Expand all"
            onClick={handleExpandAll}
          >
            Expand all
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title="Settings"
            onClick={() => navigate('/agents/settings')}
          >
            ⚙
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title="Help"
            onClick={() => setToast('Zoom, cluster by Platform or Tag, and click any cluster to inspect agents.')}
          >
            ?
          </button>
          <button
            type="button"
            className="m365-ag-map-tool-btn"
            title={fullscreen ? 'Exit full screen' : 'Enter full screen'}
            onClick={() => setFullscreen((v) => !v)}
          >
            {fullscreen ? '⤢' : '⛶'}
          </button>
        </div>

        {/* Center Interactive Graph Stage */}
        <div className="m365-ag-map-stage">
          <div className="m365-ag-map-graph" style={{ transform: `scale(${zoom})` }}>
            <div className="m365-ag-map-root-node">
              <span>Halal Food Foundation</span>
              <span
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  padding: '2px 8px',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              >
                {totalCount} agents
              </span>
            </div>

            {/* Connector lines SVG */}
            <svg width="560" height="36" viewBox="0 0 560 36" fill="none" aria-hidden="true" style={{ margin: '-16px 0' }}>
              <path d="M280 0 C280 18, 90 12, 90 36" stroke="#b9c7da" strokeWidth="1.8" />
              <path d="M280 0 L280 36" stroke="#b9c7da" strokeWidth="1.8" />
              <path d="M280 0 C280 18, 470 12, 470 36" stroke="#b9c7da" strokeWidth="1.8" />
            </svg>

            <div className="m365-ag-map-clusters">
              {clusters.map((cluster) => {
                const isExpanded = Boolean(expandedClusters[cluster.id]);
                const shownCount = isExpanded ? cluster.items.length : 0;
                return (
                  <div key={cluster.id} className="m365-ag-cluster-card">
                    <button
                      type="button"
                      className="m365-ag-cluster-head"
                      aria-expanded={isExpanded}
                      onClick={() => toggleCluster(cluster.id)}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                          <span
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: '50%',
                              backgroundColor: cluster.color,
                              display: 'inline-block',
                              flexShrink: 0,
                            }}
                          />
                          <strong style={{ fontSize: 13, color: '#242424' }}>{cluster.title}</strong>
                        </div>
                        <div style={{ fontSize: 12, color: '#616161' }}>
                          {cluster.totalLabel} total agents, showing {shownCount}
                        </div>
                      </div>
                      <span style={{ fontSize: 12, color: '#0f6cbd', fontWeight: 600 }}>
                        {isExpanded ? 'Hide' : 'Expand'}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="m365-ag-cluster-nodes">
                        {cluster.items.length === 0 ? (
                          <span style={{ fontSize: 12, color: '#616161' }}>
                            No matching agents in this cluster.
                          </span>
                        ) : (
                          cluster.items.map((ag) => (
                            <button
                              key={ag.id}
                              type="button"
                              className="m365-ag-agent-chip"
                              onClick={() => setSelectedAgent(ag)}
                            >
                              {ag.name}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom-Right Unlock with Agent 365 Pill */}
        <div className="m365-ag-map-upsell">
          <button
            type="button"
            className="m365-ag-unlock-btn"
            onClick={() => navigate('/billing/purchase')}
          >
            <span>🔒 Unlock with Agent 365</span>
          </button>
        </div>
      </div>

      {/* Agent Node Inspector Drawer */}
      {selectedAgent && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedAgent(null);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label={selectedAgent.name}>
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">{selectedAgent.name}</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setSelectedAgent(null)}>
                ×
              </button>
            </div>
            <div className="m365-ag-drawer-body">
              <p className="m365-ag-card-cap" style={{ fontSize: 14, color: '#424242', marginBottom: 16 }}>
                {selectedAgent.desc}
              </p>
              <div className="m365-ag-form">
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Platform cluster</div>
                  <div style={{ fontWeight: 600 }}>{selectedAgent.cluster} platform</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Status</div>
                  <div>{selectedAgent.status}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Publisher</div>
                  <div>{selectedAgent.publisherType}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Owner</div>
                  <div>{selectedAgent.owner || 'Unassigned'}</div>
                </div>
              </div>
            </div>
            <div className="m365-ag-drawer-footer">
              <button
                type="button"
                className="m365-ag-btn m365-ag-btn--primary"
                onClick={() => navigate('/agents/all')}
              >
                Manage in Registry
              </button>
              <button type="button" className="m365-ag-btn" onClick={() => setSelectedAgent(null)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
