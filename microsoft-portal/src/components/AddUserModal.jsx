import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import API_URL from '../config';
import { addCreatedUser } from '../utils/userStore';
import './AddUserModal.css';

const DOMAINS = [
  'halalfood2021.onmicrosoft.com',
  'halalfoodauthority.com',
  'halalfoodfoundation.co.uk',
];

const LOCATIONS = [
  'United Kingdom',
  'United States',
  'United Arab Emirates',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Nigeria',
  'Pakistan',
  'India',
  'Malaysia',
  'Saudi Arabia',
];

const LICENSE_OPTIONS = [
  {
    id: 'm365-basic',
    name: 'Microsoft 365 Business Basic',
    available: 44,
    total: 100,
    disabled: false,
    apps: [
      'Microsoft 365 built-in email and collaboration security',
      'Exchange Online Storage (50GB Additional)',
      'Insights by MyAnalytics Backend',
      'Avatars for Teams',
      'Avatars for Teams (Additional)',
      'Common Data Service',
      'Common Data Service for Teams',
      'Exchange Online (Plan 1)',
      'Microsoft Bookings',
      'Microsoft Forms (Plan E1)',
      'Microsoft Lists',
      'Microsoft Planner',
      'Microsoft Search',
      'Microsoft Stream for Office 365',
      'Microsoft Teams',
      'Microsoft Viva Insights',
      'Office for the Web',
      'Power Apps for Office 365',
      'Power Automate for Office 365',
      'SharePoint (Plan 1)',
      'Skype for Business Online (Plan 2)',
      'Sway',
      'To-Do (Plan 1)',
      'Viva Engage Core',
      'Viva Learning Seeded',
      'Whiteboard (Plan 1)',
      'Yammer Enterprise',
    ],
  },
  {
    id: 'm365-premium',
    name: 'Microsoft 365 Business Premium',
    available: 12,
    total: 25,
    disabled: false,
    apps: [
      'Microsoft 365 Apps for Business',
      'Microsoft Defender for Business',
      'Microsoft Intune Plan 1',
      'Microsoft Entra ID P1',
      'Exchange Online (Plan 1)',
      'Microsoft Teams',
      'SharePoint (Plan 1)',
      'OneDrive for Business (Plan 1)',
    ],
  },
  {
    id: 'm365-standard',
    name: 'Microsoft 365 Business Standard',
    available: 15,
    total: 25,
    disabled: false,
    apps: [
      'Microsoft 365 Apps for Business',
      'Exchange Online (Plan 1)',
      'Microsoft Teams',
      'SharePoint (Plan 1)',
      'OneDrive for Business (Plan 1)',
      'Microsoft Bookings',
      'Microsoft Loop',
      'Microsoft Clipchamp',
    ],
  },
  {
    id: 'power-automate-free',
    name: 'Microsoft Power Automate Free',
    available: 9951,
    total: 10000,
    disabled: false,
    apps: ['Power Automate Free', 'Common Data Service', 'Exchange Foundation'],
  },
  {
    id: 'stream-trial',
    name: 'Microsoft Stream Trial',
    available: null, // Unlimited
    total: null,
    disabled: false,
    apps: ['Microsoft Stream'],
  },
  {
    id: 'rms-adhoc',
    name: 'Rights Management Adhoc',
    available: 49996,
    total: 50000,
    disabled: false,
    apps: ['Azure Rights Management'],
  },
];

const STEPS = [
  { id: 0, label: 'Basics' },
  { id: 1, label: 'Product licenses' },
  { id: 2, label: 'Optional settings' },
  { id: 3, label: 'Finish' },
];

function generateRandomPassword() {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const syms = '@#!$%&*';
  const pick = (str) => str[Math.floor(Math.random() * str.length)];
  return `${pick(upper)}${pick(lower)}${pick(lower)}${pick(digits)}${pick(digits)}${pick(syms)}${pick(upper)}${pick(lower)}${pick(digits)}${pick(lower)}`;
}

function CloseIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <line x1="3.5" y1="3.5" x2="12.5" y2="12.5" />
      <line x1="12.5" y1="3.5" x2="3.5" y2="12.5" />
    </svg>
  );
}

function ChevronIcon({ expanded }) {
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
        transition: 'transform 0.14s ease',
      }}
      aria-hidden="true"
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

export default function AddUserModal({ isOpen, onClose, onUserCreated }) {
  const [step, setStep] = useState(0); // 0..3, 4 = completed
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);

  // Step 1: Basics
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [domain, setDomain] = useState('halalfoodauthority.com');
  const [autoPassword, setAutoPassword] = useState(true);
  const [customPassword, setCustomPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [requirePwChange, setRequirePwChange] = useState(true);

  // Step 2: Product licenses
  const [location, setLocation] = useState('United Kingdom');
  const [licensesExpanded, setLicensesExpanded] = useState(true);
  const [licenseMode, setLicenseMode] = useState('assign'); // 'assign' | 'none'
  const [selectedLicenseIds, setSelectedLicenseIds] = useState([]);
  const [appsExpanded, setAppsExpanded] = useState(false);
  const [appsFilterLicense, setAppsFilterLicense] = useState('all');
  const [disabledApps, setDisabledApps] = useState([]);

  // Step 3: Optional settings -> Profile info
  const [profileExpanded, setProfileExpanded] = useState(false);
  const [profile, setProfile] = useState({
    jobTitle: '',
    department: '',
    office: '',
    officePhone: '',
    faxNumber: '',
    mobilePhone: '',
    streetAddress: '',
    city: '',
    stateProvince: '',
    postalCode: '',
    country: '',
  });

  // Step 5: Completed user payload
  const [createdRecord, setCreatedRecord] = useState(null);
  const [copiedPw, setCopiedPw] = useState(false);
  const checkTimerRef = useRef(null);

  const triggerUsernameCheck = useCallback((nextValue) => {
    if (checkTimerRef.current) {
      clearTimeout(checkTimerRef.current);
      checkTimerRef.current = null;
    }
    if (!nextValue.trim()) {
      setCheckingUsername(false);
      return;
    }
    setCheckingUsername(true);
    checkTimerRef.current = setTimeout(() => {
      setCheckingUsername(false);
      checkTimerRef.current = null;
    }, 320);
  }, []);

  useEffect(() => {
    return () => {
      if (checkTimerRef.current) {
        clearTimeout(checkTimerRef.current);
      }
    };
  }, []);

  const resetWizard = useCallback(() => {
    if (checkTimerRef.current) {
      clearTimeout(checkTimerRef.current);
      checkTimerRef.current = null;
    }
    setStep(0);
    setConfirmCloseOpen(false);
    setFirstName('');
    setLastName('');
    setDisplayName('');
    setUsername('');
    setUsernameTouched(false);
    setCheckingUsername(false);
    setDomain('halalfoodauthority.com');
    setAutoPassword(true);
    setCustomPassword('');
    setShowPassword(false);
    setRequirePwChange(true);
    setLocation('United Kingdom');
    setLicensesExpanded(true);
    setLicenseMode('assign');
    setSelectedLicenseIds([]);
    setAppsExpanded(false);
    setAppsFilterLicense('all');
    setDisabledApps([]);
    setProfileExpanded(false);
    setProfile({
      jobTitle: '',
      department: '',
      office: '',
      officePhone: '',
      faxNumber: '',
      mobilePhone: '',
      streetAddress: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    });
    setCreatedRecord(null);
    setCopiedPw(false);
  }, []);

  const isDirty =
    step !== 4 &&
    Boolean(
      firstName.trim() ||
        lastName.trim() ||
        displayName.trim() ||
        username.trim() ||
        customPassword ||
        selectedLicenseIds.length > 0 ||
        Object.values(profile).some((v) => v.trim())
    );

  const handleRequestClose = useCallback(() => {
    if (isDirty) {
      setConfirmCloseOpen(true);
    } else {
      resetWizard();
      onClose();
    }
  }, [isDirty, resetWizard, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        if (confirmCloseOpen) {
          setConfirmCloseOpen(false);
        } else {
          handleRequestClose();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, confirmCloseOpen, handleRequestClose]);

  const selectedLicenses = useMemo(
    () => LICENSE_OPTIONS.filter((l) => selectedLicenseIds.includes(l.id)),
    [selectedLicenseIds]
  );

  const availableApps = useMemo(() => {
    if (licenseMode !== 'assign') return [];
    const seen = new Set();
    const list = [];
    selectedLicenses.forEach((lic) => {
      if (appsFilterLicense !== 'all' && lic.id !== appsFilterLicense) return;
      lic.apps.forEach((appName) => {
        if (!seen.has(appName)) {
          seen.add(appName);
          list.push({ name: appName, licenseName: lic.name });
        }
      });
    });
    return list;
  }, [selectedLicenses, licenseMode, appsFilterLicense]);

  const activeAppsCount = useMemo(
    () => availableApps.filter((a) => !disabledApps.includes(a.name)).length,
    [availableApps, disabledApps]
  );

  if (!isOpen) return null;

  const handleForceClose = () => {
    resetWizard();
    onClose();
  };

  const handleDisplayNameFocus = () => {
    if (!displayName.trim()) {
      const combined = `${firstName.trim()} ${lastName.trim()}`.trim();
      if (combined) setDisplayName(combined);
    }
  };

  const isPasswordValid = autoPassword || customPassword.length >= 8;
  const step0Valid = Boolean(displayName.trim() && username.trim() && isPasswordValid);
  const step1Valid = licenseMode === 'none' || selectedLicenseIds.length > 0;

  const canGoNext =
    (step === 0 && step0Valid) || (step === 1 && step1Valid) || step === 2;

  const toggleLicense = (id) => {
    setSelectedLicenseIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAllApps = (checked) => {
    if (checked) {
      setDisabledApps([]);
    } else {
      setDisabledApps(availableApps.map((a) => a.name));
    }
  };

  const handleFinishAdding = async () => {
    const finalEmail = `${username.trim()}@${domain}`;
    const finalPassword = autoPassword ? generateRandomPassword() : customPassword;
    const licenseStr =
      licenseMode === 'assign' && selectedLicenses.length > 0
        ? selectedLicenses.map((l) => l.name).join(' , ')
        : 'Unlicensed';

    let newUser = {
      id: Date.now(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name: displayName.trim(),
      username: finalEmail,
      licenses: licenseStr,
      signInStatus: 'Allowed',
      location,
      domain,
      groups: ['Halal Food Authority'],
      roles: ['User (no administrator access)'],
      profile: { ...profile },
      passwordType: autoPassword ? 'Auto-generated' : 'Custom',
      initialPassword: finalPassword,
      requirePwChange,
    };

    try {
      const auth = JSON.parse(localStorage.getItem('ms_admin_auth') || 'null');
      const token = auth?.token;
      const res = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          displayName: displayName.trim(),
          alias: username.trim(),
          domain,
          productLicense: licenseStr,
          password: finalPassword,
          requireChangePassword: requirePwChange,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        window.alert(errData.message || 'You do not have permission to add users.');
        return;
      }
      const data = await res.json();
      if (data?.user) {
        newUser = {
          ...newUser,
          ...data.user,
          profile: { ...profile },
          passwordType: autoPassword ? 'Auto-generated' : 'Custom',
          initialPassword: finalPassword,
          requirePwChange,
        };
      }
    } catch (err) {
      console.error('Create user API error:', err);
    }

    addCreatedUser(newUser);
    setCreatedRecord(newUser);
    setStep(4);
    if (onUserCreated) {
      onUserCreated(newUser);
    }
  };

  const filledProfileEntries = [
    ['Job title', profile.jobTitle],
    ['Department', profile.department],
    ['Office', profile.office],
    ['Office phone', profile.officePhone],
    ['Fax number', profile.faxNumber],
    ['Mobile phone', profile.mobilePhone],
    ['Street address', profile.streetAddress],
    ['City', profile.city],
    ['State or province', profile.stateProvince],
    ['Zip or postal code', profile.postalCode],
    ['Country or region', profile.country],
  ].filter(([, val]) => val && val.trim());

  const appsSummaryText = (() => {
    if (licenseMode !== 'assign' || activeAppsCount === 0) return 'None';
    const enabledNames = availableApps
      .filter((a) => !disabledApps.includes(a.name))
      .map((a) => a.name);
    if (enabledNames.length <= 3) return enabledNames.join(', ');
    return `${enabledNames.slice(0, 3).join(', ')}, ${enabledNames.length - 3} more`;
  })();

  return (
    <div
      className="m365-au-wiz-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleRequestClose();
      }}
    >
      <div
        className="m365-au-wiz-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Add a user"
      >
        {/* Top Header */}
        <div className="m365-au-wiz-header">
          <h1 className="m365-au-wiz-h1">Add a user</h1>
          <button
            type="button"
            className="m365-au-wiz-close"
            aria-label="Close"
            title="Close"
            onClick={handleRequestClose}
          >
            <CloseIcon size={15} />
          </button>
        </div>

        {/* 2-Column Body: Left SubwayNav + Right Scrollable Content */}
        <div className="m365-au-wiz-main">
          <nav className="m365-au-wiz-nav" aria-label="Wizard steps">
            <ul className="m365-au-wiz-steps">
              {STEPS.map((s) => {
                const isCompleted = step > s.id;
                const isCurrent = step === s.id;
                const canJump = step !== 4 && s.id < step;
                return (
                  <li key={s.id} className="m365-au-wiz-step-li">
                    <button
                      type="button"
                      className={`m365-au-wiz-step-btn${isCurrent ? ' is-current' : ''}${
                        isCompleted ? ' is-completed' : ''
                      }${canJump ? ' is-clickable' : ''}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => {
                        if (canJump) setStep(s.id);
                      }}
                    >
                      <span className="m365-au-wiz-step-dot" aria-hidden="true">
                        {isCompleted && (
                          <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="2 6.5 4.8 9.3 10 3.2" />
                          </svg>
                        )}
                      </span>
                      <span />
                      <span className="m365-au-wiz-step-label">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="m365-au-wiz-content">
            {/* ================= STEP 1: SET UP THE BASICS ================= */}
            {step === 0 && (
              <div>
                <h2 className="m365-au-wiz-h2">Set up the basics</h2>
                <p className="m365-au-wiz-subtitle">
                  To get started, fill out some basic information about who you&apos;re adding as a
                  user.
                </p>

                <div className="m365-au-wiz-form-stack">
                  <div className="m365-au-wiz-row2">
                    <div className="m365-au-wiz-field">
                      <label className="m365-au-wiz-label" htmlFor="wiz-first-name">
                        First name
                      </label>
                      <input
                        id="wiz-first-name"
                        name="firstName"
                        type="text"
                        className="m365-au-wiz-input"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>

                    <div className="m365-au-wiz-field">
                      <label className="m365-au-wiz-label" htmlFor="wiz-last-name">
                        Last name
                      </label>
                      <input
                        id="wiz-last-name"
                        name="lastName"
                        type="text"
                        className="m365-au-wiz-input"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="m365-au-wiz-field">
                    <label className="m365-au-wiz-label" htmlFor="wiz-display-name">
                      <span>Display name</span>
                      <span className="m365-au-wiz-req">*</span>
                    </label>
                    <input
                      id="wiz-display-name"
                      name="displayName"
                      type="text"
                      className="m365-au-wiz-input"
                      value={displayName}
                      onFocus={handleDisplayNameFocus}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </div>

                  <div className="m365-au-wiz-row-username">
                    <div className="m365-au-wiz-field">
                      <label className="m365-au-wiz-label" htmlFor="wiz-username">
                        <span>Username</span>
                        <span className="m365-au-wiz-req">*</span>
                      </label>
                      <input
                        id="wiz-username"
                        name="username"
                        type="text"
                        className={`m365-au-wiz-input${
                          usernameTouched && !username.trim() ? ' has-error' : ''
                        }`}
                        value={username}
                        onBlur={() => setUsernameTouched(true)}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          triggerUsernameCheck(e.target.value);
                        }}
                      />
                      {usernameTouched && !username.trim() && (
                        <div className="m365-au-wiz-error">Please provide username.</div>
                      )}
                      {checkingUsername && (
                        <div className="m365-au-wiz-checking">
                          <span className="m365-au-wiz-mini-spin" aria-hidden="true" />
                          <span>Checking user name availability</span>
                        </div>
                      )}
                    </div>

                    <span className="m365-au-wiz-at" aria-hidden="true">
                      @
                    </span>

                    <div className="m365-au-wiz-field">
                      <label className="m365-au-wiz-label" htmlFor="wiz-domain">
                        Domains
                      </label>
                      <select
                        id="wiz-domain"
                        name="domain"
                        className="m365-au-wiz-select"
                        value={domain}
                        onChange={(e) => {
                          setDomain(e.target.value);
                          if (username.trim()) triggerUsernameCheck(username);
                        }}
                      >
                        {DOMAINS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="m365-au-wiz-checks">
                    <label className="m365-au-wiz-check-row" htmlFor="wiz-auto-pw">
                      <input
                        id="wiz-auto-pw"
                        name="autoPassword"
                        type="checkbox"
                        checked={autoPassword}
                        onChange={(e) => setAutoPassword(e.target.checked)}
                      />
                      <span>Automatically create a password</span>
                    </label>

                    {!autoPassword && (
                      <div>
                        <p className="m365-au-wiz-pw-help">
                          Passwords must be between 8 and 256 characters and use a combination of
                          at least three of the following: uppercase letters, lowercase letters,
                          numbers, and symbols.
                        </p>
                        <div className="m365-au-wiz-field" style={{ marginBottom: 8 }}>
                          <label className="m365-au-wiz-label" htmlFor="wiz-custom-pw">
                            <span>Password</span>
                            <span className="m365-au-wiz-req">*</span>
                          </label>
                          <div className="m365-au-wiz-pw-wrap">
                            <input
                              id="wiz-custom-pw"
                              name="customPassword"
                              type={showPassword ? 'text' : 'password'}
                              className="m365-au-wiz-input"
                              value={customPassword}
                              onChange={(e) => setCustomPassword(e.target.value)}
                            />
                            <button
                              type="button"
                              className="m365-au-wiz-pw-eye"
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              onClick={() => setShowPassword((v) => !v)}
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    <label className="m365-au-wiz-check-row" htmlFor="wiz-req-change">
                      <input
                        id="wiz-req-change"
                        name="requirePwChange"
                        type="checkbox"
                        checked={requirePwChange}
                        onChange={(e) => setRequirePwChange(e.target.checked)}
                      />
                      <span>Require this user to change their password when they first sign in</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* ================= STEP 2: ASSIGN PRODUCT LICENSES ================= */}
            {step === 1 && (
              <div>
                <h2 className="m365-au-wiz-h2">Assign product licenses</h2>
                <p className="m365-au-wiz-subtitle m365-au-wiz-subtitle--tight">
                  Assign the licenses you&apos;d like this user to have.
                </p>

                <div className="m365-au-wiz-loc-wrap">
                  <label className="m365-au-wiz-label" htmlFor="wiz-location">
                    <span>Select location</span>
                    <span className="m365-au-wiz-req">*</span>
                  </label>
                  <select
                    id="wiz-location"
                    name="location"
                    className="m365-au-wiz-select"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Accordion 1: Licenses */}
                <div className="m365-au-wiz-accordion">
                  <button
                    type="button"
                    className="m365-au-wiz-acc-btn"
                    aria-expanded={licensesExpanded}
                    onClick={() => setLicensesExpanded((v) => !v)}
                  >
                    <span>
                      Licenses ({licenseMode === 'assign' ? selectedLicenseIds.length : 0}){' '}
                      <span className="m365-au-wiz-req">*</span>
                    </span>
                    <ChevronIcon expanded={licensesExpanded} />
                  </button>

                  {licensesExpanded && (
                    <div className="m365-au-wiz-acc-body">
                      <label className="m365-au-wiz-radio-row">
                        <input
                          type="radio"
                          name="licenseMode"
                          checked={licenseMode === 'assign'}
                          onChange={() => setLicenseMode('assign')}
                        />
                        <span>Assign user a product license</span>
                      </label>

                      {licenseMode === 'assign' && (
                        <div className="m365-au-wiz-license-list">
                          {LICENSE_OPTIONS.map((lic) => {
                            const checked = selectedLicenseIds.includes(lic.id);
                            const availText = lic.disabled
                              ? 'There are no more product licenses available for this subscription.'
                              : lic.available === null
                              ? 'Unlimited licenses available'
                              : `${lic.available - (checked ? 1 : 0)} of ${lic.total} licenses available`;

                            return (
                              <label
                                key={lic.id}
                                className={`m365-au-wiz-lic-item${
                                  lic.disabled ? ' is-disabled' : ''
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  disabled={lic.disabled}
                                  checked={checked}
                                  onChange={() => toggleLicense(lic.id)}
                                />
                                <span>
                                  <span className="m365-au-wiz-lic-name">{lic.name}</span>
                                  <span className="m365-au-wiz-lic-avail" style={{ display: 'block' }}>
                                    {availText}
                                  </span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}

                      <label className="m365-au-wiz-radio-row">
                        <input
                          type="radio"
                          name="licenseMode"
                          checked={licenseMode === 'none'}
                          onChange={() => setLicenseMode('none')}
                        />
                        <span>Create user without product license (not recommended)</span>
                      </label>
                      <p className="m365-au-wiz-radio-help">
                        They may have limited or no access to Microsoft 365 until you assign a
                        product license.
                      </p>
                    </div>
                  )}
                </div>

                {/* Accordion 2: Apps */}
                <div className="m365-au-wiz-accordion">
                  <button
                    type="button"
                    className="m365-au-wiz-acc-btn"
                    aria-expanded={appsExpanded}
                    onClick={() => setAppsExpanded((v) => !v)}
                  >
                    <span>Apps ({activeAppsCount})</span>
                    <ChevronIcon expanded={appsExpanded} />
                  </button>

                  {appsExpanded && (
                    <div className="m365-au-wiz-acc-body">
                      {availableApps.length === 0 ? (
                        <p className="m365-au-wiz-pw-help">
                          Select a product license above to view and customize apps.
                        </p>
                      ) : (
                        <>
                          <div className="m365-au-wiz-apps-filter">
                            <label className="m365-au-wiz-label" htmlFor="wiz-apps-filter">
                              Show apps for:
                            </label>
                            <select
                              id="wiz-apps-filter"
                              className="m365-au-wiz-select"
                              value={appsFilterLicense}
                              onChange={(e) => setAppsFilterLicense(e.target.value)}
                            >
                              <option value="all">All licenses</option>
                              {selectedLicenses.map((lic) => (
                                <option key={lic.id} value={lic.id}>
                                  {lic.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div style={{ marginBottom: 12 }}>
                            <label className="m365-au-wiz-check-row">
                              <input
                                type="checkbox"
                                checked={activeAppsCount === availableApps.length}
                                onChange={(e) => handleToggleAllApps(e.target.checked)}
                              />
                              <span>Select all</span>
                            </label>
                          </div>

                          <div className="m365-au-wiz-apps-list">
                            {availableApps.map((app) => {
                              const enabled = !disabledApps.includes(app.name);
                              return (
                                <label key={app.name} className="m365-au-wiz-check-row">
                                  <input
                                    type="checkbox"
                                    checked={enabled}
                                    onChange={() =>
                                      setDisabledApps((prev) =>
                                        prev.includes(app.name)
                                          ? prev.filter((a) => a !== app.name)
                                          : [...prev, app.name]
                                      )
                                    }
                                  />
                                  <span>
                                    <span>{app.name}</span>
                                    <span className="m365-au-wiz-app-sub">{app.licenseName}</span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================= STEP 3: OPTIONAL SETTINGS ================= */}
            {step === 2 && (
              <div>
                <h2 className="m365-au-wiz-h2">Optional settings</h2>
                <p className="m365-au-wiz-subtitle">
                  You can choose what role you&apos;d like to assign for this user, and fill in
                  additional profile information.
                </p>

                <div className="m365-au-wiz-accordion">
                  <button
                    type="button"
                    className="m365-au-wiz-acc-btn"
                    aria-expanded={profileExpanded}
                    onClick={() => setProfileExpanded((v) => !v)}
                  >
                    <span>Profile info</span>
                    <ChevronIcon expanded={profileExpanded} />
                  </button>

                  {profileExpanded && (
                    <div className="m365-au-wiz-acc-body m365-au-wiz-form-stack">
                      <div className="m365-au-wiz-field">
                        <label className="m365-au-wiz-label" htmlFor="wiz-job-title">
                          Job title
                        </label>
                        <input
                          id="wiz-job-title"
                          type="text"
                          className="m365-au-wiz-input"
                          value={profile.jobTitle}
                          onChange={(e) =>
                            setProfile((p) => ({ ...p, jobTitle: e.target.value }))
                          }
                        />
                      </div>

                      <div className="m365-au-wiz-field">
                        <label className="m365-au-wiz-label" htmlFor="wiz-dept">
                          Department
                        </label>
                        <input
                          id="wiz-dept"
                          type="text"
                          className="m365-au-wiz-input"
                          value={profile.department}
                          onChange={(e) =>
                            setProfile((p) => ({ ...p, department: e.target.value }))
                          }
                        />
                      </div>

                      <div className="m365-au-wiz-field">
                        <label className="m365-au-wiz-label" htmlFor="wiz-office">
                          Office
                        </label>
                        <input
                          id="wiz-office"
                          type="text"
                          className="m365-au-wiz-input"
                          value={profile.office}
                          onChange={(e) =>
                            setProfile((p) => ({ ...p, office: e.target.value }))
                          }
                        />
                      </div>

                      <div className="m365-au-wiz-row2">
                        <div className="m365-au-wiz-field">
                          <label className="m365-au-wiz-label" htmlFor="wiz-office-phone">
                            Office phone
                          </label>
                          <input
                            id="wiz-office-phone"
                            type="text"
                            className="m365-au-wiz-input"
                            value={profile.officePhone}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, officePhone: e.target.value }))
                            }
                          />
                        </div>

                        <div className="m365-au-wiz-field">
                          <label className="m365-au-wiz-label" htmlFor="wiz-fax">
                            Fax number
                          </label>
                          <input
                            id="wiz-fax"
                            type="text"
                            className="m365-au-wiz-input"
                            value={profile.faxNumber}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, faxNumber: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      <div className="m365-au-wiz-field">
                        <label className="m365-au-wiz-label" htmlFor="wiz-mobile">
                          Mobile phone
                        </label>
                        <input
                          id="wiz-mobile"
                          type="text"
                          className="m365-au-wiz-input"
                          value={profile.mobilePhone}
                          onChange={(e) =>
                            setProfile((p) => ({ ...p, mobilePhone: e.target.value }))
                          }
                        />
                      </div>

                      <div className="m365-au-wiz-field">
                        <label className="m365-au-wiz-label" htmlFor="wiz-street">
                          Street address
                        </label>
                        <input
                          id="wiz-street"
                          type="text"
                          className="m365-au-wiz-input"
                          value={profile.streetAddress}
                          onChange={(e) =>
                            setProfile((p) => ({ ...p, streetAddress: e.target.value }))
                          }
                        />
                      </div>

                      <div className="m365-au-wiz-row2">
                        <div className="m365-au-wiz-field">
                          <label className="m365-au-wiz-label" htmlFor="wiz-city">
                            City
                          </label>
                          <input
                            id="wiz-city"
                            type="text"
                            className="m365-au-wiz-input"
                            value={profile.city}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, city: e.target.value }))
                            }
                          />
                        </div>

                        <div className="m365-au-wiz-field">
                          <label className="m365-au-wiz-label" htmlFor="wiz-state">
                            State or province
                          </label>
                          <input
                            id="wiz-state"
                            type="text"
                            className="m365-au-wiz-input"
                            value={profile.stateProvince}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, stateProvince: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      <div className="m365-au-wiz-row2">
                        <div className="m365-au-wiz-field">
                          <label className="m365-au-wiz-label" htmlFor="wiz-zip">
                            Zip or postal code
                          </label>
                          <input
                            id="wiz-zip"
                            type="text"
                            className="m365-au-wiz-input"
                            value={profile.postalCode}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, postalCode: e.target.value }))
                            }
                          />
                        </div>

                        <div className="m365-au-wiz-field">
                          <label className="m365-au-wiz-label" htmlFor="wiz-country">
                            Country or region
                          </label>
                          <select
                            id="wiz-country"
                            className="m365-au-wiz-select"
                            value={profile.country}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, country: e.target.value }))
                            }
                          >
                            <option value="">Select a location</option>
                            {LOCATIONS.map((loc) => (
                              <option key={loc} value={loc}>
                                {loc}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================= STEP 4: REVIEW AND FINISH ================= */}
            {step === 3 && (
              <div>
                <h2 className="m365-au-wiz-h2">Review and finish</h2>

                <h3 className="m365-au-wiz-review-h3">Assigned Settings</h3>
                <p className="m365-au-wiz-subtitle m365-au-wiz-subtitle--tight">
                  Review all the info and settings for this user before you finish adding them.
                </p>

                <div className="m365-au-wiz-review-block">
                  <div className="m365-au-wiz-review-label">Display and username</div>
                  <div className="m365-au-wiz-review-line">{displayName.trim()}</div>
                  <div className="m365-au-wiz-review-line">
                    {username.trim()}@{domain}
                  </div>
                  <button
                    type="button"
                    className="m365-au-wiz-edit-link"
                    aria-label="Edit display and username"
                    onClick={() => setStep(0)}
                  >
                    Edit
                  </button>
                </div>

                <div className="m365-au-wiz-review-block">
                  <div className="m365-au-wiz-review-label">Password</div>
                  <div className="m365-au-wiz-review-line">
                    Type: {autoPassword ? 'Auto-generated' : 'Custom'}
                  </div>
                  <button
                    type="button"
                    className="m365-au-wiz-edit-link"
                    aria-label="Edit password"
                    onClick={() => setStep(0)}
                  >
                    Edit
                  </button>
                </div>

                <div className="m365-au-wiz-review-block">
                  <div className="m365-au-wiz-review-label">Product licenses</div>
                  <div className="m365-au-wiz-review-line">Location: {location}</div>
                  <div className="m365-au-wiz-review-line">
                    Licenses:{' '}
                    {licenseMode === 'assign' && selectedLicenses.length > 0
                      ? selectedLicenses.map((l) => l.name).join(', ')
                      : 'None'}
                  </div>
                  <div className="m365-au-wiz-review-line">Apps: {appsSummaryText}</div>
                  <button
                    type="button"
                    className="m365-au-wiz-edit-link"
                    aria-label="Edit product licenses"
                    onClick={() => setStep(1)}
                  >
                    Edit
                  </button>
                </div>

                <div className="m365-au-wiz-review-block">
                  <div className="m365-au-wiz-review-label">Profile info</div>
                  {filledProfileEntries.map(([lbl, val]) => (
                    <div key={lbl} className="m365-au-wiz-review-line">
                      {lbl}: {val}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="m365-au-wiz-edit-link"
                    aria-label="Edit profile info"
                    onClick={() => {
                      setProfileExpanded(true);
                      setStep(2);
                    }}
                  >
                    Edit
                  </button>
                </div>
              </div>
            )}

            {/* ================= STEP 5: USER ADDED CONFIRMATION ================= */}
            {step === 4 && createdRecord && (
              <div>
                <div className="m365-au-wiz-done-head">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="11" fill="#107c10" />
                    <path
                      d="M7 12.5l3.2 3.2L17 9"
                      stroke="#ffffff"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <h2 className="m365-au-wiz-h2" style={{ margin: 0 }}>
                    {createdRecord.name} added to active users
                  </h2>
                </div>
                <p className="m365-au-wiz-subtitle m365-au-wiz-subtitle--tight">
                  Share these sign-in details with the user so they can sign in to Microsoft 365.
                </p>

                <div className="m365-au-wiz-done-box">
                  <div className="m365-au-wiz-done-row">
                    <span>Username</span>
                    <strong>{createdRecord.username}</strong>
                  </div>
                  <div className="m365-au-wiz-done-row">
                    <span>Password</span>
                    <span className="m365-au-wiz-done-pw">{createdRecord.initialPassword}</span>
                  </div>
                  <div className="m365-au-wiz-done-row">
                    <span>Licenses</span>
                    <span>{createdRecord.licenses}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="m365-au-wiz-btn-default"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(
                          `Username: ${createdRecord.username}\nPassword: ${createdRecord.initialPassword}`
                        );
                      }
                      setCopiedPw(true);
                    }}
                  >
                    {copiedPw ? 'Copied sign-in info' : 'Copy sign-in info'}
                  </button>
                  <button
                    type="button"
                    className="m365-au-wiz-btn-default"
                    onClick={resetWizard}
                  >
                    Add another user
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer Bar */}
        <div className="m365-au-wiz-footer">
          <div className="m365-au-wiz-footer-left">
            {step > 0 && step < 4 && (
              <button
                type="button"
                className="m365-au-wiz-btn-default"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Back
              </button>
            )}

            {step < 3 && (
              <button
                type="button"
                className="m365-au-wiz-btn-primary"
                disabled={!canGoNext}
                onClick={() => setStep((s) => s + 1)}
              >
                Next
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                className="m365-au-wiz-btn-primary"
                onClick={handleFinishAdding}
              >
                Finish adding
              </button>
            )}

            {step === 4 && (
              <button
                type="button"
                className="m365-au-wiz-btn-primary"
                onClick={handleForceClose}
              >
                Close
              </button>
            )}
          </div>

          {step < 4 && (
            <button
              type="button"
              className="m365-au-wiz-btn-default"
              onClick={handleRequestClose}
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Unsaved Changes Confirmation Dialog ("Are you sure you want to close?") */}
      {confirmCloseOpen && (
        <div
          className="m365-au-confirm-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmCloseOpen(false);
          }}
        >
          <div
            className="m365-au-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-label="Are you sure you want to close?"
          >
            <div className="m365-au-confirm-top">
              <h3 className="m365-au-confirm-title">Are you sure you want to close?</h3>
              <button
                type="button"
                className="m365-au-wiz-close"
                aria-label="Close"
                onClick={() => setConfirmCloseOpen(false)}
              >
                <CloseIcon size={14} />
              </button>
            </div>
            <p className="m365-au-confirm-body">
              All the info you&apos;ve entered for your user will be lost.
            </p>
            <div className="m365-au-confirm-actions">
              <button
                type="button"
                className="m365-au-wiz-btn-primary"
                onClick={handleForceClose}
              >
                Yes
              </button>
              <button
                type="button"
                className="m365-au-wiz-btn-default"
                onClick={() => setConfirmCloseOpen(false)}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
