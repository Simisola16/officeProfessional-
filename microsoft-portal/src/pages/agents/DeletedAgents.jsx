import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getDeletedAgents,
  restoreDeletedAgents,
  permanentlyDeleteAgents,
} from '../../utils/agentsStore';
import './Agents.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

export default function DeletedAgents() {
  const navigate = useNavigate();

  const [deletedAgents, setDeletedAgents] = useState(() => getDeletedAgents());
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [pubFilter, setPubFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [sortAsc, setSortAsc] = useState(true);
  const [openMenu, setOpenMenu] = useState(null);
  const [confirmPermanentIds, setConfirmPermanentIds] = useState(null);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-ag-menu]')) setOpenMenu(null);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setConfirmPermanentIds(null);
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...deletedAgents]
      .filter((a) => {
        if (q && !a.name.toLowerCase().includes(q)) return false;
        if (pubFilter !== 'All' && a.publisherType !== pubFilter) return false;
        if (platformFilter !== 'All' && (a.platform || 'Other') !== platformFilter) return false;
        if (channelFilter !== 'All' && a.channel !== channelFilter) return false;
        return true;
      })
      .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [deletedAgents, search, pubFilter, platformFilter, channelFilter, sortAsc]);

  const allSelected =
    filtered.length > 0 && filtered.every((a) => selectedIds.includes(a.id));

  const toggleSelectAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(filtered.map((a) => a.id));
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRestore = (ids) => {
    if (!ids.length) return;
    const { restored, remainingDeleted } = restoreDeletedAgents(ids);
    setDeletedAgents(remainingDeleted);
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    setToast(
      restored.length === 1
        ? `"${restored[0].name}" restored to All agents.`
        : `${restored.length} agents restored to All agents.`
    );
  };

  const handleConfirmPermanent = () => {
    if (!confirmPermanentIds || !confirmPermanentIds.length) return;
    const next = permanentlyDeleteAgents(confirmPermanentIds);
    setDeletedAgents(next);
    setSelectedIds((prev) => prev.filter((id) => !confirmPermanentIds.includes(id)));
    const count = confirmPermanentIds.length;
    setConfirmPermanentIds(null);
    setToast(count === 1 ? '1 agent permanently deleted.' : `${count} agents permanently deleted.`);
  };

  const handleExportCsv = () => {
    const rows = [
      ['Name', 'Platform', 'Owner', 'Deleted on'],
      ...filtered.map((a) => [a.name, a.platform || 'Other', a.owner || '—', a.deletedOn || '']),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'deleted-agents.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${filtered.length} deleted agent(s) to CSV.`);
  };

  const hasSelection = selectedIds.length > 0;

  return (
    <div className="m365-ag-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-ag-float-wrap">
        <button
          type="button"
          className="m365-ag-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Deleted agents can be restored within 30 days.')}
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
      <nav className="m365-ag-breadcrumb" aria-label="Breadcrumb">
        <a
          href="/ms-portal/dashboard"
          className="m365-ag-crumb-link"
          onClick={(e) => {
            e.preventDefault();
            navigate('/dashboard');
          }}
        >
          Home
        </a>
        <span aria-hidden="true">›</span>
        <span className="m365-ag-crumb-current">Deleted agents</span>
      </nav>

      <h1 className="m365-ag-h1">Deleted agents</h1>
      <p className="m365-ag-subtitle">
        Agents deleted in the last 30 days can be restored to return to the registry or deleted
        permanently.
      </p>

      {toast && (
        <div className="m365-ag-toast" role="status">
          <span>{toast}</span>
          <button type="button" className="m365-ag-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* Command Bar */}
      <div className="m365-ag-cmdbar" role="toolbar" aria-label="Agent commands">
        <div className="m365-ag-cmd-left">
          <button
            type="button"
            className="m365-ag-cmd-btn"
            disabled={!hasSelection}
            onClick={() => setConfirmPermanentIds(selectedIds)}
          >
            <span>Permanently delete</span>
          </button>
          <button
            type="button"
            className="m365-ag-cmd-btn"
            disabled={!hasSelection}
            onClick={() => handleRestore(selectedIds)}
          >
            <span>Restore</span>
          </button>
          <button type="button" className="m365-ag-cmd-btn" onClick={handleExportCsv}>
            <span>Export</span>
          </button>
          <div className="m365-ag-menu-anchor" data-ag-menu="del-more">
            <button
              type="button"
              className="m365-ag-cmd-btn"
              onClick={() => setOpenMenu((m) => (m === 'del-more' ? null : 'del-more'))}
            >
              <span>More actions</span>
              <span>▾</span>
            </button>
            {openMenu === 'del-more' && (
              <div className="m365-ag-dropdown" role="menu">
                <button
                  type="button"
                  className="m365-ag-dropdown-item"
                  onClick={() => {
                    setDeletedAgents(getDeletedAgents());
                    setOpenMenu(null);
                    setToast('Deleted agents list refreshed.');
                  }}
                >
                  Refresh
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="m365-ag-cmd-right">
          <div className="m365-ag-search-wrap">
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
              <circle cx="9" cy="9" r="5.8" />
              <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
            </svg>
            <input
              type="text"
              className="m365-ag-search-input"
              placeholder="Search for an Agent"
              aria-label="Search for an Agent"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Filters + Count */}
      <div className="m365-ag-filters-bar">
        <div className="m365-ag-filter-group" role="region" aria-label="Filters">
          <div className="m365-ag-menu-anchor" data-ag-menu="df-pub">
            <button
              type="button"
              className={`m365-ag-filter-pill${pubFilter !== 'All' ? ' is-active' : ''}`}
              onClick={() => setOpenMenu((m) => (m === 'df-pub' ? null : 'df-pub'))}
            >
              <span>Publisher type{pubFilter !== 'All' ? `: ${pubFilter}` : ''}</span>
              <span>▾</span>
            </button>
            {openMenu === 'df-pub' && (
              <div className="m365-ag-dropdown" role="menu">
                {['All', 'Microsoft', 'External partners', 'Your organization'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className="m365-ag-dropdown-item"
                    onClick={() => {
                      setPubFilter(opt);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{opt}</span>
                    {pubFilter === opt && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="m365-ag-menu-anchor" data-ag-menu="df-plat">
            <button
              type="button"
              className={`m365-ag-filter-pill${platformFilter !== 'All' ? ' is-active' : ''}`}
              onClick={() => setOpenMenu((m) => (m === 'df-plat' ? null : 'df-plat'))}
            >
              <span>Platform{platformFilter !== 'All' ? `: ${platformFilter}` : ''}</span>
              <span>▾</span>
            </button>
            {openMenu === 'df-plat' && (
              <div className="m365-ag-dropdown" role="menu">
                {['All', 'Copilot Studio', 'Microsoft', 'Other'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className="m365-ag-dropdown-item"
                    onClick={() => {
                      setPlatformFilter(opt);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{opt}</span>
                    {platformFilter === opt && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="m365-ag-menu-anchor" data-ag-menu="df-chan">
            <button
              type="button"
              className={`m365-ag-filter-pill${channelFilter !== 'All' ? ' is-active' : ''}`}
              onClick={() => setOpenMenu((m) => (m === 'df-chan' ? null : 'df-chan'))}
            >
              <span>Channel{channelFilter !== 'All' ? `: ${channelFilter}` : ''}</span>
              <span>▾</span>
            </button>
            {openMenu === 'df-chan' && (
              <div className="m365-ag-dropdown" role="menu">
                {['All', 'Copilot Chat', 'Teams'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className="m365-ag-dropdown-item"
                    onClick={() => {
                      setChannelFilter(opt);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{opt}</span>
                    {channelFilter === opt && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <span style={{ fontSize: 12, color: '#616161' }}>
          Showing {filtered.length} of 465 total agents
        </span>
      </div>

      {/* Table */}
      <div className="m365-ag-table-wrap">
        <table className="m365-ag-table">
          <thead>
            <tr>
              <th style={{ width: 38 }}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  aria-label="Select all deleted agents"
                  onChange={toggleSelectAll}
                />
              </th>
              <th>
                <button
                  type="button"
                  className="m365-ag-link"
                  style={{ color: '#424242', fontWeight: 600, fontSize: 12 }}
                  onClick={() => setSortAsc((v) => !v)}
                >
                  <span>Name</span>
                  <span>{sortAsc ? '↑' : '↓'}</span>
                </button>
              </th>
              <th>Platform</th>
              <th>Owner</th>
              <th>Deleted on</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(a.id)}
                    aria-label={`Select ${a.name}`}
                    onChange={() => toggleSelect(a.id)}
                  />
                </td>
                <td><strong>{a.name}</strong></td>
                <td style={{ color: '#616161' }}>{a.platform || 'Other'}</td>
                <td>{a.owner || '—'}</td>
                <td style={{ color: '#616161' }}>{a.deletedOn || 'Today'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="m365-ag-empty">
            <h3>No agents found</h3>
            <p>Try changing or clearing your search or filters.</p>
          </div>
        )}
      </div>

      {/* Permanent Delete Confirmation Modal */}
      {confirmPermanentIds && (
        <div
          className="m365-ag-confirm-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmPermanentIds(null);
          }}
        >
          <div className="m365-ag-confirm-dialog" role="alertdialog" aria-modal="true" aria-label="Permanently delete agents">
            <h3 style={{ margin: '0 0 8px 0', fontSize: 18 }}>Permanently delete?</h3>
            <p style={{ margin: '0 0 20px 0', fontSize: 13, color: '#424242' }}>
              {confirmPermanentIds.length === 1
                ? 'This agent will be permanently removed and cannot be restored.'
                : `${confirmPermanentIds.length} agents will be permanently removed and cannot be restored.`}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="m365-ag-btn m365-ag-btn--danger"
                onClick={handleConfirmPermanent}
              >
                Permanently delete
              </button>
              <button
                type="button"
                className="m365-ag-btn"
                onClick={() => setConfirmPermanentIds(null)}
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
