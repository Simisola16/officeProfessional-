import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  loadAutopilotDevices,
  saveAutopilotDevices,
  loadAutopilotProfiles,
  saveAutopilotProfiles,
  createAutopilotDeviceRecord,
  createAutopilotProfileRecord,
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

export default function WindowsAutopilot() {
  const [activeTab, setActiveTab] = useState('devices');
  const [apDevices, setApDevices] = useState(() => loadAutopilotDevices());
  const [profiles, setProfiles] = useState(() => loadAutopilotProfiles());
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  // Drawers
  const [importOpen, setImportOpen] = useState(false);
  const [createProfileOpen, setCreateProfileOpen] = useState(false);
  const [selectedAp, setSelectedAp] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);

  // Import device form
  const [serial, setSerial] = useState('');
  const [manufacturer, setManufacturer] = useState('Lenovo');
  const [model, setModel] = useState('');
  const [groupTag, setGroupTag] = useState('Corporate-Standard');
  const [assignedProfile, setAssignedProfile] = useState('HFF Corporate Standard Autopilot');
  const [assignedUser, setAssignedUser] = useState('');

  // Create profile form
  const [profName, setProfName] = useState('');
  const [profDesc, setProfDesc] = useState('');
  const [profMode, setProfMode] = useState('User-Driven');
  const [profAccount, setProfAccount] = useState('Standard');

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apDevices.filter(
      (d) =>
        !q ||
        d.serialNumber.toLowerCase().includes(q) ||
        d.model.toLowerCase().includes(q) ||
        d.groupTag.toLowerCase().includes(q) ||
        d.assignedUser.toLowerCase().includes(q)
    );
  }, [apDevices, search]);

  const handleImportSubmit = (e) => {
    e.preventDefault();
    if (!serial.trim()) return;
    const rec = createAutopilotDeviceRecord({
      serialNumber: serial,
      manufacturer,
      model,
      groupTag,
      deploymentProfile: assignedProfile,
      assignedUser,
    });
    const next = [rec, ...apDevices];
    setApDevices(next);
    saveAutopilotDevices(next);
    setSerial('');
    setModel('');
    setAssignedUser('');
    setImportOpen(false);
    setToast(`Imported Windows Autopilot device "${rec.serialNumber}".`);
  };

  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!profName.trim()) return;
    const rec = createAutopilotProfileRecord({
      name: profName,
      description: profDesc,
      deploymentMode: profMode,
      userAccountType: profAccount,
    });
    const next = [rec, ...profiles];
    setProfiles(next);
    saveAutopilotProfiles(next);
    setProfName('');
    setProfDesc('');
    setCreateProfileOpen(false);
    setToast(`Created Autopilot deployment profile "${rec.name}".`);
  };

  const handleAssignDefaultProfile = (dev) => {
    const defaultProf = profiles[0]?.name || 'HFF Corporate Standard Autopilot';
    const updated = {
      ...dev,
      profileStatus: 'Assigned',
      deploymentProfile: defaultProf,
    };
    const next = apDevices.map((d) => (d.id === dev.id ? updated : d));
    setApDevices(next);
    saveAutopilotDevices(next);
    setSelectedAp(updated);
    setToast(`Assigned "${defaultProf}" to ${dev.serialNumber}.`);
  };

  const handleRemoveApDevice = (dev) => {
    const next = apDevices.filter((d) => d.id !== dev.id);
    setApDevices(next);
    saveAutopilotDevices(next);
    setSelectedAp(null);
    setToast(`Removed hardware hash "${dev.serialNumber}" from Windows Autopilot.`);
  };

  const assignedCount = apDevices.filter((d) => d.profileStatus === 'Assigned').length;

  return (
    <div className="m365-dev-page">
      <nav className="m365-dev-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Windows Autopilot</span>
      </nav>

      <header className="m365-dev-header">
        <h1 className="m365-dev-title">Windows Autopilot</h1>
        <p className="m365-dev-subtitle">
          Set up and pre-configure new Windows 10 and Windows 11 devices for zero-touch out-of-box deployment with Microsoft Intune.
        </p>
      </header>

      <div className="m365-dev-kpi-grid">
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Registered devices</div>
          <div className="m365-dev-kpi-value">{apDevices.length}</div>
          <div className="m365-dev-kpi-sub">Hardware hashes synced</div>
        </div>
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Profile assigned</div>
          <div className="m365-dev-kpi-value">{assignedCount}</div>
          <div className="m365-dev-kpi-sub">Ready for zero-touch OOBE</div>
        </div>
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Unassigned devices</div>
          <div className="m365-dev-kpi-value">{apDevices.length - assignedCount}</div>
          <div className="m365-dev-kpi-sub">Waiting for deployment profile</div>
        </div>
        <div className="m365-dev-kpi-card">
          <div className="m365-dev-kpi-label">Deployment profiles</div>
          <div className="m365-dev-kpi-value">{profiles.length}</div>
          <div className="m365-dev-kpi-sub">Microsoft Entra joined</div>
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

      {/* Tabs */}
      <div className="m365-dev-tabs" role="tablist" aria-label="Windows Autopilot sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'devices'}
          className={`m365-dev-tab ${activeTab === 'devices' ? 'active' : ''}`}
          onClick={() => setActiveTab('devices')}
        >
          Autopilot devices
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profiles'}
          className={`m365-dev-tab ${activeTab === 'profiles' ? 'active' : ''}`}
          onClick={() => setActiveTab('profiles')}
        >
          Deployment profiles
        </button>
      </div>

      {/* TAB 1: Autopilot Devices */}
      {activeTab === 'devices' && (
        <>
          <div className="m365-dev-cmdbar">
            <div className="m365-dev-cmd-left">
              <button
                type="button"
                className="m365-dev-cmd-btn"
                onClick={() => setImportOpen(true)}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <line x1="8" y1="3" x2="8" y2="13" />
                  <line x1="3" y1="8" x2="13" y2="8" />
                </svg>
                <span>Import device</span>
              </button>
              <button
                type="button"
                className="m365-dev-cmd-btn"
                onClick={() => setToast('Windows Autopilot service sync completed.')}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M13 8a5 5 0 1 1-1.3-3.4" strokeLinecap="round" />
                  <polyline points="13 2.5 13 5.5 10 5.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Sync</span>
              </button>
            </div>
            <div className="m365-dev-cmd-right">
              <div className="m365-dev-search">
                <SearchIcon />
                <input
                  id="ap-search-input"
                  name="apSearch"
                  type="text"
                  placeholder="Search by serial, model, or tag"
                  aria-label="Search Autopilot devices"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="m365-dev-table-wrap">
            <table className="m365-dev-table">
              <thead>
                <tr>
                  <th>Serial number</th>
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
                  <tr key={dev.id} onClick={() => setSelectedAp(dev)}>
                    <td>
                      <button
                        type="button"
                        className="m365-dev-name-link"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAp(dev);
                        }}
                      >
                        {dev.serialNumber}
                      </button>
                    </td>
                    <td>{dev.manufacturer}</td>
                    <td>{dev.model}</td>
                    <td>{dev.groupTag}</td>
                    <td>
                      <span
                        className={`m365-dev-pill ${
                          dev.profileStatus === 'Assigned' ? 'compliant' : 'neutral'
                        }`}
                      >
                        {dev.profileStatus}
                      </span>
                    </td>
                    <td>{dev.deploymentProfile}</td>
                    <td className="m365-dev-muted">{dev.assignedUser}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* TAB 2: Deployment Profiles */}
      {activeTab === 'profiles' && (
        <>
          <div className="m365-dev-cmdbar">
            <div className="m365-dev-cmd-left">
              <button
                type="button"
                className="m365-dev-cmd-btn"
                onClick={() => setCreateProfileOpen(true)}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <line x1="8" y1="3" x2="8" y2="13" />
                  <line x1="3" y1="8" x2="13" y2="8" />
                </svg>
                <span>Create profile</span>
              </button>
            </div>
          </div>

          <div className="m365-dev-table-wrap">
            <table className="m365-dev-table">
              <thead>
                <tr>
                  <th>Profile name</th>
                  <th>Deployment mode</th>
                  <th>Join type</th>
                  <th>User account type</th>
                  <th>Last modified</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => (
                  <tr key={p.id} onClick={() => setSelectedProfile(p)}>
                    <td>
                      <button
                        type="button"
                        className="m365-dev-name-link"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProfile(p);
                        }}
                      >
                        {p.name}
                      </button>
                      <div className="m365-dev-muted">{p.description}</div>
                    </td>
                    <td>{p.deploymentMode}</td>
                    <td>{p.joinType}</td>
                    <td>{p.userAccountType}</td>
                    <td className="m365-dev-muted">{p.lastModified}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Autopilot Device Details Drawer */}
      {selectedAp && (
        <>
          <div className="m365-dev-drawer-backdrop" onClick={() => setSelectedAp(null)} />
          <aside className="m365-dev-drawer" role="dialog" aria-label={selectedAp.serialNumber}>
            <div className="m365-dev-drawer-header">
              <h2 className="m365-dev-drawer-title">{selectedAp.serialNumber}</h2>
              <button
                type="button"
                className="m365-dev-drawer-close"
                aria-label="Close drawer"
                onClick={() => setSelectedAp(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-dev-drawer-body">
              <div className="m365-dev-meta-grid">
                <div>
                  <div className="m365-dev-meta-label">Manufacturer</div>
                  <div className="m365-dev-meta-val">{selectedAp.manufacturer}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Model</div>
                  <div className="m365-dev-meta-val">{selectedAp.model}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Group tag</div>
                  <div className="m365-dev-meta-val">{selectedAp.groupTag}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Purchase order</div>
                  <div className="m365-dev-meta-val">{selectedAp.purchaseOrder}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Deployment profile</div>
                  <div className="m365-dev-meta-val">{selectedAp.deploymentProfile}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Assigned user</div>
                  <div className="m365-dev-meta-val">{selectedAp.assignedUser}</div>
                </div>
              </div>
            </div>
            <div className="m365-dev-drawer-footer">
              {selectedAp.profileStatus !== 'Assigned' && (
                <button
                  type="button"
                  className="m365-dev-btn-primary"
                  onClick={() => handleAssignDefaultProfile(selectedAp)}
                >
                  Assign profile
                </button>
              )}
              <button
                type="button"
                className="m365-dev-btn-danger"
                onClick={() => handleRemoveApDevice(selectedAp)}
              >
                Delete
              </button>
              <button
                type="button"
                className="m365-dev-btn-secondary"
                onClick={() => setSelectedAp(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Profile Details Drawer */}
      {selectedProfile && (
        <>
          <div className="m365-dev-drawer-backdrop" onClick={() => setSelectedProfile(null)} />
          <aside className="m365-dev-drawer" role="dialog" aria-label={selectedProfile.name}>
            <div className="m365-dev-drawer-header">
              <h2 className="m365-dev-drawer-title">{selectedProfile.name}</h2>
              <button
                type="button"
                className="m365-dev-drawer-close"
                aria-label="Close drawer"
                onClick={() => setSelectedProfile(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-dev-drawer-body">
              <p style={{ margin: 0, fontSize: 13.5, color: '#424242' }}>
                {selectedProfile.description}
              </p>
              <div className="m365-dev-meta-grid">
                <div>
                  <div className="m365-dev-meta-label">Deployment mode</div>
                  <div className="m365-dev-meta-val">{selectedProfile.deploymentMode}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Join type</div>
                  <div className="m365-dev-meta-val">{selectedProfile.joinType}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">User account type</div>
                  <div className="m365-dev-meta-val">{selectedProfile.userAccountType}</div>
                </div>
                <div>
                  <div className="m365-dev-meta-label">Hide privacy &amp; EULA</div>
                  <div className="m365-dev-meta-val">{selectedProfile.hidePrivacySettings}</div>
                </div>
              </div>
            </div>
            <div className="m365-dev-drawer-footer">
              <button
                type="button"
                className="m365-dev-btn-secondary"
                onClick={() => setSelectedProfile(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Import Device Drawer */}
      {importOpen && (
        <>
          <div className="m365-dev-drawer-backdrop" onClick={() => setImportOpen(false)} />
          <aside className="m365-dev-drawer" role="dialog" aria-label="Import Autopilot device">
            <div className="m365-dev-drawer-header">
              <h2 className="m365-dev-drawer-title">Import Autopilot device</h2>
              <button
                type="button"
                className="m365-dev-drawer-close"
                aria-label="Close drawer"
                onClick={() => setImportOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleImportSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-dev-drawer-body">
                <div className="m365-dev-field">
                  <label htmlFor="ap-serial">Device serial number *</label>
                  <input
                    id="ap-serial"
                    name="apSerial"
                    type="text"
                    required
                    placeholder="e.g., PF9X2M4K"
                    value={serial}
                    onChange={(e) => setSerial(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="ap-mfg">Manufacturer</label>
                  <input
                    id="ap-mfg"
                    name="apMfg"
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="ap-model">Model</label>
                  <input
                    id="ap-model"
                    name="apModel"
                    type="text"
                    placeholder="e.g., ThinkPad T14 Gen 5"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="ap-tag">Group tag</label>
                  <input
                    id="ap-tag"
                    name="apTag"
                    type="text"
                    value={groupTag}
                    onChange={(e) => setGroupTag(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="ap-profile">Deployment profile</label>
                  <select
                    id="ap-profile"
                    name="apProfile"
                    value={assignedProfile}
                    onChange={(e) => setAssignedProfile(e.target.value)}
                  >
                    <option value="Unassigned">Unassigned</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="ap-user">Assigned user UPN (optional)</label>
                  <input
                    id="ap-user"
                    name="apUser"
                    type="text"
                    placeholder="user@halalfood2021.onmicrosoft.com"
                    value={assignedUser}
                    onChange={(e) => setAssignedUser(e.target.value)}
                  />
                </div>
              </div>
              <div className="m365-dev-drawer-footer">
                <button type="submit" className="m365-dev-btn-primary">
                  Import
                </button>
                <button
                  type="button"
                  className="m365-dev-btn-secondary"
                  onClick={() => setImportOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {/* Create Profile Drawer */}
      {createProfileOpen && (
        <>
          <div className="m365-dev-drawer-backdrop" onClick={() => setCreateProfileOpen(false)} />
          <aside className="m365-dev-drawer" role="dialog" aria-label="Create deployment profile">
            <div className="m365-dev-drawer-header">
              <h2 className="m365-dev-drawer-title">Create deployment profile</h2>
              <button
                type="button"
                className="m365-dev-drawer-close"
                aria-label="Close drawer"
                onClick={() => setCreateProfileOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateProfile} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-dev-drawer-body">
                <div className="m365-dev-field">
                  <label htmlFor="prof-name">Profile name *</label>
                  <input
                    id="prof-name"
                    name="profName"
                    type="text"
                    required
                    placeholder="e.g., Field Inspectors Windows 11"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="prof-desc">Description</label>
                  <textarea
                    id="prof-desc"
                    name="profDesc"
                    rows={3}
                    value={profDesc}
                    onChange={(e) => setProfDesc(e.target.value)}
                  />
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="prof-mode">Deployment mode</label>
                  <select
                    id="prof-mode"
                    name="profMode"
                    value={profMode}
                    onChange={(e) => setProfMode(e.target.value)}
                  >
                    <option value="User-Driven">User-Driven</option>
                    <option value="Self-Deploying (Preview)">Self-Deploying (Preview)</option>
                  </select>
                </div>
                <div className="m365-dev-field">
                  <label htmlFor="prof-acct">User account type</label>
                  <select
                    id="prof-acct"
                    name="profAcct"
                    value={profAccount}
                    onChange={(e) => setProfAccount(e.target.value)}
                  >
                    <option value="Standard">Standard</option>
                    <option value="Administrator">Administrator</option>
                  </select>
                </div>
              </div>
              <div className="m365-dev-drawer-footer">
                <button type="submit" className="m365-dev-btn-primary">
                  Create profile
                </button>
                <button
                  type="button"
                  className="m365-dev-btn-secondary"
                  onClick={() => setCreateProfileOpen(false)}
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
