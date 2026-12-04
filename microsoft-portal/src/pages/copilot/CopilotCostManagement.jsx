import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Copilot.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const PERM_ILLUSTRATION =
  '/ms-portal/images/copilot/cost-management-hero.svg';

const COST_FEATURE_CARDS = [
  {
    id: 'code',
    title: 'Copilot Code',
    desc: 'Copilot Code brings the power of code to everyone. It lets you share what you build while IT stays in control, and it connects to the developer tools you already use as your projects grow.',
    link: 'https://aka.ms/copilot-code-docs',
    artBg: 'linear-gradient(145deg, #f5f5f5 0%, #ebebeb 100%)',
  },
  {
    id: 'cowork',
    title: 'Copilot Cowork',
    desc: 'Designed for delegating long-running, complex tasks--enterprise-ready and grounded in your work data across Work IQ, Fabric, and Dynamics 365.',
    link: 'https://learn.microsoft.com/en-us/microsoft-365/copilot/cowork/',
    artBg: 'linear-gradient(145deg, #f9fafb 0%, #f1f5f9 100%)',
  },
  {
    id: 'workiq',
    title: 'Work IQ API',
    desc: 'Work IQ API is a workplace intelligence layer that continuously transforms signals from across Microsoft 365 and business systems into a platform purpose-built for agentic use.',
    link: 'https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/api-overview',
    artBg: 'linear-gradient(145deg, #faf7ff 0%, #f1f5ff 100%)',
  },
  {
    id: 'runtime',
    title: 'Copilot Managed Runtime',
    desc: 'An enterprise-grade platform to run code within your Microsoft 365 tenant, with consistent IT governance, built-in app sharing, and live data connections.',
    link: 'https://aka.ms/CopilotManagedRuntime-LearnDocs',
    artBg: 'linear-gradient(145deg, #fff8f3 0%, #f7f3ff 100%)',
  },
];

const PAYG_SERVICES = [
  { id: 'svc-1', name: 'Copilot Chat', policy: 'None', connectedTo: 'None', color: '#0f6cbd' },
  { id: 'svc-2', name: 'SharePoint agents', policy: 'None', connectedTo: 'None', color: '#038387' },
  { id: 'svc-3', name: 'Windows 365 for Agents', policy: 'None', connectedTo: 'None', color: '#0078d4' },
];

function FeatureIllustration({ id }) {
  if (id === 'code') {
    return (
      <svg width="160" height="106" viewBox="0 0 160 106" fill="none" aria-hidden="true">
        <rect x="10" y="10" width="140" height="86" rx="8" fill="#18181b" />
        <circle cx="24" cy="22" r="3" fill="#ef4444" />
        <circle cx="34" cy="22" r="3" fill="#f59e0b" />
        <circle cx="44" cy="22" r="3" fill="#22c55e" />
        <rect x="24" y="36" width="62" height="5" rx="2.5" fill="#60a5fa" />
        <rect x="34" y="47" width="84" height="4" rx="2" fill="#a78bfa" />
        <rect x="34" y="57" width="70" height="4" rx="2" fill="#34d399" />
        <rect x="24" y="68" width="96" height="4" rx="2" fill="#94a3b8" opacity="0.6" />
        <rect x="24" y="79" width="46" height="6" rx="3" fill="#0f6cbd" />
      </svg>
    );
  }
  if (id === 'cowork') {
    return (
      <svg width="160" height="106" viewBox="0 0 160 106" fill="none" aria-hidden="true">
        <rect x="14" y="10" width="132" height="86" rx="8" fill="#ffffff" stroke="#e5e7eb" />
        <circle cx="80" cy="53" r="24" stroke="#e0e7ff" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="80" cy="53" r="10" fill="#6366f1" />
        <circle cx="80" cy="29" r="5" fill="#0f6cbd" />
        <circle cx="104" cy="53" r="5" fill="#ec4899" />
        <circle cx="80" cy="77" r="5" fill="#10b981" />
        <circle cx="56" cy="53" r="5" fill="#f59e0b" />
      </svg>
    );
  }
  if (id === 'workiq') {
    return (
      <svg width="160" height="106" viewBox="0 0 160 106" fill="none" aria-hidden="true">
        <rect x="14" y="12" width="132" height="82" rx="8" fill="#ffffff" stroke="#e5e7eb" />
        <rect x="26" y="24" width="68" height="8" rx="4" fill="#c7d2fe" />
        <rect x="26" y="38" width="104" height="6" rx="3" fill="#e5e7eb" />
        <rect x="26" y="52" width="44" height="28" rx="6" fill="#eff6ff" stroke="#bfdbfe" />
        <rect x="78" y="52" width="56" height="28" rx="6" fill="#faf5ff" stroke="#e9d5ff" />
        <circle cx="48" cy="66" r="6" fill="#0f6cbd" />
        <circle cx="106" cy="66" r="6" fill="#9333ea" />
      </svg>
    );
  }
  return (
    <svg width="160" height="106" viewBox="0 0 160 106" fill="none" aria-hidden="true">
      <rect x="14" y="12" width="132" height="82" rx="8" fill="#ffffff" stroke="#e5e7eb" />
      <rect x="24" y="24" width="112" height="16" rx="4" fill="#f8fafc" stroke="#e2e8f0" />
      <circle cx="34" cy="32" r="4" fill="#10b981" />
      <rect x="44" y="30" width="54" height="4" rx="2" fill="#94a3b8" />
      <rect x="24" y="48" width="52" height="34" rx="5" fill="#fff7ed" stroke="#fed7aa" />
      <rect x="84" y="48" width="52" height="34" rx="5" fill="#f0f9ff" stroke="#bae6fd" />
    </svg>
  );
}

export default function CopilotCostManagement() {
  const navigate = useNavigate();

  const [view, setView] = useState('cost'); // 'cost' | 'classic'
  const [classicTab, setClassicTab] = useState('Pay-as-you-go services');
  const [getStartedOpen, setGetStartedOpen] = useState(false);
  const [azureSub, setAzureSub] = useState('Halal Food Authority - Production');
  const [monthlyCap, setMonthlyCap] = useState('500');
  const [toast, setToast] = useState('');
  const [copilotImgError, setCopilotImgError] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') setGetStartedOpen(false);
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
    <div className="m365-cp-page">
      {/* Floating top-right Copilot pill */}
      <div className="m365-cp-float-btn-wrap">
        <button
          type="button"
          className="m365-cp-float-btn"
          title="Copilot"
          aria-label="Copilot"
          onClick={() => setToast('Monitor Copilot Credits and configure pay-as-you-go billing policies.')}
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

      {/* ================= VIEW 1: COST MANAGEMENT (DEFAULT) ================= */}
      {view === 'cost' && (
        <>
          <nav className="m365-cp-breadcrumb" aria-label="Breadcrumb">
            <a
              href="/ms-portal/dashboard"
              className="m365-cp-crumb-link"
              onClick={(e) => {
                e.preventDefault();
                navigate('/dashboard');
              }}
            >
              Home
            </a>
            <span className="m365-cp-crumb-sep" aria-hidden="true">›</span>
            <a
              href="/ms-portal/copilot/overview"
              className="m365-cp-crumb-link"
              onClick={(e) => {
                e.preventDefault();
                navigate('/copilot/overview');
              }}
            >
              Copilot
            </a>
            <span className="m365-cp-crumb-sep" aria-hidden="true">›</span>
            <span className="m365-cp-crumb-current">Cost management</span>
          </nav>

          <h1 className="m365-cp-h1">Cost management</h1>
          <p className="m365-cp-subtitle">
            Monitor credit usage, configure spending policies, and manage who can spend Copilot
            Credits. Cost management applies only to agents and services that support usage-based
            billing.{' '}
            <a
              href="https://go.microsoft.com/fwlink/?LinkId=2368212"
              target="_blank"
              rel="noreferrer"
              className="m365-cp-link"
            >
              Learn more ↗
            </a>
          </p>

          {toast && (
            <div className="m365-cp-toast" role="status">
              <span>{toast}</span>
              <button type="button" className="m365-cp-toast-close" aria-label="Dismiss" onClick={() => setToast('')}>
                ×
              </button>
            </div>
          )}

          {/* Classic Billing & usage Info Banner */}
          <div className="m365-cp-info-strip">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
              <circle cx="10" cy="10" r="8" />
              <line x1="10" y1="9" x2="10" y2="14" />
              <circle cx="10" cy="6.5" r="0.8" fill="#616161" />
            </svg>
            <span>
              Manage other pay-as-you-go services in classic{' '}
              <button
                type="button"
                className="m365-cp-link"
                onClick={() => {
                  setView('classic');
                  setClassicTab('Pay-as-you-go services');
                }}
              >
                Billing &amp; usage
              </button>
              .
            </span>
          </div>

          {/* Centered CTA Hero */}
          <div className="m365-cp-cost-hero">
            <h2>Unlock AI experiences enabled by usage-based billing</h2>
            <button
              type="button"
              className="m365-cp-btn m365-cp-btn--primary"
              style={{ minWidth: 112 }}
              onClick={() => setGetStartedOpen(true)}
            >
              Get started
            </button>
          </div>

          {/* 4 Feature / Service Cards */}
          <div className="m365-cp-grid-4">
            {COST_FEATURE_CARDS.map((card) => (
              <article key={card.id} className="m365-cp-cost-card">
                <div className="m365-cp-cost-art" style={{ background: card.artBg }}>
                  <FeatureIllustration id={card.id} />
                </div>
                <div className="m365-cp-cost-card-body">
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                  <a
                    href={card.link}
                    target="_blank"
                    rel="noreferrer"
                    className="m365-cp-link"
                    style={{ fontSize: 13 }}
                  >
                    Learn more ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* ================= VIEW 2: CLASSIC BILLING & USAGE (3 TABS) ================= */}
      {view === 'classic' && (
        <>
          <nav className="m365-cp-breadcrumb" aria-label="Breadcrumb">
            <a
              href="/ms-portal/dashboard"
              className="m365-cp-crumb-link"
              onClick={(e) => {
                e.preventDefault();
                navigate('/dashboard');
              }}
            >
              Home
            </a>
            <span className="m365-cp-crumb-sep" aria-hidden="true">›</span>
            <span className="m365-cp-crumb-current">Billing &amp; usage</span>
          </nav>

          <h1 className="m365-cp-h1">Billing &amp; usage</h1>
          <p className="m365-cp-subtitle">
            Set up pay-as-you-go billing by connecting apps and services to billing policies. View
            usage insights and costs for pay-as-you-go billing.{' '}
            <a
              href="https://learn.microsoft.com/en-us/microsoft-365/copilot/pay-as-you-go/overview"
              target="_blank"
              rel="noreferrer"
              className="m365-cp-link"
            >
              Learn more about pay-as-you-go billing
            </a>
          </p>

          <div className="m365-cp-info-strip">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="#616161" strokeWidth="1.6">
              <circle cx="10" cy="10" r="8" />
              <line x1="10" y1="9" x2="10" y2="14" />
              <circle cx="10" cy="6.5" r="0.8" fill="#616161" />
            </svg>
            <span>
              To manage <strong>Copilot Cowork</strong> and <strong>Work IQ API</strong> billing,
              navigate to{' '}
              <button type="button" className="m365-cp-link" onClick={() => setView('cost')}>
                Copilot cost management
              </button>
              .
            </span>
          </div>

          <div className="m365-cp-tabs" role="tablist">
            {['Billing policies', 'Pay-as-you-go services', 'High-usage users'].map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={classicTab === tab}
                className={`m365-cp-tab${classicTab === tab ? ' is-active' : ''}`}
                onClick={() => setClassicTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {classicTab === 'Billing policies' && (
            <>
              <div className="m365-cp-cmdbar">
                <div className="m365-cp-cmd-left">
                  <button type="button" className="m365-cp-cmd-btn" disabled>
                    <span>+ Add a billing policy</span>
                  </button>
                </div>
              </div>
              <div className="m365-cp-table-wrap">
                <table className="m365-cp-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Users</th>
                      <th>Services</th>
                      <th>Budget used</th>
                    </tr>
                  </thead>
                </table>
              </div>
              <div className="m365-cp-empty-center">
                <img src={PERM_ILLUSTRATION} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                <h4>You don&apos;t have the necessary permissions</h4>
                <p>
                  To create a billing policy, you must have the Owner or Contributor role for an
                  Azure subscription or permission to create a new Azure subscription.
                </p>
                <a
                  href="https://learn.microsoft.com/en-us/microsoft-365/copilot/pay-as-you-go/overview"
                  target="_blank"
                  rel="noreferrer"
                  className="m365-cp-link"
                >
                  Learn how to set up pay-as-you-go billing
                </a>
              </div>
            </>
          )}

          {classicTab === 'Pay-as-you-go services' && (
            <>
              <div className="m365-cp-cmdbar">
                <div className="m365-cp-cmd-left">
                  <button
                    type="button"
                    className="m365-cp-cmd-btn"
                    onClick={() => setView('cost')}
                  >
                    <span className="m365-cp-cmd-icon">📊</span>
                    <span>View cost management</span>
                  </button>
                  <button
                    type="button"
                    className="m365-cp-cmd-btn"
                    onClick={() => setClassicTab('Billing policies')}
                  >
                    <span className="m365-cp-cmd-icon">⚙</span>
                    <span>Manage billing policies</span>
                  </button>
                </div>
              </div>
              <div className="m365-cp-table-wrap">
                <table className="m365-cp-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Billing policy</th>
                      <th>Connected to</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PAYG_SERVICES.map((svc) => (
                      <tr key={svc.id}>
                        <td>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                            <span
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: 5,
                                backgroundColor: svc.color,
                                color: '#ffffff',
                                fontSize: 11,
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {svc.name[0]}
                            </span>
                            <span style={{ fontWeight: 500 }}>{svc.name}</span>
                          </div>
                        </td>
                        <td style={{ color: '#616161' }}>{svc.policy}</td>
                        <td style={{ color: '#616161' }}>{svc.connectedTo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {classicTab === 'High-usage users' && (
            <>
              <p className="m365-cp-subtitle">
                These users have used at least 2,000 credits in the last 30 days, nearing or
                exceeding the cost of a Copilot license. Select a user to assign them a license
                with unlimited credits. You must be a billing account owner or contributor to
                purchase licenses.
              </p>
              <div className="m365-cp-empty-center">
                <h4>Connect a billing policy</h4>
                <p>To view high usage users, first connect at least one Copilot billing policy.</p>
              </div>
            </>
          )}
        </>
      )}

      {/* Get Started Setup Drawer */}
      {getStartedOpen && (
        <div
          className="m365-cp-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGetStartedOpen(false);
          }}
        >
          <aside className="m365-cp-drawer" role="dialog" aria-modal="true" aria-label="Set up usage-based billing">
            <div className="m365-cp-drawer-header">
              <h2 className="m365-cp-drawer-title">Set up usage-based billing</h2>
              <button type="button" className="m365-cp-drawer-close" aria-label="Close" onClick={() => setGetStartedOpen(false)}>
                ×
              </button>
            </div>
            <div className="m365-cp-drawer-body">
              <p className="m365-cp-card-desc">
                Connect an Azure subscription to enable Copilot Credits for Copilot Code, Copilot
                Cowork, Work IQ API, and Copilot Managed Runtime.
              </p>
              <div className="m365-cp-form">
                <div className="m365-cp-field">
                  <label htmlFor="cm-sub">Azure subscription</label>
                  <input
                    id="cm-sub"
                    type="text"
                    value={azureSub}
                    onChange={(e) => setAzureSub(e.target.value)}
                  />
                </div>
                <div className="m365-cp-field">
                  <label htmlFor="cm-cap">Monthly credit spending cap (£)</label>
                  <input
                    id="cm-cap"
                    type="number"
                    min="0"
                    value={monthlyCap}
                    onChange={(e) => setMonthlyCap(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="m365-cp-drawer-footer">
              <button
                type="button"
                className="m365-cp-btn m365-cp-btn--primary"
                onClick={() => {
                  setGetStartedOpen(false);
                  setToast(`Usage-based billing policy saved (£${monthlyCap || '0'}/month cap).`);
                }}
              >
                Enable billing policy
              </button>
              <button type="button" className="m365-cp-btn" onClick={() => setGetStartedOpen(false)}>
                Cancel
              </button>
            </div>
          </aside>
        </div>
      )}

    </div>
  );
}
