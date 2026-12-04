import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './Copilot.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const STORAGE_KEY = 'ms_m365_copilot_connections_v1';

const INITIAL_CONNECTIONS = [
  { id: 'c-1', name: 'Abacum MCP Connector', displayName: 'Abacum MCP Connector', state: 'Ready', type: 'MCP', connector: 'Abacum', color: '#1b365d' },
  { id: 'c-2', name: 'xpnAI', displayName: 'xpnAI', state: 'Ready', type: 'MCP', connector: 'xpnAI', color: '#4f46e5' },
  { id: 'c-3', name: 'Mem', displayName: 'Mem', state: 'Ready', type: 'Graph', connector: 'Mem', color: '#e65100' },
  { id: 'c-4', name: 'Memoket', displayName: 'Memoket', state: 'Ready', type: 'MCP', connector: 'Memoket', color: '#0f766e' },
  { id: 'c-5', name: 'Article Galaxy For Copilot', displayName: 'Article Galaxy For Copilot', state: 'Ready', type: 'Graph', connector: 'Article Galaxy', color: '#2563eb' },
  { id: 'c-6', name: 'Lumin', displayName: 'Lumin', state: 'Ready', type: 'Graph', connector: 'Lumin', color: '#7c3aed' },
  { id: 'c-7', name: 'Padlet MCP', displayName: 'Padlet MCP', state: 'Ready', type: 'MCP', connector: 'Padlet', color: '#db2777' },
  { id: 'c-8', name: 'Jam', displayName: 'Jam', state: 'Ready', type: 'MCP', connector: 'Jam', color: '#ea580c' },
  { id: 'c-9', name: 'Gusto', displayName: 'Gusto', state: 'Ready', type: 'Graph', connector: 'Gusto', color: '#0d9488' },
  { id: 'c-10', name: 'Square', displayName: 'Square', state: 'Ready', type: 'MCP', connector: 'Square', color: '#111827' },
  { id: 'c-11', name: 'Ahrefs', displayName: 'Ahrefs', state: 'Ready', type: 'MCP', connector: 'Ahrefs', color: '#f97316' },
  { id: 'c-12', name: 'Airtable', displayName: 'Airtable', state: 'Ready', type: 'Graph', connector: 'Airtable', color: '#0284c7' },
  { id: 'c-13', name: 'Intercom', displayName: 'Intercom', state: 'Ready', type: 'Graph', connector: 'Intercom', color: '#1d4ed8' },
  { id: 'c-14', name: 'Webflow', displayName: 'Webflow', state: 'Ready', type: 'MCP', connector: 'Webflow', color: '#146ef5' },
  { id: 'c-15', name: 'Informatica to Databricks', displayName: 'Informatica to Databricks', state: 'Ready', type: 'Fabric', connector: 'Informatica', color: '#dc2626' },
  { id: 'c-16', name: 'Informatica to Fabric', displayName: 'Informatica to Fabric', state: 'Ready', type: 'Fabric', connector: 'Informatica', color: '#059669' },
  { id: 'c-17', name: 'SQL to Fabric', displayName: 'SQL to Fabric', state: 'Ready', type: 'Fabric', connector: 'Microsoft SQL', color: '#0f6cbd' },
  { id: 'c-18', name: 'Oracle to Fabric', displayName: 'Oracle to Fabric', state: 'Ready', type: 'Fabric', connector: 'Oracle', color: '#b91c1c' },
  { id: 'c-19', name: 'Azure to Fabric', displayName: 'Azure to Fabric', state: 'Ready', type: 'Fabric', connector: 'Azure', color: '#0078d4' },
  { id: 'c-20', name: 'SeekOut', displayName: 'SeekOut', state: 'Ready', type: 'Graph', connector: 'SeekOut', color: '#6d28d9' },
  { id: 'c-21', name: 'Symestic', displayName: 'Symestic', state: 'Ready', type: 'MCP', connector: 'Symestic', color: '#0369a1' },
  { id: 'c-22', name: 'Senpilot', displayName: 'Senpilot', state: 'Ready', type: 'MCP', connector: 'Senpilot', color: '#4338ca' },
  { id: 'c-23', name: 'FuseAI', displayName: 'FuseAI', state: 'Ready', type: 'MCP', connector: 'FuseAI', color: '#9333ea' },
  { id: 'c-24', name: 'Savvy', displayName: 'Savvy', state: 'Ready', type: 'MCP', connector: 'Savvy', color: '#0891b2' },
  { id: 'c-25', name: 'WEM Price Compare', displayName: 'WEM Price Compare', state: 'Ready', type: 'MCP', connector: 'WEM', color: '#2563eb' },
  { id: 'c-26', name: 'Brieff', displayName: 'Brieff', state: 'Ready', type: 'MCP', connector: 'Brieff', color: '#16a34a' },
  { id: 'c-27', name: 'NetDocuments MCP (UK)', displayName: 'NetDocuments MCP (UK)', state: 'Ready', type: 'MCP', connector: 'NetDocuments', color: '#1e3a8a' },
  { id: 'c-28', name: 'Klardaten DATEV-Connector', displayName: 'Klardaten DATEV-Connector', state: 'Ready', type: 'MCP', connector: 'DATEV', color: '#15803d' },
  { id: 'c-29', name: 'BlazeSQL', displayName: 'BlazeSQL', state: 'Ready', type: 'MCP', connector: 'BlazeSQL', color: '#ea580c' },
  { id: 'c-30', name: 'CoCounsel Legal', displayName: 'CoCounsel Legal', state: 'Ready', type: 'Graph', connector: 'Thomson Reuters', color: '#b45309' },
  { id: 'c-31', name: 'Solved Tax & Legal', displayName: 'Solved Tax & Legal', state: 'Ready', type: 'MCP', connector: 'Solved', color: '#334155' },
  { id: 'c-32', name: 'LawgiSkill', displayName: 'LawgiSkill', state: 'Ready', type: 'MCP', connector: 'LawgiSkill', color: '#6b21a8' },
  { id: 'c-33', name: 'inFeedo (EU)', displayName: 'inFeedo (EU)', state: 'Ready', type: 'Graph', connector: 'inFeedo', color: '#e11d48' },
  { id: 'c-34', name: 'Firecrawl', displayName: 'Firecrawl', state: 'Ready', type: 'MCP', connector: 'Firecrawl', color: '#f97316' },
  { id: 'c-35', name: 'Countersignatory', displayName: 'Countersignatory', state: 'Ready', type: 'MCP', connector: 'Countersignatory', color: '#0f6cbd' },
];

const GALLERY_CATEGORIES = [
  'Created by your org',
  'Account and Finance',
  'Collaboration & communication',
  'Content management systems',
  'Customer relationship management',
  'Data visualization',
  'Databases',
  'Developer tool',
  'Files and documents',
  'Health and Life Sciences',
  'IT service management tools',
  'Legal + Human resources & recruiting',
  'Maps',
  'Project management',
  'Sales',
  'Support',
  'Training & Tutorial',
  'Others',
];

const GALLERY_CATALOG = [
  { id: 'g-ado', name: 'Azure DevOps Work Items', publisher: 'Microsoft', desc: 'Seamless issue tracking and sprint work item grounding.', category: 'Collaboration & communication', recommended: true, icon: '/ms-portal/images/connectors/ado_catalogue2.png' },
  { id: 'g-benchling', name: 'Benchling', publisher: 'Microsoft', desc: 'Life sciences R&D platform and scientific data insights.', category: 'Health and Life Sciences', recommended: true },
  { id: 'g-confluence', name: 'Confluence Cloud', publisher: 'Microsoft', desc: 'Connect to Confluence Cloud spaces, pages, and team wikis.', category: 'Content management systems', recommended: true },
  { id: 'g-enterprise-web', name: 'Enterprise websites Cloud', publisher: 'Microsoft', desc: 'Internal websites and corporate intranet search indexing.', category: 'Content management systems', recommended: true, icon: '/ms-portal/images/connectors/enterprisewebsite_default.png' },
  { id: 'g-fileshare', name: 'FileShare', publisher: 'Microsoft', desc: 'Index on-premises network file shares for Copilot Search.', category: 'Files and documents', recommended: true },
  { id: 'g-github', name: 'GitHub Cloud Knowledge', publisher: 'Microsoft', desc: 'Index GitHub repositories, READMEs, and documentation.', category: 'Developer tool', recommended: true },
  { id: 'g-gong', name: 'Gong', publisher: 'Microsoft', desc: 'Surface customer call summaries and revenue intelligence.', category: 'Sales', recommended: true },
  { id: 'g-gdrive', name: 'Google Drive', publisher: 'Microsoft', desc: 'Index Google Drive documents and shared drives in Copilot.', category: 'Files and documents', recommended: true },
  { id: 'g-icertis', name: 'Icertis Contract Intelligence', publisher: 'Microsoft', desc: 'Bring enterprise contract lifecycle data into Copilot.', category: 'Legal + Human resources & recruiting', recommended: true },
  { id: 'g-jira', name: 'Jira Cloud', publisher: 'Microsoft', desc: 'Search and reference Jira issues, epics, and projects.', category: 'Collaboration & communication', recommended: true },
  { id: 'g-sf', name: 'Salesforce', publisher: 'Microsoft', desc: 'Connect Salesforce accounts, opportunities, and cases.', category: 'Customer relationship management', recommended: true, badge: 'Beta' },
  { id: 'g-snow', name: 'ServiceNow', publisher: 'Microsoft', desc: 'Integrate ServiceNow IT service management records.', category: 'IT service management tools', recommended: true, icon: '/ms-portal/images/connectors/servicenow_catalogue2.png' },
  { id: 'g-snow-cat', name: 'ServiceNow Catalog', publisher: 'Microsoft', desc: 'Index IT catalog items and employee self-service requests.', category: 'IT service management tools', recommended: true, icon: '/ms-portal/images/connectors/servicenow_catalogue2.png' },
  { id: 'g-snow-kb', name: 'ServiceNow Knowledge', publisher: 'Microsoft', desc: 'Surface ServiceNow knowledge base articles in Copilot.', category: 'Content management systems', recommended: true },
  { id: 'g-snow-tkt', name: 'ServiceNow Tickets', publisher: 'Microsoft', desc: 'Allow employees to check and summarize ServiceNow tickets.', category: 'IT service management tools', recommended: true },
  { id: 'g-showpad', name: 'Showpad', publisher: 'Microsoft', desc: 'Connect sales enablement assets and playbooks.', category: 'Sales', recommended: true },
  { id: 'g-snowflake', name: 'Snowflake', publisher: 'Microsoft', desc: 'Query enterprise Snowflake tables and curated datasets.', category: 'Databases', recommended: true },
  { id: 'g-custom', name: 'Create a new connector', publisher: 'Microsoft', desc: 'Connect Copilot to your enterprise data via Graph API.', category: 'Created by your org', recommended: false },
  { id: 'g-lseg', name: 'LSEG', publisher: 'Microsoft', desc: 'Financial market data and institutional analytics.', category: 'Account and Finance', enabledByMs: true },
  { id: 'g-moodys', name: "Moody's", publisher: 'Microsoft', desc: 'Credit risk research and company financial intelligence.', category: 'Account and Finance', enabledByMs: true },
  { id: 'g-box', name: 'Box', publisher: 'Box', desc: 'Index cloud files and enterprise content stored in Box.', category: 'Collaboration & communication' },
  { id: 'g-lucid', name: 'Lucid', publisher: 'Lucid Software', desc: 'Find diagrams, whiteboards, and visual collaboration docs.', category: 'Collaboration & communication' },
  { id: 'g-miro', name: 'Miro', publisher: 'Microsoft', desc: 'Search Miro boards and collaborative workshops.', category: 'Collaboration & communication' },
  { id: 'g-notion', name: 'Notion', publisher: 'Microsoft', desc: 'Connect Notion workspaces, pages, and databases.', category: 'Collaboration & communication', enabledByMs: true },
  { id: 'g-trello', name: 'Trello Enterprise', publisher: 'Microsoft', desc: 'Bring Trello cards, lists, and project boards into Copilot.', category: 'Collaboration & communication', badge: 'PREVIEW' },
  { id: 'g-hubspot', name: 'HubSpot', publisher: 'Microsoft', desc: 'Access CRM contacts, deals, and marketing records.', category: 'Customer relationship management', enabledByMs: true },
  { id: 'g-intercom', name: 'Intercom', publisher: 'Microsoft', desc: 'Connect customer conversations and help center articles.', category: 'Customer relationship management', enabledByMs: true },
  { id: 'g-tableau', name: 'Tableau Cloud', publisher: 'Microsoft', desc: 'Discover Tableau workbooks, views, and dashboards.', category: 'Data visualization' },
  { id: 'g-azsql', name: 'Azure SQL', publisher: 'Microsoft', desc: 'Index structured Azure SQL database records.', category: 'Databases' },
  { id: 'g-mssql', name: 'Microsoft SQL server', publisher: 'Microsoft', desc: 'Connect on-premises SQL Server tables to Copilot.', category: 'Databases' },
  { id: 'g-pg', name: 'PostgreSQL', publisher: 'Microsoft', desc: 'Index PostgreSQL databases for organizational search.', category: 'Databases', badge: 'PREVIEW' },
  { id: 'g-bitbucket', name: 'Bitbucket Knowledge Cloud', publisher: 'Microsoft', desc: 'Search Bitbucket documentation and repositories.', category: 'Developer tool' },
  { id: 'g-canva', name: 'Canva', publisher: 'Microsoft', desc: 'Find team designs, templates, and brand assets.', category: 'Developer tool', enabledByMs: true },
  { id: 'g-gitlab', name: 'GitLab Knowledge Cloud', publisher: 'Microsoft', desc: 'Index GitLab wikis, issues, and repository docs.', category: 'Developer tool' },
  { id: 'g-s3', name: 'Amazon S3', publisher: 'Microsoft', desc: 'Connect documents stored in Amazon S3 buckets.', category: 'Files and documents' },
  { id: 'g-dropbox', name: 'Dropbox', publisher: 'Microsoft', desc: 'Search shared files and folders in Dropbox Business.', category: 'Files and documents' },
  { id: 'g-workday', name: 'Workday', publisher: 'Microsoft', desc: 'Bring HR policies, profiles, and employee data to Copilot.', category: 'Legal + Human resources & recruiting' },
  { id: 'g-sap', name: 'SAP SuccessFactors', publisher: 'Microsoft', desc: 'Connect workforce profiles and HR documentation.', category: 'Legal + Human resources & recruiting' },
  { id: 'g-asana', name: 'Asana', publisher: 'Microsoft', desc: 'Search tasks, milestones, and project updates in Asana.', category: 'Project management' },
  { id: 'g-linear', name: 'Linear', publisher: 'Microsoft', desc: 'Track product issues, cycles, and roadmaps in Linear.', category: 'Project management', enabledByMs: true },
  { id: 'g-monday', name: 'monday', publisher: 'Microsoft', desc: 'Index monday.com boards and workflow items.', category: 'Project management' },
  { id: 'g-zendesk', name: 'Zendesk Help Center', publisher: 'Microsoft', desc: 'Surface support articles and customer ticket history.', category: 'Support' },
  { id: 'g-zoom', name: 'Zoom meetings', publisher: 'Microsoft', desc: 'Index Zoom meeting transcripts and recordings.', category: 'Others' },
];

function readStoredConnections() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CONNECTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CONNECTIONS;
  } catch {
    return INITIAL_CONNECTIONS;
  }
}

export default function CopilotConnectors() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('Your Connections'); // 'Gallery' | 'Your Connections'
  const [connections, setConnections] = useState(() => readStoredConnections());
  const [connSearch, setConnSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [openMenu, setOpenMenu] = useState(null);

  // Gallery state
  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryFilter, setGalleryFilter] = useState('All'); // 'All' | 'Recommended' | category name
  const [categoriesOpen, setCategoriesOpen] = useState(true);
  const [addingConnector, setAddingConnector] = useState(null);
  const [newConnName, setNewConnName] = useState('');
  const [newConnId, setNewConnId] = useState('');
  const [detailConn, setDetailConn] = useState(null);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-cp-menu]')) setOpenMenu(null);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setAddingConnector(null);
        setDetailConn(null);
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

  const filteredConnections = useMemo(() => {
    const q = connSearch.trim().toLowerCase();
    return connections.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q) && !c.displayName.toLowerCase().includes(q)) {
        return false;
      }
      if (stateFilter !== 'All' && c.state !== stateFilter) return false;
      if (typeFilter !== 'All' && c.type !== typeFilter) return false;
      return true;
    });
  }, [connections, connSearch, stateFilter, typeFilter]);

  const displayedTotalCount =
    connSearch.trim() || stateFilter !== 'All' || typeFilter !== 'All'
      ? filteredConnections.length
      : 482 + (connections.length - INITIAL_CONNECTIONS.length);

  const gallerySections = useMemo(() => {
    const q = gallerySearch.trim().toLowerCase();
    const matches = (item) =>
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);

    if (galleryFilter === 'Recommended') {
      const items = GALLERY_CATALOG.filter((i) => i.recommended && matches(i));
      return items.length ? [{ title: 'Recommended', items }] : [];
    }
    if (galleryFilter !== 'All') {
      const items = GALLERY_CATALOG.filter((i) => i.category === galleryFilter && matches(i));
      return items.length ? [{ title: galleryFilter, items }] : [];
    }

    const sections = [];
    const rec = GALLERY_CATALOG.filter((i) => i.recommended && matches(i));
    if (rec.length) sections.push({ title: 'Recommended', items: rec });

    GALLERY_CATEGORIES.forEach((cat) => {
      const items = GALLERY_CATALOG.filter((i) => i.category === cat && matches(i));
      if (items.length) sections.push({ title: cat, items });
    });
    return sections;
  }, [gallerySearch, galleryFilter]);

  const openAddDrawer = (item) => {
    setAddingConnector(item);
    setNewConnName(item.name);
    setNewConnId(item.name.toLowerCase().replace(/[^a-z0-9]+/g, ''));
  };

  const handleConfirmAddConnection = (e) => {
    e.preventDefault();
    if (!newConnName.trim()) return;
    const created = {
      id: `conn-${Date.now()}`,
      name: newConnName.trim(),
      displayName: newConnName.trim(),
      state: 'Ready',
      type: 'Graph',
      connector: addingConnector?.name || 'Custom',
      color: '#0f6cbd',
    };
    const next = [created, ...connections];
    setConnections(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    setAddingConnector(null);
    setActiveTab('Your Connections');
    setToast(`Connection "${created.name}" added and ready for Copilot.`);
  };

  const handleRemoveConnection = (conn) => {
    const next = connections.filter((c) => c.id !== conn.id);
    setConnections(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setOpenMenu(null);
    if (detailConn?.id === conn.id) setDetailConn(null);
    setToast(`Connection "${conn.name}" removed.`);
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
          onClick={() => setToast('Connectors ground Microsoft 365 Copilot in your external business data.')}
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
        <span className="m365-cp-crumb-current">Connectors</span>
      </nav>

      <h1 className="m365-cp-h1">Connectors</h1>

      {/* Tabs: Gallery | Your Connections */}
      <div className="m365-cp-tabs" role="tablist" aria-label="Connectors views">
        {['Gallery', 'Your Connections'].map((tab) => (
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

      {/* ================= TAB: YOUR CONNECTIONS ================= */}
      {activeTab === 'Your Connections' && (
        <>
          <p className="m365-cp-subtitle">
            Connect your organization&apos;s data to improve insights and information provided by
            Copilot, agents, and Microsoft Search.
          </p>

          <div className="m365-cp-cmdbar" role="menubar">
            <div className="m365-cp-cmd-left">
              <button
                type="button"
                className="m365-cp-cmd-btn"
                onClick={() => setActiveTab('Gallery')}
              >
                <span className="m365-cp-cmd-icon">+</span>
                <span>Add Connection</span>
              </button>
              <button
                type="button"
                className="m365-cp-cmd-btn"
                onClick={() => setToast('Connector status refreshed.')}
              >
                <span className="m365-cp-cmd-icon">
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M16.2 9.8a6.2 6.2 0 1 1-1.6-4.2" />
                    <polyline points="15.2 2.8 15.2 6.4 11.6 6.4" />
                  </svg>
                </span>
                <span>Refresh</span>
              </button>
            </div>

            <div className="m365-cp-cmd-right">
              <span style={{ fontSize: 12, color: '#616161', marginRight: 8 }}>
                {displayedTotalCount} connectors found
              </span>
              <div className="m365-cp-search-wrap">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
                  <circle cx="9" cy="9" r="5.8" />
                  <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
                </svg>
                <input
                  type="text"
                  className="m365-cp-search-input"
                  placeholder="Search"
                  aria-label="Search connections"
                  value={connSearch}
                  onChange={(e) => setConnSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Filters row */}
          <div className="m365-cp-filters-row">
            <span style={{ fontSize: 13, fontWeight: 600, color: '#424242' }}>Filters:</span>

            <div className="m365-cp-menu-anchor" data-cp-menu="f-state">
              <button
                type="button"
                className={`m365-cp-filter-chip${stateFilter !== 'All' ? ' is-active' : ''}`}
                onClick={() => setOpenMenu((m) => (m === 'f-state' ? null : 'f-state'))}
              >
                <span>Connection state{stateFilter !== 'All' ? `: ${stateFilter}` : ''}</span>
              </button>
              {openMenu === 'f-state' && (
                <div className="m365-cp-dropdown m365-cp-dropdown--left" role="menu">
                  {['All', 'Ready'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className="m365-cp-dropdown-item"
                      onClick={() => {
                        setStateFilter(opt);
                        setOpenMenu(null);
                      }}
                    >
                      <span>{opt}</span>
                      {stateFilter === opt && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="m365-cp-menu-anchor" data-cp-menu="f-type">
              <button
                type="button"
                className={`m365-cp-filter-chip${typeFilter !== 'All' ? ' is-active' : ''}`}
                onClick={() => setOpenMenu((m) => (m === 'f-type' ? null : 'f-type'))}
              >
                <span>Type{typeFilter !== 'All' ? `: ${typeFilter}` : ''}</span>
              </button>
              {openMenu === 'f-type' && (
                <div className="m365-cp-dropdown m365-cp-dropdown--left" role="menu">
                  {['All', 'MCP', 'Graph', 'Fabric'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className="m365-cp-dropdown-item"
                      onClick={() => {
                        setTypeFilter(opt);
                        setOpenMenu(null);
                      }}
                    >
                      <span>{opt}</span>
                      {typeFilter === opt && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="m365-cp-filter-chip"
              onClick={() => {
                setStateFilter('All');
                setTypeFilter('All');
                setConnSearch('');
              }}
            >
              <span>Connector</span>
            </button>
          </div>

          <div className="m365-cp-table-wrap">
            <table className="m365-cp-table">
              <thead>
                <tr>
                  <th>Connection name</th>
                  <th>Display name</th>
                  <th>State</th>
                </tr>
              </thead>
              <tbody>
                {filteredConnections.map((c) => {
                  const menuKey = `conn-${c.id}`;
                  return (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, maxWidth: 420 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span
                              style={{
                                width: 26,
                                height: 26,
                                borderRadius: 5,
                                backgroundColor: c.color,
                                color: '#ffffff',
                                fontSize: 11,
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {c.name.slice(0, 2).toUpperCase()}
                            </span>
                            <button
                              type="button"
                              className="m365-cp-link"
                              style={{ color: '#242424', fontWeight: 500 }}
                              onClick={() => setDetailConn(c)}
                            >
                              {c.name}
                            </button>
                          </div>

                          <div className="m365-cp-menu-anchor" data-cp-menu={menuKey}>
                            <button
                              type="button"
                              className="m365-cp-dots-btn"
                              aria-label={`More actions for ${c.name}`}
                              onClick={() => setOpenMenu((m) => (m === menuKey ? null : menuKey))}
                            >
                              <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
                                <circle cx="4.5" cy="10" r="1.4" />
                                <circle cx="10" cy="10" r="1.4" />
                                <circle cx="15.5" cy="10" r="1.4" />
                              </svg>
                            </button>
                            {openMenu === menuKey && (
                              <div className="m365-cp-dropdown" role="menu">
                                <button
                                  type="button"
                                  className="m365-cp-dropdown-item"
                                  onClick={() => {
                                    setOpenMenu(null);
                                    setDetailConn(c);
                                  }}
                                >
                                  View details
                                </button>
                                <button
                                  type="button"
                                  className="m365-cp-dropdown-item is-danger"
                                  onClick={() => handleRemoveConnection(c)}
                                >
                                  Delete connection
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{c.displayName}</td>
                      <td>
                        <span className="m365-cp-state-ready">
                          <span className="m365-cp-dot m365-cp-dot--green" />
                          <span>{c.state}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ================= TAB: GALLERY ================= */}
      {activeTab === 'Gallery' && (
        <div className="m365-cp-gallery-shell">
          <aside className="m365-cp-gallery-sidebar" aria-label="Connector categories">
            <div className="m365-cp-search-wrap" style={{ width: '100%', marginBottom: 10 }}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
                <circle cx="9" cy="9" r="5.8" />
                <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
              </svg>
              <input
                type="text"
                className="m365-cp-search-input"
                placeholder="Search"
                aria-label="Data sources search box"
                value={gallerySearch}
                onChange={(e) => setGallerySearch(e.target.value)}
              />
            </div>

            {['All', 'Recommended'].map((nav) => (
              <button
                key={nav}
                type="button"
                className={`m365-cp-gallery-nav-btn${galleryFilter === nav ? ' is-active' : ''}`}
                onClick={() => setGalleryFilter(nav)}
              >
                {nav}
              </button>
            ))}

            <button
              type="button"
              className="m365-cp-gallery-nav-btn"
              style={{ fontWeight: 600, marginTop: 10, display: 'flex', justifyContent: 'space-between' }}
              onClick={() => setCategoriesOpen((v) => !v)}
            >
              <span>Categories</span>
              <span>{categoriesOpen ? '▴' : '▾'}</span>
            </button>

            {categoriesOpen &&
              GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`m365-cp-gallery-nav-btn${galleryFilter === cat ? ' is-active' : ''}`}
                  title={cat}
                  onClick={() => setGalleryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
          </aside>

          <div>
            {/* Lavender-Blue Hero Card */}
            <div className="m365-cp-gallery-hero">
              <div>
                <h2>Power decision-making with your organization&apos;s data</h2>
                <p>
                  Connect your organization&apos;s data to Copilot to give users tailored, relevant
                  and, meaningful insights across their Microsoft apps.
                </p>
              </div>
              <svg width="190" height="110" viewBox="0 0 190 110" fill="none" aria-hidden="true">
                <rect x="64" y="24" width="56" height="56" rx="14" fill="#ffffff" stroke="#d5ddf8" />
                <circle cx="92" cy="52" r="15" fill="url(#cpGalGrad)" />
                <rect x="16" y="14" width="32" height="32" rx="8" fill="#ffffff" stroke="#d8e0fa" />
                <circle cx="32" cy="30" r="8" fill="#0f6cbd" />
                <rect x="138" y="12" width="34" height="34" rx="8" fill="#ffffff" stroke="#d8e0fa" />
                <rect x="148" y="22" width="14" height="14" rx="3" fill="#00a4ef" />
                <rect x="18" y="64" width="30" height="30" rx="8" fill="#ffffff" stroke="#d8e0fa" />
                <circle cx="33" cy="79" r="7" fill="#7719aa" />
                <rect x="140" y="64" width="32" height="32" rx="8" fill="#ffffff" stroke="#d8e0fa" />
                <circle cx="156" cy="80" r="7" fill="#107c10" />
                <defs>
                  <linearGradient id="cpGalGrad" x1="77" y1="37" x2="107" y2="67" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#00b4ff" />
                    <stop offset="0.5" stopColor="#6366f1" />
                    <stop offset="1" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {gallerySections.map((section) => (
              <section key={section.title} style={{ marginBottom: 24 }}>
                <h3 className="m365-cp-section-heading" style={{ fontSize: 16, marginBottom: 12 }}>
                  {section.title}
                </h3>
                <div className="m365-cp-gallery-cards">
                  {section.items.map((item) => (
                    <article key={`${section.title}-${item.id}`} className="m365-cp-gallery-card">
                      <div className="m365-cp-gallery-card-left">
                        <div className="m365-cp-gallery-logo">
                          {item.icon ? (
                            <img src={item.icon} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                          ) : (
                            item.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 14, color: '#242424' }}>{item.name}</strong>
                            {item.badge && (
                              <span className="m365-cp-badge m365-cp-badge--info" style={{ height: 18, fontSize: 10 }}>
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: '#616161', marginBottom: 4 }}>
                            {item.publisher}
                          </div>
                          <div style={{ fontSize: 12, color: '#424242', lineHeight: '16px' }}>
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      <div style={{ flexShrink: 0 }}>
                        {item.enabledByMs ? (
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#107c10', whiteSpace: 'nowrap' }}>
                            Enabled by Microsoft
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="m365-cp-btn"
                            style={{ minWidth: 64 }}
                            onClick={() => openAddDrawer(item)}
                          >
                            Add
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}

            {/* Footer CTA */}
            <div style={{ paddingTop: 14, borderTop: '1px solid #edebe9', fontSize: 13, color: '#424242' }}>
              <strong>Didn&apos;t find your connector?</strong>{' '}
              <a
                href="https://learn.microsoft.com/en-GB/graph/connecting-external-content-build-quickstart"
                target="_blank"
                rel="noreferrer"
                className="m365-cp-link"
                style={{ marginLeft: 10 }}
              >
                Learn to create your connector ↗
              </a>
              <a
                href="https://forms.office.com/r/0Hh4GJNsJe"
                target="_blank"
                rel="noreferrer"
                className="m365-cp-link"
                style={{ marginLeft: 16 }}
              >
                Request for a connector ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Add Connector Drawer */}
      {addingConnector && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddingConnector(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label={`Add ${addingConnector.name}`}>
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">Add {addingConnector.name}</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setAddingConnector(null)}>
                ×
              </button>
            </div>
            <form id="add-connector-form" className="m365-cp-drawer-body" onSubmit={handleConfirmAddConnection}>
              <p className="m365-cp-card-desc">{addingConnector.desc}</p>
              <div className="m365-cp-form">
                <div className="m365-cp-field">
                  <label htmlFor="conn-name">Display name *</label>
                  <input
                    id="conn-name"
                    type="text"
                    required
                    value={newConnName}
                    onChange={(e) => setNewConnName(e.target.value)}
                  />
                </div>
                <div className="m365-cp-field">
                  <label htmlFor="conn-id">Connection ID *</label>
                  <input
                    id="conn-id"
                    type="text"
                    required
                    value={newConnId}
                    onChange={(e) => setNewConnId(e.target.value)}
                  />
                </div>
              </div>
            </form>
            <div className="m365-cp-drawer-footer">
              <button type="submit" form="add-connector-form" className="m365-cp-btn m365-cp-btn--primary">
                Create connection
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setAddingConnector(null)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Connection Details Drawer */}
      {detailConn && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailConn(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label={detailConn.name}>
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">{detailConn.name}</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setDetailConn(null)}>
                ×
              </button>
            </div>
            <div className="m365-cp-drawer-body">
              <div className="m365-cp-form">
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Display name</div>
                  <div style={{ fontWeight: 600 }}>{detailConn.displayName}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>State</div>
                  <div className="m365-cp-state-ready" style={{ marginTop: 2 }}>
                    <span className="m365-cp-dot m365-cp-dot--green" />
                    <span>{detailConn.state}</span>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Connector type</div>
                  <div>{detailConn.type}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#616161' }}>Provider</div>
                  <div>{detailConn.connector}</div>
                </div>
              </div>
            </div>
            <div className="m365-cp-drawer-footer">
              <button
                type="button"
                className="m365-cp-btn"
                onClick={() => handleRemoveConnection(detailConn)}
              >
                Delete connection
              </button>
              <button type="button" className="m365-cp-btn m365-cp-btn--primary" onClick={() => setDetailConn(null)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
