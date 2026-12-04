import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './Copilot.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const EMPTY_PROMPTS_IMG =
  '/ms-portal/images/copilot/prompts-hero.png';

const STORAGE_KEY = 'ms_m365_copilot_prompts_v1';

function readStoredPrompts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CopilotPrompts() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('Published'); // 'Published' | 'Analytics'
  const [prompts, setPrompts] = useState(() => readStoredPrompts());
  const [selectedIds, setSelectedIds] = useState([]);
  const [analyticsSearch, setAnalyticsSearch] = useState('');
  const [timeWindow, setTimeWindow] = useState('Last 7 days');
  const [openMenu, setOpenMenu] = useState(null);

  // Create / Edit drawer
  const [drawerMode, setDrawerMode] = useState(null); // null | 'create' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    department: 'General',
    displayPrompt: '',
    apps: 'Copilot Chat, Word, Teams',
    pinned: false,
  });

  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest('[data-cp-menu]')) setOpenMenu(null);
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

  const savePrompts = (next) => {
    setPrompts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const pinnedCount = prompts.filter((p) => p.pinned).length;

  const filteredAnalytics = useMemo(() => {
    const q = analyticsSearch.trim().toLowerCase();
    return prompts.filter((p) => {
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.displayPrompt.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
      );
    });
  }, [prompts, analyticsSearch]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      department: 'General',
      displayPrompt: '',
      apps: 'Copilot Chat, Word, Teams',
      pinned: false,
    });
    setDrawerMode('create');
  };

  const openEditSelected = () => {
    const target = prompts.find((p) => p.id === selectedIds[0]);
    if (!target) return;
    setEditingId(target.id);
    setForm({
      title: target.title,
      description: target.description,
      department: target.department,
      displayPrompt: target.displayPrompt,
      apps: target.apps,
      pinned: Boolean(target.pinned),
    });
    setDrawerMode('edit');
  };

  const handleSavePrompt = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.displayPrompt.trim()) return;
    const wantPinned = form.pinned && (pinnedCount < 4 || (editingId && prompts.find((p) => p.id === editingId)?.pinned));

    if (drawerMode === 'edit' && editingId) {
      const next = prompts.map((p) =>
        p.id === editingId
          ? {
              ...p,
              title: form.title.trim(),
              description: form.description.trim(),
              department: form.department.trim() || 'General',
              displayPrompt: form.displayPrompt.trim(),
              apps: form.apps.trim() || 'Copilot Chat',
              pinned: wantPinned,
            }
          : p
      );
      savePrompts(next);
      setDrawerMode(null);
      setToast(`Prompt "${form.title.trim()}" updated.`);
    } else {
      const created = {
        id: `prompt-${Date.now()}`,
        title: form.title.trim(),
        description: form.description.trim(),
        department: form.department.trim() || 'General',
        displayPrompt: form.displayPrompt.trim(),
        apps: form.apps.trim() || 'Copilot Chat',
        submittedBy: 'muhayad ola',
        source: 'Admin center',
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        pinned: wantPinned,
        submissions: 1,
        activeUsers: 1,
      };
      savePrompts([created, ...prompts]);
      setDrawerMode(null);
      setToast(`Prompt "${created.title}" published for Halal Food Foundation.`);
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedIds.length) return;
    const next = prompts.filter((p) => !selectedIds.includes(p.id));
    savePrompts(next);
    const count = selectedIds.length;
    setSelectedIds([]);
    setToast(count === 1 ? '1 prompt deleted.' : `${count} prompts deleted.`);
  };

  const handleExportCsv = (withAnalytics = false) => {
    const header = withAnalytics
      ? ['Title', 'Display prompt', 'Department', 'Submissions', 'Active users']
      : ['Title', 'Description', 'Department', 'Display prompt', 'Apps', 'Submitted by', 'Source', 'Date'];
    const body = prompts.map((p) =>
      withAnalytics
        ? [p.title, p.displayPrompt, p.department, p.submissions || 0, p.activeUsers || 0]
        : [p.title, p.description, p.department, p.displayPrompt, p.apps, p.submittedBy, p.source, p.date]
    );
    const csv = [header, ...body]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = withAnalytics ? 'copilot-prompts-analytics.csv' : 'copilot-prompts.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${prompts.length} prompt(s) to CSV.`);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="m365-cp-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-cp-float-btn-wrap">
        <button
          type="button"
          className="m365-cp-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Publish shared prompts so teams can reuse best-practice instructions.')}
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

      <h1 className="m365-cp-h1" style={{ marginTop: 4 }}>
        Prompts for Halal Food Foundation
      </h1>
      <p className="m365-cp-subtitle" style={{ marginBottom: 6 }}>
        Manage prompts for your organization. Create, organize, and publish custom prompts that can
        be shared and used across your organization.
      </p>
      <div style={{ marginBottom: 16 }}>
        <a
          href="https://go.microsoft.com/fwlink/?linkid=2314500"
          target="_blank"
          rel="noreferrer"
          className="m365-cp-link"
          style={{ fontSize: 13 }}
        >
          Learn about prompt management
        </a>
      </div>

      {/* Tabs: Published | Analytics */}
      <div className="m365-cp-tabs" role="tablist" aria-label="Prompt views">
        {['Published', 'Analytics'].map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`m365-cp-tab${activeTab === tab ? ' is-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {toast && (
        <div className="m365-cp-toast" role="status">
          <span>{toast}</span>
          <button type="button" className="m365-cp-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* ================= TAB: PUBLISHED ================= */}
      {activeTab === 'Published' && (
        <>
          <div className="m365-cp-cmdbar" role="menubar">
            <div className="m365-cp-cmd-left">
              <button type="button" className="m365-cp-cmd-btn" onClick={openCreate}>
                <span className="m365-cp-cmd-icon">+</span>
                <span>Create prompt</span>
              </button>
              <button
                type="button"
                className="m365-cp-cmd-btn"
                disabled={selectedIds.length !== 1}
                onClick={openEditSelected}
              >
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="m365-cp-cmd-btn"
                disabled={selectedIds.length === 0}
                onClick={handleDeleteSelected}
              >
                <span>Delete</span>
              </button>
              <button
                type="button"
                className="m365-cp-cmd-btn"
                onClick={() => handleExportCsv(false)}
              >
                <span>Export all prompts</span>
              </button>
              <button
                type="button"
                className="m365-cp-cmd-btn"
                onClick={() => setToast('CSV/JSON prompt import ready. Use Create prompt to add one directly.')}
              >
                <span>Import prompts</span>
              </button>
              <button
                type="button"
                className="m365-cp-cmd-btn"
                onClick={() => setToast('Prompt catalog refreshed.')}
              >
                <span>Refresh list</span>
              </button>
            </div>

            <div className="m365-cp-cmd-right" style={{ gap: 10 }}>
              <span style={{ fontSize: 12, color: '#424242', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>Pinned</span>
                <span className="m365-cp-badge m365-cp-badge--info" style={{ height: 20, borderRadius: 10 }}>
                  {pinnedCount}/4
                </span>
              </span>
              <span style={{ fontSize: 12, color: '#616161' }}>{prompts.length} items</span>
            </div>
          </div>

          {prompts.length === 0 ? (
            <div className="m365-cp-empty-center">
              <img src={EMPTY_PROMPTS_IMG} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <h4>No prompts have been added.</h4>
              <p>Once prompts have been submitted, you&apos;ll be able to find it here</p>
            </div>
          ) : (
            <div className="m365-cp-table-wrap">
              <table className="m365-cp-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }} />
                    <th>Title</th>
                    <th>Description</th>
                    <th>Department</th>
                    <th>Display prompt</th>
                    <th>Apps</th>
                    <th>Submitted by</th>
                    <th>Source</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {prompts.map((p) => {
                    const checked = selectedIds.includes(p.id);
                    return (
                      <tr key={p.id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={checked}
                            aria-label={`Select ${p.title}`}
                            onChange={() => toggleSelect(p.id)}
                          />
                        </td>
                        <td>
                          <strong style={{ color: '#242424' }}>{p.title}</strong>
                          {p.pinned && (
                            <span className="m365-cp-badge m365-cp-badge--info" style={{ marginLeft: 6, height: 18, fontSize: 10 }}>
                              Pinned
                            </span>
                          )}
                        </td>
                        <td>{p.description || '—'}</td>
                        <td>{p.department}</td>
                        <td style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.displayPrompt}
                        </td>
                        <td>{p.apps}</td>
                        <td>{p.submittedBy}</td>
                        <td>{p.source}</td>
                        <td>{p.date}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ================= TAB: ANALYTICS ================= */}
      {activeTab === 'Analytics' && (
        <>
          <div className="m365-cp-cmdbar" role="menubar">
            <div className="m365-cp-cmd-left">
              <button
                type="button"
                className="m365-cp-cmd-btn"
                disabled={prompts.length === 0}
                onClick={() => handleExportCsv(true)}
              >
                <span>Export prompts with analytics</span>
              </button>
              <button
                type="button"
                className="m365-cp-cmd-btn"
                onClick={() => setToast('Prompt analytics refreshed.')}
              >
                <span>Refresh</span>
              </button>
            </div>

            <div className="m365-cp-cmd-right" style={{ gap: 10 }}>
              <span style={{ fontSize: 12, color: '#616161' }}>{filteredAnalytics.length} items</span>
              <div className="m365-cp-search-wrap" style={{ width: 200 }}>
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
                  <circle cx="9" cy="9" r="5.8" />
                  <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
                </svg>
                <input
                  type="text"
                  className="m365-cp-search-input"
                  placeholder="Search"
                  aria-label="Search prompt analytics"
                  value={analyticsSearch}
                  onChange={(e) => setAnalyticsSearch(e.target.value)}
                />
              </div>

              <div className="m365-cp-menu-anchor" data-cp-menu="time-window">
                <button
                  type="button"
                  className="m365-cp-cmd-btn"
                  style={{ border: '1px solid #d1d1d1' }}
                  onClick={() => setOpenMenu((m) => (m === 'time-window' ? null : 'time-window'))}
                >
                  <span>{timeWindow}</span>
                  <span>▾</span>
                </button>
                {openMenu === 'time-window' && (
                  <div className="m365-cp-dropdown" role="menu">
                    {['Last 7 days', 'Last 14 days', 'Last 28 days'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="m365-cp-dropdown-item"
                        onClick={() => {
                          setTimeWindow(opt);
                          setOpenMenu(null);
                        }}
                      >
                        <span>{opt}</span>
                        {timeWindow === opt && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {filteredAnalytics.length === 0 ? (
            <div className="m365-cp-empty-center">
              <img src={EMPTY_PROMPTS_IMG} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <h4>No prompts to analyze</h4>
              <p>Publish prompts from the Published tab and return here to see their usage.</p>
            </div>
          ) : (
            <div className="m365-cp-table-wrap">
              <table className="m365-cp-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Display prompt</th>
                    <th>Department</th>
                    <th>Submissions ({timeWindow})</th>
                    <th>Active users</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAnalytics.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.title}</strong></td>
                      <td>{p.displayPrompt}</td>
                      <td>{p.department}</td>
                      <td>{p.submissions || 1}</td>
                      <td>{p.activeUsers || 1}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Create / Edit Prompt Drawer */}
      {drawerMode && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerMode(null);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label={drawerMode === 'edit' ? 'Edit prompt' : 'Create prompt'}>
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">
                {drawerMode === 'edit' ? 'Edit prompt' : 'Create prompt'}
              </h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setDrawerMode(null)}>
                ×
              </button>
            </div>
            <form id="copilot-prompt-form" className="m365-cp-drawer-body" onSubmit={handleSavePrompt}>
              <div className="m365-cp-form">
                <div className="m365-cp-field">
                  <label htmlFor="pr-title">Title *</label>
                  <input
                    id="pr-title"
                    type="text"
                    required
                    placeholder="e.g. Summarize audit compliance report"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div className="m365-cp-field">
                  <label htmlFor="pr-desc">Description</label>
                  <input
                    id="pr-desc"
                    type="text"
                    placeholder="Short explanation for users"
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
                <div className="m365-cp-field">
                  <label htmlFor="pr-dept">Department</label>
                  <select
                    id="pr-dept"
                    value={form.department}
                    onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                  >
                    {['General', 'Operations', 'Certification & Audit', 'IT', 'Finance', 'Legal', 'HR'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="m365-cp-field">
                  <label htmlFor="pr-text">Display prompt *</label>
                  <textarea
                    id="pr-text"
                    rows={4}
                    required
                    placeholder="Write the exact prompt users will run in Microsoft 365 Copilot..."
                    value={form.displayPrompt}
                    onChange={(e) => setForm((f) => ({ ...f, displayPrompt: e.target.value }))}
                  />
                </div>
                <div className="m365-cp-field">
                  <label htmlFor="pr-apps">Apps</label>
                  <input
                    id="pr-apps"
                    type="text"
                    value={form.apps}
                    onChange={(e) => setForm((f) => ({ ...f, apps: e.target.value }))}
                  />
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={form.pinned}
                    onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))}
                  />
                  <span>Pin this prompt for the organization (up to 4)</span>
                </label>
              </div>
            </form>
            <div className="m365-cp-drawer-footer">
              <button type="submit" form="copilot-prompt-form" className="m365-cp-btn m365-cp-btn--primary">
                {drawerMode === 'edit' ? 'Save changes' : 'Publish prompt'}
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setDrawerMode(null)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
