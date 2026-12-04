import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MIGRATION_WORKLOADS } from '../../utils/setupStore';
import './Setup.css';

export default function MigrationResources() {
  const navigate = useNavigate();
  const [selectedWorkload, setSelectedWorkload] = useState(null);
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false);

  return (
    <div className="m365-setup-page">
      <div className="m365-setup-top-row">
        <nav className="m365-setup-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard">Home</Link>
          <span>&rsaquo;</span>
          <span>Migration resources</span>
        </nav>
      </div>

      <h1 className="m365-setup-title">Migrate to the cloud with confidence</h1>
      <p className="m365-setup-subtitle">
        Move your organization&apos;s email, files, SharePoint sites, and team chats into Microsoft 365 using built-in migration tools and step-by-step guidance.
      </p>

      {/* Live Featured Hero Card */}
      <section className="m365-setup-hero-card" aria-label="Self-service migration and import tools">
        <div>
          <h2>Self-service migration and import tools</h2>
          <p>
            Use Microsoft 365 Migration Manager, Exchange migration batches, and Purview PST import to transfer data securely from Google Workspace, Box, Dropbox, IMAP, or on-premises file shares.
          </p>
        </div>
        <button
          type="button"
          className="m365-setup-btn-primary"
          onClick={() => setToolsDrawerOpen(true)}
        >
          Explore migration &amp; imports tools
        </button>
      </section>

      {/* Migration Workload Cards */}
      <h2 className="m365-setup-h2">Migration guides by workload</h2>
      <p className="m365-setup-subtitle">
        Choose the data source you want to move into Halal Food Foundation&apos;s Microsoft 365 tenant.
      </p>

      <div className="m365-setup-card-grid">
        {MIGRATION_WORKLOADS.map((wl) => (
          <article key={wl.id} className="m365-setup-guide-card">
            <div>
              <div className="m365-setup-guide-head">
                <h3 className="m365-setup-guide-title">{wl.title}</h3>
                <span className="m365-setup-badge in-progress">{wl.category}</span>
              </div>
              <p className="m365-setup-guide-desc">{wl.description}</p>
              <p style={{ margin: '10px 0 0 0', fontSize: 12.5, color: '#616161' }}>
                <strong>Supported sources:</strong> {wl.sources}
              </p>
            </div>
            <div className="m365-setup-guide-foot">
              <button
                type="button"
                className="m365-setup-btn-primary"
                onClick={() => setSelectedWorkload(wl)}
              >
                Get started
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Workload Guide Drawer */}
      {selectedWorkload && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setSelectedWorkload(null)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label={selectedWorkload.title}>
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">{selectedWorkload.title}</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setSelectedWorkload(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-setup-drawer-body">
              <span className="m365-setup-badge in-progress" style={{ alignSelf: 'flex-start' }}>
                {selectedWorkload.category}
              </span>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#424242' }}>
                {selectedWorkload.description}
              </p>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Recommended migration steps</div>
              <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, color: '#242424' }}>
                {selectedWorkload.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <div className="m365-setup-drawer-footer">
              <button
                type="button"
                className="m365-setup-btn-primary"
                onClick={() => {
                  setSelectedWorkload(null);
                  navigate('/setup/deployment');
                }}
              >
                Request FastTrack help
              </button>
              <button
                type="button"
                className="m365-setup-btn-secondary"
                onClick={() => setSelectedWorkload(null)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Self-service Tools Hub Drawer */}
      {toolsDrawerOpen && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setToolsDrawerOpen(false)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label="Migration and import tools">
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">Migration &amp; import tools</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setToolsDrawerOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="m365-setup-drawer-body">
              <div className="m365-setup-guide-card">
                <strong>SharePoint Migration Manager</strong>
                <p className="m365-setup-guide-desc">
                  Migrate file shares, Box, Dropbox, Google Drive, and Egnyte centrally from SharePoint admin center.
                </p>
              </div>
              <div className="m365-setup-guide-card">
                <strong>Exchange Online Migration Batches</strong>
                <p className="m365-setup-guide-desc">
                  Move mailboxes from Google Workspace, IMAP servers, or on-premises Exchange Server with zero email loss.
                </p>
              </div>
              <div className="m365-setup-guide-card">
                <strong>SharePoint Migration Tool (SPMT)</strong>
                <p className="m365-setup-guide-desc">
                  Free desktop utility for migrating SharePoint Server 2010/2013/2016/2019 sites and local folders.
                </p>
              </div>
            </div>
            <div className="m365-setup-drawer-footer">
              <button
                type="button"
                className="m365-setup-btn-secondary"
                onClick={() => setToolsDrawerOpen(false)}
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
