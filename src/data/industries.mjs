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

const hubBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Industries', url: '/industries' },
];
const hubTitle = 'Industries We Serve | SaaS Engineering — dot and sphere';
const hubDesc =
  'Explore domain-specific SaaS and custom software architectures from dot and sphere for healthcare, fintech, education, commerce, real estate, and logistics.';

const INDUSTRIES_HUB_PAGE = {
  route: '/industries',
  outputFile: 'industries/index.html',
  title: hubTitle,
  description: hubDesc,
  robots: 'index, follow',
  ogType: 'website',
  ogImage: SITE_CONFIG.defaultOgImage,
  breadcrumbs: hubBreadcrumbs,
  h1: 'Industry-Specific SaaS & Custom Software Engineering.',
  schemas: [
    webPageSchema({
      url: '/industries',
      name: hubTitle,
      description: hubDesc,
      type: 'CollectionPage',
    }),
    breadcrumbSchema(hubBreadcrumbs),
  ],
  markdownSummary: `# Industries We Serve — dot and sphere

dot and sphere engineers domain-specific multi-tenant SaaS platforms and custom operational software across six core verticals:
- [Healthcare & Clinical Software](/industries/healthcare)
- [Fintech & Ledger Engineering](/industries/fintech)
- [EdTech & LMS SaaS](/industries/education)
- [E-Commerce & B2B Commerce](/industries/ecommerce)
- [Real Estate & PropTech](/industries/real-estate)
- [Logistics & Supply Chain](/industries/logistics)

Explore [Services](/services), [Solutions](/solutions), [Zero-Trust Security](/security), or [Contact Us](/contact).`,
  sitemapPriority: 0.85,
  sitemapChangefreq: 'monthly',
  lastmod: LASTMOD,
  mainHtml: `    <section class="page-hero">
      <div class="container page-hero-inner">
        ${renderBreadcrumbs(hubBreadcrumbs)}
        <div class="status-chip">
          <span class="pulse-dot"></span>
          <span class="mono">INDUSTRY VERTICALS • DOMAIN ARCHITECTURE</span>
        </div>
        <h1>Industry-Specific SaaS &amp; Custom Software Engineering.</h1>
        <p class="section-desc">
          Generic templates break when they meet clinical privacy rules, double-entry financial ledgers, high-concurrency checkout spikes, or real-time fleet telemetry. <strong>dot and sphere</strong> designs vertical SaaS platforms and custom systems tailored to domain realities.
        </p>
        <div class="hero-actions">
          <a href="/contact" class="btn btn-primary">Discuss Your Domain Scope →</a>
          <a href="/security" class="btn btn-secondary">Review Security Practices</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split-layout">
        <div>
          <div class="section-kicker">Domain-First Engineering</div>
          <h2 class="section-title" style="margin-bottom: 16px;">Why Vertical Architecture Decisions Matter</h2>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.7; margin-bottom: 16px;">
            Every industry carries non-negotiable engineering constraints. Healthcare platforms require strict patient-record isolation and immutable clinical audit trails. Fintech systems depend on idempotent webhook handling and zero-rounding-error ledgers. Logistics operators need resilient shipment telemetry even when warehouse or carrier connections drop intermittently.
          </p>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.7;">
            Our principal engineers map these domain invariants directly into PostgreSQL schemas, Row-Level Security boundaries, API contracts, and operational interfaces—designing compliance-ready engineering controls without misrepresenting third-party certifications.
          </p>
        </div>
        ${pictureMarkup({
          name: 'global',
          fallbackExt: 'jpg',
          width: 800,
          height: 800,
          alt: 'Global industry software engineering map connecting cloud, security, and telemetry systems',
        })}
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Six Core Sectors</div>
            <h2 class="section-title">Explore Vertical Architecture Guides</h2>
          </div>
          <p class="section-desc">
            Select an industry vertical to inspect domain challenges, security controls, workflow modules, and planning ranges.
          </p>
        </div>

        <div class="grid-3">
          <article class="card">
            <div class="section-kicker">01 // Clinical &amp; Digital Health</div>
            <h3>Healthcare &amp; Clinical Software</h3>
            <p>HIPAA-aligned architecture patterns with strict RBAC, encrypted patient records, immutable audit logs, and HL7 or FHIR API integration.</p>
            <div style="margin-top: 14px;">
              <a href="/industries/healthcare" class="btn btn-secondary btn-sm">Explore Healthcare →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">02 // Ledgers &amp; Payments</div>
            <h3>Fintech &amp; Financial Systems</h3>
            <p>Double-entry accounting ledgers, idempotent payment webhooks, reconciliation pipelines, and PCI-DSS scope minimization via tokenized flows.</p>
            <div style="margin-top: 14px;">
              <a href="/industries/fintech" class="btn btn-secondary btn-sm">Explore Fintech →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">03 // Learning Platforms</div>
            <h3>EdTech &amp; Multi-Tenant LMS</h3>
            <p>Cohort management, curriculum delivery, automated assessment engines, role-based portals, and low-bandwidth responsive performance.</p>
            <div style="margin-top: 14px;">
              <a href="/industries/education" class="btn btn-secondary btn-sm">Explore EdTech →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">04 // Headless &amp; B2B Trade</div>
            <h3>E-Commerce &amp; Order Platforms</h3>
            <p>Custom storefronts, B2B wholesale portals, real-time multi-warehouse inventory synchronization, checkout APIs, and ERP order orchestration.</p>
            <div style="margin-top: 14px;">
              <a href="/industries/ecommerce" class="btn btn-secondary btn-sm">Explore E-Commerce →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">05 // PropTech &amp; Spatial UX</div>
            <h3>Real Estate &amp; PropTech SaaS</h3>
            <p>Lease lifecycle automation, tenant and owner portals, geospatial listing search, document workflows, and interactive 3D WebGL property views.</p>
            <div style="margin-top: 14px;">
              <a href="/industries/real-estate" class="btn btn-secondary btn-sm">Explore Real Estate →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">06 // Supply Chain &amp; Fleet</div>
            <h3>Logistics &amp; Fleet Telemetry</h3>
            <p>Event-driven shipment tracking, dispatch consoles, warehouse WMS integration, carrier webhooks, and operational exception dashboards.</p>
            <div style="margin-top: 14px;">
              <a href="/industries/logistics" class="btn btn-secondary btn-sm">Explore Logistics →</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container grid-2">
        <div class="card">
          <div class="section-kicker">Core Service Pairings</div>
          <h2>Engineering Tracks Across Every Vertical</h2>
          <p style="margin-bottom: 14px;">Industry architectures combine our dedicated SaaS, custom software, API, AI, and design capabilities.</p>
          <div class="tag-row">
            <a href="/services/saas-development" class="tag-pill">SaaS Development →</a>
            <a href="/services/custom-software-development" class="tag-pill">Custom Software →</a>
            <a href="/services/api-development" class="tag-pill">API &amp; Webhooks →</a>
            <a href="/services/ai-saas-development" class="tag-pill">AI SaaS →</a>
            <a href="/services/web-application-development" class="tag-pill">Web Applications →</a>
          </div>
        </div>

        <div class="card">
          <div class="section-kicker">Architecture &amp; Trust</div>
          <h2>Security, Stack &amp; Reference Blueprints</h2>
          <p style="margin-bottom: 14px;">Inspect how we design compliance-ready controls, select durable technologies, and verify engineering quality.</p>
          <div class="tag-row">
            <a href="/security" class="tag-pill">Zero-Trust Security →</a>
            <a href="/solutions" class="tag-pill">Architecture Solutions →</a>
            <a href="/technologies" class="tag-pill">Technology Stack →</a>
            <a href="/case-studies" class="tag-pill">Reference Blueprints →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="cta-band">
          <div>
            <h2>Building Vertical SaaS or Domain Software?</h2>
            <p>Share your regulatory context, integration requirements, and target launch timeline directly with dot and sphere engineers.</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <a href="/contact" class="btn btn-dark">Start Project Scoping →</a>
            <a href="/services" class="btn btn-secondary">Explore All Services</a>
          </div>
        </div>
      </div>
    </section>`,
};

function buildIndustryPage(spec) {
  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Industries', url: '/industries' },
    { name: spec.crumbLabel, url: spec.route },
  ];

  const challengeItems = spec.challenges
    .map(
      (item) => `<div class="pillar-item">
              <strong>${escapeHtml(item.title)}</strong>
              <p>${escapeHtml(item.body)}</p>
            </div>`
    )
    .join('\n            ');

  const moduleCards = spec.modules
    .map(
      (mod, idx) => `<article class="card">
            <div class="section-kicker">0${idx + 1} // ${escapeHtml(mod.kicker)}</div>
            <h3>${escapeHtml(mod.title)}</h3>
            <p>${escapeHtml(mod.body)}</p>
          </article>`
    )
    .join('\n          ');

  const complianceList = spec.complianceControls
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('\n              ');

  const serviceLinks = spec.recommendedServices
    .map(
      (link) => `<a href="${escapeHtml(link.url)}" class="tag-pill">${escapeHtml(link.label)} →</a>`
    )
    .join('\n            ');

  const siblingIndustries = spec.siblingIndustries
    .map(
      (link) => `<a href="${escapeHtml(link.url)}" class="tag-pill">${escapeHtml(link.label)} →</a>`
    )
    .join('\n            ');

  const faqHtml = spec.faqs
    .map(
      (faq) => `<details class="faq-item">
            <summary>${escapeHtml(faq.question)}</summary>
            <p>${escapeHtml(faq.answer)}</p>
          </details>`
    )
    .join('\n          ');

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
          <a href="/security" class="btn btn-secondary">Review Security Architecture</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split-layout">
        <div>
          <div class="section-kicker">Domain Engineering Context</div>
          <h2 class="section-title" style="margin-bottom: 16px;">${escapeHtml(spec.overviewHeading)}</h2>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.72; margin-bottom: 16px;">
            ${escapeHtml(spec.overviewP1)}
          </p>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.72;">
            ${escapeHtml(spec.overviewP2)}
          </p>
        </div>
        ${pictureMarkup(spec.image)}
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Domain Constraints &amp; Failure Modes</div>
            <h2 class="section-title">${escapeHtml(spec.challengesHeading)}</h2>
          </div>
          <p class="section-desc">${escapeHtml(spec.challengesLead)}</p>
        </div>
        <div class="pillar-list">
            ${challengeItems}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Core Workflow Modules</div>
            <h2 class="section-title">${escapeHtml(spec.modulesHeading)}</h2>
          </div>
          <p class="section-desc">${escapeHtml(spec.modulesLead)}</p>
        </div>
        <div class="grid-3">
          ${moduleCards}
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container split-layout">
        <div class="callout-dark">
          <div class="section-kicker">Security &amp; Governance</div>
          <h2>${escapeHtml(spec.complianceHeading)}</h2>
          <p>${escapeHtml(spec.complianceIntro)}</p>
          <ul class="check-list">
              ${complianceList}
          </ul>
          <p style="margin-top: 14px; font-size: 13.5px;">
            We engineer compliance-ready technical controls aligned with industry frameworks while distinguishing clearly between software architecture readiness and formal organizational audit certifications.
          </p>
        </div>

        <div class="card">
          <div class="section-kicker">Scoping &amp; Stack Pairing</div>
          <h2>General Engineering Planning Ranges</h2>
          <p style="margin-bottom: 12px;">
            <strong>Indicative timeline window:</strong> ${escapeHtml(spec.planningWindow)}.
          </p>
          <p style="margin-bottom: 14px;">
            ${escapeHtml(spec.planningNote)} All estimates are general engineering planning ranges subject to a written Architecture RFC scoping engagement.
          </p>
          <h3>Recommended Services &amp; Blueprints</h3>
          <div class="tag-row" style="margin-top: 12px;">
            ${serviceLinks}
            <a href="/technologies" class="tag-pill">Technology Stack →</a>
            <a href="/solutions" class="tag-pill">Solutions →</a>
            <a href="/case-studies" class="tag-pill">Reference Blueprints →</a>
          </div>
          <div style="margin-top: 20px;">
            <a href="/contact" class="btn btn-primary btn-sm">Request Scoping Consultation →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Vertical Engineering FAQs</div>
            <h2 class="section-title">${escapeHtml(spec.faqHeading)}</h2>
          </div>
          <p class="section-desc">
            Practical answers covering domain data models, integrations, and security boundaries.
          </p>
        </div>
        <div class="faq-grid">
          ${faqHtml}
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="card">
          <div class="section-kicker">Explore More Verticals</div>
          <h2>Related Industries &amp; Engineering Documentation</h2>
          <p style="margin-bottom: 14px;">Compare cross-industry patterns or inspect our engineering and API documentation directly.</p>
          <div class="tag-row">
            <a href="/industries" class="tag-pill">All Industries Hub →</a>
            ${siblingIndustries}
            <a href="/docs" class="tag-pill">Engineering Docs →</a>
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
            <a href="/industries" class="btn btn-secondary">Browse All Industries</a>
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
    sitemapPriority: 0.85,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml,
  };
}

const VERTICAL_SPECS = [
  // 1. /industries/healthcare
  {
    route: '/industries/healthcare',
    outputFile: 'industries/healthcare.html',
    crumbLabel: 'Healthcare',
    title: 'Healthcare SaaS & Clinical Software | dot and sphere',
    description:
      'HIPAA-aligned healthcare SaaS architecture with strict RBAC, encrypted patient records, immutable audit logs, and HL7 or FHIR API integration.',
    kicker: 'INDUSTRY • HEALTHCARE & CLINICAL SAAS',
    h1: 'Healthcare SaaS & Clinical Workflow Engineering.',
    serviceSchemaName: 'Healthcare SaaS and Clinical Software Engineering',
    serviceType: 'Healthcare Software Development',
    heroLead:
      'dot and sphere engineers healthcare SaaS platforms, patient portals, and clinical workflow systems built with HIPAA-aligned architecture controls, strict role-based boundaries, and interoperable EHR integrations.',
    primaryCta: 'Discuss Healthcare Software',
    image: {
      name: 'security',
      fallbackExt: 'jpg',
      width: 800,
      height: 800,
      alt: 'Zero-trust clinical data protection and encrypted patient workflow illustration',
    },
    overviewHeading: 'Engineering Clinical Software Where Privacy & Auditability Are Structural',
    overviewP1:
      'Healthcare software handles sensitive clinical notes, diagnostic histories, scheduling queues, and patient communications where accidental data exposure or missing audit context creates severe operational and regulatory risk. Off-the-shelf SaaS kits rarely enforce granular clinical role boundaries or clean separation between protected patient attributes and operational telemetry.',
    overviewP2:
      'We design healthcare SaaS and digital health applications with HIPAA-aligned technical safeguards engineered directly into the database and API layers. From multi-clinic workspace isolation and minimum-necessary data views to HL7 FHIR interoperability and immutable access audit logs, our principal engineers build software ready for clinical teams and security due diligence.',
    challengesHeading: 'Healthcare Software Risks We Engineer Out',
    challengesLead:
      'Clinical software must stay fast for care teams while enforcing strict boundaries around patient records.',
    challenges: [
      {
        title: 'Over-Broad Access to Patient Records Across Clinic Roles',
        body: 'Billing coordinators, front-desk staff, and treating clinicians require distinct data visibility. We implement granular RBAC and PostgreSQL Row-Level Security so endpoints enforce minimum-necessary clinical access.',
      },
      {
        title: 'Fragile EHR & Lab Data Synchronization',
        body: 'Inconsistent HL7 or FHIR resource mappings cause duplicate patient profiles and missed updates. We build schema-validated interoperability adapters with deterministic reconciliation and dead-letter review.',
      },
      {
        title: 'Incomplete Audit Trails & Sensitive Telemetry Leaks',
        body: 'Logging raw payloads can accidentally spill protected patient data into observability tools. We separate sanitized correlation IDs from immutable clinical access audit logs.',
      },
    ],
    modulesHeading: 'Core Healthcare Workflow Modules',
    modulesLead:
      'Modular clinical and operational capabilities tailored for digital health SaaS and multi-site clinics.',
    modules: [
      {
        kicker: 'Patient Portals',
        title: 'Intake, Scheduling & Consent Flows',
        body: 'Accessible digital intake forms, appointment scheduling, electronic consent versioning, and secure patient-clinician messaging portals.',
      },
      {
        kicker: 'Clinical Ops',
        title: 'Multi-Clinic Care Coordination Queues',
        body: 'Role-scoped clinical triage worklists, care-plan task tracking, and escalation notifications built for busy care teams.',
      },
      {
        kicker: 'Interoperability',
        title: 'HL7 & FHIR API Integration Layer',
        body: 'Typed FHIR resource ingestion, webhook verification, and clean mapping between external EHR systems and internal clinical models.',
      },
      {
        kicker: 'Identity',
        title: 'Clinic SSO, MFA & Break-Glass Policies',
        body: 'OIDC/SAML federation for hospital groups paired with explicit role checks and logged emergency-access workflows.',
      },
      {
        kicker: 'Auditability',
        title: 'Immutable Clinical Access Logs',
        body: 'Tamper-evident recording of patient chart reads, exports, and permission changes indexed by actor, clinic tenant, and timestamp.',
      },
      {
        kicker: 'Applied AI',
        title: 'Guardrailed Clinical Documentation Assist',
        body: 'Optional structured note summarization with mandatory clinician review gates, PII minimization, and zero unreviewed autonomous actions.',
      },
    ],
    complianceHeading: 'HIPAA-Aligned Architecture & Privacy Controls',
    complianceIntro:
      'We embed technical safeguards aligned with HIPAA, India DPDP Act, and GDPR privacy engineering principles directly into every healthcare build:',
    complianceControls: [
      'Encryption in transit via TLS and encryption at rest using KMS-managed keys.',
      'Clinic and workspace isolation via PostgreSQL Row-Level Security policies.',
      'Structured audit logging for patient record views, updates, and exports.',
      'Sanitized application logs preventing clinical data leaks into error trackers.',
      'Scoped API credentials, session timeouts, and automated CI secret scanning.',
    ],
    planningWindow: '10 to 18 weeks for a core clinical or healthcare SaaS platform; 6 to 10 weeks for a focused patient portal or FHIR integration module',
    planningNote:
      'Scope depends on EHR sandbox complexity, multi-clinic hierarchy depth, and audit reporting requirements.',
    recommendedServices: [
      { url: '/services/saas-development', label: 'SaaS Development' },
      { url: '/services/api-development', label: 'FHIR & API Integration' },
      { url: '/services/ai-saas-development', label: 'Guardrailed AI SaaS' },
    ],
    siblingIndustries: [
      { url: '/industries/fintech', label: 'Fintech' },
      { url: '/industries/education', label: 'EdTech' },
      { url: '/industries/logistics', label: 'Logistics' },
    ],
    faqHeading: 'Healthcare Software Engineering FAQs',
    faqs: [
      {
        question: 'Does dot and sphere claim HIPAA certification for client applications?',
        answer:
          'No. We build HIPAA-aligned software architectures—including encryption, RBAC, tenant isolation, and audit trails—while noting accurately that formal compliance attestation belongs to the operating organization and its cloud agreements.',
      },
      {
        question: 'Can you integrate with existing EHR systems using HL7 or FHIR APIs?',
        answer:
          'Yes. We design typed integration adapters for FHIR and HL7 payloads with validation, idempotent deduplication, and clean failure queues.',
      },
      {
        question: 'How do you prevent patient data from leaking into analytics or error logs?',
        answer:
          'We sanitize diagnostic telemetry at middleware boundaries so operational logs record correlation IDs and status codes rather than patient names or clinical notes.',
      },
      {
        question: 'Can multiple clinics or hospital groups share one SaaS platform securely?',
        answer:
          'Yes. We isolate every clinic organization using server-side RBAC paired with PostgreSQL Row-Level Security policies enforced at the database layer.',
      },
    ],
    ctaBandHeading: 'Architecting a Healthcare SaaS or Clinical Platform?',
    ctaBandBody:
      'Share your clinical workflow scope and EHR integration goals with dot and sphere engineers for a technical review.',
    markdownSummary: `# Healthcare SaaS & Clinical Software Engineering — dot and sphere

HIPAA-aligned healthcare SaaS architecture with strict RBAC, encrypted patient records, immutable clinical audit logs, and HL7/FHIR API integration.

- **Indicative Planning Window:** 6-10 weeks (portal/integration) or 10-18 weeks (core clinical SaaS), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 2. /industries/fintech
  {
    route: '/industries/fintech',
    outputFile: 'industries/fintech.html',
    crumbLabel: 'Fintech',
    title: 'Fintech SaaS & Ledger Engineering | dot and sphere Studio',
    description:
      'Idempotent fintech software development featuring double-entry ledgers, payment webhook reliability, reconciliation pipelines, and zero-trust security.',
    kicker: 'INDUSTRY • FINTECH & LEDGER SYSTEMS',
    h1: 'Fintech SaaS, Ledgers & Idempotent Financial Systems.',
    serviceSchemaName: 'Fintech SaaS and Financial Ledger Engineering',
    serviceType: 'Fintech Software Development',
    heroLead:
      'dot and sphere builds resilient fintech platforms, B2B billing engines, and internal treasury tools featuring double-entry ledgers, idempotent payment pipelines, and deterministic financial reconciliation.',
    primaryCta: 'Discuss Fintech Architecture',
    image: {
      name: 'analytics',
      fallbackExt: 'jpg',
      width: 800,
      height: 447,
      alt: 'Financial ledger telemetry and reconciliation pipeline dashboard visualization',
    },
    overviewHeading: 'Financial Software Where Every Cent & Retry Must Reconcile Exactly',
    overviewP1:
      'In fintech software, floating-point rounding drift, race conditions on concurrent balance updates, or duplicate payment webhooks turn into immediate financial discrepancies. Storing balances as mutable scalar columns without an immutable ledger history makes auditing and dispute resolution nearly impossible.',
    overviewP2:
      'We engineer financial applications around immutable double-entry ledger tables, integer minor-unit arithmetic, database-enforced idempotency keys, and automated daily reconciliation jobs. Whether you are launching a B2B treasury SaaS, a marketplace payout engine, or an embedded billing platform, our architecture keeps monetary state verifiable end to end.',
    challengesHeading: 'Fintech Engineering Failure Modes We Prevent',
    challengesLead:
      'Correctness under concurrency, retries, and partial upstream failures defines trustworthy financial software.',
    challenges: [
      {
        title: 'Double Charges & Race Conditions Under Concurrent Requests',
        body: 'Duplicate button clicks or retried payment webhooks can mutate balances twice. We pair transactional database locks with persistent idempotency keys and strict state-machine transitions.',
      },
      {
        title: 'Mutable Balance Columns Without Ledger Provenance',
        body: 'Overwriting an account balance hides how funds moved. We record balanced debit and credit journal entries in an append-only ledger so every balance is provably derivable.',
      },
      {
        title: 'Silent Drift Between Internal Records & Payment Gateways',
        body: 'Settlement delays, chargebacks, and gateway fees often desync internal state. Our scheduled reconciliation workers compare gateway settlement reports against internal ledger postings automatically.',
      },
    ],
    modulesHeading: 'Core Fintech & Financial Workflow Modules',
    modulesLead:
      'Verifiable monetary primitives paired with clean compliance-ready operational consoles.',
    modules: [
      {
        kicker: 'Accounting Core',
        title: 'Immutable Double-Entry Ledger Engine',
        body: 'Append-only journal postings using exact minor-unit integers, atomic multi-leg transfers, and automated trial-balance invariants.',
      },
      {
        kicker: 'Payments',
        title: 'Idempotent Payment & Payout Pipelines',
        body: 'Signature-verified payment gateway webhooks, retry-safe payout orchestration, split-settlement logic, and clear pending-to-settled states.',
      },
      {
        kicker: 'Reconciliation',
        title: 'Automated Statement & Settlement Sync',
        body: 'Scheduled ingestion of bank or processor settlement files with exception queues highlighting mismatches for finance operators.',
      },
      {
        kicker: 'Onboarding',
        title: 'KYC/KYB Workflow & Approval Routing',
        body: 'Structured document collection, vendor verification webhook handling, and multi-stage maker-checker approval consoles.',
      },
      {
        kicker: 'Billing',
        title: 'Usage Metering & Enterprise Invoicing',
        body: 'High-volume event aggregation, tiered pricing rules, credit memos, and tax-ready invoice generation for B2B financial SaaS.',
      },
      {
        kicker: 'Controls',
        title: 'Maker-Checker RBAC & Audit Logs',
        body: 'Separation of duties for sensitive payout approvals, OIDC/SAML authentication, and tamper-evident audit histories.',
      },
    ],
    complianceHeading: 'Security & PCI-DSS Scope Minimization',
    complianceIntro:
      'Our fintech architecture minimizes compliance blast radius while hardening every financial control boundary:',
    complianceControls: [
      'PCI-DSS scope minimization by keeping raw cardholder data tokenized with regulated payment processors.',
      'Append-only ledger entries and immutable audit logs for financial operations and role changes.',
      'Strict database isolation, encrypted credentials via KMS, and zero secrets in client bundles.',
      'Idempotency ledgers and cryptographic HMAC verification on every inbound financial webhook.',
      'Compliance-ready control architecture aligned with SOC 2 operational governance expectations.',
    ],
    planningWindow: '10 to 18 weeks for a core fintech SaaS or ledger platform; 4 to 8 weeks for an idempotent payment and reconciliation layer',
    planningNote:
      'Timelines scale with the number of banking or payment rail integrations, multi-currency rules, and KYC workflow complexity.',
    recommendedServices: [
      { url: '/services/api-development', label: 'Idempotent APIs & Webhooks' },
      { url: '/services/saas-development', label: 'Multi-Tenant SaaS' },
      { url: '/services/custom-software-development', label: 'Custom Financial Systems' },
    ],
    siblingIndustries: [
      { url: '/industries/ecommerce', label: 'E-Commerce' },
      { url: '/industries/healthcare', label: 'Healthcare' },
      { url: '/industries/real-estate', label: 'Real Estate' },
    ],
    faqHeading: 'Fintech Engineering FAQs',
    faqs: [
      {
        question: 'How do you prevent duplicate transactions when payment webhooks fire multiple times?',
        answer:
          'We verify webhook signatures, record unique gateway event IDs inside the same PostgreSQL transaction as ledger postings, and enforce strict idempotency keys across every state transition.',
      },
      {
        question: 'Why use an append-only double-entry ledger instead of updating a balance column?',
        answer:
          'An append-only double-entry ledger preserves complete financial provenance, prevents silent balance corruption, and makes automated reconciliation against bank or processor statements straightforward.',
      },
      {
        question: 'How do you handle PCI-DSS requirements in fintech web applications?',
        answer:
          'We minimize PCI-DSS scope by using tokenized elements from regulated payment providers so raw card numbers never touch your application servers or databases.',
      },
      {
        question: 'Can you build multi-currency wallets or automated payout reconciliation?',
        answer:
          'Yes. We model currency-scoped ledger accounts with explicit FX conversion records, minor-unit integer precision, and automated exception queues for unsettled items.',
      },
    ],
    ctaBandHeading: 'Building a Fintech Platform or Financial Ledger System?',
    ctaBandBody:
      'Discuss your payment rails, ledger invariants, and reconciliation architecture directly with dot and sphere principal engineers.',
    markdownSummary: `# Fintech SaaS & Ledger Engineering — dot and sphere

Idempotent fintech software featuring double-entry accounting ledgers, reliable payment webhooks, reconciliation pipelines, and zero-trust security controls.

- **Indicative Planning Window:** 4-8 weeks (payment/reconciliation module) or 10-18 weeks (core fintech platform), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 3. /industries/education
  {
    route: '/industries/education',
    outputFile: 'industries/education.html',
    crumbLabel: 'Education',
    title: 'EdTech & LMS SaaS Development | dot and sphere Studio',
    description:
      'Multi-tenant EdTech and LMS software engineering with cohort management, interactive assessments, role-based portals, and low-bandwidth performance.',
    kicker: 'INDUSTRY • EDTECH & LEARNING PLATFORMS',
    h1: 'EdTech Platforms & Multi-Tenant Learning Systems.',
    serviceSchemaName: 'EdTech and Multi-Tenant LMS SaaS Engineering',
    serviceType: 'EdTech Software Development',
    heroLead:
      'dot and sphere builds multi-tenant LMS platforms, cohort training portals, and interactive assessment applications designed for crisp accessibility and reliable low-bandwidth student experiences.',
    primaryCta: 'Discuss Your EdTech Platform',
    image: {
      name: 'mobile',
      fallbackExt: 'jpg',
      width: 800,
      height: 800,
      alt: 'Responsive multi-device EdTech and LMS learning portal interface',
    },
    overviewHeading: 'Learning Platforms Engineered for Cohorts, Content & Concurrent Exams',
    overviewP1:
      'EdTech products fail when rigid off-the-shelf LMS tools force awkward workarounds for live cohorts, practical assessments, institutional multi-tenancy, or regional bandwidth constraints. At the same time, peak events—like simultaneous exam submissions or cohort enrollment openings—can overwhelm unoptimized backends.',
    overviewP2:
      'We engineer custom EdTech SaaS platforms and institutional learning systems with clean tenant separation across schools or enterprise training clients, structured curriculum hierarchies, responsive student portals that stay lightweight on mobile networks, and reliable grading and progress telemetry.',
    challengesHeading: 'EdTech & LMS Bottlenecks We Solve',
    challengesLead:
      'Learning software succeeds when students experience zero friction and educators retain clear visibility.',
    challenges: [
      {
        title: 'Bloated Interfaces That Struggle on Mobile & Low Bandwidth',
        body: 'Heavy client bundles and uncompressed media lock out learners on constrained connections. We optimize payloads, stream media progressively, and keep core curriculum routes fast.',
      },
      {
        title: 'Rigid Single-School Data Models',
        body: 'B2B EdTech platforms quickly need isolated portals per university or corporate client. We implement multi-tenant workspaces with custom branding, SSO, and institution-scoped role permissions.',
      },
      {
        title: 'Concurrent Assessment Submission Spikes',
        body: 'Timed quizzes and cohort deadlines create sudden write bursts. We buffer submissions through resilient APIs and queues so student work is never lost under load.',
      },
    ],
    modulesHeading: 'Core EdTech & LMS Workflow Modules',
    modulesLead:
      'Flexible learning architecture tailored for academies, corporate training, and EdTech SaaS.',
    modules: [
      {
        kicker: 'Curriculum',
        title: 'Structured Course & Module Authoring',
        body: 'Versioned curriculum trees supporting lessons, cohorts, prerequisites, downloadable resources, and drip-release schedules.',
      },
      {
        kicker: 'Cohorts',
        title: 'Enrollment, Attendance & Mentor Portals',
        body: 'Role-distinct dashboards for instructors, teaching assistants, enterprise admins, and learners with clear cohort pacing.',
      },
      {
        kicker: 'Assessments',
        title: 'Quizzes, Rubrics & Completion Tracking',
        body: 'Auto-saved student responses, rubric-driven instructor grading queues, certification rules, and verifiable completion records.',
      },
      {
        kicker: 'Multi-Tenancy',
        title: 'Institutional Workspaces & SSO',
        body: 'Dedicated tenant boundaries for B2B training buyers with OIDC/SAML login, seat licensing, and organization analytics.',
      },
      {
        kicker: 'Applied AI',
        title: 'Curriculum-Grounded Study Copilots',
        body: 'Optional RAG assistants strictly scoped to approved course materials with clear citations and educator guardrails.',
      },
      {
        kicker: 'Monetization',
        title: 'Cohort Checkout & Seat Subscriptions',
        body: 'Individual course purchases, recurring memberships, and bulk B2B seat licensing integrated cleanly with payment webhooks.',
      },
    ],
    complianceHeading: 'Student Data Privacy & Accessibility Controls',
    complianceIntro:
      'We build EdTech platforms with privacy-conscious engineering and inclusive usability from the ground up:',
    complianceControls: [
      'Strict tenant and role boundaries separating student submissions from other cohorts or institutions.',
      'Data minimization, clear retention controls, and consent workflows aligned with India DPDP and GDPR.',
      'Semantic HTML, keyboard navigation, and accessible color contrast across lessons and quizzes.',
      'Lightweight asset optimization and server-rendered pages for reliable mobile performance.',
    ],
    planningWindow: '8 to 14 weeks for a custom multi-tenant LMS or EdTech SaaS; 4 to 8 weeks for an interactive assessment or student portal module',
    planningNote:
      'Scope varies with live video/streaming integrations, custom grading engines, and B2B institutional SSO requirements.',
    recommendedServices: [
      { url: '/services/web-application-development', label: 'Web Applications' },
      { url: '/services/saas-development', label: 'Multi-Tenant SaaS' },
      { url: '/services/saas-ui-ux-design', label: 'EdTech UI/UX Design' },
    ],
    siblingIndustries: [
      { url: '/industries/healthcare', label: 'Healthcare' },
      { url: '/industries/ecommerce', label: 'E-Commerce' },
      { url: '/industries/real-estate', label: 'Real Estate' },
    ],
    faqHeading: 'EdTech & LMS Engineering FAQs',
    faqs: [
      {
        question: 'Can one LMS platform serve multiple corporate clients or schools securely?',
        answer:
          'Yes. We build multi-tenant workspaces using PostgreSQL Row-Level Security and role-based permissions so each institution sees only its own learners, courses, and reports.',
      },
      {
        question: 'How do you keep student portals responsive on slower mobile networks?',
        answer:
          'We minimize client-side JavaScript, serve AVIF and WebP images with explicit dimensions, pre-render critical views, and avoid blocking asset waterfalls.',
      },
      {
        question: 'Can you integrate AI tutoring without letting the model invent off-curriculum answers?',
        answer:
          'Yes. We scope retrieval strictly to verified course materials via permission-aware RAG and validate outputs against curriculum guardrails.',
      },
      {
        question: 'Do we own the LMS codebase instead of paying per-learner platform lock-in fees?',
        answer:
          'Yes. Every custom EdTech platform we build ships into your repositories with 100 percent intellectual property ownership and zero per-seat vendor tax from dot and sphere.',
      },
    ],
    ctaBandHeading: 'Building a Custom EdTech Platform or Multi-Tenant LMS?',
    ctaBandBody:
      'Share your curriculum model, student experience goals, and B2B licensing needs with dot and sphere engineers.',
    markdownSummary: `# EdTech & LMS SaaS Development — dot and sphere

Multi-tenant EdTech and LMS platforms with cohort management, interactive assessments, role-based portals, and low-bandwidth responsive performance.

- **Indicative Planning Window:** 4-8 weeks (portal/assessment module) or 8-14 weeks (full multi-tenant LMS), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 4. /industries/ecommerce
  {
    route: '/industries/ecommerce',
    outputFile: 'industries/ecommerce.html',
    crumbLabel: 'E-Commerce',
    title: 'E-Commerce & B2B Commerce Software | dot and sphere',
    description:
      'Custom e-commerce and headless B2B SaaS engineering for real-time inventory sync, multi-warehouse fulfillment, checkout APIs, and order telemetry.',
    kicker: 'INDUSTRY • E-COMMERCE & B2B COMMERCE',
    h1: 'E-Commerce & B2B Commerce Platform Engineering.',
    serviceSchemaName: 'E-Commerce and B2B Commerce Software Engineering',
    serviceType: 'E-Commerce Software Development',
    heroLead:
      'dot and sphere engineers custom e-commerce applications, B2B wholesale ordering portals, and multi-warehouse inventory synchronization engines built for fast checkout and clean ERP integration.',
    primaryCta: 'Discuss Commerce Engineering',
    image: {
      name: 'cloud',
      fallbackExt: 'jpg',
      width: 800,
      height: 598,
      alt: 'Headless e-commerce order management and multi-warehouse inventory cloud architecture',
    },
    overviewHeading: 'Commerce Infrastructure Beyond Cookie-Cutter Storefront Templates',
    overviewP1:
      'Growing B2B wholesalers and specialized ecommerce brands quickly outgrow generic storefront plugins. Contract-specific customer pricing, multi-warehouse stock reservations, split shipments, high-SKU catalog filtering, and real-time ERP order sync turn fragile plugin chains into constant maintenance fires.',
    overviewP2:
      'We build custom headless e-commerce systems and commercial SaaS tools where catalog indexing, atomic inventory reservations, idempotent checkout APIs, and fulfillment telemetry work as one coherent architecture. Shoppers experience sub-second catalog browsing and Core Web Vitals speed, while operations teams gain exact order traceability.',
    challengesHeading: 'E-Commerce Engineering Problems We Eliminate',
    challengesLead:
      'Preventing overselling, checkout drop-offs, and ERP sync drift keeps revenue flowing cleanly.',
    challenges: [
      {
        title: 'Overselling & Stale Multi-Warehouse Inventory',
        body: 'Caching stock counts naively or syncing via slow nightly CSVs leads to canceled orders. We implement atomic inventory reservation transactions and event-driven warehouse updates.',
      },
      {
        title: 'Slow Plugin-Heavy Catalogs & High Checkout Latency',
        body: 'Dozens of third-party scripts cripple mobile conversion and Core Web Vitals. We build lean edge-cached storefronts and crisp checkout flows with minimal JS overhead.',
      },
      {
        title: 'Broken Order State Across Payment, ERP & Fulfillment',
        body: 'Partial captures, returns, and split warehouse shipments frequently desync accounting tools. Our idempotent order state machines reconcile every transition cleanly.',
      },
    ],
    modulesHeading: 'Core E-Commerce & OMS Workflow Modules',
    modulesLead:
      'Composable commerce capabilities engineered for B2B wholesale, D2C scale, and multi-vendor SaaS.',
    modules: [
      {
        kicker: 'Catalog & Search',
        title: 'High-SKU Catalog & Faceted Discovery',
        body: 'Fast attribute filtering, contract-specific B2B price books, tiered volume discounts, and clean canonical URL architecture.',
      },
      {
        kicker: 'Inventory',
        title: 'Multi-Warehouse Stock & Allocation',
        body: 'Real-time stock visibility across fulfillment nodes with transactional cart holds, safety buffers, and backorder rules.',
      },
      {
        kicker: 'Checkout',
        title: 'Idempotent Checkout & Payment APIs',
        body: 'Low-latency checkout endpoints, tokenized payment integrations, purchase-order approvals, and tax/shipping calculation hooks.',
      },
      {
        kicker: 'Fulfillment',
        title: 'Order Management & Split Shipments',
        body: 'Deterministic order lifecycle tracking from capture through pick-pack-ship, partial refunds, and RMA returns workflows.',
      },
      {
        kicker: 'Integrations',
        title: 'ERP, WMS & Accounting Connectors',
        body: 'Reliable webhook and queue-backed synchronization with accounting ledgers, third-party logistics, and supplier feeds.',
      },
      {
        kicker: 'Portals',
        title: 'B2B Buyer & Account Self-Service',
        body: 'Quick-reorder CSV/SKU pads, saved quote requests, net-terms credit tracking, and team buyer role permissions.',
      },
    ],
    complianceHeading: 'Checkout Security & Reliability Controls',
    complianceIntro:
      'Commerce platforms handle customer accounts, pricing integrity, and payment flows requiring disciplined protection:',
    complianceControls: [
      'PCI-DSS scope minimization via tokenized payment processor elements—never storing raw card data.',
      'Server-side price, discount, and tax recalculation preventing client-side cart tampering.',
      'Idempotent checkout and webhook workers eliminating duplicate order creation under retries.',
      'Rate-limited authentication and checkout endpoints with strict CSP and secure cookies.',
    ],
    planningWindow: '8 to 14 weeks for a custom B2B commerce portal or headless storefront; 4 to 8 weeks for an OMS and inventory sync engine',
    planningNote:
      'Scope depends on ERP integration count, custom B2B pricing rules, and catalog migration complexity.',
    recommendedServices: [
      { url: '/services/web-application-development', label: 'Web Applications' },
      { url: '/services/api-development', label: 'OMS & ERP APIs' },
      { url: '/services/custom-software-development', label: 'Custom Commerce Systems' },
    ],
    siblingIndustries: [
      { url: '/industries/logistics', label: 'Logistics' },
      { url: '/industries/fintech', label: 'Fintech' },
      { url: '/industries/real-estate', label: 'Real Estate' },
    ],
    faqHeading: 'E-Commerce Engineering FAQs',
    faqs: [
      {
        question: 'How do you prevent overselling when multiple buyers check out simultaneously?',
        answer:
          'We allocate inventory inside atomic PostgreSQL transactions with explicit row locking and short-lived checkout reservation records before confirming order capture.',
      },
      {
        question: 'Can you integrate a custom storefront or B2B portal with our existing ERP?',
        answer:
          'Yes. We build queue-backed ERP connectors with idempotent retries, payload validation, and reconciliation alerts so catalog, stock, and order states stay synchronized.',
      },
      {
        question: 'Why build custom commerce software instead of relying purely on storefront plugins?',
        answer:
          'Custom architecture eliminates plugin conflicts, enforces complex B2B contract pricing or multi-warehouse rules cleanly, and keeps Core Web Vitals fast on mobile.',
      },
      {
        question: 'How is payment security handled during checkout?',
        answer:
          'We keep sensitive card entry inside tokenized payment gateway components to minimize PCI-DSS scope while verifying webhook signatures and order totals strictly on the server.',
      },
    ],
    ctaBandHeading: 'Scaling Beyond Generic E-Commerce Plugins?',
    ctaBandBody:
      'Share your catalog size, warehouse sync challenges, and B2B ordering requirements with dot and sphere engineers.',
    markdownSummary: `# E-Commerce & B2B Commerce Software — dot and sphere

Custom e-commerce and headless B2B SaaS engineering for real-time inventory sync, multi-warehouse fulfillment, idempotent checkout APIs, and ERP order telemetry.

- **Indicative Planning Window:** 4-8 weeks (OMS/inventory sync) or 8-14 weeks (custom commerce platform), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 5. /industries/real-estate
  {
    route: '/industries/real-estate',
    outputFile: 'industries/real-estate.html',
    crumbLabel: 'Real Estate',
    title: 'Real Estate & PropTech SaaS Development | dot and sphere',
    description:
      'PropTech SaaS engineering for property portfolios, lease lifecycle automation, tenant portals, geospatial search, and interactive 3D visualizations.',
    kicker: 'INDUSTRY • REAL ESTATE & PROPTECH SAAS',
    h1: 'Real Estate & PropTech SaaS Platform Engineering.',
    serviceSchemaName: 'Real Estate and PropTech SaaS Development',
    serviceType: 'PropTech Software Development',
    heroLead:
      'dot and sphere builds PropTech SaaS platforms, property operations portals, lease automation systems, and interactive 3D WebGL property experiences with crisp geospatial search and multi-portfolio isolation.',
    primaryCta: 'Discuss PropTech Scope',
    image: {
      name: 'hero-bg',
      fallbackExt: 'png',
      width: 1600,
      height: 900,
      alt: 'Architectural 3D spatial grid and PropTech portfolio platform concept',
    },
    overviewHeading: 'PropTech Software Uniting Lease Operations, Search & Spatial UX',
    overviewP1:
      'Real estate and PropTech teams juggle complex multi-party relationships—property owners, asset managers, brokers, tenants, and maintenance vendors—often trapped across disconnected spreadsheets, static listing PDFs, and legacy accounting tools.',
    overviewP2:
      'We engineer modern real estate SaaS products and custom portfolio platforms that unify geospatial listing discovery, lease lifecycle automation, role-scoped tenant and owner portals, and interactive 3D WebGL building or floorplan visualizations. Every property portfolio stays strictly isolated with clear audit histories and clean financial export hooks.',
    challengesHeading: 'PropTech & Real Estate Software Challenges We Solve',
    challengesLead:
      'Connecting high-craft buyer/tenant experiences with accurate portfolio and lease state machines.',
    challenges: [
      {
        title: 'Fragmented Lease Dates, Renewals & Escalation Rules',
        body: 'Manual spreadsheet tracking leads to missed renewal notices and billing errors. We model lease terms, rent escalations, and notice windows as deterministic state machines.',
      },
      {
        title: 'Sluggish Geospatial & Multi-Filter Listing Search',
        body: 'Unindexed map bounding-box queries stall property portals under traffic. We pair spatial indexing with fast faceted filtering and edge-cached listing media.',
      },
      {
        title: 'Complex Multi-Party Access Across Owners, Brokers & Tenants',
        body: 'Property managers need clean boundaries so owners see portfolio financials while tenants see only their lease, invoices, and maintenance tickets.',
      },
    ],
    modulesHeading: 'Core PropTech & Real Estate Modules',
    modulesLead:
      'End-to-end digital capabilities for commercial real estate, residential portfolios, and PropTech SaaS.',
    modules: [
      {
        kicker: 'Listings & Search',
        title: 'Geospatial Discovery & Faceted Portals',
        body: 'Interactive map bounds, polygon filtering, unit availability tracking, and SEO-friendly property detail routes.',
      },
      {
        kicker: '3D Spatial UX',
        title: 'Interactive WebGL Property Showcases',
        body: 'Browser-native Three.js unit explorers and architectural visualizations with accessible fallbacks and smooth frame budgets.',
      },
      {
        kicker: 'Lease Engine',
        title: 'Lease Lifecycle & Document Workflows',
        body: 'Automated renewal reminders, versioned lease agreements, security-deposit tracking, and e-signature webhook integration.',
      },
      {
        kicker: 'Portals',
        title: 'Tenant, Owner & Maintenance Portals',
        body: 'Self-serve maintenance ticketing, vendor dispatch tracking, rent schedule visibility, and owner distribution statements.',
      },
      {
        kicker: 'Multi-Tenancy',
        title: 'Portfolio & Brokerage Workspace Isolation',
        body: 'Multi-agency and multi-fund isolation via PostgreSQL RLS with custom roles for asset managers, agents, and accountants.',
      },
      {
        kicker: 'Integrations',
        title: 'MLS/Feed Sync & Accounting Connectors',
        body: 'Scheduled property feed ingestion, duplicate listing detection, and automated export sync with accounting systems.',
      },
    ],
    complianceHeading: 'Data Isolation & Privacy Governance for PropTech',
    complianceIntro:
      'Real estate platforms process sensitive identity documents, lease contracts, and financial schedules:',
    complianceControls: [
      'Portfolio-level isolation via PostgreSQL Row-Level Security and strict RBAC.',
      'Encrypted storage and signed short-lived URLs for lease PDFs and tenant identity files.',
      'Immutable audit logs tracking rent schedule edits, lease approvals, and document downloads.',
      'Consent-gated privacy controls aligned with India DPDP Act and GDPR requirements.',
    ],
    planningWindow: '8 to 14 weeks for a PropTech SaaS or portfolio portal; 4 to 7 weeks for an interactive 3D WebGL listing showcase',
    planningNote:
      'Scope scales with accounting/MLS integration depth, lease rule complexity, and custom 3D visualization assets.',
    recommendedServices: [
      { url: '/services/web-application-development', label: 'Web & 3D WebGL Apps' },
      { url: '/services/saas-development', label: 'PropTech SaaS' },
      { url: '/services/saas-ui-ux-design', label: 'Portal UI/UX Design' },
    ],
    siblingIndustries: [
      { url: '/industries/fintech', label: 'Fintech' },
      { url: '/industries/ecommerce', label: 'E-Commerce' },
      { url: '/industries/logistics', label: 'Logistics' },
    ],
    faqHeading: 'Real Estate & PropTech Engineering FAQs',
    faqs: [
      {
        question: 'Can you integrate interactive 3D WebGL property views with standard SaaS portals?',
        answer:
          'Yes. We combine Three.js WebGL unit or building scenes with semantic HTML details, lazy canvas initialization, and clean fallback views so performance and SEO remain strong.',
      },
      {
        question: 'How do you separate data between property owners, managers, and tenants?',
        answer:
          'We enforce role-based access rules at the API layer paired with PostgreSQL Row-Level Security so every user queries only the properties and leases assigned to their workspace.',
      },
      {
        question: 'Can you automate recurring rent schedules and lease renewal alerts?',
        answer:
          'Yes. We build deterministic lease state machines and scheduled notification workers that track escalations, expirations, and billing milestones accurately.',
      },
      {
        question: 'Do you support ingesting property listings from external feeds or CRMs?',
        answer:
          'Yes. We engineer idempotent feed-ingestion pipelines with schema validation, deduplication, and image optimization to keep listing catalogs clean.',
      },
    ],
    ctaBandHeading: 'Building a PropTech SaaS or Interactive Real Estate Platform?',
    ctaBandBody:
      'Share your property workflow, geospatial search, or 3D showcase goals with dot and sphere engineers.',
    markdownSummary: `# Real Estate & PropTech SaaS Development — dot and sphere

PropTech SaaS engineering for property portfolios, lease lifecycle automation, tenant and owner portals, geospatial search, and interactive 3D WebGL property experiences.

- **Indicative Planning Window:** 4-7 weeks (3D showcase) or 8-14 weeks (PropTech SaaS portal), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },

  // 6. /industries/logistics
  {
    route: '/industries/logistics',
    outputFile: 'industries/logistics.html',
    crumbLabel: 'Logistics',
    title: 'Logistics & Supply Chain Software | dot and sphere Studio',
    description:
      'Real-time logistics and fleet SaaS development with shipment telemetry, warehouse API sync, dispatch workflows, and resilient event-driven tracking.',
    kicker: 'INDUSTRY • LOGISTICS & SUPPLY CHAIN',
    h1: 'Logistics, Fleet Telemetry & Supply Chain Software.',
    serviceSchemaName: 'Logistics and Supply Chain Software Engineering',
    serviceType: 'Logistics Software Development',
    heroLead:
      'dot and sphere engineers supply chain SaaS platforms, fleet telemetry pipelines, warehouse API integrations, and real-time dispatch control towers built to stay reliable across noisy carrier networks.',
    primaryCta: 'Discuss Logistics Software',
    image: {
      name: 'global',
      fallbackExt: 'jpg',
      width: 800,
      height: 800,
      alt: 'Global logistics network and real-time fleet shipment telemetry architecture',
    },
    overviewHeading: 'Supply Chain Software Built for Real-Time Telemetry & Carrier Chaos',
    overviewP1:
      'Logistics operations run across heterogeneous carriers, intermittent GPS feeds, warehouse scanners, customs checkpoints, and ERP order queues. When carrier webhooks arrive out of sequence or telemetry bursts spike during peak freight windows, brittle CRUD apps drop status events and leave dispatchers blind.',
    overviewP2:
      'We build logistics and supply chain software around durable event-ingestion pipelines, ordered shipment state machines, warehouse WMS synchronization, and high-clarity exception consoles. Dispatchers and enterprise shippers see accurate milestone timelines without polling lag or lost telemetry.',
    challengesHeading: 'Supply Chain & Fleet Engineering Risks We Solve',
    challengesLead:
      'Resilient ingestion and clear exception handling separate dependable logistics platforms from fragile trackers.',
    challenges: [
      {
        title: 'Out-of-Order Carrier Webhooks & Dropped GPS Telemetry',
        body: 'External carrier and telematics feeds frequently arrive delayed or duplicated. We ingest events through idempotent queues and resolve shipment milestones using event timestamps and state rules.',
      },
      {
        title: 'Disconnected Warehouse WMS & Dispatch Consoles',
        body: 'Manual handoffs between warehouse pick-pack systems and transport dispatch create dock bottlenecks. We build typed API connectors syncing manifests, ASN notices, and dock schedules.',
      },
      {
        title: 'Alert Fatigue Without Actionable Exception Triage',
        body: 'Raw telemetry floods operators with noise. We surface prioritized exception queues highlighting delayed shipments, geofence breaches, and missed SLA windows cleanly.',
      },
    ],
    modulesHeading: 'Core Logistics & Supply Chain Modules',
    modulesLead:
      'Event-driven operational systems engineered for 3PLs, fleet operators, and supply chain SaaS.',
    modules: [
      {
        kicker: 'Telemetry',
        title: 'High-Throughput Fleet & GPS Ingestion',
        body: 'Buffered telemetry pipelines storing location pings, sensor readings, and route history cleanly with efficient time-series indexing.',
      },
      {
        kicker: 'Tracking',
        title: 'Shipment Lifecycle & Milestone Engine',
        body: 'Normalized tracking states across multi-modal carriers with deterministic milestone timelines and customer-facing tracking links.',
      },
      {
        kicker: 'Dispatch',
        title: 'Dispatch Control Tower & Exception Queues',
        body: 'Operator-focused consoles for load assignment, route status monitoring, exception triage, and rapid status updates.',
      },
      {
        kicker: 'Warehouse',
        title: 'WMS, ASN & Manifest Synchronization',
        body: 'Bidirectional API and EDI/webhook bridges keeping warehouse inventory, packing slips, and carrier labels synchronized.',
      },
      {
        kicker: 'B2B Portals',
        title: 'Multi-Tenant Shipper & Carrier Portals',
        body: 'Workspace-isolated views giving shippers, brokers, and carriers scoped visibility into their active loads and proof-of-delivery docs.',
      },
      {
        kicker: 'Analytics',
        title: 'Carrier Performance & Dwell-Time Metrics',
        body: 'Aggregated transit-time, on-time delivery, and warehouse dwell reporting built directly on clean historical event logs.',
      },
    ],
    complianceHeading: 'Operational Security & Multi-Partner Access Controls',
    complianceIntro:
      'Supply chain platforms coordinate sensitive manifests, route data, and commercial rates across multiple partners:',
    complianceControls: [
      'Strict workspace isolation separating competing shippers, brokers, and carrier accounts.',
      'Signed webhook verification, scoped partner API keys, and rate-limited ingestion gateways.',
      'Immutable audit logs covering manifest edits, proof-of-delivery uploads, and dispatch overrides.',
      'High-availability queue buffering and dead-letter replay for uninterrupted carrier sync.',
    ],
    planningWindow: '8 to 16 weeks for a core logistics SaaS or dispatch control tower; 4 to 8 weeks for a carrier API and telemetry pipeline',
    planningNote:
      'Planning ranges scale with the number of carrier/EDI integrations, sensor telemetry volume, and warehouse WMS complexity.',
    recommendedServices: [
      { url: '/services/custom-software-development', label: 'Custom Logistics Software' },
      { url: '/services/api-development', label: 'Carrier & WMS APIs' },
      { url: '/services/saas-development', label: 'Supply Chain SaaS' },
    ],
    siblingIndustries: [
      { url: '/industries/ecommerce', label: 'E-Commerce' },
      { url: '/industries/fintech', label: 'Fintech' },
      { url: '/industries/real-estate', label: 'Real Estate' },
    ],
    faqHeading: 'Logistics & Supply Chain Engineering FAQs',
    faqs: [
      {
        question: 'How do you handle out-of-order tracking events from multiple freight carriers?',
        answer:
          'We normalize carrier payloads into canonical shipment events with explicit event timestamps and idempotency keys, using ordered state-machine rules so late events never overwrite newer milestones.',
      },
      {
        question: 'Can you integrate with existing warehouse management systems and carrier APIs?',
        answer:
          'Yes. We build fault-tolerant API and webhook adapters with retry queues and dead-letter inspection so WMS manifests and shipment statuses stay synchronized.',
      },
      {
        question: 'How do multi-tenant portals prevent shippers from seeing each other’s freight data?',
        answer:
          'Every shipment, load, and document query is scoped by workspace authorization middleware and PostgreSQL Row-Level Security policies.',
      },
      {
        question: 'Can the platform handle bursty GPS or IoT fleet telemetry cleanly?',
        answer:
          'Yes. We decouple telemetry ingestion behind buffered queues and partitioned time-indexed storage so real-time pings never block dispatch operator dashboards.',
      },
    ],
    ctaBandHeading: 'Modernizing Logistics Operations or Building Supply Chain SaaS?',
    ctaBandBody:
      'Discuss your carrier integrations, telemetry throughput, and dispatch workflows directly with dot and sphere engineers.',
    markdownSummary: `# Logistics & Supply Chain Software — dot and sphere

Real-time logistics and fleet SaaS development with shipment telemetry ingestion, warehouse WMS API sync, dispatch control towers, and event-driven tracking.

- **Indicative Planning Window:** 4-8 weeks (carrier/telemetry layer) or 8-16 weeks (full logistics platform), subject to written Architecture RFC scoping.
- **Start Scoping:** [Contact Engineering](${SITE_CONFIG.baseUrl}/contact)`,
  },
];

export const INDUSTRY_PAGES = [
  INDUSTRIES_HUB_PAGE,
  ...VERTICAL_SPECS.map(buildIndustryPage),
];
