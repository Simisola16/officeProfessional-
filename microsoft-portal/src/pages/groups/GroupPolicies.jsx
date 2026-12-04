import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LIVE_POLICIES } from '../../utils/groupsStore';
import './Groups.css';

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="7" cy="7" r="4.8" />
      <line x1="10.6" y1="10.6" x2="14" y2="14" strokeLinecap="round" />
    </svg>
  );
}

export default function GroupPolicies() {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('normal');
  const [sortCol, setSortCol] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [selectedId, setSelectedId] = useState(null);
  const [detailPolicy, setDetailPolicy] = useState(null);
  const [toast, setToast] = useState('');

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const visiblePolicies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LIVE_POLICIES.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    ).sort((a, b) => {
      const av = a[sortCol] || '';
      const bv = b[sortCol] || '';
      const cmp = av.localeCompare(bv);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [search, sortCol, sortDir]);

  return (
    <div className="m365-grp-page">
      <nav className="m365-grp-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Policies</span>
      </nav>

      <header className="m365-grp-header">
        <h1 className="m365-grp-title">Policies</h1>
        <p className="m365-grp-subtitle">
          Policies govern how collaboration happens in teams and groups.
        </p>
        <a
          className="m365-grp-ext-link"
          href="https://learn.microsoft.com/en/microsoftteams/manage-teams-with-policies"
          target="_blank"
          rel="noreferrer"
        >
          Learn about policies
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
      <div className="m365-grp-cmdbar" role="toolbar" aria-label="Policy commands">
        <div className="m365-grp-cmd-left">
          <button
            type="button"
            className="m365-grp-cmd-btn"
            onClick={() => setToast('Policies refreshed.')}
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
              id="policies-search"
              name="policiesSearch"
              type="text"
              placeholder="Search for policies"
              aria-label="Search for policies"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            id="policies-view-mode"
            name="policiesViewMode"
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

      {/* Policies Table */}
      <div className="m365-grp-table-wrap">
        <table className={`m365-grp-table ${viewMode === 'compact' ? 'compact' : ''}`}>
          <thead>
            <tr>
              <th style={{ width: 38 }} aria-label="Select policy" />
              <th>
                <button type="button" className="m365-grp-th-btn" onClick={() => handleSort('name')}>
                  <span>Policy name</span>
                  {sortCol === 'name' && <span>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                </button>
              </th>
              <th>
                <button type="button" className="m365-grp-th-btn" onClick={() => handleSort('type')}>
                  <span>Policy type</span>
                  {sortCol === 'type' && <span>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                </button>
              </th>
              <th>
                <button type="button" className="m365-grp-th-btn" onClick={() => handleSort('description')}>
                  <span>Description</span>
                  {sortCol === 'description' && <span>{sortDir === 'asc' ? '↑' : '↓'}</span>}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {visiblePolicies.map((policy) => (
              <tr
                key={policy.id}
                className={selectedId === policy.id ? 'selected' : ''}
                onClick={() => setSelectedId(policy.id)}
              >
                <td>
                  <input
                    type="radio"
                    name="selectedPolicy"
                    aria-label={`Select policy ${policy.name} (${policy.type})`}
                    checked={selectedId === policy.id}
                    onChange={() => setSelectedId(policy.id)}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="m365-grp-name-link"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailPolicy(policy);
                    }}
                  >
                    {policy.name}
                  </button>
                </td>
                <td>{policy.type}</td>
                <td className="m365-grp-muted">{policy.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visiblePolicies.length === 0 && (
          <div className="m365-grp-empty">
            <p className="m365-grp-empty-title">No policies found</p>
            <p className="m365-grp-empty-sub">Try clearing your search query.</p>
          </div>
        )}
      </div>

      {/* Policy Details Drawer */}
      {detailPolicy && (
        <>
          <div className="m365-grp-drawer-backdrop" onClick={() => setDetailPolicy(null)} />
          <aside className="m365-grp-drawer" role="dialog" aria-label={detailPolicy.name}>
            <div className="m365-grp-drawer-header">
              <h2 className="m365-grp-drawer-title">{detailPolicy.name}</h2>
              <button
                type="button"
                className="m365-grp-drawer-close"
                aria-label="Close drawer"
                onClick={() => setDetailPolicy(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-grp-drawer-body">
              <div className="m365-grp-meta-grid">
                <div>
                  <div className="m365-grp-meta-label">Policy type</div>
                  <div className="m365-grp-meta-val">{detailPolicy.type}</div>
                </div>
                <div>
                  <div className="m365-grp-meta-label">Scope</div>
                  <div className="m365-grp-meta-val">{detailPolicy.scope}</div>
                </div>
              </div>
              {detailPolicy.description && (
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#424242' }}>
                  {detailPolicy.description}
                </p>
              )}
              <div>
                <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 10px 0' }}>
                  Configured policy settings
                </h3>
                <div className="m365-grp-meta-grid">
                  {Object.entries(detailPolicy.settings).map(([key, val]) => (
                    <div key={key}>
                      <div className="m365-grp-meta-label">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}
                      </div>
                      <div className="m365-grp-meta-val">{val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="m365-grp-drawer-footer">
              <button
                type="button"
                className="m365-grp-btn-secondary"
                onClick={() => setDetailPolicy(null)}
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
