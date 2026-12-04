import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAgentTags,
  saveAgentTags,
  getAgentSettingsState,
  saveAgentSettingsState,
} from '../../utils/agentsStore';
import './Agents.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const AGENT_SETTINGS_ROWS = [
  {
    id: 'access',
    name: 'Agent and plugin access',
    desc: 'Specify which categories of AI agents and plugins, such as shared or external, are permitted for use within the organization.',
  },
  {
    id: 'feedback',
    name: 'Agent feedback sharing',
    desc: 'Choose whether or not developers receive feedback on agents, to help improve agent quality and reliability.',
  },
  {
    id: 'rules',
    name: 'Agent Management Rules',
    desc: 'Set and run rules to manage or perform actions on agents.',
  },
  {
    id: 'gateways',
    name: 'Gateways',
    desc: 'Register, discover, and govern agents and tools with gateway platforms.',
  },
  {
    id: 'policy',
    name: 'Policy template',
    desc: 'Create pre-set policies, rules, and allowlists for new AI agents.',
  },
  {
    id: 'sharing',
    name: 'Sharing',
    desc: 'Manage who can share AI agents within your organization and define the methods they can use to share them.',
  },
  {
    id: 'tags',
    name: 'Tags',
    desc: 'Manage the tags admins and users can apply to agents. Add descriptions, create new tags, or remove tags everywhere.',
  },
  {
    id: 'user-access',
    name: 'User access',
    desc: 'Control which users or groups can interact with AI agents and plugins',
  },
];

export default function AgentSettings() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [activeSetting, setActiveSetting] = useState(null);
  const [cfg, setCfg] = useState(() => getAgentSettingsState());
  const [tags, setTags] = useState(() => getAgentTags());
  const [newTagName, setNewTagName] = useState('');
  const [newTagDesc, setNewTagDesc] = useState('');
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setActiveSetting(null);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...AGENT_SETTINGS_ROWS]
      .filter((r) => {
        if (!q) return true;
        return r.name.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q);
      })
      .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [search, sortAsc]);

  const handleSaveSettings = () => {
    saveAgentSettingsState(cfg);
    setToast(`Saved "${activeSetting?.name}" settings.`);
    setActiveSetting(null);
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    const next = [
      ...tags,
      { id: `tag-${Date.now()}`, name: newTagName.trim(), desc: newTagDesc.trim() },
    ];
    setTags(next);
    saveAgentTags(next);
    setNewTagName('');
    setNewTagDesc('');
    setToast(`Tag "${newTagName.trim()}" created.`);
  };

  const handleRemoveTag = (id) => {
    const next = tags.filter((t) => t.id !== id);
    setTags(next);
    saveAgentTags(next);
  };

  return (
    <div className="m365-ag-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-ag-float-wrap">
        <button
          type="button"
          className="m365-ag-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Configure organization-wide agent access, tags, gateways, and sharing policies.')}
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
        <span className="m365-ag-crumb-current">Settings</span>
      </nav>

      <h1 className="m365-ag-h1">Agent settings</h1>
      <p className="m365-ag-subtitle">
        Manage everything related to Agents. These settings include controls for data access, user
        permissions, integration policies, and customization of agent behavior to align with
        enterprise standards.
      </p>

      {toast && (
        <div className="m365-ag-toast" role="status">
          <span>{toast}</span>
          <button type="button" className="m365-ag-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* Search + Count Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 14,
          flexWrap: 'wrap',
        }}
      >
        <div className="m365-ag-search-wrap" style={{ width: 320 }}>
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
            <circle cx="9" cy="9" r="5.8" />
            <line x1="13.4" y1="13.4" x2="17.2" y2="17.2" />
          </svg>
          <input
            type="text"
            className="m365-ag-search-input"
            placeholder="Search settings by name or description"
            aria-label="Search settings by name or description"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span style={{ fontSize: 13, color: '#616161' }}>{filtered.length} items</span>
      </div>

      {/* 2-Column Agent Settings Grid */}
      <div className="m365-ag-table-wrap">
        <table className="m365-ag-table" aria-label="Agent settings">
          <thead>
            <tr>
              <th style={{ width: '32%' }}>
                <button
                  type="button"
                  className="m365-ag-link"
                  style={{ color: '#242424', fontWeight: 600, fontSize: 12 }}
                  onClick={() => setSortAsc((v) => !v)}
                >
                  <span>Name</span>
                  <span>{sortAsc ? '↑' : '↓'}</span>
                </button>
              </th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.id}
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveSetting(row)}
              >
                <td>
                  <strong style={{ color: '#0f6cbd', fontWeight: 600 }}>{row.name}</strong>
                </td>
                <td style={{ color: '#424242' }}>{row.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Interactive Setting Drawer */}
      {activeSetting && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSetting(null);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label={activeSetting.name}>
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">{activeSetting.name}</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setActiveSetting(null)}>
                ×
              </button>
            </div>

            <div className="m365-ag-drawer-body">
              <p className="m365-ag-card-cap" style={{ fontSize: 13, color: '#424242', marginBottom: 18 }}>
                {activeSetting.desc}
              </p>

              {activeSetting.id === 'access' && (
                <div className="m365-ag-form">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cfg.access.microsoft}
                      onChange={(e) =>
                        setCfg((prev) => ({
                          ...prev,
                          access: { ...prev.access, microsoft: e.target.checked },
                        }))
                      }
                    />
                    <span>Allow agents built by Microsoft</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cfg.access.org}
                      onChange={(e) =>
                        setCfg((prev) => ({
                          ...prev,
                          access: { ...prev.access, org: e.target.checked },
                        }))
                      }
                    />
                    <span>Allow agents built by your organization</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={cfg.access.external}
                      onChange={(e) =>
                        setCfg((prev) => ({
                          ...prev,
                          access: { ...prev.access, external: e.target.checked },
                        }))
                      }
                    />
                    <span>Allow agents built by external partners</span>
                  </label>
                </div>
              )}

              {activeSetting.id === 'feedback' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cfg.feedbackSharing}
                    onChange={(e) =>
                      setCfg((prev) => ({ ...prev, feedbackSharing: e.target.checked }))
                    }
                  />
                  <span>Allow developers to receive anonymized user feedback on agents</span>
                </label>
              )}

              {activeSetting.id === 'rules' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cfg.autoBlockRisky}
                    onChange={(e) =>
                      setCfg((prev) => ({ ...prev, autoBlockRisky: e.target.checked }))
                    }
                  />
                  <span>Automatically quarantine agents flagged as high risk</span>
                </label>
              )}

              {activeSetting.id === 'gateways' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={cfg.gatewayEnabled}
                    onChange={(e) =>
                      setCfg((prev) => ({ ...prev, gatewayEnabled: e.target.checked }))
                    }
                  />
                  <span>Enable external AI gateway discovery for MCP servers and APIs</span>
                </label>
              )}

              {activeSetting.id === 'policy' && (
                <div className="m365-ag-field">
                  <label htmlFor="ag-policy-tpl">Default policy template name</label>
                  <input
                    id="ag-policy-tpl"
                    type="text"
                    value={cfg.policyTemplateName}
                    onChange={(e) =>
                      setCfg((prev) => ({ ...prev, policyTemplateName: e.target.value }))
                    }
                  />
                </div>
              )}

              {activeSetting.id === 'sharing' && (
                <div className="m365-ag-field">
                  <label htmlFor="ag-sharing-mode">Agent sharing scope</label>
                  <select
                    id="ag-sharing-mode"
                    value={cfg.sharingMode}
                    onChange={(e) => setCfg((prev) => ({ ...prev, sharingMode: e.target.value }))}
                  >
                    <option value="org">Allow sharing with anyone in Halal Food Foundation</option>
                    <option value="groups">Restrict sharing to specific security groups</option>
                    <option value="admins">Only AI Administrators can publish shared agents</option>
                  </select>
                </div>
              )}

              {activeSetting.id === 'user-access' && (
                <div className="m365-ag-field">
                  <label htmlFor="ag-user-scope">Who can use agents and plugins?</label>
                  <select
                    id="ag-user-scope"
                    value={cfg.userAccessScope}
                    onChange={(e) =>
                      setCfg((prev) => ({ ...prev, userAccessScope: e.target.value }))
                    }
                  >
                    <option value="all">All users</option>
                    <option value="specific">Specific users and groups</option>
                    <option value="none">No users</option>
                  </select>
                </div>
              )}

              {activeSetting.id === 'tags' && (
                <div className="m365-ag-form">
                  <form onSubmit={handleAddTag} className="m365-ag-form">
                    <div className="m365-ag-field">
                      <label htmlFor="new-tag-name">New tag name</label>
                      <input
                        id="new-tag-name"
                        type="text"
                        placeholder="e.g. Finance"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                      />
                    </div>
                    <div className="m365-ag-field">
                      <label htmlFor="new-tag-desc">Description</label>
                      <input
                        id="new-tag-desc"
                        type="text"
                        placeholder="Optional tag description"
                        value={newTagDesc}
                        onChange={(e) => setNewTagDesc(e.target.value)}
                      />
                    </div>
                    <div>
                      <button type="submit" className="m365-ag-btn">
                        + Add tag
                      </button>
                    </div>
                  </form>

                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {tags.map((t) => (
                      <div
                        key={t.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 10px',
                          borderRadius: 6,
                          border: '1px solid #edebe9',
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: 13 }}>{t.name}</strong>
                          {t.desc && (
                            <div style={{ fontSize: 12, color: '#616161' }}>{t.desc}</div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="m365-ag-link"
                          style={{ color: '#c42b1c', fontSize: 12 }}
                          onClick={() => handleRemoveTag(t.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="m365-ag-drawer-footer">
              {activeSetting.id !== 'tags' && (
                <button
                  type="button"
                  className="m365-ag-btn m365-ag-btn--primary"
                  onClick={handleSaveSettings}
                >
                  Save
                </button>
              )}
              <button type="button" className="m365-ag-btn" onClick={() => setActiveSetting(null)}>
                {activeSetting.id === 'tags' ? 'Done' : 'Cancel'}
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
