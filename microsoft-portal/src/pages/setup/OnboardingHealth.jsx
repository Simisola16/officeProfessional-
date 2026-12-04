import { useState, Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ONBOARDING_HEALTH_ENTERPRISE,
  ONBOARDING_HEALTH_BUSINESS,
} from '../../utils/setupStore';
import './Setup.css';

export default function OnboardingHealth() {
  const navigate = useNavigate();
  const [planTab, setPlanTab] = useState('enterprise');
  const [expandedIds, setExpandedIds] = useState({ 'oh-e3': true });
  const [trialModal, setTrialModal] = useState(null);

  const rows =
    planTab === 'enterprise' ? ONBOARDING_HEALTH_ENTERPRISE : ONBOARDING_HEALTH_BUSINESS;

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="m365-setup-page">
      <div className="m365-setup-top-row">
        <nav className="m365-setup-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard">Home</Link>
          <span>&rsaquo;</span>
          <span>Onboarding health</span>
        </nav>
      </div>

      <h1 className="m365-setup-title">Onboarding health</h1>
      <p className="m365-setup-subtitle">
        Gain a clear view of your tenant&apos;s health, configuration status, and optimization opportunities. Use actionable insights to accelerate deployment and maximize value. Select a license to view its onboarding hubs and features.
      </p>

      {/* Enterprise plan / Business plan Tabs */}
      <div className="m365-setup-tabs" role="tablist" aria-label="Onboarding health plan tiers">
        <button
          type="button"
          role="tab"
          aria-selected={planTab === 'enterprise'}
          className={`m365-setup-tab ${planTab === 'enterprise' ? 'active' : ''}`}
          onClick={() => setPlanTab('enterprise')}
        >
          Enterprise plan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={planTab === 'business'}
          className={`m365-setup-tab ${planTab === 'business' ? 'active' : ''}`}
          onClick={() => setPlanTab('business')}
        >
          Business plan
        </button>
      </div>

      {/* Expandable Grouped Table */}
      <div className="m365-setup-table-wrap">
        <table className="m365-setup-table">
          <thead>
            <tr>
              <th style={{ width: 40 }} aria-label="Expand" />
              <th>License / Onboarding hub</th>
              <th title='The current state of the license or feature for a user. "Active" means the license is valid and in use. "Unlicensed" means no license is assigned.'>
                Status
              </th>
              <th title="Provides a link to details about purchasing the license or starting a trial.">
                Purchase/Trial
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((license) => {
              const expanded = Boolean(expandedIds[license.id]);
              return (
                <Fragment key={license.id}>
                  <tr
                    className="parent-row"
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleExpand(license.id)}
                  >
                    <td>
                      <button
                        type="button"
                        className="m365-setup-expand-btn"
                        aria-expanded={expanded}
                        aria-label={`Expand ${license.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpand(license.id);
                        }}
                      >
                        {expanded ? '▾' : '▸'}
                      </button>
                    </td>
                    <td>
                      <strong>
                        {license.name} ({license.hubCount})
                      </strong>
                    </td>
                    <td>
                      <span className="m365-setup-badge not-started">{license.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="m365-setup-btn-secondary"
                        style={{ height: 28, fontSize: 12.5 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTrialModal(license);
                        }}
                      >
                        Purchase/Trial
                      </button>
                    </td>
                  </tr>

                  {expanded &&
                    license.hubs.map((hub) => (
                      <tr key={hub.id} className="child-row">
                        <td />
                        <td>
                          {hub.name} ({hub.featureCount})
                        </td>
                        <td>
                          <span className="m365-setup-badge not-started">{hub.status}</span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="m365-setup-link"
                            style={{ background: 'transparent', border: 0, cursor: 'pointer', fontSize: 13 }}
                            onClick={() => navigate('/setup')}
                          >
                            View setup guides
                          </button>
                        </td>
                      </tr>
                    ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Purchase / Trial Drawer */}
      {trialModal && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setTrialModal(null)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label={trialModal.name}>
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">{trialModal.name}</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setTrialModal(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-setup-drawer-body">
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#424242' }}>
                This tenant does not currently have active seats assigned for <strong>{trialModal.name}</strong>. Start a 30-day free trial or purchase licenses in Billing &gt; Purchase services to unlock onboarding health tracking across all {trialModal.hubCount} onboarding hub(s).
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ fontSize: 13 }}>Included onboarding hubs:</strong>
                {trialModal.hubs.map((h) => (
                  <div
                    key={h.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: '#fafafa',
                      border: '1px solid #edebe9',
                      borderRadius: 6,
                      fontSize: 13,
                    }}
                  >
                    <span>{h.name}</span>
                    <span style={{ color: '#616161' }}>{h.featureCount} features</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="m365-setup-drawer-footer">
              <button
                type="button"
                className="m365-setup-btn-primary"
                onClick={() => {
                  setTrialModal(null);
                  navigate('/billing/purchase');
                }}
              >
                Go to Purchase services
              </button>
              <button
                type="button"
                className="m365-setup-btn-secondary"
                onClick={() => setTrialModal(null)}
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
