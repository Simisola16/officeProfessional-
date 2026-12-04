import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  loadSharedMailboxes,
  saveSharedMailboxes,
  createSharedMailboxRecord,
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

export default function SharedMailboxes() {
  const [mailboxes, setMailboxes] = useState(() => loadSharedMailboxes());
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('normal');
  const [addOpen, setAddOpen] = useState(false);
  const [detailMailbox, setDetailMailbox] = useState(null);
  const [toast, setToast] = useState('');

  const [formName, setFormName] = useState('');
  const [formAlias, setFormAlias] = useState('');

  const visibleMailboxes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mailboxes.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }, [mailboxes, search]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const rec = createSharedMailboxRecord({ name: formName, alias: formAlias });
    const next = [rec, ...mailboxes];
    setMailboxes(next);
    saveSharedMailboxes(next);
    setFormName('');
    setFormAlias('');
    setAddOpen(false);
    setToast(`Shared mailbox "${rec.name}" created.`);
  };

  const handleDelete = (mb) => {
    const next = mailboxes.filter((m) => m.id !== mb.id);
    setMailboxes(next);
    saveSharedMailboxes(next);
    setDetailMailbox(null);
    setToast(`Deleted shared mailbox "${mb.name}".`);
  };

  return (
    <div className="m365-grp-page">
      <nav className="m365-grp-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>&rsaquo;</span>
        <span>Shared mailboxes</span>
      </nav>

      <header className="m365-grp-header">
        <h1 className="m365-grp-title">Shared mailboxes</h1>
        <p className="m365-grp-subtitle">
          A shared mailbox makes it easy for a group of people to monitor and send email from a public email alias like info@halalfood2021.onmicrosoft.com.
        </p>
        <a
          className="m365-grp-ext-link"
          href="https://learn.microsoft.com/en-us/microsoft-365/admin/email/about-shared-mailboxes"
          target="_blank"
          rel="noreferrer"
        >
          Learn more about shared mailboxes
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
          <button type="button" className="m365-grp-cmd-btn" onClick={() => setAddOpen(true)}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <line x1="8" y1="3" x2="8" y2="13" />
              <line x1="3" y1="8" x2="13" y2="8" />
            </svg>
            <span>Add a shared mailbox</span>
          </button>
          <button
            type="button"
            className="m365-grp-cmd-btn"
            onClick={() => setToast('Shared mailboxes refreshed.')}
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
              id="shared-mailboxes-search"
              name="sharedMailboxesSearch"
              type="text"
              placeholder="Search shared mailboxes"
              aria-label="Search shared mailboxes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            id="shared-mailboxes-view"
            name="sharedMailboxesView"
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
              <th>Name</th>
              <th>Email</th>
              <th>Members</th>
              <th>Created on</th>
            </tr>
          </thead>
          <tbody>
            {visibleMailboxes.map((mb) => (
              <tr key={mb.id} onClick={() => setDetailMailbox(mb)}>
                <td>
                  <button
                    type="button"
                    className="m365-grp-name-link"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailMailbox(mb);
                    }}
                  >
                    {mb.name}
                  </button>
                </td>
                <td className="m365-grp-muted">{mb.email}</td>
                <td>{(mb.members || []).length}</td>
                <td className="m365-grp-muted">{mb.created}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {visibleMailboxes.length === 0 && (
          <div className="m365-grp-empty">
            <p className="m365-grp-empty-title">You don&apos;t have any shared mailboxes yet.</p>
            <p className="m365-grp-empty-sub">
              Select &quot;Add a shared mailbox&quot; above to create one for your team.
            </p>
          </div>
        )}
      </div>

      {/* Add Shared Mailbox Drawer */}
      {addOpen && (
        <>
          <div className="m365-grp-drawer-backdrop" onClick={() => setAddOpen(false)} />
          <aside className="m365-grp-drawer" role="dialog" aria-label="Add a shared mailbox">
            <div className="m365-grp-drawer-header">
              <h2 className="m365-grp-drawer-title">Add a shared mailbox</h2>
              <button
                type="button"
                className="m365-grp-drawer-close"
                aria-label="Close drawer"
                onClick={() => setAddOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-grp-drawer-body">
                <div className="m365-grp-field">
                  <label htmlFor="smb-name">Name *</label>
                  <input
                    id="smb-name"
                    name="smbName"
                    type="text"
                    required
                    placeholder="e.g., Support Desk"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                </div>
                <div className="m365-grp-field">
                  <label htmlFor="smb-alias">Email address</label>
                  <input
                    id="smb-alias"
                    name="smbAlias"
                    type="text"
                    placeholder="support (auto-fills @halalfood2021.onmicrosoft.com)"
                    value={formAlias}
                    onChange={(e) => setFormAlias(e.target.value)}
                  />
                </div>
              </div>
              <div className="m365-grp-drawer-footer">
                <button type="submit" className="m365-grp-btn-primary">
                  Save changes
                </button>
                <button
                  type="button"
                  className="m365-grp-btn-secondary"
                  onClick={() => setAddOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {/* Details Drawer */}
      {detailMailbox && (
        <>
          <div className="m365-grp-drawer-backdrop" onClick={() => setDetailMailbox(null)} />
          <aside className="m365-grp-drawer" role="dialog" aria-label={detailMailbox.name}>
            <div className="m365-grp-drawer-header">
              <h2 className="m365-grp-drawer-title">{detailMailbox.name}</h2>
              <button
                type="button"
                className="m365-grp-drawer-close"
                aria-label="Close drawer"
                onClick={() => setDetailMailbox(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-grp-drawer-body">
              <div className="m365-grp-meta-grid">
                <div>
                  <div className="m365-grp-meta-label">Email address</div>
                  <div className="m365-grp-meta-val">{detailMailbox.email}</div>
                </div>
                <div>
                  <div className="m365-grp-meta-label">Members</div>
                  <div className="m365-grp-meta-val">{(detailMailbox.members || []).join(', ')}</div>
                </div>
                <div>
                  <div className="m365-grp-meta-label">Created on</div>
                  <div className="m365-grp-meta-val">{detailMailbox.created}</div>
                </div>
              </div>
            </div>
            <div className="m365-grp-drawer-footer">
              <button
                type="button"
                className="m365-grp-btn-danger"
                onClick={() => handleDelete(detailMailbox)}
              >
                Delete shared mailbox
              </button>
              <button
                type="button"
                className="m365-grp-btn-secondary"
                onClick={() => setDetailMailbox(null)}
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
