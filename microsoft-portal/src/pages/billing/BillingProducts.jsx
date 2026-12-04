import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../../config';
import {
  YP_BILLING_ACCOUNTS,
  INITIAL_SUBSCRIPTIONS,
  ALL_COLUMN_OPTIONS,
  STATUS_FILTER_OPTIONS,
  DEFAULT_MOSA_STATUSES,
  DEFAULT_MCA_STATUSES,
  BENEFITS_ITEMS,
} from './subscriptionsData';
import './BillingProducts.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

function BookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4.5C3 3.7 3.7 3 4.5 3H10v13.5H4.5C3.7 16.5 3 15.8 3 15V4.5Z" />
      <path d="M17 4.5C17 3.7 16.3 3 15.5 3H10v13.5h5.5c.8 0 1.5-.7 1.5-1.5V4.5Z" />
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

function ProductBadgeIcon({ type, size = 24 }) {
  if (type === 'ms4') {
    return (
      <svg width={size} height={size} viewBox="0 0 22 22" fill="none" aria-hidden="true" className="yp-row-icon">
        <rect x="1" y="1" width="9.5" height="9.5" fill="#F25022" />
        <rect x="11.5" y="1" width="9.5" height="9.5" fill="#7FBA00" />
        <rect x="1" y="11.5" width="9.5" height="9.5" fill="#00A4EF" />
        <rect x="11.5" y="11.5" width="9.5" height="9.5" fill="#FFB900" />
      </svg>
    );
  }
  /* Official Microsoft 365 hexagonal ribbon emblem (used on all MOSA rows in Your products) */
  return (
    <img
      src="/ms-portal/icons/m365/m365-hex.svg"
      alt=""
      width={size}
      height={size}
      className="yp-row-icon"
      aria-hidden="true"
    />
  );
}

function StatusCell({ status }) {
  const isDisabled = status === 'Disabled' || status === 'Expired' || status === 'Deleted';
  return (
    <span className="yp-status-cell">
      {isDisabled ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="yp-status-svg yp-status-svg--error">
          <circle cx="8" cy="8" r="7" fill="#c50f1f" />
          <line x1="4.8" y1="8" x2="11.2" y2="8" stroke="#ffffff" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="yp-status-svg yp-status-svg--active">
          <circle cx="8" cy="8" r="7" fill="#107c10" />
          <path d="M4.8 8.2l2.1 2.1 4.3-4.5" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span className="yp-status-text">{status}</span>
    </span>
  );
}

function HardwareEmptyIllustration() {
  return (
    <svg width="78" height="78" viewBox="0 0 78 78" fill="none" aria-hidden="true">
      <polygon points="39,13 55,22 39,31 23,22" fill="#2899F5" />
      <polygon points="39,31 55,22 55,40 39,49" fill="#0F6CBD" />
      <polygon points="39,31 23,22 23,40 39,49" fill="#004E8C" />
      <polygon points="22,42 33,48 22,54 11,48" fill="#00B7C3" />
      <polygon points="22,54 33,48 33,60 22,66" fill="#038387" />
      <polygon points="22,54 11,48 11,60 22,66" fill="#005B70" />
      <polygon points="56,42 67,48 56,54 45,48" fill="#E1DFDD" />
      <polygon points="56,54 67,48 67,60 56,66" fill="#C8C6C4" />
      <polygon points="56,54 45,48 45,60 56,66" fill="#A19F9D" />
    </svg>
  );
}

function getDefaultColumnsForAccount(accountId) {
  const isMca = accountId === 'hfa-mca';
  return ALL_COLUMN_OPTIONS.filter((col) => (isMca ? col.defaultMca : col.defaultMosa)).map(
    (col) => col.key
  );
}

function formatStatusPillSummary(selectedStatuses) {
  if (selectedStatuses.length === 0 || selectedStatuses.length === STATUS_FILTER_OPTIONS.length) {
    return 'All';
  }
  if (selectedStatuses.length <= 3) {
    return selectedStatuses.join(', ');
  }
  const first3 = selectedStatuses.slice(0, 3).join(', ');
  return `${first3} , +${selectedStatuses.length - 3}`;
}

export default function BillingProducts() {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  // Accounts & subscriptions state
  const [accounts, setAccounts] = useState(YP_BILLING_ACCOUNTS);
  const [activeAccountId, setActiveAccountId] = useState('hff-mosa');
  const [subscriptions, setSubscriptions] = useState(INITIAL_SUBSCRIPTIONS);

  // Top-level Pivot tabs
  const [activeTab, setActiveTab] = useState('Products'); // 'Products' | 'Software products' | 'Benefits' | 'Hardware'
  const [tabTransitioning, setTabTransitioning] = useState(false);

  // MessageBars & Toast
  const [dismissedErrorBar, setDismissedErrorBar] = useState(false);
  const [dismissedWarningBar, setDismissedWarningBar] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Products table UI state
  const [selectedRowId, setSelectedRowId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', dir: 'asc' });
  const [listDensity, setListDensity] = useState('standard'); // 'standard' | 'compact'
  const [visibleColumns, setVisibleColumns] = useState(() => getDefaultColumnsForAccount('hff-mosa'));
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter pills state
  const [statusFilter, setStatusFilter] = useState(DEFAULT_MOSA_STATUSES);
  const [billingProfileFilter, setBillingProfileFilter] = useState([]);
  const [assignedFilter, setAssignedFilter] = useState([]);
  const [extraFilters, setExtraFilters] = useState([]); // ['productType', 'pricingModel']
  const [productTypeFilter, setProductTypeFilter] = useState([]);
  const [pricingModelFilter, setPricingModelFilter] = useState([]);

  // Open filter popover & draft selections
  const [openPopover, setOpenPopover] = useState(null); // 'status' | 'billingProfile' | 'assigned' | 'productType' | 'pricingModel' | 'addFilter' | null
  const [draftValues, setDraftValues] = useState([]);

  // Row ⋮ menu state
  const [openRowMenuId, setOpenRowMenuId] = useState(null);

  // Secondary tabs search/filter state
  const [softwareSearch, setSoftwareSearch] = useState('');
  const [benefitsSearch, setBenefitsSearch] = useState('');
  const [benefitsCompact, setBenefitsCompact] = useState(false);
  const [selectedBenefit, setSelectedBenefit] = useState(null);
  const [hardwareSearch, setHardwareSearch] = useState('');
  const [hardwareRange, setHardwareRange] = useState('All orders');
  const [hardwareRangeOpen, setHardwareRangeOpen] = useState(false);

  // Right-hand slide-over panels
  const [showAccountDrawer, setShowAccountDrawer] = useState(false);
  const [draftAccountId, setDraftAccountId] = useState('hff-mosa');
  const [accountSearch, setAccountSearch] = useState('');
  const [showListOptionsDrawer, setShowListOptionsDrawer] = useState(false);
  const [draftDensity, setDraftDensity] = useState('standard');
  const [draftColumns, setDraftColumns] = useState(() => getDefaultColumnsForAccount('hff-mosa'));

  // In-canvas Subscription Details view
  const [detailSubId, setDetailSubId] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [partnerIdInput, setPartnerIdInput] = useState('');
  const [associatedPartners, setAssociatedPartners] = useState({});
  const [showHistoryList, setShowHistoryList] = useState(false);

  // Action drawers (Buy licenses, Remove licenses, Edit recurring billing, Edit billing frequency, Edit address, Included apps)
  const [actionDrawer, setActionDrawer] = useState(null); // { type, subId }
  const [licenseDelta, setLicenseDelta] = useState(1);
  const [draftRecurring, setDraftRecurring] = useState('On');
  const [draftFrequency, setDraftFrequency] = useState('Pay monthly');
  const [draftAddress, setDraftAddress] = useState({ line1: '', line2: '', country: 'GB' });

  const [copilotImgErr, setCopilotImgErr] = useState(false);

  const activeAccount =
    accounts.find((a) => a.id === activeAccountId) || accounts[0];
  const isMca = activeAccountId === 'hfa-mca';

  const selectedSub = detailSubId
    ? subscriptions.find((s) => s.id === detailSubId) || null
    : null;

  // Sync with backend /api/settings on mount
  useEffect(() => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;
    if (!token) return;

    fetch(`${API_URL}/api/settings`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.accountType === 'Business') {
          setActiveAccountId('hfa-mca');
          setDraftAccountId('hfa-mca');
          setStatusFilter(DEFAULT_MCA_STATUSES);
          setVisibleColumns(getDefaultColumnsForAccount('hfa-mca'));
        } else if (data?.accountType === 'Nonprofit') {
          setActiveAccountId('hff-mosa');
          setDraftAccountId('hff-mosa');
          setStatusFilter(DEFAULT_MOSA_STATUSES);
          setVisibleColumns(getDefaultColumnsForAccount('hff-mosa'));
        }
      })
      .catch(() => {});
  }, []);

  // Close popovers/menus on outside click or Escape
  useEffect(() => {
    const handleMouseDown = (e) => {
      if (!e.target.closest('[data-yp-popover]')) {
        setOpenPopover(null);
      }
      if (!e.target.closest('[data-yp-row-menu]')) {
        setOpenRowMenuId(null);
      }
      if (!e.target.closest('[data-yp-hw-menu]')) {
        setHardwareRangeOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenPopover(null);
        setOpenRowMenuId(null);
        setHardwareRangeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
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

  // Filtered & sorted rows for active billing account
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = subscriptions.filter((sub) => {
      if (sub.accountId !== activeAccountId) return false;
      if (statusFilter.length > 0 && !statusFilter.includes(sub.status)) return false;
      if (isMca && billingProfileFilter.length > 0 && !billingProfileFilter.includes(sub.billingProfile)) {
        return false;
      }
      if (assignedFilter.length > 0) {
        const isNotApp = sub.assignedLicenses === null;
        const pct = sub.totalLicenses ? (sub.assignedLicenses || 0) / sub.totalLicenses : 0;
        const matchesAssigned = assignedFilter.some((f) => {
          if (f === 'Not applicable') return isNotApp;
          if (f === '80%+') return !isNotApp && pct >= 0.8;
          return false;
        });
        if (!matchesAssigned) return false;
      }
      if (productTypeFilter.length > 0 && !productTypeFilter.includes(sub.productType)) {
        return false;
      }
      if (pricingModelFilter.length > 0 && !pricingModelFilter.includes(sub.pricingModel)) {
        return false;
      }
      if (q) {
        const hay = `${sub.name} ${sub.status} ${sub.billingProfile} ${sub.pricingModel} ${sub.renewalDate}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list].sort((a, b) => {
      const av = String(a[sortConfig.key] ?? '').toLowerCase();
      const bv = String(b[sortConfig.key] ?? '').toLowerCase();
      if (av < bv) return sortConfig.dir === 'asc' ? -1 : 1;
      if (av > bv) return sortConfig.dir === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [
    subscriptions,
    activeAccountId,
    statusFilter,
    isMca,
    billingProfileFilter,
    assignedFilter,
    productTypeFilter,
    pricingModelFilter,
    searchQuery,
    sortConfig,
  ]);

  const selectedRow = filteredRows.find((r) => r.id === selectedRowId) || null;
  const disabledMosaSub = subscriptions.find(
    (s) => s.accountId === 'hff-mosa' && s.status === 'Disabled'
  );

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
    setSelectedRowId(null);
    setOpenPopover(null);
    setOpenRowMenuId(null);
    setTabTransitioning(true);
    setTimeout(() => setTabTransitioning(false), 220);
  };

  const openFilterPopover = (type) => {
    if (openPopover === type) {
      setOpenPopover(null);
      return;
    }
    if (type === 'status') setDraftValues([...statusFilter]);
    if (type === 'billingProfile') setDraftValues([...billingProfileFilter]);
    if (type === 'assigned') setDraftValues([...assignedFilter]);
    if (type === 'productType') setDraftValues([...productTypeFilter]);
    if (type === 'pricingModel') setDraftValues([...pricingModelFilter]);
    if (type === 'addFilter') setDraftValues([]);
    setOpenPopover(type);
  };

  const toggleDraftValue = (val) => {
    setDraftValues((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const applyFilterPopover = () => {
    if (openPopover === 'status') setStatusFilter(draftValues);
    if (openPopover === 'billingProfile') setBillingProfileFilter(draftValues);
    if (openPopover === 'assigned') setAssignedFilter(draftValues);
    if (openPopover === 'productType') setProductTypeFilter(draftValues);
    if (openPopover === 'pricingModel') setPricingModelFilter(draftValues);
    if (openPopover === 'addFilter') {
      setExtraFilters((prev) => Array.from(new Set([...prev, ...draftValues])));
    }
    setOpenPopover(null);
  };

  const resetAllFilters = () => {
    setStatusFilter(isMca ? DEFAULT_MCA_STATUSES : DEFAULT_MOSA_STATUSES);
    setBillingProfileFilter([]);
    setAssignedFilter([]);
    setProductTypeFilter([]);
    setPricingModelFilter([]);
    setExtraFilters([]);
    setSearchQuery('');
    setOpenPopover(null);
  };

  const handleExportCsv = () => {
    const headers = [
      'Product name',
      'Assigned licenses',
      'Subscription status',
      'Renewal or expiration date',
      'Purchase channel',
      'Product type',
      'Pricing model',
    ];
    const rows = filteredRows.map((r) => [
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.assignedText}"`,
      `"${r.status}"`,
      `"${r.renewalDate}"`,
      `"${r.purchaseChannel}"`,
      `"${r.productType}"`,
      `"${r.pricingModel}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `your-products-${activeAccount.shortType.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredRows.length} product(s) to CSV.`);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 450);
  };

  const handleSaveBillingAccount = async () => {
    const target = accounts.find((a) => a.id === draftAccountId);
    if (!target) return;

    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;
    if (token) {
      fetch(`${API_URL}/api/settings`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ accountType: target.accountType }),
      }).catch(() => {});
    }

    setActiveAccountId(target.id);
    setSelectedRowId(null);
    setStatusFilter(target.id === 'hfa-mca' ? DEFAULT_MCA_STATUSES : DEFAULT_MOSA_STATUSES);
    setVisibleColumns(getDefaultColumnsForAccount(target.id));
    setBillingProfileFilter([]);
    setAssignedFilter([]);
    setShowAccountDrawer(false);
    showToast(`Switched billing account view to ${target.name} (${target.shortType}).`);
  };

  const openListOptions = () => {
    setDraftDensity(listDensity);
    setDraftColumns([...visibleColumns]);
    setShowListOptionsDrawer(true);
  };

  const saveListOptions = () => {
    setListDensity(draftDensity);
    setVisibleColumns(draftColumns);
    setShowListOptionsDrawer(false);
    showToast('List options updated.');
  };

  const openSubscriptionDetails = (sub) => {
    setDetailSubId(sub.id);
    setSelectedRowId(null);
    setOpenRowMenuId(null);
    setShowHistoryList(false);
    setPartnerIdInput('');
    setDetailLoading(true);
    scrollPageTop();
    setTimeout(() => {
      setDetailLoading(false);
      scrollPageTop();
    }, 300);
  };

  const closeSubscriptionDetails = () => {
    setDetailSubId(null);
    setDetailLoading(false);
    scrollPageTop();
  };

  const updateSubscription = (subId, updater, historyAction) => {
    const today = new Date().toLocaleDateString('en-GB');
    setSubscriptions((prev) =>
      prev.map((s) => {
        if (s.id !== subId) return s;
        const next = updater(s);
        return {
          ...next,
          history: historyAction
            ? [{ date: today, action: historyAction, actor: 'muhayad@halalfoodauthority.com' }, ...(s.history || [])]
            : s.history,
        };
      })
    );
  };

  const openActionDrawer = (type, sub) => {
    setOpenRowMenuId(null);
    setLicenseDelta(1);
    setDraftRecurring(sub.recurringBilling === 'Off' ? 'Off' : 'On');
    setDraftFrequency(sub.billingFrequency === 'Pay yearly' ? 'Pay yearly' : 'Pay monthly');
    setDraftAddress({
      line1: activeAccount.addressLines[0] || '',
      line2: activeAccount.addressLines[1] || '',
      country: activeAccount.addressLines[2] || 'GB',
    });
    setActionDrawer({ type, subId: sub.id });
  };

  const handleReactivateSub = (sub) => {
    setOpenRowMenuId(null);
    updateSubscription(
      sub.id,
      (s) => ({
        ...s,
        status: 'Active',
        recurringBilling: 'On',
        canQuickBuy: true,
      }),
      'Subscription reactivated'
    );
    showToast(`${sub.name} has been reactivated.`);
  };

  const handleConfirmActionDrawer = (e) => {
    e.preventDefault();
    if (!actionDrawer) return;
    const sub = subscriptions.find((s) => s.id === actionDrawer.subId);
    if (!sub) return;

    if (actionDrawer.type === 'buyLicenses') {
      const qty = Math.max(1, Number(licenseDelta) || 1);
      updateSubscription(
        sub.id,
        (s) => ({ ...s, totalLicenses: (s.totalLicenses || 0) + qty }),
        `Purchased ${qty} additional license${qty > 1 ? 's' : ''}`
      );
      showToast(`Added ${qty} license${qty > 1 ? 's' : ''} to ${sub.name}.`);
    } else if (actionDrawer.type === 'removeLicenses') {
      const available = Math.max(0, (sub.totalLicenses || 0) - (sub.assignedLicenses || 0));
      const qty = Math.min(available, Math.max(1, Number(licenseDelta) || 1));
      if (qty <= 0) {
        showToast('Unassign licenses from users before removing them.');
      } else {
        updateSubscription(
          sub.id,
          (s) => ({ ...s, totalLicenses: Math.max(s.assignedLicenses || 0, (s.totalLicenses || 0) - qty) }),
          `Removed ${qty} license${qty > 1 ? 's' : ''}`
        );
        showToast(`Removed ${qty} license${qty > 1 ? 's' : ''} from ${sub.name}.`);
      }
    } else if (actionDrawer.type === 'recurring') {
      updateSubscription(
        sub.id,
        (s) => ({ ...s, recurringBilling: draftRecurring }),
        `Recurring billing turned ${draftRecurring}`
      );
      showToast(`Recurring billing set to ${draftRecurring} for ${sub.name}.`);
    } else if (actionDrawer.type === 'frequency') {
      updateSubscription(
        sub.id,
        (s) => ({ ...s, billingFrequency: draftFrequency }),
        `Billing frequency changed to ${draftFrequency}`
      );
      showToast(`Billing frequency updated to ${draftFrequency}.`);
    } else if (actionDrawer.type === 'cancel') {
      updateSubscription(
        sub.id,
        (s) => ({ ...s, status: 'Disabled', recurringBilling: 'Off', canQuickBuy: false }),
        'Subscription cancelled'
      );
      showToast(`${sub.name} has been cancelled and moved to Disabled status.`);
    } else if (actionDrawer.type === 'address') {
      setAccounts((prev) =>
        prev.map((acct) =>
          acct.id === activeAccountId
            ? {
                ...acct,
                addressLines: [draftAddress.line1, draftAddress.line2, draftAddress.country],
                address: `${draftAddress.line1}, ${draftAddress.line2}`,
              }
            : acct
        )
      );
      showToast('Service usage address updated.');
    }

    setActionDrawer(null);
  };

  const handleAddPartnerId = (e) => {
    e.preventDefault();
    if (!selectedSub || !partnerIdInput.trim()) return;
    const pid = partnerIdInput.trim();
    setAssociatedPartners((prev) => ({ ...prev, [selectedSub.id]: pid }));
    updateSubscription(selectedSub.id, (s) => s, `Associated Partner ID ${pid}`);
    setPartnerIdInput('');
    showToast(`Partner ID ${pid} associated with this subscription.`);
  };

  const activeTableColumns = useMemo(() => {
    const orderedKeys = [
      'assignedText',
      'status',
      'renewalDate',
      'billingProfile',
      'purchaseChannel',
      'productType',
      'pricingModel',
      'accountType',
      'billingAccountName',
      'billingFrequency',
      'billingProfileStatus',
      'hasAddons',
      'nextInvoiceDate',
      'initialPurchaseDate',
      'recurringBilling',
      'tenantId',
    ];
    return orderedKeys
      .filter((k) => visibleColumns.includes(k))
      .map((k) => ALL_COLUMN_OPTIONS.find((opt) => opt.key === k))
      .filter(Boolean);
  }, [visibleColumns]);

  const getCellValue = (sub, key) => {
    if (key === 'billingAccountName') return activeAccount.name;
    if (key === 'billingProfile') return sub.billingProfile || '—';
    return sub[key] ?? '—';
  };

  const filteredAccountsInDrawer = accounts.filter((a) =>
    `${a.name} ${a.agreementType} ${a.address}`
      .toLowerCase()
      .includes(accountSearch.trim().toLowerCase())
  );

  const filteredBenefits = BENEFITS_ITEMS.filter((b) =>
    `${b.name} ${b.account}`.toLowerCase().includes(benefitsSearch.trim().toLowerCase())
  );

  const drawerSub = actionDrawer
    ? subscriptions.find((s) => s.id === actionDrawer.subId) || null
    : null;

  return (
    <div className="yp-page" ref={pageRef}>
      {/* Floating Copilot Pill (top-right, matching Dashboard / Active Users / Purchase services) */}
      <button
        type="button"
        className="yp-copilot-pill"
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

      <div className="yp-inner">
        {/* Breadcrumb */}
        <nav className="yp-breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="yp-crumb-link"
            onClick={() => navigate('/dashboard')}
          >
            Home
          </button>
          <span className="yp-crumb-sep" aria-hidden="true">&gt;</span>
          {selectedSub ? (
            <>
              <button
                type="button"
                className="yp-crumb-link"
                onClick={closeSubscriptionDetails}
              >
                Your products - Products
              </button>
              <span className="yp-crumb-sep" aria-hidden="true">&gt;</span>
            </>
          ) : (
            <span className="yp-crumb-current">Your products</span>
          )}
        </nav>

        {/* Global Toast */}
        {toastMsg && (
          <div className="yp-msgbar yp-msgbar--success" role="status">
            <span className="yp-msgbar-icon">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M5.2 8.2l1.9 1.9 3.7-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="yp-msgbar-text">{toastMsg}</span>
            <button
              type="button"
              className="yp-msgbar-close"
              aria-label="Close"
              onClick={() => setToastMsg('')}
            >
              <CloseIcon />
            </button>
          </div>
        )}

        {/* ============================================================
            IN-CANVAS SUBSCRIPTION DETAILS VIEW
           ============================================================ */}
        {selectedSub ? (
          detailLoading ? (
            <div className="yp-loader-inline">
              <div className="yp-loader-text">Loading page, please wait...</div>
              <div className="yp-spinner" role="progressbar" aria-label="Loading page, please wait" />
            </div>
          ) : (
            <div className="yp-detail-page">
              <div className="yp-detail-header">
                <ProductBadgeIcon type={selectedSub.iconType} size={26} />
                <h1 className="yp-page-title">{selectedSub.name}</h1>
              </div>

              <button
                type="button"
                className="yp-learn-btn yp-learn-btn--detail"
                onClick={() => navigate('/billing/accounts')}
              >
                <span className="yp-learn-icon">
                  <BookIcon />
                </span>
                <span>Learn more about the new billing experience</span>
              </button>

              {/* Row 1: 3-Column Grid (Licenses | Subscription and payment settings | Purchase information) */}
              <div className="yp-detail-grid-3">
                {/* Col 1: Licenses */}
                <section className="yp-detail-card">
                  <h2 className="yp-detail-h2">Licenses</h2>
                  {selectedSub.assignedLicenses !== null ? (
                    <>
                      <div className="yp-lic-ratio-row">
                        <span>Licenses assigned</span>
                        <span>
                          <strong>{selectedSub.assignedLicenses}</strong> / {selectedSub.totalLicenses}
                        </span>
                      </div>
                      <div
                        className="yp-lic-bar-track"
                        role="img"
                        aria-label={`${selectedSub.assignedLicenses} licenses assigned out of ${selectedSub.totalLicenses}`}
                      >
                        <div
                          className="yp-lic-bar-fill"
                          style={{
                            width: `${Math.min(
                              100,
                              selectedSub.totalLicenses
                                ? Math.round(
                                    (selectedSub.assignedLicenses / selectedSub.totalLicenses) * 100
                                  )
                                : 0
                            )}%`,
                          }}
                        />
                      </div>

                      <div className="yp-detail-btn-row">
                        <button
                          type="button"
                          className="yp-primary-btn"
                          onClick={() => openActionDrawer('buyLicenses', selectedSub)}
                        >
                          Buy licenses
                        </button>
                        <button
                          type="button"
                          className="yp-default-btn"
                          onClick={() => openActionDrawer('removeLicenses', selectedSub)}
                        >
                          Remove licenses
                        </button>
                      </div>

                      <button
                        type="button"
                        className={`yp-detail-link${
                          selectedSub.totalLicenses <= selectedSub.assignedLicenses
                            ? ' is-disabled'
                            : ''
                        }`}
                        disabled={selectedSub.totalLicenses <= selectedSub.assignedLicenses}
                        onClick={() => navigate('/users/active')}
                      >
                        Assign licenses
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="yp-detail-val">
                        {selectedSub.totalLicenses} GB storage capacity active
                      </p>
                      <div className="yp-detail-btn-row">
                        <button
                          type="button"
                          className="yp-primary-btn"
                          onClick={() => openActionDrawer('buyLicenses', selectedSub)}
                        >
                          Buy more storage
                        </button>
                      </div>
                    </>
                  )}
                </section>

                {/* Col 2: Subscription and payment settings */}
                <section className="yp-detail-card">
                  <h2 className="yp-detail-h2">Subscription and payment settings</h2>
                  <div className="yp-settings-subgrid">
                    <div className="yp-setting-cell">
                      <h3 className="yp-detail-h3">Recurring billing</h3>
                      <div className="yp-detail-val">
                        {selectedSub.recurringBilling === 'On'
                          ? `On, renews on ${selectedSub.renewalDate}`
                          : selectedSub.recurringBilling === 'Off'
                          ? `Off, expires on ${selectedSub.renewalDate}`
                          : 'Not available'}
                      </div>
                      {selectedSub.pricingModel === 'Paid' && (
                        <button
                          type="button"
                          className="yp-detail-link"
                          onClick={() => openActionDrawer('recurring', selectedSub)}
                        >
                          Edit recurring billing
                        </button>
                      )}
                    </div>

                    <div className="yp-setting-cell">
                      <h3 className="yp-detail-h3">Payment method</h3>
                      <div className="yp-detail-val">{selectedSub.paymentMethod}</div>
                      {selectedSub.pricingModel === 'Paid' && (
                        <div className="yp-link-stack">
                          <button
                            type="button"
                            className="yp-detail-link"
                            onClick={() => navigate('/billing/payment')}
                          >
                            Edit payment method
                          </button>
                          <button
                            type="button"
                            className="yp-detail-link"
                            onClick={() => navigate('/billing/payment')}
                          >
                            Replace payment method
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="yp-setting-cell">
                      <h3 className="yp-detail-h3">Billing frequency</h3>
                      <div className="yp-detail-val">{selectedSub.billingFrequency}</div>
                      {selectedSub.pricingModel === 'Paid' && (
                        <button
                          type="button"
                          className="yp-detail-link"
                          onClick={() => openActionDrawer('frequency', selectedSub)}
                        >
                          Edit billing frequency
                        </button>
                      )}
                    </div>

                    <div className="yp-setting-cell">
                      <h3 className="yp-detail-h3">Subscription status</h3>
                      <div className="yp-detail-val">
                        <StatusCell status={selectedSub.status} />
                      </div>
                      {selectedSub.status === 'Disabled' ? (
                        <button
                          type="button"
                          className="yp-detail-link"
                          onClick={() => handleReactivateSub(selectedSub)}
                        >
                          Reactivate this subscription
                        </button>
                      ) : selectedSub.pricingModel === 'Paid' ? (
                        <button
                          type="button"
                          className="yp-detail-link"
                          onClick={() => openActionDrawer('cancel', selectedSub)}
                        >
                          Cancel subscription
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="yp-detail-link yp-view-invoices-link"
                    onClick={() => navigate('/billing/bills')}
                  >
                    View invoices
                  </button>
                </section>

                {/* Col 3: Purchase information */}
                <section className="yp-detail-card">
                  <h2 className="yp-detail-h2">Purchase information</h2>
                  <div className="yp-settings-subgrid">
                    <div className="yp-setting-cell">
                      <h3 className="yp-detail-h3">Initial purchase date</h3>
                      <div className="yp-detail-val">{selectedSub.initialPurchaseDate}</div>
                    </div>
                    <div className="yp-setting-cell">
                      <h3 className="yp-detail-h3">Unit price</h3>
                      <div className="yp-detail-val">{selectedSub.unitPrice}</div>
                    </div>
                    <div className="yp-setting-cell">
                      <h3 className="yp-detail-h3">Purchase channel</h3>
                      <div className="yp-detail-val">{selectedSub.purchaseChannel}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="yp-detail-link yp-view-invoices-link"
                    onClick={() =>
                      showToast('Software installer download link copied for your users.')
                    }
                  >
                    Download and install software
                  </button>
                </section>
              </div>

              {/* Row 2: 3-Column Grid (Service usage address | Product details and upgrades | Add-ons) */}
              <div className="yp-detail-grid-3 yp-detail-grid-3--row2">
                <section className="yp-detail-card">
                  <h2 className="yp-detail-h2">Service usage address</h2>
                  <div className="yp-address-block">
                    {activeAccount.addressLines.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="yp-detail-link"
                    onClick={() => openActionDrawer('address', selectedSub)}
                  >
                    Edit service usage address
                  </button>
                </section>

                <section className="yp-detail-card">
                  <h2 className="yp-detail-h2">Product details and upgrades</h2>
                  <div className="yp-link-stack yp-link-stack--spaced">
                    <button
                      type="button"
                      className="yp-detail-link"
                      onClick={() => openActionDrawer('includedApps', selectedSub)}
                    >
                      View apps and services included with this subscription
                    </button>
                    <button
                      type="button"
                      className="yp-detail-link"
                      onClick={() => navigate('/billing/purchase')}
                    >
                      View upgrades recommended for your org
                    </button>
                  </div>
                </section>

                <section className="yp-detail-card">
                  <h2 className="yp-detail-h2">Add-ons</h2>
                  <p className="yp-detail-body">
                    Add-ons bring more value to subscriptions with additional functionality. This
                    subscription doesn&apos;t have add-ons associated with it.{' '}
                    <button
                      type="button"
                      className="yp-detail-link yp-detail-link--inline"
                      onClick={() => navigate('/billing/purchase')}
                    >
                      Find more add-ons in Purchase services
                    </button>
                  </p>
                </section>
              </div>

              {/* Row 3: Partner information */}
              <div className="yp-detail-single-col">
                <section className="yp-detail-card">
                  <h2 className="yp-detail-h2">Partner information</h2>
                  <p className="yp-detail-body">
                    If you&apos;re working with a partner to help you buy or manage online services,
                    enter their Partner ID to associate them with this subscription.{' '}
                    <button
                      type="button"
                      className="yp-detail-link yp-detail-link--inline"
                      onClick={() => navigate('/settings/partner')}
                    >
                      Learn more about working with a partner
                    </button>
                  </p>
                  <p className="yp-detail-body">
                    By selecting Add, you agree that Microsoft can share your contact and
                    subscription information, including information about your organization&apos;s
                    use of the service, with this partner.
                  </p>

                  {associatedPartners[selectedSub.id] && (
                    <div className="yp-partner-assigned">
                      Associated Partner ID: <strong>{associatedPartners[selectedSub.id]}</strong>
                    </div>
                  )}

                  <form className="yp-partner-form" onSubmit={handleAddPartnerId}>
                    <label htmlFor="yp-partner-id-input" className="yp-partner-label">
                      Partner ID
                    </label>
                    <input
                      id="yp-partner-id-input"
                      name="partnerId"
                      type="text"
                      className="yp-partner-input"
                      placeholder="Example: 1234567"
                      value={partnerIdInput}
                      onChange={(e) => setPartnerIdInput(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="yp-partner-add-btn"
                      disabled={!partnerIdInput.trim()}
                    >
                      Add
                    </button>
                  </form>
                </section>

                {/* Row 4: History */}
                <section className="yp-detail-card yp-history-section">
                  <h2 className="yp-detail-h2">History</h2>
                  <p className="yp-detail-body">
                    View info about the history of changes made to this subscription.
                  </p>
                  <button
                    type="button"
                    className="yp-detail-link"
                    onClick={() => setShowHistoryList((v) => !v)}
                  >
                    {showHistoryList ? 'Hide history list' : 'Show history list'}
                  </button>

                  {showHistoryList && (
                    <table className="yp-history-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Activity</th>
                          <th>Initiated by</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(selectedSub.history || []).map((entry, idx) => (
                          <tr key={idx}>
                            <td>{entry.date}</td>
                            <td>{entry.action}</td>
                            <td>{entry.actor}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </section>
              </div>
            </div>
          )
        ) : (
          /* ============================================================
             MAIN YOUR PRODUCTS VIEW (4 Pivot Tabs)
             ============================================================ */
          <>
            {/* Header Row */}
            <div className="yp-header-row">
              <h1 className="yp-page-title" id="YourProductsHeader">
                Your products
              </h1>
              <button
                type="button"
                className="yp-learn-btn"
                onClick={() => navigate('/billing/accounts')}
              >
                <span className="yp-learn-icon">
                  <BookIcon />
                </span>
                <span>Learn more about the new billing experience</span>
              </button>
            </div>

            {/* 4 Pivot Tabs */}
            <div className="yp-pivot-tabs" role="tablist">
              {['Products', 'Software products', 'Benefits', 'Hardware'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  className={`yp-pivot-tab${activeTab === tab ? ' is-selected' : ''}`}
                  onClick={() => handleTabSwitch(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {tabTransitioning ? (
              <div className="yp-loader-inline">
                <div className="yp-loader-text">Loading page, please wait...</div>
                <div className="yp-spinner" role="progressbar" aria-label="Loading page, please wait" />
              </div>
            ) : activeTab === 'Products' ? (
              /* ---------------- TAB 1: PRODUCTS ---------------- */
              <div className="yp-tab-body">
                <p className="yp-intro-copy">
                  These are products owned by your organization that were bought from Microsoft and
                  others. Select a product to manage product and billing settings or assign
                  licenses. To see all of the products your organization owns, use filters to change
                  your view.
                </p>

                {/* Billing Account View */}
                <div className="yp-billing-block">
                  <h2 className="yp-billing-heading">Billing account view</h2>
                  <div className="yp-billing-line">
                    <span>Products connected to </span>
                    <button
                      type="button"
                      className="yp-inline-link"
                      onClick={() => navigate('/billing/accounts')}
                    >
                      <span>{activeAccount.name}</span>
                      <ExternalLinkIcon />
                    </button>
                    <span> ({activeAccount.shortType})</span>
                  </div>
                  <button
                    type="button"
                    className="yp-inline-link"
                    onClick={() => {
                      setDraftAccountId(activeAccountId);
                      setAccountSearch('');
                      setShowAccountDrawer(true);
                    }}
                  >
                    Change billing account
                  </button>
                </div>

                {/* Contextual MessageBar (Pink Error on MOSA / Amber Warning on MCA) */}
                {!isMca && disabledMosaSub && !dismissedErrorBar && (
                  <div className="yp-msgbar yp-msgbar--error" role="alert">
                    <span className="yp-msgbar-icon yp-msgbar-icon--error">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="6.5" stroke="#a4262c" strokeWidth="1.35" />
                        <path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" stroke="#a4262c" strokeWidth="1.35" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="yp-msgbar-text">
                      {disabledMosaSub.name} will be deleted on {disabledMosaSub.deletionDate}.{' '}
                      <button
                        type="button"
                        className="yp-msgbar-link"
                        onClick={() => handleReactivateSub(disabledMosaSub)}
                      >
                        Reactivate now
                      </button>
                    </span>
                    <button
                      type="button"
                      className="yp-msgbar-close"
                      aria-label="Click to close this notification"
                      onClick={() => setDismissedErrorBar(true)}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                )}

                {isMca && !dismissedWarningBar && (
                  <div className="yp-msgbar yp-msgbar--warning" role="alert">
                    <span className="yp-msgbar-icon">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
                        <circle cx="8" cy="8" r="6.5" />
                        <line x1="8" y1="7.2" x2="8" y2="11.2" strokeLinecap="round" />
                        <circle cx="8" cy="4.9" r="0.7" fill="currentColor" stroke="none" />
                      </svg>
                    </span>
                    <span className="yp-msgbar-text">
                      Assign yourself a role for the {activeAccount.name} billing account so that
                      you can use it to manage your products and services.{' '}
                      <button
                        type="button"
                        className="yp-msgbar-link"
                        onClick={() => {
                          setDismissedWarningBar(true);
                          showToast(`Billing account role assigned for ${activeAccount.name}.`);
                        }}
                      >
                        Assign a billing account role
                      </button>
                    </span>
                    <button
                      type="button"
                      className="yp-msgbar-close"
                      aria-label="Close"
                      onClick={() => setDismissedWarningBar(true)}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                )}

                {/* CommandBar (Contextual when a row radio is selected) */}
                <div className="yp-command-bar" role="menubar">
                  <div className="yp-cmd-left">
                    {selectedRow ? (
                      selectedRow.status === 'Disabled' ? (
                        <button
                          type="button"
                          className="yp-cmd-primary"
                          onClick={() => handleReactivateSub(selectedRow)}
                        >
                          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                            <path d="M8 2.5v4.5M5 4.2a5 5 0 1 0 6 0" />
                          </svg>
                          <span>Reactivate this subscription</span>
                        </button>
                      ) : selectedRow.accountId === 'hfa-mca' ? (
                        <button
                          type="button"
                          className="yp-cmd-btn"
                          onClick={() => navigate('/billing/accounts')}
                        >
                          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                            <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
                            <line x1="5" y1="6.5" x2="11" y2="6.5" />
                            <line x1="5" y1="9.5" x2="9" y2="9.5" />
                          </svg>
                          <span>View billing profile</span>
                        </button>
                      ) : selectedRow.pricingModel === 'Paid' ? (
                        <>
                          <button
                            type="button"
                            className="yp-cmd-primary"
                            onClick={() => openActionDrawer('recurring', selectedRow)}
                          >
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
                              <path d="M12.8 6.2A5 5 0 1 0 13 9" />
                              <polyline points="10.8 6.2 13.2 6.2 13.2 3.8" />
                            </svg>
                            <span>Edit recurring billing</span>
                          </button>
                          <button
                            type="button"
                            className="yp-cmd-primary"
                            onClick={() => openActionDrawer('frequency', selectedRow)}
                          >
                            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
                              <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
                              <line x1="2.5" y1="6.5" x2="13.5" y2="6.5" />
                              <line x1="5.5" y1="2" x2="5.5" y2="4.5" />
                              <line x1="10.5" y1="2" x2="10.5" y2="4.5" />
                            </svg>
                            <span>Edit billing frequency</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="yp-cmd-btn"
                          onClick={() => openSubscriptionDetails(selectedRow)}
                        >
                          <span>View subscription details</span>
                        </button>
                      )
                    ) : (
                      <>
                        <button
                          type="button"
                          className="yp-cmd-btn"
                          onClick={() => navigate('/billing/purchase')}
                        >
                          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4.2 5.2L3 13.5h10l-1.2-8.3H4.2z" />
                            <path d="M5.8 5.2V4a2.2 2.2 0 0 1 4.4 0v1.2" />
                          </svg>
                          <span>Add more products</span>
                        </button>
                        <button
                          type="button"
                          className="yp-cmd-btn"
                          onClick={handleExportCsv}
                        >
                          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M8 2.5v7.5m0 0L5.2 7.2M8 10l2.8-2.8" />
                            <path d="M2.8 11.5v1.3c0 .4.3.7.7.7h9c.4 0 .7-.3.7-.7v-1.3" />
                          </svg>
                          <span>Export to CSV</span>
                        </button>
                        <button
                          type="button"
                          className="yp-cmd-btn"
                          onClick={handleRefresh}
                        >
                          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={isRefreshing ? 'yp-spin-icon' : ''}>
                            <path d="M13 8a5 5 0 1 1-1.4-3.5" />
                            <polyline points="13 2.5 13 5.5 10 5.5" />
                          </svg>
                          <span>Refresh</span>
                        </button>
                      </>
                    )}
                  </div>

                  <div className="yp-cmd-right">
                    <span className="yp-items-count">
                      {filteredRows.length} {filteredRows.length === 1 ? 'item' : 'items'}
                    </span>

                    {selectedRow && (
                      <button
                        type="button"
                        className="yp-selected-chip"
                        title="Clear selection"
                        onClick={() => setSelectedRowId(null)}
                      >
                        <span>1 selected</span>
                        <CloseIcon size={10} />
                      </button>
                    )}

                    <div className="yp-search-box">
                      <span className="yp-search-icon">
                        <SearchIcon />
                      </span>
                      <input
                        id="yp-search-products"
                        name="ypSearch"
                        type="text"
                        className="yp-search-input"
                        placeholder="Search"
                        aria-label="Search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          className="yp-search-clear"
                          aria-label="Clear search"
                          onClick={() => setSearchQuery('')}
                        >
                          <CloseIcon size={10} />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="yp-cmd-icon-btn"
                      title="List options"
                      aria-label="List options"
                      onClick={openListOptions}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
                        <rect x="2" y="2.5" width="12" height="11" rx="1.2" />
                        <line x1="6" y1="2.5" x2="6" y2="13.5" />
                        <line x1="10" y1="2.5" x2="10" y2="13.5" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Filter Pill Bar */}
                <div className="yp-filters-row" role="region" aria-label="Filters:">
                  <span className="yp-filters-label">Filters:</span>

                  {/* Pill 1: Subscription status */}
                  <div className="yp-pill-wrap" data-yp-popover="status">
                    <button
                      type="button"
                      className={`yp-filter-pill${
                        statusFilter.length > 0 && statusFilter.length < STATUS_FILTER_OPTIONS.length
                          ? ' is-active'
                          : ''
                      }`}
                      onClick={() => openFilterPopover('status')}
                    >
                      <span className="yp-pill-key">Subscription status:</span>{' '}
                      <span className="yp-pill-val">{formatStatusPillSummary(statusFilter)}</span>
                    </button>

                    {openPopover === 'status' && (
                      <div className="yp-filter-popover" role="dialog" aria-label="Subscription status filter">
                        <div className="yp-popover-scroll">
                          {STATUS_FILTER_OPTIONS.map((opt) => (
                            <label key={opt} className="yp-popover-check">
                              <input
                                type="checkbox"
                                checked={draftValues.includes(opt)}
                                onChange={() => toggleDraftValue(opt)}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                        <div className="yp-popover-footer">
                          <button type="button" className="yp-primary-btn yp-btn-sm" onClick={applyFilterPopover}>
                            Apply
                          </button>
                          <button
                            type="button"
                            className="yp-default-btn yp-btn-sm"
                            onClick={() => setOpenPopover(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pill 2 (MCA only): Billing profile */}
                  {isMca && (
                    <div className="yp-pill-wrap" data-yp-popover="billingProfile">
                      <button
                        type="button"
                        className={`yp-filter-pill${billingProfileFilter.length > 0 ? ' is-active' : ''}`}
                        onClick={() => openFilterPopover('billingProfile')}
                      >
                        <span className="yp-pill-key">Billing profile:</span>{' '}
                        <span className="yp-pill-val">
                          {billingProfileFilter.length > 0 ? billingProfileFilter.join(', ') : 'All'}
                        </span>
                      </button>

                      {openPopover === 'billingProfile' && (
                        <div className="yp-filter-popover" role="dialog" aria-label="Billing profile filter">
                          <label className="yp-popover-check">
                            <input
                              type="checkbox"
                              checked={draftValues.includes('TAOHEED OLALEKAN OGUNDAPO')}
                              onChange={() => toggleDraftValue('TAOHEED OLALEKAN OGUNDAPO')}
                            />
                            <span>TAOHEED OLALEKAN OGUNDAPO</span>
                          </label>
                          <div className="yp-popover-footer">
                            <button type="button" className="yp-primary-btn yp-btn-sm" onClick={applyFilterPopover}>
                              Apply
                            </button>
                            <button
                              type="button"
                              className="yp-default-btn yp-btn-sm"
                              onClick={() => setOpenPopover(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Pill 3: Assigned licenses */}
                  <div className="yp-pill-wrap" data-yp-popover="assigned">
                    <button
                      type="button"
                      className={`yp-filter-pill${assignedFilter.length > 0 ? ' is-active' : ''}`}
                      onClick={() => openFilterPopover('assigned')}
                    >
                      <span className="yp-pill-key">Assigned licenses:</span>{' '}
                      <span className="yp-pill-val">
                        {assignedFilter.length > 0 ? assignedFilter.join(', ') : 'All'}
                      </span>
                    </button>

                    {openPopover === 'assigned' && (
                      <div className="yp-filter-popover" role="dialog" aria-label="Assigned licenses filter">
                        {['80%+', 'Not applicable'].map((opt) => (
                          <label key={opt} className="yp-popover-check">
                            <input
                              type="checkbox"
                              checked={draftValues.includes(opt)}
                              onChange={() => toggleDraftValue(opt)}
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                        <div className="yp-popover-footer">
                          <button type="button" className="yp-primary-btn yp-btn-sm" onClick={applyFilterPopover}>
                            Apply
                          </button>
                          <button
                            type="button"
                            className="yp-default-btn yp-btn-sm"
                            onClick={() => setOpenPopover(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dynamic extra filter pills */}
                  {extraFilters.includes('productType') && (
                    <div className="yp-pill-wrap" data-yp-popover="productType">
                      <button
                        type="button"
                        className={`yp-filter-pill${productTypeFilter.length > 0 ? ' is-active' : ''}`}
                        onClick={() => openFilterPopover('productType')}
                      >
                        <span className="yp-pill-key">Product type:</span>{' '}
                        <span className="yp-pill-val">
                          {productTypeFilter.length > 0 ? productTypeFilter.join(', ') : 'All'}
                        </span>
                      </button>

                      {openPopover === 'productType' && (
                        <div className="yp-filter-popover" role="dialog" aria-label="Product type filter">
                          {['License-based', 'Usage-based'].map((opt) => (
                            <label key={opt} className="yp-popover-check">
                              <input
                                type="checkbox"
                                checked={draftValues.includes(opt)}
                                onChange={() => toggleDraftValue(opt)}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                          <div className="yp-popover-footer">
                            <button type="button" className="yp-primary-btn yp-btn-sm" onClick={applyFilterPopover}>
                              Apply
                            </button>
                            <button
                              type="button"
                              className="yp-default-btn yp-btn-sm"
                              onClick={() => setOpenPopover(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {extraFilters.includes('pricingModel') && (
                    <div className="yp-pill-wrap" data-yp-popover="pricingModel">
                      <button
                        type="button"
                        className={`yp-filter-pill${pricingModelFilter.length > 0 ? ' is-active' : ''}`}
                        onClick={() => openFilterPopover('pricingModel')}
                      >
                        <span className="yp-pill-key">Pricing model:</span>{' '}
                        <span className="yp-pill-val">
                          {pricingModelFilter.length > 0 ? pricingModelFilter.join(', ') : 'All'}
                        </span>
                      </button>

                      {openPopover === 'pricingModel' && (
                        <div className="yp-filter-popover" role="dialog" aria-label="Pricing model filter">
                          {['Paid', 'Free'].map((opt) => (
                            <label key={opt} className="yp-popover-check">
                              <input
                                type="checkbox"
                                checked={draftValues.includes(opt)}
                                onChange={() => toggleDraftValue(opt)}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                          <div className="yp-popover-footer">
                            <button type="button" className="yp-primary-btn yp-btn-sm" onClick={applyFilterPopover}>
                              Apply
                            </button>
                            <button
                              type="button"
                              className="yp-default-btn yp-btn-sm"
                              onClick={() => setOpenPopover(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Add filter button */}
                  <div className="yp-pill-wrap" data-yp-popover="addFilter">
                    <button
                      type="button"
                      className="yp-add-filter-btn"
                      onClick={() => openFilterPopover('addFilter')}
                    >
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2 3.2h12L9.5 8.3v4.2l-3 1.3V8.3L2 3.2z" />
                      </svg>
                      <span>Add filter</span>
                    </button>

                    {openPopover === 'addFilter' && (
                      <div className="yp-filter-popover" role="dialog" aria-label="Add filter">
                        <div className="yp-popover-title">Add filter</div>
                        <label className="yp-popover-check is-disabled">
                          <input type="checkbox" checked disabled />
                          <span>Subscription status</span>
                        </label>
                        {isMca && (
                          <label className="yp-popover-check is-disabled">
                            <input type="checkbox" checked disabled />
                            <span>Billing profile</span>
                          </label>
                        )}
                        <label className="yp-popover-check is-disabled">
                          <input type="checkbox" checked disabled />
                          <span>Assigned licenses</span>
                        </label>
                        <label className="yp-popover-check">
                          <input
                            type="checkbox"
                            checked={
                              extraFilters.includes('productType') ||
                              draftValues.includes('productType')
                            }
                            disabled={extraFilters.includes('productType')}
                            onChange={() => toggleDraftValue('productType')}
                          />
                          <span>Product type</span>
                        </label>
                        <label className="yp-popover-check">
                          <input
                            type="checkbox"
                            checked={
                              extraFilters.includes('pricingModel') ||
                              draftValues.includes('pricingModel')
                            }
                            disabled={extraFilters.includes('pricingModel')}
                            onChange={() => toggleDraftValue('pricingModel')}
                          />
                          <span>Pricing model</span>
                        </label>
                        <div className="yp-popover-footer">
                          <button
                            type="button"
                            className="yp-primary-btn yp-btn-sm"
                            disabled={draftValues.length === 0}
                            onClick={applyFilterPopover}
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            className="yp-default-btn yp-btn-sm"
                            onClick={() => setOpenPopover(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Reset all */}
                  <button
                    type="button"
                    className="yp-reset-all-btn"
                    onClick={resetAllFilters}
                  >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 3.2h10.5L8.6 7.8v4.5l-2.4 1V7.8L2 3.2z" />
                      <path d="M11 10.5l3 3m0-3l-3 3" />
                    </svg>
                    <span>Reset all</span>
                  </button>
                </div>

                {/* Products DetailsList Table */}
                <div className="yp-table-wrap">
                  <table className={`yp-table${listDensity === 'compact' ? ' is-compact' : ''}`}>
                    <thead>
                      <tr>
                        <th className="yp-th-radio" aria-label="Select row" />
                        <th className="yp-th-product">
                          <button
                            type="button"
                            className="yp-th-sort-btn"
                            onClick={() => handleSort('name')}
                          >
                            <span>Product name</span>
                            {sortConfig.key === 'name' && (
                              <span className="yp-sort-arrow" aria-hidden="true">
                                {sortConfig.dir === 'asc' ? '↑' : '↓'}
                              </span>
                            )}
                          </button>
                        </th>
                        <th className="yp-th-action" aria-label="Buy more licenses" />
                        <th className="yp-th-action" aria-label="More actions" />
                        {activeTableColumns.map((col) => (
                          <th key={col.key}>
                            <button
                              type="button"
                              className="yp-th-sort-btn"
                              onClick={() => handleSort(col.key)}
                            >
                              <span>{col.label}</span>
                              {sortConfig.key === col.key && (
                                <span className="yp-sort-arrow" aria-hidden="true">
                                  {sortConfig.dir === 'asc' ? '↑' : '↓'}
                                </span>
                              )}
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRows.length === 0 ? (
                        <tr>
                          <td colSpan={4 + activeTableColumns.length} className="yp-empty-cell">
                            <div className="yp-empty-state">
                              <h4>No products match your current filters</h4>
                              <p>Try resetting filters or switching your billing account view.</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredRows.map((sub) => {
                          const isSelected = selectedRowId === sub.id;
                          return (
                            <tr key={sub.id} className={isSelected ? 'is-selected' : ''}>
                              {/* Single-select radio circle */}
                              <td className="yp-td-radio">
                                <button
                                  type="button"
                                  role="radio"
                                  aria-checked={isSelected}
                                  aria-label={`Select ${sub.name}`}
                                  className={`yp-row-radio${isSelected ? ' is-checked' : ''}`}
                                  onClick={() =>
                                    setSelectedRowId((curr) => (curr === sub.id ? null : sub.id))
                                  }
                                >
                                  {isSelected && (
                                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <polyline points="2.2 6.2 4.8 8.8 9.8 3.4" />
                                    </svg>
                                  )}
                                </button>
                              </td>

                              {/* Product name + badge icon */}
                              <td className="yp-td-product">
                                <button
                                  type="button"
                                  className="yp-product-link"
                                  onClick={() => openSubscriptionDetails(sub)}
                                >
                                  <ProductBadgeIcon type={sub.iconType} size={24} />
                                  <span className="yp-product-name-text">{sub.name}</span>
                                </button>
                              </td>

                              {/* Inline Quick Buy licenses (+) icon */}
                              <td className="yp-td-action yp-td-plus">
                                {sub.canQuickBuy && (
                                  <button
                                    type="button"
                                    className="yp-inline-plus-btn"
                                    title="Buy more licenses"
                                    aria-label={`Buy more licenses for ${sub.name}`}
                                    onClick={() => openActionDrawer('buyLicenses', sub)}
                                  >
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" aria-hidden="true">
                                      <line x1="8" y1="2.5" x2="8" y2="13.5" />
                                      <line x1="2.5" y1="8" x2="13.5" y2="8" />
                                    </svg>
                                  </button>
                                )}
                              </td>

                              {/* Inline More actions (⋮) */}
                              <td className="yp-td-action" data-yp-row-menu={sub.id}>
                                <div className="yp-more-wrap">
                                  <button
                                    type="button"
                                    className={`yp-inline-icon-btn${!sub.hasMoreActions ? ' is-disabled' : ''}`}
                                    disabled={!sub.hasMoreActions}
                                    title="More actions"
                                    aria-label={`More actions for ${sub.name}`}
                                    aria-expanded={openRowMenuId === sub.id}
                                    onClick={() =>
                                      setOpenRowMenuId((curr) => (curr === sub.id ? null : sub.id))
                                    }
                                  >
                                    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                                      <circle cx="8" cy="3.2" r="1.2" />
                                      <circle cx="8" cy="8" r="1.2" />
                                      <circle cx="8" cy="12.8" r="1.2" />
                                    </svg>
                                  </button>

                                  {openRowMenuId === sub.id && (
                                    <div className="yp-row-menu" role="menu">
                                      {sub.status === 'Disabled' ? (
                                        <button
                                          type="button"
                                          role="menuitem"
                                          className="yp-row-menu-item"
                                          onClick={() => handleReactivateSub(sub)}
                                        >
                                          Reactivate this subscription
                                        </button>
                                      ) : sub.accountId === 'hfa-mca' ? (
                                        <button
                                          type="button"
                                          role="menuitem"
                                          className="yp-row-menu-item"
                                          onClick={() => {
                                            setOpenRowMenuId(null);
                                            navigate('/billing/accounts');
                                          }}
                                        >
                                          View billing profile
                                        </button>
                                      ) : (
                                        <>
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="yp-row-menu-item"
                                            onClick={() => openActionDrawer('recurring', sub)}
                                          >
                                            Edit recurring billing
                                          </button>
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="yp-row-menu-item"
                                            onClick={() => openActionDrawer('frequency', sub)}
                                          >
                                            Edit billing frequency
                                          </button>
                                          <button
                                            type="button"
                                            role="menuitem"
                                            className="yp-row-menu-item"
                                            onClick={() => openActionDrawer('removeLicenses', sub)}
                                          >
                                            Remove licenses
                                          </button>
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </td>

                              {/* Dynamic columns */}
                              {activeTableColumns.map((col) => (
                                <td key={col.key} className={`yp-td-col yp-td-col--${col.key}`}>
                                  {col.key === 'status' ? (
                                    <StatusCell status={sub.status} />
                                  ) : (
                                    getCellValue(sub, col.key)
                                  )}
                                </td>
                              ))}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : activeTab === 'Software products' ? (
              /* ---------------- TAB 2: SOFTWARE PRODUCTS ---------------- */
              <div className="yp-tab-body">
                <p className="yp-intro-copy">
                  These are software products your organization owns, either perpetually or through
                  a subscription. Select a product to manage settings, billing, or access downloads.
                </p>

                <div className="yp-billing-block">
                  <h2 className="yp-billing-heading">Billing account view</h2>
                  <div className="yp-billing-line">
                    <span>Products connected to </span>
                    <button
                      type="button"
                      className="yp-inline-link"
                      onClick={() => navigate('/billing/accounts')}
                    >
                      <span>{activeAccount.name}</span>
                      <ExternalLinkIcon />
                    </button>
                    <span> ({activeAccount.shortType})</span>
                  </div>
                  <button
                    type="button"
                    className="yp-inline-link"
                    onClick={() => {
                      setDraftAccountId(activeAccountId);
                      setShowAccountDrawer(true);
                    }}
                  >
                    Change billing account
                  </button>
                </div>

                <div className="yp-command-bar">
                  <div className="yp-cmd-left">
                    <button type="button" className="yp-cmd-btn is-disabled" disabled>
                      <span>Export to CSV</span>
                    </button>
                    <button type="button" className="yp-cmd-btn" onClick={handleRefresh}>
                      <span>Refresh</span>
                    </button>
                  </div>
                  <div className="yp-cmd-right">
                    <span className="yp-items-count">0 items</span>
                    <div className="yp-search-box">
                      <span className="yp-search-icon">
                        <SearchIcon />
                      </span>
                      <input
                        id="yp-software-search"
                        name="softwareSearch"
                        type="text"
                        className="yp-search-input"
                        placeholder="Search products"
                        value={softwareSearch}
                        onChange={(e) => setSoftwareSearch(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="yp-filters-row">
                  <span className="yp-filters-label">Filters:</span>
                  <span className="yp-filter-pill is-active">
                    <span className="yp-pill-key">Status:</span>{' '}
                    <span className="yp-pill-val">Active</span>
                  </span>
                  <button type="button" className="yp-add-filter-btn" disabled>
                    Add filter
                  </button>
                  <button
                    type="button"
                    className="yp-reset-all-btn"
                    onClick={() => setSoftwareSearch('')}
                  >
                    Reset all
                  </button>
                </div>

                <div className="yp-empty-state yp-empty-state--padded">
                  <h4>No software products found</h4>
                  <p>
                    We couldn&apos;t find any software product for this billing account. Try
                    changing your billing account or filters.
                  </p>
                </div>
              </div>
            ) : activeTab === 'Benefits' ? (
              /* ---------------- TAB 3: BENEFITS ---------------- */
              <div className="yp-tab-body">
                <div className="yp-command-bar yp-command-bar--right-only">
                  <div className="yp-cmd-right">
                    <span className="yp-items-count">
                      {filteredBenefits.length}{' '}
                      {filteredBenefits.length === 1 ? 'item' : 'items'}
                    </span>
                    <div className="yp-search-box">
                      <span className="yp-search-icon">
                        <SearchIcon />
                      </span>
                      <input
                        id="yp-benefits-search"
                        name="benefitsSearch"
                        type="text"
                        className="yp-search-input"
                        placeholder="Search"
                        value={benefitsSearch}
                        onChange={(e) => setBenefitsSearch(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      className="yp-cmd-icon-btn"
                      title="Change list density"
                      onClick={() => setBenefitsCompact((v) => !v)}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                        <line x1="2.5" y1="4" x2="13.5" y2="4" />
                        <line x1="2.5" y1="8" x2="13.5" y2="8" />
                        <line x1="2.5" y1="12" x2="13.5" y2="12" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="yp-table-wrap">
                  <table className={`yp-table${benefitsCompact ? ' is-compact' : ''}`}>
                    <thead>
                      <tr>
                        <th style={{ width: '48%' }}>Benefit name</th>
                        <th>Purchasing Account/Agreement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBenefits.map((benefit) => (
                        <tr key={benefit.id}>
                          <td>
                            <button
                              type="button"
                              className="yp-product-link"
                              onClick={() => setSelectedBenefit(benefit)}
                            >
                              <span className="yp-product-name-text">{benefit.name}</span>
                            </button>
                          </td>
                          <td className="yp-td-col">{benefit.account}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* ---------------- TAB 4: HARDWARE ---------------- */
              <div className="yp-tab-body">
                <p className="yp-intro-copy">
                  These are the Hardware products owned by your organization that were bought from
                  Microsoft
                </p>

                <div className="yp-command-bar yp-command-bar--right-only">
                  <div className="yp-cmd-right">
                    <span className="yp-items-count">0 item</span>
                    <div className="yp-search-box">
                      <span className="yp-search-icon">
                        <SearchIcon />
                      </span>
                      <input
                        id="yp-hardware-search"
                        name="hardwareSearch"
                        type="text"
                        className="yp-search-input"
                        placeholder="Search"
                        value={hardwareSearch}
                        onChange={(e) => setHardwareSearch(e.target.value)}
                      />
                    </div>
                    <div className="yp-pill-wrap" data-yp-hw-menu="range">
                      <button
                        type="button"
                        className="yp-cmd-btn"
                        onClick={() => setHardwareRangeOpen((v) => !v)}
                      >
                        <span>{hardwareRange}</span>
                        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      {hardwareRangeOpen && (
                        <div className="yp-row-menu yp-row-menu--right" role="menu">
                          {['All orders', 'Past 30 days', 'Past 3 months', 'Past 12 months'].map(
                            (opt) => (
                              <button
                                key={opt}
                                type="button"
                                className="yp-row-menu-item"
                                onClick={() => {
                                  setHardwareRange(opt);
                                  setHardwareRangeOpen(false);
                                }}
                              >
                                {opt}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="yp-table-wrap">
                  <table className="yp-table">
                    <thead>
                      <tr>
                        <th>Purchase date ↓</th>
                        <th>Product name</th>
                        <th>Billing profile</th>
                        <th>Total cost</th>
                      </tr>
                    </thead>
                  </table>
                </div>

                <div className="yp-empty-state yp-empty-state--padded">
                  <HardwareEmptyIllustration />
                  <h4>No orders available to show</h4>
                  <p>
                    When your organization buys products, services, or devices from Microsoft, those
                    orders will appear here. Adjust the calendar filter to view any older orders.
                  </p>
                  <button
                    type="button"
                    className="yp-inline-link"
                    onClick={() => navigate('/billing/purchase')}
                  >
                    Find products
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>


      {/* ============================================================
          DRAWER 1: CHANGE YOUR BILLING ACCOUNT VIEW (exact live panel)
         ============================================================ */}
      {showAccountDrawer && (
        <div
          className="yp-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowAccountDrawer(false);
          }}
        >
          <div className="yp-drawer yp-drawer--wide" role="dialog" aria-label="Change your billing account view">
            <div className="yp-drawer-header">
              <h2>Change your billing account view</h2>
              <button
                type="button"
                className="yp-drawer-close"
                aria-label="Close"
                onClick={() => setShowAccountDrawer(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <div className="yp-drawer-body">
              <p className="yp-drawer-desc">
                To view items available to buy using one of your organization&apos;s other billing
                accounts, select a different account below.
              </p>
              <p className="yp-drawer-desc">
                See more options by searching for specific billing account names and using filters
                to show additional agreement and account types.{' '}
                <button
                  type="button"
                  className="yp-inline-link"
                  onClick={() => {
                    setShowAccountDrawer(false);
                    navigate('/billing/accounts');
                  }}
                >
                  Learn more about billing accounts
                </button>
              </p>

              <div className="yp-drawer-search-block">
                <label htmlFor="yp-acct-search" className="yp-drawer-field-label">
                  Search by billing account name
                </label>
                <div className="yp-search-box yp-search-box--full">
                  <span className="yp-search-icon">
                    <SearchIcon />
                  </span>
                  <input
                    id="yp-acct-search"
                    name="billingAccountSearch"
                    type="text"
                    className="yp-search-input"
                    placeholder="Enter billing account name"
                    value={accountSearch}
                    onChange={(e) => setAccountSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="yp-drawer-mini-bar">
                <button
                  type="button"
                  className="yp-cmd-btn"
                  onClick={() => {
                    setAccounts((prev) =>
                      prev.map((a) => ({ ...a, isDefault: a.id === draftAccountId }))
                    );
                    showToast('Default billing account updated.');
                  }}
                >
                  Set as default
                </button>
                <span className="yp-items-count">{filteredAccountsInDrawer.length} items</span>
              </div>

              <div className="yp-table-wrap">
                <table className="yp-table yp-table--drawer">
                  <thead>
                    <tr>
                      <th className="yp-th-radio" />
                      <th>Name</th>
                      <th>Sold-to address</th>
                      <th>Agreement type</th>
                      <th>Qualifications</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAccountsInDrawer.map((acct) => {
                      const checked = draftAccountId === acct.id;
                      return (
                        <tr
                          key={acct.id}
                          className={checked ? 'is-selected' : ''}
                          onClick={() => setDraftAccountId(acct.id)}
                          style={{ cursor: 'pointer' }}
                        >
                          <td className="yp-td-radio">
                            <span className={`yp-row-radio${checked ? ' is-checked' : ''}`}>
                              {checked && (
                                <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="2.2 6.2 4.8 8.8 9.8 3.4" />
                                </svg>
                              )}
                            </span>
                          </td>
                          <td className="yp-acct-name-cell">
                            <strong>{acct.name}</strong>
                          </td>
                          <td>{acct.address}</td>
                          <td>{acct.agreementType}</td>
                          <td>{acct.qualifications || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="yp-drawer-footer">
              <button
                type="button"
                className="yp-primary-btn"
                disabled={draftAccountId === activeAccountId}
                onClick={handleSaveBillingAccount}
              >
                Save
              </button>
              <button
                type="button"
                className="yp-default-btn"
                onClick={() => setShowAccountDrawer(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          DRAWER 2: LIST OPTIONS (exact live panel: density + 17 cols)
         ============================================================ */}
      {showListOptionsDrawer && (
        <div
          className="yp-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowListOptionsDrawer(false);
          }}
        >
          <div className="yp-drawer" role="dialog" aria-label="List options">
            <div className="yp-drawer-header">
              <h2>List options</h2>
              <button
                type="button"
                className="yp-drawer-close"
                aria-label="Close"
                onClick={() => setShowListOptionsDrawer(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <div className="yp-drawer-body">
              <div className="yp-opt-section">
                <h3 className="yp-opt-h3">List style</h3>
                <label className="yp-radio-label">
                  <input
                    type="radio"
                    name="ypListStyle"
                    checked={draftDensity === 'standard'}
                    onChange={() => setDraftDensity('standard')}
                  />
                  <span>Standard list - easier to read</span>
                </label>
                <label className="yp-radio-label">
                  <input
                    type="radio"
                    name="ypListStyle"
                    checked={draftDensity === 'compact'}
                    onChange={() => setDraftDensity('compact')}
                  />
                  <span>Compact list - more rows shown without scrolling</span>
                </label>
              </div>

              <div className="yp-opt-section">
                <h3 className="yp-opt-h3">Show only the selected columns</h3>
                <p className="yp-drawer-desc">
                  Use the checkboxes to show or hide columns in the list. The Product name column
                  can&apos;t be hidden.
                </p>

                <label className="yp-popover-check yp-select-all-check">
                  <input
                    type="checkbox"
                    checked={draftColumns.length === ALL_COLUMN_OPTIONS.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setDraftColumns(ALL_COLUMN_OPTIONS.map((c) => c.key));
                      } else {
                        setDraftColumns(['name']);
                      }
                    }}
                  />
                  <span>Select all</span>
                </label>

                <div className="yp-col-checks">
                  {ALL_COLUMN_OPTIONS.map((col) => (
                    <label
                      key={col.key}
                      className={`yp-popover-check${col.locked ? ' is-disabled' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={col.locked || draftColumns.includes(col.key)}
                        disabled={col.locked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setDraftColumns((prev) => Array.from(new Set([...prev, col.key])));
                          } else {
                            setDraftColumns((prev) => prev.filter((k) => k !== col.key));
                          }
                        }}
                      />
                      <span>{col.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="yp-drawer-footer">
              <button type="button" className="yp-primary-btn" onClick={saveListOptions}>
                Save
              </button>
              <button
                type="button"
                className="yp-default-btn"
                onClick={() => {
                  setDraftDensity('standard');
                  setDraftColumns(getDefaultColumnsForAccount(activeAccountId));
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          DRAWER 3: BENEFIT DETAILS (from Benefits tab)
         ============================================================ */}
      {selectedBenefit && (
        <div
          className="yp-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedBenefit(null);
          }}
        >
          <div className="yp-drawer" role="dialog" aria-label={selectedBenefit.name}>
            <div className="yp-drawer-header">
              <h2>{selectedBenefit.name}</h2>
              <button
                type="button"
                className="yp-drawer-close"
                aria-label="Close"
                onClick={() => setSelectedBenefit(null)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <div className="yp-drawer-body">
              <div className="yp-setting-cell">
                <h3 className="yp-detail-h3">Status</h3>
                <StatusCell status={selectedBenefit.status} />
              </div>
              <div className="yp-setting-cell">
                <h3 className="yp-detail-h3">Purchasing Account / Agreement</h3>
                <div className="yp-detail-val">{selectedBenefit.account}</div>
              </div>
              <p className="yp-drawer-desc">{selectedBenefit.description}</p>
            </div>
            <div className="yp-drawer-footer">
              <button
                type="button"
                className="yp-primary-btn"
                onClick={() => setSelectedBenefit(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          DRAWER 4: SUBSCRIPTION ACTIONS (Buy/Remove/Recurring/Freq/etc.)
         ============================================================ */}
      {actionDrawer && drawerSub && (
        <div
          className="yp-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setActionDrawer(null);
          }}
        >
          <div className="yp-drawer" role="dialog" aria-label="Manage subscription">
            <div className="yp-drawer-header">
              <h2>
                {actionDrawer.type === 'buyLicenses'
                  ? 'Buy licenses'
                  : actionDrawer.type === 'removeLicenses'
                  ? 'Remove licenses'
                  : actionDrawer.type === 'recurring'
                  ? 'Edit recurring billing'
                  : actionDrawer.type === 'frequency'
                  ? 'Edit billing frequency'
                  : actionDrawer.type === 'cancel'
                  ? 'Cancel subscription'
                  : actionDrawer.type === 'address'
                  ? 'Edit service usage address'
                  : 'Included apps and services'}
              </h2>
              <button
                type="button"
                className="yp-drawer-close"
                aria-label="Close"
                onClick={() => setActionDrawer(null)}
              >
                <CloseIcon size={14} />
              </button>
            </div>

            {actionDrawer.type === 'includedApps' ? (
              <>
                <div className="yp-drawer-body">
                  <p className="yp-drawer-desc">
                    The following apps and services are included with{' '}
                    <strong>{drawerSub.name}</strong>:
                  </p>
                  <ul className="yp-included-list">
                    {(drawerSub.includedApps || []).map((app) => (
                      <li key={app}>{app}</li>
                    ))}
                  </ul>
                </div>
                <div className="yp-drawer-footer">
                  <button
                    type="button"
                    className="yp-primary-btn"
                    onClick={() => setActionDrawer(null)}
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <form className="yp-drawer-form" onSubmit={handleConfirmActionDrawer}>
                <div className="yp-drawer-body">
                  <div className="yp-drawer-sub-name">{drawerSub.name}</div>

                  {(actionDrawer.type === 'buyLicenses' ||
                    actionDrawer.type === 'removeLicenses') && (
                    <>
                      <p className="yp-drawer-desc">
                        Current licenses: <strong>{drawerSub.totalLicenses}</strong> total (
                        {drawerSub.assignedLicenses ?? 0} assigned,{' '}
                        {Math.max(
                          0,
                          (drawerSub.totalLicenses || 0) - (drawerSub.assignedLicenses || 0)
                        )}{' '}
                        available).
                      </p>
                      <label htmlFor="yp-lic-delta" className="yp-drawer-field-label">
                        {actionDrawer.type === 'buyLicenses'
                          ? 'Additional licenses to buy'
                          : 'Number of unassigned licenses to remove'}
                      </label>
                      <input
                        id="yp-lic-delta"
                        name="licenseDelta"
                        type="number"
                        min={1}
                        max={300}
                        className="yp-partner-input"
                        value={licenseDelta}
                        onChange={(e) => setLicenseDelta(e.target.value)}
                      />
                    </>
                  )}

                  {actionDrawer.type === 'recurring' && (
                    <div className="yp-opt-section">
                      <p className="yp-drawer-desc">
                        Choose whether this subscription automatically renews on{' '}
                        {drawerSub.renewalDate}.
                      </p>
                      <label className="yp-radio-label">
                        <input
                          type="radio"
                          name="recurringOpt"
                          checked={draftRecurring === 'On'}
                          onChange={() => setDraftRecurring('On')}
                        />
                        <span>On — renew automatically on {drawerSub.renewalDate}</span>
                      </label>
                      <label className="yp-radio-label">
                        <input
                          type="radio"
                          name="recurringOpt"
                          checked={draftRecurring === 'Off'}
                          onChange={() => setDraftRecurring('Off')}
                        />
                        <span>Off — expire on {drawerSub.renewalDate}</span>
                      </label>
                    </div>
                  )}

                  {actionDrawer.type === 'frequency' && (
                    <div className="yp-opt-section">
                      <p className="yp-drawer-desc">
                        Select how often you want to be billed for this subscription.
                      </p>
                      <label className="yp-radio-label">
                        <input
                          type="radio"
                          name="freqOpt"
                          checked={draftFrequency === 'Pay monthly'}
                          onChange={() => setDraftFrequency('Pay monthly')}
                        />
                        <span>Pay monthly ({drawerSub.unitPrice})</span>
                      </label>
                      <label className="yp-radio-label">
                        <input
                          type="radio"
                          name="freqOpt"
                          checked={draftFrequency === 'Pay yearly'}
                          onChange={() => setDraftFrequency('Pay yearly')}
                        />
                        <span>Pay yearly (annual commitment)</span>
                      </label>
                    </div>
                  )}

                  {actionDrawer.type === 'cancel' && (
                    <p className="yp-drawer-desc">
                      Cancelling <strong>{drawerSub.name}</strong> will disable user access to apps
                      and data associated with its {drawerSub.totalLicenses} licenses. You can
                      reactivate the subscription before the scheduled deletion date.
                    </p>
                  )}

                  {actionDrawer.type === 'address' && (
                    <div className="yp-opt-section">
                      <label htmlFor="yp-addr-1" className="yp-drawer-field-label">
                        Street address
                      </label>
                      <input
                        id="yp-addr-1"
                        name="addressLine1"
                        type="text"
                        className="yp-partner-input yp-partner-input--full"
                        value={draftAddress.line1}
                        onChange={(e) =>
                          setDraftAddress((prev) => ({ ...prev, line1: e.target.value }))
                        }
                        required
                      />
                      <label htmlFor="yp-addr-2" className="yp-drawer-field-label">
                        City / Postcode
                      </label>
                      <input
                        id="yp-addr-2"
                        name="addressLine2"
                        type="text"
                        className="yp-partner-input yp-partner-input--full"
                        value={draftAddress.line2}
                        onChange={(e) =>
                          setDraftAddress((prev) => ({ ...prev, line2: e.target.value }))
                        }
                        required
                      />
                    </div>
                  )}
                </div>

                <div className="yp-drawer-footer">
                  <button type="submit" className="yp-primary-btn">
                    {actionDrawer.type === 'cancel'
                      ? 'Cancel subscription'
                      : actionDrawer.type === 'buyLicenses'
                      ? 'Save'
                      : 'Save'}
                  </button>
                  <button
                    type="button"
                    className="yp-default-btn"
                    onClick={() => setActionDrawer(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
