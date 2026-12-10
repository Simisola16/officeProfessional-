import { useState, useMemo } from 'react';
import PaginationBar from './PaginationBar';

function formatRelativeTime(isoOrDate) {
  if (!isoOrDate) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoOrDate).getTime()) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(isoOrDate).toLocaleDateString();
}

function summarizeUserAgent(ua = '') {
  if (!ua) return 'Unknown browser';
  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';

  let os = '';
  if (/iPhone|iPad/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return os ? `${browser} on ${os}` : browser;
}

function getInitials(name = '', email = '') {
  const src = (name || email.split('@')[0] || 'U').trim();
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export default function OnlineUsersPanel({ users = [], loading, onRefresh, onCopy }) {
  const [statusFilter, setStatusFilter] = useState('online'); // 'online' | 'all' | 'offline'
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const onlineCount = useMemo(() => users.filter((u) => u.online).length, [users]);
  const offlineCount = useMemo(() => users.filter((u) => !u.online).length, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === 'online' && !u.online) return false;
      if (statusFilter === 'offline' && u.online) return false;
      if (!q) return true;
      const roleStr = (u.roles || []).join(', ');
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.ipAddress || '').toLowerCase().includes(q) ||
        (u.currentPage || '').toLowerCase().includes(q) ||
        roleStr.toLowerCase().includes(q)
      );
    });
  }, [users, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  return (
    <div className="adm-page">
      <div className="adm-header">
        <div>
          <div className="adm-breadcrumb">
            <span>Administrator</span> &gt; <span>Online Users</span>
          </div>
          <h1 className="adm-title">Online &amp; Active Users</h1>
          <p className="adm-subtitle">
            Real-time presence, current page, and client IP addresses for signed-in users across the tenant.
          </p>
        </div>

        <div className="adm-header-actions">
          <button type="button" className="adm-btn" onClick={onRefresh}>
            Refresh presence
          </button>
        </div>
      </div>

      <div className="adm-stats-grid adm-stats-grid-compact">
        <div className="adm-stat-card">
          <div className="adm-stat-label">Currently online</div>
          <div className="adm-stat-value is-green">{onlineCount}</div>
        </div>
        <div className="adm-stat-card">
          <div className="adm-stat-label">Recently active / offline</div>
          <div className="adm-stat-value">{offlineCount}</div>
        </div>
        <div className="adm-stat-card">
          <div className="adm-stat-label">Total tracked sessions</div>
          <div className="adm-stat-value is-blue">{users.length}</div>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-filters">
          <button
            type="button"
            className={`adm-filter-pill ${statusFilter === 'online' ? 'is-active' : ''}`}
            onClick={() => {
              setStatusFilter('online');
              setPage(1);
            }}
          >
            Online now ({onlineCount})
          </button>
          <button
            type="button"
            className={`adm-filter-pill ${statusFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => {
              setStatusFilter('all');
              setPage(1);
            }}
          >
            All sessions ({users.length})
          </button>
          <button
            type="button"
            className={`adm-filter-pill ${statusFilter === 'offline' ? 'is-active' : ''}`}
            onClick={() => {
              setStatusFilter('offline');
              setPage(1);
            }}
          >
            Offline ({offlineCount})
          </button>
        </div>

        <input
          type="text"
          className="adm-search-input"
          placeholder="Search name, email, IP, page..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="adm-feed-panel">
        <div className="adm-panel-head">
          <span>
            {statusFilter === 'online'
              ? `Online Users (${filtered.length})`
              : statusFilter === 'offline'
                ? `Offline Sessions (${filtered.length})`
                : `All Tracked Users (${filtered.length})`}
          </span>
          <span className="adm-panel-hint">Auto-updates every 10s</span>
        </div>

        {loading ? (
          <div className="adm-empty">Loading online users...</div>
        ) : filtered.length === 0 ? (
          <div className="adm-empty">
            {statusFilter === 'online'
              ? 'No users are currently online right now.'
              : 'No user sessions match your filter.'}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="adm-online-table-wrap">
              <table className="adm-online-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Status</th>
                    <th>IP address</th>
                    <th>Role</th>
                    <th>Current page</th>
                    <th>Device / Browser</th>
                    <th>Last active</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((u) => {
                    const roleText = (u.roles || []).length
                      ? u.roles.join(', ')
                      : u.isSupportAdmin
                        ? 'Support Administrator'
                        : u.isAdmin
                          ? 'Administrator'
                          : 'User';
                    return (
                      <tr key={u.id || u.email}>
                        <td>
                          <div className="adm-online-user-cell">
                            <span className={`adm-online-avatar ${u.online ? 'is-online' : ''}`}>
                              {getInitials(u.name, u.email)}
                            </span>
                            <div className="adm-online-user-meta">
                              <div className="adm-online-user-name">{u.name || u.email}</div>
                              <div className="adm-online-user-email">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`adm-status-pill ${u.online ? 'is-online' : 'is-offline'}`}>
                            <span className="adm-status-dot" />
                            {u.online ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td>
                          {u.ipAddress ? (
                            <span className="adm-ip-wrap">
                              <code className="adm-ip-code">{u.ipAddress}</code>
                              <button
                                type="button"
                                className="adm-copy-btn"
                                onClick={() => onCopy?.(u.ipAddress, 'IP address')}
                              >
                                Copy
                              </button>
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>{roleText}</td>
                        <td>
                          <code className="adm-route-code">{u.currentPage || '/dashboard'}</code>
                        </td>
                        <td>{summarizeUserAgent(u.userAgent)}</td>
                        <td title={u.lastSeenAt ? new Date(u.lastSeenAt).toLocaleString() : ''}>
                          {formatRelativeTime(u.lastSeenAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="adm-online-cards">
              {paginated.map((u) => {
                const roleText = (u.roles || []).length
                  ? u.roles.join(', ')
                  : u.isSupportAdmin
                    ? 'Support Administrator'
                    : u.isAdmin
                      ? 'Administrator'
                      : 'User';
                return (
                  <div key={u.id || u.email} className="adm-online-card">
                    <div className="adm-online-card-top">
                      <div className="adm-online-user-cell">
                        <span className={`adm-online-avatar ${u.online ? 'is-online' : ''}`}>
                          {getInitials(u.name, u.email)}
                        </span>
                        <div className="adm-online-user-meta">
                          <div className="adm-online-user-name">{u.name || u.email}</div>
                          <div className="adm-online-user-email">{u.email}</div>
                        </div>
                      </div>
                      <span className={`adm-status-pill ${u.online ? 'is-online' : 'is-offline'}`}>
                        <span className="adm-status-dot" />
                        {u.online ? 'Online' : 'Offline'}
                      </span>
                    </div>

                    <div className="adm-online-card-grid">
                      <div className="adm-online-kv">
                        <span className="adm-online-k">IP address</span>
                        <span className="adm-online-v">
                          {u.ipAddress ? (
                            <span className="adm-ip-wrap">
                              <code className="adm-ip-code">{u.ipAddress}</code>
                              <button
                                type="button"
                                className="adm-copy-btn"
                                onClick={() => onCopy?.(u.ipAddress, 'IP address')}
                              >
                                Copy
                              </button>
                            </span>
                          ) : (
                            '—'
                          )}
                        </span>
                      </div>
                      <div className="adm-online-kv">
                        <span className="adm-online-k">Current page</span>
                        <span className="adm-online-v">
                          <code className="adm-route-code">{u.currentPage || '/dashboard'}</code>
                        </span>
                      </div>
                      <div className="adm-online-kv">
                        <span className="adm-online-k">Role</span>
                        <span className="adm-online-v">{roleText}</span>
                      </div>
                      <div className="adm-online-kv">
                        <span className="adm-online-k">Device</span>
                        <span className="adm-online-v">{summarizeUserAgent(u.userAgent)}</span>
                      </div>
                      <div className="adm-online-kv">
                        <span className="adm-online-k">Last active</span>
                        <span className="adm-online-v">{formatRelativeTime(u.lastSeenAt)}</span>
                      </div>
                      {u.lastLoginAt && (
                        <div className="adm-online-kv">
                          <span className="adm-online-k">Signed in</span>
                          <span className="adm-online-v">
                            {new Date(u.lastLoginAt).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <PaginationBar
              page={safePage}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
              itemLabel="users"
            />
          </>
        )}
      </div>
    </div>
  );
}
