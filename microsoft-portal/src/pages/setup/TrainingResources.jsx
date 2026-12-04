import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TRAINING_CATEGORIES,
  TRAINING_RESOURCES,
  loadTrainingFavs,
  saveTrainingFavs,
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

export default function TrainingResources() {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState('copilot');
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showAllItems, setShowAllItems] = useState(false);
  const [favs, setFavs] = useState(() => loadTrainingFavs());

  const [emailDrawerOpen, setEmailDrawerOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('Get started with Microsoft 365 & Copilot');
  const [emailBody, setEmailBody] = useState(
    'Hello team,\n\nMicrosoft 365 apps and training guides are ready for you. Sign in at office.com with your work account to install desktop apps and explore quick-start training materials.'
  );
  const [selectedResource, setSelectedResource] = useState(null);
  const [toast, setToast] = useState('');

  const filteredResources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TRAINING_RESOURCES.filter((r) => {
      if (r.category !== activeCategory) return false;
      if (typeFilter !== 'All' && r.type !== typeFilter) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeCategory, typeFilter, search]);

  const displayedResources = showAllItems
    ? filteredResources
    : filteredResources.slice(0, 20);

  const hasFilters = typeFilter !== 'All' || search.trim() !== '';

  const toggleFav = (id) => {
    const next = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id];
    setFavs(next);
    saveTrainingFavs(next);
  };

  const handleSendOrgEmail = (e) => {
    e.preventDefault();
    setEmailDrawerOpen(false);
    setToast('Training announcement email queued for your organization.');
  };

  return (
    <div className="m365-setup-page">
      <div className="m365-setup-top-row">
        <nav className="m365-setup-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard">Home</Link>
          <span>&rsaquo;</span>
          <span>Training resources</span>
        </nav>
      </div>

      <h1 className="m365-setup-title">Training resources</h1>
      <p className="m365-setup-subtitle">
        Introduce everyone to Office 365! Be sure to communicate with your users about how to access Office 365, install software, and review self-training quick-start materials. The following tools and information will help you get the word out fast.
      </p>

      <div style={{ marginBottom: 20 }}>
        <button
          type="button"
          className="m365-setup-btn-primary"
          onClick={() => setEmailDrawerOpen(true)}
        >
          Email your organization
        </button>
      </div>

      {toast && (
        <div className="m365-setup-toast" role="status">
          <span>{toast}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}>
            &times;
          </button>
        </div>
      )}

      {/* Additional resources */}
      <h2 className="m365-setup-h2">Additional resources</h2>
      <div style={{ fontSize: 14, lineHeight: '22px', color: '#424242', marginBottom: 20 }}>
        <p style={{ margin: '0 0 6px 0' }}>
          Access{' '}
          <a
            className="m365-setup-link"
            href="https://support.microsoft.com/en-GB/microsoft-365?WT.mc_id=365AdminCSH_inproduct"
            target="_blank"
            rel="noreferrer"
          >
            training and learning resources
          </a>{' '}
          to enhance your understanding of Microsoft 365.
        </p>
        <p style={{ margin: 0 }}>
          Access the{' '}
          <a
            className="m365-setup-link"
            href="https://support.microsoft.com/en-GB/office/productivity-library-d8ab82a5-5f02-4439-816b-4a5d35133e48?WT.mc_id=365AdminCSH_inproduct"
            target="_blank"
            rel="noreferrer"
          >
            Productivity Library
          </a>
          , which provides scenarios and best practices tailored by industry or role to help users leverage Microsoft 365 to improve productivity.
        </p>
      </div>

      {/* Featured Card */}
      <div style={{ fontSize: 12, fontWeight: 600, color: '#616161', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
        Featured
      </div>
      <div
        className="m365-setup-carousel-card"
        style={{ marginBottom: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
      >
        <div className="m365-setup-carousel-main">
          <div className="m365-setup-carousel-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M10 3l2 4.5 4.5 2-4.5 2L10 16l-2-4.5-4.5-2L8 7.5 10 3z" />
            </svg>
          </div>
          <div>
            <h3 className="m365-setup-carousel-title">Set up Microsoft 365 Copilot</h3>
            <p className="m365-setup-carousel-body">
              Check out our dashboard to access Microsoft 365 Copilot setup guides, and more.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="m365-setup-btn-secondary"
          onClick={() => navigate('/copilot/overview')}
        >
          Open Copilot overview
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="m365-setup-toolbar">
        <div className="m365-setup-toolbar-left">
          <span style={{ fontSize: 13, fontWeight: 600 }}>Filters:</span>
          <select
            id="training-type-filter"
            name="trainingTypeFilter"
            className="m365-setup-select"
            aria-label="Filter by resource type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">Type: All</option>
            <option value="Video">Video</option>
            <option value="Webinar">Webinar</option>
            <option value="Article">Article</option>
          </select>

          <button
            type="button"
            className="m365-setup-btn-secondary"
            disabled={!hasFilters}
            onClick={() => {
              setTypeFilter('All');
              setSearch('');
            }}
          >
            Reset All
          </button>
        </div>

        <div className="m365-setup-toolbar-right">
          <div className="m365-setup-search">
            <SearchIcon />
            <input
              id="training-search-input"
              name="trainingSearch"
              type="text"
              placeholder="Search resources"
              aria-label="Search resources"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 7 Category Tabs */}
      <div className="m365-setup-tabs" role="tablist" aria-label="Training resource categories">
        {TRAINING_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`m365-setup-tab ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => {
              setActiveCategory(cat.id);
              setShowAllItems(false);
            }}
          >
            {cat.label} ({cat.count})
          </button>
        ))}
      </div>

      {/* Resource Cards */}
      <div className="m365-setup-card-grid">
        {displayedResources.map((res) => {
          const isFav = favs.includes(res.id);
          const badgeCls =
            res.type === 'Video' ? 'video' : res.type === 'Webinar' ? 'webinar' : 'article';
          return (
            <article key={res.id} className="m365-setup-guide-card">
              <div>
                <div className="m365-setup-guide-head">
                  <span className={`m365-setup-badge ${badgeCls}`}>{res.type}</span>
                  <button
                    type="button"
                    className={`m365-setup-star-btn ${isFav ? 'active' : ''}`}
                    aria-label={isFav ? `Remove bookmark for ${res.title}` : `Bookmark ${res.title}`}
                    onClick={() => toggleFav(res.id)}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                </div>
                <h3 className="m365-setup-guide-title" style={{ marginTop: 8 }}>
                  {res.title}
                </h3>
                <p className="m365-setup-guide-desc">{res.description}</p>
              </div>
              <div className="m365-setup-guide-foot">
                <button
                  type="button"
                  className="m365-setup-btn-secondary"
                  onClick={() => setSelectedResource(res)}
                >
                  Open resource
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!showAllItems && filteredResources.length > 20 && (
        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button
            type="button"
            className="m365-setup-btn-secondary"
            onClick={() => setShowAllItems(true)}
          >
            Show more
          </button>
        </div>
      )}

      {/* Email Organization Drawer */}
      {emailDrawerOpen && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setEmailDrawerOpen(false)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label="Email your organization">
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">Email your organization</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setEmailDrawerOpen(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSendOrgEmail} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <div className="m365-setup-drawer-body">
                <p style={{ margin: 0, fontSize: 13.5, color: '#424242' }}>
                  Send a welcome and self-training announcement to licensed users at Halal Food Foundation.
                </p>
                <div className="m365-setup-field">
                  <label htmlFor="tr-email-subject">Subject</label>
                  <input
                    id="tr-email-subject"
                    name="trEmailSubject"
                    type="text"
                    required
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                  />
                </div>
                <div className="m365-setup-field">
                  <label htmlFor="tr-email-body">Message</label>
                  <textarea
                    id="tr-email-body"
                    name="trEmailBody"
                    rows={6}
                    required
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                  />
                </div>
              </div>
              <div className="m365-setup-drawer-footer">
                <button type="submit" className="m365-setup-btn-primary">
                  Send email
                </button>
                <button
                  type="button"
                  className="m365-setup-btn-secondary"
                  onClick={() => setEmailDrawerOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {/* Resource Preview Drawer */}
      {selectedResource && (
        <>
          <div className="m365-setup-drawer-backdrop" onClick={() => setSelectedResource(null)} />
          <aside className="m365-setup-drawer" role="dialog" aria-label={selectedResource.title}>
            <div className="m365-setup-drawer-header">
              <h2 className="m365-setup-drawer-title">{selectedResource.title}</h2>
              <button
                type="button"
                className="m365-setup-drawer-close"
                aria-label="Close drawer"
                onClick={() => setSelectedResource(null)}
              >
                &times;
              </button>
            </div>
            <div className="m365-setup-drawer-body">
              <span className="m365-setup-badge webinar" style={{ alignSelf: 'flex-start' }}>
                {selectedResource.type}
              </span>
              <p style={{ margin: 0, fontSize: 14, lineHeight: '22px', color: '#424242' }}>
                {selectedResource.description}
              </p>
              <a
                className="m365-setup-btn-primary"
                style={{ alignSelf: 'flex-start' }}
                href="https://learn.microsoft.com/en-us/microsoft-365/"
                target="_blank"
                rel="noreferrer"
              >
                Open on Microsoft Learn
              </a>
            </div>
            <div className="m365-setup-drawer-footer">
              <button
                type="button"
                className="m365-setup-btn-secondary"
                onClick={() => setSelectedResource(null)}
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
