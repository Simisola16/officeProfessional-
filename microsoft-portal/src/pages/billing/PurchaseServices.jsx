import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API_URL from '../../config';
import {
  CATEGORIES,
  RECOMMENDED_SECTIONS,
  CATALOG_PRODUCTS,
  buildPlansForProduct,
} from './catalogData';
import './PurchaseServices.css';

const COPILOT_ICON_URL =
  '/ms-portal/icons/m365/copilot.svg';

const PRODUCT_BY_ID = Object.fromEntries(CATALOG_PRODUCTS.map((p) => [p.id, p]));

const BILLING_ACCOUNTS = [
  {
    id: 'hfa-mca',
    name: 'Halal Food Authority',
    shortType: 'MCA',
    agreement: 'Microsoft Customer Agreement',
    accountType: 'Business',
    location: 'London, LONDON GB',
  },
  {
    id: 'hff-nonprofit',
    name: 'Halal Food Foundation',
    shortType: 'Nonprofit',
    agreement: 'Microsoft Online Subscription Agreement (Nonprofit)',
    accountType: 'Nonprofit',
    location: 'London, LONDON GB',
  },
];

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

function InfoCircleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" />
      <line x1="8" y1="7.2" x2="8" y2="11.2" strokeLinecap="round" />
      <circle cx="8" cy="4.9" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3.2h12L9.5 8.3v4.2l-3 1.3V8.3L2 3.2z" />
    </svg>
  );
}

function ClearFilterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3.2h10.5L8.6 7.8v4.5l-2.4 1V7.8L2 3.2z" />
      <path d="M11 10.5l3 3m0-3l-3 3" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 4l4 4-4 4" />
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

function CloseIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
      <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
    </svg>
  );
}

function MicrosoftFourSquare({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 23 23" fill="none" aria-hidden="true" className="ps-ms-mark">
      <rect x="0" y="0" width="10.8" height="10.8" fill="#F25022" />
      <rect x="12.2" y="0" width="10.8" height="10.8" fill="#7FBA00" />
      <rect x="0" y="12.2" width="10.8" height="10.8" fill="#00A4EF" />
      <rect x="12.2" y="12.2" width="10.8" height="10.8" fill="#FFB900" />
    </svg>
  );
}

function EmptyCompareIllustration() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
      <polygon points="36,12 48,19 36,26 24,19" fill="#0F6CBD" />
      <polygon points="36,26 48,19 48,33 36,40" fill="#2899F5" />
      <polygon points="36,26 24,19 24,33 36,40" fill="#004E8C" />
      <polygon points="22,36 32,42 22,48 12,42" fill="#00B7C3" />
      <polygon points="22,48 32,42 32,53 22,59" fill="#038387" />
      <polygon points="22,48 12,42 12,53 22,59" fill="#005B70" />
      <polygon points="50,36 60,42 50,48 40,42" fill="#E1DFDD" />
      <polygon points="50,48 60,42 60,53 50,59" fill="#C8C6C4" />
      <polygon points="50,48 40,42 40,53 50,59" fill="#A19F9D" />
    </svg>
  );
}

function ProductTile({ product, isCompared, compareDisabled, onOpenDetails, onToggleCompare }) {
  return (
    <article className="ps-tile">
      <h5 className="ps-tile-title">{product.title}</h5>
      <p className="ps-tile-desc">{product.desc}</p>

      {product.tags && product.tags.length > 0 && (
        <div className="ps-tile-tags">
          {product.tags.map((tag) => (
            <span key={tag} className="ps-tag-pill">
              {tag}
            </span>
          ))}
        </div>
      )}

      {product.priceText && <p className="ps-tile-price">{product.priceText}</p>}

      <div className="ps-tile-actions">
        <button
          type="button"
          className="ps-details-btn"
          aria-label={`View details for ${product.title}`}
          onClick={() => onOpenDetails(product)}
        >
          Details
        </button>

        {product.compare && (
          <label className={`ps-compare-check${compareDisabled && !isCompared ? ' is-disabled' : ''}`}>
            <input
              type="checkbox"
              checked={isCompared}
              disabled={compareDisabled && !isCompared}
              onChange={() => onToggleCompare(product)}
            />
            <span className="ps-compare-box" aria-hidden="true" />
            <span className="ps-compare-label">Compare</span>
          </label>
        )}
      </div>
    </article>
  );
}

export default function PurchaseServices() {
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const filterRef = useRef(null);
  const buildPlanRef = useRef(null);

  // Active billing account synced with /api/settings
  const [activeAccountId, setActiveAccountId] = useState('hfa-mca');
  const [showBillingDrawer, setShowBillingDrawer] = useState(false);
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Dismissible MessageBars
  const [showInvoiceBanner, setShowInvoiceBanner] = useState(true);
  const [showRoleBanner, setShowRoleBanner] = useState(true);

  // Catalog navigation, search & filters
  const [activeCategory, setActiveCategory] = useState('Recommended');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [priceSubmenuOpen, setPriceSubmenuOpen] = useState(false);
  const [filters, setFilters] = useState({
    owned: false,
    promotion: false,
    trial: false,
    payg: false,
    nonprofit: false,
    priceRange: 'all', // 'all' | 'free' | 'under10' | '10to25' | 'over25'
  });

  // Compare products (up to 3)
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Product Details subpage state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailLoadingText, setDetailLoadingText] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [subLength, setSubLength] = useState(''); // '1m' | '1y' | '3y'
  const [billingFreq, setBillingFreq] = useState(''); // 'monthly' | 'yearly' | '3years'
  const [licenseQty, setLicenseQty] = useState(1);
  const [activeDetailTab, setActiveDetailTab] = useState('plans'); // 'plans' | 'compare' | 'prerequisites' | 'addons'
  const [showTagsTooltip, setShowTagsTooltip] = useState(false);

  // Checkout drawer (from Product Details -> Buy)
  const [showCheckoutDrawer, setShowCheckoutDrawer] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [checkoutData, setCheckoutData] = useState({
    invoiceNumber: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    bankName: '',
    sortCode: '',
    accountNumber: '',
  });

  // Request a refund drawer (preserves POST /api/tickets integration)
  const [showRefundDrawer, setShowRefundDrawer] = useState(false);
  const [refundForm, setRefundForm] = useState({
    invoiceNumber: '',
    accountName: '',
    shortCode: '',
    accountNumber: '',
  });
  const [isSubmittingRefund, setIsSubmittingRefund] = useState(false);
  const [refundSuccess, setRefundSuccess] = useState(false);

  // Copilot icon fallback
  const [copilotImgErr, setCopilotImgErr] = useState(false);

  const activeAccount =
    BILLING_ACCOUNTS.find((a) => a.id === activeAccountId) || BILLING_ACCOUNTS[0];

  // Sync account type with backend /api/settings on mount (non-blocking)
  useEffect(() => {
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;
    if (!token) return;

    fetch(`${API_URL}/api/settings`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.accountType === 'Nonprofit') {
          setActiveAccountId('hff-nonprofit');
        } else if (data?.accountType === 'Business') {
          setActiveAccountId('hfa-mca');
        }
      })
      .catch(() => {});
  }, []);

  // Close filter menu on outside click / Escape
  useEffect(() => {
    const onMouseDown = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
        setPriceSubmenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setFilterOpen(false);
        setPriceSubmenuOpen(false);
        setShowTagsTooltip(false);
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
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? '' : curr));
    }, 5000);
  };

  const hasActiveFilters =
    filters.owned ||
    filters.promotion ||
    filters.trial ||
    filters.payg ||
    filters.nonprofit ||
    filters.priceRange !== 'all';

  const activeFilterCount =
    (filters.owned ? 1 : 0) +
    (filters.promotion ? 1 : 0) +
    (filters.trial ? 1 : 0) +
    (filters.payg ? 1 : 0) +
    (filters.nonprofit ? 1 : 0) +
    (filters.priceRange !== 'all' ? 1 : 0);

  const matchesFiltersAndSearch = (product) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = `${product.title} ${product.desc} ${(product.tags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.owned && !product.owned) return false;
    if (filters.promotion && !product.tags?.includes('PROMOTION AVAILABLE')) return false;
    if (filters.trial && !product.tags?.includes('TRIAL AVAILABLE')) return false;
    if (filters.payg && !product.tags?.includes('PAY-AS-YOU-GO AVAILABLE')) return false;
    if (filters.nonprofit && !product.tags?.includes('NONPROFIT PRICING')) return false;
    if (filters.priceRange !== 'all') {
      const p = Number(product.basePrice) || 0;
      if (filters.priceRange === 'free' && p !== 0) return false;
      if (filters.priceRange === 'under10' && !(p > 0 && p < 10)) return false;
      if (filters.priceRange === '10to25' && !(p >= 10 && p <= 25)) return false;
      if (filters.priceRange === 'over25' && !(p > 25)) return false;
    }
    return true;
  };

  const isDefaultRecommended =
    activeCategory === 'Recommended' && !searchQuery.trim() && !hasActiveFilters;

  const filteredCategoryProducts = useMemo(() => {
    const pool =
      activeCategory === 'Recommended'
        ? CATALOG_PRODUCTS
        : CATALOG_PRODUCTS.filter((p) => p.categories?.includes(activeCategory));

    // Deduplicate by title when searching/filtering flat list
    const seen = new Set();
    return pool.filter((p) => {
      if (!matchesFiltersAndSearch(p)) return false;
      if (seen.has(p.title)) return false;
      seen.add(p.title);
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, searchQuery, filters]);

  const displayedCount = isDefaultRecommended ? 50 : filteredCategoryProducts.length;

  const clearAllFilters = () => {
    setFilters({
      owned: false,
      promotion: false,
      trial: false,
      payg: false,
      nonprofit: false,
      priceRange: 'all',
    });
    setPriceSubmenuOpen(false);
  };

  const handleToggleCompare = (product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, product.id];
    });
  };

  const scrollPageTop = () => {
    const scrollParent = pageRef.current?.closest('.main-content, main');
    if (scrollParent) {
      scrollParent.scrollTop = 0;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openProductDetails = (product) => {
    setDetailLoadingText('loading product details...');
    setSelectedProduct(product);
    setSelectedPlanId('');
    setSubLength('');
    setBillingFreq('');
    setLicenseQty(1);
    setActiveDetailTab('plans');
    setShowTagsTooltip(false);
    scrollPageTop();
    setTimeout(() => {
      setDetailLoadingText('');
      scrollPageTop();
    }, 320);
  };

  const backToCatalog = () => {
    setSelectedProduct(null);
    setShowCheckoutDrawer(false);
    setDetailLoadingText('');
    scrollPageTop();
  };

  const handleSwitchBillingAccount = async (acct) => {
    setIsSwitchingAccount(true);
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;

    try {
      if (token) {
        await fetch(`${API_URL}/api/settings`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ accountType: acct.accountType }),
        });
      }
    } catch (err) {
      console.error('Error updating billing account:', err);
    } finally {
      setTimeout(() => {
        setActiveAccountId(acct.id);
        setIsSwitchingAccount(false);
        setShowBillingDrawer(false);
        showToast(`Billing account view switched to ${acct.name} (${acct.shortType}).`);
      }, 400);
    }
  };

  const [nonprofitModalOpen, setNonprofitModalOpen] = useState(false);
  const [isChangingToNonprofit, setIsChangingToNonprofit] = useState(false);
  const [nonprofitNotice, setNonprofitNotice] = useState('');

  const handleChangeToNonprofit = async () => {
    if (isChangingToNonprofit) return;
    setNonprofitModalOpen(true);
    setIsChangingToNonprofit(true);
    setNonprofitNotice('');
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;

    try {
      if (token) {
        await fetch(`${API_URL}/api/billing/request-nonprofit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ accountName: activeAccount.name }),
        });
      }
    } catch (err) {
      console.error('Change to Nonprofit request error:', err);
    } finally {
      setTimeout(() => {
        setIsChangingToNonprofit(false);
        setNonprofitNotice(
          'Your request to change this billing account to Nonprofit has been submitted. It will take several hours to take effect.'
        );
      }, 1400);
    }
  };

  const handleAssignBillingRole = () => {
    setShowRoleBanner(false);
    showToast(`Billing account owner role assigned for ${activeAccount.name}.`);
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingRefund(true);
    const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
    const token = auth?.token;

    try {
      if (token) {
        await fetch(`${API_URL}/api/tickets`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            category: 'Refund',
            title: `Refund Request: ${refundForm.invoiceNumber}`,
            description: `Refund requested for account ${refundForm.accountName}.\nSort Code: ${refundForm.shortCode}\nAccount Number: ${refundForm.accountNumber}`,
            severity: 'B',
            email: auth?.email || 'muhayad@halalfoodauthority.com',
          }),
        });
      }
    } catch (err) {
      console.error('Refund submit error:', err);
    } finally {
      setTimeout(() => {
        setIsSubmittingRefund(false);
        setRefundSuccess(true);
        setRefundForm({ invoiceNumber: '', accountName: '', shortCode: '', accountNumber: '' });
      }, 600);
    }
  };

  // Product details computed plans and pricing
  const detailPlans = useMemo(
    () => (selectedProduct ? buildPlansForProduct(selectedProduct) : []),
    [selectedProduct]
  );

  const selectedPlan = detailPlans.find((pl) => pl.id === selectedPlanId) || null;

  const canBuySelected = Boolean(
    selectedPlan &&
      (selectedPlan.isTrial || (subLength && billingFreq))
  );

  const computedUnitCost = useMemo(() => {
    if (!selectedProduct) return { label: '', isStarting: true };
    if (!selectedPlan) {
      if (!selectedProduct.basePrice) {
        return {
          label: selectedProduct.priceText || 'Free',
          isStarting: false,
          total: 0,
        };
      }
      return {
        label: `£${selectedProduct.basePrice.toFixed(2)}`,
        isStarting: true,
        total: selectedProduct.basePrice * licenseQty,
      };
    }

    if (selectedPlan.isTrial) {
      return { label: 'Free', isStarting: false, total: 0, suffix: 'for 1 month' };
    }

    let unit = selectedPlan.annualMonthlyPrice ?? selectedPlan.monthlyPrice ?? 0;
    let suffix = '/license/month';
    if (subLength === '1m') {
      unit = selectedPlan.monthlyPrice ?? unit;
      suffix = '/license/month';
    } else if (subLength === '1y') {
      if (billingFreq === 'yearly') {
        unit = selectedPlan.annualPrice ?? unit * 12;
        suffix = '/license/year';
      } else {
        unit = selectedPlan.annualMonthlyPrice ?? unit;
        suffix = '/license/month';
      }
    } else if (subLength === '3y') {
      if (billingFreq === '3years') {
        unit = selectedPlan.threeYearPrice ?? (selectedPlan.annualPrice ?? unit * 12) * 3;
        suffix = '/license/3 years';
      } else if (billingFreq === 'yearly') {
        unit = selectedPlan.annualPrice ?? unit * 12;
        suffix = '/license/year';
      } else {
        unit = selectedPlan.threeYearMonthlyPrice ?? selectedPlan.annualMonthlyPrice ?? unit;
        suffix = '/license/month';
      }
    }

    const total = Number((unit * Math.max(1, Number(licenseQty) || 1)).toFixed(2));
    return {
      label: `£${total.toFixed(2)}`,
      unitPrice: unit,
      isStarting: false,
      suffix: licenseQty > 1 ? ` total (${licenseQty} licenses)` : suffix,
      total,
    };
  }, [selectedProduct, selectedPlan, subLength, billingFreq, licenseQty]);

  const handleSelectPlanFromDropdown = (planId) => {
    setSelectedPlanId(planId);
    const pl = detailPlans.find((item) => item.id === planId);
    if (pl) {
      if (pl.isTrial) {
        setSubLength('1m');
        setBillingFreq('monthly');
      } else {
        if (!subLength) setSubLength('1y');
        if (!billingFreq) setBillingFreq('monthly');
      }
    }
  };

  const handleSelectPlanFromTable = (plan) => {
    handleSelectPlanFromDropdown(plan.id);
    buildPlanRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCompletePurchase = (e) => {
    e.preventDefault();
    setIsPurchasing(true);
    setTimeout(() => {
      setIsPurchasing(false);
      setShowCheckoutDrawer(false);
      setCheckoutData({
        invoiceNumber: '',
        cardNumber: '',
        expiry: '',
        cvv: '',
        bankName: '',
        sortCode: '',
        accountNumber: '',
      });
      showToast(
        `Order placed for ${licenseQty} license${licenseQty > 1 ? 's' : ''} of ${
          selectedPlan?.name || selectedProduct?.title
        }.`
      );
    }, 900);
  };

  const compatibleAddons = useMemo(
    () =>
      [
        PRODUCT_BY_ID['m365-copilot-addon'],
        PRODUCT_BY_ID['teams-premium'],
        PRODUCT_BY_ID['teams-phone-standard'],
        PRODUCT_BY_ID['defender-endpoint-p2-prev'],
      ].filter((p) => p && p.id !== selectedProduct?.id),
    [selectedProduct]
  );

  const comparedProducts = compareIds.map((id) => PRODUCT_BY_ID[id]).filter(Boolean);

  return (
    <div className="ps-page" ref={pageRef}>
      {/* Floating Copilot Pill (top-right, matching Dashboard & Active Users) */}
      <button
        type="button"
        className="ps-copilot-pill"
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

      {/* Main Content Wrapper */}
      <div className="ps-inner">
        {/* Breadcrumb */}
        <nav className="ps-breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="ps-crumb-link"
            onClick={() => navigate('/dashboard')}
          >
            Home
          </button>
          <span className="ps-crumb-sep" aria-hidden="true">&gt;</span>
          {selectedProduct ? (
            <>
              <button type="button" className="ps-crumb-link" onClick={backToCatalog}>
                Purchase services
              </button>
              <span className="ps-crumb-sep" aria-hidden="true">&gt;</span>
              <span className="ps-crumb-current">Product details</span>
            </>
          ) : (
            <span className="ps-crumb-current">Purchase services</span>
          )}
        </nav>

        {/* Success Toast Banner */}
        {toastMessage && (
          <div className="ps-msgbar ps-msgbar--success" role="status">
            <span className="ps-msgbar-icon">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M5.2 8.2l1.9 1.9 3.7-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="ps-msgbar-text">{toastMessage}</span>
            <button
              type="button"
              className="ps-msgbar-close"
              aria-label="Close"
              onClick={() => setToastMessage('')}
            >
              <CloseIcon />
            </button>
          </div>
        )}

        {/* ============================================================
            VIEW 1: MAIN CATALOG VIEW (admin.cloud.microsoft/#/catalog)
           ============================================================ */}
        {!selectedProduct ? (
          <>
            {/* Header Row */}
            <div className="ps-header-row">
              <h1 className="ps-page-title">Purchase services</h1>
              <button
                type="button"
                className="ps-learn-btn"
                onClick={() => navigate('/billing/accounts')}
              >
                <span className="ps-learn-icon">
                  <BookIcon />
                </span>
                <span>Learn more about the new billing experience</span>
              </button>
            </div>

            {/* Intro Copy */}
            <div className="ps-intro-copy">
              <p>
                Find products and services available to buy directly from Microsoft. Standard prices
                are shown below. If your organization qualifies for special pricing, it will be shown
                at checkout before the final purchase.
              </p>
              <p>Choose up to three products to view a detailed comparison.</p>
            </div>

            {/* Billing Account View */}
            <div className="ps-billing-block" id="BillingAccountPickerBase">
              <div className="ps-billing-label">Billing account view</div>
              <div className="ps-billing-line">
                <span>Products available for: </span>
                <button
                  type="button"
                  className="ps-inline-link"
                  onClick={() => navigate('/billing/accounts')}
                >
                  <span>{activeAccount.name}</span>
                  <ExternalLinkIcon />
                </button>
              </div>
              <div className="ps-billing-actions">
                <button
                  type="button"
                  className="ps-inline-link"
                  disabled={isChangingToNonprofit}
                  onClick={handleChangeToNonprofit}
                >
                  Change to Non profit
                </button>
              </div>
            </div>

            {/* Stacked Dismissible Fluent MessageBars */}
            {(showInvoiceBanner || showRoleBanner) && (
              <div className="ps-banners-stack">
                {showInvoiceBanner && (
                  <div className="ps-msgbar ps-msgbar--info" role="status">
                    <span className="ps-msgbar-icon">
                      <InfoCircleIcon />
                    </span>
                    <span className="ps-msgbar-text">
                      We&apos;ve made changes to how often and when we send invoices to your
                      organization.{' '}
                      <button
                        type="button"
                        className="ps-msgbar-link"
                        onClick={() => navigate('/billing/bills')}
                      >
                        Learn more about when to expect invoices from us.
                      </button>
                    </span>
                    <button
                      type="button"
                      className="ps-msgbar-close"
                      aria-label="Close message bar"
                      onClick={() => setShowInvoiceBanner(false)}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                )}

                {showRoleBanner && (
                  <div className="ps-msgbar ps-msgbar--warning" role="alert">
                    <span className="ps-msgbar-icon">
                      <InfoCircleIcon />
                    </span>
                    <span className="ps-msgbar-text">
                      Assign yourself a role for the {activeAccount.name} billing account so that
                      you can use it to buy products and services.{' '}
                      <button
                        type="button"
                        className="ps-msgbar-link"
                        onClick={handleAssignBillingRole}
                      >
                        Assign a billing account role
                      </button>
                    </span>
                    <button
                      type="button"
                      className="ps-msgbar-close"
                      aria-label="Close"
                      onClick={() => setShowRoleBanner(false)}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Sticky Right Toolbar Strip (matches live admin.cloud.microsoft scroll behavior) */}
            <div className="ps-sticky-bar">
              <div className="ps-toolbar-controls">
                <span className="ps-results-count">
                  {displayedCount} {displayedCount === 1 ? 'product' : 'products'} showing
                </span>

                {/* Fluent Filter Dropdown */}
                <div className="ps-filter-wrap" ref={filterRef}>
                  <button
                    type="button"
                    className={`ps-filter-btn${filterOpen || hasActiveFilters ? ' is-active' : ''}`}
                    aria-haspopup="menu"
                    aria-expanded={filterOpen}
                    onClick={() => {
                      setFilterOpen((v) => !v);
                      setPriceSubmenuOpen(false);
                    }}
                  >
                    <FilterIcon />
                    <span>
                      Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                    <ChevronDownIcon />
                  </button>

                  {filterOpen && (
                    <div className="ps-filter-menu" role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        className={`ps-filter-clear${!hasActiveFilters ? ' is-disabled' : ''}`}
                        disabled={!hasActiveFilters}
                        onClick={clearAllFilters}
                      >
                        <ClearFilterIcon />
                        <span>Clear filter</span>
                      </button>

                      <div className="ps-filter-divider" />

                      <label className="ps-filter-item">
                        <input
                          type="checkbox"
                          checked={filters.owned}
                          onChange={(e) =>
                            setFilters((prev) => ({ ...prev, owned: e.target.checked }))
                          }
                        />
                        <span>You own this</span>
                      </label>

                      <label className="ps-filter-item">
                        <input
                          type="checkbox"
                          checked={filters.promotion}
                          onChange={(e) =>
                            setFilters((prev) => ({ ...prev, promotion: e.target.checked }))
                          }
                        />
                        <span>Promotion available</span>
                      </label>

                      <label className="ps-filter-item">
                        <input
                          type="checkbox"
                          checked={filters.trial}
                          onChange={(e) =>
                            setFilters((prev) => ({ ...prev, trial: e.target.checked }))
                          }
                        />
                        <span>Trial available</span>
                      </label>

                      <label className="ps-filter-item">
                        <input
                          type="checkbox"
                          checked={filters.payg}
                          onChange={(e) =>
                            setFilters((prev) => ({ ...prev, payg: e.target.checked }))
                          }
                        />
                        <span>Pay-as-you-go available</span>
                      </label>

                      <div className="ps-filter-submenu-wrap">
                        <button
                          type="button"
                          className="ps-filter-sub-trigger"
                          aria-expanded={priceSubmenuOpen}
                          onClick={() => setPriceSubmenuOpen((v) => !v)}
                        >
                          <span>Price</span>
                          <ChevronRightIcon />
                        </button>

                        {priceSubmenuOpen && (
                          <div className="ps-filter-submenu" role="menu">
                            {[
                              { id: 'all', label: 'All prices' },
                              { id: 'free', label: 'Free' },
                              { id: 'under10', label: 'Under £10 / license' },
                              { id: '10to25', label: '£10 – £25 / license' },
                              { id: 'over25', label: 'Over £25 / license' },
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                className={`ps-filter-sub-opt${
                                  filters.priceRange === opt.id ? ' is-selected' : ''
                                }`}
                                onClick={() => {
                                  setFilters((prev) => ({ ...prev, priceRange: opt.id }));
                                  setPriceSubmenuOpen(false);
                                }}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <label className="ps-filter-item">
                        <input
                          type="checkbox"
                          checked={filters.nonprofit}
                          onChange={(e) =>
                            setFilters((prev) => ({ ...prev, nonprofit: e.target.checked }))
                          }
                        />
                        <span>Nonprofit Pricing</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Search Box */}
                <div className="ps-search-box">
                  <span className="ps-search-icon">
                    <SearchIcon />
                  </span>
                  <input
                    id="catalog-search-products"
                    name="catalogSearch"
                    type="text"
                    className="ps-search-input"
                    placeholder="Search all products"
                    aria-label="Search all products"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="ps-search-clear"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                    >
                      <CloseIcon size={10} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Category Heading (scrolls naturally with pills while right controls stay pinned) */}
            <h3 className="ps-category-heading" id="ModernBrowseOfferCategoryFilter">
              View by category
            </h3>

            {/* 11 Category Pills */}
            <div className="ps-category-pills" role="group" aria-label="View by category">
              {CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`ps-cat-pill${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Product Sections */}
            {isDefaultRecommended ? (
              <div className="ps-sections-wrap">
                {RECOMMENDED_SECTIONS.map((section) => {
                  const items = section.productIds
                    .map((id) => PRODUCT_BY_ID[id])
                    .filter(Boolean);
                  return (
                    <section key={section.id} className="ps-catalog-section">
                      <h4 className="ps-section-heading">{section.title}</h4>
                      <div className="ps-grid">
                        {items.map((product, idx) => (
                          <ProductTile
                            key={`${section.id}-${product.id}-${idx}`}
                            product={product}
                            isCompared={compareIds.includes(product.id)}
                            compareDisabled={compareIds.length >= 3}
                            onOpenDetails={openProductDetails}
                            onToggleCompare={handleToggleCompare}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="ps-sections-wrap">
                <section className="ps-catalog-section">
                  <h4 className="ps-section-heading">
                    {searchQuery.trim()
                      ? `Search results for "${searchQuery.trim()}"`
                      : activeCategory}
                  </h4>

                  {filteredCategoryProducts.length > 0 ? (
                    <div className="ps-grid">
                      {filteredCategoryProducts.map((product) => (
                        <ProductTile
                          key={product.id}
                          product={product}
                          isCompared={compareIds.includes(product.id)}
                          compareDisabled={compareIds.length >= 3}
                          onOpenDetails={openProductDetails}
                          onToggleCompare={handleToggleCompare}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="ps-empty-state">
                      <EmptyCompareIllustration />
                      <p className="ps-empty-title">No matching products found.</p>
                      <p className="ps-empty-sub">
                        Try adjusting your search keywords, category, or active filters.
                      </p>
                      <button
                        type="button"
                        className="ps-details-btn"
                        onClick={() => {
                          setSearchQuery('');
                          clearAllFilters();
                          setActiveCategory('Recommended');
                        }}
                      >
                        Reset filters
                      </button>
                    </div>
                  )}
                </section>
              </div>
            )}
          </>
        ) : detailLoadingText ? (
          /* Authentic brief in-canvas Fluent transition matching admin.cloud.microsoft */
          <div className="ps-detail-loading">
            <div className="ps-detail-loading-text">{detailLoadingText}</div>
            <div className="ps-detail-spinner" role="progressbar" aria-label={detailLoadingText} />
          </div>
        ) : (
          /* ============================================================
             VIEW 2: PRODUCT DETAILS SUBPAGE (#/catalog/m/offer-details/...)
             ============================================================ */
          <div className="ps-details-view">
            {/* Header Row with 4-square Microsoft Logo */}
            <div className="ps-header-row">
              <div className="ps-detail-title-wrap">
                <MicrosoftFourSquare size={28} />
                <h1 className="ps-page-title">{selectedProduct.title}</h1>
              </div>

              <button
                type="button"
                className="ps-learn-btn"
                onClick={() => navigate('/billing/accounts')}
              >
                <span className="ps-learn-icon">
                  <BookIcon />
                </span>
                <span>Learn more about the new billing experience</span>
              </button>
            </div>

            {/* Product Tags */}
            {selectedProduct.tags && selectedProduct.tags.length > 0 && (
              <div className="ps-detail-tags">
                {selectedProduct.tags.map((tag) => (
                  <span key={tag} className="ps-tag-pill">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            <p className="ps-detail-desc">{selectedProduct.desc}</p>

            {/* Billing Account View */}
            <div className="ps-billing-block">
              <div className="ps-billing-label">Billing account view</div>
              <div className="ps-billing-line">
                <span>Buy products using: </span>
                <button
                  type="button"
                  className="ps-inline-link"
                  onClick={() => navigate('/billing/accounts')}
                >
                  <span>{activeAccount.name}</span>
                  <ExternalLinkIcon />
                </button>
              </div>
              <div className="ps-billing-actions">
                <button
                  type="button"
                  className="ps-inline-link"
                  disabled={isChangingToNonprofit}
                  onClick={handleChangeToNonprofit}
                >
                  Change to Non profit
                </button>
              </div>
            </div>

            {/* Role Warning Bar */}
            {showRoleBanner && (
              <div className="ps-banners-stack">
                <div className="ps-msgbar ps-msgbar--warning" role="alert">
                  <span className="ps-msgbar-icon">
                    <InfoCircleIcon />
                  </span>
                  <span className="ps-msgbar-text">
                    Assign yourself a role for the {activeAccount.name} billing account so that you
                    can use it to buy products and services.{' '}
                    <button
                      type="button"
                      className="ps-msgbar-link"
                      onClick={handleAssignBillingRole}
                    >
                      Assign a billing account role
                    </button>
                  </span>
                  <button
                    type="button"
                    className="ps-msgbar-close"
                    aria-label="Close"
                    onClick={() => setShowRoleBanner(false)}
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
            )}

            {/* Build Your Plan Configurator */}
            <section className="ps-build-plan" ref={buildPlanRef}>
              <h2 className="ps-build-heading">Build your plan</h2>

              {/* Row 1: Select a plan* + Subscription length* */}
              <div className="ps-build-row ps-build-row--top">
                <div className="ps-build-col ps-build-col--plan">
                  <h3 className="ps-field-label">
                    Select a plan<span className="ps-req">*</span>
                  </h3>
                  <div className="ps-select-wrap">
                    <select
                      id="select-plan-dropdown"
                      name="selectedPlan"
                      className="ps-select"
                      value={selectedPlanId}
                      onChange={(e) => handleSelectPlanFromDropdown(e.target.value)}
                    >
                      <option value="">Choose one from below</option>
                      {detailPlans.map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.name}
                        </option>
                      ))}
                    </select>
                    <span className="ps-select-chevron" aria-hidden="true">
                      <ChevronDownIcon />
                    </span>
                  </div>
                </div>

                <div className="ps-build-col ps-build-col--length">
                  <h3 className="ps-field-label">
                    Subscription length<span className="ps-req">*</span>
                  </h3>
                  <div className="ps-radio-group" role="radiogroup" aria-label="Subscription length">
                    {[
                      { value: '1m', label: '1 month' },
                      { value: '1y', label: '1 year' },
                      { value: '3y', label: '3 years' },
                    ].map((opt) => {
                      const disabled =
                        selectedPlan?.isTrial && opt.value !== '1m';
                      return (
                        <label
                          key={opt.value}
                          className={`ps-radio-opt${disabled ? ' is-disabled' : ''}`}
                        >
                          <input
                            type="radio"
                            name="subscriptionLength"
                            value={opt.value}
                            checked={subLength === opt.value}
                            disabled={disabled}
                            onChange={() => {
                              setSubLength(opt.value);
                              if (opt.value === '1m') setBillingFreq('monthly');
                              if (opt.value === '1y' && billingFreq === '3years') {
                                setBillingFreq('yearly');
                              }
                            }}
                          />
                          <span className="ps-radio-circle" aria-hidden="true" />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Billing frequency* + Select license quantity + Cost */}
              <div className="ps-build-row ps-build-row--bottom">
                <div className="ps-build-col">
                  <h3 className="ps-field-label">
                    Billing frequency<span className="ps-req">*</span>
                  </h3>
                  <div className="ps-radio-group" role="radiogroup" aria-label="Billing frequency">
                    {[
                      { value: 'monthly', label: 'Pay monthly' },
                      { value: 'yearly', label: 'Pay yearly' },
                      { value: '3years', label: 'Pay every 3 years' },
                    ].map((opt) => {
                      const disabled =
                        selectedPlan?.isTrial ||
                        (subLength === '1m' && opt.value !== 'monthly') ||
                        (subLength === '1y' && opt.value === '3years');
                      return (
                        <label
                          key={opt.value}
                          className={`ps-radio-opt${disabled ? ' is-disabled' : ''}`}
                        >
                          <input
                            type="radio"
                            name="billingFrequency"
                            value={opt.value}
                            checked={billingFreq === opt.value}
                            disabled={disabled}
                            onChange={() => setBillingFreq(opt.value)}
                          />
                          <span className="ps-radio-circle" aria-hidden="true" />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="ps-build-col">
                  <h3 className="ps-field-label">Select license quantity</h3>
                  <div className="ps-spinbutton">
                    <input
                      id="license-quantity-input"
                      name="licenseQuantity"
                      type="number"
                      min={1}
                      max={300}
                      value={licenseQty}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setLicenseQty(Number.isNaN(val) || val < 1 ? 1 : Math.min(300, val));
                      }}
                    />
                    <div className="ps-spin-arrows">
                      <button
                        type="button"
                        aria-label="Increase quantity by 1"
                        onClick={() => setLicenseQty((q) => Math.min(300, q + 1))}
                      >
                        <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <path d="M2.5 7.5L6 4l3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        aria-label="Decrease quantity by 1"
                        onClick={() => setLicenseQty((q) => Math.max(1, q - 1))}
                      >
                        <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6">
                          <path d="M2.5 4.5L6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="ps-build-col">
                  <h3 className="ps-field-label">Cost</h3>
                  <div className="ps-cost-line">
                    {computedUnitCost.isStarting ? (
                      <>
                        <span>Starting at </span>
                        <strong>{computedUnitCost.label}</strong>
                        <span>/license</span>
                      </>
                    ) : (
                      <>
                        <strong>{computedUnitCost.label}</strong>
                        {computedUnitCost.suffix && <span>{computedUnitCost.suffix}</span>}
                      </>
                    )}
                  </div>
                  <p className="ps-cost-sub">final price, taxes and fees shown in checkout</p>
                  <button
                    type="button"
                    className="ps-buy-primary-btn"
                    disabled={!canBuySelected}
                    onClick={() => setShowCheckoutDrawer(true)}
                  >
                    {selectedPlan?.isTrial ? 'Start free trial' : 'Buy'}
                  </button>
                </div>
              </div>
            </section>

            {/* 4 Pivot Tabs */}
            <div className="ps-pivot-tabs" role="tablist">
              {[
                { id: 'plans', label: 'Plans and pricing' },
                { id: 'compare', label: 'Compare details' },
                { id: 'prerequisites', label: 'Prerequisites' },
                { id: 'addons', label: 'Add-ons' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeDetailTab === tab.id}
                  className={`ps-pivot-tab${activeDetailTab === tab.id ? ' is-selected' : ''}`}
                  onClick={() => setActiveDetailTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Plans and pricing */}
            {activeDetailTab === 'plans' && (
              <div className="ps-pivot-panel">
                <p className="ps-plans-notice">
                  Standard prices are shown below. If your organization qualifies for special
                  pricing, it will be shown at checkout before the final purchase.
                </p>

                <div className="ps-plans-table-wrap">
                  <table className="ps-plans-table">
                    <thead>
                      <tr>
                        <th style={{ width: '21%' }}>Plans</th>
                        <th style={{ width: '27%' }}>Subscription length &amp; unit price (GBP)</th>
                        <th style={{ width: '33%' }}>Description</th>
                        <th style={{ width: '11%' }}>
                          <span className="ps-th-tags">
                            Tags
                            <button
                              type="button"
                              className="ps-th-info-btn"
                              aria-label="What are tags?"
                              onClick={() => setShowTagsTooltip((v) => !v)}
                            >
                              <InfoCircleIcon />
                            </button>
                            {showTagsTooltip && (
                              <span className="ps-th-tooltip" role="tooltip">
                                A tag identifies types of information or keyword descriptions tied
                                to a product or plan. For example, if a trial or promotion is
                                available, if it&apos;s a pay-as-you-go product, or if it&apos;s a
                                product you already own.
                              </span>
                            )}
                          </span>
                        </th>
                        <th style={{ width: '8%' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detailPlans.map((plan) => (
                        <tr
                          key={plan.id}
                          className={selectedPlanId === plan.id ? 'is-selected-row' : ''}
                        >
                          <td className="ps-plan-name-cell">{plan.name}</td>
                          <td className="ps-plan-price-cell">
                            {plan.isTrial ? (
                              <div>Free for 1 month</div>
                            ) : plan.monthlyPrice === 0 && plan.annualPrice === 0 ? (
                              <div>Free</div>
                            ) : (
                              <>
                                <div>
                                  1 month - £{plan.monthlyPrice.toFixed(2)} license/month
                                </div>
                                {plan.annualMonthlyPrice != null && (
                                  <div>
                                    1 year - £{plan.annualMonthlyPrice.toFixed(2)} license/month, £
                                    {plan.annualPrice.toFixed(2)} license/year
                                  </div>
                                )}
                                {plan.threeYearPrice != null && (
                                  <div>
                                    3 years - £{plan.threeYearMonthlyPrice.toFixed(2)}{' '}
                                    license/month, £{plan.annualPrice.toFixed(2)} license/year, £
                                    {plan.threeYearPrice.toFixed(2)} license/3 years
                                  </div>
                                )}
                              </>
                            )}
                          </td>
                          <td className="ps-plan-desc-cell">{plan.desc}</td>
                          <td className="ps-plan-tags-cell">
                            {plan.tags && plan.tags.length > 0
                              ? plan.tags.map((tag) => (
                                  <span key={tag} className="ps-tag-pill">
                                    {tag}
                                  </span>
                                ))
                              : null}
                          </td>
                          <td className="ps-plan-action-cell">
                            <button
                              type="button"
                              className="ps-inline-link"
                              onClick={() => handleSelectPlanFromTable(plan)}
                            >
                              {selectedPlanId === plan.id ? 'Selected' : 'Select'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Compare details */}
            {activeDetailTab === 'compare' && (
              <div className="ps-pivot-panel ps-empty-tab">
                <EmptyCompareIllustration />
                <p className="ps-empty-title">There are no compare details to display.</p>
              </div>
            )}

            {/* Tab 3: Prerequisites */}
            {activeDetailTab === 'prerequisites' && (
              <div className="ps-pivot-panel">
                {selectedProduct.prerequisites && selectedProduct.prerequisites.length > 0 ? (
                  <div className="ps-prereq-box">
                    <h4 className="ps-prereq-title">Required qualifying plans</h4>
                    <p className="ps-prereq-sub">
                      To assign licenses for {selectedProduct.title}, users must also have one of
                      the following qualifying subscriptions:
                    </p>
                    <ul className="ps-prereq-list">
                      {selectedProduct.prerequisites.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="ps-empty-tab">
                    <EmptyCompareIllustration />
                    <p className="ps-empty-title">
                      No prerequisites are required for this product.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Add-ons */}
            {activeDetailTab === 'addons' && (
              <div className="ps-pivot-panel">
                <div className="ps-grid">
                  {compatibleAddons.map((addon) => (
                    <ProductTile
                      key={addon.id}
                      product={addon}
                      isCompared={compareIds.includes(addon.id)}
                      compareDisabled={compareIds.length >= 3}
                      onOpenDetails={openProductDetails}
                      onToggleCompare={handleToggleCompare}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Compare Floating Bar (when 1..3 products checked) */}
      {!selectedProduct && compareIds.length > 0 && (
        <div className="ps-compare-bar" role="region" aria-label="Product comparison tray">
          <div className="ps-compare-bar-items">
            <span className="ps-compare-bar-title">
              Compare products ({compareIds.length}/3):
            </span>
            {comparedProducts.map((p) => (
              <span key={p.id} className="ps-compare-chip">
                <span>{p.title}</span>
                <button
                  type="button"
                  aria-label={`Remove ${p.title} from comparison`}
                  onClick={() => handleToggleCompare(p)}
                >
                  <CloseIcon size={9} />
                </button>
              </span>
            ))}
          </div>
          <div className="ps-compare-bar-actions">
            <button
              type="button"
              className="ps-details-btn"
              onClick={() => setCompareIds([])}
            >
              Clear
            </button>
            <button
              type="button"
              className="ps-buy-primary-btn ps-buy-primary-btn--inline"
              disabled={compareIds.length < 2}
              onClick={() => setShowCompareModal(true)}
            >
              Compare ({compareIds.length})
            </button>
          </div>
        </div>
      )}


      {/* Change to Non profit Loading & Confirmation Popup */}
      {nonprofitModalOpen && (
        <div
          className="ps-drawer-overlay"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isChangingToNonprofit) {
              setNonprofitModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Change to Non profit"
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
                Change to Non profit
              </h2>
              {!isChangingToNonprofit && (
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setNonprofitModalOpen(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#605e5c',
                    padding: 4,
                  }}
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </div>

            {isChangingToNonprofit ? (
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
                  Switching {activeAccount.name} to Nonprofit pricing. Please wait.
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
                  <span style={{ color: '#0f6cbd', flexShrink: 0, marginTop: 2 }}>
                    <InfoCircleIcon />
                  </span>
                  <span>{nonprofitNotice}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="ps-buy-primary-btn"
                    onClick={() => setNonprofitModalOpen(false)}
                  >
                    OK
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          DRAWER 1: CHANGE BILLING ACCOUNT (syncs /api/settings)
         ============================================================ */}
      {showBillingDrawer && (
        <div
          className="ps-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowBillingDrawer(false);
          }}
        >
          <div className="ps-drawer" role="dialog" aria-label="Change billing account">
            <div className="ps-drawer-header">
              <h2>Change billing account</h2>
              <button
                type="button"
                className="ps-drawer-close"
                aria-label="Close"
                onClick={() => setShowBillingDrawer(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <div className="ps-drawer-body">
              <p className="ps-drawer-intro">
                Select which billing account to view and buy products with. Pricing and available
                agreements depend on your selected billing account.
              </p>

              <div className="ps-account-list">
                {BILLING_ACCOUNTS.map((acct) => {
                  const selected = acct.id === activeAccountId;
                  return (
                    <button
                      key={acct.id}
                      type="button"
                      className={`ps-account-card${selected ? ' is-selected' : ''}`}
                      disabled={isSwitchingAccount}
                      onClick={() => handleSwitchBillingAccount(acct)}
                    >
                      <div className="ps-account-card-top">
                        <span className="ps-account-card-name">
                          {acct.name} ({acct.shortType})
                        </span>
                        {selected && <span className="ps-tag-pill">CURRENT</span>}
                      </div>
                      <div className="ps-account-card-sub">{acct.agreement}</div>
                      <div className="ps-account-card-loc">{acct.location}</div>
                    </button>
                  );
                })}
              </div>

              {isSwitchingAccount && (
                <div className="ps-drawer-spinner-row">
                  <div className="ps-detail-spinner ps-detail-spinner--sm" />
                  <span>Updating billing account...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          DRAWER 2: CHECKOUT (from Product Details -> Buy)
         ============================================================ */}
      {showCheckoutDrawer && selectedProduct && (
        <div
          className="ps-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isPurchasing) setShowCheckoutDrawer(false);
          }}
        >
          <div className="ps-drawer ps-drawer--wide" role="dialog" aria-label="Checkout">
            <div className="ps-drawer-header">
              <h2>Checkout</h2>
              <button
                type="button"
                className="ps-drawer-close"
                aria-label="Close"
                onClick={() => !isPurchasing && setShowCheckoutDrawer(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>

            <form className="ps-drawer-body" onSubmit={handleCompletePurchase}>
              <div className="ps-order-summary">
                <div className="ps-order-title">
                  {selectedPlan?.name || selectedProduct.title}
                </div>
                <div className="ps-order-meta">
                  <span>Billing account: {activeAccount.name} ({activeAccount.shortType})</span>
                  <span>
                    Quantity: {licenseQty} license{licenseQty > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="ps-order-total">
                  <span>Estimated subtotal (before taxes)</span>
                  <strong>{computedUnitCost.label}</strong>
                </div>
              </div>

              <div className="ps-form-group">
                <label htmlFor="checkout-inv">Reference / Invoice number</label>
                <input
                  id="checkout-inv"
                  name="invoiceNumber"
                  type="text"
                  placeholder="INV-2026-0001"
                  value={checkoutData.invoiceNumber}
                  onChange={(e) =>
                    setCheckoutData((prev) => ({ ...prev, invoiceNumber: e.target.value }))
                  }
                />
              </div>

              {!selectedPlan?.isTrial && (
                <>
                  <div className="ps-form-group">
                    <label>Payment method</label>
                    <div className="ps-pay-methods">
                      <label className="ps-radio-opt">
                        <input
                          type="radio"
                          name="payMethod"
                          checked={paymentMethod === 'card'}
                          onChange={() => setPaymentMethod('card')}
                        />
                        <span className="ps-radio-circle" aria-hidden="true" />
                        <span>Credit or debit card</span>
                      </label>
                      <label className="ps-radio-opt">
                        <input
                          type="radio"
                          name="payMethod"
                          checked={paymentMethod === 'bank'}
                          onChange={() => setPaymentMethod('bank')}
                        />
                        <span className="ps-radio-circle" aria-hidden="true" />
                        <span>Bank account</span>
                      </label>
                    </div>
                  </div>

                  {paymentMethod === 'card' ? (
                    <>
                      <div className="ps-form-group">
                        <label htmlFor="checkout-card">Card number*</label>
                        <input
                          id="checkout-card"
                          name="cardNumber"
                          type="text"
                          placeholder="XXXX XXXX XXXX XXXX"
                          required
                          value={checkoutData.cardNumber}
                          onChange={(e) =>
                            setCheckoutData((prev) => ({ ...prev, cardNumber: e.target.value }))
                          }
                        />
                      </div>
                      <div className="ps-form-row-2">
                        <div className="ps-form-group">
                          <label htmlFor="checkout-exp">Expiration (MM/YY)*</label>
                          <input
                            id="checkout-exp"
                            name="expiry"
                            type="text"
                            placeholder="MM/YY"
                            required
                            value={checkoutData.expiry}
                            onChange={(e) =>
                              setCheckoutData((prev) => ({ ...prev, expiry: e.target.value }))
                            }
                          />
                        </div>
                        <div className="ps-form-group">
                          <label htmlFor="checkout-cvv">Security code*</label>
                          <input
                            id="checkout-cvv"
                            name="cvv"
                            type="text"
                            placeholder="CVV"
                            required
                            value={checkoutData.cvv}
                            onChange={(e) =>
                              setCheckoutData((prev) => ({ ...prev, cvv: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="ps-form-group">
                        <label htmlFor="checkout-bank">Bank name*</label>
                        <input
                          id="checkout-bank"
                          name="bankName"
                          type="text"
                          placeholder="Enter bank name"
                          required
                          value={checkoutData.bankName}
                          onChange={(e) =>
                            setCheckoutData((prev) => ({ ...prev, bankName: e.target.value }))
                          }
                        />
                      </div>
                      <div className="ps-form-row-2">
                        <div className="ps-form-group">
                          <label htmlFor="checkout-sort">Sort code*</label>
                          <input
                            id="checkout-sort"
                            name="sortCode"
                            type="text"
                            placeholder="XX-XX-XX"
                            required
                            value={checkoutData.sortCode}
                            onChange={(e) =>
                              setCheckoutData((prev) => ({ ...prev, sortCode: e.target.value }))
                            }
                          />
                        </div>
                        <div className="ps-form-group">
                          <label htmlFor="checkout-acct">Account number*</label>
                          <input
                            id="checkout-acct"
                            name="accountNumber"
                            type="text"
                            placeholder="XXXXXXXX"
                            required
                            value={checkoutData.accountNumber}
                            onChange={(e) =>
                              setCheckoutData((prev) => ({
                                ...prev,
                                accountNumber: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              <div className="ps-drawer-footer">
                <button
                  type="submit"
                  className="ps-buy-primary-btn ps-buy-primary-btn--inline"
                  disabled={isPurchasing}
                >
                  {isPurchasing ? 'Placing order...' : 'Place order'}
                </button>
                <button
                  type="button"
                  className="ps-details-btn"
                  disabled={isPurchasing}
                  onClick={() => setShowCheckoutDrawer(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          DRAWER 3: REQUEST A REFUND (preserves POST /api/tickets)
         ============================================================ */}
      {showRefundDrawer && (
        <div
          className="ps-drawer-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !isSubmittingRefund) setShowRefundDrawer(false);
          }}
        >
          <div className="ps-drawer" role="dialog" aria-label="Request a refund">
            <div className="ps-drawer-header">
              <h2>Request a refund</h2>
              <button
                type="button"
                className="ps-drawer-close"
                aria-label="Close"
                onClick={() => !isSubmittingRefund && setShowRefundDrawer(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>

            {refundSuccess ? (
              <div className="ps-drawer-body">
                <div className="ps-msgbar ps-msgbar--success">
                  <span className="ps-msgbar-text">
                    Your refund request has been submitted. The billing team will contact you
                    shortly.
                  </span>
                </div>
                <div className="ps-drawer-footer">
                  <button
                    type="button"
                    className="ps-buy-primary-btn ps-buy-primary-btn--inline"
                    onClick={() => {
                      setShowRefundDrawer(false);
                      setRefundSuccess(false);
                    }}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form className="ps-drawer-body" onSubmit={handleRefundSubmit}>
                <p className="ps-drawer-intro">
                  Enter your invoice and payout account details to log a billing refund ticket.
                </p>

                <div className="ps-form-group">
                  <label htmlFor="refund-inv">Invoice number*</label>
                  <input
                    id="refund-inv"
                    name="refundInvoice"
                    type="text"
                    required
                    value={refundForm.invoiceNumber}
                    onChange={(e) =>
                      setRefundForm((prev) => ({ ...prev, invoiceNumber: e.target.value }))
                    }
                  />
                </div>
                <div className="ps-form-group">
                  <label htmlFor="refund-name">Account name*</label>
                  <input
                    id="refund-name"
                    name="refundAccountName"
                    type="text"
                    required
                    value={refundForm.accountName}
                    onChange={(e) =>
                      setRefundForm((prev) => ({ ...prev, accountName: e.target.value }))
                    }
                  />
                </div>
                <div className="ps-form-row-2">
                  <div className="ps-form-group">
                    <label htmlFor="refund-sort">Sort code*</label>
                    <input
                      id="refund-sort"
                      name="refundSortCode"
                      type="text"
                      required
                      value={refundForm.shortCode}
                      onChange={(e) =>
                        setRefundForm((prev) => ({ ...prev, shortCode: e.target.value }))
                      }
                    />
                  </div>
                  <div className="ps-form-group">
                    <label htmlFor="refund-acct">Account number*</label>
                    <input
                      id="refund-acct"
                      name="refundAccountNumber"
                      type="text"
                      required
                      value={refundForm.accountNumber}
                      onChange={(e) =>
                        setRefundForm((prev) => ({ ...prev, accountNumber: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="ps-drawer-footer">
                  <button
                    type="submit"
                    className="ps-buy-primary-btn ps-buy-primary-btn--inline"
                    disabled={isSubmittingRefund}
                  >
                    {isSubmittingRefund ? 'Submitting...' : 'Submit request'}
                  </button>
                  <button
                    type="button"
                    className="ps-details-btn"
                    disabled={isSubmittingRefund}
                    onClick={() => setShowRefundDrawer(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: COMPARE PRODUCTS (up to 3)
         ============================================================ */}
      {showCompareModal && (
        <div
          className="ps-drawer-overlay ps-drawer-overlay--center"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowCompareModal(false);
          }}
        >
          <div className="ps-compare-modal" role="dialog" aria-label="Compare products">
            <div className="ps-drawer-header">
              <h2>Compare products</h2>
              <button
                type="button"
                className="ps-drawer-close"
                aria-label="Close"
                onClick={() => setShowCompareModal(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <div className="ps-compare-modal-body">
              <div
                className="ps-compare-cols"
                style={{ gridTemplateColumns: `repeat(${comparedProducts.length}, minmax(0, 1fr))` }}
              >
                {comparedProducts.map((item) => (
                  <div key={item.id} className="ps-compare-col">
                    <div className="ps-compare-col-title">{item.title}</div>
                    <div className="ps-compare-col-price">
                      {item.priceText || 'Contact for pricing'}
                    </div>
                    <div className="ps-tile-tags">
                      {(item.tags || []).map((tag) => (
                        <span key={tag} className="ps-tag-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <p className="ps-compare-col-desc">{item.desc}</p>
                    <button
                      type="button"
                      className="ps-buy-primary-btn ps-buy-primary-btn--inline"
                      onClick={() => {
                        setShowCompareModal(false);
                        openProductDetails(item);
                      }}
                    >
                      View details
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
