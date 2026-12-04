import { useState } from 'react';
import './Apps.css';

const GOVERNANCE_ACCORDION_ITEMS = [
  {
    id: 'automated',
    title: 'Automated app governance',
    body: 'Automatically add all new apps to governed environment groups that help you apply security-first controls.',
    linkLabel: 'Learn more',
    linkAria: 'Learn about environment groups (opens in a new tab)',
    href: 'https://go.microsoft.com/fwlink/?LinkId=2373153',
  },
  {
    id: 'health',
    title: 'Insightful operational health data',
    body: 'No need to keep track of every single app—use timely alerts to improve app health and performance on demand.',
    linkLabel: 'Learn more',
    linkAria: 'Learn about Monitor (opens in a new tab)',
    href: 'https://go.microsoft.com/fwlink/?LinkId=2373147',
  },
  {
    id: 'protective',
    title: 'Protective data features',
    body: 'Only allow APIs and connectors your organization approves of, and use content security policies to help reduce security threats.',
    linkLabel: 'Learn more',
    linkAria: 'Learn about security settings (opens in a new tab)',
    href: 'https://go.microsoft.com/fwlink/?LinkId=2373148',
  },
];

const CREATION_SURFACES = [
  {
    id: 'cowork',
    title: 'Copilot Cowork',
    description: 'Let people create apps that help them improve their productivity.',
    ctaLabel: 'Learn about Copilot Cowork',
    href: 'https://go.microsoft.com/fwlink/?LinkId=2372861',
  },
  {
    id: 'code',
    title: 'Copilot Code (Frontier)',
    description:
      'Give people easy access to coding tools when they create apps. Requires enrollment in Frontier.',
    ctaLabel: 'Learn about Copilot Code',
    href: 'https://go.microsoft.com/fwlink/?LinkId=2382023',
  },
  {
    id: 'studio',
    title: 'Copilot Studio',
    description:
      "Help app creators design apps in plain language where it's easy to connect to workplace resources and meet business needs.",
    ctaLabel: 'Learn about Copilot Studio',
    href: 'https://go.microsoft.com/fwlink/?LinkId=2368630',
  },
  {
    id: 'cli',
    title: 'Command line interface',
    description:
      'Let your creative, professional developers make apps with their preferred tools, then import their apps via the terminal of their choice.',
    ctaLabel: 'Learn more',
    ctaAria: 'Learn more about CLI (opens in a new tab)',
    href: 'https://go.microsoft.com/fwlink/?LinkId=2372860',
  },
];

function ExternalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.5 2.5h4v4" />
      <path d="M13.5 2.5L7.5 8.5" />
      <path d="M12 9v3.5a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1H7" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3.5 6 8 10.5 12.5 6" />
    </svg>
  );
}

function InfoCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" />
      <line x1="8" y1="7.2" x2="8" y2="11" />
      <circle cx="8" cy="4.9" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function AppsOverview() {
  const [expandedId, setExpandedId] = useState('automated');

  return (
    <div className="m365-apps-overview-page">
      <div id="managed-apps-overview-container" className="m365-apps-overview-container">
        {/* Hero Block */}
        <header className="m365-apps-hero">
          <div className="m365-apps-eyebrow">OVERVIEW</div>
          <h1 className="m365-apps-hero-title">Govern apps from design through deployment</h1>
          <p className="m365-apps-hero-subtitle">
            Oversee apps hosted with Copilot Managed Runtime through every phase of development, no matter where they&apos;re created or who makes them.{' '}
            <a
              className="m365-apps-inline-link"
              href="https://go.microsoft.com/fwlink/?LinkId=2372842"
              target="_blank"
              rel="noreferrer"
              aria-label="Learn more about managed apps (opens in a new tab)"
            >
              Learn more
            </a>
          </p>
        </header>

        {/* Section 1: Set up app governance */}
        <section className="m365-apps-section" aria-labelledby="apps-gov-heading">
          <h2 id="apps-gov-heading" className="m365-apps-section-title">
            Set up app governance
          </h2>
          <p className="m365-apps-section-subtitle">
            When people start making apps for this tenant, they&apos;ll already be governed by your rules.
          </p>

          <div className="m365-apps-accordion" role="region" aria-label="App governance capabilities">
            {GOVERNANCE_ACCORDION_ITEMS.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <div key={item.id} className="m365-apps-accordion-item">
                  <button
                    type="button"
                    className="m365-apps-accordion-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`apps-acc-panel-${item.id}`}
                    disabled={isOpen}
                    onClick={() => setExpandedId(item.id)}
                  >
                    <span>{item.title}</span>
                    <span className={`m365-apps-accordion-chevron ${isOpen ? 'open' : ''}`}>
                      <ChevronDownIcon />
                    </span>
                  </button>
                  {isOpen && (
                    <div id={`apps-acc-panel-${item.id}`} className="m365-apps-accordion-panel">
                      <p>
                        {item.body}{' '}
                        <a
                          className="m365-apps-inline-link"
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={item.linkAria}
                        >
                          {item.linkLabel}
                        </a>
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="m365-apps-permission-notice">
            <InfoCircleIcon />
            <span>Contact your admin who has permissions to turn these on to get started.</span>
          </p>
        </section>

        {/* Section 2: Choose where people can make apps */}
        <section
          className="m365-apps-section m365-apps-section--surfaces"
          aria-labelledby="apps-surfaces-heading"
        >
          <h2 id="apps-surfaces-heading" className="m365-apps-section-title">
            Choose where people can make apps
          </h2>
          <p className="m365-apps-section-subtitle">
            Whichever options you select, all apps hosted Copilot Managed Runtime in this tenant will be governed by the same set of rules.
          </p>

          <div className="m365-apps-surfaces-grid" role="region" aria-label="App creation surfaces">
            {CREATION_SURFACES.map((surface) => (
              <article key={surface.id} className="m365-apps-surface-card">
                <div className="m365-apps-surface-body">
                  <h2 className="m365-apps-surface-title">{surface.title}</h2>
                  <p className="m365-apps-surface-desc">{surface.description}</p>
                </div>
                <a
                  className="m365-apps-outline-btn"
                  href={surface.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={surface.ctaAria || `${surface.ctaLabel} (opens in a new tab)`}
                >
                  <span>{surface.ctaLabel}</span>
                  <ExternalIcon />
                </a>
              </article>
            ))}
          </div>

          <p className="m365-apps-permission-notice">
            <InfoCircleIcon />
            <span>Contact your admin who has permissions to turn these on to get started.</span>
          </p>
        </section>
      </div>
    </div>
  );
}
