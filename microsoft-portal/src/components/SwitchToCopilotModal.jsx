import { useEffect } from 'react';

export default function SwitchToCopilotModal({ isOpen, loading, message, onClose }) {
  useEffect(() => {
    if (!isOpen || loading) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.42)',
        zIndex: 1300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Switch to Copilot"
        style={{
          width: '100%',
          maxWidth: 440,
          background: '#ffffff',
          borderRadius: 6,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.22)',
          padding: '24px 24px 20px',
          fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#201f1e' }}>
            Switch to Copilot
          </h2>
          {!loading && (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#605e5c',
                fontSize: 20,
                lineHeight: 1,
                padding: '2px 6px',
              }}
            >
              ×
            </button>
          )}
        </div>

        {loading ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              padding: '20px 8px 14px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                border: '3px solid #deecf9',
                borderTopColor: '#0f6cbd',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <div style={{ fontSize: 14, fontWeight: 600, color: '#201f1e' }}>
              Processing your request...
            </div>
            <div style={{ fontSize: 13, color: '#605e5c' }}>
              Submitting your request to switch to Microsoft 365 Copilot. Please wait.
            </div>
          </div>
        ) : (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '12px 14px',
                background: '#eff6fc',
                border: '1px solid #c7e0f4',
                borderRadius: 4,
                marginBottom: 18,
                fontSize: 13,
                lineHeight: 1.5,
                color: '#201f1e',
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="#0f6cbd"
                strokeWidth="1.4"
                style={{ flexShrink: 0, marginTop: 2 }}
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="6.5" />
                <line x1="8" y1="7.2" x2="8" y2="11.2" strokeLinecap="round" />
                <circle cx="8" cy="4.9" r="0.7" fill="#0f6cbd" stroke="none" />
              </svg>
              <span>
                {message ||
                  'Your request has been sent. It will take several hours to reflect.'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: '#0f6cbd',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 4,
                  padding: '7px 18px',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
