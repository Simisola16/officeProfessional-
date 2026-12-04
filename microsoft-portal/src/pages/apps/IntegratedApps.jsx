import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  POPULAR_APPS,
  loadDeployedApps,
  saveDeployedApps,
  loadAvailableApps,
  saveAvailableApps,
  loadBlockedApps,
  saveBlockedApps,
  loadRequestedApps,
  createDeployedAppEntry,
} from '../../utils/appsStore';
import './Apps.css';

const TABS = [
  { id: 'deployed', label: 'Deployed apps' },
  { id: 'available', label: 'Available apps' },
  { id: 'blocked', label: 'Blocked apps' },
  { id: 'requested', label: 'Requested apps' },
];

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="7" cy="7" r="4.8" />
      <line x1="10.6" y1="10.6" x2="14" y2="14" strokeLinecap="round" />
    </svg>
  );
}

export default function IntegratedApps() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('deployed');
  const [deployedApps, setDeployedApps] = useState(() => loadDeployedApps());
  const [availableApps, setAvailableApps] = useState(() => loadAvailableApps());
  const [blockedApps, setBlockedApps] = useState(() => loadBlockedApps());
  const [requestedApps] = useState(() => loadRequestedApps());

  const [popularExpanded, setPopularExpanded] = useState(true);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [hostFilter, setHostFilter] = useState('All');
  const [viewMode, setViewMode] = useState('normal');
  const [sortDir, setSortDir] = useState('asc');
  const [toast, setToast] = useState('');

  // Drawers
  const [selectedApp, setSelectedApp] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [getAppsOpen, setGetAppsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [userStoreAccess, setUserStoreAccess] = useState('all');

  // Upload custom app form
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customHost, setCustomHost] = useState('Microsoft 365, Outlook, Teams');

  const showToast = (msg) => {
    setToast(msg);
  };

  const handleDeployApp = (app) => {
    const exists = deployedApps.some((a) => a.name.toLowerCase() === app.name.toLowerCase());
    if (exists) {
      showToast(`${app.name} is already deployed for your organization.`);
      return;
    }
    const newEntry = createDeployedAppEntry(app);
    const next = [newEntry, ...deployedApps];
    setDeployedApps(next);
    saveDeployedApps(next);
    showToast(`Deployed "${app.name}" to your organization.`);
    setSelectedApp(null);
  };

  const handleRemoveDeployed = (app) => {
    const next = deployedApps.filter((a) => a.id !== app.id);
    setDeployedApps(next);
    saveDeployedApps(next);
    showToast(`Removed "${app.name}" from Deployed apps.`);
    setSelectedApp(null);
  };

  const handleBlockAvailable = (app) => {
    const nextAvail = availableApps.filter((a) => a.id !== app.id);
    const nextBlocked = [
      { ...app, availabilityStatus: 'Blocked for all users' },
      ...blockedApps,
    ];
    setAvailableApps(nextAvail);
    setBlockedApps(nextBlocked);
    saveAvailableApps(nextAvail);
    saveBlockedApps(nextBlocked);
    showToast(`Blocked "${app.name}" across the organization.`);
    setSelectedApp(null);
  };

  const handleUnblockApp = (app) => {
    const nextBlocked = blockedApps.filter((a) => a.id !== app.id);
    const nextAvail = [
      { ...app, availabilityStatus: 'All users in the organization can install' },
      ...availableApps,
    ];
    setBlockedApps(nextBlocked);
    setAvailableApps(nextAvail);
    saveBlockedApps(nextBlocked);
    saveAvailableApps(nextAvail);
    showToast(`Unblocked "${app.name}". It is now available again.`);
    setSelectedApp(null);
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!customName.trim()) return;
    handleDeployApp({
      name: customName.trim(),
      description: customDesc.trim() || 'Custom line-of-business add-in uploaded by administrator.',
      publisher: 'Halal Food Foundation (Custom)',
      hostProducts: customHost.split(',').map((s) => s.trim()),
    });
    setCustomName('');
    setCustomDesc('');
    setUploadOpen(false);
    setActiveTab('deployed');
  };

  const filterAndSort = (list) => {
    const q = searchQuery.trim().toLowerCase();
    return list
      .filter((item) => {
        const matchesQuery =
          !q ||
          item.name.toLowerCase().includes(q) ||
          (item.description || '').toLowerCase().includes(q) ||
          (item.hostProducts || []).join(' ').toLowerCase().includes(q);
        const matchesHost =
          hostFilter === 'All' || (item.hostProducts || []).includes(hostFilter);
        return matchesQuery && matchesHost;
      })
      .sort((a, b) =>
        sortDir === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name)
      );
  };

  const visibleDeployed = useMemo(
    () => filterAndSort(deployedApps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deployedApps, searchQuery, hostFilter, sortDir]
  );
  const visibleAvailable = useMemo(
    () => filterAndSort(availableApps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [availableApps, searchQuery, hostFilter, sortDir]
  );
  const visibleBlocked = useMemo(
    () => filterAndSort(blockedApps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [blockedApps, searchQuery, hostFilter, sortDir]
  );
  const visibleRequested = useMemo(
    () => filterAndSort(requestedApps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [requestedApps, searchQuery, hostFilter, sortDir]
  );

  const visiblePopular = POPULAR_APPS.slice(carouselIdx, carouselIdx + 3);
  const maxCarouselIdx = Math.max(0, POPULAR_APPS.length - 3);

  const searchPlaceholder =
    activeTab === 'deployed'
      ? 'Search Deployed App'
      : activeTab === 'available'
      ? 'Search Available App'
      : activeTab === 'blocked'
      ? 'Search Blocked App'
      : 'Search Requested App';

  return (
    <div className="m365-ia-page">
      {/* Breadcrumb */}
      <nav className="m365-ia-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Integrated apps</span>
      </nav>

      {/* Header */}
      <header className="m365-ia-header">
        <h1 className="m365-ia-title">Integrated apps</h1>
        <p className="m365-ia-subtitle">
          Discover, purchase, acquire, manage, and deploy Microsoft 365 Apps developed by Microsoft partners. You can also deploy and manage Line-of-business add-ins developed within your organization.
        </p>
        <p className="m365-ia-subtitle">
          For advanced management of these apps go to the respective admin center or page :{' '}
          <a
            className="m365-apps-inline-link"
            href="https://go.microsoft.com/fwlink/?linkid=867439"
            target="_blank"
            rel="noreferrer"
          >
            Teams
          </a>
        </p>
      </header>

      {/* Top Agents Info Banner */}
      <div className="m365-ia-banner" role="region" aria-label="Agents migration notice">
        <div className="m365-ia-banner-left">
          <span className="m365-ia-banner-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="8" cy="8" r="6.25" />
              <line x1="8" y1="7" x2="8" y2="11" strokeLinecap="round" />
              <circle cx="8" cy="4.8" r="0.7" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span>All agents can now be viewed and managed from Agents &gt; All agents</span>
        </div>
        <button
          type="button"
          className="m365-ia-banner-btn"
          onClick={() => navigate('/agents/all')}
        >
          Manage agents
        </button>
      </div>

      {toast && (
        <div className="m365-ia-toast" role="status">
          <span>{toast}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}>
            &times;
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="m365-ia-tabs" role="tablist" aria-label="Integrated apps views">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`m365-ia-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => {
              setActiveTab(t.id);
              setSearchQuery('');
              setHostFilter('All');
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Intro Copy */}
      {activeTab === 'deployed' && (
        <p className="m365-ia-tab-intro">
          All apps in this list have been installed for tenant users.
        </p>
      )}
      {activeTab === 'available' && (
        <div className="m365-ia-tab-intro">
          <p>
            All apps in this list are available for users in your organization to install according to the status shown in Availability Status.
          </p>
          <p>
            Any changes you make here will affect how these apps show up in Outlook and Microsoft 365 (formerly known as Office.com).
          </p>
          <p>
            To manage how these apps show up in Teams, go to the Teams Admin Center. To view or edit policies for Outlook add-ins, go to the Exchange Admin Center. To view or edit status for Word, Excel, and PowerPoint add-ins, go to Microsoft 365 Admin Center &gt; Org Settings.
          </p>
        </div>
      )}
      {activeTab === 'blocked' && (
        <p className="m365-ia-tab-intro">
          All apps in this list are blocked and can&apos;t be installed by or deployed to any users in the organization.
        </p>
      )}
      {activeTab === 'requested' && (
        <p className="m365-ia-tab-intro">
          All apps in this list have been submitted for review. Accepted apps are published and made available to users in your organization according to tenant settings.
        </p>
      )}

      {/* Popular apps collapsible carousel (Deployed tab only) */}
      {activeTab === 'deployed' && (
        <section className="m365-ia-popular" aria-label="Popular apps to be deployed">
          <div className="m365-ia-popular-header">
            <button
              type="button"
              className="m365-ia-popular-toggle"
              aria-expanded={popularExpanded}
              onClick={() => setPopularExpanded((v) => !v)}
            >
              <span>{popularExpanded ? '▾' : '▸'}</span>
              <span>Popular apps to be deployed</span>
            </button>
            <button
              type="button"
              className="m365-ia-row-action"
              onClick={() => setGetAppsOpen(true)}
            >
              View more apps
            </button>
          </div>

          {popularExpanded && (
            <div className="m365-ia-popular-carousel">
              <button
                type="button"
                className="m365-ia-carousel-arrow"
                aria-label="Previous popular apps"
                disabled={carouselIdx === 0}
                onClick={() => setCarouselIdx((i) => Math.max(0, i - 1))}
              >
                &lsaquo;
              </button>

              <div className="m365-ia-popular-cards">
                {visiblePopular.map((app) => (
                  <div key={app.id} className="m365-ia-pop-card">
                    <div>
                      <div className="m365-ia-pop-top">
                        <div
                          className="m365-ia-pop-avatar"
                          style={{ backgroundColor: app.accent }}
                        >
                          {app.badge}
                        </div>
                        <div>
                          <div className="m365-ia-pop-name">{app.name}</div>
                          <div className="m365-ia-pop-hosts">
                            {app.hostProducts.join(', ')}
                          </div>
                        </div>
                      </div>
                      <p className="m365-ia-pop-desc" style={{ marginTop: 10 }}>
                        {app.description}
                      </p>
                    </div>
                    <div className="m365-ia-pop-actions">
                      <button
                        type="button"
                        className="m365-ia-btn-primary"
                        onClick={() => handleDeployApp(app)}
                      >
                        Get it now
                      </button>
                      <button
                        type="button"
                        className="m365-ia-btn-secondary"
                        onClick={() =>
                          setSelectedApp({ ...app, source: 'popular' })
                        }
                      >
                        View details
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="m365-ia-carousel-arrow"
                aria-label="Next popular apps"
                disabled={carouselIdx >= maxCarouselIdx}
                onClick={() => setCarouselIdx((i) => Math.min(maxCarouselIdx, i + 1))}
              >
                &rsaquo;
              </button>
            </div>
          )}
        </section>
      )}

      {/* Command Bar */}
      <div className="m365-ia-cmdbar">
        <div className="m365-ia-cmd-left">
          {activeTab === 'deployed' && (
            <>
              <button
                type="button"
                className="m365-ia-cmd-btn"
                onClick={() => setGetAppsOpen(true)}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <line x1="8" y1="3" x2="8" y2="13" />
                  <line x1="3" y1="8" x2="13" y2="8" />
                </svg>
                <span>Get apps</span>
              </button>
              <button
                type="button"
                className="m365-ia-cmd-btn"
                onClick={() => setUploadOpen(true)}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M8 11V3.5M5 6.5L8 3.5l3 3" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M3 12.5h10" strokeLinecap="round" />
                </svg>
                <span>Upload custom apps</span>
              </button>
            </>
          )}
          <button
            type="button"
            className="m365-ia-cmd-btn"
            onClick={() => showToast('App list refreshed.')}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M13 8a5 5 0 1 1-1.3-3.4" strokeLinecap="round" />
              <polyline points="13 2.5 13 5.5 10 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Refresh</span>
          </button>
          {activeTab === 'available' && (
            <button
              type="button"
              className="m365-ia-cmd-btn"
              onClick={() => setSettingsOpen(true)}
            >
              <span>Settings</span>
            </button>
          )}
        </div>

        <div className="m365-ia-cmd-right">
          <select
            id="ia-host-filter"
            name="iaHostFilter"
            className="m365-ia-select"
            aria-label="Filter by host product"
            value={hostFilter}
            onChange={(e) => setHostFilter(e.target.value)}
          >
            <option value="All">Filter: All products</option>
            <option value="Microsoft 365">Microsoft 365</option>
            <option value="Outlook">Outlook</option>
            <option value="Teams">Teams</option>
            <option value="Excel">Excel</option>
          </select>

          <select
            id="ia-view-mode"
            name="iaViewMode"
            className="m365-ia-select"
            aria-label="Change view"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
          >
            <option value="normal">Normal list</option>
            <option value="compact">Compact list</option>
          </select>

          <div className="m365-ia-search">
            <SearchIcon />
            <input
              id="ia-search-input"
              name="iaSearch"
              type="text"
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {activeTab === 'deployed' && (
        <div className="m365-ia-status-line">
          We are showing you apps that you have access to
        </div>
      )}

      {/* TAB 1: Deployed apps */}
      {activeTab === 'deployed' && (
        <div className="m365-ia-table-wrap">
          <table className={`m365-ia-table ${viewMode === 'compact' ? 'compact' : ''}`}>
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    className="m365-ia-th-btn"
                    onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                  >
                    <span>Name</span>
                    <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
                  </button>
                </th>
                <th>Host products</th>
                <th>Status</th>
                <th>Test deployment</th>
                <th>Last modified</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {visibleDeployed.map((app) => (
                <tr
                  key={app.id}
                  onClick={() => setSelectedApp({ ...app, source: 'deployed' })}
                >
                  <td>
                    <div className="m365-ia-app-cell">
                      <span className="m365-ia-app-name">{app.name}</span>
                      <span className="m365-ia-app-desc">{app.description}</span>
                    </div>
                  </td>
                  <td>{app.hostProducts.join(', ')}</td>
                  <td>
                    <span className="m365-ia-status-ok">✓ {app.status}</span>
                  </td>
                  <td>{app.testDeployment}</td>
                  <td>{app.lastModified || '—'}</td>
                  <td>
                    <button
                      type="button"
                      className="m365-ia-row-action"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedApp({ ...app, source: 'deployed' });
                      }}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleDeployed.length === 0 && (
            <div className="m365-ia-empty">
              <p className="m365-ia-empty-title">No deployed apps match your filter</p>
              <p className="m365-ia-empty-sub">Try clearing your search or product filter.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Available apps */}
      {activeTab === 'available' && (
        <div className="m365-ia-table-wrap">
          <table className={`m365-ia-table ${viewMode === 'compact' ? 'compact' : ''}`}>
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    className="m365-ia-th-btn"
                    onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                  >
                    <span>Name</span>
                    <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
                  </button>
                </th>
                <th>Host products</th>
                <th>Availability status</th>
              </tr>
            </thead>
            <tbody>
              {visibleAvailable.map((app) => (
                <tr
                  key={app.id}
                  onClick={() => setSelectedApp({ ...app, source: 'available' })}
                >
                  <td>
                    <span className="m365-ia-app-name">{app.name}</span>
                  </td>
                  <td>{app.hostProducts.join(', ')}</td>
                  <td>{app.availabilityStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleAvailable.length === 0 && (
            <div className="m365-ia-empty">
              <p className="m365-ia-empty-title">No available apps found</p>
              <p className="m365-ia-empty-sub">Try changing or clearing your search or filters.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Blocked apps */}
      {activeTab === 'blocked' && (
        <div className="m365-ia-table-wrap">
          <table className={`m365-ia-table ${viewMode === 'compact' ? 'compact' : ''}`}>
            <thead>
              <tr>
                <th>Name ↑</th>
                <th>Host products</th>
                <th>Availability status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {visibleBlocked.map((app) => (
                <tr
                  key={app.id}
                  onClick={() => setSelectedApp({ ...app, source: 'blocked' })}
                >
                  <td>
                    <span className="m365-ia-app-name">{app.name}</span>
                  </td>
                  <td>{app.hostProducts.join(', ')}</td>
                  <td>
                    <span className="m365-ia-status-blocked">✕ {app.availabilityStatus}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="m365-ia-row-action"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnblockApp(app);
                      }}
                    >
                      Unblock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleBlocked.length === 0 && (
            <div className="m365-ia-empty">
              <p className="m365-ia-empty-title">No apps have been blocked</p>
              <p className="m365-ia-empty-sub">
                Blocked apps for your organization will appear here.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Requested apps */}
      {activeTab === 'requested' && (
        <div className="m365-ia-table-wrap">
          <table className={`m365-ia-table ${viewMode === 'compact' ? 'compact' : ''}`}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Host products</th>
                <th>Status</th>
                <th>Last modified</th>
              </tr>
            </thead>
            <tbody>
              {visibleRequested.map((app) => (
                <tr key={app.id}>
                  <td>{app.name}</td>
                  <td>{(app.hostProducts || []).join(', ')}</td>
                  <td>{app.status}</td>
                  <td>{app.lastModified || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleRequested.length === 0 && (
            <div className="m365-ia-empty">
              <p className="m365-ia-empty-title">No app requests pending</p>
              <p className="m365-ia-empty-sub">
                Apps requested for your organization will appear here.
              </p>
            </div>
          )}
        </div>
      )}

      {/* App Details Drawer */}
      {selectedApp && (
        <>
          <div className="m365-ia-drawer-backdrop" onClick={() => setSelectedApp(null)} />
          <aside className="m365-ia-drawer" role="dialog" aria-label={selectedApp.name}>
            <div className="m365-ia-drawer-header">
              <h2 className="m365-ia-drawer-title">{selectedApp.name}</h2>
              <button
                type="button"
                className="m365-ia-drawer-close"
                aria-label="Close drawer"
                onClick={() => setSelectedApp(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-ia-drawer-body">
              <p style={{ margin: 0, fontSize: 14, lineHeight: '20px', color: '#424242' }}>
                {selectedApp.description}
              </p>
              <div className="m365-ia-meta-grid">
                <div>
                  <div className="m365-ia-meta-label">Publisher</div>
                  <div className="m365-ia-meta-val">
                    {selectedApp.publisher || 'Microsoft Partner'}
                  </div>
                </div>
                <div>
                  <div className="m365-ia-meta-label">Host products</div>
                  <div className="m365-ia-meta-val">
                    {(selectedApp.hostProducts || []).join(', ')}
                  </div>
                </div>
                <div>
                  <div className="m365-ia-meta-label">Status</div>
                  <div className="m365-ia-meta-val">
                    {selectedApp.status || selectedApp.availabilityStatus || 'Available'}
                  </div>
                </div>
                <div>
                  <div className="m365-ia-meta-label">Assigned users</div>
                  <div className="m365-ia-meta-val">
                    {selectedApp.assignedUsers || 'All users in organization'}
                  </div>
                </div>
              </div>
            </div>
            <div className="m365-ia-drawer-footer">
              {(selectedApp.source === 'popular' || selectedApp.source === 'available') && (
                <button
                  type="button"
                  className="m365-ia-btn-primary"
                  onClick={() => handleDeployApp(selectedApp)}
                >
                  Deploy app
                </button>
              )}
              {selectedApp.source === 'available' && (
                <button
                  type="button"
                  className="m365-ia-btn-secondary"
                  onClick={() => handleBlockAvailable(selectedApp)}
                >
                  Block app
                </button>
              )}
              {selectedApp.source === 'blocked' && (
                <button
                  type="button"
                  className="m365-ia-btn-primary"
                  onClick={() => handleUnblockApp(selectedApp)}
                >
                  Unblock app
                </button>
              )}
              {selectedApp.source === 'deployed' && (
                <button
                  type="button"
                  className="m365-ia-btn-secondary"
                  onClick={() => handleRemoveDeployed(selectedApp)}
                >
                  Remove app
                </button>
              )}
              <button
                type="button"
                className="m365-ia-btn-secondary"
                onClick={() => setSelectedApp(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Upload Custom App Drawer */}
      {uploadOpen && (
        <>
          <div className="m365-ia-drawer-backdrop" onClick={() => setUploadOpen(false)} />
          <aside className="m365-ia-drawer" role="dialog" aria-label="Upload custom apps">
            <div className="m365-ia-drawer-header">
              <h2 className="m365-ia-drawer-title">Upload custom apps</h2>
              <button
                type="button"
                className="m365-ia-drawer-close"
                aria-label="Close drawer"
                onClick={() => setUploadOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-ia-drawer-body">
                <p style={{ margin: 0, fontSize: 13.5, color: '#424242' }}>
                  Deploy a custom line-of-business Microsoft 365 add-in or manifest package for your organization.
                </p>
                <div className="m365-ia-field">
                  <label htmlFor="custom-app-name">App name *</label>
                  <input
                    id="custom-app-name"
                    name="customAppName"
                    type="text"
                    required
                    placeholder="e.g., Contoso Expense Tracker"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                  />
                </div>
                <div className="m365-ia-field">
                  <label htmlFor="custom-app-host">Host products</label>
                  <select
                    id="custom-app-host"
                    name="customAppHost"
                    value={customHost}
                    onChange={(e) => setCustomHost(e.target.value)}
                  >
                    <option value="Microsoft 365, Outlook, Teams">Microsoft 365, Outlook, Teams</option>
                    <option value="Outlook">Outlook</option>
                    <option value="Teams">Teams</option>
                    <option value="Excel">Excel</option>
                  </select>
                </div>
                <div className="m365-ia-field">
                  <label htmlFor="custom-app-desc">Description</label>
                  <textarea
                    id="custom-app-desc"
                    name="customAppDesc"
                    rows={3}
                    placeholder="Briefly describe what this custom app does."
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                  />
                </div>
              </div>
              <div className="m365-ia-drawer-footer">
                <button type="submit" className="m365-ia-btn-primary">
                  Deploy custom app
                </button>
                <button
                  type="button"
                  className="m365-ia-btn-secondary"
                  onClick={() => setUploadOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {/* Get Apps Store Drawer */}
      {getAppsOpen && (
        <>
          <div className="m365-ia-drawer-backdrop" onClick={() => setGetAppsOpen(false)} />
          <aside className="m365-ia-drawer" role="dialog" aria-label="Get apps">
            <div className="m365-ia-drawer-header">
              <h2 className="m365-ia-drawer-title">Microsoft 365 App Store</h2>
              <button
                type="button"
                className="m365-ia-drawer-close"
                aria-label="Close drawer"
                onClick={() => setGetAppsOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="m365-ia-drawer-body">
              <p style={{ margin: 0, fontSize: 13.5, color: '#424242' }}>
                Select a certified Microsoft partner app to deploy immediately to your tenant.
              </p>
              {POPULAR_APPS.map((app) => (
                <div key={app.id} className="m365-ia-pop-card">
                  <div className="m365-ia-pop-top">
                    <div
                      className="m365-ia-pop-avatar"
                      style={{ backgroundColor: app.accent }}
                    >
                      {app.badge}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="m365-ia-pop-name">{app.name}</div>
                      <div className="m365-ia-pop-hosts">
                        {app.publisher} &middot; {app.hostProducts.join(', ')}
                      </div>
                      <p className="m365-ia-pop-desc" style={{ marginTop: 6 }}>
                        {app.description}
                      </p>
                    </div>
                  </div>
                  <div className="m365-ia-pop-actions">
                    <button
                      type="button"
                      className="m365-ia-btn-primary"
                      onClick={() => {
                        handleDeployApp(app);
                        setGetAppsOpen(false);
                      }}
                    >
                      Get it now
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="m365-ia-drawer-footer">
              <button
                type="button"
                className="m365-ia-btn-secondary"
                onClick={() => setGetAppsOpen(false)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Available Apps Settings Drawer */}
      {settingsOpen && (
        <>
          <div className="m365-ia-drawer-backdrop" onClick={() => setSettingsOpen(false)} />
          <aside className="m365-ia-drawer" role="dialog" aria-label="Available apps settings">
            <div className="m365-ia-drawer-header">
              <h2 className="m365-ia-drawer-title">User access to apps</h2>
              <button
                type="button"
                className="m365-ia-drawer-close"
                aria-label="Close drawer"
                onClick={() => setSettingsOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="m365-ia-drawer-body">
              <p style={{ margin: 0, fontSize: 13.5, color: '#424242' }}>
                Control whether users in your organization can access the Microsoft 365 store and install available apps.
              </p>
              <div className="m365-ia-field">
                <label htmlFor="ia-store-policy">Default installation policy</label>
                <select
                  id="ia-store-policy"
                  name="iaStorePolicy"
                  value={userStoreAccess}
                  onChange={(e) => setUserStoreAccess(e.target.value)}
                >
                  <option value="all">Let all users install available apps</option>
                  <option value="approval">Require admin approval before installing</option>
                  <option value="none">Block self-service app installations</option>
                </select>
              </div>
            </div>
            <div className="m365-ia-drawer-footer">
              <button
                type="button"
                className="m365-ia-btn-primary"
                onClick={() => {
                  setSettingsOpen(false);
                  showToast('App store availability settings saved.');
                }}
              >
                Save
              </button>
              <button
                type="button"
                className="m365-ia-btn-secondary"
                onClick={() => setSettingsOpen(false)}
              >
                Cancel
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
