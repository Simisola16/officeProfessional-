import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  loadActiveDevices,
  saveActiveDevices,
  createDeviceRecord,
  formatDeviceNow,
} from '../../utils/devicesStore';
import './Devices.css';

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="7" cy="7" r="4.8" />
      <line x1="10.6" y1="10.6" x2="14" y2="14" strokeLinecap="round" />
    </svg>
  );
}

export default function ActiveDevices() {
  const navigate = useNavigate();
  const [devices, setDevices] = useState(() => loadActiveDevices());
  const [search, setSearch] = useState('');
  const [osFilter, setOsFilter] = useState('All');
  const [complianceFilter, setComplianceFilter] = useState('All');
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Enroll form
  const [formName, setFormName] = useState('');
  const [formOwner, setFormOwner] = useState('muhayad ola');
  const [formOs, setFormOs] = useState('Windows');
  const [formModel, setFormModel] = useState('');
  const [formSerial, setFormSerial] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devices.filter((d) => {
      if (osFilter !== 'All' && d.os !== osFilter) return false;
      if (complianceFilter !== 'All' && d.compliance !== complianceFilter) return false;
      if (
        q &&
        !d.name.toLowerCase().includes(q) &&
        !d.owner.toLowerCase().includes(q) &&
        !d.serialNumber.toLowerCase().includes(q) &&
        !d.model.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [devices, search, osFilter, complianceFilter]);

  const compliantCount = devices.filter((d) => d.compliance === 'Compliant').length;
  const windowsCount = devices.filter((d) => d.os === 'Windows').length;
  const mobileCount = devices.filter((d) => d.os === 'iOS' || d.os === 'Android').length;

  const handleEnroll = (e) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const rec = createDeviceRecord({
      name: formName,
      owner: formOwner,
      os: formOs,
      model: formModel,
      serialNumber: formSerial,
    });
    const next = [rec, ...devices];
    setDevices(next);
    saveActiveDevices(next);
    setFormName('');
    setFormModel('');
    setFormSerial('');
    setEnrollOpen(false);
    setToast(`Enrolled device "${rec.name}" into Microsoft Intune.`);
  };

  const handleSyncDevice = (dev) => {
    const updated = { ...dev, lastCheckIn: formatDeviceNow(), compliance: 'Compliant' };
    const next = devices.map((d) => (d.id === dev.id ? updated : d));
    setDevices(next);
    saveActiveDevices(next);
    setSelectedDevice(updated);
    setToast(`Sync initiated for "${dev.name}". Compliance verified.`);
  };

  const handleRetireDevice = (dev) => {
    const next = devices.filter((d) => d.id !== dev.id);
    setDevices(next);
    saveActiveDevices(next);
    setSelectedDevice(null);
    setToast(`Retired and removed "${dev.name}" from Active devices.`);
  };

  const handleExport = () => {
    const csv = [
      ['Device name', 'Owner', 'OS', 'OS version', 'Compliance', 'Managed by', 'Serial number', 'Last check-in'].join(','),
      ...filtered.map((d) =>
        [d.name, d.owner, d.os, d.osVersion, d.compliance, d.managedBy, d.serialNumber, d.lastCheckIn]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'active-devices.csv';
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${filtered.length} devices to CSV.`);
  };

  return (
    <div className="m365-dev-page">
      <nav className="m365-dev-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Active devices</span>
      </nav>

      <header className="m365-dev-header">
        <h1 className="m365-dev-title">Active devices</h1>
        <p className="m365-dev-subtitle">
          View and manage Microsoft Entra joined and Microsoft Intune enrolled endpoints across Halal Food Foundation.
        </p>
      </header>

      {/* Microsoft Intune Handoff Banner */}
      <div className="m365-dev-banner" role="region" aria-label="Microsoft Intune admin center">
        <div className="m365-dev-banner-left">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#0f6cbd" strokeWidth="1.5" aria-hidden="true">
            <rect x="2.6" y="4" width="11.5" height="8.5" rx="1" />
            <line x1="1.8" y1="14.5" x2="11" y2="14.5" />
            <rect x="12.8" y="8.5" width="4.6" height="8" rx="1" />
          </svg>
          <span>
            Advanced endpoint compliance policies, app protection, and remote wipe actions are managed in the <strong>Microsoft Intune admin center</strong>.
          </span>
        </div>
        <div className="m365-dev-banner-actions">
          <button
            type="button"
            className="m365-dev-btn-secondary"
            onClick={() => navigate('/setup')}
          >
            Intune setup guide
          </button>
          <a
            className="m365-dev-btn-primary"
            href="https://intune.microsoft.com"
            target="_blank"
            rel="noreferrer"
          >
            Open Microsoft Intune
          </a>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="m365-dev-kpi-grid">
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Total enrolled devices</div>
          <div className="m365-dev-kpi-value">{devices.length}</div>
          <div className="m365-dev-kpi-sub">Managed by Microsoft Intune</div>
        </div>
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Compliant devices</div>
          <div className="m365-dev-kpi-value">{compliantCount}</div>
          <div className="m365-dev-kpi-sub">
            {devices.length ? Math.round((compliantCount / devices.length) * 100) : 0}% compliance rate
          </div>
        </div>
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Windows endpoints</div>
          <div className="m365-dev-kpi-value">{windowsCount}</div>
          <div className="m365-dev-kpi-sub">Windows 10 &amp; Windows 11</div>
        </div>
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Mobile devices</div>
          <div className="m365-dev-kpi-value">{mobileCount}</div>
          <div className="m365-dev-kpi-sub">iOS &amp; Android</div>
        </div>
      </div>

      {toast && (
        <div className="m365-dev-toast" role="status">
          <span>{toast}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}>
            &times;
          </button>
        </div>
      )}

      {/* Command Bar */}
      <div className="m365-dev-cmdbar">
        <div className="m365-dev-cmd-left">
          <button type="button" className="m365-dev-cmd-btn" onClick={() => setEnrollOpen(true)}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <line x1="8" y1="3" x2="8" y2="13" />
              <line x1="3" y1="8" x2="13" y2="8" />
            </svg>
            <span>Enroll device</span>
          </button>
          <button type="button" className="m365-dev-cmd-btn" onClick={handleExport}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M8 3v7.5M5 7.5L8 10.5l3-3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 13h10" strokeLinecap="round" />
            </svg>
            <span>Export</span>
          </button>
          <button
            type="button"
            className="m365-dev-cmd-btn"
            onClick={() => setToast('Device inventory synced with Microsoft Intune.')}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M13 8a5 5 0 1 1-1.3-3.4" strokeLinecap="round" />
              <polyline points="13 2.5 13 5.5 10 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>

        <div className="m365-dev-cmd-right">
          <select
            id="dev-os-filter"
            name="devOsFilter"
            className="m365-dev-select"
            aria-label="Filter by OS"
            value={osFilter}
            onChange={(e) => setOsFilter(e.target.value)}
          >
            <option value="All">OS: All</option>
            <option value="Windows">Windows</option>
            <option value="macOS">macOS</option>
            <option value="iOS">iOS</option>
            <option value="Android">Android</option>
          </select>

          <select
            id="dev-compliance-filter"
            name="devComplianceFilter"
            className="m365-dev-select"
            aria-label="Filter by compliance"
            value={complianceFilter}
            onChange={(e) => setComplianceFilter(e.target.value)}
          >
            <option value="All">Compliance: All</option>
            <option value="Compliant">Compliant</option>
            <option value="Noncompliant">Noncompliant</option>
          </select>

          <div className="m365-dev-search">
            <SearchIcon />
            <input
              id="dev-search-input"
              name="devSearch"
              type="text"
              placeholder="Search devices"
              aria-label="Search devices"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="m365-dev-table-wrap">
        <table className="m365-dev-table">
          <thead>
            <tr>
              <th>Device name</th>
              <th>Primary user</th>
              <th>OS</th>
              <th>Compliance</th>
              <th>Join type</th>
              <th>Model</th>
              <th>Last check-in</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((dev) => (
              <tr key={dev.id} onClick={() => setSelectedDevice(dev)}>
                <td>
                  <button
                    type="button"
                    className="m365-dev-name-link"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDevice(dev);
                    }}
                  >
                    {dev.name}
                  </button>
                </td>
                <td>
                  <div>{dev.owner}</div>
                  <div className="m365-dev-muted">{dev.ownerUpn}</div>
                </td>
                <td>
                  <div>{dev.os}</div>
                  <div className="m365-dev-muted">{dev.osVersion}</div>
                </td>
                <td>
                  <span
                    className={`m365-dev-pill ${
                      dev.compliance === 'Compliant' ? 'compliant' : 'noncompliant'
                    }`}
                  >
                    {dev.compliance === 'Compliant' ? '✓ Compliant' : '⚠ Noncompliant'}
                  </span>
                </td>
                <td>{dev.joinType}</td>
                <td>{dev.model}</td>
                <td className="m365-dev-muted">{dev.lastCheckIn}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="m365-dev-empty">
            <strong>No devices match your filters</strong>
            <p className="m365-dev-muted" style={{ marginTop: 6 }}>
              Try clearing your search or filter selections.
            </p>
          </div>
        )}
      </div>

      {/* Device Details Drawer */}
      {selectedDevice && (
        <>
          <div className="m365-dev-drawer-backdrop" onClick={() => setSelectedDevice(null)} />
          <aside className="m365-dev-drawer" role="dialog" aria-label={selectedDevice.name}>
            <div className="m365-dev-drawer-header">
              <h2 className="m365-dev-drawer-title">{selectedDevice.name}</h2>
              <button
                type="button"
                className="m365-dev-drawer-close"
                aria-label="Close drawer"
                onClick={() => setSelectedDevice(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-dev-drawer-body">
              <div className="m365-dev-meta-grid">
                <div>
                  <div className="m365-dev-meta-label">Primary user</div>
                  <div className="m365-dev-meta-val">{selectedDevice.owner}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Compliance</div>
                  <div className="m365-dev-meta-val">{selectedDevice.compliance}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Operating system</div>
                  <div className="m365-dev-meta-val">{selectedDevice.osVersion}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Managed by</div>
                  <div className="m365-dev-meta-val">{selectedDevice.managedBy}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Manufacturer &amp; model</div>
                  <div className="m365-dev-meta-val">
                    {selectedDevice.manufacturer} {selectedDevice.model}
                  </div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Serial number</div>
                  <div className="m365-dev-meta-val">{selectedDevice.serialNumber}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Join type</div>
                  <div className="m365-dev-meta-val">{selectedDevice.joinType}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Last check-in</div>
                  <div className="m365-dev-meta-val">{selectedDevice.lastCheckIn}</div>
                </div>
              </div>
            </div>
            <div className="m365-dev-drawer-footer">
              <button
                type="button"
                className="m365-dev-btn-primary"
                onClick={() => handleSyncDevice(selectedDevice)}
              >
                Sync device
              </button>
              <button
                type="button"
                className="m365-dev-btn-danger"
                onClick={() => handleRetireDevice(selectedDevice)}
              >
                Retire device
              </button>
              <button
                type="button"
                className="m365-dev-btn-secondary"
                onClick={() => setSelectedDevice(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Enroll Device Drawer */}
      {enrollOpen && (
        <>
          <div className="m365-dev-drawer-backdrop" onClick={() => setEnrollOpen(false)} />
          <aside className="m365-dev-drawer" role="dialog" aria-label="Enroll device">
            <div className="m365-dev-drawer-header">
              <h2 className="m365-dev-drawer-title">Enroll a device</h2>
              <button
                type="button"
                className="m365-dev-drawer-close"
                aria-label="Close drawer"
                onClick={() => setEnrollOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleEnroll} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-dev-drawer-body">
                <div className="m365-dev-field">
                  <label htmlFor="enroll-name">Device hostname *</label>
                  <input
                    id="enroll-name"
                    name="enrollName"
                    type="text"
                    required
                    placeholder="e.g., HFF-LT-OPS08"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="enroll-owner">Primary user</label>
                  <input
                    id="enroll-owner"
                    name="enrollOwner"
                    type="text"
                    value={formOwner}
                    onChange={(e) => setFormOwner(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="enroll-os">Operating system</label>
                  <select
                    id="enroll-os"
                    name="enrollOs"
                    value={formOs}
                    onChange={(e) => setFormOs(e.target.value)}
                  >
                    <option value="Windows">Windows</option>
                    <option value="macOS">macOS</option>
                    <option value="iOS">iOS</option>
                    <option value="Android">Android</option>
                  </select>
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="enroll-model">Device model</label>
                  <input
                    id="enroll-model"
                    name="enrollModel"
                    type="text"
                    placeholder="e.g., ThinkPad X1 Carbon Gen 12"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="enroll-serial">Serial number</label>
                  <input
                    id="enroll-serial"
                    name="enrollSerial"
                    type="text"
                    placeholder="Optional (auto-generated if blank)"
                    value={formSerial}
                    onChange={(e) => setFormSerial(e.target.value)}
                  />
                </div>
              </div>
              <div className="m365-dev-drawer-footer">
                <button type="submit" className="m365-dev-btn-primary">
                  Enroll
                </button>
                <button
                  type="button"
                  className="m365-dev-btn-secondary"
                  onClick={() => setEnrollOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}
    </div>
  );
}
