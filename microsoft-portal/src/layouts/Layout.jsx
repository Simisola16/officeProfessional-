import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import LoadingScreen from '../components/LoadingScreen';
import SupportFeedbackDock from '../components/SupportFeedbackDock';
import NoPermission from '../pages/NoPermission';
import { usePresenceHeartbeat } from '../utils/presence';

export default function Layout({ loading }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const userRaw = localStorage.getItem('ms_admin_auth');
  const user = userRaw ? JSON.parse(userRaw) : null;

  usePresenceHeartbeat(location.pathname, Boolean(user?.token));

  if (!user) {
    navigate('/login');
    return null;
  }

  const isOnMicrosoftAccount = /onmicrosoft\.com$/i.test((user.email || '').trim());
  if (isOnMicrosoftAccount) {
    return <NoPermission email={user.email} />;
  }

  return (
    <div className="app-container">
      <Header
        user={user}
        onToggleSidebar={() => setSidebarCollapsed(v => !v)}
        sidebarCollapsed={sidebarCollapsed}
      />
      <div className="main-layout">
        <Sidebar 
          collapsed={sidebarCollapsed} 
          onToggle={() => setSidebarCollapsed(v => !v)}
        />
        <main className="page-content" style={{ position: 'relative' }}>
          {loading && <LoadingScreen />}
          <Outlet />
        </main>
      </div>
      <SupportFeedbackDock user={user} />
    </div>
  );
}
