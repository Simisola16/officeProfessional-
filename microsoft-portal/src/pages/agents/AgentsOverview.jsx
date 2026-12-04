import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAgents, INITIAL_AGENTS } from '../../utils/agentsStore';
import './Agents.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const TRENDING_AGENTS = [
  { name: 'FullEnrich', users: 0 },
  { name: 'Fashable', users: 0 },
  { name: 'Within', users: 0 },
  { name: 'Revenue 365 AI Agent', users: 0 },
  { name: 'GETWAB Federal Procurement AI', users: 0 },
];

function InfoIcon({ title }) {
  return (
    <span title={title} style={{ display: 'inline-flex', color: '#616161', cursor: 'help' }}>
      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="10" cy="10" r="8" />
        <line x1="10" y1="9" x2="10" y2="14" />
        <circle cx="10" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    </span>
  );
}

function LockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="4.5" y="9" width="11" height="8" rx="1.6" />
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
    </svg>
  );
}

export default function AgentsOverview() {
  const navigate = useNavigate();

  const [agents] = useState(() => getAgents());
  const [timeRange, setTimeRange] = useState('Last 1 day');
  const [trialDrawerOpen, setTrialDrawerOpen] = useState(false);
  const [connectedDrawerOpen, setConnectedDrawerOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  const registryTotal = 430 + (agents.length - INITIAL_AGENTS.length);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setTrialDrawerOpen(false);
        setConnectedDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="m365-ag-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-ag-float-wrap">
        <button
          type="button"
          className="m365-ag-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Ask Copilot about agent governance, usage, and connected platforms.')}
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
        <span className="m365-ag-crumb-current">Agent 365 overview</span>
      </nav>

      {/* Header */}
      <h1 className="m365-ag-h1">Agent 365 overview</h1>
      <div className="m365-ag-updated">Last updated: Dec 2, 2026 (Last 30 days)</div>
      <p className="m365-ag-subtitle">
        Track agent usage across your organization and take steps to improve impact. Adjust
        settings, manage access, and help teams unlock more value while staying aligned with
        governance goals.
      </p>

      {toast && (
        <div className="m365-ag-toast" role="status">
          <span>{toast}</span>
          <button type="button" className="m365-ag-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
            ×
          </button>
        </div>
      )}

      {/* Top KPI Row (5 Cards) */}
      <section className="m365-ag-section" aria-label="Agent 365 key metrics">
        <div className="m365-ag-kpi-5">
          {/* 1. Agent registry */}
          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">Agent registry</h3>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">{registryTotal}</span>
              </div>
              <div className="m365-ag-card-cap">Total agents in your org</div>
            </div>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 13 }}
              onClick={() => navigate('/agents/all')}
            >
              <span>Explore all agents</span>
              <span>→</span>
            </button>
          </article>

          {/* 2. Active users */}
          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">
                  <span>Active users</span>
                  <InfoIcon title="Unique users who interacted with agents in the selected period." />
                </h3>
                <select
                  className="m365-ag-time-select"
                  aria-label="Select time range"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  <option value="Last 1 day">Last 1 day</option>
                  <option value="Last 7 days">Last 7 days</option>
                  <option value="Last 30 days">Last 30 days</option>
                </select>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">0</span>
                <span className="m365-ag-delta-pill">No change this week</span>
              </div>
              <div className="m365-ag-card-cap">Unique users interacting with agents</div>
            </div>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 13 }}
              onClick={() => navigate('/agents/all')}
            >
              <span>View details</span>
              <span>→</span>
            </button>
          </article>

          {/* 3. Agent run-time */}
          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">
                  <span>Agent run-time</span>
                  <InfoIcon title="Total hours worked by agents. Requires an Agent 365 license." />
                </h3>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">0</span>
                <span className="m365-ag-delta-pill">No change this week</span>
              </div>
              <div className="m365-ag-card-cap">Total hours worked by agents</div>
            </div>
          </article>

          {/* 4. Connected platforms */}
          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">Connected platforms</h3>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">0</span>
              </div>
              <div className="m365-ag-card-cap">Connections</div>
            </div>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 13 }}
              onClick={() => setConnectedDrawerOpen(true)}
            >
              <span>Explore connected platforms</span>
              <span>→</span>
            </button>
          </article>

          {/* 5. Tools */}
          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">Tools</h3>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">1,168</span>
              </div>
              <div className="m365-ag-card-cap">
                Plugins, MCP servers, and other tools used by your agents
              </div>
            </div>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 13 }}
              onClick={() => navigate('/agents/tools')}
            >
              <span>Explore tools</span>
              <span>→</span>
            </button>
          </article>
        </div>
      </section>

      {/* Section 2: Top actions for you (4 Cards) */}
      <section className="m365-ag-section" aria-label="Top actions for you">
        <h2 className="m365-ag-h2">Top actions for you</h2>
        <div className="m365-ag-grid-4">
          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">Pending requests for agents</h3>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">0</span>
              </div>
              <div className="m365-ag-card-cap">Open requests to add specific agents</div>
            </div>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 13 }}
              onClick={() => navigate('/agents/all?tab=requests')}
            >
              Manage requests
            </button>
          </article>

          <article
            className="m365-ag-card m365-ag-card--locked"
            aria-label="This data requires an Agent 365 license. Unlock with Agent 365 to view."
          >
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">Agents at risk</h3>
              </div>
              <div className="m365-ag-card-cap" style={{ marginTop: 8 }}>
                This data requires an Agent 365 license. Unlock with Agent 365 to view risk alerts
                and security posture.
              </div>
            </div>
            <div>
              <button
                type="button"
                className="m365-ag-unlock-btn"
                onClick={() => setTrialDrawerOpen(true)}
              >
                <LockIcon />
                <span>Unlock with Agent 365</span>
              </button>
            </div>
          </article>

          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">Agents without owners</h3>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">0</span>
              </div>
              <div className="m365-ag-card-cap">Agents whose owner has left the company</div>
            </div>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 13 }}
              onClick={() => navigate('/agents/all?filter=ownerless')}
            >
              Assign owners
            </button>
          </article>

          <article className="m365-ag-card">
            <div>
              <div className="m365-ag-card-head">
                <h3 className="m365-ag-card-title">
                  <span>Agents with exceptions</span>
                  <InfoIcon title="Agents with runtime errors or failed tool calls in conversations." />
                </h3>
              </div>
              <div className="m365-ag-kpi-row">
                <span className="m365-ag-kpi-num">0</span>
                <span className="m365-ag-delta-pill">No change this week</span>
              </div>
              <div className="m365-ag-card-cap">Agents with errors in their conversations</div>
            </div>
            <button
              type="button"
              className="m365-ag-link"
              style={{ fontSize: 13 }}
              onClick={() => navigate('/agents/all')}
            >
              View details
            </button>
          </article>
        </div>
      </section>

      {/* Section 3: Agent analytics (4 Cards) */}
      <section className="m365-ag-section" aria-label="Agent analytics">
        <h2 className="m365-ag-h2">Agent analytics</h2>
        <div className="m365-ag-grid-2">
          {/* 1. Agents by creators */}
          <article className="m365-ag-card m365-ag-card--tall">
            <div className="m365-ag-card-head">
              <h3 className="m365-ag-card-title">Agents by creators</h3>
            </div>
            <div>
              <div className="m365-ag-vchart" aria-label="Agents by creators bar chart">
                <div className="m365-ag-vbar-col">
                  <span className="m365-ag-vbar-num">1</span>
                  <div className="m365-ag-vbar-fill" style={{ height: '6px', backgroundColor: '#0099bc' }} />
                </div>
                <div className="m365-ag-vbar-col">
                  <span className="m365-ag-vbar-num">395</span>
                  <div className="m365-ag-vbar-fill" style={{ height: '116px', backgroundColor: '#5b79e7' }} />
                </div>
                <div className="m365-ag-vbar-col">
                  <span className="m365-ag-vbar-num">34</span>
                  <div className="m365-ag-vbar-fill" style={{ height: '16px', backgroundColor: '#881798' }} />
                </div>
              </div>
              <div className="m365-ag-vbar-labels">
                <span>Your organization</span>
                <span>External partners</span>
                <span>Microsoft</span>
              </div>
            </div>
          </article>

          {/* 2. Top 5 platforms used to build agents */}
          <article className="m365-ag-card m365-ag-card--tall">
            <div className="m365-ag-card-head">
              <h3 className="m365-ag-card-title">Top 5 platforms used to build agents</h3>
            </div>
            <div className="m365-ag-rank-list" style={{ marginBottom: 'auto' }}>
              <button
                type="button"
                className="m365-ag-rank-row"
                onClick={() => navigate('/agents/all')}
              >
                <div className="m365-ag-rank-top">
                  <span>Other</span>
                  <strong>429</strong>
                </div>
                <div className="m365-ag-rank-track">
                  <div className="m365-ag-rank-fill" style={{ width: '99.7%' }} />
                </div>
              </button>

              <button
                type="button"
                className="m365-ag-rank-row"
                onClick={() => navigate('/agents/all')}
              >
                <div className="m365-ag-rank-top">
                  <span>Copilot Studio</span>
                  <strong>1</strong>
                </div>
                <div className="m365-ag-rank-track">
                  <div className="m365-ag-rank-fill" style={{ width: '2%', backgroundColor: '#7719aa' }} />
                </div>
              </button>
            </div>
          </article>

          {/* 3. Active users over time */}
          <article className="m365-ag-card m365-ag-card--tall">
            <div className="m365-ag-card-head">
              <h3 className="m365-ag-card-title">
                <span>Active users over time</span>
                <InfoIcon title="Daily trend of unique active users interacting with registered agents." />
              </h3>
            </div>
            <div className="m365-ag-empty" style={{ padding: '44px 16px' }}>
              <p>There&apos;s not enough data to generate a report. Check back in a few days.</p>
            </div>
          </article>

          {/* 4. Trending agents by active users */}
          <article className="m365-ag-card m365-ag-card--tall">
            <div className="m365-ag-card-head">
              <h3 className="m365-ag-card-title">
                <span>Trending agents by active users</span>
                <InfoIcon title="Top agents ranked by active users over the last 30 days." />
              </h3>
            </div>
            <ul className="m365-ag-trending-list">
              {TRENDING_AGENTS.map((a) => (
                <li key={a.name}>
                  <button
                    type="button"
                    className="m365-ag-trending-btn"
                    onClick={() => navigate('/agents/all')}
                  >
                    <span>{a.name}</span>
                    <strong>{a.users}</strong>
                  </button>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Agent 365 Trial Drawer */}
      {trialDrawerOpen && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTrialDrawerOpen(false);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label="Unlock with Agent 365">
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">Unlock with Microsoft Agent 365</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setTrialDrawerOpen(false)}>
                ×
              </button>
            </div>
            <div className="m365-ag-drawer-body">
              <p className="m365-ag-card-cap" style={{ fontSize: 14, color: '#424242', marginBottom: 16 }}>
                Start a free trial of Microsoft Agent 365 to unlock Agents at risk detection,
                Agent run-time telemetry, locked risk columns in the Agent Registry, and automated
                governance insights.
              </p>
              <div style={{ padding: 14, borderRadius: 8, backgroundColor: '#faf7fe', border: '1px solid #e4d8f2', fontSize: 13 }}>
                <strong style={{ color: '#341a51', display: 'block', marginBottom: 6 }}>
                  Included in Agent 365
                </strong>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <li>Real-time agent risk scoring &amp; anomaly alerts</li>
                  <li>Agent run-time hours &amp; last-used telemetry</li>
                  <li>Automated policy enforcement &amp; owner governance</li>
                </ul>
              </div>
            </div>
            <div className="m365-ag-drawer-footer">
              <button
                type="button"
                className="m365-ag-btn m365-ag-btn--primary"
                onClick={() => {
                  setTrialDrawerOpen(false);
                  navigate('/billing/purchase');
                }}
              >
                View Agent 365 offers
              </button>
              <button type="button" className="m365-ag-btn" onClick={() => setTrialDrawerOpen(false)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Connected Platforms Drawer */}
      {connectedDrawerOpen && (
        <div
          className="m365-ag-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConnectedDrawerOpen(false);
          }}
        >
          <aside className="m365-ag-drawer" role="dialog" aria-modal="true" aria-label="Connected platforms">
            <div className="m365-ag-drawer-header">
              <h2 className="m365-ag-drawer-title">Connected platforms</h2>
              <button type="button" className="m365-ag-drawer-close" aria-label="Close" onClick={() => setConnectedDrawerOpen(false)}>
                ×
              </button>
            </div>
            <div className="m365-ag-drawer-body">
              <p className="m365-ag-card-cap" style={{ fontSize: 13, color: '#424242' }}>
                Connect external agent platforms such as Azure AI Foundry, ServiceNow, and
                Salesforce Agentforce to automatically discover and govern agents in one registry.
              </p>
              <div className="m365-ag-empty" style={{ padding: '48px 16px' }}>
                <h3>0 platforms connected</h3>
                <p>No external agent platforms are currently connected to Halal Food Foundation.</p>
              </div>
            </div>
            <div className="m365-ag-drawer-footer">
              <button
                type="button"
                className="m365-ag-btn m365-ag-btn--primary"
                onClick={() => {
                  setConnectedDrawerOpen(false);
                  setToast('Platform connection wizard opened.');
                }}
              >
                Connect a platform
              </button>
              <button type="button" className="m365-ag-btn" onClick={() => setConnectedDrawerOpen(false)}>
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
