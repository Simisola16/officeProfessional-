import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './Agents.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const INITIAL_TOOLS = [
  { id: 't-1', name: 'ServiceNow ITSM Plugin', category: 'Plugins', publisher: 'ServiceNow', status: 'Available', agentsUsing: 12, updated: '2 December 2026', desc: 'Query and create ServiceNow tickets, incidents, and catalog items.' },
  { id: 't-2', name: 'Salesforce CRM Plugin', category: 'Plugins', publisher: 'Salesforce', status: 'Available', agentsUsing: 9, updated: '2 December 2026', desc: 'Retrieve accounts, leads, and deal status from Salesforce.' },
  { id: 't-3', name: 'Jira Cloud Issues Plugin', category: 'Plugins', publisher: 'Atlassian', status: 'Available', agentsUsing: 8, updated: '1 December 2026', desc: 'Search and update Jira Cloud issues and sprints.' },
  { id: 't-4', name: 'Confluence Knowledge Plugin', category: 'Plugins', publisher: 'Atlassian', status: 'Available', agentsUsing: 6, updated: '1 December 2026', desc: 'Retrieve wiki pages and team documentation from Confluence.' },
  { id: 't-5', name: 'Adobe Sign Plugin', category: 'Plugins', publisher: 'Adobe', status: 'Available', agentsUsing: 4, updated: '30 November 2026', desc: 'Check e-signature status and send agreement reminders.' },
  { id: 't-6', name: 'Workday HR Plugin', category: 'Plugins', publisher: 'Workday', status: 'Available', agentsUsing: 5, updated: '29 November 2026', desc: 'Submit time-off requests and query employee directory info.' },
  { id: 't-7', name: 'Zendesk Support Plugin', category: 'Plugins', publisher: 'Zendesk', status: 'Available', agentsUsing: 3, updated: '28 November 2026', desc: 'Summarize and escalate customer support tickets.' },
  { id: 't-8', name: 'Abacum MCP Server', category: 'MCP servers', publisher: 'Abacum', status: 'Available', agentsUsing: 2, updated: '2 December 2026', desc: 'Model Context Protocol server for FP&A financial metrics and forecasts.' },
  { id: 't-9', name: 'GitHub MCP Server', category: 'MCP servers', publisher: 'GitHub', status: 'Available', agentsUsing: 7, updated: '2 December 2026', desc: 'Expose repositories, issues, and pull requests to AI agents over MCP.' },
  { id: 't-10', name: 'Padlet MCP Server', category: 'MCP servers', publisher: 'Padlet', status: 'Available', agentsUsing: 1, updated: '1 December 2026', desc: 'Read and organize collaborative Padlet boards via MCP.' },
  { id: 't-11', name: 'Firecrawl MCP Server', category: 'MCP servers', publisher: 'Firecrawl', status: 'Available', agentsUsing: 4, updated: '1 December 2026', desc: 'Structured web crawling and page extraction tool for agents.' },
  { id: 't-12', name: 'NetDocuments MCP (UK)', category: 'MCP servers', publisher: 'NetDocuments', status: 'Available', agentsUsing: 2, updated: '30 November 2026', desc: 'Document management system search and retrieval in UK region.' },
  { id: 't-13', name: 'BlazeSQL MCP Server', category: 'MCP servers', publisher: 'BlazeSQL', status: 'Available', agentsUsing: 3, updated: '29 November 2026', desc: 'Safe read-only SQL analytics query execution via MCP.' },
  { id: 't-14', name: 'Microsoft Graph Grounding', category: 'Other tools', publisher: 'Microsoft', status: 'Available', agentsUsing: 34, updated: '2 December 2026', desc: 'Ground agent responses in SharePoint, OneDrive, Teams, and Outlook.' },
  { id: 't-15', name: 'Code Interpreter', category: 'Other tools', publisher: 'Microsoft', status: 'Available', agentsUsing: 18, updated: '2 December 2026', desc: 'Run sandboxed Python code for data analysis, math, and charting.' },
  { id: 't-16', name: 'Bing Web Search Grounding', category: 'Other tools', publisher: 'Microsoft', status: 'Available', agentsUsing: 29, updated: '1 December 2026', desc: 'Enrich agent replies with live public web search results.' },
  { id: 't-17', name: 'Image Generation Tool', category: 'Other tools', publisher: 'Microsoft', status: 'Available', agentsUsing: 11, updated: '30 November 2026', desc: 'Create visual assets and illustrations within Copilot Studio agents.' },
];

export default function AgentTools() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('Plugins'); // 'Plugins' | 'MCP servers' | 'Other tools'
  const [tools, setTools] = useState(INITIAL_TOOLS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedTool, setSelectedTool] = useState(null);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedTool(null);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tools.filter((t) => {
      if (t.category !== activeTab) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.publisher.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tools, activeTab, statusFilter, search]);

  const toggleToolStatus = (tool) => {
    const nextStatus = tool.status === 'Blocked' ? 'Available' : 'Blocked';
    setTools((prev) =>
      prev.map((t) => (t.id === tool.id ? { ...t, status: nextStatus } : t))
    );
    setSelectedTool((prev) => (prev ? { ...prev, status: nextStatus } : null));
    setToast(`"${tool.name}" marked as ${nextStatus}.`);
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
          onClick={() => setToast('Review plugins, MCP servers, and built-in tools available to agents.')}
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
        <span className="m365-ag-crumb-current">Tools</span>
      </nav>

      <h1 className="m365-ag-h1">Tools</h1>
      <p className="m365-ag-subtitle">
        Discover and govern the 1,168 plugins, MCP servers, and other tools used by agents across
        your organization.
      </p>

      {/* Tabs: Plugins | MCP servers | Other tools */}
      <div className="m365-ag-tabs-row">
        <div className="m365-ag-tabs" role="tablist" aria-label="Agent tools categories">
          {['Plugins', 'MCP servers', 'Other tools'].map((tab) => (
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
        <span style={{ fontSize: 12, color: '#616161' }}>1,168 total tools</span>
      </div>

      {toast && (
        <div className="m365-ag-toast" role="status">
          <span>{toast}</span>
          <button type="button" className="m365-ag-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* Command Bar */}
      <div className="m365-ag-cmdbar" role="toolbar" aria-label="Tools commands">
        <div className="m365-ag-cmd-left">
          <button
            type="button"
            className="m365-ag-cmd-btn"
            onClick={() => navigate('/copilot/connectors')}
          >
            <span className="m365-ag-cmd-icon">+</span>
            <span>Add tool</span>
          </button>
          <button
            type="button"
            className="m365-ag-cmd-btn"
            onClick={() => setToast('Tools catalog refreshed.')}
          >
            <span>Refresh</span>
          </button>
          <select
            className="m365-ag-time-select"
            style={{ height: 30 }}
            aria-label="Filter tools by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">Status: All</option>
            <option value="Available">Status: Available</option>
            <option value="Blocked">Status: Blocked</option>
          </select>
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
              placeholder="Search tools"
              aria-label="Search tools"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Tools Table */}
      <div className="m365-ag-table-wrap">
        <table className="m365-ag-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Publisher</th>
              <th>Type</th>
              <th>Status</th>
              <th>Agents using</th>
              <th>Last updated</th>
            </tr>
          </thead>
          <tbody>
            {filteredTools.map((t) => (
              <tr key={t.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedTool(t)}>
                <td>
                  <strong style={{ color: '#242424' }}>{t.name}</strong>
                </td>
                <td>{t.publisher}</td>
                <td style={{ color: '#616161' }}>{t.category}</td>
                <td>
                  <span
                    className={`m365-ag-badge ${
                      t.status === 'Blocked' ? 'm365-ag-badge--blocked' : 'm365-ag-badge--ok'
                    }`}
                  >
                    {t.status}
                  </span>
                </td>
                <td>{t.agentsUsing}</td>
                <td style={{ color: '#616161' }}>{t.updated}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredTools.length === 0 && (
          <div className="m365-ag-empty">
            <h3>No tools found</h3>
            <p>Try clearing your search or switching tool categories.</p>
          </div>
        )}
      </div>

      {/* Tool Details Drawer */}
      {selectedTool && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedTool(null);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label={selectedTool.name}>
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">{selectedTool.name}</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setSelectedTool(null)}>
                ×
              </button>
            </div>
            <div className="m365-ag-drawer-body">
              <p className="m365-ag-card-cap" style={{ fontSize: 14, color: '#424242', marginBottom: 16 }}>
                {selectedTool.desc}
              </p>
              <div className="m365-ag-form">
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Publisher</div>
                  <div style={{ fontWeight: 600 }}>{selectedTool.publisher}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Category</div>
                  <div>{selectedTool.category}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Status</div>
                  <div>{selectedTool.status}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Agents using this tool</div>
                  <div>{selectedTool.agentsUsing}</div>
                </div>
              </div>
            </div>
            <div className="m365-ag-drawer-footer">
              <button
                type="button"
                className="m365-ag-btn m365-ag-btn--primary"
                onClick={() => toggleToolStatus(selectedTool)}
              >
                {selectedTool.status === 'Blocked' ? 'Allow tool' : 'Block tool'}
              </button>
              <button type="button" className="m365-ag-btn" onClick={() => setSelectedTool(null)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
