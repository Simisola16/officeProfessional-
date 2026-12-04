import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  loadDeletedGroups,
  saveDeletedGroups,
  loadM365Groups,
  saveM365Groups,
} from '../../utils/groupsStore';
import './Groups.css';

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="7" cy="7" r="4.8" />
      <line x1="10.6" y1="10.6" x2="14" y2="14" strokeLinecap="round" />
    </svg>
  );
}

export default function DeletedGroups() {
  const [deletedGroups, setDeletedGroups] = useState(() => loadDeletedGroups());
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('normal');
  const [selectedId, setSelectedId] = useState(null);
  const [toast, setToast] = useState('');

  const selectedGroup = deletedGroups.find((g) => g.id === selectedId) || null;

  const visibleDeleted = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deletedGroups.filter(
      (g) =>
        !q ||
        g.name.toLowerCase().includes(q) ||
        (g.email || '').toLowerCase().includes(q)
    );
  }, [deletedGroups, search]);

  const handleRestore = () => {
    if (!selectedGroup) return;
    const nextDeleted = deletedGroups.filter((g) => g.id !== selectedGroup.id);
    const restored = { ...selectedGroup };
    delete restored.deletedOn;
    delete restored.restoreDeadline;
    delete restored.groupType;
    const nextActive = [restored, ...loadM365Groups()];
    setDeletedGroups(nextDeleted);
    saveDeletedGroups(nextDeleted);
    saveM365Groups(nextActive);
    setSelectedId(null);
    setToast(`Restored "${selectedGroup.name}" to Active teams and groups.`);
  };

  const handlePermanentDelete = () => {
    if (!selectedGroup) return;
    const nextDeleted = deletedGroups.filter((g) => g.id !== selectedGroup.id);
    setDeletedGroups(nextDeleted);
    saveDeletedGroups(nextDeleted);
    setSelectedId(null);
    setToast(`Permanently deleted "${selectedGroup.name}".`);
  };

  return (
    <div className="m365-grp-page">
      <nav className="m365-grp-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Deleted groups</span>
      </nav>

      <header className="m365-grp-header">
        <h1 className="m365-grp-title">Deleted groups</h1>
        <p className="m365-grp-subtitle">
          Deleted Microsoft 365 groups will be shown here for 30 days before the group and its associated data are permanently deleted. If you need to, you can restore a Microsoft 365 group and its data within this period. All other group types are permanently deleted immediately.
        </p>
        <a
          className="m365-grp-ext-link"
          href="https://docs.microsoft.com/en/microsoft-365/admin/create-groups/restore-deleted-group?WT.mc_id=365AdminCSH_inproduct"
          target="_blank"
          rel="noreferrer"
        >
          Learn more about restoring Microsoft 365 groups
        </a>
      </header>

      {toast && (
        <div className="m365-grp-toast" role="status">
          <span>{toast}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}>
            &times;
          </button>
        </div>
      )}

      {/* Command Bar */}
      <div className="m365-grp-cmdbar">
        <div className="m365-grp-cmd-left">
          <button
            type="button"
            className="m365-grp-cmd-btn"
            disabled={!selectedGroup}
            onClick={handleRestore}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 8a5 5 0 1 0 1.5-3.6L3 6" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points="3 2.8 3 6 6.2 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Restore group</span>
          </button>
          <button
            type="button"
            className="m365-grp-cmd-btn danger"
            disabled={!selectedGroup}
            onClick={handlePermanentDelete}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Permanently delete</span>
          </button>
          <button
            type="button"
            className="m365-grp-cmd-btn"
            onClick={() => {
              setDeletedGroups(loadDeletedGroups());
              setToast('Deleted groups refreshed.');
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M13 8a5 5 0 1 1-1.3-3.4" strokeLinecap="round" />
              <polyline points="13 2.5 13 5.5 10 5.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>

        <div className="m365-grp-cmd-right">
          <div className="m365-grp-search" style={{ marginBottom: 0 }}>
            <SearchIcon />
            <input
              id="deleted-groups-search"
              name="deletedGroupsSearch"
              type="text"
              placeholder="Search"
              aria-label="Search deleted groups"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            id="deleted-groups-view"
            name="deletedGroupsView"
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

      {/* Table */}
      <div className="m365-grp-table-wrap">
        <table className={`m365-grp-table ${viewMode === 'compact' ? 'compact' : ''}`}>
          <thead>
            <tr>
              <th style={{ width: 38 }} aria-label="Select" />
              <th>Group name</th>
              <th>Group email</th>
              <th>Type</th>
              <th>Deleted on</th>
              <th>Restore deadline</th>
            </tr>
          </thead>
          <tbody>
            {visibleDeleted.map((group) => (
              <tr
                key={group.id}
                className={selectedId === group.id ? 'selected' : ''}
                onClick={() => setSelectedId(group.id)}
              >
                <td>
                  <input
                    type="radio"
                    name="selectedDeletedGroup"
                    aria-label={`Select ${group.name}`}
                    checked={selectedId === group.id}
                    onChange={() => setSelectedId(group.id)}
                  />
                </td>
                <td>
                  <strong>{group.name}</strong>
                </td>
                <td className="m365-grp-muted">{group.email}</td>
                <td>{group.groupType || 'Microsoft 365'}</td>
                <td className="m365-grp-muted">{group.deletedOn}</td>
                <td className="m365-grp-muted">{group.restoreDeadline}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {visibleDeleted.length === 0 && (
          <div className="m365-grp-empty">
            <p className="m365-grp-empty-title">This page is empty</p>
            <p className="m365-grp-empty-sub">
              Delete a Microsoft 365 group to see it in this list
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
