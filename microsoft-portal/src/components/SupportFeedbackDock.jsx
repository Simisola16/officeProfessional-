import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API_URL from '../config';
import './SupportFeedbackDock.css';

function formatTime(date = new Date()) {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitialsFromName(name = '') {
  const parts = String(name).trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return 'SA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const INITIAL_WELCOME_MESSAGES = [
  {
    id: 'welcome-1',
    senderType: 'assistant',
    senderName: 'Support Assistant',
    text: "Welcome to Support Assistant! This experience is powered by Copilot Studio. The authoring capabilities in Microsoft 365 are processed by the Copilot Studio Service. I'm checking access for you. This might take a few seconds, please avoid refreshing the page.",
  },
  {
    id: 'welcome-2',
    senderType: 'assistant',
    senderName: 'Support Assistant',
    text: 'How can I help you today to get you the right help and support?',
  },
];

const FEEDBACK_CATEGORIES = [
  { id: 'like', label: 'I like something' },
  { id: 'dislike', label: "I don't like something" },
  { id: 'suggestion', label: 'I have a suggestion' },
];

const CLASSIC_HELP_TOPICS = [
  { title: 'Add users and assign licenses', desc: 'Create new Microsoft 365 accounts and manage product licenses.', route: '/users/active' },
  { title: 'Reset passwords for your organization', desc: 'Set custom or auto-generated passwords for active users.', route: '/users/active' },
  { title: 'Restore recently deleted users', desc: 'Recover deleted accounts within 30 days.', route: '/users/deleted' },
  { title: 'View bills, invoices & subscriptions', desc: 'Download invoices and manage billing accounts.', route: '/billing/bills' },
];

export default function SupportFeedbackDock({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const chatEndRef = useRef(null);

  const [openPanel, setOpenPanel] = useState(null); // null | 'support' | 'feedback'
  const [supportTab, setSupportTab] = useState('assistant'); // 'assistant' | 'requests'
  const [assistantEnabled, setAssistantEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Support Assistant Chat state (live synced with backend)
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [classicSearch, setClassicSearch] = useState('');
  const [welcomeTime] = useState(() => formatTime());
  const [dbMessages, setDbMessages] = useState([]);

  // Service Requests state
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    title: '',
    description: '',
    severity: 'Normal',
    phone: '',
  });
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketBanner, setTicketBanner] = useState('');

  // Give Feedback state
  const [fbCategory, setFbCategory] = useState('like');
  const [fbRating, setFbRating] = useState(0);
  const [fbMessage, setFbMessage] = useState('');
  const [fbCanContact, setFbCanContact] = useState(true);
  const [fbContactEmail, setFbContactEmail] = useState(user?.email || '');
  const [fbIncludeUrl, setFbIncludeUrl] = useState(true);
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbSubmitted, setFbSubmitted] = useState(false);
  const [fbError, setFbError] = useState('');

  const getToken = useCallback(() => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    return auth?.token || '';
  }, []);

  const fetchTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/api/tickets`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        const isSupport = Boolean(user?.isSupportAdmin || user?.role === 'support');
        const userEmail = (user?.email || '').toLowerCase();
        setTickets(
          isSupport
            ? list
            : list.filter((t) => (t.email || '').toLowerCase() === userEmail)
        );
      }
    } catch (err) {
      console.error('Fetch tickets error:', err);
    } finally {
      setLoadingTickets(false);
    }
  }, [getToken, user]);

  useEffect(() => {
    if (openPanel !== 'support' || supportTab !== 'requests') return undefined;
    const t = setTimeout(() => {
      fetchTickets();
    }, 0);
    return () => clearTimeout(t);
  }, [openPanel, supportTab, fetchTickets]);

  const fetchMyChat = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) return;
      const res = await fetch(`${API_URL}/api/support-chat/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDbMessages(Array.isArray(data?.messages) ? data.messages : []);
      }
    } catch (err) {
      console.error('Fetch support chat error:', err);
    }
  }, [getToken]);

  useEffect(() => {
    if (openPanel !== 'support' || supportTab !== 'assistant') return undefined;
    const t = setTimeout(() => {
      fetchMyChat();
    }, 0);
    const interval = setInterval(() => {
      fetchMyChat();
    }, 5000);
    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [openPanel, supportTab, fetchMyChat]);

  const allMessages = [
    ...INITIAL_WELCOME_MESSAGES.map((m) => ({ ...m, time: welcomeTime })),
    ...dbMessages.map((m, idx) => ({
      id: m._id || `msg-${idx}`,
      senderType: m.senderType,
      senderName: m.senderName || (m.senderType === 'user' ? 'You' : 'Support Assistant'),
      text: m.text,
      time: m.createdAt ? formatTime(m.createdAt) : welcomeTime,
    })),
  ];

  useEffect(() => {
    if (openPanel === 'support' && supportTab === 'assistant') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [dbMessages.length, openPanel, supportTab]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenPanel(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const handleSendChat = async (e) => {
    e?.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || sendingChat) return;

    setSendingChat(true);
    setChatInput('');
    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/api/support-chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ text: trimmed }),
      });
      if (res.ok) {
        const updatedChat = await res.json();
        setDbMessages(Array.isArray(updatedChat?.messages) ? updatedChat.messages : []);
      }
    } catch (err) {
      console.error('Send chat error:', err);
    } finally {
      setSendingChat(false);
    }
  };

  const handleDownloadTranscript = () => {
    const lines = allMessages.map(
      (m) =>
        `[${m.time}] ${m.senderType === 'user' ? user?.displayName || 'You' : m.senderName}: ${m.text}`
    );
    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'support-assistant-transcript.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!ticketForm.title.trim() || !ticketForm.description.trim()) return;
    setSubmittingTicket(true);
    setTicketBanner('');

    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: ticketForm.title.trim(),
          description: ticketForm.description.trim(),
          severity: ticketForm.severity,
          email: user?.email || '',
          phone: ticketForm.phone.trim(),
        }),
      });
      if (res.ok) {
        setTicketForm({ title: '', description: '', severity: 'Normal', phone: '' });
        setShowNewTicketForm(false);
        setTicketBanner('Service request created. You can track its progress below.');
        fetchTickets();
      } else {
        setTicketBanner('Failed to create service request. Please try again.');
      }
    } catch {
      setTicketBanner('Network error while creating service request.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setFbError('');
    if (!fbMessage.trim()) {
      setFbError('Please tell us about your experience before submitting.');
      return;
    }

    setFbSubmitting(true);
    try {
      const token = getToken();
      const selectedCatLabel =
        FEEDBACK_CATEGORIES.find((c) => c.id === fbCategory)?.label || 'General feedback';

      const res = await fetch(`${API_URL}/api/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          category: selectedCatLabel,
          rating: fbRating,
          message: fbMessage.trim(),
          canContact: fbCanContact,
          contactEmail: fbContactEmail.trim() || user?.email || '',
          pageUrl: fbIncludeUrl ? location.pathname : '',
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setFbError(err.message || 'Could not submit feedback.');
        return;
      }

      setFbSubmitted(true);
      setFbMessage('');
      setFbRating(0);
    } catch {
      setFbError('Network error submitting feedback.');
    } finally {
      setFbSubmitting(false);
    }
  };

  const filteredTopics = CLASSIC_HELP_TOPICS.filter((t) => {
    const q = classicSearch.trim().toLowerCase();
    if (!q) return true;
    return t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q);
  });

  return (
    <>
      {/* Bottom-Right Docked Launchers */}
      {!openPanel && (
        <div className="ms-sf-dock" aria-label="Help and feedback tools">
          <button
            type="button"
            className="ms-sf-dock-btn ms-sf-dock-btn--support"
            title="Help & support"
            aria-label="Help & support"
            onClick={() => {
              setSupportTab('assistant');
              setOpenPanel('support');
            }}
          >
            <span className="ms-sf-dock-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
                <rect x="2.5" y="13" width="3.5" height="6" rx="1.5" />
                <rect x="18" y="13" width="3.5" height="6" rx="1.5" />
                <path d="M18 19v1a2.5 2.5 0 0 1-2.5 2.5H13" />
              </svg>
            </span>
            <span className="ms-sf-dock-label">Help &amp; support</span>
          </button>

          <button
            type="button"
            className="ms-sf-dock-btn ms-sf-dock-btn--feedback"
            title="Give Feedback"
            aria-label="Give Feedback"
            onClick={() => {
              setFbSubmitted(false);
              setFbError('');
              setFbContactEmail(user?.email || '');
              setOpenPanel('feedback');
            }}
          >
            <span className="ms-sf-dock-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </span>
            <span className="ms-sf-dock-label">Give Feedback</span>
          </button>
        </div>
      )}

      {/* Help & Support Slide-Over Panel */}
      {openPanel === 'support' && (
        <div
          className="ms-sf-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenPanel(null);
          }}
        >
          <aside className="ms-sf-panel" role="dialog" aria-label="Help & support">
            <div className="ms-sf-panel-head">
              <div className="ms-sf-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={supportTab === 'assistant'}
                  className={`ms-sf-tab ${supportTab === 'assistant' ? 'is-active' : ''}`}
                  onClick={() => setSupportTab('assistant')}
                >
                  Support Assistant
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={supportTab === 'requests'}
                  className={`ms-sf-tab ${supportTab === 'requests' ? 'is-active' : ''}`}
                  onClick={() => setSupportTab('requests')}
                >
                  Service request
                </button>
              </div>

              <button
                type="button"
                className="ms-sf-close-btn"
                aria-label="Close"
                title="Close"
                onClick={() => setOpenPanel(null)}
              >
                ×
              </button>
            </div>

            {supportTab === 'assistant' ? (
              <>
                <div className="ms-sf-toggle-bar">
                  <label className="ms-sf-toggle-wrap">
                    <span>Support Assistant</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={assistantEnabled}
                      className={`ms-sf-switch ${assistantEnabled ? 'is-on' : ''}`}
                      onClick={() => setAssistantEnabled((v) => !v)}
                    >
                      <span className="ms-sf-switch-knob" />
                    </button>
                    <span style={{ fontWeight: 400, color: '#605e5c' }}>
                      {assistantEnabled ? 'On' : 'Off'}
                    </span>
                  </label>
                </div>

                {assistantEnabled ? (
                  <>
                    <div className="ms-sf-panel-title-bar">
                      <h2 className="ms-sf-panel-title">Support Assistant</h2>
                    </div>

                    <div className="ms-sf-chat-body" role="feed" aria-label="Chat history">
                      <div className="ms-sf-chat-status">
                        Support Assistant will be with you in a moment
                      </div>

                      {allMessages.map((m) => (
                        <div
                          key={m.id}
                          className={`ms-sf-msg-row ${m.senderType === 'user' ? 'is-user' : ''}`}
                        >
                          <div className="ms-sf-avatar">
                            {m.senderType === 'user'
                              ? user?.initials || 'U'
                              : m.senderType === 'assistant'
                                ? 'SA'
                                : getInitialsFromName(m.senderName)}
                          </div>
                          <div className="ms-sf-msg-col">
                            <div className="ms-sf-msg-meta">
                              {m.senderType === 'user'
                                ? `You - ${m.time}`
                                : `${m.senderName} - ${m.time}`}
                            </div>
                            <div className="ms-sf-bubble">{m.text}</div>
                          </div>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>

                    <div className="ms-sf-conn-bar">
                      <span className="ms-sf-conn-dot" />
                      <span>Connectivity Status: Connected</span>
                    </div>

                    <form className="ms-sf-composer" onSubmit={handleSendChat}>
                      <div className="ms-sf-composer-row">
                        <textarea
                          className="ms-sf-textarea"
                          placeholder="Type your message..."
                          aria-label="Message input box"
                          rows={2}
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendChat();
                            }
                          }}
                        />
                        <button
                          type="submit"
                          className="ms-sf-send-btn"
                          disabled={!chatInput.trim() || sendingChat}
                        >
                          {sendingChat ? 'Sending...' : 'Send'}
                        </button>
                      </div>

                      <div className="ms-sf-composer-tools">
                        <div className="ms-sf-tool-btns">
                          <button
                            type="button"
                            className="ms-sf-tool-btn"
                            onClick={handleDownloadTranscript}
                          >
                            Download chat transcript
                          </button>
                          <button
                            type="button"
                            className="ms-sf-tool-btn"
                            onClick={() => setSoundEnabled((v) => !v)}
                          >
                            {soundEnabled ? 'Turn sound off' : 'Turn sound on'}
                          </button>
                        </div>
                      </div>
                    </form>
                  </>
                ) : (
                  <div className="ms-sf-scroll-body">
                    <h2 className="ms-sf-panel-title">How can we help?</h2>
                    <div className="ms-sf-field">
                      <input
                        type="text"
                        placeholder="Tell us what you need help with"
                        value={classicSearch}
                        onChange={(e) => setClassicSearch(e.target.value)}
                      />
                    </div>
                    {filteredTopics.map((topic) => (
                      <button
                        key={topic.title}
                        type="button"
                        className="ms-sf-help-card"
                        onClick={() => {
                          setOpenPanel(null);
                          navigate(topic.route);
                        }}
                      >
                        <div className="ms-sf-help-card-title">{topic.title}</div>
                        <div className="ms-sf-help-card-desc">{topic.desc}</div>
                      </button>
                    ))}
                    <button
                      type="button"
                      className="ms-sf-send-btn"
                      onClick={() => {
                        setSupportTab('requests');
                        setShowNewTicketForm(true);
                      }}
                    >
                      Contact support
                    </button>
                  </div>
                )}

                <div className="ms-sf-footer-links">
                  <a
                    href="https://aka.ms/advanceddiagnosticspermission"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Learn More
                  </a>
                  <a
                    href="https://www.microsoft.com/en-us/legal"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Legal
                  </a>
                  <a
                    href="https://privacy.microsoft.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Privacy
                  </a>
                </div>
              </>
            ) : (
              /* Service Request Tab */
              <div className="ms-sf-scroll-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 className="ms-sf-panel-title">Service requests</h2>
                  {!showNewTicketForm && (
                    <button
                      type="button"
                      className="ms-sf-send-btn"
                      style={{ height: 32, fontSize: 12 }}
                      onClick={() => setShowNewTicketForm(true)}
                    >
                      + New request
                    </button>
                  )}
                </div>

                <p style={{ margin: 0, fontSize: 13, color: '#605e5c' }}>
                  View, edit, and track your support request progress.
                </p>

                {ticketBanner && (
                  <div
                    style={{
                      padding: '8px 12px',
                      background: '#eff6fc',
                      color: '#0f6cbd',
                      borderRadius: 4,
                      fontSize: 12,
                    }}
                  >
                    {ticketBanner}
                  </div>
                )}

                {showNewTicketForm ? (
                  <form className="ms-sf-form" onSubmit={handleCreateTicket}>
                    <label className="ms-sf-field">
                      <span>Title</span>
                      <input
                        type="text"
                        placeholder="Brief summary of the issue"
                        value={ticketForm.title}
                        onChange={(e) =>
                          setTicketForm((f) => ({ ...f, title: e.target.value }))
                        }
                        required
                      />
                    </label>
                    <label className="ms-sf-field">
                      <span>Description</span>
                      <textarea
                        rows={4}
                        placeholder="Describe what happened and any error messages"
                        value={ticketForm.description}
                        onChange={(e) =>
                          setTicketForm((f) => ({ ...f, description: e.target.value }))
                        }
                        required
                      />
                    </label>
                    <label className="ms-sf-field">
                      <span>Severity</span>
                      <select
                        value={ticketForm.severity}
                        onChange={(e) =>
                          setTicketForm((f) => ({ ...f, severity: e.target.value }))
                        }
                      >
                        <option value="Normal">Normal</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </label>
                    <label className="ms-sf-field">
                      <span>Phone (optional)</span>
                      <input
                        type="tel"
                        placeholder="+44 20 7946 0000"
                        value={ticketForm.phone}
                        onChange={(e) =>
                          setTicketForm((f) => ({ ...f, phone: e.target.value }))
                        }
                      />
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="submit"
                        className="ms-sf-send-btn"
                        disabled={submittingTicket}
                      >
                        {submittingTicket ? 'Submitting...' : 'Submit request'}
                      </button>
                      <button
                        type="button"
                        className="ms-sf-btn-secondary"
                        onClick={() => setShowNewTicketForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : loadingTickets ? (
                  <div style={{ fontSize: 13, color: '#605e5c' }}>Loading service requests...</div>
                ) : tickets.length === 0 ? (
                  <div
                    style={{
                      padding: 20,
                      border: '1px dashed #c8c6c4',
                      borderRadius: 6,
                      textAlign: 'center',
                      fontSize: 13,
                      color: '#605e5c',
                    }}
                  >
                    No service requests yet. Click &ldquo;+ New request&rdquo; to contact support.
                  </div>
                ) : (
                  tickets
                    .slice()
                    .reverse()
                    .map((t) => (
                      <div key={t.id} className="ms-sf-ticket-card">
                        <div className="ms-sf-ticket-top">
                          <span className="ms-sf-ticket-title">{t.title}</span>
                          <span className="ms-sf-status-pill">{t.status || 'Open'}</span>
                        </div>
                        <div style={{ fontSize: 12, color: '#605e5c', marginBottom: 6 }}>
                          {t.description}
                        </div>
                        <div style={{ fontSize: 11, color: '#8a8886' }}>
                          Created: {new Date(t.createdAt).toLocaleDateString()} • Replies:{' '}
                          {t.replies?.length || 0}
                        </div>
                      </div>
                    ))
                )}

                <button
                  type="button"
                  className="ms-sf-btn-secondary"
                  onClick={() => {
                    setOpenPanel(null);
                    navigate('/support/contact');
                  }}
                >
                  Open full Contact support page
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Give Feedback Slide-Over Panel */}
      {openPanel === 'feedback' && (
        <div
          className="ms-sf-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenPanel(null);
          }}
        >
          <aside className="ms-sf-panel" role="dialog" aria-label="Give feedback">
            <div className="ms-sf-panel-head" style={{ paddingBottom: 10 }}>
              <h2 className="ms-sf-panel-title">Give feedback to Microsoft</h2>
              <button
                type="button"
                className="ms-sf-close-btn"
                aria-label="Close"
                title="Close"
                style={{ marginBottom: 0 }}
                onClick={() => setOpenPanel(null)}
              >
                ×
              </button>
            </div>

            <div className="ms-sf-scroll-body">
              {fbSubmitted ? (
                <div className="ms-sf-success-box">
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                    Thank you for your feedback!
                  </div>
                  <div style={{ fontSize: 13, marginBottom: 14 }}>
                    Your response has been submitted and logged for the team.
                  </div>
                  <button
                    type="button"
                    className="ms-sf-send-btn"
                    onClick={() => setOpenPanel(null)}
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form className="ms-sf-form" onSubmit={handleSubmitFeedback}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    What kind of feedback do you have?
                  </div>
                  <div className="ms-sf-fb-cats">
                    {FEEDBACK_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`ms-sf-fb-cat ${fbCategory === cat.id ? 'is-selected' : ''}`}
                        onClick={() => setFbCategory(cat.id)}
                      >
                        <span>{cat.label}</span>
                      </button>
                    ))}
                  </div>

                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                      How satisfied are you with this experience?
                    </div>
                    <div className="ms-sf-stars" role="radiogroup" aria-label="Satisfaction rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`ms-sf-star ${star <= fbRating ? 'is-filled' : ''}`}
                          aria-label={`${star} star${star > 1 ? 's' : ''}`}
                          onClick={() => setFbRating(star)}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="ms-sf-field">
                    <span>Tell us about your experience</span>
                    <textarea
                      rows={5}
                      placeholder="Please don't include personal or sensitive information."
                      value={fbMessage}
                      onChange={(e) => setFbMessage(e.target.value)}
                      required
                    />
                  </label>

                  <label className="ms-sf-check">
                    <input
                      type="checkbox"
                      checked={fbCanContact}
                      onChange={(e) => setFbCanContact(e.target.checked)}
                    />
                    <span>You can contact me about this feedback</span>
                  </label>

                  {fbCanContact && (
                    <label className="ms-sf-field">
                      <span>Email address</span>
                      <input
                        type="email"
                        value={fbContactEmail}
                        onChange={(e) => setFbContactEmail(e.target.value)}
                      />
                    </label>
                  )}

                  <label className="ms-sf-check">
                    <input
                      type="checkbox"
                      checked={fbIncludeUrl}
                      onChange={(e) => setFbIncludeUrl(e.target.checked)}
                    />
                    <span>Include current page URL ({location.pathname})</span>
                  </label>

                  {fbError && (
                    <div style={{ color: '#a4262c', fontSize: 12, fontWeight: 600 }}>
                      {fbError}
                    </div>
                  )}

                  <p style={{ margin: 0, fontSize: 11, color: '#605e5c', lineHeight: 1.45 }}>
                    By pressing submit, your feedback will be used to improve Microsoft products and services.
                  </p>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="submit"
                      className="ms-sf-send-btn"
                      disabled={fbSubmitting}
                    >
                      {fbSubmitting ? 'Submitting...' : 'Submit'}
                    </button>
                    <button
                      type="button"
                      className="ms-sf-btn-secondary"
                      onClick={() => setOpenPanel(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
