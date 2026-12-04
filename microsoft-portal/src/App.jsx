import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './layouts/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ActiveUsers from './pages/users/ActiveUsers';
import Contacts from './pages/users/Contacts';
import GuestUsers from './pages/users/GuestUsers';
import DeletedUsers from './pages/users/DeletedUsers';
import ActiveGroups from './pages/groups/ActiveGroups';
import GroupPolicies from './pages/groups/GroupPolicies';
import DeletedGroups from './pages/groups/DeletedGroups';
import SharedMailboxes from './pages/groups/SharedMailboxes';
import CopilotOverview from './pages/copilot/CopilotOverview';
import CopilotConnectors from './pages/copilot/CopilotConnectors';
import CopilotPrompts from './pages/copilot/CopilotPrompts';
import CopilotSettings from './pages/copilot/CopilotSettings';
import CopilotCostManagement from './pages/copilot/CopilotCostManagement';
import AgentsOverview from './pages/agents/AgentsOverview';
import AllAgents from './pages/agents/AllAgents';
import AgentMap from './pages/agents/AgentMap';
import DeletedAgents from './pages/agents/DeletedAgents';
import AgentTools from './pages/agents/AgentTools';
import AgentSettings from './pages/agents/AgentSettings';
import AppsOverview from './pages/apps/AppsOverview';
import IntegratedApps from './pages/apps/IntegratedApps';
import ActiveDevices from './pages/devices/ActiveDevices';
import WindowsAutopilot from './pages/devices/WindowsAutopilot';
import GuidedSetup from './pages/setup/GuidedSetup';
import OnboardingHealth from './pages/setup/OnboardingHealth';
import TrainingResources from './pages/setup/TrainingResources';
import MigrationResources from './pages/setup/MigrationResources';
import DeploymentAssistance from './pages/setup/DeploymentAssistance';
import PurchaseServices from './pages/billing/PurchaseServices';
import BillingProducts from './pages/billing/BillingProducts';
import BillingLicenses from './pages/billing/BillingLicenses';
import BillingLicenseRequests from './pages/billing/BillingLicenseRequests';
import BillingBills from './pages/billing/BillingBills';
import BillingAccounts from './pages/billing/BillingAccounts';
import OrgSettings from './pages/settings/OrgSettings';
import Domains from './pages/settings/Domains';
import ServiceHealth from './pages/health/ServiceHealth';
import MessageCenter from './pages/health/MessageCenter';
import UsageReports from './pages/reports/UsageReports';
import ContactSupport from './pages/support/ContactSupport';
import PlaceholderPage from './components/PlaceholderPage';
import CloudStorage from './pages/sharepoint/CloudStorage';
import LoadingScreen from './components/LoadingScreen';

import AdminTickets from './pages/support/AdminTickets';
import Administrator from './pages/admin/Administrator';

function ProtectedRoute({ children }) {
  const auth = localStorage.getItem('ms_admin_auth');
  if (!auth) return <Navigate to="/login" replace />;
  return children;
}

function SupportAdminRoute({ children }) {
  const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
  if (!auth) {
    return <Navigate to="/login" replace />;
  }
  if (!(auth.isSupportAdmin || auth.role === 'support')) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function AppContent() {
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Trigger loading on any path change
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000); // 3 seconds

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/administrator"
        element={
          <SupportAdminRoute>
            <Administrator />
          </SupportAdminRoute>
        }
      />

      <Route path="/" element={
        <ProtectedRoute>
          <Layout loading={loading} />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<Dashboard />} />

        {/* Users */}
        <Route path="users/active" element={<ActiveUsers />} />
        <Route path="users/contacts" element={<Contacts />} />
        <Route path="users/guests" element={<GuestUsers />} />
        <Route path="users/deleted" element={<DeletedUsers />} />

        {/* Groups */}
        <Route path="groups/active" element={<ActiveGroups />} />
        <Route path="groups/deleted" element={<DeletedGroups />} />
        <Route path="groups/mailboxes" element={<SharedMailboxes />} />
        <Route path="groups/policies" element={<GroupPolicies />} />

        {/* Copilot */}
        <Route path="copilot/overview" element={<CopilotOverview />} />
        <Route path="copilot/connectors" element={<CopilotConnectors />} />
        <Route path="copilot/prompts" element={<CopilotPrompts />} />
        <Route path="copilot/settings" element={<CopilotSettings />} />
        <Route path="copilot/cost" element={<CopilotCostManagement />} />

        {/* Agents */}
        <Route path="agents/overview" element={<AgentsOverview />} />
        <Route path="agents/all" element={<AllAgents />} />
        <Route path="agents/map" element={<AgentMap />} />
        <Route path="agents/deleted" element={<DeletedAgents />} />
        <Route path="agents/tools" element={<AgentTools />} />
        <Route path="agents/settings" element={<AgentSettings />} />

        {/* Apps */}
        <Route path="apps/overview" element={<AppsOverview />} />

        {/* Devices */}
        <Route path="devices/active" element={<ActiveDevices />} />
        <Route path="devices/autopilot" element={<WindowsAutopilot />} />

        {/* Roles */}
        <Route path="roles" element={<PlaceholderPage title="Role assignments" subtitle="Assign administrator roles to users" icon="🔑" />} />
        <Route path="roles/admin-units" element={<PlaceholderPage title="Administrative units" subtitle="Restrict administrative permissions to specific organizational units" icon="🏛️" />} />

        {/* Resources */}
        <Route path="resources/rooms" element={<PlaceholderPage title="Rooms & equipment" subtitle="Manage meeting rooms and shared equipment" icon="🏢" />} />
        <Route path="resources/sites" element={<PlaceholderPage title="Sites" subtitle="Manage SharePoint sites in your organization" icon="🌐" />} />

        {/* Billing */}
        <Route path="billing/purchase" element={<PurchaseServices />} />
        <Route path="billing/products" element={<BillingProducts />} />
        <Route path="billing/licenses" element={<BillingLicenses />} />
        <Route path="billing/license-requests" element={<BillingLicenseRequests />} />
        <Route path="billing/bills" element={<BillingBills />} />
        <Route path="billing/accounts" element={<BillingAccounts />} />
        <Route path="billing/payment" element={<PlaceholderPage title="Payment methods" subtitle="Add and manage payment methods" icon="💳" />} />
        <Route path="billing/notifications" element={<PlaceholderPage title="Billing notifications" subtitle="Configure billing alerts and email recipients" icon="🔔" />} />
        <Route path="billing/pay-as-you-go" element={<PlaceholderPage title="Pay-as-you-go" subtitle="Manage pay-as-you-go billing policies and Azure subscriptions" icon="⚡" />} />
        <Route path="billing/cost" element={<PlaceholderPage title="Cost management" subtitle="Analyze and optimize your Microsoft 365 spending" icon="📊" />} />

        {/* Support */}
        <Route path="support/contact" element={<ContactSupport />} />
        <Route path="support/help" element={<PlaceholderPage title="Help & support" subtitle="Get help from Microsoft support" icon="💬" />} />
        <Route path="support/requests" element={<PlaceholderPage title="View service requests" subtitle="View and manage support cases" icon="📋" />} />
        <Route path="support/surface" element={<PlaceholderPage title="Microsoft Surface support" subtitle="Manage Surface warranty and hardware support requests" icon="🖥️" />} />

        {/* Settings */}
        <Route path="settings/org" element={<OrgSettings />} />
        <Route path="settings/domains" element={<Domains />} />
        <Route path="settings/search" element={<PlaceholderPage title="Search & intelligence" subtitle="Configure Microsoft Search for your organization" icon="🔍" />} />
        <Route path="settings/apps" element={<IntegratedApps />} />
        <Route path="settings/backup" element={<PlaceholderPage title="Microsoft 365 Backup" subtitle="Protect your organization's data with backup policies" icon="💾" />} />
        <Route path="settings/viva" element={<PlaceholderPage title="Viva" subtitle="Configure Microsoft Viva employee experience platform" icon="💼" />} />
        <Route path="settings/partner" element={<PlaceholderPage title="Partner relationships" subtitle="Manage Microsoft partner delegated admin access" icon="🤝" />} />
        <Route path="settings/edge" element={<PlaceholderPage title="Microsoft Edge" subtitle="Configure Edge browser policies for your organization" icon="🌐" />} />

        {/* Setup */}
        <Route path="setup" element={<GuidedSetup />} />
        <Route path="setup/onboarding-health" element={<OnboardingHealth />} />
        <Route path="setup/training" element={<TrainingResources />} />
        <Route path="setup/migrations" element={<MigrationResources />} />
        <Route path="setup/deployment" element={<DeploymentAssistance />} />

        {/* Reports */}
        <Route path="reports/usage" element={<UsageReports />} />
        <Route path="reports/productivity" element={<PlaceholderPage title="Adoption Score" subtitle="Insights into how your organization uses Microsoft 365" icon="📈" />} />
        <Route path="reports/org-messages" element={<PlaceholderPage title="Organizational messages" subtitle="Deliver targeted in-product messages to users" icon="📣" />} />

        {/* Health */}
        <Route path="health/service" element={<ServiceHealth />} />
        <Route path="health/messages" element={<MessageCenter />} />
        <Route path="health/windows" element={<PlaceholderPage title="Windows release health" subtitle="Track Windows update status across your devices" icon="🪟" />} />
        <Route path="health/feedback" element={<PlaceholderPage title="Product feedback" subtitle="Review user feedback submitted for Microsoft 365 apps" icon="💬" />} />
        <Route path="health/network" element={<PlaceholderPage title="Network connectivity" subtitle="Monitor network performance to Microsoft 365" icon="🌐" />} />
        <Route path="health/threats" element={<PlaceholderPage title="Threats & antivirus" subtitle="Monitor active threats and Microsoft Defender Antivirus status" icon="🛡️" />} />
        <Route path="health/software-updates" element={<PlaceholderPage title="Software updates" subtitle="Review Microsoft 365 Apps update status" icon="🔄" />} />

        {/* SharePoint */}
        <Route path="sharepoint/cloud-storage" element={<CloudStorage />} />

        {/* Admin centers */}
        <Route path="admin-centers/exchange" element={<PlaceholderPage title="Exchange admin center" subtitle="Advanced email configuration and management" icon="📧" />} />
        <Route path="admin-centers/teams" element={<PlaceholderPage title="Teams admin center" subtitle="Configure Microsoft Teams policies and settings" icon="💬" />} />
        <Route path="admin-centers/sharepoint" element={<PlaceholderPage title="SharePoint admin center" subtitle="Manage SharePoint sites, policies, and storage" icon="📁" />} />
        <Route path="admin-centers/security" element={<PlaceholderPage title="Microsoft Defender" subtitle="Security alerts, policies, and threat protection" icon="🛡️" />} />
        <Route path="admin-centers/compliance" element={<PlaceholderPage title="Microsoft Purview" subtitle="Compliance, data governance, and eDiscovery" icon="⚖️" />} />
        <Route path="admin-centers/entra" element={<PlaceholderPage title="Microsoft Entra" subtitle="Identity and access management" icon="🔐" />} />
        <Route path="admin-centers/intune" element={<PlaceholderPage title="Microsoft Intune" subtitle="Device and application management" icon="📱" />} />
        <Route path="admin-centers/azure" element={<PlaceholderPage title="Microsoft Azure" subtitle="Manage Azure resources and subscriptions" icon="☁️" />} />
        <Route path="admin-centers/power-platform" element={<PlaceholderPage title="Power Platform admin center" subtitle="Manage environments, Power Apps, and Power Automate" icon="⚡" />} />
        <Route path="admin-centers/all" element={<PlaceholderPage title="All admin centers" subtitle="Directory of all Microsoft 365 admin centers" icon="🗂️" />} />

        {/* Admin only (Not in sidebar) */}
        <Route
          path="admin/tickets"
          element={
            <SupportAdminRoute>
              <AdminTickets />
            </SupportAdminRoute>
          }
        />

        {/* Profile */}
        <Route path="profile" element={<PlaceholderPage title="My account" subtitle="Manage your account settings and preferences" icon="👤" />} />

        {/* Catch-all redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/ms-portal">
      <AppContent />
    </BrowserRouter>
  );
}
 