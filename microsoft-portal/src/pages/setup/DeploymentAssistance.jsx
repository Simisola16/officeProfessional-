import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  loadDeploymentRequests,
  saveDeploymentRequests,
  createDeploymentRequestRecord,
} from '../../utils/setupStore';
import './Setup.css';

export default function DeploymentAssistance() {
  const [requests, setRequests] = useState(() => loadDeploymentRequests());
  const [requestDrawerOpen, setRequestDrawerOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Form state
  const [topic, setTopic] = useState('');
  const [workload, setWorkload] = useState('Microsoft 365 Copilot & Agents');
  const [contactEmail, setContactEmail] = useState('muhayad@halalfood2021.onmicrosoft.com');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    const rec = createDeploymentRequestRecord({ topic, workload, contactEmail, notes });
    const next = [rec, ...requests];
    setRequests(next);
    saveDeploymentRequests(next);
    setTopic('');
    setNotes('');
    setRequestDrawerOpen(false);
    setToast(`Deployment assistance request ${rec.id} submitted.`);
  };

  return (
    <div className="m365-setup-page">
      <div className="m365-setup-top-row">
        <nav className="m365-setup-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard">Home</Link>
          <span>&rsaquo;</span>
          <span>Deployment assistance</span>
        </nav>
      </div>

      <h1 className="m365-setup-title">Deployment assistance</h1>
      <p className="m365-setup-subtitle">
        Get remote engineering guidance from Microsoft FastTrack specialists, certified Microsoft Solutions Partners, and interactive workshops to accelerate your Microsoft 365 and Copilot rollout.
      </p>

      {toast && (
        <div className="m365-setup-toast" role="status">
          <span>{toast}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}>
            &times;
          </button>
        </div>
      )}

      {/* FastTrack Hero */}
      <section className="m365-setup-hero-card" aria-label="Microsoft FastTrack">
        <div>
          <h2>Microsoft FastTrack for Microsoft 365</h2>
          <p>
            Work directly with Microsoft engineers at no additional cost with eligible subscriptions to envision, onboard, and drive user adoption across Microsoft 365, Copilot, Exchange, Teams, and Intune.
          </p>
        </div>
        <button
          type="button"
          className="m365-setup-btn-primary"
          onClick={() => setRequestDrawerOpen(true)}
        >
          Request assistance
        </button>
      </section>

      {/* 3 Guidance Option Cards */}
      <div className="m365-setup-card-grid m365-setup-card-grid--three" style={{ marginBottom: 28 }}>
        <article className="m365-setup-guide-card">
          <div>
            <h3 className="m365-setup-guide-title">Microsoft FastTrack Specialists</h3>
            <p className="m365-setup-guide-desc">
              Remote architecture and deployment guidance for Microsoft 365 Copilot, Exchange Online, SharePoint, Teams, Microsoft Entra, and Intune.
            </p>
          </div>
          <button
            type="button"
            className="m365-setup-btn-secondary"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => setRequestDrawerOpen(true)}
          >
            Submit request
          </button>
        </article>

        <article className="m365-setup-guide-card">
          <div>
            <h3 className="m365-setup-guide-title">Find a Microsoft Partner</h3>
            <p className="m365-setup-guide-desc">
              Connect with certified Microsoft Solutions Partners for hands-on tenant migrations, custom agent builds, and managed IT operations.
            </p>
          </div>
          <a
            className="m365-setup-btn-secondary"
            style={{ alignSelf: 'flex-start' }}
            href="https://appsource.microsoft.com/marketplace/partner-dir"
            target="_blank"
            rel="noreferrer"
          >
            Browse partner directory
          </a>
        </article>

        <article className="m365-setup-guide-card">
          <div>
            <h3 className="m365-setup-guide-title">Microsoft Digital Accelerators</h3>
            <p className="m365-setup-guide-desc">
              Join live architect-led sessions to scale Copilot, govern Agent 365 deployments, and optimize security baselines.
            </p>
          </div>
          <a
            className="m365-setup-btn-secondary"
            style={{ alignSelf: 'flex-start' }}
            href="https://www.microsoft.com/en-us/fasttrack"
            target="_blank"
            rel="noreferrer"
          >
            Explore FastTrack
          </a>
        </article>
      </div>

      {/* Assistance Requests Table */}
      <h2 className="m365-setup-h2">Your assistance requests</h2>
      <div className="m365-setup-table-wrap">
        <table className="m365-setup-table">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Topic</th>
              <th>Workload</th>
              <th>Contact email</th>
              <th>Status</th>
              <th>Submitted on</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id}>
                <td>
                  <strong>{req.id}</strong>
                </td>
                <td>{req.topic}</td>
                <td>{req.workload}</td>
                <td style={{ color: '#616161' }}>{req.contactEmail}</td>
                <td>
                  <span className="m365-setup-badge in-progress">{req.status}</span>
                </td>
                <td style={{ color: '#616161' }}>{req.createdOn}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {requests.length === 0 && (
          <div style={{ textAlign: 'center', padding: '44px 20px', borderBottom: '1px solid #edebe9' }}>
            <strong style={{ fontSize: 15 }}>No deployment assistance requests yet</strong>
            <p style={{ margin: '6px 0 0 0', fontSize: 13.5, color: '#616161' }}>
              Select &quot;Request assistance&quot; above to schedule guidance with Microsoft FastTrack.
            </p>
          </div>
        )}
      </div>

      {/* Request Assistance Drawer */}
      {requestDrawerOpen && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setRequestDrawerOpen(false)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label="Request deployment assistance">
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">Request deployment assistance</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setRequestDrawerOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-setup-drawer-body">
                <div className="m365-setup-field">
                  <label htmlFor="ft-topic">Request summary *</label>
                  <input
                    id="ft-topic"
                    name="ftTopic"
                    type="text"
                    required
                    placeholder="e.g., Copilot & Agent 365 governance onboarding"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>
                <div className="m365-setup-field">
                  <label htmlFor="ft-workload">Primary workload</label>
                  <select
                    id="ft-workload"
                    name="ftWorkload"
                    value={workload}
                    onChange={(e) => setWorkload(e.target.value)}
                  >
                    <option value="Microsoft 365 Copilot & Agents">Microsoft 365 Copilot &amp; Agents</option>
                    <option value="Exchange Online & Email Migration">Exchange Online &amp; Email Migration</option>
                    <option value="Microsoft Teams & SharePoint">Microsoft Teams &amp; SharePoint</option>
                    <option value="Microsoft Intune & Windows Autopilot">Microsoft Intune &amp; Windows Autopilot</option>
                    <option value="Security & Microsoft Purview">Security &amp; Microsoft Purview</option>
                  </select>
                </div>
                <div className="m365-setup-field">
                  <label htmlFor="ft-email">Contact email</label>
                  <input
                    id="ft-email"
                    name="ftEmail"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>
                <div className="m365-setup-field">
                  <label htmlFor="ft-notes">Additional details</label>
                  <textarea
                    id="ft-notes"
                    name="ftNotes"
                    rows={4}
                    placeholder="Share target timelines, user count, or questions for Microsoft FastTrack."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
              <div className="m365-setup-drawer-footer">
                <button type="submit" className="m365-setup-btn-primary">
                  Submit request
                </button>
                <button
                  type="button"
                  className="m365-setup-btn-secondary"
                  onClick={() => setRequestDrawerOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}
    </div>
  );
}
