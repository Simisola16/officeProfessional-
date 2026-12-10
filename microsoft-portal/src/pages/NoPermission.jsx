import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notifyPresenceLogout } from '../utils/presence';
import './NoPermission.css';

function generateCorrelationId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function NoPermission({ email }) {
  const navigate = useNavigate();
  const [correlationId] = useState(() => generateCorrelationId());

  const handleSignOutAndSwitch = () => {
    notifyPresenceLogout();
    localStorage.removeItem('ms_admin_auth');
    navigate('/login', { replace: true });
  };

  return (
    <div className="ms-noperm-page">
      <div className="ms-noperm-container">
        <div className="ms-noperm-illustration" aria-hidden="true">
          <svg width="210" height="170" viewBox="0 0 210 170" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Subtle isometric grid base */}
            <polygon points="105,82 176,118 105,154 34,118" fill="#f3f8fc" stroke="#d9e8f5" strokeWidth="1" />
            <polygon points="105,92 162,121 105,150 48,121" fill="none" stroke="#dbeaf7" strokeWidth="1" />
            <polygon points="105,102 148,124 105,146 62,124" fill="none" stroke="#e3eef8" strokeWidth="1" />

            {/* Isometric Monitor Stand */}
            <polygon points="104,112 118,119 102,127 88,120" fill="#a8b0b8" />
            <polygon points="108,96 116,100 116,118 108,114" fill="#c8cfd6" />

            {/* Isometric Monitor Back & Screen */}
            <polygon points="62,22 152,66 152,120 62,76" fill="#cfd6dd" />
            <polygon points="66,24 150,65 150,117 66,76" fill="#edf1f5" />
            <polygon points="71,32 145,68 145,110 71,74" fill="#e2e8ee" />

            {/* Blue Padlock centered on screen */}
            <path
              d="M99 58 V49 C99 44 104 42 109 44.5 C114 47 117 51 117 56 V66"
              stroke="#5c88b8"
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M93 58 L121 71.5 C122.2 72.1 123 73.3 123 74.6 V92 C123 93.4 121.6 94.3 120.3 93.7 L92.3 80.2 C91.1 79.6 90.3 78.4 90.3 77.1 V59.7 C90.3 58.3 91.7 57.4 93 58 Z"
              fill="#0078d4"
            />
            <polygon points="93,58 107,64.8 107,87.2 92.3,80.2" fill="#2b88d8" opacity="0.55" />
            <circle cx="107" cy="75" r="2.7" fill="#003b6f" />
            <rect x="105.7" y="76.5" width="2.6" height="5.5" rx="1" fill="#003b6f" />

            {/* Foreground User Avatar (Teal body + Gray head) */}
            <circle cx="52" cy="108" r="10.5" fill="#d9dfe5" />
            <path
              d="M34 139 C34 127 42 120 52 120 C62 120 70 127 70 139 C70 143 62 147 52 147 C42 147 34 143 34 139 Z"
              fill="#19d3c5"
            />
          </svg>
        </div>

        <h1 className="ms-noperm-title">Switch to an account that has permission</h1>

        <p className="ms-noperm-desc">
          Your account ({email}) doesn&rsquo;t have permission to view or manage this page in the Microsoft 365 Admin center
        </p>

        <p className="ms-noperm-line">
          <a
            href="https://learn.microsoft.com/microsoft-365/admin/add-users/about-admin-roles"
            target="_blank"
            rel="noopener noreferrer"
            className="ms-noperm-link"
          >
            Learn more about admin roles
          </a>
        </p>

        <p className="ms-noperm-line">
          Trying to manage your Azure environment?{' '}
          <a
            href="https://portal.azure.com"
            target="_blank"
            rel="noopener noreferrer"
            className="ms-noperm-link"
          >
            Go to the Azure portal
          </a>
        </p>

        <p className="ms-noperm-line">
          Were you recently given admin access?{' '}
          <button
            type="button"
            className="ms-noperm-link"
            onClick={handleSignOutAndSwitch}
          >
            Sign in again
          </button>{' '}
          to apply the changes.
        </p>

        <p className="ms-noperm-corr">Correlation ID: {correlationId}</p>

        <button
          type="button"
          className="ms-noperm-btn"
          onClick={handleSignOutAndSwitch}
        >
          Sign out &amp; switch
        </button>
      </div>
    </div>
  );
}
