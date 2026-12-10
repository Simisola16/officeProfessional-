import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import './Devices.css';

const COPILOT_ICON_URL = '/ms-portal/icons/m365/copilot.svg';

function RefreshIcon({ spinning }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={spinning ? 'm365-ad-spin' : undefined}
      aria-hidden="true"
    >
      <path d="M13.5 8a5.5 5.5 0 1 1-1.5-3.8" strokeLinecap="round" />
      <polyline points="13.5 2 13.5 5.2 10.3 5.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AssignProfileIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <rect x="2.5" y="3" width="11" height="8" rx="1" />
      <path d="M5.5 13.5h5" strokeLinecap="round" />
      <path d="M6 7l1.5 1.5L10.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UnassignProfileIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M4 6.2H9.8a3.2 3.2 0 1 1 0 6.4H6.2" strokeLinecap="round" />
      <polyline points="6.2 3.8 3.6 6.2 6.2 8.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M3 4.5h10" strokeLinecap="round" />
      <path d="M6 4.5V3h4v1.5" strokeLinejoin="round" />
      <path d="M4.5 4.5l.7 8.5h5.6l.7-8.5" strokeLinejoin="round" />
      <line x1="6.8" y1="6.8" x2="6.8" y2="10.8" strokeLinecap="round" />
      <line x1="9.2" y1="6.8" x2="9.2" y2="10.8" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="6.8" cy="6.8" r="4.5" />
      <line x1="10.2" y1="10.2" x2="13.8" y2="13.8" strokeLinecap="round" />
    </svg>
  );
}

function FilterLinesIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" strokeLinecap="round" />
      <line x1="4.5" y1="8" x2="11.5" y2="8" strokeLinecap="round" />
      <line x1="6.5" y1="11.5" x2="9.5" y2="11.5" strokeLinecap="round" />
    </svg>
  );
}

export default function WindowsAutopilot() {
  const [activeTab, setActiveTab] = useState('devices');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [copilotImgError, setCopilotImgError] = useState(false);

  // Clean empty Windows Autopilot device and profile lists matching M365 Business Premium
  const apDevices = useMemo(() => [], []);
  const profiles = useMemo(() => [], []);

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apDevices.filter((dev) => {
      if (statusFilter !== 'All' && dev.profileStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        dev.serialNumber.toLowerCase().includes(q) ||
        dev.manufacturer.toLowerCase().includes(q) ||
        dev.model.toLowerCase().includes(q) ||
        dev.groupTag.toLowerCase().includes(q) ||
        dev.assignedUser.toLowerCase().includes(q)
      );
    });
  }, [apDevices, search, statusFilter]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.deploymentMode.toLowerCase().includes(q) ||
        p.joinType.toLowerCase().includes(q)
      );
    });
  }, [profiles, search]);

  const activeRows = activeTab === 'devices' ? filteredDevices : filteredProfiles;
  const hasSelection = selectedIds.length > 0;

  const handleRefresh = () => {
    setRefreshing(true);
    setSelectedIds([]);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  };

  const handleToggleAll = (checked) => {
    if (!checked) {
      setSelectedIds([]);
      return;
    }
    setSelectedIds(activeRows.map((row) => row.id));
  };

  return (
    <div className="m365-ad-page">
      {/* Floating top-right Copilot button */}
      <div className="m365-ad-copilot-float">
        <button
          type="button"
          className="m365-ad-copilot-btn"
          title="Copilot"
          aria-label="Copilot"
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
      <nav className="m365-ad-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard" className="m365-ad-crumb-link">Home</Link>
        <span className="m365-ad-crumb-sep">&gt;</span>
        <span className="m365-ad-crumb-current">Windows Autopilot</span>
      </nav>

      {/* Title */}
      <h1 className="m365-ad-title">Windows Autopilot</h1>

      {/* Tabs */}
      <div className="m365-ad-tabs" role="tablist" aria-label="Windows Autopilot sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'devices'}
          className={`m365-ad-tab${activeTab === 'devices' ? ' active' : ''}`}
          onClick={() => {
            setActiveTab('devices');
            setSelectedIds([]);
            setFilterOpen(false);
          }}
        >
          Autopilot devices
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profiles'}
          className={`m365-ad-tab${activeTab === 'profiles' ? ' active' : ''}`}
          onClick={() => {
            setActiveTab('profiles');
            setSelectedIds([]);
            setFilterOpen(false);
          }}
        >
          Deployment profiles
        </button>
      </div>

      {/* Description */}
      <p className="m365-ad-description">
        {activeTab === 'devices' ? (
          <>
            Devices appear in this list after hardware hashes are imported or registered for
            Windows Autopilot with Microsoft 365 Business Premium. After registration, devices can
            be assigned deployment profiles for automated out-of-box setup.{' '}
          </>
        ) : (
          <>
            Deployment profiles configure the out-of-box experience (OOBE) and Microsoft Entra join
            settings applied automatically when Windows Autopilot devices start up for the first
            time.{' '}
          </>
        )}
        <a
          href="https://learn.microsoft.com/en-us/autopilot/windows-autopilot"
          target="_blank"
          rel="noreferrer"
          className="m365-ad-learn-link"
        >
          Learn more about Windows Autopilot
        </a>
      </p>

      {/* Command bar + Table section */}
      <div className="m365-ad-list-section">
        <div className="m365-ad-cmdbar">
          <div className="m365-ad-cmd-left">
            <button
              type="button"
              className="m365-ad-cmd-btn"
              onClick={handleRefresh}
            >
              <span className="m365-ad-cmd-icon">
                <RefreshIcon spinning={refreshing} />
              </span>
              <span>Refresh</span>
            </button>

            <button
              type="button"
              className="m365-ad-cmd-btn"
              disabled={!hasSelection}
            >
              <span className="m365-ad-cmd-icon">
                <AssignProfileIcon />
              </span>
              <span>{activeTab === 'devices' ? 'Assign profile' : 'Assign'}</span>
            </button>

            <button
              type="button"
              className="m365-ad-cmd-btn"
              disabled={!hasSelection}
            >
              <span className="m365-ad-cmd-icon">
                <UnassignProfileIcon />
              </span>
              <span>{activeTab === 'devices' ? 'Unassign profile' : 'Edit'}</span>
            </button>

            <button
              type="button"
              className="m365-ad-cmd-btn"
              disabled={!hasSelection}
            >
              <span className="m365-ad-cmd-icon">
                <DeleteIcon />
              </span>
              <span>Delete</span>
            </button>
          </div>

          <div className="m365-ad-cmd-right">
            <span className="m365-ad-count">
              {activeRows.length} {activeRows.length === 1 ? 'item' : 'items'}
            </span>

            <div className="m365-ad-search">
              <SearchIcon />
              <input
                id="autopilot-search"
                name="autopilotSearch"
                type="text"
                placeholder="Search"
                aria-label="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {activeTab === 'devices' && (
              <div className="m365-ad-filter-wrap">
                <button
                  type="button"
                  className={`m365-ad-filter-btn${statusFilter !== 'All' ? ' has-filter' : ''}`}
                  aria-label="Filter Autopilot devices"
                  aria-expanded={filterOpen}
                  onClick={() => setFilterOpen((prev) => !prev)}
                >
                  <FilterLinesIcon />
                </button>

                {filterOpen && (
                  <div className="m365-ad-filter-menu" role="menu">
                    <div className="m365-ad-filter-title">Profile status</div>
                    {['All', 'Assigned', 'Not assigned'].map((status) => (
                      <button
                        key={status}
                        type="button"
                        className={`m365-ad-filter-item${statusFilter === status ? ' selected' : ''}`}
                        onClick={() => {
                          setStatusFilter(status);
                          setFilterOpen(false);
                        }}
                      >
                        <span>{status}</span>
                        {statusFilter === status && <span>&#10003;</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="m365-ad-table-wrap">
          {activeTab === 'devices' ? (
            <table className="m365-ad-table">
              <thead>
                <tr>
                  <th className="m365-ad-col-check">
                    <input
                      type="checkbox"
                      aria-label="Select all Autopilot devices"
                      checked={filteredDevices.length > 0 && selectedIds.length === filteredDevices.length}
                      disabled={filteredDevices.length === 0}
                      onChange={(e) => handleToggleAll(e.target.checked)}
                    />
                  </th>
                  <th className="m365-ad-col-highlight">Serial number</th>
                  <th>Manufacturer</th>
                  <th>Model</th>
                  <th>Group tag</th>
                  <th>Profile status</th>
                  <th>Deployment profile</th>
                  <th>Assigned user</th>
                </tr>
              </thead>
              <tbody>
                {filteredDevices.map((dev) => (
                  <tr key={dev.id}>
                    <td className="m365-ad-col-check">
                      <input
                        type="checkbox"
                        aria-label={`Select ${dev.serialNumber}`}
                        checked={selectedIds.includes(dev.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds((prev) => [...prev, dev.id]);
                          } else {
                            setSelectedIds((prev) => prev.filter((id) => id !== dev.id));
                          }
                        }}
                      />
                    </td>
                    <td>{dev.serialNumber}</td>
                    <td>{dev.manufacturer}</td>
                    <td>{dev.model}</td>
                    <td>{dev.groupTag}</td>
                    <td>{dev.profileStatus}</td>
                    <td>{dev.deploymentProfile}</td>
                    <td>{dev.assignedUser}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="m365-ad-table">
              <thead>
                <tr>
                  <th className="m365-ad-col-check">
                    <input
                      type="checkbox"
                      aria-label="Select all deployment profiles"
                      checked={filteredProfiles.length > 0 && selectedIds.length === filteredProfiles.length}
                      disabled={filteredProfiles.length === 0}
                      onChange={(e) => handleToggleAll(e.target.checked)}
                    />
                  </th>
                  <th className="m365-ad-col-highlight">Profile name</th>
                  <th>Deployment mode</th>
                  <th>Join type</th>
                  <th>User account type</th>
                  <th>Last modified</th>
                </tr>
              </thead>
              <tbody>
                {filteredProfiles.map((p) => (
                  <tr key={p.id}>
                    <td className="m365-ad-col-check">
                      <input
                        type="checkbox"
                        aria-label={`Select ${p.name}`}
                        checked={selectedIds.includes(p.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds((prev) => [...prev, p.id]);
                          } else {
                            setSelectedIds((prev) => prev.filter((id) => id !== p.id));
                          }
                        }}
                      />
                    </td>
                    <td>{p.name}</td>
                    <td>{p.deploymentMode}</td>
                    <td>{p.joinType}</td>
                    <td>{p.userAccountType}</td>
                    <td>{p.lastModified}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
