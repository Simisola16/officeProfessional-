import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getContacts, saveContacts } from '../../utils/userStore';
import './UsersPages.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

export default function Contacts() {
  const navigate = useNavigate();

  const [contacts, setContacts] = useState(() => getContacts());
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState('displayName');
  const [sortDir, setSortDir] = useState('asc');
  const [density, setDensity] = useState('Normal');
  const [openMenu, setOpenMenu] = useState(null);
  const [visibleCols, setVisibleCols] = useState({
    email: true,
    company: true,
    phone: true,
    type: false,
  });

  // Drawers
  const [drawerMode, setDrawerMode] = useState(null); // null | 'add' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    displayName: '',
    email: '',
    company: '',
    phone: '',
    type: 'Mail contact',
  });

  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-up-menu]')) setOpenMenu(null);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setDrawerMode(null);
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

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts
      .filter((c) => {
        if (!q) return true;
        return (
          (c.displayName || '').toLowerCase().includes(q) ||
          (c.email || '').toLowerCase().includes(q) ||
          (c.company || '').toLowerCase().includes(q) ||
          (c.phone || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const valA = (a[sortCol] || '').toLowerCase();
        const valB = (b[sortCol] || '').toLowerCase();
        const cmp = valA.localeCompare(valB);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [contacts, search, sortCol, sortDir]);

  const allSelected =
    filteredContacts.length > 0 &&
    filteredContacts.every((c) => selectedIds.includes(c.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredContacts.map((c) => c.id));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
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

  const openAddDrawer = () => {
    setEditingId(null);
    setForm({
      firstName: '',
      lastName: '',
      displayName: '',
      email: '',
      company: '',
      phone: '',
      type: 'Mail contact',
    });
    setDrawerMode('add');
  };

  const openEditDrawer = (contact) => {
    const parts = (contact.displayName || '').trim().split(/\s+/);
    setEditingId(contact.id);
    setForm({
      firstName: parts[0] || '',
      lastName: parts.slice(1).join(' ') || '',
      displayName: contact.displayName || '',
      email: contact.email || '',
      company: contact.company || '',
      phone: contact.phone || '',
      type: contact.type || 'Mail contact',
    });
    setOpenMenu(null);
    setDrawerMode('edit');
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    const displayName =
      form.displayName.trim() ||
      `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    const email = form.email.trim();
    if (!displayName || !email) return;

    if (drawerMode === 'edit' && editingId) {
      const next = contacts.map((c) =>
        c.id === editingId
          ? {
              ...c,
              displayName,
              email,
              company: form.company.trim(),
              phone: form.phone.trim(),
              type: form.type,
            }
          : c
      );
      setContacts(next);
      saveContacts(next);
      setDrawerMode(null);
      setToast(`${displayName} updated.`);
    } else {
      const created = {
        id: `contact-${Date.now()}`,
        displayName,
        email,
        company: form.company.trim(),
        phone: form.phone.trim(),
        type: form.type,
      };
      const next = [created, ...contacts];
      setContacts(next);
      saveContacts(next);
      setDrawerMode(null);
      setToast(`${displayName} added to Contacts.`);
    }
  };

  const handleDeleteContacts = (ids) => {
    if (!ids.length) return;
    const next = contacts.filter((c) => !ids.includes(c.id));
    setContacts(next);
    saveContacts(next);
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    if (editingId && ids.includes(editingId)) {
      setDrawerMode(null);
    }
    setOpenMenu(null);
    setToast(ids.length === 1 ? '1 contact deleted.' : `${ids.length} contacts deleted.`);
  };

  const handleRefresh = () => {
    setContacts(getContacts());
    setToast('Contacts list refreshed.');
  };

  const handleExportCsv = () => {
    const rows = [
      ['Display name', 'Email', 'Company', 'Phone', 'Type'],
      ...filteredContacts.map((c) => [
        c.displayName || '',
        c.email || '',
        c.company || '',
        c.phone || '',
        c.type || 'Mail contact',
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'contacts.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${filteredContacts.length} contact(s) to CSV.`);
  };

  const hasSelection = selectedIds.length > 0;

  return (
    <div className="m365-up-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-up-copilot-float">
        <button
          type="button"
          className="m365-up-copilot-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Contacts let people in your organization find external email addresses.')}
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
        <span className="m365-up-crumb-current">Contacts</span>
      </nav>

      {/* Page Title */}
      <h1 className="m365-up-title">Contacts</h1>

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
      <div className="m365-up-cmdbar" role="menubar" aria-label="Contacts actions">
        <div className="m365-up-cmd-left">
          <button
            type="button"
            className="m365-up-cmd-btn"
            role="menuitem"
            onClick={openAddDrawer}
          >
            <span className="m365-up-cmd-icon">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <circle cx="8" cy="6.2" r="3" />
                <path d="M2.8 16c0-2.6 2.3-4.3 5.2-4.3 1.4 0 2.6.4 3.5 1.1" />
                <line x1="15" y1="11.5" x2="15" y2="16.5" />
                <line x1="12.5" y1="14" x2="17.5" y2="14" />
              </svg>
            </span>
            <span>Add a mail contact</span>
          </button>

          {hasSelection && (
            <button
              type="button"
              className="m365-up-cmd-btn"
              role="menuitem"
              onClick={() => handleDeleteContacts(selectedIds)}
            >
              <span className="m365-up-cmd-icon">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3.5" y1="5.2" x2="16.5" y2="5.2" />
                  <path d="M7.5 5.2V3.6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.6" />
                  <path d="M5.2 5.2l.8 11a1.2 1.2 0 0 0 1.2 1.1h5.6a1.2 1.2 0 0 0 1.2-1.1l.8-11" />
                </svg>
              </span>
              <span>Delete</span>
            </button>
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
            <span>Export contacts</span>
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
              placeholder="Search contacts list"
              aria-label="Search contacts list"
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
                  aria-label="Select all contacts"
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
                <button
                  type="button"
                  className="m365-up-sort-btn"
                  onClick={() => handleSort('displayName')}
                >
                  <span>Display name</span>
                  {sortCol === 'displayName' && (
                    <span className="m365-up-sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>
                  )}
                </button>
              </th>
              {visibleCols.email && (
                <th>
                  <button type="button" className="m365-up-sort-btn" onClick={() => handleSort('email')}>
                    <span>Email</span>
                    {sortCol === 'email' && (
                      <span className="m365-up-sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
              )}
              {visibleCols.company && <th>Company</th>}
              {visibleCols.phone && <th>Phone</th>}
              {visibleCols.type && <th>Type</th>}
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
                        ['email', 'Email'],
                        ['company', 'Company'],
                        ['phone', 'Phone'],
                        ['type', 'Type'],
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
            {filteredContacts.map((c) => {
              const isSelected = selectedIds.includes(c.id);
              const menuKey = `contact-${c.id}`;
              return (
                <tr key={c.id} className={`m365-up-row${isSelected ? ' is-selected' : ''}`}>
                  <td className="m365-up-td-select">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      aria-label={`Select ${c.displayName}`}
                      className={`m365-up-checkbox${isSelected ? ' is-checked' : ''}`}
                      onClick={() => toggleSelectRow(c.id)}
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
                        onClick={() => openEditDrawer(c)}
                      >
                        {c.displayName}
                      </button>

                      <div className="m365-up-menu-anchor" data-up-menu={menuKey}>
                        <button
                          type="button"
                          className={`m365-up-row-dots-btn${openMenu === menuKey ? ' is-open' : ''}`}
                          aria-label={`More actions for ${c.displayName}`}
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
                              onClick={() => openEditDrawer(c)}
                            >
                              <span>Edit contact</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="m365-up-dropdown-item is-danger"
                              onClick={() => handleDeleteContacts([c.id])}
                            >
                              <span>Delete contact</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  {visibleCols.email && <td className="m365-up-cell-muted">{c.email}</td>}
                  {visibleCols.company && <td className="m365-up-cell-muted">{c.company || '—'}</td>}
                  {visibleCols.phone && <td className="m365-up-cell-muted">{c.phone || '—'}</td>}
                  {visibleCols.type && <td className="m365-up-cell-muted">{c.type || 'Mail contact'}</td>}
                  <td />
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredContacts.length === 0 && (
          <div className="m365-up-empty-state">
            <h2 className="m365-up-empty-title">
              {search ? 'No matching contacts' : 'This page is empty'}
            </h2>
            <p className="m365-up-empty-desc">
              {search
                ? 'Try a different search term or clear the search box.'
                : 'Add a mail contact so people in your organization can find external contacts in the address book.'}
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

      {/* Add / Edit Mail Contact Slide-Over Drawer */}
      {drawerMode && (
        <div
          className="m365-up-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerMode(null);
          }}
        >
          <aside
            className="m365-up-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={drawerMode === 'edit' ? 'Edit mail contact' : 'Add a mail contact'}
          >
            <div className="m365-up-drawer-header">
              <h2 className="m365-up-drawer-title">
                {drawerMode === 'edit' ? 'Edit mail contact' : 'Add a mail contact'}
              </h2>
              <button
                type="button"
                className="m365-up-drawer-close"
                aria-label="Close"
                onClick={() => setDrawerMode(null)}
              >
                ×
              </button>
            </div>
            <form
              id="contact-form"
              className="m365-up-drawer-body"
              onSubmit={handleSaveContact}
            >
              <p className="m365-up-drawer-sub">
                Mail contacts appear in your organization&apos;s shared address book (GAL).
              </p>
              <div className="m365-up-form">
                <div className="m365-up-form-row2">
                  <div className="m365-up-field">
                    <label htmlFor="contact-first">First name</label>
                    <input
                      id="contact-first"
                      type="text"
                      value={form.firstName}
                      onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                    />
                  </div>
                  <div className="m365-up-field">
                    <label htmlFor="contact-last">Last name</label>
                    <input
                      id="contact-last"
                      type="text"
                      value={form.lastName}
                      onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="m365-up-field">
                  <label htmlFor="contact-display">
                    Display name<span className="m365-up-req">*</span>
                  </label>
                  <input
                    id="contact-display"
                    type="text"
                    required
                    value={form.displayName}
                    onFocus={() => {
                      if (!form.displayName.trim()) {
                        const combined = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
                        if (combined) setForm((f) => ({ ...f, displayName: combined }));
                      }
                    }}
                    onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                  />
                </div>

                <div className="m365-up-field">
                  <label htmlFor="contact-email">
                    Email<span className="m365-up-req">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    placeholder="contact@organization.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>

                <div className="m365-up-field">
                  <label htmlFor="contact-company">Company</label>
                  <input
                    id="contact-company"
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  />
                </div>

                <div className="m365-up-field">
                  <label htmlFor="contact-phone">Phone</label>
                  <input
                    id="contact-phone"
                    type="text"
                    placeholder="+44 20 7946 0000"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>

                <div className="m365-up-field">
                  <label htmlFor="contact-type">Contact type</label>
                  <select
                    id="contact-type"
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  >
                    <option value="Mail contact">Mail contact</option>
                    <option value="Mail user">Mail user</option>
                  </select>
                </div>
              </div>
            </form>
            <div className="m365-up-drawer-footer">
              <button
                type="submit"
                form="contact-form"
                className="m365-up-btn-primary"
                disabled={!form.displayName.trim() || !form.email.trim()}
              >
                {drawerMode === 'edit' ? 'Save changes' : 'Add'}
              </button>
              <button
                type="button"
                className="m365-up-btn-secondary"
                onClick={() => setDrawerMode(null)}
              >
                Cancel
              </button>
              {drawerMode === 'edit' && editingId && (
                <button
                  type="button"
                  className="m365-up-btn-danger"
                  style={{ marginLeft: 'auto' }}
                  onClick={() => handleDeleteContacts([editingId])}
                >
                  Delete
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
