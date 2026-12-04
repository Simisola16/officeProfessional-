import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGuestUsers, saveGuestUsers } from '../../utils/userStore';
import './UsersPages.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

export default function GuestUsers() {
  const navigate = useNavigate();

  const [guests, setGuests] = useState(() => getGuestUsers());
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [density, setDensity] = useState('Normal'); // 'Normal' | 'Compact'
  const [openMenu, setOpenMenu] = useState(null);
  const [visibleCols, setVisibleCols] = useState({
    email: true,
    company: false,
    invitedOn: false,
    status: false,
  });

  // Drawers
  const [addOpen, setAddOpen] = useState(false);
  const [detailGuest, setDetailGuest] = useState(null);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  // Add guest form
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    displayName: '',
    email: '',
    company: '',
    message: '',
  });

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-up-menu]')) setOpenMenu(null);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setAddOpen(false);
        setDetailGuest(null);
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

  const filteredGuests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guests
      .filter((g) => {
        if (!q) return true;
        return (
          (g.name || '').toLowerCase().includes(q) ||
          (g.email || '').toLowerCase().includes(q) ||
          (g.company || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const valA = (sortCol === 'email' ? a.email : a.name || '').toLowerCase();
        const valB = (sortCol === 'email' ? b.email : b.name || '').toLowerCase();
        const cmp = valA.localeCompare(valB);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [guests, search, sortCol, sortDir]);

  const selectedGuest = useMemo(
    () => guests.find((g) => g.id === selectedId) || null,
    [guests, selectedId]
  );

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const handleRefresh = () => {
    setGuests(getGuestUsers());
    setToast('Guest users list refreshed.');
  };

  const handleInviteGuest = (e) => {
    e.preventDefault();
    const rawEmail = form.email.trim();
    if (!rawEmail) return;
    const displayName =
      form.displayName.trim() ||
      `${form.firstName.trim()} ${form.lastName.trim()}`.trim() ||
      rawEmail.split('@')[0];

    const extUpn = rawEmail.includes('#EXT#')
      ? rawEmail
      : `${rawEmail.replace('@', '_')}#EXT#@halalfood2021.onmicrosoft.com`;

    const newGuest = {
      id: `guest-${Date.now()}`,
      name: displayName,
      email: extUpn,
      company: form.company.trim() || 'External',
      invitedOn: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Pending',
    };

    const next = [newGuest, ...guests];
    setGuests(next);
    saveGuestUsers(next);
    setAddOpen(false);
    setForm({
      firstName: '',
      lastName: '',
      displayName: '',
      email: '',
      company: '',
      message: '',
    });
    setToast(`Invitation sent to ${displayName} (${rawEmail}).`);
  };

  const handleDeleteGuest = (guest) => {
    const next = guests.filter((g) => g.id !== guest.id);
    setGuests(next);
    saveGuestUsers(next);
    if (selectedId === guest.id) setSelectedId(null);
    if (detailGuest?.id === guest.id) setDetailGuest(null);
    setOpenMenu(null);
    setToast(`${guest.name} removed from guest users.`);
  };

  return (
    <div className="m365-up-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-up-copilot-float">
        <button
          type="button"
          className="m365-up-copilot-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Ask Copilot about external guest access and B2B invitations.')}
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
        <span className="m365-up-crumb-current">Guest users</span>
      </nav>

      {/* Page Title */}
      <h1 className="m365-up-title">Guest users</h1>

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
      <div className="m365-up-cmdbar" role="menubar" aria-label="Guest users actions">
        <div className="m365-up-cmd-left">
          <button
            type="button"
            className="m365-up-cmd-btn"
            role="menuitem"
            onClick={() => setAddOpen(true)}
          >
            <span className="m365-up-cmd-icon">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <circle cx="8" cy="6.2" r="3" />
                <path d="M2.8 16c0-2.6 2.3-4.3 5.2-4.3 1.4 0 2.6.4 3.5 1.1" />
                <line x1="15" y1="11.5" x2="15" y2="16.5" />
                <line x1="12.5" y1="14" x2="17.5" y2="14" />
              </svg>
            </span>
            <span>Add a guest user</span>
          </button>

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

          {selectedGuest && (
            <>
              <button
                type="button"
                className="m365-up-cmd-btn"
                role="menuitem"
                onClick={() => setDetailGuest(selectedGuest)}
              >
                <span className="m365-up-cmd-icon">
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M13.5 3.5l3 3-9.5 9.5H4v-3l9.5-9.5z" />
                  </svg>
                </span>
                <span>View details</span>
              </button>

              <button
                type="button"
                className="m365-up-cmd-btn"
                role="menuitem"
                onClick={() => handleDeleteGuest(selectedGuest)}
              >
                <span className="m365-up-cmd-icon">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="3.5" y1="5.2" x2="16.5" y2="5.2" />
                    <path d="M7.5 5.2V3.6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.6" />
                    <path d="M5.2 5.2l.8 11a1.2 1.2 0 0 0 1.2 1.1h5.6a1.2 1.2 0 0 0 1.2-1.1l.8-11" />
                  </svg>
                </span>
                <span>Delete guest user</span>
              </button>
            </>
          )}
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
              placeholder="Search guest users list"
              aria-label="Search guest users list"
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
              <th className="m365-up-th-select" aria-label="Select row" />
              <th>
                <button type="button" className="m365-up-sort-btn" onClick={() => handleSort('name')}>
                  <span>Display name</span>
                  {sortCol === 'name' && (
                    <span className="m365-up-sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>
                  )}
                </button>
              </th>
              {visibleCols.email && (
                <th>
                  <button type="button" className="m365-up-sort-btn" onClick={() => handleSort('email')}>
                    <span>Email Address</span>
                    {sortCol === 'email' && (
                      <span className="m365-up-sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
              )}
              {visibleCols.company && <th>Company</th>}
              {visibleCols.invitedOn && <th>Invited on</th>}
              {visibleCols.status && <th>Status</th>}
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
                        ['email', 'Email Address'],
                        ['company', 'Company'],
                        ['invitedOn', 'Invited on'],
                        ['status', 'Status'],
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
            {filteredGuests.map((g) => {
              const isSelected = selectedId === g.id;
              const menuKey = `row-${g.id}`;
              return (
                <tr
                  key={g.id}
                  className={`m365-up-row${isSelected ? ' is-selected' : ''}`}
                >
                  <td className="m365-up-td-select">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={`Select ${g.name}`}
                      className={`m365-up-radio${isSelected ? ' is-checked' : ''}`}
                      onClick={() => setSelectedId((prev) => (prev === g.id ? null : g.id))}
                    >
                      {isSelected && <span className="m365-up-radio-dot" />}
                    </button>
                  </td>
                  <td>
                    <div className="m365-up-name-cell">
                      <button
                        type="button"
                        className="m365-up-name-btn"
                        onClick={() => setDetailGuest(g)}
                      >
                        {g.name}
                      </button>

                      <div className="m365-up-menu-anchor" data-up-menu={menuKey}>
                        <button
                          type="button"
                          className={`m365-up-row-dots-btn${openMenu === menuKey ? ' is-open' : ''}`}
                          aria-label={`More actions for ${g.name}`}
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
                              onClick={() => {
                                setOpenMenu(null);
                                setDetailGuest(g);
                              }}
                            >
                              <span>View details</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="m365-up-dropdown-item"
                              onClick={() => {
                                setOpenMenu(null);
                                setToast(`Invitation resent to ${g.name}.`);
                              }}
                            >
                              <span>Resend invitation</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="m365-up-dropdown-item is-danger"
                              onClick={() => handleDeleteGuest(g)}
                            >
                              <span>Delete guest user</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  {visibleCols.email && <td className="m365-up-cell-muted">{g.email}</td>}
                  {visibleCols.company && <td className="m365-up-cell-muted">{g.company || '—'}</td>}
                  {visibleCols.invitedOn && <td className="m365-up-cell-muted">{g.invitedOn || '—'}</td>}
                  {visibleCols.status && (
                    <td>
                      <span
                        className={`m365-up-status-pill ${
                          g.status === 'Accepted'
                            ? 'm365-up-status-pill--accepted'
                            : 'm365-up-status-pill--pending'
                        }`}
                      >
                        {g.status || 'Accepted'}
                      </span>
                    </td>
                  )}
                  <td />
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredGuests.length === 0 && (
          <div className="m365-up-empty-state">
            <h2 className="m365-up-empty-title">
              {search ? 'No matching guest users' : 'This page is empty'}
            </h2>
            <p className="m365-up-empty-desc">
              {search
                ? 'Try a different search term or clear the search box.'
                : 'Add a guest user to collaborate with people outside your organization.'}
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

      {/* Add a guest user slide-over drawer */}
      {addOpen && (
        <div
          className="m365-up-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddOpen(false);
          }}
        >
          <aside className="m365-up-drawer" role="dialog" aria-modal="true" aria-label="Add a guest user">
            <div className="m365-up-drawer-header">
              <h2 className="m365-up-drawer-title">Add a guest user</h2>
              <button
                type="button"
                className="m365-up-drawer-close"
                aria-label="Close"
                onClick={() => setAddOpen(false)}
              >
                ×
              </button>
            </div>
            <form
              id="add-guest-form"
              className="m365-up-drawer-body"
              onSubmit={handleInviteGuest}
            >
              <p className="m365-up-drawer-sub">
                Invite an external user to collaborate with your organization in Microsoft 365.
              </p>
              <div className="m365-up-form">
                <div className="m365-up-form-row2">
                  <div className="m365-up-field">
                    <label htmlFor="guest-first">First name</label>
                    <input
                      id="guest-first"
                      type="text"
                      value={form.firstName}
                      onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                    />
                  </div>
                  <div className="m365-up-field">
                    <label htmlFor="guest-last">Last name</label>
                    <input
                      id="guest-last"
                      type="text"
                      value={form.lastName}
                      onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="m365-up-field">
                  <label htmlFor="guest-display">Display name</label>
                  <input
                    id="guest-display"
                    type="text"
                    placeholder={`${form.firstName} ${form.lastName}`.trim() || 'e.g. nagib.ahmed'}
                    value={form.displayName}
                    onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                  />
                </div>

                <div className="m365-up-field">
                  <label htmlFor="guest-email">
                    Email address<span className="m365-up-req">*</span>
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    required
                    placeholder="name@partner.org"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>

                <div className="m365-up-field">
                  <label htmlFor="guest-company">Company</label>
                  <input
                    id="guest-company"
                    type="text"
                    placeholder="Organization name"
                    value={form.company}
                    onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  />
                </div>

                <div className="m365-up-field">
                  <label htmlFor="guest-msg">Personal message (optional)</label>
                  <textarea
                    id="guest-msg"
                    rows={3}
                    placeholder="Add a welcome note to the invitation email..."
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  />
                </div>
              </div>
            </form>
            <div className="m365-up-drawer-footer">
              <button
                type="submit"
                form="add-guest-form"
                className="m365-up-btn-primary"
                disabled={!form.email.trim()}
              >
                Invite
              </button>
              <button
                type="button"
                className="m365-up-btn-secondary"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Guest Details Slide-Over Drawer */}
      {detailGuest && (
        <div
          className="m365-up-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailGuest(null);
          }}
        >
          <aside className="m365-up-drawer" role="dialog" aria-modal="true" aria-label={detailGuest.name}>
            <div className="m365-up-drawer-header">
              <h2 className="m365-up-drawer-title">{detailGuest.name}</h2>
              <button
                type="button"
                className="m365-up-drawer-close"
                aria-label="Close"
                onClick={() => setDetailGuest(null)}
              >
                ×
              </button>
            </div>
            <div className="m365-up-drawer-body">
              <div className="m365-up-detail-list">
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Display name</span>
                  <span className="m365-up-detail-val">{detailGuest.name}</span>
                </div>
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Email Address</span>
                  <span className="m365-up-detail-val">{detailGuest.email}</span>
                </div>
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Company</span>
                  <span className="m365-up-detail-val">{detailGuest.company || 'External'}</span>
                </div>
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Invited on</span>
                  <span className="m365-up-detail-val">{detailGuest.invitedOn || 'Mar 14, 2026'}</span>
                </div>
                <div className="m365-up-detail-item">
                  <span className="m365-up-detail-label">Invitation status</span>
                  <span className="m365-up-detail-val">{detailGuest.status || 'Accepted'}</span>
                </div>
              </div>
            </div>
            <div className="m365-up-drawer-footer">
              <button
                type="button"
                className="m365-up-btn-secondary"
                onClick={() => {
                  setToast(`Invitation resent to ${detailGuest.name}.`);
                  setDetailGuest(null);
                }}
              >
                Resend invitation
              </button>
              <button
                type="button"
                className="m365-up-btn-danger"
                onClick={() => handleDeleteGuest(detailGuest)}
              >
                Delete guest user
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
