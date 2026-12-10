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

function RemoveCompanyDataIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M3.5 2.5h6l3 3v8h-9z" strokeLinejoin="round" />
      <path d="M9.5 2.5v3h3" strokeLinejoin="round" />
      <path d="M10.8 10.8l2.6 2.6M13.4 10.8l-2.6 2.6" strokeLinecap="round" />
    </svg>
  );
}

function FactoryResetIcon() {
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

export default function ActiveDevices() {
  const [activeTab, setActiveTab] = useState('fully');
  const [search, setSearch] = useState('');
  const [osFilter, setOsFilter] = useState('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [copilotImgError, setCopilotImgError] = useState(false);

  // Clean empty device list matching Microsoft 365 Admin Center before device enrollment
  const devices = useMemo(() => [], []);

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devices.filter((dev) => {
      if (osFilter !== 'All' && dev.os !== osFilter) return false;
      if (!q) return true;
      return (
        dev.deviceName.toLowerCase().includes(q) ||
        dev.displayName.toLowerCase().includes(q) ||
        dev.username.toLowerCase().includes(q) ||
        dev.os.toLowerCase().includes(q)
      );
    });
  }, [devices, search, osFilter]);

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
    setSelectedIds(filteredDevices.map((d) => d.id));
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
        <span className="m365-ad-crumb-current">Active devices</span>
      </nav>

      {/* Title */}
      <h1 className="m365-ad-title">Active devices</h1>

      {/* Tabs */}
      <div className="m365-ad-tabs" role="tablist" aria-label="Device management views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'fully'}
          className={`m365-ad-tab${activeTab === 'fully' ? ' active' : ''}`}
          onClick={() => {
            setActiveTab('fully');
            setSelectedIds([]);
          }}
        >
          Fully managed
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'app'}
          className={`m365-ad-tab${activeTab === 'app' ? ' active' : ''}`}
          onClick={() => {
            setActiveTab('app');
            setSelectedIds([]);
          }}
        >
          App managed
        </button>
      </div>

      {/* Description */}
      <p className="m365-ad-description">
        {activeTab === 'fully' ? (
          <>
            Devices appear in this list after connecting to Microsoft 365 Business Premium. After
            connecting, devices are enrolled in device management, which can be defined by
            policies. Policies can be created for fully managed devices so that you can remove
            company data or reset the device to factory settings.{' '}
          </>
        ) : (
          <>
            Devices appear in this list when app protection policies are configured for Microsoft
            365 apps on mobile devices without requiring full device enrollment.{' '}
          </>
        )}
        <a
          href="https://learn.microsoft.com/en-us/microsoft-365/business-video/set-up-device-management-for-business-premium"
          target="_blank"
          rel="noreferrer"
          className="m365-ad-learn-link"
        >
          Learn more about mobile device management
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
                <RemoveCompanyDataIcon />
              </span>
              <span>Remove company data</span>
            </button>

            <button
              type="button"
              className="m365-ad-cmd-btn"
              disabled={!hasSelection}
            >
              <span className="m365-ad-cmd-icon">
                <FactoryResetIcon />
              </span>
              <span>Factory reset</span>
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
              {filteredDevices.length} {filteredDevices.length === 1 ? 'item' : 'items'}
            </span>

            <div className="m365-ad-search">
              <SearchIcon />
              <input
                id="active-devices-search"
                name="activeDevicesSearch"
                type="text"
                placeholder="Search"
                aria-label="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="m365-ad-filter-wrap">
              <button
                type="button"
                className={`m365-ad-filter-btn${osFilter !== 'All' ? ' has-filter' : ''}`}
                aria-label="Filter devices"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((prev) => !prev)}
              >
                <FilterLinesIcon />
              </button>

              {filterOpen && (
                <div className="m365-ad-filter-menu" role="menu">
                  <div className="m365-ad-filter-title">Operating system</div>
                  {['All', 'Windows', 'macOS', 'iOS', 'Android'].map((os) => (
                    <button
                      key={os}
                      type="button"
                      className={`m365-ad-filter-item${osFilter === os ? ' selected' : ''}`}
                      onClick={() => {
                        setOsFilter(os);
                        setFilterOpen(false);
                      }}
                    >
                      <span>{os}</span>
                      {osFilter === os && <span>&#10003;</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="m365-ad-table-wrap">
          <table className="m365-ad-table">
            <thead>
              <tr>
                <th className="m365-ad-col-check">
                  <input
                    type="checkbox"
                    aria-label="Select all devices"
                    checked={filteredDevices.length > 0 && selectedIds.length === filteredDevices.length}
                    disabled={filteredDevices.length === 0}
                    onChange={(e) => handleToggleAll(e.target.checked)}
                  />
                </th>
                <th className="m365-ad-col-highlight">Device name</th>
                <th>Display name</th>
                <th>Username</th>
                <th>OS</th>
                <th>Device action</th>
                <th>Last check-in</th>
              </tr>
            </thead>
            <tbody>
              {filteredDevices.map((dev) => (
                <tr key={dev.id}>
                  <td className="m365-ad-col-check">
                    <input
                      type="checkbox"
                      aria-label={`Select ${dev.deviceName}`}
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
                  <td>{dev.deviceName}</td>
                  <td>{dev.displayName}</td>
                  <td>{dev.username}</td>
                  <td>{dev.os}</td>
                  <td>{dev.deviceAction}</td>
                  <td>{dev.lastCheckIn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
