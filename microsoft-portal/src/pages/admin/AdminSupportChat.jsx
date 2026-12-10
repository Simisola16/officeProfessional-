import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import API_URL from '../../config';
import PaginationBar from './PaginationBar';
import './AdminSupportChat.css';

export default function AdminSupportChat({ onUnreadChange }) {
  const [chats, setChats] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [loading, setLoading] = useState(true);
  const [senderName, setSenderName] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  const getToken = useCallback(() => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    return auth?.token || '';
  }, []);

  const fetchChats = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/support-chats`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.chats) ? data.chats : [];
        setChats(list);
        if (onUnreadChange) onUnreadChange(data.unreadTotal || 0);
        setSelectedId((prev) => prev || (list[0]?.id ?? null));
      }
    } catch (err) {
      console.error('Fetch admin support chats error:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [getToken, onUnreadChange]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchChats(true).finally(() => setLoading(false));
    }, 0);
    const interval = setInterval(() => {
      fetchChats(true);
    }, 5000);
    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [fetchChats]);

  const selectedChat = chats.find((c) => c.id === selectedId) || null;
  const totalPages = Math.max(1, Math.ceil(chats.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedChats = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return chats.slice(start, start + pageSize);
  }, [chats, safePage]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages?.length]);

  const handleSelectChat = async (chat) => {
    setSelectedId(chat.id);
    setMobileShowThread(true);
    setError('');
    if (chat.unreadByAdmin > 0) {
      setChats((prev) =>
        prev.map((c) => (c.id === chat.id ? { ...c, unreadByAdmin: 0 } : c))
      );
      try {
        await fetch(`${API_URL}/api/admin/support-chats/${chat.id}/read`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        fetchChats(true);
      } catch (err) {
        console.error('Mark chat read error:', err);
      }
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedChat) return;

    const cleanName = senderName.trim();
    const cleanText = replyText.trim();

    if (!cleanName) {
      setError('Please enter the display name you want shown to the user.');
      return;
    }
    if (!cleanText) {
      setError('Please enter a reply message.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/support-chats/${selectedChat.id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          senderName: cleanName,
          text: cleanText,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || 'Failed to send reply.');
        return;
      }

      setChats((prev) => prev.map((c) => (c.id === data.id ? data : c)));
      setReplyText('');
    } catch {
      setError('Network error while sending reply.');
    } finally {
      setSending(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!selectedChat) return;
    const nextStatus = selectedChat.status === 'Closed' ? 'Open' : 'Closed';
    try {
      const res = await fetch(`${API_URL}/api/admin/support-chats/${selectedChat.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const updated = await res.json();
        setChats((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      }
    } catch (err) {
      console.error('Toggle chat status error:', err);
    }
  };

  return (
    <div className={`asc-wrap ${mobileShowThread ? 'is-mobile-thread' : ''}`}>
      <aside className="asc-sidebar">
        <div className="asc-sidebar-head">
          <h2>Live Support Chats ({chats.length})</h2>
          <button
            type="button"
            className="asc-refresh-btn"
            onClick={() => fetchChats(false)}
          >
            Refresh
          </button>
        </div>

        <div className="asc-list">
          {loading ? (
            <div className="asc-empty">Loading chats...</div>
          ) : chats.length === 0 ? (
            <div className="asc-empty">
              No support chat messages yet. When a user sends a message in Help &amp; support, it will appear here in real time.
            </div>
          ) : (
            paginatedChats.map((chat) => {
              const lastMsg = chat.messages?.[chat.messages.length - 1];
              return (
                <div
                  key={chat.id}
                  className={`asc-list-item ${selectedId === chat.id ? 'is-active' : ''}`}
                  onClick={() => handleSelectChat(chat)}
                >
                  <div className="asc-item-top">
                    <span className="asc-item-name">{chat.userName || chat.userEmail}</span>
                    {chat.unreadByAdmin > 0 && (
                      <span className="asc-unread-badge">{chat.unreadByAdmin}</span>
                    )}
                  </div>
                  <div className="asc-item-email">{chat.userEmail}</div>
                  <div className="asc-item-preview">
                    {lastMsg
                      ? `${lastMsg.senderName}: ${lastMsg.text}`
                      : 'No messages yet'}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {chats.length > pageSize && (
          <PaginationBar
            page={safePage}
            totalItems={chats.length}
            pageSize={pageSize}
            onPageChange={setPage}
            itemLabel="chats"
            compact
          />
        )}
      </aside>

      <section className="asc-main">
        {!selectedChat ? (
          <div className="asc-empty">
            Select a user conversation on the left to read messages and reply.
          </div>
        ) : (
          <>
            <div className="asc-chat-head">
              <div className="asc-chat-head-left">
                <button
                  type="button"
                  className="asc-mobile-back-btn"
                  onClick={() => setMobileShowThread(false)}
                >
                  &larr; All chats
                </button>
                <div>
                  <h3 className="asc-chat-user-name">{selectedChat.userName || 'User'}</h3>
                  <div className="asc-chat-user-email">
                    {selectedChat.userEmail} &bull; Status: <strong>{selectedChat.status || 'Open'}</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="asc-refresh-btn"
                onClick={handleToggleStatus}
              >
                {selectedChat.status === 'Closed' ? 'Reopen chat' : 'Mark closed'}
              </button>
            </div>

            <div className="asc-messages">
              {(selectedChat.messages || []).map((msg, idx) => (
                <div
                  key={msg._id || idx}
                  className={`asc-msg ${msg.senderType === 'admin' ? 'is-admin' : 'is-user'}`}
                >
                  <div className="asc-msg-meta">
                    <strong>{msg.senderName}</strong>
                    {msg.createdAt ? ` • ${new Date(msg.createdAt).toLocaleString()}` : ''}
                  </div>
                  <div className="asc-msg-bubble">{msg.text}</div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <form className="asc-composer" onSubmit={handleSendReply}>
              <div className="asc-name-row">
                <label className="asc-name-label" htmlFor="asc-sender-name">
                  Name shown to user:
                </label>
                <input
                  id="asc-sender-name"
                  type="text"
                  className="asc-name-input"
                  placeholder="Type the agent name (e.g. Sarah Johnson - Microsoft Support)"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  required
                />
              </div>

              {error && <div className="asc-error">{error}</div>}

              <div className="asc-reply-row">
                <textarea
                  className="asc-reply-textarea"
                  placeholder="Type your reply to this user..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendReply(e);
                    }
                  }}
                  required
                />
                <button
                  type="submit"
                  className="asc-send-btn"
                  disabled={sending || !senderName.trim() || !replyText.trim()}
                >
                  {sending ? 'Sending...' : 'Send Reply'}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
