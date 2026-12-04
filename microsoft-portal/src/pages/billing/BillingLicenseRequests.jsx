import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../../config';
import SwitchToCopilotModal from '../../components/SwitchToCopilotModal';
import { TENANT_DIRECTORY_USERS } from './licensesData';
import {
  COPILOT_ICON_URL,
  INITIAL_LICENSE_REQUESTS,
  POLICY_PRODUCT_OPTIONS,
} from './licenseRequestsData';
import './BillingLicenseRequests.css';

function CloseIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
      <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
    </svg>
  );
}

function BackArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="13" y1="8" x2="3.5" y2="8" />
      <polyline points="7.5 4 3.5 8 7.5 12" />
    </svg>
  );
}

function InfoCircleIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" />
      <line x1="8" y1="7.2" x2="8" y2="11.2" strokeLinecap="round" />
      <circle cx="8" cy="4.9" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ChevronIcon({ expanded = false }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: 'transform 0.15s ease',
      }}
      aria-hidden="true"
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

function CopilotIcon({ size = 20, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src={COPILOT_ICON_URL}
        alt=""
        width={size}
        height={size}
        className={className}
        aria-hidden="true"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <img
      src="/ms-portal/icons/m365/copilot.svg"
      alt=""
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    />
  );
}

export default function BillingLicenseRequests() {
  const navigate = useNavigate();

  // Core requests & filter state
  const [requests, setRequests] = useState(INITIAL_LICENSE_REQUESTS);
  const [statusFilter, setStatusFilter] = useState('Pending'); // 'Pending' | 'Approved' | 'Rejected' | null
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [activeProductKey, setActiveProductKey] = useState('m365-copilot-addon');
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'dateRequested', dir: 'desc' });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [availTooltipOpen, setAvailTooltipOpen] = useState(false);

  // Active drawer state: null | 'details' | 'share' | 'assign' | 'policies' | 'addPolicy' | 'requestProcess'
  const [activeDrawer, setActiveDrawer] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerLoadingText, setDrawerLoadingText] = useState('Loading');

  // Drawer 1: Request details state
  const [detailRequestId, setDetailRequestId] = useState(null);
  const [detailPersonChecked, setDetailPersonChecked] = useState(true);

  // Drawer 2: Share license request details state
  const [shareReturnTo, setShareReturnTo] = useState(null); // null | 'details'
  const [shareQuery, setShareQuery] = useState('');
  const [shareRecipients, setShareRecipients] = useState([]);
  const [includePersonalMsg, setIncludePersonalMsg] = useState(false);
  const [personalMessage, setPersonalMessage] = useState('');

  // Drawer 4: License request policies state
  const [policies, setPolicies] = useState([]);
  const [ruleAccordionOpen, setRuleAccordionOpen] = useState(true);
  const [policyProduct, setPolicyProduct] = useState('');
  const [policyInstructions, setPolicyInstructions] = useState('');
  const [policyLink, setPolicyLink] = useState('');
  const [policyLinkTooltip, setPolicyLinkTooltip] = useState(false);

  // Drawer 5: Use your request process state
  const [savedOrgProcess, setSavedOrgProcess] = useState({
    enabled: false,
    message: '',
    docLink: '',
  });
  const [draftOrgProcess, setDraftOrgProcess] = useState({
    enabled: false,
    message: '',
    docLink: '',
  });

  // Toast feedback
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 3400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Close popovers on outside click & close drawer on Escape
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (filterMenuOpen && !e.target.closest('[data-lr-filter]')) {
        setFilterMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setFilterMenuOpen(false);
        setActiveDrawer(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [filterMenuOpen]);

  // Requests matching current status filter
  const statusFilteredRequests = useMemo(() => {
    if (!statusFilter) return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  // Build product groups for the left rail
  const productGroups = useMemo(() => {
    const map = new Map();
    statusFilteredRequests.forEach((req) => {
      const existing = map.get(req.productKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(req.productKey, {
          key: req.productKey,
          name: req.productName,
          iconUrl: req.productIconUrl,
          availableLicenses: req.availableLicenses,
          count: 1,
        });
      }
    });
    return Array.from(map.values());
  }, [statusFilteredRequests]);

  // Derive active product group (falls back to first available group)
  const activeProductGroup = useMemo(() => {
    if (productGroups.length === 0) return null;
    return productGroups.find((g) => g.key === activeProductKey) || productGroups[0];
  }, [productGroups, activeProductKey]);

  // Table rows scoped to active product group & sorted
  const visibleRequests = useMemo(() => {
    const base = activeProductGroup
      ? statusFilteredRequests.filter((r) => r.productKey === activeProductGroup.key)
      : [];

    const sorted = [...base].sort((a, b) => {
      let cmp = 0;
      if (sortConfig.key === 'dateRequested') {
        cmp = a.dateSortValue - b.dateSortValue;
      } else if (sortConfig.key === 'requesterName') {
        cmp = a.requesterName.localeCompare(b.requesterName);
      } else if (sortConfig.key === 'productName') {
        cmp = a.productName.localeCompare(b.productName);
      } else if (sortConfig.key === 'status') {
        cmp = a.status.localeCompare(b.status);
      }
      return sortConfig.dir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [statusFilteredRequests, activeProductGroup, sortConfig]);

  // Only keep selected IDs that exist in current visible table
  const activeSelectedIds = useMemo(() => {
    const visibleSet = new Set(visibleRequests.map((r) => r.id));
    return selectedIds.filter((id) => visibleSet.has(id));
  }, [selectedIds, visibleRequests]);

  const allVisibleSelected =
    visibleRequests.length > 0 && activeSelectedIds.length === visibleRequests.length;

  const detailRequest = useMemo(
    () => requests.find((r) => r.id === detailRequestId) || null,
    [requests, detailRequestId]
  );

  // Share people picker filtered results
  const sharePickerMatches = useMemo(() => {
    const q = shareQuery.trim().toLowerCase();
    if (!q) return [];
    const pickedEmails = new Set(shareRecipients.map((u) => u.username.toLowerCase()));
    return TENANT_DIRECTORY_USERS.filter(
      (u) =>
        !pickedEmails.has(u.username.toLowerCase()) &&
        (u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [shareQuery, shareRecipients]);

  const openDrawerWithBriefLoad = (drawerKey, loadingLabel = 'Loading') => {
    setActiveDrawer(drawerKey);
    setDrawerLoadingText(loadingLabel);
    setDrawerLoading(true);
    setTimeout(() => {
      setDrawerLoading(false);
    }, 240);
  };

  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'dateRequested' ? 'desc' : 'asc' }
    );
  };

  const handleToggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleRequests.map((r) => r.id));
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('License requests refreshed.');
    }, 450);
  };

  const handleExportCsv = () => {
    const headers = [
      'Product requested',
      'Requester',
      'Requester email',
      'Request status',
      'Available licenses',
      'Date requested',
      'Business justification',
      'Trial user',
    ];
    const rows = visibleRequests.map((r) => [
      r.productName,
      r.requesterName,
      r.requesterEmail,
      r.status,
      r.availableLicenses === 0 ? 'None' : String(r.availableLicenses),
      r.dateRequested,
      r.businessJustification,
      r.trialUser,
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'LicenseRequests.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${visibleRequests.length} license ${visibleRequests.length === 1 ? 'request' : 'requests'} to CSV.`);
  };

  const handleOpenRequestDetails = (req) => {
    setDetailRequestId(req.id);
    setDetailPersonChecked(true);
    openDrawerWithBriefLoad('details', 'Loading');
  };

  const handleOpenPoliciesDrawer = () => {
    openDrawerWithBriefLoad('policies', 'Loading policies...');
  };

  const handleOpenShareDrawer = (fromDetails = false) => {
    setShareReturnTo(fromDetails ? 'details' : null);
    setShareQuery('');
    setShareRecipients([]);
    setIncludePersonalMsg(false);
    setPersonalMessage('');
    setActiveDrawer('share');
    setDrawerLoading(false);
  };

  const [copilotModalOpen, setCopilotModalOpen] = useState(false);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotMessage, setCopilotMessage] = useState('');

  const handleSwitchToCopilot = async () => {
    if (copilotLoading) return;
    setCopilotModalOpen(true);
    setCopilotLoading(true);
    setCopilotMessage('');

    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;

    try {
      if (token) {
        await fetch(`${API_URL}/api/billing/request-copilot`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            source: 'License requests',
            reference: 'Microsoft 365 Copilot (add-on)',
          }),
        });
      }
    } catch (err) {
      console.error('Switch to Copilot request error:', err);
    } finally {
      setTimeout(() => {
        setCopilotLoading(false);
        setCopilotMessage(
          'Your request has been sent. It will take several hours to reflect.'
        );
      }, 1400);
    }
  };

  const handleOpenAssignDrawer = () => {
    openDrawerWithBriefLoad('assign', 'Loading');
  };

  const handleOpenRequestProcessDrawer = () => {
    setDraftOrgProcess({ ...savedOrgProcess });
    setActiveDrawer('requestProcess');
    setDrawerLoading(false);
  };

  const handleRejectIds = (ids) => {
    if (!ids.length) return;
    const idSet = new Set(ids);
    setRequests((prev) =>
      prev.map((r) => (idSet.has(r.id) ? { ...r, status: 'Rejected' } : r))
    );
    setSelectedIds((prev) => prev.filter((id) => !idSet.has(id)));
    if (activeDrawer === 'details') {
      setActiveDrawer(null);
    }
    showToast(
      ids.length === 1
        ? 'License request rejected.'
        : `${ids.length} license requests rejected.`
    );
  };

  const handleToolbarApprove = () => {
    if (activeSelectedIds.length === 1) {
      const target = requests.find((r) => r.id === activeSelectedIds[0]);
      if (target) handleOpenRequestDetails(target);
    } else if (activeSelectedIds.length > 1) {
      handleOpenAssignDrawer();
    }
  };

  const handleSavePolicy = () => {
    if (!policyProduct || !policyInstructions.trim()) return;
    const newPolicy = {
      id: `pol-${Date.now()}`,
      product: policyProduct,
      instructions: policyInstructions.trim(),
      link: policyLink.trim(),
    };
    setPolicies((prev) => [...prev, newPolicy]);
    setPolicyProduct('');
    setPolicyInstructions('');
    setPolicyLink('');
    setActiveDrawer('policies');
    showToast(`Saved license request policy for ${newPolicy.product}.`);
  };

  const handleSaveOrgProcess = () => {
    setSavedOrgProcess({ ...draftOrgProcess });
    setActiveDrawer(null);
    showToast("Saved organization's request process settings.");
  };

  const isOrgProcessDirty =
    draftOrgProcess.enabled !== savedOrgProcess.enabled ||
    draftOrgProcess.message !== savedOrgProcess.message ||
    draftOrgProcess.docLink !== savedOrgProcess.docLink;

  const requestedCount = activeProductGroup ? activeProductGroup.count : 0;
  const unusedCount = activeProductGroup ? activeProductGroup.availableLicenses : 0;
  const chartMax = Math.max(requestedCount, unusedCount, 1);
  const requestedPct = requestedCount > 0 ? Math.max(8, (requestedCount / chartMax) * 100) : 0;
  const unusedPct = unusedCount > 0 ? Math.max(8, (unusedCount / chartMax) * 100) : 0;

  return (
    <div className="lr-page">
      {/* Top-right floating Copilot button */}
      <button
        type="button"
        className="lr-copilot-pill"
        title="Ask Copilot"
        aria-label="Copilot"
        onClick={() => navigate('/copilot/overview')}
      >
        <CopilotIcon size={20} />
      </button>

      {/* Toast confirmation banner */}
      {toastMsg && (
        <div className="lr-toast" role="status">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="3 8.5 6.5 12 13 4.5" />
          </svg>
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="lr-container">
        {/* Breadcrumb */}
        <nav className="lr-breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="lr-bc-link"
            onClick={() => navigate('/dashboard')}
          >
            Home
          </button>
          <span className="lr-bc-sep" aria-hidden="true">
            &gt;
          </span>
          <span className="lr-bc-current">License requests</span>
        </nav>

        {/* Page Title */}
        <h1 className="lr-page-title">License requests</h1>

        {/* Header Inline Action Bar */}
        <div className="lr-header-actions">
          <button
            type="button"
            id="licenseRequestPoliciesButtonId"
            className="lr-header-cmd"
            onClick={handleOpenPoliciesDrawer}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 2.5h5.5L12.5 5.5V13.5H4V2.5z" />
              <polyline points="9.5 2.5 9.5 5.5 12.5 5.5" />
              <line x1="6" y1="8.2" x2="10.5" y2="8.2" />
              <line x1="6" y1="10.8" x2="9.2" y2="10.8" />
            </svg>
            <span>License request policies</span>
          </button>

          <a
            href="https://learn.microsoft.com/en-GB/microsoft-365/commerce/licenses/manage-license-requests?wt.mc_id=365AdminCSH_macbilllicreqs_inproduct"
            target="_blank"
            rel="noreferrer"
            className="lr-header-cmd"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3.5 2.5h9v11h-9z" />
              <line x1="8" y1="7" x2="8" y2="10.6" />
              <circle cx="8" cy="5.1" r="0.65" fill="currentColor" stroke="none" />
            </svg>
            <span>About license requests</span>
          </a>
        </div>

        {/* Left Product Rail + Product Summary Dashboard Card (hidden when 0 items match filter) */}
        {activeProductGroup && (
          <div className="lr-summary-section">
            <nav className="lr-product-rail" aria-label="Requested products">
              {productGroups.map((group) => {
                const isActive = group.key === activeProductGroup.key;
                return (
                  <button
                    key={group.key}
                    type="button"
                    className={`lr-rail-item${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      setActiveProductKey(group.key);
                      setSelectedIds([]);
                    }}
                  >
                    <CopilotIcon size={20} className="lr-rail-icon" />
                    <span className="lr-rail-label">
                      {group.name} ({group.count})
                    </span>
                  </button>
                );
              })}
            </nav>

            <section
              className="lr-dashboard-card"
              aria-label={activeProductGroup.name}
            >
              <h2 className="lr-card-title">{activeProductGroup.name}</h2>

              <div className="lr-chart-group">
                <div className="lr-chart-row">
                  <span className="lr-chart-label">Licenses requested</span>
                  <div className="lr-chart-bar-line">
                    {requestedCount > 0 && (
                      <div
                        className="lr-chart-bar lr-chart-bar--teal"
                        style={{ width: `calc(${requestedPct}% - 24px)` }}
                      />
                    )}
                    <span className="lr-chart-value">{requestedCount}</span>
                  </div>
                </div>

                <div className="lr-chart-row">
                  <span className="lr-chart-label">Unused licenses</span>
                  <div className="lr-chart-bar-line">
                    {unusedCount > 0 && (
                      <div
                        className="lr-chart-bar lr-chart-bar--magenta"
                        style={{ width: `calc(${unusedPct}% - 24px)` }}
                      />
                    )}
                    <span className="lr-chart-value">{unusedCount}</span>
                  </div>
                </div>
              </div>

              <div className="lr-card-cta-wrap">
                <button
                  type="button"
                  className="lr-primary-btn lr-primary-btn--lg"
                  onClick={handleSwitchToCopilot}
                >
                  Switch to Copilot
                </button>
              </div>
            </section>
          </div>
        )}

        {/* CommandBar */}
        <div className="lr-command-bar" role="toolbar" aria-label="License requests command bar">
          <div className="lr-cmd-left">
            <button
              type="button"
              className="lr-cmd-btn"
              onClick={handleRefresh}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={isRefreshing ? 'lr-spin-icon' : ''}
                aria-hidden="true"
              >
                <path d="M13 8a5 5 0 1 1-1.4-3.5" />
                <polyline points="13 2.5 13 5.5 10 5.5" />
              </svg>
              <span>Refresh</span>
            </button>

            <button
              type="button"
              className="lr-cmd-btn"
              disabled={visibleRequests.length === 0}
              onClick={handleExportCsv}
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 2.5v7.5m0 0L5.2 7.2M8 10l2.8-2.8" />
                <path d="M2.8 11.5v1.3c0 .4.3.7.7.7h9c.4 0 .7-.3.7-.7v-1.3" />
              </svg>
              <span>Export requests</span>
            </button>

            {activeSelectedIds.length >= 1 && (
              <>
                <button
                  type="button"
                  className="lr-cmd-btn"
                  onClick={handleToolbarApprove}
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="3 8.5 6.5 12 13 4.5" />
                  </svg>
                  <span>Approve request</span>
                </button>

                <button
                  type="button"
                  className="lr-cmd-btn"
                  onClick={() => handleRejectIds(activeSelectedIds)}
                >
                  <CloseIcon size={13} />
                  <span>Reject request</span>
                </button>
              </>
            )}

            {activeSelectedIds.length === 1 && (
              <button
                type="button"
                className="lr-cmd-btn"
                onClick={() => handleOpenShareDrawer(false)}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9.5 3.5L13.5 7.5L9.5 11.5" />
                  <path d="M13.2 7.5H6.5C4.5 7.5 3 9 3 11v1.5" />
                </svg>
                <span>Share request</span>
              </button>
            )}
          </div>

          <div className="lr-cmd-right">
            <span className="lr-items-count" role="alert">
              {visibleRequests.length}{' '}
              {visibleRequests.length === 1 ? 'item' : 'items'}
            </span>

            <div className="lr-filter-wrap" data-lr-filter="status">
              <button
                type="button"
                className={`lr-filter-trigger${filterMenuOpen ? ' is-open' : ''}${
                  !statusFilter ? ' is-unfiltered' : ''
                }`}
                aria-haspopup="menu"
                aria-expanded={filterMenuOpen}
                onClick={() => setFilterMenuOpen((v) => !v)}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.2 3.2h11.6L9.4 8.4v4.4l-2.8-1.4V8.4L2.2 3.2z" />
                </svg>
                <span>{statusFilter || 'Filter'}</span>
              </button>

              {filterMenuOpen && (
                <div className="lr-filter-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className="lr-filter-menu-btn"
                    disabled={!statusFilter}
                    onClick={() => {
                      setStatusFilter(null);
                      setSelectedIds([]);
                      setFilterMenuOpen(false);
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2.5 3.2h11L9.4 8v3.8l-2.8-1.3V8L2.5 3.2z" />
                      <line x1="11.5" y1="10.5" x2="14.5" y2="13.5" />
                      <line x1="14.5" y1="10.5" x2="11.5" y2="13.5" />
                    </svg>
                    <span>Clear filter</span>
                  </button>

                  <div className="lr-filter-divider" />
                  <div className="lr-filter-section-title">Standard filters</div>

                  {['Approved', 'Pending', 'Rejected'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={statusFilter === st}
                      className="lr-filter-menu-btn"
                      onClick={() => {
                        setStatusFilter(st);
                        setSelectedIds([]);
                        setFilterMenuOpen(false);
                      }}
                    >
                      <span className="lr-filter-check" aria-hidden="true">
                        {statusFilter === st ? '✓' : ''}
                      </span>
                      <span>{st}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 8-Column Requests Table */}
        <div className="lr-table-wrap">
          <table className="lr-table" aria-label="License requests">
            <thead>
              <tr>
                <th className="lr-th-check">
                  <input
                    id="lr-select-all"
                    name="selectAllRequests"
                    type="checkbox"
                    className="lr-checkbox"
                    aria-label="Select product"
                    checked={allVisibleSelected}
                    disabled={visibleRequests.length === 0}
                    onChange={handleToggleSelectAll}
                  />
                </th>
                <th style={{ width: '240px' }}>
                  <button
                    type="button"
                    className="lr-th-sort-btn"
                    onClick={() => handleSort('productName')}
                  >
                    <span>Product requested</span>
                    {sortConfig.key === 'productName' && (
                      <span className="lr-sort-arrow" aria-hidden="true">
                        {sortConfig.dir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th style={{ width: '165px' }}>
                  <button
                    type="button"
                    className="lr-th-sort-btn"
                    onClick={() => handleSort('requesterName')}
                  >
                    <span>Requester</span>
                    {sortConfig.key === 'requesterName' && (
                      <span className="lr-sort-arrow" aria-hidden="true">
                        {sortConfig.dir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th style={{ width: '130px' }}>
                  <button
                    type="button"
                    className="lr-th-sort-btn"
                    onClick={() => handleSort('status')}
                  >
                    <span>Request status</span>
                    {sortConfig.key === 'status' && (
                      <span className="lr-sort-arrow" aria-hidden="true">
                        {sortConfig.dir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th style={{ width: '160px' }}>
                  <span className="lr-th-info-wrap">
                    <span>Available licenses</span>
                    <button
                      type="button"
                      className="lr-info-icon-btn"
                      aria-label="Shows total available licenses for the same product across all subscriptions."
                      onMouseEnter={() => setAvailTooltipOpen(true)}
                      onMouseLeave={() => setAvailTooltipOpen(false)}
                      onFocus={() => setAvailTooltipOpen(true)}
                      onBlur={() => setAvailTooltipOpen(false)}
                    >
                      <InfoCircleIcon size={14} />
                    </button>
                    {availTooltipOpen && (
                      <div className="lr-tooltip-callout" role="tooltip">
                        Shows total available licenses for the same product across all
                        subscriptions.
                      </div>
                    )}
                  </span>
                </th>
                <th style={{ width: '145px' }}>
                  <button
                    type="button"
                    className="lr-th-sort-btn"
                    onClick={() => handleSort('dateRequested')}
                  >
                    <span>Date requested</span>
                    {sortConfig.key === 'dateRequested' && (
                      <span className="lr-sort-arrow" aria-hidden="true">
                        {sortConfig.dir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </button>
                </th>
                <th style={{ width: '240px' }}>Business justification</th>
                <th style={{ width: '105px' }}>Trial user</th>
              </tr>
            </thead>

            <tbody>
              {visibleRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="lr-empty-cell">
                    <div className="lr-empty-state">
                      <h3 className="lr-empty-title">There are no requests to review</h3>
                      <p className="lr-empty-text">
                        No one in your organization has made a request yet.
                      </p>
                      <p className="lr-empty-text">
                        If you want, you can use your organization&apos;s request process.
                      </p>
                      <button
                        type="button"
                        className="lr-inline-link"
                        onClick={handleOpenRequestProcessDrawer}
                      >
                        Use your existing request process instead
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleRequests.map((req) => {
                  const isSelected = activeSelectedIds.includes(req.id);
                  return (
                    <tr
                      key={req.id}
                      className={`lr-row${isSelected ? ' is-selected' : ''}`}
                      onClick={() => handleOpenRequestDetails(req)}
                    >
                      <td
                        className="lr-td-check"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          id={`lr-select-${req.id}`}
                          name={`selectRequest_${req.id}`}
                          type="checkbox"
                          className="lr-checkbox"
                          aria-label={`Select request from ${req.requesterName}`}
                          checked={isSelected}
                          onChange={() => handleToggleRow(req.id)}
                        />
                      </td>
                      <td>{req.productName}</td>
                      <td>
                        <div className="lr-requester-cell">
                          <span
                            className="lr-avatar"
                            style={{ backgroundColor: req.avatarColor }}
                            aria-hidden="true"
                          >
                            {req.requesterInitials}
                          </span>
                          <span className="lr-requester-name">{req.requesterName}</span>
                        </div>
                      </td>
                      <td>{req.status}</td>
                      <td>{req.availableLicenses === 0 ? 'None' : req.availableLicenses}</td>
                      <td>{req.dateRequested}</td>
                      <td>{req.businessJustification}</td>
                      <td>{req.trialUser}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ====================================================================
          DRAWER 1: REQUEST DETAILS
          ==================================================================== */}
      {activeDrawer === 'details' && detailRequest && (
        <div
          className="lr-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDrawer(null);
          }}
        >
          <div className="lr-drawer lr-drawer--wide" role="dialog" aria-label={detailRequest.productName}>
            <div className="lr-drawer-top lr-drawer-top--end">
              <button
                type="button"
                className="lr-drawer-icon-btn"
                aria-label="Close"
                title="Close"
                onClick={() => setActiveDrawer(null)}
              >
                <CloseIcon size={15} />
              </button>
            </div>

            {drawerLoading ? (
              <div className="lr-drawer-body">
                <div className="lr-drawer-loader">
                  <div className="lr-spinner" role="progressbar" aria-label="Loading" />
                  <span>{drawerLoadingText}</span>
                </div>
              </div>
            ) : (
              <>
                <div className="lr-drawer-body">
                  <div className="lr-detail-prod-head">
                    <CopilotIcon size={32} className="lr-detail-prod-icon" />
                    <div>
                      <h2 className="lr-detail-prod-title">{detailRequest.productName}</h2>
                      <div className="lr-detail-prod-sub">1 license requested</div>
                    </div>
                  </div>

                  <div className="lr-meta-grid">
                    <div>
                      <div className="lr-meta-label">Requested by</div>
                      <div className="lr-meta-value">{detailRequest.requesterName}</div>
                      <div className="lr-meta-email">{detailRequest.requesterEmail}</div>
                    </div>
                    <div>
                      <div className="lr-meta-label">Date requested</div>
                      <div className="lr-meta-value">{detailRequest.dateRequested}</div>
                    </div>
                  </div>

                  <div className="lr-section-block">
                    <h3 className="lr-section-h2">Selected business justification</h3>
                    <p className="lr-section-p">
                      {detailRequest.businessJustification || 'None provided'}
                    </p>
                  </div>

                  <div className="lr-section-block">
                    <h3 className="lr-section-h2">People included in this request</h3>
                    <p className="lr-section-p">
                      The selected people will be assigned a license. If you don&apos;t want to
                      assign licenses, deselect them.
                    </p>
                    <label className="lr-person-check-row" htmlFor="lr-detail-person-check">
                      <input
                        id="lr-detail-person-check"
                        name="includeRequester"
                        type="checkbox"
                        className="lr-checkbox"
                        checked={detailPersonChecked}
                        onChange={(e) => setDetailPersonChecked(e.target.checked)}
                      />
                      <span className="lr-person-check-info">
                        <span className="lr-person-check-name">{detailRequest.requesterName}</span>
                        <span className="lr-person-check-email">{detailRequest.requesterEmail}</span>
                      </span>
                    </label>
                  </div>

                  <div className="lr-section-block">
                    <h3 className="lr-section-h2">Grant product access</h3>
                    <div className="lr-msgbar" role="status">
                      <span className="lr-msgbar-icon">
                        <InfoCircleIcon size={15} />
                      </span>
                      <span>
                        Your organization doesn&apos;t subscribe to this product yet. You need to{' '}
                        <button
                          type="button"
                          className="lr-msgbar-link"
                          onClick={() => navigate('/billing/purchase')}
                        >
                          buy a subscription
                        </button>{' '}
                        before you can assign licenses.
                      </span>
                    </div>

                    <div className="lr-radio-group">
                      <div>
                        <label className="lr-radio-row is-disabled">
                          <input type="radio" name="grantMethod" checked disabled readOnly />
                          <span>Grant access directly to each user</span>
                        </label>
                        <div style={{ marginTop: 8 }}>
                          <select
                            className="lr-disabled-select"
                            disabled
                            aria-label="Subscription availability"
                            value="none"
                          >
                            <option value="none">No licenses available</option>
                          </select>
                        </div>
                      </div>

                      <label className="lr-radio-row is-disabled">
                        <input type="radio" name="grantMethod" disabled readOnly />
                        <span>Add users to a security group that has access</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="lr-drawer-footer">
                  {detailPersonChecked ? (
                    <button
                      type="button"
                      className="lr-primary-btn"
                      disabled={detailRequest.availableLicenses === 0}
                    >
                      Approve (1)
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="lr-primary-btn"
                      onClick={() => handleRejectIds([detailRequest.id])}
                    >
                      Reject (1)
                    </button>
                  )}

                  <button
                    type="button"
                    className="lr-default-btn"
                    onClick={() => handleOpenShareDrawer(true)}
                  >
                    Share request
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          DRAWER 2: SHARE LICENSE REQUEST DETAILS
          ==================================================================== */}
      {activeDrawer === 'share' && (
        <div
          className="lr-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDrawer(null);
          }}
        >
          <div className="lr-drawer lr-drawer--wide" role="dialog" aria-label="Share license request details">
            <div className={`lr-drawer-top${shareReturnTo ? '' : ' lr-drawer-top--end'}`}>
              {shareReturnTo && (
                <button
                  type="button"
                  className="lr-drawer-icon-btn"
                  aria-label="Back"
                  title="Back"
                  onClick={() => setActiveDrawer(shareReturnTo)}
                >
                  <BackArrowIcon />
                </button>
              )}
              <button
                type="button"
                className="lr-drawer-icon-btn"
                aria-label="Close"
                title="Close"
                onClick={() => setActiveDrawer(null)}
              >
                <CloseIcon size={15} />
              </button>
            </div>

            <div className="lr-drawer-body">
              <h2 className="lr-drawer-title">Share license request details</h2>
              <p className="lr-drawer-subtitle">
                Email the requests to someone else so that they can take action or to make them
                aware of the requests for licenses. The email will include requests for this
                product.
              </p>

              <div className="lr-field">
                <label className="lr-field-label" htmlFor="lr-share-picker">
                  <span>Select people to receive the license request summary</span>
                  <span className="lr-req-star">*</span>
                </label>

                <div className="lr-picker-box">
                  <div className="lr-picker-chips">
                    {shareRecipients.map((user) => (
                      <span key={user.username} className="lr-picker-chip">
                        <span
                          className="lr-picker-chip-avatar"
                          style={{ backgroundColor: user.color || '#0f6cbd' }}
                          aria-hidden="true"
                        >
                          {user.initials}
                        </span>
                        <span>{user.displayName}</span>
                        <button
                          type="button"
                          className="lr-picker-chip-rm"
                          aria-label={`Remove ${user.displayName}`}
                          onClick={() =>
                            setShareRecipients((prev) =>
                              prev.filter((u) => u.username !== user.username)
                            )
                          }
                        >
                          ×
                        </button>
                      </span>
                    ))}

                    <input
                      id="lr-share-picker"
                      type="text"
                      className="lr-picker-input"
                      placeholder="Search name or email"
                      value={shareQuery}
                      onChange={(e) => setShareQuery(e.target.value)}
                    />
                  </div>

                  {sharePickerMatches.length > 0 && (
                    <div className="lr-picker-results" role="listbox">
                      {sharePickerMatches.map((user) => (
                        <button
                          key={user.username}
                          type="button"
                          role="option"
                          aria-selected="false"
                          className="lr-picker-opt"
                          onClick={() => {
                            setShareRecipients((prev) => [...prev, user]);
                            setShareQuery('');
                          }}
                        >
                          <span
                            className="lr-avatar"
                            style={{ backgroundColor: user.color || '#0f6cbd' }}
                            aria-hidden="true"
                          >
                            {user.initials}
                          </span>
                          <span>
                            <span className="lr-picker-opt-name">{user.displayName}</span>
                            <span className="lr-picker-opt-email">{user.username}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <label className="lr-check-line" htmlFor="lr-share-personal-check">
                <input
                  id="lr-share-personal-check"
                  name="includePersonalMsg"
                  type="checkbox"
                  className="lr-checkbox"
                  checked={includePersonalMsg}
                  onChange={(e) => setIncludePersonalMsg(e.target.checked)}
                />
                <span>Include a personalized message</span>
              </label>

              {includePersonalMsg && (
                <div className="lr-field">
                  <textarea
                    className="lr-textarea"
                    placeholder="Add a personalized message..."
                    value={personalMessage}
                    onChange={(e) => setPersonalMessage(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="lr-drawer-footer">
              <button
                type="button"
                className="lr-primary-btn"
                disabled={shareRecipients.length === 0}
                onClick={() => {
                  const count = shareRecipients.length;
                  setActiveDrawer(null);
                  showToast(
                    `Shared license request summary with ${count} ${
                      count === 1 ? 'person' : 'people'
                    }.`
                  );
                }}
              >
                Share request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          DRAWER 3: ASSIGN {N} LICENSES TO {N} USERS (Buy and assign CTA)
          ==================================================================== */}
      {activeDrawer === 'assign' && activeProductGroup && (
        <div
          className="lr-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDrawer(null);
          }}
        >
          <div className="lr-drawer" role="dialog" aria-label={`Assign ${requestedCount} licenses to ${requestedCount} users`}>
            <div className="lr-drawer-top lr-drawer-top--end">
              <button
                type="button"
                className="lr-drawer-icon-btn"
                aria-label="Close"
                title="Close"
                onClick={() => setActiveDrawer(null)}
              >
                <CloseIcon size={15} />
              </button>
            </div>

            {drawerLoading ? (
              <div className="lr-drawer-body">
                <div className="lr-drawer-loader">
                  <div className="lr-spinner" role="progressbar" aria-label="Loading" />
                  <span>{drawerLoadingText}</span>
                </div>
              </div>
            ) : (
              <>
                <div className="lr-drawer-body">
                  <h2 className="lr-drawer-title">
                    Assign {requestedCount} {requestedCount === 1 ? 'license' : 'licenses'} to{' '}
                    {requestedCount} {requestedCount === 1 ? 'user' : 'users'}
                  </h2>

                  <div className="lr-section-block" style={{ marginTop: 18 }}>
                    <h3 className="lr-section-h2">Product requested</h3>
                    <div className="lr-assign-prod-row">
                      <CopilotIcon size={24} />
                      <span>{activeProductGroup.name}</span>
                    </div>
                    <div className="lr-assign-avail">
                      {activeProductGroup.availableLicenses} licenses available
                    </div>
                  </div>

                  <div className="lr-section-block">
                    <h3 className="lr-section-h2">Choose license assignment method</h3>
                    <div className="lr-msgbar" role="status">
                      <span className="lr-msgbar-icon">
                        <InfoCircleIcon size={15} />
                      </span>
                      <span>
                        Your organization doesn&apos;t subscribe to this product yet. You need to{' '}
                        <button
                          type="button"
                          className="lr-msgbar-link"
                          onClick={() => navigate('/billing/purchase')}
                        >
                          buy a subscription
                        </button>{' '}
                        before you can assign licenses.
                      </span>
                    </div>

                    <div className="lr-radio-group">
                      <div>
                        <label className="lr-radio-row is-disabled">
                          <input type="radio" name="assignMethod" checked disabled readOnly />
                          <span>Grant access directly to each user</span>
                        </label>
                        <div style={{ marginTop: 8 }}>
                          <select
                            className="lr-disabled-select"
                            disabled
                            aria-label="Available subscriptions"
                            value="none"
                          >
                            <option value="none">No licenses available</option>
                          </select>
                        </div>
                      </div>

                      <label className="lr-radio-row is-disabled">
                        <input type="radio" name="assignMethod" disabled readOnly />
                        <span>Add users to a security group that has access</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="lr-drawer-footer">
                  <button type="button" className="lr-primary-btn" disabled>
                    Assign licenses
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          DRAWER 4A: LICENSE REQUEST POLICIES (List / Empty View)
          ==================================================================== */}
      {activeDrawer === 'policies' && (
        <div
          className="lr-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDrawer(null);
          }}
        >
          <div className="lr-drawer" role="dialog" aria-label="License request policies">
            <div className="lr-drawer-top lr-drawer-top--end">
              <button
                type="button"
                className="lr-drawer-icon-btn"
                aria-label="Close"
                title="Close"
                onClick={() => setActiveDrawer(null)}
              >
                <CloseIcon size={15} />
              </button>
            </div>

            {drawerLoading ? (
              <div className="lr-drawer-body">
                <div className="lr-drawer-loader">
                  <div className="lr-spinner" role="progressbar" aria-label="Loading policies" />
                  <span>{drawerLoadingText}</span>
                </div>
              </div>
            ) : (
              <div className="lr-drawer-body">
                <h2 className="lr-drawer-title">License request policies</h2>
                <p className="lr-drawer-subtitle">
                  Set up license request policies in Microsoft 365 so users follow your
                  company&rsquo;s specific rules when requesting a product license.
                </p>

                {policies.length === 0 ? (
                  <div className="lr-policies-empty">
                    <h3 className="lr-policies-empty-title">No license request policies yet</h3>
                    <p className="lr-policies-empty-desc">
                      Select <strong>Add Policy</strong> to create one and guide users who request a
                      product license.
                    </p>
                    <button
                      type="button"
                      className="lr-primary-btn lr-policies-add-btn"
                      onClick={() => {
                        setPolicyProduct('');
                        setPolicyInstructions('');
                        setPolicyLink('');
                        setRuleAccordionOpen(true);
                        setActiveDrawer('addPolicy');
                      }}
                    >
                      Add Policy
                    </button>
                  </div>
                ) : (
                  <div>
                    <div style={{ marginBottom: 16 }}>
                      <button
                        type="button"
                        className="lr-primary-btn"
                        onClick={() => {
                          setPolicyProduct('');
                          setPolicyInstructions('');
                          setPolicyLink('');
                          setRuleAccordionOpen(true);
                          setActiveDrawer('addPolicy');
                        }}
                      >
                        Add Policy
                      </button>
                    </div>

                    {policies.map((pol) => (
                      <div key={pol.id} className="lr-policy-card">
                        <div className="lr-policy-card-head">
                          <span className="lr-policy-card-prod">{pol.product}</span>
                          <button
                            type="button"
                            className="lr-policy-delete"
                            onClick={() => {
                              setPolicies((prev) => prev.filter((p) => p.id !== pol.id));
                              showToast(`Deleted policy for ${pol.product}.`);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                        <p className="lr-policy-card-instr">{pol.instructions}</p>
                        {pol.link && <div className="lr-policy-card-link">{pol.link}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          DRAWER 4B: ADD A LICENSE REQUEST POLICY
          ==================================================================== */}
      {activeDrawer === 'addPolicy' && (
        <div
          className="lr-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDrawer(null);
          }}
        >
          <div className="lr-drawer" role="dialog" aria-label="Add a license request policy">
            <div className="lr-drawer-top lr-drawer-top--end">
              <button
                type="button"
                className="lr-drawer-icon-btn"
                aria-label="Close"
                title="Close"
                onClick={() => setActiveDrawer(null)}
              >
                <CloseIcon size={15} />
              </button>
            </div>

            <div className="lr-drawer-body">
              <h2 className="lr-drawer-title">Add a license request policy</h2>
              <p className="lr-drawer-subtitle">
                Create rules to guide users requesting a product license.
              </p>

              <button
                type="button"
                className="lr-rule-accordion-btn"
                aria-expanded={ruleAccordionOpen}
                onClick={() => setRuleAccordionOpen((v) => !v)}
              >
                <span>Product default rule</span>
                <ChevronIcon expanded={ruleAccordionOpen} />
              </button>

              {ruleAccordionOpen && (
                <div>
                  <p className="lr-section-p">
                    Select a product line and provide default instructions and a link for requesting
                    its license.
                  </p>

                  <div className="lr-field">
                    <label className="lr-field-label" htmlFor="lr-policy-product">
                      <span>Product</span>
                      <span className="lr-req-star">*</span>
                    </label>
                    <select
                      id="lr-policy-product"
                      className="lr-select"
                      value={policyProduct}
                      onChange={(e) => setPolicyProduct(e.target.value)}
                    >
                      <option value="">Select product</option>
                      {POLICY_PRODUCT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lr-field">
                    <label className="lr-field-label" htmlFor="lr-policy-instructions">
                      <span>Instructions</span>
                      <span className="lr-req-star">*</span>
                    </label>
                    <textarea
                      id="lr-policy-instructions"
                      className="lr-textarea"
                      placeholder='Add default instructions for users requesting this license (e.g., "Manager approval required")'
                      value={policyInstructions}
                      onChange={(e) => setPolicyInstructions(e.target.value)}
                    />
                  </div>

                  <div className="lr-field">
                    <div className="lr-th-info-wrap" style={{ marginBottom: 6 }}>
                      <label
                        className="lr-field-label"
                        htmlFor="lr-policy-link"
                        style={{ marginBottom: 0 }}
                      >
                        Link
                      </label>
                      <button
                        type="button"
                        className="lr-info-icon-btn"
                        aria-label="You can copy the URL from the app or service that you use for license requests."
                        onMouseEnter={() => setPolicyLinkTooltip(true)}
                        onMouseLeave={() => setPolicyLinkTooltip(false)}
                        onFocus={() => setPolicyLinkTooltip(true)}
                        onBlur={() => setPolicyLinkTooltip(false)}
                      >
                        <InfoCircleIcon size={14} />
                      </button>
                      {policyLinkTooltip && (
                        <div className="lr-tooltip-callout" role="tooltip">
                          You can copy the URL from the app or service that you use for license
                          requests.
                        </div>
                      )}
                    </div>
                    <input
                      id="lr-policy-link"
                      type="url"
                      className="lr-input"
                      placeholder="Add the link to start the license request"
                      value={policyLink}
                      onChange={(e) => setPolicyLink(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="lr-drawer-footer">
              <button
                type="button"
                className="lr-primary-btn"
                disabled={!policyProduct || !policyInstructions.trim()}
                onClick={handleSavePolicy}
              >
                Save
              </button>
              <button
                type="button"
                className="lr-default-btn"
                onClick={() => setActiveDrawer('policies')}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          DRAWER 5: USE YOUR REQUEST PROCESS
          ==================================================================== */}
      {activeDrawer === 'requestProcess' && (
        <div
          className="lr-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDrawer(null);
          }}
        >
          <div className="lr-drawer" role="dialog" aria-label="Use your request process">
            <div className="lr-drawer-top lr-drawer-top--end">
              <button
                type="button"
                className="lr-drawer-icon-btn"
                aria-label="Close"
                title="Close"
                onClick={() => setActiveDrawer(null)}
              >
                <CloseIcon size={15} />
              </button>
            </div>

            <div className="lr-drawer-body">
              <h2 className="lr-drawer-title">Use your request process</h2>
              <p className="lr-drawer-subtitle" style={{ marginBottom: 12 }}>
                If your organization has a process for users to request products, you can use it
                instead of the one here in the admin center.
              </p>
              <p className="lr-drawer-subtitle">
                Provide instructions for your request process in a message to your users and a link
                to documentation. When a user requests a product, they&apos;ll see your message and
                link so they can use your process.
              </p>

              <label className="lr-check-line" htmlFor="lr-org-process-check">
                <input
                  id="lr-org-process-check"
                  name="useOrgRequestProcess"
                  type="checkbox"
                  className="lr-checkbox"
                  checked={draftOrgProcess.enabled}
                  onChange={(e) =>
                    setDraftOrgProcess((prev) => ({ ...prev, enabled: e.target.checked }))
                  }
                />
                <span>Use my organization&apos;s request process</span>
              </label>

              <div className="lr-field">
                <label className="lr-field-label" htmlFor="lr-org-msg">
                  Message
                </label>
                <input
                  id="lr-org-msg"
                  type="text"
                  className="lr-input"
                  disabled={!draftOrgProcess.enabled}
                  placeholder="Example: Contact your helpdesk to make request using our request ticket."
                  value={draftOrgProcess.message}
                  onChange={(e) =>
                    setDraftOrgProcess((prev) => ({ ...prev, message: e.target.value }))
                  }
                />
              </div>

              <div className="lr-field">
                <label className="lr-field-label" htmlFor="lr-org-link">
                  Link to documentation (optional)
                </label>
                <input
                  id="lr-org-link"
                  type="url"
                  className="lr-input"
                  disabled={!draftOrgProcess.enabled}
                  placeholder="https://example.com."
                  value={draftOrgProcess.docLink}
                  onChange={(e) =>
                    setDraftOrgProcess((prev) => ({ ...prev, docLink: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="lr-drawer-footer">
              <button
                type="button"
                className="lr-primary-btn"
                disabled={!isOrgProcessDirty}
                onClick={handleSaveOrgProcess}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <SwitchToCopilotModal
        isOpen={copilotModalOpen}
        loading={copilotLoading}
        message={copilotMessage}
        onClose={() => setCopilotModalOpen(false)}
      />
    </div>
  );
}
