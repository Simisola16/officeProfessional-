import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../../config';
import {
  getDeletedUsers,
  restoreDeletedUsers,
  permanentlyDeleteUsers,
} from '../../utils/userStore';
import './UsersPages.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

function normalizeDeletedUser(u) {
  const ts = u.deletedAt ? new Date(u.deletedAt).getTime() : u.deletedAtTs || Date.now();
  const deletedOn =
    u.deletedOn ||
    new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  return {
    ...u,
    deletedOn,
    deletedAtTs: ts,
  };
}

export default function DeletedUsers() {
  const navigate = useNavigate();

  const [deletedUsers, setDeletedUsers] = useState([]);
  const [selectedUsernames, setSelectedUsernames] = useState([]);
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState('name'); // 'name' | 'username' | 'deletedOn'
  const [sortDir, setSortDir] = useState('asc');
  const [density, setDensity] = useState('Normal');
  const [openMenu, setOpenMenu] = useState(null);
  const [visibleCols, setVisibleCols] = useState({
    username: true,
    deletedOn: true,
    licenses: false,
    location: false,
  });

  const [detailUser, setDetailUser] = useState(null);
  const [confirmPermanent, setConfirmPermanent] = useState(null); // array of usernames
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  const getAuth = useCallback(() => {
    return JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
  }, []);

  const getToken = useCallback(() => {
    return getAuth()?.token || '';
  }, [getAuth]);

  const isAdmin = Boolean(getAuth()?.isAdmin ?? getAuth()?.role === 'admin');

  const fetchDeletedFromApi = useCallback(async () => {
    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/api/users/deleted`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data.map(normalizeDeletedUser) : [];
      }
    } catch (err) {
      console.error('Fetch deleted users error:', err);
    }
    return getDeletedUsers().map(normalizeDeletedUser);
  }, [getToken]);

  useEffect(() => {
    let active = true;
    fetchDeletedFromApi().then((list) => {
      if (active) setDeletedUsers(list);
    });
    return () => {
      active = false;
    };
  }, [fetchDeletedFromApi]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-up-menu]')) setOpenMenu(null);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setDetailUser(null);
        setConfirmPermanent(null);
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

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deletedUsers
      .filter((u) => {
        if (!q) return true;
        return (
          (u.name || '').toLowerCase().includes(q) ||
          (u.username || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const getVal = (u) => {
          if (sortCol === 'username') return (u.username || '').toLowerCase();
          if (sortCol === 'deletedOn') return String(u.deletedAtTs || 0);
          return (u.name || '').toLowerCase();
        };
        const cmp = getVal(a).localeCompare(getVal(b));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [deletedUsers, search, sortCol, sortDir]);

  const allSelected =
    filteredUsers.length > 0 &&
    filteredUsers.every((u) => selectedUsernames.includes(u.username));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedUsernames([]);
    } else {
      setSelectedUsernames(filteredUsers.map((u) => u.username));
    }
  };

  const toggleSelectRow = (uname) => {
    setSelectedUsernames((prev) =>
      prev.includes(uname) ? prev.filter((item) => item !== uname) : [...prev, uname]
    );
  };

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const handleRefresh = async () => {
    const latest = await fetchDeletedFromApi();
    setDeletedUsers(latest);
    setSelectedUsernames([]);
    setToast('Deleted users list refreshed.');
  };

  const handleRestore = async (usernames) => {
    if (!isAdmin) {
      setToast('Access denied. Only administrators can restore users.');
      return;
    }
    if (!usernames.length) return;
    const token = getToken();
    const lowerSet = new Set(usernames.map((u) => u.toLowerCase()));
    const targets = deletedUsers.filter((u) => lowerSet.has((u.username || '').toLowerCase()));

    try {
      for (const target of targets) {
        if (target.id) {
          const res = await fetch(`${API_URL}/api/users/${target.id}/restore`, {
            method: 'POST',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            setToast(errData.message || 'Access denied. Failed to restore user.');
            return;
          }
        }
      }
    } catch (err) {
      console.error('Restore users API error:', err);
      setToast('Network error restoring user(s).');
      return;
    }

    restoreDeletedUsers(usernames);
    setDeletedUsers((prev) => prev.filter((u) => !lowerSet.has((u.username || '').toLowerCase())));
    setSelectedUsernames((prev) => prev.filter((u) => !lowerSet.has(u.toLowerCase())));
    if (detailUser && lowerSet.has((detailUser.username || '').toLowerCase())) {
      setDetailUser(null);
    }
    setOpenMenu(null);
    setToast(
      targets.length === 1
        ? `${targets[0].name} restored to Active users.`
        : `${targets.length} users restored to Active users.`
    );
  };

  const handlePermanentDeleteConfirmed = async () => {
    if (!isAdmin) {
      setConfirmPermanent(null);
      setToast('Access denied. Only administrators can permanently delete users.');
      return;
    }
    if (!confirmPermanent || !confirmPermanent.length) return;
    const token = getToken();
    const lowerSet = new Set(confirmPermanent.map((u) => u.toLowerCase()));
    const targets = deletedUsers.filter((u) => lowerSet.has((u.username || '').toLowerCase()));

    try {
      for (const target of targets) {
        if (target.id) {
          const res = await fetch(`${API_URL}/api/users/${target.id}/permanent`, {
            method: 'DELETE',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            setConfirmPermanent(null);
            setToast(errData.message || 'Access denied. Failed to permanently delete user.');
            return;
          }
        }
      }
    } catch (err) {
      console.error('Permanent delete API error:', err);
      setConfirmPermanent(null);
      setToast('Network error deleting user(s).');
      return;
    }

    permanentlyDeleteUsers(confirmPermanent);
    setDeletedUsers((prev) => prev.filter((u) => !lowerSet.has((u.username || '').toLowerCase())));
    setSelectedUsernames((prev) => prev.filter((u) => !lowerSet.has(u.toLowerCase())));
    if (detailUser && lowerSet.has((detailUser.username || '').toLowerCase())) {
      setDetailUser(null);
    }
    const count = confirmPermanent.length;
    setConfirmPermanent(null);
    setOpenMenu(null);
    setToast(
      count === 1 ? '1 user permanently deleted.' : `${count} users permanently deleted.`
    );
  };

  const handleExportCsv = () => {
    const rows = [
      ['Display name', 'Username', 'Deleted on', 'Licenses'],
      ...filteredUsers.map((u) => [
        u.name || '',
        u.username || '',
        u.deletedOn || '',
        u.licenses || 'Unlicensed',
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'deleted-users.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${filteredUsers.length} deleted user(s) to CSV.`);
  };

  const hasSelection = selectedUsernames.length > 0;

  return (
    <div className="m365-up-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-up-copilot-float">
        <button
          type="button"
          className="m365-up-copilot-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Deleted users can be restored within 30 days of deletion.')}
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
      <nav className="m365-up-breadcrumb" aria-label="Breadcrumb">
        <a
          href="/ms-portal/dashboard"
          className="m365-up-crumb-link"
          onClick={(e) => {
            e.preventDefault();
            navigate('/dashboard');
          }}
        >
          Home
        </a>
        <span className="m365-up-crumb-sep" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polyline points="6 4 10 8 6 12" />
          </svg>
        </span>
        <span className="m365-up-crumb-current">Deleted users</span>
      </nav>

      {/* Page Title */}
      <h1 className="m365-up-title">Deleted users</h1>

      {toast && (
        <div className="m365-up-toast" role="status">
          <span>{toast}</span>
          <button
            type="button"
            className="m365-up-toast-close"
            aria-label="Dismiss"
            onClick={() => setToast('')}
          >
            ×
          </button>
        </div>
      )}

      {/* Command Bar */}
      <div className="m365-up-cmdbar" role="menubar" aria-label="Deleted users actions">
        <div className="m365-up-cmd-left">
          {hasSelection && (
            <>
              <button
                type="button"
                className="m365-up-cmd-btn"
                role="menuitem"
                onClick={() => handleRestore(selectedUsernames)}
              >
                <span className="m365-up-cmd-icon">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.2 9.8a6 6 0 1 0 1.8-4.2L3.5 8" />
                    <polyline points="3.5 3.8 3.5 8 7.7 8" />
                  </svg>
                </span>
                <span>Restore user</span>
              </button>

              <button
                type="button"
                className="m365-up-cmd-btn"
                role="menuitem"
                onClick={() => setConfirmPermanent(selectedUsernames)}
              >
                <span className="m365-up-cmd-icon">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="3.5" y1="5.2" x2="16.5" y2="5.2" />
                    <path d="M7.5 5.2V3.6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.6" />
                    <path d="M5.2 5.2l.8 11a1.2 1.2 0 0 0 1.2 1.1h5.6a1.2 1.2 0 0 0 1.2-1.1l.8-11" />
                  </svg>
                </span>
                <span>Delete user</span>
              </button>
            </>
          )}

          <button
            type="button"
            className="m365-up-cmd-btn"
            role="menuitem"
            onClick={handleRefresh}
          >
            <span className="m365-up-cmd-icon">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16.2 9.8a6.2 6.2 0 1 1-1.6-4.2" />
                <polyline points="15.2 2.8 15.2 6.4 11.6 6.4" />
              </svg>
            </span>
            <span>Refresh</span>
          </button>

          <button
            type="button"
            className="m365-up-cmd-btn"
            role="menuitem"
            onClick={handleExportCsv}
          >
            <span className="m365-up-cmd-icon">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3v9.5" />
                <polyline points="6.5 9 10 12.5 13.5 9" />
                <path d="M3.5 14v2a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-2" />
              </svg>
            </span>
            <span>Export deleted users</span>
          </button>
        </div>

        <div className="m365-up-cmd-right">
          <div className="m365-up-search-wrap">
            <span className="m365-up-search-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <circle cx="9" cy="9" r="5.8" />
                <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
              </svg>
            </span>
            <input
              type="text"
              className="m365-up-search-input"
              placeholder="Search deleted users list"
              aria-label="Search deleted users list"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="m365-up-search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                ×
              </button>
            )}
          </div>

          <div className="m365-up-menu-anchor" data-up-menu="view">
            <button
              type="button"
              className={`m365-up-cmd-btn${openMenu === 'view' ? ' is-open' : ''}`}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'view'}
              onClick={() => setOpenMenu((m) => (m === 'view' ? null : 'view'))}
            >
              <span className="m365-up-cmd-icon">
                <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                  <line x1="3" y1="5" x2="17" y2="5" />
                  <line x1="3" y1="10" x2="17" y2="10" />
                  <line x1="3" y1="15" x2="17" y2="15" />
                </svg>
              </span>
              <span>Change view</span>
              <span className="m365-up-cmd-chev">
                <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <polyline points="4 6 8 10 12 6" />
                </svg>
              </span>
            </button>
            {openMenu === 'view' && (
              <div className="m365-up-dropdown m365-up-dropdown--right" role="menu">
                {['Normal', 'Compact'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    role="menuitemradio"
                    aria-checked={density === opt}
                    className="m365-up-dropdown-item"
                    onClick={() => {
                      setDensity(opt);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{opt}</span>
                    {density === opt && <span className="m365-up-dropdown-check">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="m365-up-table-wrap">
        <table className={`m365-up-table${density === 'Compact' ? ' is-compact' : ''}`}>
          <thead>
            <tr>
              <th className="m365-up-th-select">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={allSelected}
                  aria-label="Select all deleted users"
                  className={`m365-up-checkbox${allSelected ? ' is-checked' : ''}`}
                  onClick={toggleSelectAll}
                >
                  {allSelected && (
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="2 6.2 4.8 9 10 3.2" />
                    </svg>
                  )}
                </button>
              </th>
              <th>
                <button type="button" className="m365-up-sort-btn" onClick={() => handleSort('name')}>
                  <span>Display name</span>
                  {sortCol === 'name' && (
                    <span className="m365-up-sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>
                  )}
                </button>
              </th>
              {visibleCols.username && (
                <th>
                  <button
                    type="button"
                    className="m365-up-sort-btn"
                    onClick={() => handleSort('username')}
                  >
                    <span>Username</span>
                    {sortCol === 'username' && (
                      <span className="m365-up-sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
              )}
              {visibleCols.deletedOn && (
                <th>
                  <button
                    type="button"
                    className="m365-up-sort-btn"
                    onClick={() => handleSort('deletedOn')}
                  >
                    <span>Deleted on</span>
                    {sortCol === 'deletedOn' && (
                      <span className="m365-up-sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
              )}
              {visibleCols.licenses && <th>Licenses</th>}
              {visibleCols.location && <th>Location</th>}
              <th className="m365-up-th-choose">
                <div className="m365-up-menu-anchor" data-up-menu="columns">
                  <button
                    type="button"
                    className="m365-up-choose-btn"
                    aria-haspopup="menu"
                    aria-expanded={openMenu === 'columns'}
                    onClick={() => setOpenMenu((m) => (m === 'columns' ? null : 'columns'))}
                  >
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <rect x="2.5" y="3.5" width="4.5" height="13" rx="0.8" />
                      <rect x="8.8" y="3.5" width="4.5" height="13" rx="0.8" />
                      <rect x="15" y="3.5" width="2.5" height="13" rx="0.8" />
                    </svg>
                    <span>Choose columns</span>
                  </button>
                  {openMenu === 'columns' && (
                    <div className="m365-up-dropdown m365-up-dropdown--right m365-up-cols-menu" role="menu">
                      <div className="m365-up-cols-title">Show columns</div>
                      {[
                        ['username', 'Username'],
                        ['deletedOn', 'Deleted on'],
                        ['licenses', 'Licenses'],
                        ['location', 'Location'],
                      ].map(([key, label]) => (
                        <label key={key} className="m365-up-col-check-label">
                          <input
                            type="checkbox"
                            checked={visibleCols[key]}
                            onChange={() =>
                              setVisibleCols((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((u) => {
              const isSelected = selectedUsernames.includes(u.username);
              const menuKey = `del-${u.username}`;
              return (
                <tr
                  key={u.username}
                  className={`m365-up-row${isSelected ? ' is-selected' : ''}`}
                >
                  <td className="m365-up-td-select">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      aria-label={`Select ${u.name}`}
                      className={`m365-up-checkbox${isSelected ? ' is-checked' : ''}`}
                      onClick={() => toggleSelectRow(u.username)}
                    >
                      {isSelected && (
                        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="2 6.2 4.8 9 10 3.2" />
                        </svg>
                      )}
                    </button>
                  </td>
                  <td>
                    <div className="m365-up-name-cell">
                      <button
                        type="button"
                        className="m365-up-name-btn"
                        onClick={() => setDetailUser(u)}
                      >
                        {u.name}
                      </button>

                      <div className="m365-up-menu-anchor" data-up-menu={menuKey}>
                        <button
                          type="button"
                          className={`m365-up-row-dots-btn${openMenu === menuKey ? ' is-open' : ''}`}
                          aria-label={`More actions for ${u.name}`}
                          onClick={() => setOpenMenu((m) => (m === menuKey ? null : menuKey))}
                        >
                          <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
                            <circle cx="10" cy="4.5" r="1.4" />
                            <circle cx="10" cy="10" r="1.4" />
                            <circle cx="10" cy="15.5" r="1.4" />
                          </svg>
                        </button>

                        {openMenu === menuKey && (
                          <div className="m365-up-dropdown m365-up-dropdown--right" role="menu">
                            <button
                              type="button"
                              role="menuitem"
                              className="m365-up-dropdown-item"
                              onClick={() => handleRestore([u.username])}
                            >
                              <span>Restore user</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="m365-up-dropdown-item is-danger"
                              onClick={() => {
                                setOpenMenu(null);
                                setConfirmPermanent([u.username]);
                              }}
                            >
                              <span>Delete permanently</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  {visibleCols.username && <td className="m365-up-cell-muted">{u.username}</td>}
                  {visibleCols.deletedOn && <td className="m365-up-cell-muted">{u.deletedOn || 'Today'}</td>}
                  {visibleCols.licenses && <td className="m365-up-cell-muted">{u.licenses || 'Unlicensed'}</td>}
                  {visibleCols.location && <td className="m365-up-cell-muted">{u.location || 'United Kingdom'}</td>}
                  <td />
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <div className="m365-up-empty-state">
            <h2 className="m365-up-empty-title">
              {search ? 'No matching deleted users' : 'This page is empty'}
            </h2>
            <p className="m365-up-empty-desc">
              {search
                ? 'Try searching for a different display name or username.'
                : 'Delete a user to see it in this list'}
            </p>
            {search && (
              <button
                type="button"
                className="m365-up-empty-link"
                onClick={() => setSearch('')}
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Deleted User Details Drawer */}
      {detailUser && (
        <div
          className="m365-up-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailUser(null);
          }}
        >
          <aside className="m365-up-drawer" role="dialog" aria-modal="true" aria-label={detailUser.name}>
            <div className="m365-up-drawer-header">
              <h2 className="m365-up-drawer-title">{detailUser.name}</h2>
              <button
                type="button"
                className="m365-up-drawer-close"
                aria-label="Close"
                onClick={() => setDetailUser(null)}
              >
                ×
              </button>
            </div>
            <div className="m365-up-drawer-body">
              <p className="m365-up-drawer-sub">
                Deleted users can be restored within 30 days. After 30 days, their data is permanently deleted.
              </p>
              <div className="m365-up-detail-list">
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Display name</span>
                  <span className="m365-up-detail-val">{detailUser.name}</span>
                </div>
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Username</span>
                  <span className="m365-up-detail-val">{detailUser.username}</span>
                </div>
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Deleted on</span>
                  <span className="m365-up-detail-val">{detailUser.deletedOn || 'Today'}</span>
                </div>
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Previous licenses</span>
                  <span className="m365-up-detail-val">{detailUser.licenses || 'Unlicensed'}</span>
                </div>
              </div>
            </div>
            <div className="m365-up-drawer-footer">
              <button
                type="button"
                className="m365-up-btn-primary"
                onClick={() => handleRestore([detailUser.username])}
              >
                Restore user
              </button>
              <button
                type="button"
                className="m365-up-btn-danger"
                onClick={() => setConfirmPermanent([detailUser.username])}
              >
                Delete permanently
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Permanent Delete Confirmation Modal */}
      {confirmPermanent && (
        <div
          className="m365-up-confirm-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmPermanent(null);
          }}
        >
          <div
            className="m365-up-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="perm-del-title"
          >
            <h3 id="perm-del-title" className="m365-up-confirm-title">
              Delete user permanently?
            </h3>
            <p className="m365-up-confirm-body">
              {confirmPermanent.length === 1
                ? 'This user and their associated data will be permanently deleted and cannot be restored.'
                : `${confirmPermanent.length} users and their associated data will be permanently deleted and cannot be restored.`}
            </p>
            <div className="m365-up-confirm-actions">
              <button
                type="button"
                className="m365-up-btn-danger"
                onClick={handlePermanentDeleteConfirmed}
              >
                Delete permanently
              </button>
              <button
                type="button"
                className="m365-up-btn-secondary"
                onClick={() => setConfirmPermanent(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
