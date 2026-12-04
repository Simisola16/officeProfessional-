import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  loadM365Groups,
  saveM365Groups,
  loadDistLists,
  loadSecGroups,
  saveSecGroups,
  loadDeletedGroups,
  saveDeletedGroups,
  createM365GroupRecord,
  createSecurityGroupRecord,
  createDeletedGroupRecord,
} from '../../utils/groupsStore';
import './Groups.css';

const TABS = [
  { id: 'm365', label: 'Teams & Microsoft 365 groups' },
  { id: 'dist', label: 'Distribution list' },
  { id: 'sec', label: 'Security groups' },
];

const QUICK_HELP = {
  about: {
    title: 'About Groups',
    body: 'Microsoft 365 groups give teams a shared workspace for email, conversations, files, and calendar events. Choose between Microsoft 365 groups, distribution lists, and security groups depending on whether you need collaboration, mail broadcasting, or access control.',
  },
  teams: {
    title: 'Using Teams and SharePoint',
    body: 'Every Microsoft 365 group includes a SharePoint team site for storing and co-authoring documents. Connect Microsoft Teams to add persistent chat, channels, meetings, and apps on top of the same group membership.',
  },
  files: {
    title: 'Where to store files',
    body: 'Store personal drafts in OneDrive and team-owned documents in your Microsoft 365 group SharePoint library or Teams Files tab so access stays managed as team membership changes.',
  },
};

function CloudIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#616161" strokeWidth="1.8" aria-label="In cloud">
      <title>In cloud</title>
      <path d="M17.5 19c.7 0 1.3-.2 1.9-.6a3.5 3.5 0 0 0 1.6-2.9 3.5 3.5 0 0 0-3.5-3.5h-.1A5 5 0 0 0 8 11.1h-.1c-2.4 0-4.4 2-4.4 4.4 0 2.4 2 4.4 4.4 4.4h9.6" />
    </svg>
  );
}

function TeamsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#6264a7" aria-label="This group has Microsoft Teams connected">
      <title>This group has Microsoft Teams connected</title>
      <rect x="2" y="6" width="11" height="11" rx="2" fill="#4b53bc" />
      <path d="M5.2 9.2h4.6v1.2H8.1v4.4H6.9v-4.4H5.2V9.2z" fill="#ffffff" />
      <circle cx="17.5" cy="8.5" r="2.2" fill="#7b83eb" />
      <path d="M14.5 12h5.2a1.3 1.3 0 0 1 1.3 1.3v2.5a2.8 2.8 0 0 1-2.8 2.8h-2.4a1.3 1.3 0 0 1-1.3-1.3V12z" fill="#7b83eb" />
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

export default function ActiveGroups() {
  const [activeTab, setActiveTab] = useState('m365');
  const [m365Groups, setM365Groups] = useState(() => loadM365Groups());
  const [distLists] = useState(() => loadDistLists());
  const [secGroups, setSecGroups] = useState(() => loadSecGroups());

  const [search, setSearch] = useState('');
  const [sortDir, setSortDir] = useState('asc');
  const [viewMode, setViewMode] = useState('normal');
  const [selectedId, setSelectedId] = useState(null);
  const [openRowMenuId, setOpenRowMenuId] = useState(null);
  const [toast, setToast] = useState('');

  // Filters (M365 tab)
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterTeamsOnly, setFilterTeamsOnly] = useState(false);
  const [filterDynamicOnly, setFilterDynamicOnly] = useState(false);
  const [filterOwnerlessOnly, setFilterOwnerlessOnly] = useState(false);

  // Drawers
  const [addMode, setAddMode] = useState(null); // 'team' | 'm365' | 'sec' | null
  const [detailGroup, setDetailGroup] = useState(null);
  const [helpTopic, setHelpTopic] = useState(null);

  // Add form state
  const [formName, setFormName] = useState('');
  const [formAlias, setFormAlias] = useState('');
  const [formPrivacy, setFormPrivacy] = useState('Private');
  const [formDesc, setFormDesc] = useState('');

  const activeFilterCount =
    (filterTeamsOnly ? 1 : 0) + (filterDynamicOnly ? 1 : 0) + (filterOwnerlessOnly ? 1 : 0);

  const visibleM365 = useMemo(() => {
    const q = search.trim().toLowerCase();
    return m365Groups
      .filter((g) => {
        if (q && !g.name.toLowerCase().includes(q) && !g.email.toLowerCase().includes(q)) {
          return false;
        }
        if (filterTeamsOnly && !g.teamsStatus) return false;
        if (filterDynamicOnly && g.membership !== 'Dynamic') return false;
        if (filterOwnerlessOnly && g.owners && g.owners.length > 0) return false;
        return true;
      })
      .sort((a, b) =>
        sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
  }, [m365Groups, search, sortDir, filterTeamsOnly, filterDynamicOnly, filterOwnerlessOnly]);

  const visibleDist = useMemo(() => {
    const q = search.trim().toLowerCase();
    return distLists
      .filter((g) => !q || g.name.toLowerCase().includes(q))
      .sort((a, b) =>
        sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
  }, [distLists, search, sortDir]);

  const visibleSec = useMemo(() => {
    const q = search.trim().toLowerCase();
    return secGroups
      .filter((g) => !q || g.name.toLowerCase().includes(q))
      .sort((a, b) =>
        sortDir === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
  }, [secGroups, search, sortDir]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!formName.trim()) return;
    if (addMode === 'sec') {
      const rec = createSecurityGroupRecord({ name: formName, description: formDesc });
      const next = [rec, ...secGroups];
      setSecGroups(next);
      saveSecGroups(next);
      setToast(`Security group "${rec.name}" created.`);
    } else {
      const rec = createM365GroupRecord({
        name: formName,
        alias: formAlias,
        privacy: formPrivacy,
        teamsStatus: addMode === 'team',
        owner: 'muhayad ola',
      });
      const next = [rec, ...m365Groups];
      setM365Groups(next);
      saveM365Groups(next);
      setToast(
        addMode === 'team'
          ? `Microsoft Team "${rec.name}" added.`
          : `Microsoft 365 group "${rec.name}" added.`
      );
    }
    setFormName('');
    setFormAlias('');
    setFormPrivacy('Private');
    setFormDesc('');
    setAddMode(null);
  };

  const handleToggleTeams = (group) => {
    const next = m365Groups.map((g) =>
      g.id === group.id ? { ...g, teamsStatus: !g.teamsStatus } : g
    );
    setM365Groups(next);
    saveM365Groups(next);
    if (detailGroup?.id === group.id) {
      setDetailGroup({ ...group, teamsStatus: !group.teamsStatus });
    }
    setOpenRowMenuId(null);
    setToast(
      group.teamsStatus
        ? `Disconnected Microsoft Teams from "${group.name}".`
        : `Added Microsoft Teams to "${group.name}".`
    );
  };

  const handleDeleteM365 = (group) => {
    const nextActive = m365Groups.filter((g) => g.id !== group.id);
    const deletedRec = createDeletedGroupRecord(group);
    const nextDeleted = [deletedRec, ...loadDeletedGroups()];
    setM365Groups(nextActive);
    saveM365Groups(nextActive);
    saveDeletedGroups(nextDeleted);
    setDetailGroup(null);
    setOpenRowMenuId(null);
    if (selectedId === group.id) setSelectedId(null);
    setToast(`Deleted "${group.name}". You can restore it from Deleted groups for 30 days.`);
  };

  const handleDeleteSec = (group) => {
    const next = secGroups.filter((g) => g.id !== group.id);
    setSecGroups(next);
    saveSecGroups(next);
    setDetailGroup(null);
    setOpenRowMenuId(null);
    setToast(`Permanently deleted security group "${group.name}".`);
  };

  const handleExport = () => {
    const rows = activeTab === 'm365' ? visibleM365 : activeTab === 'dist' ? visibleDist : visibleSec;
    const csv = [
      ['Name', 'Email', 'Sync status', 'Created on'].join(','),
      ...rows.map((r) =>
        [r.name, r.email || '', r.syncStatus || 'In cloud', r.created || '']
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `active-groups-${activeTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${rows.length} groups to CSV.`);
  };

  const currentCount =
    activeTab === 'm365'
      ? visibleM365.length
      : activeTab === 'dist'
      ? visibleDist.length
      : visibleSec.length;

  return (
    <div className="m365-grp-page" onClick={() => openRowMenuId && setOpenRowMenuId(null)}>
      <nav className="m365-grp-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Active teams &amp; groups</span>
      </nav>

      <header className="m365-grp-header">
        <h1 className="m365-grp-title">Active teams and groups</h1>
        <div className="m365-grp-quick-links">
          <button type="button" className="m365-grp-quick-btn" onClick={() => setHelpTopic(QUICK_HELP.about)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <line x1="12" y1="16" x2="12" y2="11.5" />
              <circle cx="12" cy="8.2" r="0.8" fill="currentColor" stroke="none" />
            </svg>
            <span>About Groups</span>
          </button>
          <button type="button" className="m365-grp-quick-btn" onClick={() => setHelpTopic(QUICK_HELP.teams)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Using Teams And SharePoint</span>
          </button>
          <button type="button" className="m365-grp-quick-btn" onClick={() => setHelpTopic(QUICK_HELP.files)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            <span>Where to store files</span>
          </button>
        </div>
      </header>

      {toast && (
        <div className="m365-grp-toast" role="status">
          <span>{toast}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}>
            &times;
          </button>
        </div>
      )}

      {/* Pivot Tabs + Shared Search */}
      <div className="m365-grp-pivot-row">
        <div className="m365-grp-tabs" role="tablist" aria-label="Group categories">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`m365-grp-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(t.id);
                setSelectedId(null);
                setFilterOpen(false);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="m365-grp-search">
          <SearchIcon />
          <input
            id="active-groups-search"
            name="activeGroupsSearch"
            type="text"
            placeholder="Search all teams and groups"
            aria-label="Search all teams and groups"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Command Bar */}
      <div className="m365-grp-cmdbar">
        <div className="m365-grp-cmd-left">
          {activeTab === 'm365' && (
            <>
              <button type="button" className="m365-grp-cmd-btn" onClick={() => setAddMode('team')}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <line x1="8" y1="3" x2="8" y2="13" />
                  <line x1="3" y1="8" x2="13" y2="8" />
                </svg>
                <span>Add a team</span>
              </button>
              <button type="button" className="m365-grp-cmd-btn" onClick={() => setAddMode('m365')}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <line x1="8" y1="3" x2="8" y2="13" />
                  <line x1="3" y1="8" x2="13" y2="8" />
                </svg>
                <span>Add a Microsoft 365 group</span>
              </button>
            </>
          )}
          {activeTab === 'sec' && (
            <button type="button" className="m365-grp-cmd-btn" onClick={() => setAddMode('sec')}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <line x1="8" y1="3" x2="8" y2="13" />
                <line x1="3" y1="8" x2="13" y2="8" />
              </svg>
              <span>Add a security group</span>
            </button>
          )}
          <button type="button" className="m365-grp-cmd-btn" onClick={handleExport}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M8 3v7.5M5 7.5L8 10.5l3-3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 13h10" strokeLinecap="round" />
            </svg>
            <span>Export</span>
          </button>
          <button
            type="button"
            className="m365-grp-cmd-btn"
            onClick={() => setToast('Group list refreshed.')}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M13 8a5 5 0 1 1-1.3-3.4" strokeLinecap="round" />
              <polyline points="13 2.5 13 5.5 10 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>

        <div className="m365-grp-cmd-right">
          <span className="m365-grp-count">{currentCount} groups loaded</span>

          {activeTab === 'm365' && (
            <div className="m365-grp-filter-wrap">
              <button
                type="button"
                className="m365-grp-cmd-btn"
                aria-expanded={filterOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setFilterOpen((v) => !v);
                }}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <polygon points="2 3 14 3 9.2 8.6 9.2 13 6.8 14 6.8 8.6 2 3" />
                </svg>
                <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>

              {filterOpen && (
                <div className="m365-grp-filter-menu" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="m365-grp-filter-item m365-grp-filter-clear"
                    onClick={() => {
                      setFilterTeamsOnly(false);
                      setFilterDynamicOnly(false);
                      setFilterOwnerlessOnly(false);
                    }}
                  >
                    Clear filter
                  </button>
                  <label className="m365-grp-filter-item">
                    <input
                      type="checkbox"
                      checked={filterTeamsOnly}
                      onChange={(e) => setFilterTeamsOnly(e.target.checked)}
                    />
                    <span>Groups with Teams</span>
                  </label>
                  <label className="m365-grp-filter-item">
                    <input
                      type="checkbox"
                      checked={filterDynamicOnly}
                      onChange={(e) => setFilterDynamicOnly(e.target.checked)}
                    />
                    <span>Groups with dynamic membership</span>
                  </label>
                  <label className="m365-grp-filter-item">
                    <input
                      type="checkbox"
                      checked={filterOwnerlessOnly}
                      onChange={(e) => setFilterOwnerlessOnly(e.target.checked)}
                    />
                    <span>Ownerless groups</span>
                  </label>
                </div>
              )}
            </div>
          )}

          <select
            id="active-groups-view"
            name="activeGroupsView"
            className="m365-grp-select"
            aria-label="Change view"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
          >
            <option value="normal">Normal list</option>
            <option value="compact">Compact list</option>
          </select>
        </div>
      </div>

      {/* TAB 1: Teams & Microsoft 365 groups */}
      {activeTab === 'm365' && (
        <div className="m365-grp-table-wrap">
          <table className={`m365-grp-table ${viewMode === 'compact' ? 'compact' : ''}`}>
            <thead>
              <tr>
                <th style={{ width: 38 }} aria-label="Select" />
                <th>
                  <button
                    type="button"
                    className="m365-grp-th-btn"
                    onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                  >
                    <span>Name</span>
                    <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
                  </button>
                </th>
                <th>Email</th>
                <th>Sync status</th>
                <th>Teams status</th>
                <th>Membership type</th>
                <th>Privacy</th>
                <th>Created on</th>
              </tr>
            </thead>
            <tbody>
              {visibleM365.map((group) => (
                <tr
                  key={group.id}
                  className={selectedId === group.id ? 'selected' : ''}
                  onClick={() => setSelectedId(group.id)}
                >
                  <td>
                    <input
                      type="radio"
                      name="selectedM365Group"
                      aria-label={`Select ${group.name}`}
                      checked={selectedId === group.id}
                      onChange={() => setSelectedId(group.id)}
                    />
                  </td>
                  <td>
                    <div className="m365-grp-name-cell">
                      <button
                        type="button"
                        className="m365-grp-name-link"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDetailGroup({ ...group, kind: 'm365' });
                        }}
                      >
                        {group.name}
                      </button>
                      <div className="m365-grp-row-menu-wrap">
                        <button
                          type="button"
                          className="m365-grp-more-btn"
                          aria-label={`View more actions for ${group.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenRowMenuId((cur) => (cur === group.id ? null : group.id));
                          }}
                        >
                          &hellip;
                        </button>
                        {openRowMenuId === group.id && (
                          <div className="m365-grp-row-dropdown" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => {
                                setDetailGroup({ ...group, kind: 'm365' });
                                setOpenRowMenuId(null);
                              }}
                            >
                              View details
                            </button>
                            <button type="button" onClick={() => handleToggleTeams(group)}>
                              {group.teamsStatus ? 'Disconnect Teams' : 'Add Microsoft Teams'}
                            </button>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => handleDeleteM365(group)}
                            >
                              Delete group
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="m365-grp-muted">{group.email}</td>
                  <td>
                    <CloudIcon />
                  </td>
                  <td>{group.teamsStatus ? <TeamsIcon /> : null}</td>
                  <td>{group.membership}</td>
                  <td>{group.privacy}</td>
                  <td className="m365-grp-muted">{group.created}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleM365.length === 0 && (
            <div className="m365-grp-empty">
              <p className="m365-grp-empty-title">No groups match your search or filter</p>
              <p className="m365-grp-empty-sub">Try clearing your search or filter selections.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Distribution list */}
      {activeTab === 'dist' && (
        <div className="m365-grp-table-wrap">
          <table className={`m365-grp-table ${viewMode === 'compact' ? 'compact' : ''}`}>
            <thead>
              <tr>
                <th>Name ↑</th>
                <th>Email</th>
                <th>Sync status</th>
                <th>Created on</th>
              </tr>
            </thead>
            <tbody>
              {visibleDist.map((group) => (
                <tr key={group.id}>
                  <td>{group.name}</td>
                  <td className="m365-grp-muted">{group.email}</td>
                  <td>
                    <CloudIcon />
                  </td>
                  <td className="m365-grp-muted">{group.created}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleDist.length === 0 && (
            <div className="m365-grp-empty">
              <p className="m365-grp-empty-title">This page is empty</p>
              <p className="m365-grp-empty-sub">Add your first item to see it in this list</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Security groups */}
      {activeTab === 'sec' && (
        <div className="m365-grp-table-wrap">
          <table className={`m365-grp-table ${viewMode === 'compact' ? 'compact' : ''}`}>
            <thead>
              <tr>
                <th>Name ↑</th>
                <th>Email</th>
                <th>Sync status</th>
                <th>Created on</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {visibleSec.map((group) => (
                <tr key={group.id} onClick={() => setDetailGroup({ ...group, kind: 'sec' })}>
                  <td>
                    <span className="m365-grp-name-link">{group.name}</span>
                  </td>
                  <td className="m365-grp-muted">{group.email}</td>
                  <td>
                    <CloudIcon />
                  </td>
                  <td className="m365-grp-muted">{group.created}</td>
                  <td>
                    <button
                      type="button"
                      className="m365-grp-cmd-btn danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSec(group);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleSec.length === 0 && (
            <div className="m365-grp-empty">
              <p className="m365-grp-empty-title">This page is empty</p>
              <p className="m365-grp-empty-sub">Add your first item to see it in this list</p>
            </div>
          )}
        </div>
      )}

      {/* Add Team / M365 Group / Security Group Drawer */}
      {addMode && (
        <>
          <div className="m365-grp-drawer-backdrop" onClick={() => setAddMode(null)} />
          <aside className="m365-grp-drawer" role="dialog" aria-label="Add group">
            <div className="m365-grp-drawer-header">
              <h2 className="m365-grp-drawer-title">
                {addMode === 'team'
                  ? 'Add a team'
                  : addMode === 'm365'
                  ? 'Add a Microsoft 365 group'
                  : 'Add a security group'}
              </h2>
              <button
                type="button"
                className="m365-grp-drawer-close"
                aria-label="Close drawer"
                onClick={() => setAddMode(null)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-grp-drawer-body">
                <div className="m365-grp-field">
                  <label htmlFor="grp-form-name">Name *</label>
                  <input
                    id="grp-form-name"
                    name="grpFormName"
                    type="text"
                    required
                    placeholder={addMode === 'team' ? 'e.g., QA Operations Team' : 'e.g., Finance Reviewers'}
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                </div>
                {addMode !== 'sec' && (
                  <>
                    <div className="m365-grp-field">
                      <label htmlFor="grp-form-alias">Group email address</label>
                      <input
                        id="grp-form-alias"
                        name="grpFormAlias"
                        type="text"
                        placeholder="alias (auto-fills @halalfood2021.onmicrosoft.com)"
                        value={formAlias}
                        onChange={(e) => setFormAlias(e.target.value)}
                      />
                    </div>
                    <div className="m365-grp-field">
                      <label htmlFor="grp-form-privacy">Privacy</label>
                      <select
                        id="grp-form-privacy"
                        name="grpFormPrivacy"
                        value={formPrivacy}
                        onChange={(e) => setFormPrivacy(e.target.value)}
                      >
                        <option value="Private">Private — Only approved members can see content</option>
                        <option value="Public">Public — Anyone in the organization can view content</option>
                      </select>
                    </div>
                  </>
                )}
                <div className="m365-grp-field">
                  <label htmlFor="grp-form-desc">Description</label>
                  <textarea
                    id="grp-form-desc"
                    name="grpFormDesc"
                    rows={3}
                    placeholder="Tell people the purpose of this group."
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                  />
                </div>
              </div>
              <div className="m365-grp-drawer-footer">
                <button type="submit" className="m365-grp-btn-primary">
                  Create
                </button>
                <button
                  type="button"
                  className="m365-grp-btn-secondary"
                  onClick={() => setAddMode(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {/* Group Details Drawer */}
      {detailGroup && (
        <>
          <div className="m365-grp-drawer-backdrop" onClick={() => setDetailGroup(null)} />
          <aside className="m365-grp-drawer" role="dialog" aria-label={detailGroup.name}>
            <div className="m365-grp-drawer-header">
              <h2 className="m365-grp-drawer-title">{detailGroup.name}</h2>
              <button
                type="button"
                className="m365-grp-drawer-close"
                aria-label="Close drawer"
                onClick={() => setDetailGroup(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-grp-drawer-body">
              <div className="m365-grp-meta-grid">
                <div>
                  <div className="m365-grp-meta-label">Group email</div>
                  <div className="m365-grp-meta-val">{detailGroup.email}</div>
                </div>
                <div>
                  <div className="m365-grp-meta-label">Sync status</div>
                  <div className="m365-grp-meta-val">{detailGroup.syncStatus || 'In cloud'}</div>
                </div>
                {detailGroup.kind === 'm365' && (
                  <>
                    <div>
                      <div className="m365-grp-meta-label">Teams status</div>
                      <div className="m365-grp-meta-val">
                        {detailGroup.teamsStatus ? 'Connected to Microsoft Teams' : 'Not connected'}
                      </div>
                    </div>
                    <div>
                      <div className="m365-grp-meta-label">Privacy</div>
                      <div className="m365-grp-meta-val">{detailGroup.privacy}</div>
                    </div>
                    <div>
                      <div className="m365-grp-meta-label">Membership type</div>
                      <div className="m365-grp-meta-val">{detailGroup.membership}</div>
                    </div>
                    <div>
                      <div className="m365-grp-meta-label">Owners</div>
                      <div className="m365-grp-meta-val">
                        {(detailGroup.owners || ['muhayad ola']).join(', ')}
                      </div>
                    </div>
                  </>
                )}
                <div>
                  <div className="m365-grp-meta-label">Created on</div>
                  <div className="m365-grp-meta-val">{detailGroup.created}</div>
                </div>
              </div>
            </div>
            <div className="m365-grp-drawer-footer">
              {detailGroup.kind === 'm365' && (
                <>
                  <button
                    type="button"
                    className="m365-grp-btn-primary"
                    onClick={() => handleToggleTeams(detailGroup)}
                  >
                    {detailGroup.teamsStatus ? 'Disconnect Teams' : 'Add Microsoft Teams'}
                  </button>
                  <button
                    type="button"
                    className="m365-grp-btn-danger"
                    onClick={() => handleDeleteM365(detailGroup)}
                  >
                    Delete group
                  </button>
                </>
              )}
              {detailGroup.kind === 'sec' && (
                <button
                  type="button"
                  className="m365-grp-btn-danger"
                  onClick={() => handleDeleteSec(detailGroup)}
                >
                  Delete group
                </button>
              )}
              <button
                type="button"
                className="m365-grp-btn-secondary"
                onClick={() => setDetailGroup(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Quick Help Info Drawer */}
      {helpTopic && (
        <>
          <div className="m365-grp-drawer-backdrop" onClick={() => setHelpTopic(null)} />
          <aside className="m365-grp-drawer" role="dialog" aria-label={helpTopic.title}>
            <div className="m365-grp-drawer-header">
              <h2 className="m365-grp-drawer-title">{helpTopic.title}</h2>
              <button
                type="button"
                className="m365-grp-drawer-close"
                aria-label="Close drawer"
                onClick={() => setHelpTopic(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-grp-drawer-body">
              <p style={{ margin: 0, fontSize: 14, lineHeight: '22px', color: '#424242' }}>
                {helpTopic.body}
              </p>
            </div>
            <div className="m365-grp-drawer-footer">
              <button
                type="button"
                className="m365-grp-btn-secondary"
                onClick={() => setHelpTopic(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
