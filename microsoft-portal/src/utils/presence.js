import { useEffect } from 'react';
import API_URL from '../config';

export function getAuthToken() {
  try {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    return auth?.token || '';
  } catch {
    return '';
  }
}

export function notifyPresenceLogout() {
  const token = getAuthToken();
  if (!token) return;
  try {
    fetch(`${API_URL}/api/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore network errors during sign-out
  }
}

export function usePresenceHeartbeat(currentPage, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    const token = getAuthToken();
    if (!token) return undefined;

    const sendHeartbeat = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const latestToken = getAuthToken();
      if (!latestToken) return;
      fetch(`${API_URL}/api/presence/heartbeat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${latestToken}`,
        },
        body: JSON.stringify({ currentPage: currentPage || '/dashboard' }),
        keepalive: true,
      }).catch(() => {});
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 20000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sendHeartbeat();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [currentPage, enabled]);
}
