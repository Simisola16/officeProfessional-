import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  loadAutopilotDevices,
  saveAutopilotDevices,
  loadAutopilotProfiles,
  saveAutopilotProfiles,
} from '../../utils/devicesStore';
import './Devices.css';

function RefreshIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5" strokeLinecap="round" />
      <polyline points="13.2 2.4 13.2 5.5 10.1 5.5" strokeLinecap="round" strokeLinejoin="round" />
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

export default function WindowsAutopilot() {
  const [activeTab, setActiveTab] = useState('devices');
  const [apDevices, setApDevices] = useState(() => loadAutopilotDevices());
  const [profiles, setProfiles] = useState(() => loadAutopilotProfiles());
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apDevices.filter(
      (d) =>
        !q ||
        (d.serialNumber || '').toLowerCase().includes(q) ||
        (d.manufacturer || '').toLowerCase().includes(q) ||
        (d.model || '').toLowerCase().includes(q) ||
        (d.groupTag || '').toLowerCase().includes(q) ||
        (d.assignedUser || '').toLowerCase().includes(q)
    );
  }, [apDevices, search]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter(
      (p) =>
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.deploymentMode || '').toLowerCase().includes(q) ||
        (p.joinType || '').toLowerCase().includes(q)
    );
  }, [profiles, search]);

  const activeList = activeTab === 'devices' ? filteredDevices : filteredProfiles;
  const allSelected =
    activeList.length > 0 && activeList.every((item) => selectedIds.includes(item.id));
  const hasSelection = selectedIds.length > 0;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(activeList.map((item) => item.id));
    }
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRefresh = () => {
    setApDevices(loadAutopilotDevices());
    setProfiles(loadAutopilotProfiles());
    setSelectedIds([]);
  };

  const handleDeleteSelected = () => {
    if (!hasSelection) return;
    if (activeTab === 'devices') {
      const next = apDevices.filter((d) => !selectedIds.includes(d.id));
      setApDevices(next);
      saveAutopilotDevices(next);
    } else {
      const next = profiles.filter((p) => !selectedIds.includes(p.id));
      setProfiles(next);
      saveAutopilotProfiles(next);
    }
    setSelectedIds([]);
  };

  return (
    <div className="m365-dev-page m365-dev-clean-page">
      <nav className="m365-dev-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Windows Autopilot</span>
      </nav>

      <header className="m365-dev-header">
        <h1 className="m365-dev-title">Windows Autopilot</h1>
      </header>

      <div className="m365-dev-tabs" role="tablist" aria-label="Windows Autopilot sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'devices'}
          className={`m365-dev-tab ${activeTab === 'devices' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('devices');
            setSelectedIds([]);
          }}
        >
          Autopilot devices
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profiles'}
          className={`m365-dev-tab ${activeTab === 'profiles' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('profiles');
            setSelectedIds([]);
          }}
        >
          Deployment profiles
        </button>
      </div>

      <p className="m365-dev-description">
        {activeTab === 'devices' ? (
          <>
            Devices appear in this list once registered with Windows Autopilot using hardware hashes for zero-touch
            out-of-box deployment in Microsoft 365 Business Premium and Microsoft Intune.{' '}
            <a
              href="https://learn.microsoft.com/en-us/autopilot/windows-autopilot"
              target="_blank"
              rel="noreferrer"
              className="m365-dev-learn-link"
            >
              Learn more about Windows Autopilot
            </a>
          </>
        ) : (
          <>
            Deployment profiles appear in this list when created to configure out-of-box experience settings for
            Windows Autopilot devices in your organization.{' '}
            <a
              href="https://learn.microsoft.com/en-us/autopilot/profiles"
              target="_blank"
              rel="noreferrer"
              className="m365-dev-learn-link"
            >
              Learn more about deployment profiles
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
            onClick={handleDeleteSelected}
          >
            <DeleteIcon />
            <span>Delete</span>
          </button>
        </div>

        <div className="m365-dev-cmd-right">
          <span className="m365-dev-count">
            {activeList.length} {activeList.length === 1 ? 'item' : 'items'}
          </span>

          <div className="m365-dev-search m365-dev-search-clean">
            <SearchIcon />
            <input
              id="ap-search-input"
              name="apSearch"
              type="text"
              placeholder="Search"
              aria-label="Search Windows Autopilot"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="m365-dev-table-wrap">
        {activeTab === 'devices' ? (
          <table className="m365-dev-table m365-dev-table-clean">
            <thead>
              <tr>
                <th className="m365-dev-col-check">
                  <input
                    type="checkbox"
                    aria-label="Select all Autopilot devices"
                    checked={allSelected}
                    onChange={toggleAll}
                    disabled={filteredDevices.length === 0}
                  />
                </th>
                <th className="m365-dev-col-sorted">Serial number</th>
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
                  <td className="m365-dev-col-check">
                    <input
                      type="checkbox"
                      aria-label={`Select ${dev.serialNumber}`}
                      checked={selectedIds.includes(dev.id)}
                      onChange={() => toggleOne(dev.id)}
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
          <table className="m365-dev-table m365-dev-table-clean">
            <thead>
              <tr>
                <th className="m365-dev-col-check">
                  <input
                    type="checkbox"
                    aria-label="Select all deployment profiles"
                    checked={allSelected}
                    onChange={toggleAll}
                    disabled={filteredProfiles.length === 0}
                  />
                </th>
                <th className="m365-dev-col-sorted">Profile name</th>
                <th>Deployment mode</th>
                <th>Join type</th>
                <th>User account type</th>
                <th>Last modified</th>
              </tr>
            </thead>
            <tbody>
              {filteredProfiles.map((p) => (
                <tr key={p.id}>
                  <td className="m365-dev-col-check">
                    <input
                      type="checkbox"
                      aria-label={`Select ${p.name}`}
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggleOne(p.id)}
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
  );
}
