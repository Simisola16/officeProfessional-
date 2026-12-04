import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { loadActiveDevices, saveActiveDevices } from '../../utils/devicesStore';
import './Devices.css';

function RefreshIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5" strokeLinecap="round" />
      <polyline points="13.2 2.4 13.2 5.5 10.1 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RemoveDataIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <rect x="2.5" y="2.5" width="9" height="11" rx="1" />
      <line x1="4.8" y1="5.5" x2="9.2" y2="5.5" strokeLinecap="round" />
      <line x1="4.8" y1="8" x2="7.8" y2="8" strokeLinecap="round" />
      <line x1="9.8" y1="9.8" x2="13.5" y2="13.5" strokeLinecap="round" />
      <line x1="13.5" y1="9.8" x2="9.8" y2="13.5" strokeLinecap="round" />
    </svg>
  );
}

function FactoryResetIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <path d="M4.2 5.5H10a3.5 3.5 0 1 1 0 7H5.5" strokeLinecap="round" />
      <polyline points="6.2 3.3 3.8 5.5 6.2 7.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <path d="M3 4.5h10" strokeLinecap="round" />
      <path d="M6 4.5V3.2a.7.7 0 0 1 .7-.7h2.6a.7.7 0 0 1 .7.7v1.3" />
      <path d="M4.5 4.5l.7 8.4a1 1 0 0 0 1 .9h3.6a1 1 0 0 0 1-.9l.7-8.4" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="7" cy="7" r="4.8" />
      <line x1="10.6" y1="10.6" x2="14" y2="14" strokeLinecap="round" />
    </svg>
  );
}

function FilterBarsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" strokeLinecap="round" />
      <line x1="4.5" y1="8" x2="11.5" y2="8" strokeLinecap="round" />
      <line x1="6.5" y1="11.5" x2="9.5" y2="11.5" strokeLinecap="round" />
    </svg>
  );
}

export default function ActiveDevices() {
  const [activeTab, setActiveTab] = useState('fully-managed');
  const [devices, setDevices] = useState(() => loadActiveDevices());
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [osFilter, setOsFilter] = useState('All');
  const [filterOpen, setFilterOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devices.filter((d) => {
      const targetTab = d.managementType || 'fully-managed';
      if (targetTab !== activeTab) return false;
      if (osFilter !== 'All' && d.os !== osFilter) return false;
      if (
        q &&
        !(d.name || '').toLowerCase().includes(q) &&
        !(d.owner || '').toLowerCase().includes(q) &&
        !(d.ownerUpn || '').toLowerCase().includes(q) &&
        !(d.os || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [devices, activeTab, osFilter, search]);

  const allSelected =
    filtered.length > 0 && filtered.every((d) => selectedIds.includes(d.id));
  const hasSelection = selectedIds.length > 0;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((d) => d.id));
    }
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRefresh = () => {
    setDevices(loadActiveDevices());
    setSelectedIds([]);
  };

  const handleAction = (actionLabel) => {
    if (!hasSelection) return;
    if (actionLabel === 'Delete') {
      const next = devices.filter((d) => !selectedIds.includes(d.id));
      setDevices(next);
      saveActiveDevices(next);
      setSelectedIds([]);
      return;
    }
    const next = devices.map((d) =>
      selectedIds.includes(d.id) ? { ...d, deviceAction: actionLabel } : d
    );
    setDevices(next);
    saveActiveDevices(next);
  };

  return (
    <div className="m365-dev-page m365-dev-clean-page">
      <nav className="m365-dev-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Active devices</span>
      </nav>

      <header className="m365-dev-header">
        <h1 className="m365-dev-title">Active devices</h1>
      </header>

      <div className="m365-dev-tabs" role="tablist" aria-label="Device management views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'fully-managed'}
          className={`m365-dev-tab ${activeTab === 'fully-managed' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('fully-managed');
            setSelectedIds([]);
          }}
        >
          Fully managed
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'app-managed'}
          className={`m365-dev-tab ${activeTab === 'app-managed' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('app-managed');
            setSelectedIds([]);
          }}
        >
          App managed
        </button>
      </div>

      <p className="m365-dev-description">
        {activeTab === 'fully-managed' ? (
          <>
            Devices appear in this list after connecting to Microsoft 365 Business Premium. After connecting, devices are
            enrolled in device management, which can be defined by policies. Policies can be created for fully managed
            devices so that you can remove company data or reset the device to factory settings.{' '}
            <a
              href="https://learn.microsoft.com/en-us/microsoft-365/admin/manage/manage-devices"
              target="_blank"
              rel="noreferrer"
              className="m365-dev-learn-link"
            >
              Learn more about mobile device management
            </a>
          </>
        ) : (
          <>
            Devices appear in this list when users sign in to company-managed mobile apps protected by Mobile Application
            Management policies.{' '}
            <a
              href="https://learn.microsoft.com/en-us/microsoft-365/admin/manage/manage-devices"
              target="_blank"
              rel="noreferrer"
              className="m365-dev-learn-link"
            >
              Learn more about mobile application management
            </a>
          </>
        )}
      </p>

      <div className="m365-dev-cmdbar m365-dev-cmdbar-clean">
        <div className="m365-dev-cmd-left">
          <button type="button" className="m365-dev-cmd-btn" onClick={handleRefresh}>
            <RefreshIcon />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            className="m365-dev-cmd-btn"
            disabled={!hasSelection}
            onClick={() => handleAction('Wipe pending')}
          >
            <RemoveDataIcon />
            <span>Remove company data</span>
          </button>
          <button
            type="button"
            className="m365-dev-cmd-btn"
            disabled={!hasSelection}
            onClick={() => handleAction('Factory reset pending')}
          >
            <FactoryResetIcon />
            <span>Factory reset</span>
          </button>
          <button
            type="button"
            className="m365-dev-cmd-btn"
            disabled={!hasSelection}
            onClick={() => handleAction('Delete')}
          >
            <DeleteIcon />
            <span>Delete</span>
          </button>
        </div>

        <div className="m365-dev-cmd-right">
          <span className="m365-dev-count">
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
          </span>

          <div className="m365-dev-search m365-dev-search-clean">
            <SearchIcon />
            <input
              id="dev-search-input"
              name="devSearch"
              type="text"
              placeholder="Search"
              aria-label="Search active devices"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="m365-dev-filter-wrap">
            <button
              type="button"
              className="m365-dev-filter-btn"
              aria-label="Filter devices"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((v) => !v)}
            >
              <FilterBarsIcon />
            </button>
            {filterOpen && (
              <div className="m365-dev-filter-menu" role="menu">
                {['All', 'Windows', 'macOS', 'iOS', 'Android'].map((os) => (
                  <button
                    key={os}
                    type="button"
                    role="menuitemradio"
                    aria-checked={osFilter === os}
                    className={`m365-dev-filter-option ${osFilter === os ? 'active' : ''}`}
                    onClick={() => {
                      setOsFilter(os);
                      setFilterOpen(false);
                    }}
                  >
                    {os === 'All' ? 'All OS' : os}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="m365-dev-table-wrap">
        <table className="m365-dev-table m365-dev-table-clean">
          <thead>
            <tr>
              <th className="m365-dev-col-check">
                <input
                  type="checkbox"
                  aria-label="Select all devices"
                  checked={allSelected}
                  onChange={toggleAll}
                  disabled={filtered.length === 0}
                />
              </th>
              <th className="m365-dev-col-sorted">Device name</th>
              <th>Display name</th>
              <th>Username</th>
              <th>OS</th>
              <th>Device action</th>
              <th>Last check-in</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((dev) => (
              <tr key={dev.id}>
                <td className="m365-dev-col-check">
                  <input
                    type="checkbox"
                    aria-label={`Select ${dev.name}`}
                    checked={selectedIds.includes(dev.id)}
                    onChange={() => toggleOne(dev.id)}
                  />
                </td>
                <td>{dev.name}</td>
                <td>{dev.owner}</td>
                <td>{dev.ownerUpn}</td>
                <td>{dev.os}</td>
                <td>{dev.deviceAction || '—'}</td>
                <td>{dev.lastCheckIn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
