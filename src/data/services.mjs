import { SITE_CONFIG } from '../config/site.mjs';
import { escapeHtml, renderBreadcrumbs } from '../templates/layout.mjs';
import {
  breadcrumbSchema,
  faqSchema,
  serviceSchema,
  webPageSchema,
} from '../templates/schema.mjs';

const LASTMOD = '2026-11-30';

function pictureMarkup(asset) {
  return `<div class="media-frame">
            <picture>
              <source srcset="/images/${asset.name}.avif" type="image/avif" />
              <source srcset="/images/${asset.name}.webp" type="image/webp" />
              <img src="/images/${asset.name}.${asset.fallbackExt}" width="${asset.width}" height="${asset.height}" alt="${escapeHtml(asset.alt)}" loading="lazy" decoding="async" />
            </picture>
          </div>`;
}

function buildServicePage(spec) {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Services', url: '/services' },
    { name: spec.crumbLabel, url: spec.route },
  ];

  const capabilityCards = spec.capabilities
    .map(
      (cap, idx) => `<article class="card">
            <div class="section-kicker">0${idx + 1} // ${escapeHtml(cap.kicker)}</div>
            <h3>${escapeHtml(cap.title)}</h3>
            <p>${escapeHtml(cap.body)}</p>
          </article>`
    )
    .join('\n          ');

  const problemItems = spec.problems
    .map(
      (item) => `<div class="pillar-item">
              <strong>${escapeHtml(item.title)}</strong>
              <p>${escapeHtml(item.body)}</p>
            </div>`
    )
    .join('\n            ');

  const audienceItems = spec.targetCustomers
    .map((cust) => `<li>${escapeHtml(cust)}</li>`)
    .join('\n              ');

  const methodologyCards = spec.methodology
    .map(
      (step, idx) => `<article class="card">
            <div class="section-kicker">Phase 0${idx + 1}</div>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.body)}</p>
          </article>`
    )
    .join('\n          ');

  const stackRows = spec.techStack
    .map(
      (row) => `<tr>
                <td><strong>${escapeHtml(row.layer)}</strong></td>
                <td class="mono">${escapeHtml(row.tools)}</td>
                <td>${escapeHtml(row.rationale)}</td>
              </tr>`
    )
    .join('\n              ');

  const scopeDriversList = spec.planning.scopeDrivers
    .map((driver) => `<li>${escapeHtml(driver)}</li>`)
    .join('\n              ');

  const faqHtml = spec.faqs
    .map(
      (faq) => `<details class="faq-item">
            <summary>${escapeHtml(faq.question)}</summary>
            <p>${escapeHtml(faq.answer)}</p>
          </details>`
    )
    .join('\n          ');

  const relatedServicePills = spec.relatedServices
    .map(
      (link) => `<a href="${escapeHtml(link.url)}" class="tag-pill">${escapeHtml(link.label)} →</a>`
    )
    .join('\n            ');

  const relatedIndustryPills = spec.relatedIndustries
    .map(
      (link) => `<a href="${escapeHtml(link.url)}" class="tag-pill">${escapeHtml(link.label)} →</a>`
    )
    .join('\n            ');

  const mainHtml = `    <section class="page-hero">
      <div class="container page-hero-inner">
        ${renderBreadcrumbs(breadcrumbs)}
        <div class="status-chip">
          <span class="pulse-dot"></span>
          <span class="mono">${escapeHtml(spec.kicker)}</span>
        </div>
        <h1>${escapeHtml(spec.h1)}</h1>
        <p class="section-desc">${escapeHtml(spec.heroLead)}</p>
        <div class="hero-actions">
          <a href="/contact" class="btn btn-primary">${escapeHtml(spec.primaryCta)} →</a>
          <a href="/docs" class="btn btn-secondary">Inspect Engineering Standards</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split-layout">
        <div>
          <div class="section-kicker">Service Overview</div>
          <h2 class="section-title" style="margin-bottom: 16px;">${escapeHtml(spec.overviewHeading)}</h2>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.72; margin-bottom: 16px;">
            ${escapeHtml(spec.overviewP1)}
          </p>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.72;">
            ${escapeHtml(spec.overviewP2)}
          </p>
        </div>
        <div>
          ${pictureMarkup(spec.image)}
          <div class="callout-dark" style="margin-top: 20px;">
            <div class="section-kicker">Target Customers</div>
            <h3>Who This Service Is Built For</h3>
            <ul class="check-list">
              ${audienceItems}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Failure Modes We Prevent</div>
            <h2 class="section-title">${escapeHtml(spec.problemsHeading)}</h2>
          </div>
          <p class="section-desc">${escapeHtml(spec.problemsLead)}</p>
        </div>
        <div class="pillar-list">
            ${problemItems}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Engineering Deliverables</div>
            <h2 class="section-title">${escapeHtml(spec.capabilitiesHeading)}</h2>
          </div>
          <p class="section-desc">${escapeHtml(spec.capabilitiesLead)}</p>
        </div>
        <div class="grid-3">
          ${capabilityCards}
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Delivery Discipline</div>
            <h2 class="section-title">Development Methodology &amp; Quality Gates</h2>
          </div>
          <p class="section-desc">
            Every engagement runs directly with principal engineers at dot and sphere—backed by written Architecture RFCs, staging pull requests, and clean repository handover.
          </p>
        </div>
        <div class="grid-2">
          ${methodologyCards}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Technology Stack</div>
            <h2 class="section-title">Production Tooling &amp; Architecture Choices</h2>
          </div>
          <p class="section-desc">
            We choose boring, battle-tested technologies with zero proprietary lock-in so your internal team can maintain and extend every service cleanly. <a href="/technologies" style="text-decoration:underline;font-weight:600;">Explore full stack rationale →</a>
          </p>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Layer</th>
                <th>Technologies</th>
                <th>Engineering Rationale</th>
              </tr>
            </thead>
            <tbody>
              ${stackRows}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container split-layout">
        <div class="card">
          <div class="section-kicker">Planning &amp; Engagement Ranges</div>
          <h2>General Engineering Planning Ranges</h2>
          <p style="margin-bottom: 12px;">
            <strong>Indicative timeline window:</strong> ${escapeHtml(spec.planning.window)}.
          </p>
          <p style="margin-bottom: 12px;">
            <strong>Engagement structures:</strong> ${escapeHtml(spec.planning.engagementModels)}.
          </p>
          <p style="margin-bottom: 14px;">
            These figures are general engineering planning ranges rather than fixed quotes or guaranteed delivery commitments. Exact milestones, team allocation, and fee schedules are confirmed only after a written Architecture RFC scoping review.
          </p>
          <h3 style="margin-top: 14px;">Primary Factors That Shift Scope</h3>
          <ul class="check-list">
              ${scopeDriversList}
          </ul>
          <div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 10px;">
            <a href="/contact" class="btn btn-primary btn-sm">Request a Project Estimate →</a>
            <a href="/legal" class="btn btn-secondary btn-sm">Review MSA &amp; IP Terms</a>
          </div>
        </div>

        <aside class="card">
          <div class="section-kicker">Honest Proof Policy</div>
          <h2>Architecture Blueprints &amp; Technical Verification</h2>
          <p style="margin-bottom: 12px;">
            <strong>dot and sphere Engineering</strong> does not publish fabricated client logos, synthetic metrics, or placeholder testimonials. Instead, prospective buyers verify our architectural depth through inspectable technical artifacts before signing an SOW.
          </p>
          <ul class="check-list">
            <li><a href="/case-studies" style="text-decoration:underline;">Reference Architecture Blueprints</a> — non-client system designs for multi-tenant isolation, AI guardrails, and webhook reliability.</li>
            <li><a href="/portfolio" style="text-decoration:underline;">First-Party Interactive Systems</a> — live WebGL spatial UI, OpenAPI 3.1 contracts, and SSG runtime engineering on this site.</li>
            <li><a href="/work" style="text-decoration:underline;">Work &amp; Honest Proof Policy</a> — how live staging pull requests and RFC reviews replace vanity claims.</li>
            <li><a href="/security" style="text-decoration:underline;">Zero-Trust Security Practices</a> — SDLC threat modeling, RBAC, secrets hygiene, and compliance-ready patterns.</li>
          </ul>
        </aside>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Frequently Asked Questions</div>
            <h2 class="section-title">${escapeHtml(spec.faqHeading)}</h2>
          </div>
          <p class="section-desc">
            Direct technical answers covering ownership, architecture boundaries, and engagement mechanics.
          </p>
        </div>
        <div class="faq-grid">
          ${faqHtml}
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container grid-2">
        <div class="card">
          <div class="section-kicker">Complementary Capabilities</div>
          <h2>Related Engineering Services</h2>
          <p style="margin-bottom: 14px;">Combine this engagement with specialized architecture, interface design, or API integration tracks from our studio catalog.</p>
          <div class="tag-row">
            <a href="/services" class="tag-pill">All Services Hub →</a>
            ${relatedServicePills}
            <a href="/solutions" class="tag-pill">Architecture Solutions →</a>
          </div>
        </div>

        <div class="card">
          <div class="section-kicker">Vertical Domain Fit</div>
          <h2>Relevant Industry Architectures</h2>
          <p style="margin-bottom: 14px;">Inspect domain-specific isolation, workflow, and compliance-ready engineering patterns for regulated and high-throughput sectors.</p>
          <div class="tag-row">
            <a href="/industries" class="tag-pill">All Industries →</a>
            ${relatedIndustryPills}
            <a href="/security" class="tag-pill">Zero-Trust Security →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta-band">
          <div>
            <h2>${escapeHtml(spec.ctaBandHeading)}</h2>
            <p>${escapeHtml(spec.ctaBandBody)}</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <a href="/contact" class="btn btn-dark">${escapeHtml(spec.primaryCta)} →</a>
            <a href="/case-studies" class="btn btn-secondary">Inspect Reference Blueprints</a>
          </div>
        </div>
      </div>
    </section>`;

  return {
    route: spec.route,
    outputFile: spec.outputFile,
    title: spec.title,
    description: spec.description,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs,
    h1: spec.h1,
    schemas: [
      serviceSchema({
        name: spec.serviceSchemaName,
        description: spec.description,
        url: spec.route,
        serviceType: spec.serviceType,
      }),
      webPageSchema({
        url: spec.route,
        name: spec.title,
        description: spec.description,
      }),
      breadcrumbSchema(breadcrumbs),
      faqSchema(spec.faqs),
    ],
    markdownSummary: spec.markdownSummary,
    sitemapPriority: 0.9,
    sitemapChangefreq: 'weekly',
    lastmod: LASTMOD,
    mainHtml,
  };
}

const SERVICE_SPECS = [
  // 1. /services/saas-development
  {
    route: '/services/saas-development',
    outputFile: 'services/saas-development.html',
    crumbLabel: 'SaaS Development',
    title: 'SaaS Development Services | Multi-Tenant — dot and sphere',
    description:
      'End-to-end SaaS development from India: multi-tenant isolation, RBAC, subscription billing, CI/CD, and full source-code ownership by dot and sphere.',
    kicker: 'SERVICE • MULTI-TENANT SAAS DEVELOPMENT',
    h1: 'Multi-Tenant SaaS Development Engineered for Scale.',
    serviceSchemaName: 'Multi-Tenant SaaS Development Services',
    serviceType: 'SaaS Development',
    heroLead:
      'dot and sphere architects and builds production B2B SaaS platforms from India for global product teams—combining database-enforced tenant isolation, enterprise SSO, usage billing, and full client IP ownership.',
    primaryCta: 'Discuss Your SaaS Scope',
    image: {
      name: 'cloud',
      fallbackExt: 'jpg',
      width: 800,
      height: 598,
      alt: 'Multi-tenant cloud SaaS architecture visualization representing isolated workspace infrastructure',
    },
    overviewHeading: 'Production B2B SaaS Architecture Without Template Shortcuts',
    overviewP1:
      'Building a multi-tenant SaaS platform requires far more than wiring a frontend framework to an ORM. When enterprise buyers evaluate your software, they immediately probe how tenant data is isolated, whether permissions can be scoped cleanly across workspaces, how subscription entitlements stay consistent across webhook retries, and whether observability reveals latency per customer.',
    overviewP2:
      'At dot and sphere, principal engineers lead your SaaS development from written Architecture RFC through production release. Instead of spinning up brittle single-tenant clones or relying solely on developer discipline for WHERE tenant_id filters, we design PostgreSQL Row-Level Security policies, explicit RBAC permission matrices, idempotent billing state machines, and automated CI quality gates directly inside your repositories.',
    targetCustomers: [
      'B2B SaaS founders graduating from an initial prototype to enterprise-ready multi-tenancy.',
      'CTOs and VPs of Engineering replacing brittle agency codebases or fragmented micro-services.',
      'Software companies adding usage-based billing, SAML/OIDC SSO, and audit logs for upmarket deals.',
      'Product teams seeking a dedicated principal-led India engineering studio with 100% IP handover.',
    ],
    problemsHeading: 'Structural SaaS Bottlenecks We Eliminate Early',
    problemsLead:
      'Most expensive SaaS rewrites trace back to schema, tenant-boundary, and billing assumptions made in the first month.',
    problems: [
      {
        title: 'Cross-Tenant Data Leakage & Missing Row-Level Boundaries',
        body: 'Application-level query filters inevitably miss an edge-case report or background job. We enforce tenant boundaries at both the API authorization layer and the PostgreSQL Row-Level Security (RLS) layer.',
      },
      {
        title: 'Noisy-Neighbor Contention on Queues & Exports',
        body: 'One large customer running heavy CSV exports or webhook bursts should never degrade response times for every other workspace. We isolate background queues, apply per-tenant rate budgets, and index composite tenant keys.',
      },
      {
        title: 'Billing Drift & Broken Entitlement Synchronization',
        body: 'Out-of-order payment webhooks and manual plan overrides frequently leave accounts stuck in wrong tiers. Our billing pipelines persist immutable webhook logs with idempotency keys and deterministic entitlement checks.',
      },
    ],
    capabilitiesHeading: 'Core SaaS Development Capabilities',
    capabilitiesLead:
      'Six foundational subsystems engineered cleanly into every multi-tenant SaaS platform we ship.',
    capabilities: [
      {
        kicker: 'Isolation',
        title: 'Multi-Tenant Data & Compute Partitioning',
        body: 'PostgreSQL Row-Level Security policies, scoped connection context, tenant-aware caching keys, and clean migration paths from pooled schemas to dedicated high-volume tiers.',
      },
      {
        kicker: 'Identity',
        title: 'Enterprise SSO, OIDC, SAML & RBAC',
        body: 'Workspace invitations, organization switching, SAML 2.0 / OIDC single sign-on, short-lived signed sessions, and granular role-based permissions enforced server-side.',
      },
      {
        kicker: 'Monetization',
        title: 'Subscription & Usage-Metered Billing',
        body: 'Seat-based plans, metered usage ingestion, trial expiration flows, proration webhooks, and self-serve billing portals synchronized reliably with payment processors.',
      },
      {
        kicker: 'Governance',
        title: 'Immutable Audit Logs & Admin Consoles',
        body: 'Tamper-evident activity trails recording role changes, API key creation, SSO logins, and sensitive data exports for customer security reviews.',
      },
      {
        kicker: 'Observability',
        title: 'Tenant-Tagged Telemetry & Tracing',
        body: 'Structured logs, correlation request IDs, OpenTelemetry spans, and queue-depth health checks that pinpoint slow queries or failing integrations without guesswork.',
      },
      {
        kicker: 'Delivery',
        title: 'Automated CI/CD & IaC Environments',
        body: 'Reproducible staging and production environments via Terraform, zero-downtime schema migrations, automated test suites, and complete runbook documentation.',
      },
    ],
    methodology: [
      {
        title: 'Architecture RFC & Tenant Threat Model',
        body: 'We document workspace boundaries, identity flows, billing state transitions, and failure modes in a written Architecture RFC before writing feature code.',
      },
      {
        title: 'Schema, RLS & OpenAPI Contract Design',
        body: 'Relational schemas, Row-Level Security policies, and typed OpenAPI 3.1 endpoints are reviewed together so frontend and backend tracks stay strictly aligned.',
      },
      {
        title: 'Iterative Staging PRs & Security Gates',
        body: 'Every feature milestone lands in your Git repository via reviewed pull requests with automated tenant-isolation tests, secret scanning, and staging walkthroughs.',
      },
      {
        title: 'Production Readiness & 100% IP Handover',
        body: 'You receive full source code, IaC manifests, deployment runbooks, and operational dashboards upon milestone completion with zero vendor lock-in.',
      },
    ],
    techStack: [
      {
        layer: 'Frontend & Workspace UI',
        tools: 'TypeScript, React, Next.js, Accessible CSS Tokens',
        rationale: 'Fast route transitions, server-rendered initial views, keyboard-accessible admin tables, and clean client state boundaries.',
      },
      {
        layer: 'Backend & Domain APIs',
        tools: 'Node.js ESM, TypeScript, REST, GraphQL, OpenAPI 3.1',
        rationale: 'Strict schema validation at every boundary, predictable error envelopes, and maintainable modular services.',
      },
      {
        layer: 'Persistence & Queues',
        tools: 'PostgreSQL (RLS), Redis, Idempotent Job Workers',
        rationale: 'ACID integrity paired with database-enforced workspace isolation and resilient asynchronous webhook processing.',
      },
      {
        layer: 'Cloud & Telemetry',
        tools: 'Terraform, AWS / Vercel / GCP, OpenTelemetry',
        rationale: 'Declarative cloud infrastructure, reproducible staging previews, and end-to-end request tracing.',
      },
    ],
    planning: {
      window: '10 to 18 weeks for a core production multi-tenant B2B SaaS platform',
      engagementModels: 'Scoped Milestone Build or Dedicated Principal Product Pod',
      scopeDrivers: [
        'Number of tenant roles, approval workflows, and enterprise SAML/OIDC identity integrations.',
        'Billing complexity (flat tiers vs. real-time metered usage and invoicing workflows).',
        'Legacy data migration volume and third-party ERP, CRM, or payment API sync requirements.',
        'Domain compliance-ready controls (such as healthcare audit trails or financial ledger precision).',
      ],
    },
    faqHeading: 'Multi-Tenant SaaS Development FAQs',
    faqs: [
      {
        question: 'How does dot and sphere prevent cross-tenant data leaks in SaaS platforms?',
        answer:
          'We combine server-side workspace authorization middleware with PostgreSQL Row-Level Security policies bound to the authenticated tenant context, supported by automated cross-tenant integration tests in CI.',
      },
      {
        question: 'Do we own 100 percent of the SaaS source code and cloud infrastructure?',
        answer:
          'Yes. Under our Master Services Agreement, all custom source code, database schemas, Infrastructure as Code templates, and architecture documentation belong exclusively to the client upon milestone settlement.',
      },
      {
        question: 'Can you refactor an existing prototype or vibe-coded SaaS app into a production platform?',
        answer:
          'Yes. We regularly audit fragile prototypes, replace unsafe query patterns with strict tenant isolation and typed contracts, harden authentication, and migrate users cleanly onto a maintainable codebase.',
      },
      {
        question: 'What determines whether a SaaS build takes 10 weeks or 18 weeks?',
        answer:
          'Planning ranges depend on workflow depth, enterprise SSO requirements, usage-based billing rules, third-party API integrations, and data migration scope—all finalized during written Architecture RFC scoping.',
      },
    ],
    relatedServices: [
      { url: '/services/saas-mvp-development', label: 'SaaS MVP Development' },
      { url: '/services/ai-saas-development', label: 'AI SaaS Development' },
      { url: '/services/api-development', label: 'API Development' },
      { url: '/services/saas-ui-ux-design', label: 'SaaS UI/UX Design' },
    ],
    relatedIndustries: [
      { url: '/industries/fintech', label: 'Fintech SaaS' },
      { url: '/industries/healthcare', label: 'Healthcare SaaS' },
      { url: '/industries/education', label: 'EdTech & LMS' },
    ],
    ctaBandHeading: 'Ready to Architect Your Multi-Tenant SaaS Platform?',
    ctaBandBody:
      'Share your product requirements directly with dot and sphere principal engineers for a technical scoping response within one business day.',
    markdownSummary: `# Multi-Tenant SaaS Development Services — dot and sphere

End-to-end B2B SaaS engineering from India: PostgreSQL Row-Level Security isolation, OIDC/SAML SSO, RBAC, subscription and usage-metered billing, CI/CD, and 100% client IP ownership.

- **Indicative Planning Window:** 10-18 weeks (subject to written Architecture RFC scoping).
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 2. /services/custom-software-development
  {
    route: '/services/custom-software-development',
    outputFile: 'services/custom-software-development.html',
    crumbLabel: 'Custom Software Development',
    title: 'Custom Software Development Studio | dot and sphere India',
    description:
      'Principal-led custom software development for operations platforms, internal tools, and legacy modernization with clean repositories and zero vendor lock-in.',
    kicker: 'SERVICE • CUSTOM SOFTWARE DEVELOPMENT',
    h1: 'Custom Software Development Without Agency Bloat.',
    serviceSchemaName: 'Custom Software Development Services',
    serviceType: 'Custom Software Development',
    heroLead:
      'dot and sphere designs bespoke operational systems, internal platforms, and legacy software modernizations from India—built directly by senior engineers with zero outsourced middle layers.',
    primaryCta: 'Discuss Your Custom Build',
    image: {
      name: 'global',
      fallbackExt: 'jpg',
      width: 800,
      height: 800,
      alt: 'Global custom software architecture illustration showing interconnected enterprise modules',
    },
    overviewHeading: 'Bespoke Enterprise Software Built Around Your Real Operations',
    overviewP1:
      'Off-the-shelf software works well for commodity tasks, but core operational workflows—custom quoting engines, multi-warehouse dispatch rules, compliance sign-off chains, or specialized billing reconciliations—quickly break down under rigid SaaS workarounds and brittle spreadsheet bridges.',
    overviewP2:
      'Our custom software development practice replaces manual bottlenecks and aging legacy monoliths with clean, modular systems owned completely by your organization. We keep our active client roster intentionally small so principal architects write and review your domain logic directly, ensuring long-term maintainability long after initial rollout.',
    targetCustomers: [
      'Operations and engineering leaders replacing fragile spreadsheet or legacy desktop workflows.',
      'Mid-market and enterprise teams consolidating fragmented internal portals into unified platforms.',
      'Companies modernizing aging monoliths incrementally via strangler-fig APIs without downtime.',
      'Organizations requiring strict IP ownership, audit trails, and self-hostable cloud architectures.',
    ],
    problemsHeading: 'Operational & Modernization Risks We Solve',
    problemsLead:
      'Custom software fails when teams replicate legacy chaos into a new stack instead of simplifying domain boundaries.',
    problems: [
      {
        title: 'Big-Bang Rewrite Paralysis',
        body: 'Attempting to replace a decade-old operational system in a single cutover rarely finishes on schedule. We sequence incremental strangler-fig modules with dual-write validation so teams adopt upgrades safely.',
      },
      {
        title: 'Shadow Spreadsheets & Manual Data Re-Entry',
        body: 'Disconnected ERPs, CRMs, and warehouse tools force staff into manual CSV exports. We engineer typed integration pipelines and unified operational consoles as a single source of truth.',
      },
      {
        title: 'Undocumented Agency Handovers & Lock-In',
        body: 'Many outsourcing vendors guard deployment scripts or use proprietary frameworks. Every dot and sphere build ships in your Git repositories with plain-language Architecture RFCs and Terraform manifests.',
      },
    ],
    capabilitiesHeading: 'Custom Software Engineering Deliverables',
    capabilitiesLead:
      'Tailored operational software engineered for clarity, auditability, and seamless team handover.',
    capabilities: [
      {
        kicker: 'Domain Modeling',
        title: 'Workflow & State-Machine Engineering',
        body: 'Explicit state transitions for approvals, invoicing, dispatch, and exception handling—preventing invalid operational states before they reach your database.',
      },
      {
        kicker: 'Modernization',
        title: 'Incremental Legacy Migration',
        body: 'Strangler-fig API facades, deterministic data backfill scripts, and parallel verification runs that retire legacy software without halting daily business operations.',
      },
      {
        kicker: 'Internal Tools',
        title: 'Role-Scoped Operational Consoles',
        body: 'Fast, keyboard-friendly back-office interfaces with bulk actions, filterable audit histories, and strict role-based permissions per department.',
      },
      {
        kicker: 'Integrations',
        title: 'ERP, Accounting & Legacy Sync',
        body: 'Resilient adapters connecting internal software with existing accounting, inventory, identity, and warehouse systems via idempotent queues.',
      },
      {
        kicker: 'Security',
        title: 'Zero-Trust Access & Data Governance',
        body: 'OIDC/SAML employee authentication, encrypted sensitive fields, secret rotation hygiene, and immutable audit trails for internal compliance reviews.',
      },
      {
        kicker: 'Documentation',
        title: 'Runbooks & Internal Team Enablement',
        body: 'Architecture diagrams, local developer setup scripts, API contracts, and operational playbooks designed so your engineers own day-two operations effortlessly.',
      },
    ],
    methodology: [
      {
        title: 'Operational Discovery & Domain RFC',
        body: 'We shadow key workflow edge cases, map existing data sources, and author an Architecture RFC defining clean bounded contexts and migration checkpoints.',
      },
      {
        title: 'Incremental Module Decomposition',
        body: 'Rather than an all-or-nothing cutover, we prioritize the highest-friction operational workflow first and validate data parity alongside existing tools.',
      },
      {
        title: 'Continuous Staging Verification',
        body: 'Stakeholders test real workflows in staging environments populated with representative test fixtures, catching usability or rule edge cases early.',
      },
      {
        title: 'Controlled Cutover & IP Handover',
        body: 'Every repository, cloud template, migration script, and operational runbook is handed over cleanly with full intellectual property assignment.',
      },
    ],
    techStack: [
      {
        layer: 'Application Backend',
        tools: 'Node.js ESM, TypeScript, REST / GraphQL, Worker Queues',
        rationale: 'Clear domain separation, strong static typing across business rules, and reliable asynchronous processing.',
      },
      {
        layer: 'Relational & Audit Data',
        tools: 'PostgreSQL, Event Logs, Object Storage',
        rationale: 'Strict foreign-key integrity, transactional updates across financial or operational entities, and tamper-evident audit trails.',
      },
      {
        layer: 'Operator Interfaces',
        tools: 'React, Next.js, TypeScript, Accessible UI Components',
        rationale: 'Responsive data grids, low-latency search, and zero-clutter workflows tailored for daily operational staff.',
      },
      {
        layer: 'Infrastructure & CI',
        tools: 'Terraform, AWS / GCP / Vercel, OpenTelemetry',
        rationale: 'Portable cloud deployments with zero proprietary vendor runtime dependencies.',
      },
    ],
    planning: {
      window: '6 to 12 weeks for scoped operational modules; 12 to 20+ weeks for full legacy replacements',
      engagementModels: 'Phased Milestone SOW or Dedicated Principal Engineering Pod',
      scopeDrivers: [
        'Complexity and cleanliness of legacy database schemas requiring transformation and backfill.',
        'Number of third-party ERP, accounting, or hardware systems integrated into the new workflow.',
        'Departmental approval hierarchies, offline/low-bandwidth field requirements, and audit rules.',
        'Parallel run duration required before retiring legacy systems.',
      ],
    },
    faqHeading: 'Custom Software Development FAQs',
    faqs: [
      {
        question: 'How do you migrate data out of legacy systems without disrupting operations?',
        answer:
          'We design idempotent extraction and transformation scripts with schema validation, checksum verification, and phased parallel runs so teams verify output parity before cutting over.',
      },
      {
        question: 'Can our internal engineers take over maintenance after launch?',
        answer:
          'Yes. Every repository uses standard, widely adopted technologies, documented API contracts, automated tests, and plain-language runbooks specifically built for seamless internal handover.',
      },
      {
        question: 'When should we choose custom software instead of buying another SaaS tool?',
        answer:
          'Custom software makes sense when core workflows differentiate your business, off-the-shelf licensing scales poorly across staff, or fragmented tools force costly manual reconciliation.',
      },
      {
        question: 'How are custom software timelines and costs estimated?',
        answer:
          'We provide general planning ranges upfront and deliver a grounded milestone estimate after a short written Architecture RFC covering data models, integrations, and rollout phases.',
      },
    ],
    relatedServices: [
      { url: '/services/api-development', label: 'API Development' },
      { url: '/services/saas-development', label: 'SaaS Development' },
      { url: '/services/web-application-development', label: 'Web Applications' },
    ],
    relatedIndustries: [
      { url: '/industries/logistics', label: 'Logistics & Supply Chain' },
      { url: '/industries/ecommerce', label: 'E-Commerce & OMS' },
      { url: '/industries/real-estate', label: 'Real Estate & PropTech' },
    ],
    ctaBandHeading: 'Planning a Custom Platform or Legacy Modernization?',
    ctaBandBody:
      'Send your current workflow constraints and integration landscape to dot and sphere engineers for a direct architectural assessment.',
    markdownSummary: `# Custom Software Development Studio — dot and sphere

Principal-led custom software development from India for internal operational platforms, bespoke workflow engines, and incremental legacy modernization with full IP ownership.

- **Indicative Planning Window:** 6-12 weeks (scoped modules) or 12-20+ weeks (full operational systems), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 3. /services/saas-mvp-development
  {
    route: '/services/saas-mvp-development',
    outputFile: 'services/saas-mvp-development.html',
    crumbLabel: 'SaaS MVP Development',
    title: 'SaaS MVP Development Services | B2B MVPs — dot and sphere',
    description:
      'Build a production-ready SaaS MVP with real auth, tenant boundaries, and clean schemas—engineered in India without fragile throwaway prototypes.',
    kicker: 'SERVICE • SAAS MVP DEVELOPMENT',
    h1: 'SaaS MVP Development Built on a Production Foundation.',
    serviceSchemaName: 'SaaS MVP Development Services',
    serviceType: 'SaaS MVP Development',
    heroLead:
      'Launch a focused B2B SaaS MVP with real authentication, multi-tenant data isolation, billing readiness, and clean architecture you can scale—never a throwaway prototype.',
    primaryCta: 'Build Your SaaS MVP',
    image: {
      name: 'mobile',
      fallbackExt: 'jpg',
      width: 800,
      height: 800,
      alt: 'Responsive SaaS MVP web and mobile interface concept engineered for rapid launch',
    },
    overviewHeading: 'Speed to First Paying Customers Without Rewriting From Scratch',
    overviewP1:
      'Founders face an uncomfortable trap when building a SaaS MVP: slow agencies over-engineer non-essential features for six months, while no-code or purely AI-generated prototypes ship fast only to collapse under the first real customer security review or schema change.',
    overviewP2:
      'dot and sphere resolves that trade-off through ruthless scope discipline paired with production-grade foundations. We trim non-critical dashboards and secondary workflows down to your sharpest value loop, while refusing to cut corners on tenant boundaries, authentication security, database migrations, or code clarity. When traction arrives, you iterate directly on the same repository.',
    targetCustomers: [
      'Pre-seed and seed B2B founders validating a specialized workflow with design-partner customers.',
      'Startups replacing fragile AI-generated or no-code prototypes before enterprise pilots.',
      'Product leaders spinning out a focused new SaaS product line inside an existing company.',
      'Technical founders who want principal-level architecture alongside fast weekly shipping.',
    ],
    problemsHeading: 'MVP Pitfalls That Stall Seed-Stage Teams',
    problemsLead:
      'Shipping quickly only creates leverage if your v1 codebase survives real customer onboarding.',
    problems: [
      {
        title: 'AI-Generated Prototype Technical Debt',
        body: 'Prompt-generated apps often mix client and server secrets, omit authorization checks, and tangle state across components. We build clean, audited foundations—or harden existing prototypes systematically.',
      },
      {
        title: 'Scope Creep Disguised as "Table Stakes"',
        body: 'Trying to build every admin report and secondary integration before launch delays user feedback. We separate core differentiation from deferrable tooling in week one.',
      },
      {
        title: 'Single-Tenant Assumptions That Break on Customer Two',
        body: 'Hardcoding global tables without workspace scoping forces an emergency migration right when your second B2B logo signs up. We include clean tenant boundaries from day one.',
      },
    ],
    capabilitiesHeading: 'What Every dot and sphere SaaS MVP Includes',
    capabilitiesLead:
      'Lean feature scope paired with non-negotiable engineering essentials.',
    capabilities: [
      {
        kicker: 'Scoping',
        title: 'Sharp Core-Loop Product Architecture',
        body: 'A concise written MVP blueprint identifying the exact user journeys required for onboarding, daily value delivery, and billing conversion.',
      },
      {
        kicker: 'Tenancy & Auth',
        title: 'Production Auth & Workspace Isolation',
        body: 'Secure session handling, role-based workspace memberships, and PostgreSQL tenant boundaries ready for B2B pilot security questionnaires.',
      },
      {
        kicker: 'Core Workflows',
        title: 'Clean Relational Schema & APIs',
        body: 'Versioned database migrations, typed validation schemas, and predictable REST endpoints that support future mobile or public API expansion.',
      },
      {
        kicker: 'Billing Ready',
        title: 'Subscription & Trial Entitlement Hooks',
        body: 'Clean plan-gating primitives and webhook-safe checkout integration so you can onboard paid design partners immediately.',
      },
      {
        kicker: 'Interface',
        title: 'Conversion-Focused Onboarding UX',
        body: 'Clear empty states, guided first-run workflows, and responsive layouts that earn trust from skeptical first-time B2B users.',
      },
      {
        kicker: 'Handover',
        title: 'Investor & Buyer-Ready Repository',
        body: 'Readable code, automated CI checks, deployment scripts, and architecture docs ready for technical due diligence or in-house hiring.',
      },
    ],
    methodology: [
      {
        title: 'Week 1 Scope Cut & Architecture RFC',
        body: 'We challenge every non-essential feature, lock the v1 schema and critical user flows, and establish a crisp weekly shipping plan.',
      },
      {
        title: 'Foundation First: Auth, Tenancy & CI',
        body: 'Before building screens, we establish database migrations, tenant isolation, environment separation, and automated staging deployments.',
      },
      {
        title: 'Weekly Live Staging Releases',
        body: 'You inspect working software in staging every week via real pull requests—never static slide decks—allowing rapid course corrections.',
      },
      {
        title: 'Pilot Launch & Post-MVP Roadmap',
        body: 'We support production launch, instrument essential error/latency visibility, and hand over a prioritized v1.1 engineering backlog.',
      },
    ],
    techStack: [
      {
        layer: 'Frontend Stack',
        tools: 'TypeScript, React, Next.js, Token-Driven CSS',
        rationale: 'Rapid UI iteration with strong type safety and fast, SEO-friendly landing and app routes.',
      },
      {
        layer: 'Backend & Persistence',
        tools: 'Node.js ESM, PostgreSQL (RLS), Redis',
        rationale: 'Zero-overhead relational modeling with strict tenant isolation and room to scale without re-platforming.',
      },
      {
        layer: 'Payments & Auth',
        tools: 'OIDC / Passkeys / Magic Links, Tokenized Billing APIs',
        rationale: 'Proven authentication and idempotent subscription hooks without building billing cryptography from scratch.',
      },
      {
        layer: 'Hosting & CI',
        tools: 'Vercel / AWS, GitHub Actions, Automated Checks',
        rationale: 'Instant preview branches for design-partner testing and clean single-command production rollouts.',
      },
    ],
    planning: {
      window: '6 to 10 weeks for a production-grade B2B SaaS MVP',
      engagementModels: 'Fixed-Scope MVP Milestone SOW or Compact Principal Pod',
      scopeDrivers: [
        'Number of distinct user personas (for example, admin, operator, and external client portals).',
        'Inclusion of applied AI workflows, document parsing, or real-time collaboration features.',
        'Third-party data connectors or payment/payout flows needed in v1.',
        'Starting from greenfield vs. salvaging and hardening an existing AI-generated prototype.',
      ],
    },
    faqHeading: 'SaaS MVP Development FAQs',
    faqs: [
      {
        question: 'Can you rescue and harden a prototype we already built with AI coding tools?',
        answer:
          'Yes. We audit existing prototypes for authorization gaps, exposed server logic, and schema fragility, then either refactor critical modules or migrate core workflows onto a clean production structure.',
      },
      {
        question: 'Will we have to rebuild the MVP once we raise funding or sign enterprise customers?',
        answer:
          'No. Because we include versioned PostgreSQL schemas, workspace isolation, typed APIs, and automated CI checks in v1, your engineering hires can extend the same codebase directly.',
      },
      {
        question: 'How do you keep a production SaaS MVP inside a 6 to 10 week planning window?',
        answer:
          'We ruthlessly prioritize the single core workflow that proves customer value, use mature auth and billing primitives, and defer secondary reporting or complex customization until after pilot feedback.',
      },
      {
        question: 'What happens after the MVP launches?',
        answer:
          'You receive 100 percent repository ownership and runbooks immediately. Many founders either hand the clean codebase to new in-house hires or continue with dot and sphere for v1.1 growth milestones.',
      },
    ],
    relatedServices: [
      { url: '/services/saas-development', label: 'Full SaaS Development' },
      { url: '/services/saas-ui-ux-design', label: 'SaaS UI/UX Design' },
      { url: '/services/ai-saas-development', label: 'AI SaaS Development' },
    ],
    relatedIndustries: [
      { url: '/industries/education', label: 'EdTech & LMS' },
      { url: '/industries/real-estate', label: 'PropTech SaaS' },
      { url: '/industries/healthcare', label: 'Healthcare SaaS' },
    ],
    ctaBandHeading: 'Ready to Launch an MVP You Will Never Need to Rewrite?',
    ctaBandBody:
      'Share your core product hypothesis and target launch window with dot and sphere engineers to map a clean v1 architecture.',
    markdownSummary: `# SaaS MVP Development Services — dot and sphere

Launch a production-ready B2B SaaS MVP with real authentication, PostgreSQL workspace isolation, billing hooks, and clean source-code ownership—built in India without throwaway prototypes.

- **Indicative Planning Window:** 6-10 weeks (subject to written Architecture RFC scoping).
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 4. /services/web-application-development
  {
    route: '/services/web-application-development',
    outputFile: 'services/web-application-development.html',
    crumbLabel: 'Web Application Development',
    title: 'Web Application Development Services | dot and sphere Studio',
    description:
      'High-performance web application development with accessible design systems, edge caching, interactive 3D WebGL, and Core Web Vitals optimization.',
    kicker: 'SERVICE • WEB APPLICATION DEVELOPMENT',
    h1: 'Web Application Development With High-Craft Speed & UX.',
    serviceSchemaName: 'Web Application Development Services',
    serviceType: 'Web Application Development',
    heroLead:
      'dot and sphere builds fast, accessible, and visually distinctive web applications—from complex analytics dashboards and customer portals to 60fps interactive Three.js and WebGL experiences.',
    primaryCta: 'Plan Your Web Application',
    image: {
      name: 'analytics',
      fallbackExt: 'jpg',
      width: 800,
      height: 447,
      alt: 'High-contrast web application analytics dashboard interface with real-time telemetry views',
    },
    overviewHeading: 'Frontend & Full-Stack Web Engineering Measured by Real Speed',
    overviewP1:
      'Modern web applications often suffer from bloated JavaScript bundles, layout shifts, unoptimized images, and sluggish client-side data waterfalls. When users spend hours inside operational dashboards or customer portals, every hundred milliseconds of interaction lag erodes confidence and productivity.',
    overviewP2:
      'Our web application development practice treats Core Web Vitals, accessibility, and visual craft as structural engineering constraints. Whether we are building a data-dense enterprise portal in React and Next.js or a custom Three.js WebGL showcase, we eliminate unnecessary client runtime overhead, stream or server-render critical views, and keep every interaction responsive on desktop and mobile hardware.',
    targetCustomers: [
      'SaaS and enterprise teams rebuilding slow legacy web portals or bloated SPA dashboards.',
      'Product organizations launching customer-facing analytics, telemetry, or configuration apps.',
      'Technical and brand teams seeking interactive 3D WebGL product showcases without sacrificing SEO.',
      'B2B teams needing WCAG-conscious interfaces, keyboard navigation, and zero-CLS layouts.',
    ],
    problemsHeading: 'Web Performance & UX Defects We Fix',
    problemsLead:
      'Smooth interfaces come from disciplined rendering architecture, not endless client-side loading spinners.',
    problems: [
      {
        title: 'Client-Side Request Waterfalls & High LCP',
        body: 'Nested fetch hooks and unoptimized PNGs stall first meaningful paint. We push data fetching to the server or edge, ship AVIF/WebP responsive media, and pre-render critical layout shells.',
      },
      {
        title: 'Heavy JS Bundles & Janky Animations',
        body: 'Oversized UI libraries and unpaused off-screen canvases drain mobile batteries. We minimize bundle footprints, pause WebGL loops via IntersectionObserver, and respect prefers-reduced-motion.',
      },
      {
        title: 'Layout Shifts (CLS) & Mobile Overflow',
        body: 'Client-injected headers, missing image dimensions, and rigid data tables break mobile viewports. We emit explicit image dimensions, pre-rendered navigation, and responsive scroll containers.',
      },
    ],
    capabilitiesHeading: 'Web Application Engineering Capabilities',
    capabilitiesLead:
      'High-craft frontend architecture paired seamlessly with resilient backend APIs.',
    capabilities: [
      {
        kicker: 'Performance',
        title: 'Core Web Vitals & Edge Rendering',
        body: 'Server-rendered routes, smart cache-control strategies, zero-CLS layout geometry, and asset pipelines engineered for LCP <= 2.5s, INP <= 200ms, and CLS <= 0.1 targets.',
      },
      {
        kicker: 'Data Interfaces',
        title: 'Real-Time Dashboards & Telemetry Views',
        body: 'Streaming metrics tables, virtualized high-row grids, filterable charts, and optimistic state updates backed by clean REST or WebSocket channels.',
      },
      {
        kicker: 'Spatial 3D',
        title: 'Interactive Three.js & WebGL Systems',
        body: 'Hardware-accelerated 3D scenes, custom shaders, pointer-reactive geometry, accessible DOM fallbacks, and strict frame-budget management.',
      },
      {
        kicker: 'Accessibility',
        title: 'Semantic HTML & Keyboard Ergonomics',
        body: 'Proper landmark structure, focus traps on drawers/modals, high-contrast color tokens, and full keyboard operability across complex forms.',
      },
      {
        kicker: 'Security',
        title: 'CSP Hardening & Safe Client State',
        body: 'Strict Content-Security-Policy compatibility, HttpOnly session patterns, sanitized rich inputs, and zero leaked secrets in browser bundles.',
      },
      {
        kicker: 'Architecture',
        title: 'Modular Design-System Components',
        body: 'Composable, typed UI primitives governed by design tokens so new product features ship consistently without CSS drift.',
      },
    ],
    methodology: [
      {
        title: 'UX Flows, Latency Budget & Rendering Plan',
        body: 'We map which views belong on the server, edge, or client and establish concrete bundle-size and Core Web Vitals budgets upfront.',
      },
      {
        title: 'Tokenized Component & API Contract Build',
        body: 'Design tokens and typed API contracts are implemented first so UI views and backend endpoints integrate cleanly without mock drift.',
      },
      {
        title: 'Cross-Viewport & Accessibility Audits',
        body: 'Every pull request is verified across desktop and mobile viewports for zero horizontal overflow, keyboard navigation, and crisp visual contrast.',
      },
      {
        title: 'Production Hardening & Handover',
        body: 'Final releases undergo Lighthouse performance checks, CSP validation, and clean repository documentation for your team.',
      },
    ],
    techStack: [
      {
        layer: 'Web Frameworks & Core',
        tools: 'HTML5, TypeScript, React, Next.js, Vanilla ESM',
        rationale: 'Right-sized rendering from zero-framework static HTML to full-stack React applications based on actual interactivity needs.',
      },
      {
        layer: '3D & Visual Graphics',
        tools: 'Three.js, WebGL2, Canvas 2D, SVG, AVIF / WebP',
        rationale: 'Fluid interactive spatial experiences paired with progressive fallback UIs and compact raster assets.',
      },
      {
        layer: 'Styling & Design Tokens',
        tools: 'CSS Custom Properties, Grid/Flexbox, Responsive Media',
        rationale: 'Predictable styling without runtime CSS-in-JS overhead or layout thrashing.',
      },
      {
        layer: 'Edge & Delivery',
        tools: 'Vercel Edge, Cache-Control, OpenTelemetry RUM',
        rationale: 'Low Time to First Byte globally with real visibility into route performance.',
      },
    ],
    planning: {
      window: '4 to 10 weeks for production web applications; 3 to 6 weeks for interactive 3D WebGL showcases',
      engagementModels: 'Scoped Feature Delivery or Dedicated Full-Stack Web Pod',
      scopeDrivers: [
        'Number of interactive dashboard screens, custom visualizations, and role-specific views.',
        'Real-time streaming requirements (WebSockets / SSE) vs. standard request-response workflows.',
        'Custom 3D WebGL scene complexity, shader work, and mobile GPU fallback requirements.',
        'Extent of backend API development vs. integrating with your existing backend.',
      ],
    },
    faqHeading: 'Web Application Development FAQs',
    faqs: [
      {
        question: 'Can you build interactive 3D WebGL sites without hurting SEO or page speed?',
        answer:
          'Yes. We pair semantic visible HTML headings, structured data, and lightweight fallback views with lazy-paused WebGL loops and pre-rendered layout shells so search crawlers and users both get fast, indexable content.',
      },
      {
        question: 'Do you optimize existing React or Next.js applications that feel slow?',
        answer:
          'Yes. We audit request waterfalls, bundle bloat, unoptimized media, and unnecessary client re-renders to measurably improve Largest Contentful Paint, Interaction to Next Paint, and Cumulative Layout Shift.',
      },
      {
        question: 'Do you handle both the frontend web app and the backend APIs?',
        answer:
          'Yes. Most web application engagements include both the frontend interface and the supporting Node.js, PostgreSQL, authentication, and integration layer so contracts stay clean end to end.',
      },
      {
        question: 'How do you test mobile responsiveness and accessibility?',
        answer:
          'We verify layouts across desktop and mobile breakpoints for overflow, inspect semantic heading order and landmark roles, test keyboard focus states, and validate contrast ratios before release.',
      },
    ],
    relatedServices: [
      { url: '/services/saas-ui-ux-design', label: 'SaaS UI/UX Design' },
      { url: '/services/api-development', label: 'API Development' },
      { url: '/services/saas-development', label: 'SaaS Development' },
    ],
    relatedIndustries: [
      { url: '/industries/ecommerce', label: 'E-Commerce Platforms' },
      { url: '/industries/real-estate', label: 'PropTech & 3D Tours' },
      { url: '/industries/education', label: 'EdTech Portals' },
    ],
    ctaBandHeading: 'Need a Faster, Higher-Craft Web Application?',
    ctaBandBody:
      'Share your current app bottlenecks or new portal goals with dot and sphere engineers to scope an execution plan.',
    markdownSummary: `# Web Application Development Services — dot and sphere

High-performance web applications, real-time dashboards, and interactive 3D WebGL systems built with accessible design tokens and Core Web Vitals optimization.

- **Indicative Planning Window:** 4-10 weeks (web applications) or 3-6 weeks (3D WebGL showcases), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 5. /services/ai-saas-development
  {
    route: '/services/ai-saas-development',
    outputFile: 'services/ai-saas-development.html',
    crumbLabel: 'AI SaaS Development',
    title: 'AI SaaS Development Services | RAG & Agents — dot and sphere',
    description:
      'Applied AI SaaS development featuring permission-aware RAG pipelines, guardrailed tool calling, evaluation harnesses, and token cost governance.',
    kicker: 'SERVICE • APPLIED AI SAAS DEVELOPMENT',
    h1: 'Applied AI SaaS Development With Real Guardrails.',
    serviceSchemaName: 'AI SaaS Development Services',
    serviceType: 'AI SaaS Development',
    heroLead:
      'dot and sphere engineers production AI SaaS features—permission-aware RAG, schema-validated tool execution, automated evaluation harnesses, and per-tenant token governance—built for enterprise reliability.',
    primaryCta: 'Scope Your AI SaaS Feature',
    image: {
      name: 'ai',
      fallbackExt: 'jpg',
      width: 800,
      height: 800,
      alt: 'Applied AI neural pipeline architecture graphic representing guardrailed RAG and evaluation flows',
    },
    overviewHeading: 'Applied AI Engineering That Respects Tenant Permissions & Budgets',
    overviewP1:
      'Shipping an AI wrapper takes an afternoon; shipping a multi-tenant AI SaaS product that enterprise security teams actually approve takes rigorous systems engineering. Naive vector databases ignore workspace access controls, unvalidated tool calls execute destructive actions from prompt injections, and unmonitored inference loops turn unit economics upside down.',
    overviewP2:
      'Our AI SaaS development practice integrates LLM capabilities into real software architecture rather than treating prompts as magic. We enforce document-level ACL filtering before retrieval context ever reaches a model, validate structured outputs against strict JSON schemas, build repeatable regression evaluation harnesses, and meter token consumption cleanly per workspace.',
    targetCustomers: [
      'B2B SaaS teams embedding private knowledge search, summarization, or workflow copilots.',
      'AI-native startups moving from notebook prototypes to multi-tenant production reliability.',
      'Engineering leaders requiring deterministic structured extraction and human-in-the-loop approvals.',
      'Product teams needing predictable per-tenant token budgets, latency bounds, and audit logs.',
    ],
    problemsHeading: 'Production AI Failure Modes We Prevent',
    problemsLead:
      'Enterprise buyers reject AI products when retrieval leaks private documents or hallucinations trigger silent errors.',
    problems: [
      {
        title: 'Cross-Tenant Context Leakage in Vector Search',
        body: 'If embeddings from multiple customers share an index without mandatory pre-query ACL filtering, prompts can surface another workspace’s data. We enforce tenant and role predicates before retrieval.',
      },
      {
        title: 'Unchecked Tool Execution & Prompt Injection',
        body: 'Giving an LLM direct write access to production APIs invites catastrophic mutations. We isolate tools behind strict JSON schemas, read/write scopes, and explicit human confirmation gates.',
      },
      {
        title: 'Silent Quality Regressions & Runaway Token Costs',
        body: 'Swapping model versions or chunking rules without an evaluation suite breaks accuracy silently. We ship curated golden eval sets, fallback model routing, and per-tenant token caps.',
      },
    ],
    capabilitiesHeading: 'AI SaaS Engineering Capabilities',
    capabilitiesLead:
      'Six production subsystems for reliable, auditable, and cost-controlled AI software.',
    capabilities: [
      {
        kicker: 'Retrieval',
        title: 'Permission-Aware Hybrid RAG',
        body: 'Combining lexical keyword search and semantic embeddings with strict tenant ACL pre-filtering, metadata citations, and clean document ingestion pipelines.',
      },
      {
        kicker: 'Tool Calling',
        title: 'Schema-Validated Agents & Guardrails',
        body: 'Typed input/output schemas, bounded retry loops, sandboxing for risky actions, and explicit approval checkpoints before mutating customer records.',
      },
      {
        kicker: 'Quality',
        title: 'Automated Evaluation Harnesses',
        body: 'Versioned golden test datasets measuring citation accuracy, refusal behavior, schema compliance, and latency before any prompt or model change ships.',
      },
      {
        kicker: 'Economics',
        title: 'Token Metering & Tiered Model Routing',
        body: 'Routing classification or extraction tasks to smaller fast models while reserving frontier models for complex synthesis, tracked per workspace.',
      },
      {
        kicker: 'UX',
        title: 'Streaming Interfaces & Grounded Citations',
        body: 'Server-Sent Events streaming, inline source previews, transparent loading states, and graceful fallback UX when upstream model providers throttle.',
      },
      {
        kicker: 'Governance',
        title: 'PII Redaction & Prompt Audit Trails',
        body: 'Optional sensitive-field masking prior to external model calls, configurable retention policies, and traceable execution logs per request ID.',
      },
    ],
    methodology: [
      {
        title: 'Use-Case Triage & Threat Modeling',
        body: 'We verify where deterministic code beats an LLM, define acceptable error tolerances, and document data privacy boundaries in an Architecture RFC.',
      },
      {
        title: 'Ingestion, ACL & Eval Baseline First',
        body: 'Before polishing chat UI, we build the document chunking pipeline, tenant permission filter, and baseline evaluation dataset.',
      },
      {
        title: 'Guardrailed Orchestration & Streaming UX',
        body: 'Model calls, structured outputs, fallback providers, and citation UIs are wired together with strict timeout and token-budget controls.',
      },
      {
        title: 'Regression Monitoring & Clean Handover',
        body: 'Every prompt template, eval script, and telemetry dashboard is versioned in your repository so your team iterates safely after launch.',
      },
    ],
    techStack: [
      {
        layer: 'Retrieval & Indexing',
        tools: 'PostgreSQL pgvector, Hybrid BM25 + Vector Search, ACL Filters',
        rationale: 'Keeping vector indexes co-located with relational tenant permissions prevents stale authorization drift.',
      },
      {
        layer: 'Orchestration & APIs',
        tools: 'Node.js ESM, TypeScript, JSON Schema Validation, SSE Streaming',
        rationale: 'Lightweight, inspectable orchestration without opaque framework magic or hidden prompt mutations.',
      },
      {
        layer: 'Model & Eval Layer',
        tools: 'Multi-Provider Model Adapters, Golden Eval Suites, Token Meters',
        rationale: 'Zero single-provider lock-in with repeatable quality benchmarks across model upgrades.',
      },
      {
        layer: 'Observability & Security',
        tools: 'OpenTelemetry Spans, PII Scrubbing, Per-Tenant Rate Limits',
        rationale: 'Full visibility into latency, cost per action, and privacy compliance.',
      },
    ],
    planning: {
      window: '4 to 8 weeks for a guardrailed RAG or AI workflow module; 8 to 14 weeks for a full AI-native SaaS product',
      engagementModels: 'Scoped AI Capability Sprint or Dedicated AI + Full-Stack Product Pod',
      scopeDrivers: [
        'Heterogeneity of ingested documents (clean markdown vs. multi-column PDFs, spreadsheets, or scanned records).',
        'Complexity of multi-step tool calling and human-in-the-loop approval workflows.',
        'Strictness of data residency, zero-retention provider agreements, and PII redaction rules.',
        'Whether surrounding multi-tenant SaaS auth, billing, and UI already exist.',
      ],
    },
    faqHeading: 'AI SaaS Development FAQs',
    faqs: [
      {
        question: 'How do you stop an AI assistant from leaking another customer’s documents?',
        answer:
          'We enforce tenant and role access filters directly inside the retrieval query before any chunks are scored or passed into the model prompt, backed by automated cross-tenant tests.',
      },
      {
        question: 'Are we locked into a single LLM vendor if we build with dot and sphere?',
        answer:
          'No. We abstract model invocation behind clean provider adapters and structured JSON schemas so you can swap or route across models based on cost, latency, or accuracy.',
      },
      {
        question: 'How do you verify AI feature accuracy before shipping changes?',
        answer:
          'We build versioned evaluation harnesses containing representative queries, edge cases, and adversarial prompts so every prompt or retrieval change is scored before deployment.',
      },
      {
        question: 'Can you integrate AI workflows into our existing SaaS application?',
        answer:
          'Yes. We frequently build isolated AI microservices or typed API endpoints that plug directly into your existing authentication, database permissions, and billing entitlements.',
      },
    ],
    relatedServices: [
      { url: '/services/saas-development', label: 'SaaS Development' },
      { url: '/services/api-development', label: 'API Development' },
      { url: '/services/saas-mvp-development', label: 'SaaS MVP Development' },
    ],
    relatedIndustries: [
      { url: '/industries/healthcare', label: 'Healthcare Workflows' },
      { url: '/industries/fintech', label: 'Fintech Operations' },
      { url: '/industries/education', label: 'EdTech Learning' },
    ],
    ctaBandHeading: 'Building an AI Feature That Must Hold Up in Production?',
    ctaBandBody:
      'Discuss your retrieval constraints, evaluation goals, and model governance needs directly with dot and sphere engineers.',
    markdownSummary: `# AI SaaS Development Services — dot and sphere

Applied AI SaaS development featuring permission-aware hybrid RAG, schema-validated tool calling, automated evaluation harnesses, and per-tenant token governance.

- **Indicative Planning Window:** 4-8 weeks (guardrailed RAG/workflow module) or 8-14 weeks (full AI-native SaaS), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 6. /services/api-development
  {
    route: '/services/api-development',
    outputFile: 'services/api-development.html',
    crumbLabel: 'API Development',
    title: 'API Development & Integration Services | dot and sphere',
    description:
      'Typed REST and GraphQL API development, OAuth 2.1 security, idempotent webhooks, OpenAPI 3.1 contracts, and resilient ERP or payment synchronization.',
    kicker: 'SERVICE • API DEVELOPMENT & INTEGRATION',
    h1: 'API Development, Webhooks & Enterprise Integration.',
    serviceSchemaName: 'API Development and Integration Services',
    serviceType: 'API Development',
    heroLead:
      'dot and sphere engineers contract-first REST and GraphQL APIs, zero-trust OAuth 2.1 gateways, idempotent webhook workers, and reliable third-party ERP, CRM, and payment integrations.',
    primaryCta: 'Architect Your API Layer',
    image: {
      name: 'security',
      fallbackExt: 'jpg',
      width: 800,
      height: 800,
      alt: 'Zero-trust API gateway and cryptographic contract verification illustration',
    },
    overviewHeading: 'Contract-First APIs Built for Reliability Under Retries & Scale',
    overviewP1:
      'Unreliable integrations rarely break on the happy path—they break when a third-party webhook fires twice, an ERP rate-limits a bulk sync halfway through a batch, or an undocumented payload change silently corrupts downstream billing records.',
    overviewP2:
      'We build API platforms and integration layers with explicit OpenAPI 3.1 or GraphQL contracts, strict runtime payload validation, scoped API credentials, and durable dead-letter retry queues. Both human developers and automated AI agents can inspect, authenticate, and integrate against predictable endpoints from day one.',
    targetCustomers: [
      'B2B SaaS companies launching public developer APIs, scoped API keys, and outbound webhooks.',
      'Enterprises synchronizing core databases with ERPs, CRMs, logistics carriers, or payment gateways.',
      'Engineering teams unifying fragmented internal services behind an authenticated API gateway.',
      'Platform owners adding machine-readable OpenAPI 3.1 catalogs and rate-limited edge endpoints.',
    ],
    problemsHeading: 'Integration & Gateway Failures We Prevent',
    problemsLead:
      'Every network call can fail, time out, or arrive out of order—our APIs are engineered assuming it will.',
    problems: [
      {
        title: 'Duplicate Mutations From Webhook Retries',
        body: 'Payment and logistics providers routinely retry webhook deliveries on slow responses. We enforce cryptographic signature checks, persistent idempotency keys, and fast queue handoff.',
      },
      {
        title: 'Undocumented Endpoints & Breaking Schema Drift',
        body: 'Hand-written docs fall out of sync with production code immediately. We derive validation schemas and OpenAPI 3.1 specs cleanly alongside typed endpoints and deterministic error envelopes.',
      },
      {
        title: 'Over-Privileged Keys & Missing Rate Limits',
        body: 'Sharing global admin tokens across partners creates huge blast radii. We implement scoped OAuth 2.1 / API tokens, per-tenant sliding-window rate limits, and clean revocation controls.',
      },
    ],
    capabilitiesHeading: 'API & Integration Engineering Capabilities',
    capabilitiesLead:
      'Resilient interfaces connecting your product, partners, and internal systems.',
    capabilities: [
      {
        kicker: 'Contracts',
        title: 'OpenAPI 3.1 & Typed GraphQL Design',
        body: 'Versioned endpoints, strict request/response schema validation, cursor pagination, and consistent machine-readable error codes.',
      },
      {
        kicker: 'Webhooks',
        title: 'Idempotent Inbound & Outbound Webhooks',
        body: 'HMAC signature verification, replay-window protection, exponential backoff retries, and operator-visible dead-letter queues.',
      },
      {
        kicker: 'Security',
        title: 'OAuth 2.1, Scoped Keys & Rate Limiting',
        body: 'Hashed API credentials, fine-grained permission scopes, IP/tenant throttling, and immutable audit trails for every privileged call.',
      },
      {
        kicker: 'Synchronization',
        title: 'ERP, CRM & Payment Connectors',
        body: 'Fault-tolerant sync workers bridging your platform with accounting, inventory, identity, and payment systems with reconciliation reports.',
      },
      {
        kicker: 'Developer UX',
        title: 'Developer Portals & Machine Discovery',
        body: 'Clear endpoint references, executable request examples, RFC 9727 api-catalog manifests, and agent-friendly Markdown summaries.',
      },
      {
        kicker: 'Telemetry',
        title: 'Correlation IDs & Latency Budgets',
        body: 'End-to-end request ID propagation across gateways and background workers so support teams trace any failed integration in seconds.',
      },
    ],
    methodology: [
      {
        title: 'Contract & Failure-Mode Specification',
        body: 'We author OpenAPI 3.1 schemas, error code catalogs, and idempotency rules in a written Architecture RFC before writing integration workers.',
      },
      {
        title: 'Gateway, Auth & Validation Layer',
        body: 'Authentication middleware, permission scopes, rate limits, and payload validators are implemented and tested against malformed inputs first.',
      },
      {
        title: 'Fault-Injected Integration Testing',
        body: 'We test duplicate webhooks, upstream 429 rate limits, timeouts, and partial batch failures locally and in staging before production cutover.',
      },
      {
        title: 'Documentation & Clean Handover',
        body: 'Your engineering team receives live OpenAPI specifications, Postman/cURL fixtures, operational runbooks, and full repository ownership.',
      },
    ],
    techStack: [
      {
        layer: 'API Runtime & Contracts',
        tools: 'Node.js ESM, TypeScript, OpenAPI 3.1, GraphQL, JSON Schema',
        rationale: 'Predictable runtime validation and self-documenting interface definitions.',
      },
      {
        layer: 'Queuing & Idempotency',
        tools: 'PostgreSQL Idempotency Ledgers, Redis Queues, Dead-Letter Workers',
        rationale: 'Zero lost events and safe replayability when downstream vendors experience outages.',
      },
      {
        layer: 'Auth & Edge Protection',
        tools: 'OAuth 2.1, HMAC Signatures, Sliding-Window Rate Limiters',
        rationale: 'Defense-in-depth protection against replay attacks, brute-force abuse, and noisy partners.',
      },
      {
        layer: 'Observability',
        tools: 'OpenTelemetry, Structured JSON Logs, Request Correlation IDs',
        rationale: 'Instant visibility into upstream vendor latency and error spikes.',
      },
    ],
    planning: {
      window: '3 to 7 weeks for a typed API gateway and webhook worker layer; 6 to 10 weeks for multi-system ERP or payment sync',
      engagementModels: 'Scoped Integration SOW or Dedicated Backend/API Pod',
      scopeDrivers: [
        'Number of external third-party APIs and quality of their sandbox environments and documentation.',
        'Bi-directional conflict resolution rules and historical backfill volume.',
        'Public developer portal requirements (self-serve key rotation, webhook test UI, usage logs).',
        'Regulatory or financial reconciliation precision requirements.',
      ],
    },
    faqHeading: 'API Development & Integration FAQs',
    faqs: [
      {
        question: 'How do you handle duplicate or out-of-order third-party webhooks?',
        answer:
          'We verify cryptographic signatures, store unique event IDs in an idempotency table inside database transactions, and process mutations through ordered state machines so retries never duplicate records.',
      },
      {
        question: 'Should we choose REST with OpenAPI 3.1 or GraphQL for our platform?',
        answer:
          'We recommend REST with OpenAPI 3.1 for public partner APIs, webhooks, and cacheable resource endpoints, and reserve GraphQL for complex internal or multi-view frontend aggregation where schema federation adds clear value.',
      },
      {
        question: 'Can you document our APIs so both developers and AI agents can consume them?',
        answer:
          'Yes. We ship machine-readable OpenAPI 3.1 specs, structured error catalogs, and clean documentation pages aligned with our own documentation standards.',
      },
      {
        question: 'How do you test integrations when third-party vendor sandboxes are unreliable?',
        answer:
          'We build deterministic contract mocks that simulate vendor rate limits, timeouts, malformed payloads, and duplicate webhooks in CI alongside staging sandbox verification.',
      },
    ],
    relatedServices: [
      { url: '/services/saas-development', label: 'SaaS Development' },
      { url: '/services/custom-software-development', label: 'Custom Software' },
      { url: '/services/ai-saas-development', label: 'AI SaaS Development' },
    ],
    relatedIndustries: [
      { url: '/industries/fintech', label: 'Fintech & Payments' },
      { url: '/industries/ecommerce', label: 'E-Commerce Sync' },
      { url: '/industries/logistics', label: 'Logistics Telemetry' },
    ],
    ctaBandHeading: 'Need Bulletproof APIs or Enterprise System Sync?',
    ctaBandBody:
      'Send your integration targets and reliability constraints to dot and sphere engineers for a concrete API architecture review.',
    markdownSummary: `# API Development & Integration Services — dot and sphere

Contract-first REST and GraphQL APIs, OAuth 2.1 security, idempotent webhooks, OpenAPI 3.1 specs, and resilient ERP/CRM/payment synchronization.

- **Indicative Planning Window:** 3-7 weeks (gateway & webhooks) or 6-10 weeks (multi-system sync), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 7. /services/saas-ui-ux-design
  {
    route: '/services/saas-ui-ux-design',
    outputFile: 'services/saas-ui-ux-design.html',
    crumbLabel: 'SaaS UI/UX Design',
    title: 'SaaS UI/UX Design & Design Systems | dot and sphere Studio',
    description:
      'Conversion-focused SaaS UI/UX design covering multi-tenant onboarding, complex data workflows, WCAG-aware component tokens, and interactive prototyping.',
    kicker: 'SERVICE • SAAS UI/UX & DESIGN SYSTEMS',
    h1: 'SaaS UI/UX Design & Token-Driven Product Systems.',
    serviceSchemaName: 'SaaS UI/UX Design Services',
    serviceType: 'SaaS UI/UX Design',
    heroLead:
      'dot and sphere designs high-clarity SaaS interfaces, friction-free B2B onboarding flows, and production-ready CSS/component design systems engineered to convert and retain technical users.',
    primaryCta: 'Elevate Your SaaS UX',
    image: {
      name: 'hero-bg',
      fallbackExt: 'png',
      width: 1600,
      height: 900,
      alt: 'Architectural minimalist SaaS interface design system showcase with crisp monochrome grid geometry',
    },
    overviewHeading: 'Product Design Grounded in Real SaaS Constraints & Engineering Reality',
    overviewP1:
      'Generic Dribbble mockups look impressive in screenshots and fall apart the moment a real SaaS user hits an empty workspace, a 14-column permissions table, a long-running async import, or a 375px mobile viewport. When design lives divorced from engineering constraints, developers waste sprints guessing edge states and inconsistent components multiply.',
    overviewP2:
      'Our SaaS UI/UX design practice pairs product UX architecture directly with production design-token engineering. We design complete user flows—onboarding, empty/loading/error states, role-based settings, billing upgrades, and dense data workflows—and deliver reusable design tokens and semantic component specs that ship cleanly into React, Next.js, or vanilla HTML/CSS.',
    targetCustomers: [
      'B2B SaaS founders whose engineering-built UI confuses new trial users during onboarding.',
      'Product teams unifying fragmented screens under a coherent, accessible design system.',
      'Complex workflow platforms simplifying multi-step forms, permissions, and analytical tables.',
      'Teams preparing for enterprise sales where visual polish and accessibility build immediate trust.',
    ],
    problemsHeading: 'SaaS UX & Conversion Friction We Resolve',
    problemsLead:
      'Clear information hierarchy reduces support tickets, speeds onboarding, and increases trial-to-paid conversion.',
    problems: [
      {
        title: 'Abandoned Trials During Complex First-Run Setup',
        body: 'Dumping new signups into blank dashboards kills activation. We design progressive onboarding checklists, sensible sample states, and clear next-action cues.',
      },
      {
        title: 'Inconsistent Components & CSS Technical Debt',
        body: 'Every new feature inventing custom spacing, modals, and button styles slows delivery. We establish strict CSS custom-property tokens and documented component variants.',
      },
      {
        title: 'Missing Edge States & Unusable Mobile Tables',
        body: 'Designs that only show ideal data break under long names, permission denials, or narrow screens. We specify zero-data, error, loading, and mobile layouts explicitly.',
      },
    ],
    capabilitiesHeading: 'SaaS UI/UX Design Deliverables',
    capabilitiesLead:
      'End-to-end product design from information architecture through production-ready tokens.',
    capabilities: [
      {
        kicker: 'Activation',
        title: 'Onboarding & Conversion Flow Architecture',
        body: 'Friction-audited signup, workspace creation, team invitation, and first-value journeys engineered to move users smoothly to their first success.',
      },
      {
        kicker: 'Design System',
        title: 'Token-Driven Component Libraries',
        body: 'Typography scales, high-contrast color tokens, spacing grids, and state variants (hover, focus-visible, disabled, error) shared directly between design and code.',
      },
      {
        kicker: 'Data UX',
        title: 'Complex Tables, Filters & Admin Consoles',
        body: 'Ergonomic bulk actions, saved filter views, inline validation, and keyboard shortcuts tailored for power users spending hours in your product.',
      },
      {
        kicker: 'Accessibility',
        title: 'WCAG-Conscious Contrast & Focus Order',
        body: 'Verified text contrast ratios, crisp keyboard focus rings, logical tab navigation, and screen-reader-friendly form labels across every screen.',
      },
      {
        kicker: 'Prototyping',
        title: 'Interactive Clickable & Code Prototypes',
        body: 'Validate complex multi-step workflows with real users in interactive prototypes before full backend wiring begins.',
      },
      {
        kicker: 'Handoff',
        title: 'Production HTML/CSS & React Alignment',
        body: 'Zero translation loss: our designers and principal frontend engineers work together so delivered tokens match real browser rendering pixel for pixel.',
      },
    ],
    methodology: [
      {
        title: 'UX Audit & Information Architecture',
        body: 'We review existing screens or product specs, map user roles and core tasks, and simplify navigation before drawing visual components.',
      },
      {
        title: 'Wireframes & Edge-State Mapping',
        body: 'Key workflows are sketched with explicit loading, empty, permission-denied, and validation-error states so engineers never have to guess.',
      },
      {
        title: 'Design Token & Component Specification',
        body: 'We build the cohesive visual language, typography hierarchy, and interactive component states tested at both desktop and 375px mobile widths.',
      },
      {
        title: 'Engineering Pairing & QA Walkthrough',
        body: 'We verify implemented staging screens against design tokens, checking spacing, responsive collapse, and accessibility before release.',
      },
    ],
    techStack: [
      {
        layer: 'Design & Prototyping',
        tools: 'Interactive Wireframes, Token Specs, Browser Prototypes',
        rationale: 'Testing real typography, scroll behavior, and responsive grid collapse early in the browser.',
      },
      {
        layer: 'Token & Styling Layer',
        tools: 'CSS Custom Properties, Fluid Clamp Typography, Grid/Flexbox',
        rationale: 'Lightweight, zero-dependency design tokens usable across React, Next.js, or static HTML.',
      },
      {
        layer: 'Interactive Components',
        tools: 'TypeScript, React, Accessible Semantic HTML Primitives',
        rationale: 'Built-in keyboard ergonomics and predictable state handling across forms, drawers, and modals.',
      },
      {
        layer: 'Quality Checks',
        tools: 'WCAG Contrast Audits, Mobile Viewport & CLS Verification',
        rationale: 'Ensuring high visual polish aligns directly with Core Web Vitals and usability standards.',
      },
    ],
    planning: {
      window: '3 to 6 weeks for a design system and core user flows; 6 to 10 weeks for a full multi-role SaaS UX overhaul',
      engagementModels: 'Scoped UX/Design-System Sprint or Integrated Design + Frontend Pod',
      scopeDrivers: [
        'Number of distinct product modules, role views, and complex data-entry workflows.',
        'Whether deliverables end at interactive specs/tokens or include implemented React/CSS components.',
        'Depth of user-flow validation, multi-tenant onboarding redesign, and pricing/checkout UX.',
        'Inclusion of custom interactive 3D or specialized data-visualization components.',
      ],
    },
    faqHeading: 'SaaS UI/UX Design FAQs',
    faqs: [
      {
        question: 'Do you deliver static mockups only, or production-ready CSS and React components too?',
        answer:
          'We can deliver design tokens and specifications for your internal team or pair directly with our frontend engineers to ship production-ready CSS and React components.',
      },
      {
        question: 'Can you redesign our existing SaaS product incrementally without disrupting active users?',
        answer:
          'Yes. We design modular token systems and prioritize high-impact activation or daily-use screens first so your team ships UX upgrades incrementally.',
      },
      {
        question: 'How do you design for accessibility and complex enterprise tables?',
        answer:
          'We verify high-contrast text tokens, design explicit keyboard focus indicators, use semantic labels and status messages, and structure responsive tables that remain legible on smaller screens.',
      },
      {
        question: 'How does SaaS UI/UX design connect with conversion rate optimization?',
        answer:
          'Clear value hierarchy, trustworthy security cues, minimal form friction, and guided onboarding directly reduce signup abandonment and help prospects understand product value faster.',
      },
    ],
    relatedServices: [
      { url: '/services/web-application-development', label: 'Web Application Development' },
      { url: '/services/saas-mvp-development', label: 'SaaS MVP Development' },
      { url: '/services/saas-development', label: 'SaaS Development' },
    ],
    relatedIndustries: [
      { url: '/industries/fintech', label: 'Fintech UX' },
      { url: '/industries/healthcare', label: 'Clinical UX' },
      { url: '/industries/real-estate', label: 'PropTech Portals' },
    ],
    ctaBandHeading: 'Ready to Turn Complex SaaS Workflows Into Clear UX?',
    ctaBandBody:
      'Share your current product screens or MVP concept with dot and sphere to plan a focused UI/UX and design-system engagement.',
    markdownSummary: `# SaaS UI/UX Design & Design Systems — dot and sphere

Conversion-focused SaaS UI/UX design covering multi-tenant onboarding, complex data workflows, WCAG-aware component tokens, and engineering-aligned prototypes.

- **Indicative Planning Window:** 3-6 weeks (design system & core flows) or 6-10 weeks (full UX overhaul), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },
];

export const SERVICE_PAGES = SERVICE_SPECS.map(buildServicePage);
