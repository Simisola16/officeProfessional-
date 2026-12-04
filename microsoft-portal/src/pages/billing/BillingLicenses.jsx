import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../../config';
import {
  TENANT_DIRECTORY_USERS,
  INITIAL_LICENSES,
} from './licensesData';
import './BillingLicenses.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

function CloseIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
      <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="7.2" cy="7.2" r="4.8" />
      <line x1="10.8" y1="10.8" x2="14" y2="14" />
    </svg>
  );
}

function InfoCircleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" />
      <line x1="8" y1="7.2" x2="8" y2="11.2" strokeLinecap="round" />
      <circle cx="8" cy="4.9" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.5 2.5H13.5V6.5" />
      <path d="M13.5 2.5L7.5 8.5" />
      <path d="M12 9.5V12.5C12 13.05 11.55 13.5 11 13.5H3.5C2.95 13.5 2.5 13.05 2.5 12.5V5C2.5 4.45 2.95 4 3.5 4H6.5" />
    </svg>
  );
}

function ChevronDownIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

function LicenseProductIcon({ license, size = 24 }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (license.iconUrl && !imgFailed) {
    return (
      <img
        src={license.iconUrl}
        alt=""
        width={size}
        height={size}
        className="lic-prod-img"
        aria-hidden="true"
        onError={() => setImgFailed(true)}
      />
    );
  }

  if (license.iconFallback === 'm365-blue' || license.iconFallback === 'm365-navy') {
    return (
      <img
        src="/ms-portal/icons/m365/m365-hex.svg"
        alt=""
        width={size}
        height={size}
        className="lic-prod-img"
        aria-hidden="true"
      />
    );
  }

  /* Generic Microsoft license ribbon/medal icon (Power Automate Free, Stream Trial, Rights Management Adhoc) */
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="lic-prod-img">
      <circle cx="12" cy="9.5" r="5.2" stroke="#0f6cbd" strokeWidth="1.5" fill="#ffffff" />
      <circle cx="12" cy="9.5" r="2.2" stroke="#0f6cbd" strokeWidth="1.3" fill="none" />
      <path d="M9.2 14.1L7.8 20.5L12 18.4L16.2 20.5L14.8 14.1" stroke="#0f6cbd" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export default function BillingLicenses() {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  // Core licenses state
  const [licenses, setLicenses] = useState(INITIAL_LICENSES);
  const [activeTab, setActiveTab] = useState('Subscriptions'); // 'Subscriptions' | 'Auto-claim policy' | 'Perpetual software'
  const [tabTransition, setTabTransition] = useState(false);

  // Subscriptions tab state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', dir: 'asc' });
  const [listDensity, setListDensity] = useState('normal'); // 'normal' | 'compact'
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [accountTypes, setAccountTypes] = useState(['Organization', 'Self-service']);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftAccountTypes, setDraftAccountTypes] = useState(['Organization', 'Self-service']);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Auto-claim policy tab state
  const [showAutoClaimBar, setShowAutoClaimBar] = useState(true);
  const [autoClaimEnabled, setAutoClaimEnabled] = useState(false);

  // Perpetual software tab state
  const [perpetualAccount, setPerpetualAccount] = useState({
    name: 'Halal Food Authority',
    shortType: 'MCA',
  });
  const [perpetualSearch, setPerpetualSearch] = useState('');
  const [showBillingDrawer, setShowBillingDrawer] = useState(false);

  // In-canvas License Details subpage state
  const [selectedLicenseId, setSelectedLicenseId] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState('Licenses'); // 'Licenses' | 'Errors & Issues'
  const [detailSearch, setDetailSearch] = useState('');
  const [detailDensity, setDetailDensity] = useState('normal');
  const [detailViewMenuOpen, setDetailViewMenuOpen] = useState(false);
  const [showTenantInfoBar, setShowTenantInfoBar] = useState(true);
  const [groupExpanded, setGroupExpanded] = useState(true);
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [openMemberMenuId, setOpenMemberMenuId] = useState(null);
  const [errorsSubTab, setErrorsSubTab] = useState('errors'); // 'errors' | 'without'

  // Assign licenses right-hand panel state
  const [showAssignPanel, setShowAssignPanel] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickedUsers, setPickedUsers] = useState([]);
  const [appsAccordionOpen, setAppsAccordionOpen] = useState(false);
  const [enabledServicePlans, setEnabledServicePlans] = useState([]);

  // Manage apps & services panel state
  const [manageAppsUserIds, setManageAppsUserIds] = useState(null);
  const [draftManagedPlans, setDraftManagedPlans] = useState([]);

  // Toast & Copilot fallback
  const [toastMsg, setToastMsg] = useState('');
  const [copilotImgErr, setCopilotImgErr] = useState(false);

  const selectedLicense = selectedLicenseId
    ? licenses.find((l) => l.id === selectedLicenseId) || null
    : null;

  const hasOverAssigned = useMemo(
    () => licenses.some((l) => l.assignedCount > l.purchased),
    [licenses]
  );

  // Close menus on outside click / Escape
  useEffect(() => {
    const onMouseDown = (e) => {
      if (!e.target.closest('[data-lic-popover]')) {
        setFilterOpen(false);
        setViewMenuOpen(false);
        setDetailViewMenuOpen(false);
      }
      if (!e.target.closest('[data-lic-row-menu]')) {
        setOpenMemberMenuId(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setFilterOpen(false);
        setViewMenuOpen(false);
        setDetailViewMenuOpen(false);
        setOpenMemberMenuId(null);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? '' : curr));
    }, 5000);
  };

  const scrollPageTop = () => {
    const scrollParent = pageRef.current?.closest('.main-content, main');
    if (scrollParent) {
      scrollParent.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Filtered & sorted licenses list
  const filteredLicenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = licenses.filter((lic) => {
      if (accountTypes.length > 0 && !accountTypes.includes(lic.accountType)) return false;
      if (q && !lic.name.toLowerCase().includes(q)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortConfig.key === 'available') {
        const av = Math.max(0, a.purchased - a.assignedCount);
        const bv = Math.max(0, b.purchased - b.assignedCount);
        return sortConfig.dir === 'asc' ? av - bv : bv - av;
      }
      const av = String(a[sortConfig.key] ?? '').toLowerCase();
      const bv = String(b[sortConfig.key] ?? '').toLowerCase();
      if (av < bv) return sortConfig.dir === 'asc' ? -1 : 1;
      if (av > bv) return sortConfig.dir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [licenses, accountTypes, searchQuery, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    );
  };

  const handleTabSwitch = (tab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setFilterOpen(false);
    setViewMenuOpen(false);
    setTabTransition(true);
    setTimeout(() => setTabTransition(false), 200);
  };

  const handleExportLicensesCsv = () => {
    const headers = ['Name', 'Available licenses', 'Assigned licenses', 'Purchased', 'Account type'];
    const rows = filteredLicenses.map((l) => [
      `"${l.name.replace(/"/g, '""')}"`,
      Math.max(0, l.purchased - l.assignedCount),
      l.assignedCount,
      l.purchased,
      `"${l.accountType}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'licenses.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredLicenses.length} license product(s) to CSV.`);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 450);
  };

  const openLicenseDetails = (lic) => {
    setSelectedLicenseId(lic.id);
    setDetailTab('Licenses');
    setDetailSearch('');
    setSelectedMemberIds([]);
    setGroupExpanded(true);
    setOpenMemberMenuId(null);
    setDetailLoading(true);
    scrollPageTop();
    setTimeout(() => {
      setDetailLoading(false);
      scrollPageTop();
    }, 280);
  };

  const backToLicensesList = () => {
    setSelectedLicenseId(null);
    setShowAssignPanel(false);
    setManageAppsUserIds(null);
    scrollPageTop();
  };

  // Members filtered inside detail page
  const filteredDetailMembers = useMemo(() => {
    if (!selectedLicense) return [];
    const q = detailSearch.trim().toLowerCase();
    if (!q) return selectedLicense.members;
    return selectedLicense.members.filter(
      (m) => m.name.toLowerCase().includes(q) || m.username.toLowerCase().includes(q)
    );
  }, [selectedLicense, detailSearch]);

  const allMembersSelected =
    filteredDetailMembers.length > 0 &&
    filteredDetailMembers.every((m) => selectedMemberIds.includes(m.id));

  const toggleSelectAllMembers = () => {
    if (allMembersSelected) {
      setSelectedMemberIds([]);
    } else {
      setSelectedMemberIds(filteredDetailMembers.map((m) => m.id));
    }
  };

  const toggleMemberCheck = (id) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const logBillingLicenseActivity = (actionType, title, description, details) => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;
    if (!token) return;
    fetch(`${API_URL}/api/admin/activities`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        actionType,
        category: 'Billing',
        title,
        description,
        details,
      }),
    }).catch(() => {});
  };

  const handleUnassignMembers = (memberIds) => {
    if (!selectedLicense || memberIds.length === 0) return;
    const removedMembers = selectedLicense.members.filter((m) => memberIds.includes(m.id));
    setOpenMemberMenuId(null);
    setLicenses((prev) =>
      prev.map((lic) => {
        if (lic.id !== selectedLicense.id) return lic;
        const remaining = lic.members.filter((m) => !memberIds.includes(m.id));
        const removedCount = lic.members.length - remaining.length;
        const nextAssigned = Math.max(0, lic.assignedCount - removedCount);
        return {
          ...lic,
          members: remaining,
          assignedCount: nextAssigned,
          barTone:
            lic.purchased >= 10000
              ? 'unmetered'
              : nextAssigned > lic.purchased
              ? 'warning'
              : 'normal',
        };
      })
    );
    setSelectedMemberIds((prev) => prev.filter((id) => !memberIds.includes(id)));
    logBillingLicenseActivity(
      'LICENSE_UNASSIGNED',
      'License unassigned',
      `Unassigned ${selectedLicense.name} from ${removedMembers.length} member(s).`,
      {
        licenseName: selectedLicense.name,
        members: removedMembers.map((m) => `${m.name} (${m.username})`).join(', '),
      }
    );
    showToast(
      `Unassigned ${memberIds.length} member${memberIds.length > 1 ? 's' : ''} from ${
        selectedLicense.name
      }.`
    );
  };

  const openAssignPanel = () => {
    if (!selectedLicense) return;
    setPickerQuery('');
    setPickedUsers([]);
    setAppsAccordionOpen(false);
    setEnabledServicePlans([...(selectedLicense.servicePlans || [])]);
    setShowAssignPanel(true);
  };

  const unassignedCandidates = useMemo(() => {
    if (!selectedLicense) return [];
    const existingIds = new Set(selectedLicense.members.map((m) => m.id));
    const pickedIds = new Set(pickedUsers.map((u) => u.id));
    const q = pickerQuery.trim().toLowerCase();
    return TENANT_DIRECTORY_USERS.filter((u) => {
      if (existingIds.has(u.id) || pickedIds.has(u.id)) return false;
      if (!q) return true;
      return u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
    });
  }, [selectedLicense, pickedUsers, pickerQuery]);

  const handleConfirmAssign = (e) => {
    e.preventDefault();
    if (!selectedLicense || pickedUsers.length === 0) return;
    setLicenses((prev) =>
      prev.map((lic) => {
        if (lic.id !== selectedLicense.id) return lic;
        const nextMembers = [...pickedUsers, ...lic.members];
        const nextAssigned = lic.assignedCount + pickedUsers.length;
        return {
          ...lic,
          members: nextMembers,
          assignedCount: nextAssigned,
          barTone:
            lic.purchased >= 10000
              ? 'unmetered'
              : nextAssigned > lic.purchased
              ? 'warning'
              : 'normal',
        };
      })
    );
    logBillingLicenseActivity(
      'LICENSE_ASSIGNED',
      'License assigned',
      `Assigned ${selectedLicense.name} to ${pickedUsers.length} member(s).`,
      {
        licenseName: selectedLicense.name,
        members: pickedUsers.map((u) => `${u.name} (${u.username})`).join(', '),
      }
    );
    setShowAssignPanel(false);
    showToast(
      `Assigned ${selectedLicense.name} to ${pickedUsers.length} member${
        pickedUsers.length > 1 ? 's' : ''
      }.`
    );
  };

  const handleExportMembersCsv = () => {
    if (!selectedLicense) return;
    const headers = ['Name', 'Type', 'Username'];
    const rows = filteredDetailMembers.map((m) => [
      `"${m.name.replace(/"/g, '""')}"`,
      'User',
      `"${m.username}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedLicense.name.toLowerCase().replace(/\s+/g, '-')}-users.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredDetailMembers.length} assigned member(s) to CSV.`);
  };

  const openManageApps = (userIds) => {
    if (!selectedLicense) return;
    setOpenMemberMenuId(null);
    setManageAppsUserIds(userIds);
    setDraftManagedPlans([...(selectedLicense.servicePlans || [])]);
  };

  const isFilterChanged =
    draftAccountTypes.length !== accountTypes.length ||
    draftAccountTypes.some((item) => !accountTypes.includes(item));

  const filterPillSummary =
    accountTypes.length === 0 ? 'None' : accountTypes.join(', ');

  return (
    <div className="lic-page" ref={pageRef}>
      {/* Floating Copilot Pill (top-right) */}
      <button
        type="button"
        className="lic-copilot-pill"
        title="Copilot"
        aria-label="Copilot"
        onClick={() => navigate('/copilot/overview')}
      >
        <img
          src={copilotImgErr ? '/ms-portal/icons/m365/copilot.svg' : COPILOT_ICON_URL}
          alt=""
          width="20"
          height="20"
          onError={() => setCopilotImgErr(true)}
        />
      </button>

      <div className="lic-inner">
        {/* Breadcrumb */}
        <nav className="lic-breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="lic-crumb-link"
            onClick={() => navigate('/dashboard')}
          >
            Home
          </button>
          <span className="lic-crumb-sep" aria-hidden="true">&gt;</span>
          {selectedLicense ? (
            <>
              <button
                type="button"
                className="lic-crumb-link"
                onClick={backToLicensesList}
              >
                Licenses - Subscriptions
              </button>
              <span className="lic-crumb-sep" aria-hidden="true">&gt;</span>
              <span className="lic-crumb-current">{selectedLicense.name}</span>
            </>
          ) : (
            <span className="lic-crumb-current">Licenses</span>
          )}
        </nav>

        {/* Success Toast */}
        {toastMsg && (
          <div className="lic-msgbar lic-msgbar--success" role="status">
            <span className="lic-msgbar-icon">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M5.2 8.2l1.9 1.9 3.7-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="lic-msgbar-text">{toastMsg}</span>
            <button
              type="button"
              className="lic-msgbar-close"
              aria-label="Close"
              onClick={() => setToastMsg('')}
            >
              <CloseIcon />
            </button>
          </div>
        )}

        {/* ============================================================
            IN-CANVAS LICENSE DETAILS SUBPAGE (#/licensedetailpage/...)
           ============================================================ */}
        {selectedLicense ? (
          detailLoading ? (
            <div className="lic-loader-inline">
              <div className="lic-loader-text">Loading licenses, please wait...</div>
              <div className="lic-spinner" role="progressbar" aria-label="Loading licenses" />
            </div>
          ) : (
            <div className="lic-detail-view">
              {/* Product Title Row */}
              <div className="lic-detail-title-row">
                <LicenseProductIcon license={selectedLicense} size={28} />
                <h1 className="lic-page-title">{selectedLicense.name}</h1>
              </div>

              {/* Licenses Chart Summary Block */}
              {(() => {
                const available = Math.max(
                  0,
                  selectedLicense.purchased - selectedLicense.assignedCount
                );
                const isOver = selectedLicense.assignedCount > selectedLicense.purchased;
                const fillPct = selectedLicense.purchased
                  ? Math.min(100, (selectedLicense.assignedCount / selectedLicense.purchased) * 100)
                  : 100;
                const fillColor = isOver ? '#e07b24' : '#7751b5';
                return (
                  <div className="lic-detail-chart-block">
                    <h3 className="lic-detail-chart-label">Licenses</h3>
                    <div className="lic-detail-ratio">
                      {selectedLicense.assignedCount}/{selectedLicense.purchased} assigned
                    </div>
                    <div
                      className="lic-detail-bar-track"
                      role="img"
                      aria-label={`Assigned, ${selectedLicense.assignedCount}. Available, ${available}.`}
                    >
                      <div
                        className="lic-detail-bar-fill"
                        style={{ width: `${fillPct}%`, backgroundColor: fillColor }}
                      />
                    </div>
                    <div className="lic-detail-legend" role="listbox" aria-label="License legend">
                      <span className="lic-legend-item">
                        <span className="lic-legend-swatch" style={{ backgroundColor: fillColor }} />
                        <span>Assigned</span>
                      </span>
                      <span className="lic-legend-item">
                        <span className="lic-legend-swatch" style={{ backgroundColor: '#323130' }} />
                        <span>Available</span>
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Detail Pivot Tabs: Licenses | Errors & Issues */}
              <div className="lic-pivot-tabs" role="tablist">
                {['Licenses', 'Errors & Issues'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={detailTab === tab}
                    className={`lic-pivot-tab${detailTab === tab ? ' is-selected' : ''}`}
                    onClick={() => {
                      setDetailTab(tab);
                      setSelectedMemberIds([]);
                      setOpenMemberMenuId(null);
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {detailTab === 'Licenses' ? (
                <div className="lic-detail-tab-body">
                  <p className="lic-detail-intro">
                    To manage your licenses, select a group or member.
                  </p>

                  {showTenantInfoBar && (
                    <div className="lic-msgbar lic-msgbar--info" role="status">
                      <span className="lic-msgbar-icon">
                        <InfoCircleIcon />
                      </span>
                      <span className="lic-msgbar-text">
                        Licensing operations may take longer for tenants with many users.
                      </span>
                      <button
                        type="button"
                        className="lic-msgbar-close"
                        aria-label="Close message bar"
                        onClick={() => setShowTenantInfoBar(false)}
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  )}

                  {/* Dynamic Detail CommandBar */}
                  <div className="lic-command-bar" role="toolbar" aria-label="License details command bar">
                    <div className="lic-cmd-left">
                      {selectedMemberIds.length > 0 ? (
                        <>
                          <button
                            type="button"
                            className="lic-cmd-btn"
                            onClick={() => openManageApps(selectedMemberIds)}
                          >
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="0.8" />
                              <rect x="9" y="2.5" width="4.5" height="4.5" rx="0.8" />
                              <rect x="2.5" y="9" width="4.5" height="4.5" rx="0.8" />
                              <rect x="9" y="9" width="4.5" height="4.5" rx="0.8" />
                            </svg>
                            <span>Manage apps &amp; services</span>
                          </button>
                          <button
                            type="button"
                            className="lic-cmd-btn"
                            onClick={() => handleUnassignMembers(selectedMemberIds)}
                          >
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
                              <circle cx="8" cy="8" r="6" />
                              <line x1="5" y1="8" x2="11" y2="8" />
                            </svg>
                            <span>Unassign licenses</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="lic-cmd-btn"
                            onClick={openAssignPanel}
                          >
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                              <line x1="8" y1="3" x2="8" y2="13" />
                              <line x1="3" y1="8" x2="13" y2="8" />
                            </svg>
                            <span>Assign licenses</span>
                          </button>
                          <button
                            type="button"
                            className="lic-cmd-btn"
                            onClick={handleExportMembersCsv}
                          >
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M8 2.5v7.5m0 0L5.2 7.2M8 10l2.8-2.8" />
                              <path d="M2.8 11.5v1.3c0 .4.3.7.7.7h9c.4 0 .7-.3.7-.7v-1.3" />
                            </svg>
                            <span>Export to CSV</span>
                          </button>
                          <button
                            type="button"
                            className="lic-cmd-btn"
                            onClick={handleRefresh}
                          >
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={isRefreshing ? 'lic-spin-icon' : ''}>
                              <path d="M13 8a5 5 0 1 1-1.4-3.5" />
                              <polyline points="13 2.5 13 5.5 10 5.5" />
                            </svg>
                            <span>Refresh</span>
                          </button>
                        </>
                      )}
                    </div>

                    <div className="lic-cmd-right">
                      <span className="lic-items-count">
                        {selectedLicense.assignedCount}{' '}
                        {selectedLicense.assignedCount === 1 ? 'item' : 'items'}
                      </span>

                      {selectedMemberIds.length > 0 && (
                        <button
                          type="button"
                          className="lic-selected-chip"
                          onClick={() => setSelectedMemberIds([])}
                        >
                          <span>{selectedMemberIds.length} selected</span>
                          <CloseIcon size={10} />
                        </button>
                      )}

                      <div className="lic-search-box">
                        <span className="lic-search-icon">
                          <SearchIcon />
                        </span>
                        <input
                          id="lic-detail-search"
                          name="detailSearch"
                          type="text"
                          className="lic-search-input"
                          placeholder="Search"
                          aria-label="Input for searching this list"
                          value={detailSearch}
                          onChange={(e) => setDetailSearch(e.target.value)}
                        />
                        {detailSearch && (
                          <button
                            type="button"
                            className="lic-search-clear"
                            aria-label="Clear search"
                            onClick={() => setDetailSearch('')}
                          >
                            <CloseIcon size={10} />
                          </button>
                        )}
                      </div>

                      <div className="lic-menu-wrap" data-lic-popover="detailView">
                        <button
                          type="button"
                          className="lic-cmd-icon-btn"
                          title="Change view"
                          aria-label="Change the style of the list: normal or compact"
                          onClick={() => setDetailViewMenuOpen((v) => !v)}
                        >
                          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                            <line x1="2" y1="4" x2="14" y2="4" />
                            <line x1="2" y1="8" x2="14" y2="8" />
                            <line x1="2" y1="12" x2="14" y2="12" />
                          </svg>
                          <ChevronDownIcon size={10} />
                        </button>
                        {detailViewMenuOpen && (
                          <div className="lic-dropdown-menu lic-dropdown-menu--right" role="menu">
                            {['normal', 'compact'].map((mode) => (
                              <button
                                key={mode}
                                type="button"
                                role="menuitemradio"
                                aria-checked={detailDensity === mode}
                                className="lic-dropdown-item"
                                onClick={() => {
                                  setDetailDensity(mode);
                                  setDetailViewMenuOpen(false);
                                }}
                              >
                                <span className="lic-check-mark">
                                  {detailDensity === mode ? '✓' : ''}
                                </span>
                                <span>{mode === 'normal' ? 'Normal list' : 'Compact list'}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Grouped Treegrid Members Table */}
                  <div className="lic-table-wrap">
                    <table
                      className={`lic-table lic-members-table${
                        detailDensity === 'compact' ? ' is-compact' : ''
                      }`}
                    >
                      <thead>
                        <tr>
                          <th className="lic-th-check">
                            <input
                              type="checkbox"
                              aria-label="Select all"
                              checked={allMembersSelected}
                              onChange={toggleSelectAllMembers}
                            />
                          </th>
                          <th className="lic-th-chev" aria-label="Expand or collapse group" />
                          <th style={{ width: '34%' }}>Name</th>
                          <th className="lic-th-more" aria-label="More actions" />
                          <th style={{ width: '16%' }}>Type</th>
                          <th style={{ width: '16%' }}>Assigned licenses</th>
                          <th>Username</th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* Parent Subscription Row */}
                        <tr className="lic-group-row">
                          <td className="lic-td-check">
                            <input
                              type="checkbox"
                              aria-label="Select subscription group"
                              checked={allMembersSelected}
                              onChange={toggleSelectAllMembers}
                            />
                          </td>
                          <td className="lic-td-chev">
                            <button
                              type="button"
                              className={`lic-chev-btn${groupExpanded ? ' is-expanded' : ''}`}
                              aria-label={groupExpanded ? 'Collapse group' : 'Expand group'}
                              onClick={() => setGroupExpanded((v) => !v)}
                            >
                              <ChevronDownIcon size={12} />
                            </button>
                          </td>
                          <td className="lic-group-name-cell">
                            {selectedLicense.subscriptionLabel}
                          </td>
                          <td className="lic-td-more">
                            <button
                              type="button"
                              className="lic-dots-btn"
                              title="View more actions"
                              onClick={() => navigate('/billing/products')}
                            >
                              ⋮
                            </button>
                          </td>
                          <td>Subscription</td>
                          <td>{selectedLicense.assignedCount}</td>
                          <td>Doesn&apos;t apply</td>
                        </tr>

                        {/* Child Assigned User Rows */}
                        {groupExpanded &&
                          filteredDetailMembers.map((member) => {
                            const checked = selectedMemberIds.includes(member.id);
                            return (
                              <tr key={member.id} className={checked ? 'is-selected' : ''}>
                                <td className="lic-td-check">
                                  <input
                                    type="checkbox"
                                    aria-label={`Select ${member.name}`}
                                    checked={checked}
                                    onChange={() => toggleMemberCheck(member.id)}
                                  />
                                </td>
                                <td className="lic-td-chev" />
                                <td>
                                  <div className="lic-member-cell">
                                    <span
                                      className="lic-member-avatar"
                                      style={{ backgroundColor: member.color }}
                                      aria-hidden="true"
                                    >
                                      {member.initials}
                                    </span>
                                    <span className="lic-member-name">{member.name}</span>
                                  </div>
                                </td>
                                <td className="lic-td-more" data-lic-row-menu={member.id}>
                                  <div className="lic-menu-wrap">
                                    <button
                                      type="button"
                                      className="lic-dots-btn"
                                      aria-label={`More actions for ${member.name}`}
                                      onClick={() =>
                                        setOpenMemberMenuId((curr) =>
                                          curr === member.id ? null : member.id
                                        )
                                      }
                                    >
                                      ⋮
                                    </button>
                                    {openMemberMenuId === member.id && (
                                      <div className="lic-dropdown-menu" role="menu">
                                        <button
                                          type="button"
                                          role="menuitem"
                                          className="lic-dropdown-item"
                                          onClick={() => openManageApps([member.id])}
                                        >
                                          Manage apps &amp; services
                                        </button>
                                        <button
                                          type="button"
                                          role="menuitem"
                                          className="lic-dropdown-item"
                                          onClick={() => handleUnassignMembers([member.id])}
                                        >
                                          Unassign this member
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td>User</td>
                                <td />
                                <td>{member.username}</td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* Detail Tab 2: Errors & Issues */
                <div className="lic-errors-view">
                  <p className="lic-detail-intro">
                    Fix licensing errors, and view members who did not receive licenses.
                  </p>

                  <div className="lic-errors-split">
                    <nav className="lic-errors-nav" aria-label="Errors and Issues navigation">
                      <button
                        type="button"
                        className={`lic-errors-nav-item${
                          errorsSubTab === 'errors' ? ' is-active' : ''
                        }`}
                        onClick={() => setErrorsSubTab('errors')}
                      >
                        Licensing errors (0)
                      </button>
                      <button
                        type="button"
                        className={`lic-errors-nav-item${
                          errorsSubTab === 'without' ? ' is-active' : ''
                        }`}
                        onClick={() => setErrorsSubTab('without')}
                      >
                        Members without licenses (0)
                      </button>
                    </nav>

                    <div className="lic-errors-main">
                      <h3 className="lic-errors-h3">
                        {errorsSubTab === 'errors'
                          ? 'Licensing errors'
                          : 'Members without licenses'}
                      </h3>
                      <p className="lic-errors-sub">
                        {errorsSubTab === 'errors'
                          ? 'Select a member below to see details on their status and options for fixing their licensing error.'
                          : 'Members listed below belong to a group with this license but have not received a license.'}
                      </p>

                      <div className="lic-command-bar">
                        <div className="lic-cmd-left">
                          <button type="button" className="lic-cmd-btn is-disabled" disabled>
                            <span>Export to CSV</span>
                          </button>
                          <button type="button" className="lic-cmd-btn" onClick={handleRefresh}>
                            <span>Refresh</span>
                          </button>
                        </div>
                      </div>

                      <div className="lic-table-wrap">
                        <table className="lic-table">
                          <thead>
                            <tr>
                              <th className="lic-th-check">
                                <input type="checkbox" disabled aria-label="Select all" />
                              </th>
                              <th>Name ↑</th>
                              <th>Username</th>
                              <th>Error type</th>
                            </tr>
                          </thead>
                        </table>
                      </div>

                      <div className="lic-empty-state">
                        <h4>This page is empty</h4>
                        <p>
                          If there are any errors or issues with your license you will see them
                          here.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        ) : (
          /* ============================================================
             MAIN LICENSES PAGE (3 Pivot Tabs)
             ============================================================ */
          <>
            <h1 className="lic-page-title">Licenses</h1>

            {/* 3 Pivot Tabs (exact live Microsoft 365 Licenses tabs) */}
            <div className="lic-pivot-tabs" role="tablist">
              {['Subscriptions', 'Auto-claim policy', 'Perpetual software'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={`lic-pivot-tab${activeTab === tab ? ' is-selected' : ''}`}
                  onClick={() => handleTabSwitch(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {tabTransition ? (
              <div className="lic-loader-inline">
                <div className="lic-loader-text">Loading licenses, please wait...</div>
                <div className="lic-spinner" role="progressbar" aria-label="Loading licenses" />
              </div>
            ) : activeTab === 'Subscriptions' ? (
              /* ---------------- TAB 1: SUBSCRIPTIONS ---------------- */
              <div className="lic-tab-body">
                <div className="lic-intro">
                  <p>
                    Select a product to view and assign licenses. Each product below may contain
                    licenses from multiple subscriptions.{' '}
                    <a
                      href="https://learn.microsoft.com/en-GB/microsoft-365/admin/manage/assign-licenses-to-users"
                      target="_blank"
                      rel="noreferrer"
                      className="lic-inline-link"
                    >
                      Learn more about assigning licenses
                    </a>
                  </p>
                  <p>
                    Manage billing or buy more licenses in{' '}
                    <button
                      type="button"
                      className="lic-inline-link"
                      onClick={() => navigate('/billing/products')}
                    >
                      Your products
                    </button>
                    .
                  </p>
                </div>

                {/* Over-assigned Warning MessageBar (non-dismissible, shown when assigned > purchased) */}
                {hasOverAssigned && (
                  <div className="lic-msgbar lic-msgbar--warning" role="status">
                    <span className="lic-msgbar-icon">
                      <InfoCircleIcon />
                    </span>
                    <span className="lic-msgbar-text">
                      One or more products have more assigned licenses than available licenses.
                      Unassign licenses or{' '}
                      <button
                        type="button"
                        className="lic-msgbar-link"
                        onClick={() => navigate('/billing/purchase')}
                      >
                        buy more licenses
                      </button>
                      .
                    </span>
                  </div>
                )}

                {/* CommandBar */}
                <div className="lic-command-bar" role="toolbar" aria-label="Command bar">
                  <div className="lic-cmd-left">
                    <button
                      type="button"
                      className="lic-cmd-btn"
                      onClick={handleExportLicensesCsv}
                    >
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M8 2.5v7.5m0 0L5.2 7.2M8 10l2.8-2.8" />
                        <path d="M2.8 11.5v1.3c0 .4.3.7.7.7h9c.4 0 .7-.3.7-.7v-1.3" />
                      </svg>
                      <span>Export to CSV</span>
                    </button>
                    <button
                      type="button"
                      className="lic-cmd-btn"
                      onClick={handleRefresh}
                    >
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={isRefreshing ? 'lic-spin-icon' : ''}>
                        <path d="M13 8a5 5 0 1 1-1.4-3.5" />
                        <polyline points="13 2.5 13 5.5 10 5.5" />
                      </svg>
                      <span>Refresh</span>
                    </button>
                  </div>

                  <div className="lic-cmd-right">
                    <span className="lic-items-count">
                      {filteredLicenses.length}{' '}
                      {filteredLicenses.length === 1 ? 'item' : 'items'}
                    </span>

                    <div className="lic-search-box">
                      <span className="lic-search-icon">
                        <SearchIcon />
                      </span>
                      <input
                        id="lic-search-subscriptions"
                        name="licenseSearch"
                        type="text"
                        className="lic-search-input"
                        placeholder="Search"
                        aria-label="Search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          className="lic-search-clear"
                          aria-label="Clear search"
                          onClick={() => setSearchQuery('')}
                        >
                          <CloseIcon size={10} />
                        </button>
                      )}
                    </div>

                    <div className="lic-menu-wrap" data-lic-popover="viewMenu">
                      <button
                        type="button"
                        className="lic-cmd-icon-btn"
                        title="Change view"
                        aria-label="Change the style of the list: normal or compact"
                        aria-expanded={viewMenuOpen}
                        onClick={() => setViewMenuOpen((v) => !v)}
                      >
                        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                          <line x1="2" y1="4" x2="14" y2="4" />
                          <line x1="2" y1="8" x2="14" y2="8" />
                          <line x1="2" y1="12" x2="14" y2="12" />
                        </svg>
                        <ChevronDownIcon size={10} />
                      </button>

                      {viewMenuOpen && (
                        <div className="lic-dropdown-menu lic-dropdown-menu--right" role="menu">
                          <button
                            type="button"
                            role="menuitemradio"
                            aria-checked={listDensity === 'normal'}
                            className="lic-dropdown-item"
                            onClick={() => {
                              setListDensity('normal');
                              setViewMenuOpen(false);
                            }}
                          >
                            <span className="lic-check-mark">
                              {listDensity === 'normal' ? '✓' : ''}
                            </span>
                            <span>Normal list</span>
                          </button>
                          <button
                            type="button"
                            role="menuitemradio"
                            aria-checked={listDensity === 'compact'}
                            className="lic-dropdown-item"
                            onClick={() => {
                              setListDensity('compact');
                              setViewMenuOpen(false);
                            }}
                          >
                            <span className="lic-check-mark">
                              {listDensity === 'compact' ? '✓' : ''}
                            </span>
                            <span>Compact list</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Filter Pill Bar */}
                <div className="lic-filters-row" role="region" aria-label="Filters:">
                  <span className="lic-filters-label">Filters:</span>
                  <div className="lic-menu-wrap" data-lic-popover="acctType">
                    <button
                      type="button"
                      className="lic-filter-pill"
                      aria-expanded={filterOpen}
                      onClick={() => {
                        setDraftAccountTypes([...accountTypes]);
                        setFilterOpen((v) => !v);
                      }}
                    >
                      <span className="lic-pill-key">Account type:</span>{' '}
                      <span className="lic-pill-val">{filterPillSummary}</span>
                    </button>

                    {filterOpen && (
                      <div className="lic-filter-popover" role="dialog" aria-label="Account type filter">
                        {['Organization', 'Self-service'].map((opt) => (
                          <label key={opt} className="lic-popover-check">
                            <input
                              type="checkbox"
                              checked={draftAccountTypes.includes(opt)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setDraftAccountTypes((prev) => [...prev, opt]);
                                } else {
                                  setDraftAccountTypes((prev) => prev.filter((item) => item !== opt));
                                }
                              }}
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                        <div className="lic-popover-footer">
                          <button
                            type="button"
                            className="lic-primary-btn lic-btn-sm"
                            disabled={!isFilterChanged}
                            onClick={() => {
                              setAccountTypes([...draftAccountTypes]);
                              setFilterOpen(false);
                            }}
                          >
                            Apply
                          </button>
                          <button
                            type="button"
                            className="lic-default-btn lic-btn-sm"
                            onClick={() => setFilterOpen(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4-Column Subscriptions Table (exact live columns & HorizontalBarChart) */}
                <div className="lic-table-wrap">
                  <table className={`lic-table${listDensity === 'compact' ? ' is-compact' : ''}`}>
                    <thead>
                      <tr>
                        <th className="lic-th-name">
                          <button
                            type="button"
                            className="lic-th-sort-btn"
                            onClick={() => handleSort('name')}
                          >
                            <span>Name</span>
                            {sortConfig.key === 'name' && (
                              <span className="lic-sort-arrow" aria-hidden="true">
                                {sortConfig.dir === 'asc' ? '↑' : '↓'}
                              </span>
                            )}
                          </button>
                        </th>
                        <th className="lic-th-avail">
                          <button
                            type="button"
                            className="lic-th-sort-btn"
                            onClick={() => handleSort('available')}
                          >
                            <span>Available licenses</span>
                            {sortConfig.key === 'available' && (
                              <span className="lic-sort-arrow" aria-hidden="true">
                                {sortConfig.dir === 'asc' ? '↑' : '↓'}
                              </span>
                            )}
                          </button>
                        </th>
                        <th className="lic-th-assigned">Assigned licenses</th>
                        <th className="lic-th-type">
                          <button
                            type="button"
                            className="lic-th-sort-btn"
                            onClick={() => handleSort('accountType')}
                          >
                            <span>Account type</span>
                            {sortConfig.key === 'accountType' && (
                              <span className="lic-sort-arrow" aria-hidden="true">
                                {sortConfig.dir === 'asc' ? '↑' : '↓'}
                              </span>
                            )}
                          </button>
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredLicenses.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="lic-empty-cell">
                            <div className="lic-empty-state">
                              <h4>No licenses found</h4>
                              <p>Try adjusting your search query or Account type filter.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredLicenses.map((lic) => {
                          const available = Math.max(0, lic.purchased - lic.assignedCount);
                          const isOver = lic.assignedCount > lic.purchased;
                          const pct = lic.purchased
                            ? Math.min(100, (lic.assignedCount / lic.purchased) * 100)
                            : 100;

                          return (
                            <tr
                              key={lic.id}
                              className="lic-clickable-row"
                              onClick={() => openLicenseDetails(lic)}
                            >
                              <td className="lic-td-name">
                                <button
                                  type="button"
                                  className="lic-name-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openLicenseDetails(lic);
                                  }}
                                >
                                  <LicenseProductIcon license={lic} size={24} />
                                  <span className="lic-name-text">{lic.name}</span>
                                </button>
                              </td>
                              <td className="lic-td-avail">{available}</td>
                              <td className="lic-td-assigned">
                                <div className="lic-bar-cell">
                                  {lic.barTone === 'unmetered' ? (
                                    <div className="lic-bar-track lic-bar-track--charcoal">
                                      <div
                                        className="lic-bar-fill"
                                        style={{
                                          width: `${Math.max(1.5, pct)}%`,
                                          backgroundColor: '#7751b5',
                                        }}
                                      />
                                    </div>
                                  ) : (
                                    <div className="lic-bar-track">
                                      <div
                                        className="lic-bar-fill"
                                        style={{
                                          width: `${isOver ? 100 : pct}%`,
                                          backgroundColor: isOver ? '#e07b24' : '#7751b5',
                                        }}
                                      />
                                    </div>
                                  )}
                                  <span className="lic-ratio-text">
                                    {lic.assignedCount}/{lic.purchased}
                                  </span>
                                </div>
                              </td>
                              <td className="lic-td-type">{lic.accountType}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : activeTab === 'Auto-claim policy' ? (
              /* ---------------- TAB 2: AUTO-CLAIM POLICY ---------------- */
              <div className="lic-tab-body">
                {showAutoClaimBar && (
                  <div className="lic-msgbar lic-msgbar--info" role="status">
                    <span className="lic-msgbar-icon">
                      <InfoCircleIcon />
                    </span>
                    <span className="lic-msgbar-text">
                      You need a product with a supported app to create an auto-claim policy.
                    </span>
                    <button
                      type="button"
                      className="lic-msgbar-close"
                      aria-label="Close message bar"
                      onClick={() => setShowAutoClaimBar(false)}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                )}

                <p className="lic-intro-single">
                  Auto-claim policies save you and your users time by allowing them to claim a
                  product license the first time they sign in to an app. Set which app a person uses
                  to claim a license, and which product the license will come from.{' '}
                  <a
                    href="https://learn.microsoft.com/en-GB/microsoft-365/admin/manage/auto-claim-policies"
                    target="_blank"
                    rel="noreferrer"
                    className="lic-inline-link"
                  >
                    Learn more about auto-claim policies
                  </a>
                </p>

                <div className="lic-command-bar">
                  <div className="lic-cmd-left">
                    <button type="button" className="lic-cmd-btn is-disabled" disabled>
                      <span>Refresh</span>
                    </button>
                  </div>
                  <div className="lic-cmd-right">
                    <span className="lic-items-count">0 items</span>
                  </div>
                </div>

                <div className="lic-table-wrap">
                  <table className="lic-table">
                    <thead>
                      <tr>
                        <th className="lic-th-check">
                          <input type="checkbox" disabled aria-label="Select all" />
                        </th>
                        <th>Policy name</th>
                        <th>Auto-claim app</th>
                        <th>Product assigned</th>
                        <th>Available licenses</th>
                        <th>Status</th>
                        <th>License group</th>
                      </tr>
                    </thead>
                  </table>
                </div>

                <div className="lic-empty-state lic-empty-state--autoclaim">
                  <h4>
                    {autoClaimEnabled
                      ? 'Auto-claim setting is turned on'
                      : 'Add an auto-claim policy to get started'}
                  </h4>
                  {autoClaimEnabled ? (
                    <p>
                      Users can auto-claim eligible licenses when signing in. No policies have been
                      created yet.
                    </p>
                  ) : (
                    <>
                      <p>Select Turn on setting so you can create an auto-claim policy.</p>
                      <p className="lic-empty-small">This turns on this setting:</p>
                      <p className="lic-empty-setting">
                        Let users auto-claim licenses the first time they sign in
                      </p>
                      <button
                        type="button"
                        className="lic-primary-btn"
                        onClick={() => {
                          setAutoClaimEnabled(true);
                          showToast('Auto-claim license setting turned on.');
                        }}
                      >
                        Turn on setting
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* ---------------- TAB 3: PERPETUAL SOFTWARE ---------------- */
              <div className="lic-tab-body">
                <div className="lic-intro">
                  <p>
                    This view gives the complete license position for this billing account across
                    different purchases by their versions and billing profiles.
                  </p>
                  <p>
                    Get downloads and keys from{' '}
                    <button
                      type="button"
                      className="lic-inline-link"
                      onClick={() => navigate('/billing/products')}
                    >
                      Your Products
                    </button>
                  </p>
                </div>

                <div className="lic-billing-block">
                  <div className="lic-billing-label">Billing account view</div>
                  <div className="lic-billing-line">
                    <span>Products connected to </span>
                    <button
                      type="button"
                      className="lic-inline-link"
                      onClick={() => navigate('/billing/accounts')}
                    >
                      <span>{perpetualAccount.name}</span>
                      <ExternalLinkIcon />
                    </button>
                    <span> ({perpetualAccount.shortType})</span>
                  </div>
                  <button
                    type="button"
                    className="lic-inline-link"
                    onClick={() => setShowBillingDrawer(true)}
                  >
                    Change billing account
                  </button>
                </div>

                <div className="lic-command-bar">
                  <div className="lic-cmd-left">
                    <button type="button" className="lic-cmd-btn is-disabled" disabled>
                      <span>Export To CSV</span>
                    </button>
                    <button type="button" className="lic-cmd-btn" onClick={handleRefresh}>
                      <span>Refresh</span>
                    </button>
                  </div>
                  <div className="lic-cmd-right">
                    <span className="lic-items-count">0 items</span>
                    <div className="lic-search-box">
                      <span className="lic-search-icon">
                        <SearchIcon />
                      </span>
                      <input
                        id="lic-perpetual-search"
                        name="perpetualSearch"
                        type="text"
                        className="lic-search-input"
                        placeholder="Search"
                        value={perpetualSearch}
                        onChange={(e) => setPerpetualSearch(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="lic-empty-state">
                  <h4>No perpetual software found</h4>
                  <p>You don&apos;t have any perpetual software licenses for this billing account.</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>


      {/* ============================================================
          PANEL 1: ASSIGN LICENSES (exact live slide-over drawer)
         ============================================================ */}
      {showAssignPanel && selectedLicense && (
        <div
          className="lic-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowAssignPanel(false);
          }}
        >
          <div className="lic-drawer lic-drawer--assign" role="dialog" aria-label="Assign licenses">
            <div className="lic-drawer-header">
              <h1>Assign licenses</h1>
              <button
                type="button"
                className="lic-drawer-close-text"
                onClick={() => setShowAssignPanel(false)}
              >
                Close
              </button>
            </div>

            <form className="lic-drawer-form" onSubmit={handleConfirmAssign}>
              <div className="lic-drawer-body">
                <p className="lic-drawer-desc">
                  Assign licenses for {selectedLicense.name} to members or groups in your
                  organization, a maximum of 20 at a time.
                </p>

                {/* People Picker */}
                <div className="lic-field-block">
                  <label htmlFor="lic-people-picker" className="lic-field-label">
                    Search for a name or email address
                  </label>
                  <div className="lic-picker-box">
                    {pickedUsers.map((u) => (
                      <span key={u.id} className="lic-picker-chip">
                        <span>{u.name}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${u.name}`}
                          onClick={() =>
                            setPickedUsers((prev) => prev.filter((item) => item.id !== u.id))
                          }
                        >
                          <CloseIcon size={9} />
                        </button>
                      </span>
                    ))}
                    <input
                      id="lic-people-picker"
                      name="peoplePicker"
                      type="text"
                      placeholder={
                        pickedUsers.length === 0 ? 'Search for a name or email address' : ''
                      }
                      value={pickerQuery}
                      onChange={(e) => setPickerQuery(e.target.value)}
                    />
                  </div>

                  {pickerQuery.trim().length > 0 && (
                    <div className="lic-picker-suggestions">
                      {unassignedCandidates.length > 0 ? (
                        unassignedCandidates.slice(0, 6).map((cand) => (
                          <button
                            key={cand.id}
                            type="button"
                            className="lic-picker-opt"
                            onClick={() => {
                              setPickedUsers((prev) => [...prev, cand]);
                              setPickerQuery('');
                            }}
                          >
                            <span
                              className="lic-member-avatar lic-member-avatar--sm"
                              style={{ backgroundColor: cand.color }}
                            >
                              {cand.initials}
                            </span>
                            <span className="lic-picker-opt-text">
                              <strong>{cand.name}</strong>
                              <span>{cand.username}</span>
                            </span>
                          </button>
                        ))
                      ) : (
                        <div className="lic-picker-empty">No matching unassigned members found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Subscription Selector */}
                <div className="lic-field-block">
                  <label htmlFor="lic-sub-select" className="lic-field-label">
                    Select the subscription you want to assign
                  </label>
                  <select id="lic-sub-select" className="lic-select" defaultValue="default">
                    <option value="default">
                      {selectedLicense.subscriptionLabel.replace(
                        /\(\d+ purchased\)/,
                        `(${Math.max(
                          0,
                          selectedLicense.purchased - selectedLicense.assignedCount
                        )} of ${selectedLicense.purchased} available licenses)`
                      )}
                    </option>
                  </select>
                </div>

                {/* Select apps and services accordion */}
                <div className="lic-accordion">
                  <button
                    type="button"
                    className="lic-accordion-trigger"
                    aria-expanded={appsAccordionOpen}
                    onClick={() => setAppsAccordionOpen((v) => !v)}
                  >
                    <span>Select apps and services</span>
                    <span className={`lic-acc-chev${appsAccordionOpen ? ' is-open' : ''}`}>
                      <ChevronDownIcon size={12} />
                    </span>
                  </button>

                  {appsAccordionOpen && (
                    <div className="lic-accordion-body">
                      {(selectedLicense.servicePlans || []).map((plan) => (
                        <label
                          key={plan}
                          className={`lic-popover-check${
                            pickedUsers.length === 0 ? ' is-disabled' : ''
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={enabledServicePlans.includes(plan)}
                            disabled={pickedUsers.length === 0}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setEnabledServicePlans((prev) => [...prev, plan]);
                              } else {
                                setEnabledServicePlans((prev) => prev.filter((p) => p !== plan));
                              }
                            }}
                          />
                          <span>{plan}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="lic-drawer-footer">
                <button
                  type="submit"
                  className="lic-primary-btn"
                  disabled={pickedUsers.length === 0}
                >
                  Assign licenses
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          PANEL 2: MANAGE APPS & SERVICES
         ============================================================ */}
      {manageAppsUserIds && selectedLicense && (
        <div
          className="lic-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setManageAppsUserIds(null);
          }}
        >
          <div className="lic-drawer" role="dialog" aria-label="Manage apps and services">
            <div className="lic-drawer-header">
              <h1>Manage apps &amp; services</h1>
              <button
                type="button"
                className="lic-drawer-close-text"
                onClick={() => setManageAppsUserIds(null)}
              >
                Close
              </button>
            </div>
            <div className="lic-drawer-body">
              <p className="lic-drawer-desc">
                Select which apps and services are enabled for the {manageAppsUserIds.length}{' '}
                selected member{manageAppsUserIds.length > 1 ? 's' : ''} under{' '}
                <strong>{selectedLicense.name}</strong>.
              </p>
              <div className="lic-accordion-body">
                {(selectedLicense.servicePlans || []).map((plan) => (
                  <label key={plan} className="lic-popover-check">
                    <input
                      type="checkbox"
                      checked={draftManagedPlans.includes(plan)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setDraftManagedPlans((prev) => [...prev, plan]);
                        } else {
                          setDraftManagedPlans((prev) => prev.filter((p) => p !== plan));
                        }
                      }}
                    />
                    <span>{plan}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="lic-drawer-footer">
              <button
                type="button"
                className="lic-primary-btn"
                onClick={() => {
                  setManageAppsUserIds(null);
                  showToast(
                    `Updated apps and services for ${manageAppsUserIds.length} member${
                      manageAppsUserIds.length > 1 ? 's' : ''
                    }.`
                  );
                }}
              >
                Save changes
              </button>
              <button
                type="button"
                className="lic-default-btn"
                onClick={() => setManageAppsUserIds(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          PANEL 3: CHANGE BILLING ACCOUNT (Perpetual software tab)
         ============================================================ */}
      {showBillingDrawer && (
        <div
          className="lic-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowBillingDrawer(false);
          }}
        >
          <div className="lic-drawer" role="dialog" aria-label="Change billing account">
            <div className="lic-drawer-header">
              <h1>Change billing account</h1>
              <button
                type="button"
                className="lic-drawer-close-text"
                onClick={() => setShowBillingDrawer(false)}
              >
                Close
              </button>
            </div>
            <div className="lic-drawer-body">
              <p className="lic-drawer-desc">
                Select a billing account to view perpetual software licenses.
              </p>
              {[
                { name: 'Halal Food Authority', shortType: 'MCA', desc: 'Microsoft Customer Agreement' },
                { name: 'Halal Food Foundation', shortType: 'MOSA', desc: 'Microsoft Online Subscription Agreement' },
              ].map((acct) => (
                <button
                  key={acct.shortType}
                  type="button"
                  className={`lic-acct-card${
                    perpetualAccount.shortType === acct.shortType ? ' is-selected' : ''
                  }`}
                  onClick={() => {
                    setPerpetualAccount({ name: acct.name, shortType: acct.shortType });
                    setShowBillingDrawer(false);
                    showToast(`Switched billing account view to ${acct.name} (${acct.shortType}).`);
                  }}
                >
                  <strong>
                    {acct.name} ({acct.shortType})
                  </strong>
                  <span>{acct.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
