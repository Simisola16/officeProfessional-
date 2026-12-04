import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TOTAL_GUIDES_COUNT,
  FEATURED_CAROUSEL_CARDS,
  PRODUCT_AREAS,
  SETUP_GUIDES,
  loadGuideProgress,
  saveGuideProgress,
  loadGuideFavs,
  saveGuideFavs,
} from '../../utils/setupStore';
import './Setup.css';

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="7" cy="7" r="4.8" />
      <line x1="10.6" y1="10.6" x2="14" y2="14" strokeLinecap="round" />
    </svg>
  );
}

export default function GuidedSetup() {
  const navigate = useNavigate();

  const [carouselIdx, setCarouselIdx] = useState(0);
  const [selectedArea, setSelectedArea] = useState('Microsoft Copilot');
  const [progressFilter, setProgressFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [tipDismissed, setTipDismissed] = useState(false);

  const [guideProgress, setGuideProgress] = useState(() => loadGuideProgress());
  const [favs, setFavs] = useState(() => loadGuideFavs());

  const [activeGuide, setActiveGuide] = useState(null);
  const [licenseModalOpen, setLicenseModalOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);

  const getGuideStatus = (guide) => {
    const doneSteps = guideProgress[guide.id] || [];
    if (doneSteps.length === 0) return 'Not started';
    if (doneSteps.length >= guide.steps.length) return 'Completed';
    return 'In progress';
  };

  const completedGuidesCount = useMemo(
    () => SETUP_GUIDES.filter((g) => getGuideStatus(g) === 'Completed').length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [guideProgress]
  );

  const inProgressGuidesCount = useMemo(
    () => SETUP_GUIDES.filter((g) => getGuideStatus(g) === 'In progress').length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [guideProgress]
  );

  const filteredGuides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SETUP_GUIDES.filter((g) => {
      if (selectedArea === 'Suggested guides' && !g.suggested) return false;
      if (
        selectedArea !== 'All guides' &&
        selectedArea !== 'Suggested guides' &&
        g.area !== selectedArea
      ) {
        return false;
      }
      const status = getGuideStatus(g);
      if (progressFilter !== 'All' && status !== progressFilter) return false;
      if (
        q &&
        !g.title.toLowerCase().includes(q) &&
        !g.description.toLowerCase().includes(q) &&
        !g.area.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedArea, progressFilter, search, guideProgress]);

  const toggleFav = (id) => {
    const next = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id];
    setFavs(next);
    saveGuideFavs(next);
  };

  const toggleStep = (guideId, stepIdx) => {
    const cur = guideProgress[guideId] || [];
    const nextSteps = cur.includes(stepIdx)
      ? cur.filter((i) => i !== stepIdx)
      : [...cur, stepIdx];
    const nextMap = { ...guideProgress, [guideId]: nextSteps };
    setGuideProgress(nextMap);
    saveGuideProgress(nextMap);
  };

  const currentFeatured = FEATURED_CAROUSEL_CARDS[carouselIdx];

  return (
    <div className="m365-setup-page">
      <div className="m365-setup-top-row">
        <nav className="m365-setup-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard">Home</Link>
          <span>&rsaquo;</span>
          <span>Guided Setup</span>
        </nav>
        <button
          type="button"
          className="m365-setup-btn-secondary"
          onClick={() => setWhatsNewOpen(true)}
        >
          What&apos;s new
        </button>
      </div>

      <h1 className="m365-setup-title">Setup at a glance</h1>

      {/* Top Row: License KPI + Featured Carousel */}
      <div className="m365-setup-glance-row">
        <button
          type="button"
          className="m365-setup-license-card"
          onClick={() => setLicenseModalOpen(true)}
        >
          <div>
            <div className="m365-setup-license-top">
              <strong>Licenses assigned</strong>
              <span className="m365-setup-link">View details</span>
            </div>
            <div className="m365-setup-license-val">12 / 12</div>
          </div>
          <div className="m365-setup-license-cap">Relevant owned licenses</div>
        </button>

        <div className="m365-setup-carousel-card" role="region" aria-label="Featured setup highlights">
          <div className="m365-setup-carousel-main">
            <div className="m365-setup-carousel-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3.5" width="14" height="13" rx="2" />
                <path d="M7 8.5l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <h3 className="m365-setup-carousel-title">{currentFeatured.title}</h3>
              <p className="m365-setup-carousel-body">{currentFeatured.body}</p>
            </div>
          </div>

          <div className="m365-setup-carousel-footer">
            <button
              type="button"
              className="m365-setup-btn-secondary"
              onClick={() => navigate(currentFeatured.route)}
            >
              {currentFeatured.actionLabel}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="m365-setup-nav-arrow"
                aria-label="Previous card"
                onClick={() =>
                  setCarouselIdx(
                    (i) => (i - 1 + FEATURED_CAROUSEL_CARDS.length) % FEATURED_CAROUSEL_CARDS.length
                  )
                }
              >
                &lsaquo;
              </button>
              <div className="m365-setup-dots">
                {FEATURED_CAROUSEL_CARDS.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    aria-label={`Go to card ${idx + 1}`}
                    className={`m365-setup-dot ${idx === carouselIdx ? 'active' : ''}`}
                    onClick={() => setCarouselIdx(idx)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="m365-setup-nav-arrow"
                aria-label="Next card"
                onClick={() =>
                  setCarouselIdx((i) => (i + 1) % FEATURED_CAROUSEL_CARDS.length)
                }
              >
                &rsaquo;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Section: Next setup steps */}
      <h2 className="m365-setup-h2">Next setup steps</h2>
      <p className="m365-setup-subtitle">
        Recommended step-by-step guides based on your deployment, organized by Microsoft 365 solution area.
      </p>

      {!tipDismissed && (
        <div className="m365-setup-tip" role="note">
          <span>
            <strong>Tips:</strong> Use the dropdown to filter guides by product area.
          </span>
          <button
            type="button"
            className="m365-setup-btn-secondary"
            style={{ height: 26, fontSize: 12 }}
            onClick={() => setTipDismissed(true)}
          >
            Close tip
          </button>
        </div>
      )}

      {/* Filter & Progress Toolbar */}
      <div className="m365-setup-toolbar">
        <div className="m365-setup-toolbar-left">
          <label htmlFor="setup-area-select" style={{ fontSize: 13, fontWeight: 600 }}>
            Filter setup guides
          </label>
          <select
            id="setup-area-select"
            name="setupArea"
            className="m365-setup-select"
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
          >
            {PRODUCT_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>

          <select
            id="setup-progress-select"
            name="setupProgress"
            className="m365-setup-select"
            aria-label="Filter by progress"
            value={progressFilter}
            onChange={(e) => setProgressFilter(e.target.value)}
          >
            <option value="All">Progress: All</option>
            <option value="Not started">Not started</option>
            <option value="In progress">In progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="m365-setup-toolbar-right">
          <div className="m365-setup-progress-wrap" title={`${completedGuidesCount} Completed, ${inProgressGuidesCount} In progress`}>
            <span>
              {completedGuidesCount} of {TOTAL_GUIDES_COUNT} guides completed
            </span>
            <div className="m365-setup-progress-track">
              <div
                className="m365-setup-progress-fill"
                style={{ width: `${Math.min(100, (completedGuidesCount / TOTAL_GUIDES_COUNT) * 100)}%` }}
              />
            </div>
          </div>

          <div className="m365-setup-search">
            <SearchIcon />
            <input
              id="setup-guides-search"
              name="setupGuidesSearch"
              type="text"
              placeholder="Search"
              aria-label="Search setup guides"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Guide Cards */}
      <div className="m365-setup-card-grid">
        {filteredGuides.map((guide) => {
          const status = getGuideStatus(guide);
          const doneCount = (guideProgress[guide.id] || []).length;
          const isFav = favs.includes(guide.id);
          return (
            <article key={guide.id} className="m365-setup-guide-card">
              <div>
                <div className="m365-setup-guide-head">
                  <h3 className="m365-setup-guide-title">{guide.title}</h3>
                  <button
                    type="button"
                    className={`m365-setup-star-btn ${isFav ? 'active' : ''}`}
                    aria-label={isFav ? `Remove ${guide.title} from favourites` : `Add ${guide.title} to favourites`}
                    onClick={() => toggleFav(guide.id)}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                </div>
                <p className="m365-setup-guide-desc">{guide.description}</p>
              </div>

              <div className="m365-setup-guide-foot">
                <button
                  type="button"
                  className="m365-setup-btn-primary"
                  onClick={() => setActiveGuide(guide)}
                >
                  {doneCount > 0 ? 'Continue' : 'Get started'}
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, color: '#616161' }}>
                    {doneCount} / {guide.totalSteps} steps completed
                  </span>
                  <span
                    className={`m365-setup-badge ${
                      status === 'Completed'
                        ? 'completed'
                        : status === 'In progress'
                        ? 'in-progress'
                        : 'not-started'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Guide Checklist Drawer */}
      {activeGuide && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setActiveGuide(null)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label={activeGuide.title}>
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">{activeGuide.title}</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setActiveGuide(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-setup-drawer-body">
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: '20px', color: '#424242' }}>
                {activeGuide.description}
              </p>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#242424' }}>
                Deployment checklist ({(guideProgress[activeGuide.id] || []).length} of {activeGuide.steps.length} key steps completed)
              </div>
              {activeGuide.steps.map((step, idx) => {
                const checked = (guideProgress[activeGuide.id] || []).includes(idx);
                return (
                  <label key={step} className="m365-setup-checklist-item">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStep(activeGuide.id, idx)}
                    />
                    <span style={{ textDecoration: checked ? 'line-through' : 'none', color: checked ? '#616161' : '#242424' }}>
                      {step}
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="m365-setup-drawer-footer">
              <button
                type="button"
                className="m365-setup-btn-primary"
                onClick={() => setActiveGuide(null)}
              >
                Done
              </button>
            </div>
          </aside>
        </>
      )}

      {/* License Details Drawer */}
      {licenseModalOpen && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setLicenseModalOpen(false)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label="Licenses assigned">
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">Licenses assigned (12 / 12)</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setLicenseModalOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="m365-setup-drawer-body">
              <p style={{ margin: 0, fontSize: 13.5, color: '#424242' }}>
                All 12 owned Microsoft 365 licenses for Halal Food Foundation are currently assigned to active users.
              </p>
              <button
                type="button"
                className="m365-setup-btn-primary"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => {
                  setLicenseModalOpen(false);
                  navigate('/billing/licenses');
                }}
              >
                Manage licenses
              </button>
            </div>
            <div className="m365-setup-drawer-footer">
              <button
                type="button"
                className="m365-setup-btn-secondary"
                onClick={() => setLicenseModalOpen(false)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}

      {/* What's new Drawer */}
      {whatsNewOpen && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setWhatsNewOpen(false)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label="What's new in Guided Setup">
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">What&apos;s new</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setWhatsNewOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="m365-setup-drawer-body">
              <div className="m365-setup-guide-card">
                <strong>Microsoft Copilot Foundations+ guide</strong>
                <p className="m365-setup-guide-desc">
                  Updated step-by-step data governance and oversharing protection workflow for Copilot rollouts.
                </p>
              </div>
              <div className="m365-setup-guide-card">
                <strong>Agent 365 governance onboarding</strong>
                <p className="m365-setup-guide-desc">
                  Discover, map, and apply policy templates to organizational and partner agents from Agents &gt; Overview.
                </p>
              </div>
            </div>
            <div className="m365-setup-drawer-footer">
              <button
                type="button"
                className="m365-setup-btn-secondary"
                onClick={() => setWhatsNewOpen(false)}
              >
                Close
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
