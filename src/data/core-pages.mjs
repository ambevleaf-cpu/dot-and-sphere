import { SITE_CONFIG } from '../config/site.mjs';
import { renderBreadcrumbs } from '../templates/layout.mjs';
import {
  aboutPageSchema,
  breadcrumbSchema,
  contactPageSchema,
  webPageSchema,
} from '../templates/schema.mjs';

const LASTMOD = '2026-11-30';

function hero({ breadcrumbs, kicker, h1, lead, actionsHtml = '' }) {
  return `    <section class="page-hero">
      <div class="container page-hero-inner">
        ${renderBreadcrumbs(breadcrumbs)}
        <div class="status-chip">
          <span class="pulse-dot"></span>
          <span class="mono">${kicker}</span>
        </div>
        <h1>${h1}</h1>
        <p class="section-desc">${lead}</p>${actionsHtml ? `\n        <div class="hero-actions">${actionsHtml}</div>` : ''}
      </div>
    </section>`;
}

const aboutBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'About', url: '/about' },
];
const aboutTitle = 'About dot and sphere | Indian SaaS Engineering Studio';
const aboutDesc =
  'Learn how dot and sphere delivers principal-led SaaS architecture, zero-trust security, and 100% client IP ownership from India for global product teams.';

const solutionsBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Solutions', url: '/solutions' },
];
const solutionsTitle = 'SaaS & Enterprise Software Solutions | dot and sphere';
const solutionsDesc =
  'Explore architecture-led software solutions from dot and sphere: multi-tenant B2B SaaS, legacy modernization, AI workflows, and zero-trust cloud platforms.';

const techBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Technologies', url: '/technologies' },
];
const techTitle = 'SaaS Tech Stack & Architecture | dot and sphere Studio';
const techDesc =
  'Inspect the cloud, backend, database, AI, API, and 3D WebGL technologies dot and sphere uses to build resilient, lock-in-free software platforms.';

const caseStudiesBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Case Studies', url: '/case-studies' },
];
const caseStudiesTitle = 'SaaS Architecture Blueprints & Case Studies | dot and sphere';
const caseStudiesDesc =
  'Review dot and sphere reference architecture blueprints for multi-tenant SaaS, guardrailed AI pipelines, and idempotent APIs built without fake claims.';

const portfolioBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Portfolio', url: '/portfolio' },
];
const portfolioTitle = 'Engineering & 3D WebGL Portfolio | dot and sphere Studio';
const portfolioDesc =
  'Explore live interactive 3D WebGL systems, machine-readable OpenAPI capabilities, and production engineering craft built by dot and sphere in India.';

const workBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Work & Proof', url: '/work' },
];
const workTitle = 'Work & Proof Policy — dot and sphere | Honest Engineering';
const workDesc =
  'See how dot and sphere verifies engineering quality through live staging demos, architecture RFCs, and open documentation with zero fabricated stories.';

const docsBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Documentation', url: '/docs' },
];
const docsTitle = 'API & Engineering Documentation | dot and sphere Docs';
const docsDesc =
  'Official dot and sphere API reference, client onboarding workflow, modular architecture standards, zero-trust security baseline, and IP handover docs.';

const contactBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Contact', url: '/contact' },
];
const contactTitle = 'Contact dot and sphere | Start Your Software Project';
const contactDesc =
  'Submit your custom SaaS, cloud platform, AI workflow, or API project scope directly to dot and sphere engineers for technical review in one business day.';

const securityBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Security', url: '/security' },
];
const securityTitle = 'Zero-Trust Security Practices | dot and sphere Engineering';
const securityDesc =
  'Review how dot and sphere engineers tenant isolation, OIDC/SAML RBAC, secrets management, audit logging, and compliance-ready cloud architectures.';

const legalBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Legal Contract', url: '/legal' },
];
const legalTitle = 'Legal Contract & MSA Framework | dot and sphere Studio';
const legalDesc =
  'Master Services Agreement framework, 100% client IP assignment, mutual NDA protections, and clean handover terms for dot and sphere engagements.';

const privacyBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Privacy Policy', url: '/privacy' },
];
const privacyTitle = 'Privacy Policy — dot and sphere | DPDP & GDPR Data Rights';
const privacyDesc =
  'Privacy Policy detailing how dot and sphere collects, processes, and protects project inquiry data under India DPDP Act and GDPR standards.';

const termsBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Terms & Conditions', url: '/terms' },
];
const termsTitle = 'Terms & Conditions — dot and sphere | Site & IP Rules';
const termsDesc =
  'Read the website Terms and Conditions, intellectual property rules, acceptable API usage, and governing law for dot and sphere software services.';

const cookiesBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Cookie Policy', url: '/cookies' },
];
const cookiesTitle = 'Cookie Policy — dot and sphere | Minimal Browser Storage';
const cookiesDesc =
  'Transparent Cookie Policy detailing strictly necessary consent storage keys, optional telemetry controls, and zero ad-network tracking on dot and sphere.';

const cookiePrefsBreadcrumbs = [
  { name: 'Home', url: '/' },
  { name: 'Cookie Preferences', url: '/cookie-preferences' },
];
const cookiePrefsTitle = 'Cookie Preferences — dot and sphere | Privacy Controls';
const cookiePrefsDesc =
  'Manage your strictly necessary, performance telemetry, and regional UI preference storage settings on the dot and sphere website at any time.';

export const CORE_PAGES = [
  // 1. /about
  {
    route: '/about',
    outputFile: 'about.html',
    title: aboutTitle,
    description: aboutDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: aboutBreadcrumbs,
    h1: 'Built in India for Teams Who Demand Architectural Depth.',
    schemas: [
      aboutPageSchema({ url: '/about', name: aboutTitle, description: aboutDesc }),
      breadcrumbSchema(aboutBreadcrumbs),
    ],
    markdownSummary: `# About dot and sphere

**dot and sphere** is an independent Indian software engineering and SaaS architecture studio serving select global product teams.

- **Principal-Led Delivery:** Direct collaboration with senior architects without layers of account managers.
- **Intentionally Capped Roster:** Active engagements are limited so database indexing, tenant isolation, security boundaries, and UI polish receive full attention.
- **100% IP Ownership:** Clients own all custom source code, cloud manifests, and documentation upon milestone settlement.

Explore [Services](/services), [Solutions](/solutions), [Security](/security), or [Contact Us](/contact).`,
    sitemapPriority: 0.85,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: aboutBreadcrumbs,
      kicker: 'ABOUT DOT AND SPHERE • INDIA TO GLOBAL',
      h1: 'Built in India for Teams Who Demand Architectural Depth.',
      lead: '<strong>dot and sphere</strong> is an independent software engineering and SaaS architecture studio. We partner with a select number of clients worldwide to design, build, and harden mission-critical cloud, AI, and web platforms.',
      actionsHtml: `<a href="/contact" class="btn btn-primary">Discuss Your Project →</a>
        <a href="/services" class="btn btn-secondary">Explore Services</a>`,
    })}

    <section class="section">
      <div class="container split-layout">
        <div>
          <div class="section-kicker">Our Philosophy</div>
          <h2 class="section-title" style="margin-bottom: 18px;">Why We Refuse the High-Volume Agency Model</h2>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.7; margin-bottom: 18px;">
            Most software outsourcing firms grow by signing as many accounts as possible—often hundreds or thousands of concurrent clients—and rotating junior developers across template codebases. The result is predictable: brittle schemas, inconsistent UI, security afterthoughts, and endless rework.
          </p>
          <p style="font-size: 15.5px; color: var(--c-700); line-height: 1.7; margin-bottom: 24px;">
            <strong>dot and sphere</strong> operates on the opposite premise. We intentionally limit the number of active engagements we take on at any time. Every system we ship is led directly by principal engineers who care about database indexing, permission boundaries, API ergonomics, and micro-interaction polish.
          </p>
          <div class="pillar-list">
            <div class="pillar-item">
              <strong>1. Detail-First Engineering</strong>
              <p>We sweat edge cases, failure recovery, idempotent webhooks, accessible UI states, and clean TypeScript/backend contracts before shipping.</p>
            </div>
            <div class="pillar-item">
              <strong>2. Transparent Architecture</strong>
              <p>No black-box tooling or proprietary lock-in. Everything lives in your repositories with clear architecture docs and runbooks.</p>
            </div>
            <div class="pillar-item">
              <strong>3. Honest Communication</strong>
              <p>We never publish fabricated testimonials or inflated metrics. We let our technical blueprints, code quality, and direct accountability speak.</p>
            </div>
          </div>
        </div>

        <aside class="callout-dark">
          <div class="section-kicker">How We Operate</div>
          <h3>Direct Principal Collaboration</h3>
          <p>
            When you work with dot and sphere, there are no layers of non-technical account managers filtering your requirements. You collaborate directly with the architects designing and implementing your platform.
          </p>
          <ul class="callout-list">
            <li><strong>Headquarters:</strong> India — engineered for asynchronous &amp; overlapping global timezones.</li>
            <li><strong>Core Focus:</strong> Multi-tenant SaaS, Applied AI pipelines, Zero-Trust security, Data telemetry, and Web/Mobile/3D interfaces.</li>
            <li><strong>Client Capacity:</strong> Intentionally capped to a few concurrent builds so quality never dilutes.</li>
            <li><strong>IP &amp; Handover:</strong> 100% client ownership of source code, cloud configuration, and documentation.</li>
          </ul>
          <div style="margin-top: 24px; display: flex; gap: 10px; flex-wrap: wrap;">
            <a href="/contact" class="btn btn-dark">Start a Project</a>
            <a href="/services" class="btn btn-secondary">Explore Services →</a>
          </div>
        </aside>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Engineering Standards</div>
            <h2 class="section-title">What Every Engagement Includes</h2>
          </div>
          <p class="section-desc">
            Consistent engineering hygiene across every SaaS platform, API gateway, and custom web system we deliver.
          </p>
        </div>
        <div class="grid-3">
          <div class="card">
            <div class="section-kicker">01 // Architecture</div>
            <h3>Written Design Blueprints</h3>
            <p>
              Before writing application code, we map tenant isolation boundaries, data models, auth flows, and failure modes in a clear written specification.
            </p>
          </div>
          <div class="card">
            <div class="section-kicker">02 // Security</div>
            <h3>Zero-Trust By Default</h3>
            <p>
              Role-based access control, least-privilege IAM, input validation, encrypted secrets, and auditable logs are built into the core—not bolted on later.
            </p>
          </div>
          <div class="card">
            <div class="section-kicker">03 // Handover</div>
            <h3>Maintainable Ownership</h3>
            <p>
              Your internal team receives clean, modular code, automated tests, deployment scripts, and comprehensive documentation so you are never dependent on us.
            </p>
          </div>
        </div>
        <div class="tag-row" style="margin-top: 28px;">
          <a href="/solutions" class="tag-pill">Architecture Solutions →</a>
          <a href="/technologies" class="tag-pill">Technology Stack →</a>
          <a href="/security" class="tag-pill">Security Practices →</a>
          <a href="/case-studies" class="tag-pill">Reference Blueprints →</a>
          <a href="/legal" class="tag-pill">MSA &amp; IP Terms →</a>
        </div>
      </div>
    </section>`,
  },

  // 2. /solutions
  {
    route: '/solutions',
    outputFile: 'solutions.html',
    title: solutionsTitle,
    description: solutionsDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: solutionsBreadcrumbs,
    h1: 'Architecture-Led Software Solutions for Complex Products.',
    schemas: [
      webPageSchema({ url: '/solutions', name: solutionsTitle, description: solutionsDesc }),
      breadcrumbSchema(solutionsBreadcrumbs),
    ],
    markdownSummary: `# Software & SaaS Solutions — dot and sphere

Problem-first engineering solutions for B2B founders, CTOs, and enterprise operations leaders:
- Replacing fragile AI-generated prototypes with production multi-tenant SaaS
- Scaling single-tenant apps into isolated multi-tenant B2B platforms
- Modernizing legacy internal operations with clean APIs and custom workflows
- Embedding permission-aware RAG and guardrailed AI automation
- Implementing OIDC/SAML SSO, RBAC, and audit-ready security controls
- Building usage metering, billing reconciliation, and real-time telemetry

Explore [Services](/services), [Industries](/industries), [Technologies](/technologies), [Security](/security), [Reference Blueprints](/case-studies), or [Contact](/contact).`,
    sitemapPriority: 0.9,
    sitemapChangefreq: 'weekly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: solutionsBreadcrumbs,
      kicker: 'PROBLEM-FIRST SOFTWARE SOLUTIONS',
      h1: 'Architecture-Led Software Solutions for Complex Products.',
      lead: 'Whether you are replacing a fragile AI prototype, untangling a legacy operational monolith, or scaling a B2B SaaS platform for enterprise buyers, we map each business bottleneck to a durable, lock-in-free engineering solution.',
      actionsHtml: `<a href="/contact" class="btn btn-primary">Discuss Your Architecture →</a>
        <a href="/services" class="btn btn-secondary">Browse All Services</a>`,
    })}

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Problem-to-Architecture Matrix</div>
            <h2 class="section-title">Six Core Software Challenges We Solve</h2>
          </div>
          <p class="section-desc">
            Each solution pairs written Architecture RFCs with direct principal engineering across backend, cloud, AI, and UI systems.
          </p>
        </div>

        <div class="grid-2">
          <article class="card">
            <div class="section-kicker">01 // Prototype Recovery</div>
            <h3>Replacing Fragile AI-Generated Prototypes</h3>
            <p>
              Vibe-coded demos prove a concept quickly, yet frequently lack tenant isolation, input validation, idempotency keys, and maintainable database schemas. We audit what works, rebuild critical data and auth boundaries cleanly, and establish CI gates so new features stop breaking existing flows.
            </p>
            <ul class="check-list">
              <li>Eliminate cross-tenant data leakage and missing server-side auth checks</li>
              <li>Normalize database tables, foreign keys, and migration pipelines</li>
              <li>Establish automated testing and clean staging deployments</li>
            </ul>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/saas-mvp-development" class="tag-pill">SaaS MVP Development →</a>
              <a href="/services/saas-development" class="tag-pill">SaaS Development →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">02 // B2B Scale</div>
            <h3>Scaling Single-Tenant Apps to Multi-Tenant B2B</h3>
            <p>
              Growing from early pilot customers into enterprise B2B accounts requires workspace-scoped identity, PostgreSQL Row-Level Security (RLS), role hierarchies, and predictable tenant performance without noisy-neighbor slowdowns.
            </p>
            <ul class="check-list">
              <li>Workspace provisioning, RBAC roles, and tenant-scoped query enforcement</li>
              <li>Connection pooling, rate limits, and isolated background job queues</li>
              <li>Self-serve subscription lifecycle and webhook reconciliation</li>
            </ul>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/saas-development" class="tag-pill">Multi-Tenant SaaS →</a>
              <a href="/technologies" class="tag-pill">Technology Stack →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">03 // Operational Modernization</div>
            <h3>Modernizing Legacy Internal Operations</h3>
            <p>
              Spreadsheets, disconnected ERP exports, and aging internal tools slow down fulfillment, finance, and customer operations. We replace brittle manual handoffs with purpose-built software and typed API bridges tailored to your exact workflows.
            </p>
            <ul class="check-list">
              <li>Strangler-fig migration paths that avoid disruptive big-bang cutovers</li>
              <li>Bi-directional sync with ERP, CRM, accounting, and warehouse systems</li>
              <li>Role-specific operator dashboards built for speed and accuracy</li>
            </ul>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/custom-software-development" class="tag-pill">Custom Software →</a>
              <a href="/services/api-development" class="tag-pill">API Development →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">04 // Applied Intelligence</div>
            <h3>Adding Guardrailed AI &amp; Private RAG</h3>
            <p>
              Enterprise teams want AI assistants that respect document permissions, cite verifiable sources, avoid hallucinated tool calls, and keep inference spend predictable. We engineer retrieval and agentic pipelines with strict boundaries.
            </p>
            <ul class="check-list">
              <li>ACL-enforced hybrid retrieval across tenant knowledge bases</li>
              <li>Schema-validated tool execution with human-in-the-loop approvals</li>
              <li>Golden-set evaluation suites and per-workspace token budgets</li>
            </ul>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/ai-saas-development" class="tag-pill">AI SaaS Development →</a>
              <a href="/security" class="tag-pill">Zero-Trust Security →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">05 // Enterprise Readiness</div>
            <h3>Enterprise SSO, RBAC &amp; Compliance Readiness</h3>
            <p>
              Procurement reviews stall when products lack SAML/OIDC federation, granular audit trails, and clear data boundaries. We architect compliance-ready engineering controls so your team passes technical due diligence cleanly.
            </p>
            <ul class="check-list">
              <li>OIDC, OAuth 2.1, and enterprise SAML SSO integration</li>
              <li>Immutable audit logs, KMS-backed secrets, and TLS enforcement</li>
              <li>Architecture aligned with HIPAA, DPDP India, and GDPR workflows</li>
            </ul>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/security" class="tag-pill">Security Practices →</a>
              <a href="/industries/healthcare" class="tag-pill">Healthcare SaaS →</a>
              <a href="/industries/fintech" class="tag-pill">Fintech Software →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">06 // Product Experience &amp; Telemetry</div>
            <h3>Usage Metering, Billing &amp; High-Craft Web UX</h3>
            <p>
              Complex data-heavy SaaS products succeed when backend usage telemetry and frontend ergonomics work as one system. We combine idempotent metering pipelines with accessible design systems and interactive 3D WebGL experiences.
            </p>
            <ul class="check-list">
              <li>Event ingestion pipelines for accurate seat, API, and usage billing</li>
              <li>Accessible component token systems and Core Web Vitals optimization</li>
              <li>Interactive Three.js / WebGL visualization for spatial products</li>
            </ul>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/web-application-development" class="tag-pill">Web App Development →</a>
              <a href="/services/saas-ui-ux-design" class="tag-pill">SaaS UI/UX Design →</a>
              <a href="/industries/logistics" class="tag-pill">Logistics Telemetry →</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Connected Capabilities</div>
            <h2 class="section-title">Explore Services &amp; Vertical Blueprints</h2>
          </div>
          <p class="section-desc">
            Dive deeper into any dedicated engineering service, industry vertical, or reference architecture blueprint.
          </p>
        </div>

        <div class="grid-3">
          <div class="card">
            <h3>Dedicated Service Lines</h3>
            <p>Inspect deliverables, methodology, and planning-range timelines across all seven engineering disciplines.</p>
            <ul class="check-list">
              <li><a href="/services/saas-development" style="text-decoration:underline;">Multi-Tenant SaaS Development</a></li>
              <li><a href="/services/custom-software-development" style="text-decoration:underline;">Custom Software Development</a></li>
              <li><a href="/services/saas-mvp-development" style="text-decoration:underline;">SaaS MVP Development</a></li>
              <li><a href="/services/web-application-development" style="text-decoration:underline;">Web Application Development</a></li>
              <li><a href="/services/ai-saas-development" style="text-decoration:underline;">AI SaaS Development</a></li>
              <li><a href="/services/api-development" style="text-decoration:underline;">API &amp; Webhook Development</a></li>
              <li><a href="/services/saas-ui-ux-design" style="text-decoration:underline;">SaaS UI/UX Design Systems</a></li>
            </ul>
          </div>

          <div class="card">
            <h3>Industry Domains</h3>
            <p>Review compliance-aware software patterns tailored to regulated and high-throughput operational sectors.</p>
            <ul class="check-list">
              <li><a href="/industries" style="text-decoration:underline;">All Industries Overview</a></li>
              <li><a href="/industries/healthcare" style="text-decoration:underline;">Healthcare &amp; Clinical SaaS</a></li>
              <li><a href="/industries/fintech" style="text-decoration:underline;">Fintech &amp; Ledger Systems</a></li>
              <li><a href="/industries/education" style="text-decoration:underline;">EdTech &amp; LMS Platforms</a></li>
              <li><a href="/industries/ecommerce" style="text-decoration:underline;">E-Commerce &amp; Headless OMS</a></li>
              <li><a href="/industries/real-estate" style="text-decoration:underline;">PropTech &amp; Real Estate SaaS</a></li>
              <li><a href="/industries/logistics" style="text-decoration:underline;">Logistics &amp; Fleet Telemetry</a></li>
            </ul>
          </div>

          <div class="card">
            <h3>Proof &amp; Documentation</h3>
            <p>Verify our technical approach through architecture RFC blueprints, first-party demos, and API specifications.</p>
            <ul class="check-list">
              <li><a href="/case-studies" style="text-decoration:underline;">Reference Architecture Blueprints</a></li>
              <li><a href="/portfolio" style="text-decoration:underline;">First-Party Interactive Portfolio</a></li>
              <li><a href="/work" style="text-decoration:underline;">Work &amp; Honest Proof Policy</a></li>
              <li><a href="/docs" style="text-decoration:underline;">API &amp; Engineering Docs</a></li>
              <li><a href="/legal" style="text-decoration:underline;">MSA &amp; 100% IP Ownership</a></li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta-band">
          <div>
            <h2>Need an Architecture Review Before Building?</h2>
            <p>Send your product goals and constraints directly to dot and sphere principal engineers for a technical scoping response within one business day.</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <a href="/contact" class="btn btn-dark">Get a Development Consultation →</a>
            <a href="/case-studies" class="btn btn-secondary">Read Architecture Blueprints</a>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 3. /technologies
  {
    route: '/technologies',
    outputFile: 'technologies.html',
    title: techTitle,
    description: techDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: techBreadcrumbs,
    h1: 'Production Technologies Chosen for Longevity, Not Hype.',
    schemas: [
      webPageSchema({ url: '/technologies', name: techTitle, description: techDesc }),
      breadcrumbSchema(techBreadcrumbs),
    ],
    markdownSummary: `# Technology Stack & Architecture Rationale — dot and sphere

dot and sphere selects mature, lock-in-free technologies across five layers:
1. **Frontend & Spatial 3D:** HTML5, TypeScript, React / Next.js, Three.js / WebGL, token-driven CSS, Core Web Vitals optimization.
2. **Backend & API Contracts:** Node.js ESM, TypeScript, typed REST & GraphQL, OpenAPI 3.1, idempotent webhook workers.
3. **Persistence & Tenant Isolation:** PostgreSQL with Row-Level Security (RLS), Redis caching/queues, analytical event stores.
4. **Applied AI & Evaluation:** Hybrid lexical + vector retrieval, ACL-filtered RAG, structured tool calling, token cost budgets.
5. **Cloud, IaC & Observability:** Terraform, Vercel / AWS / GCP, OpenTelemetry traces & metrics, automated CI security checks.

Explore [Services](/services), [Security](/security), [Documentation](/docs), or [Contact](/contact).`,
    sitemapPriority: 0.85,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: techBreadcrumbs,
      kicker: 'TECHNOLOGY STACK & TRADE-OFF RATIONALE',
      h1: 'Production Technologies Chosen for Longevity, Not Hype.',
      lead: 'Every library, database engine, and cloud primitive we adopt is evaluated on maintainability, hiring availability, failure visibility, and zero vendor lock-in. Here is the production stack behind our SaaS and custom software deliveries.',
      actionsHtml: `<a href="/contact" class="btn btn-primary">Discuss Your Stack →</a>
        <a href="/docs" class="btn btn-secondary">Read Engineering Docs</a>`,
    })}

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Five Architectural Layers</div>
            <h2 class="section-title">Stack Choices &amp; Engineering Trade-Offs</h2>
          </div>
          <p class="section-desc">
            We optimize for explicit contracts, predictable latency, and clean handover to your internal engineering team.
          </p>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Layer</th>
                <th>Core Technologies</th>
                <th>Architectural Rationale</th>
                <th>Primary Service</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Frontend &amp; Spatial UI</strong></td>
                <td class="mono">HTML5, TypeScript, React, Next.js, Three.js / WebGL, CSS Tokens</td>
                <td>Strict semantic markup, minimal client JS, AVIF/WebP asset pipelines, and 60fps WebGL canvases gated by IntersectionObserver and reduced-motion preferences.</td>
                <td><a href="/services/web-application-development" style="text-decoration:underline;font-weight:600;">Web Applications →</a></td>
              </tr>
              <tr>
                <td><strong>API &amp; Backend Services</strong></td>
                <td class="mono">Node.js ESM, TypeScript, REST, GraphQL, OpenAPI 3.1</td>
                <td>Schema-first request validation, deterministic JSON error envelopes, rate limiting, and idempotent webhook consumers that prevent duplicate state mutations.</td>
                <td><a href="/services/api-development" style="text-decoration:underline;font-weight:600;">API Development →</a></td>
              </tr>
              <tr>
                <td><strong>Persistence &amp; Isolation</strong></td>
                <td class="mono">PostgreSQL (RLS), Redis, Event Streams, Object Storage</td>
                <td>ACID transactions paired with database-level Row-Level Security (RLS) so multi-tenant workspace isolation is enforced even if an application query misses a filter.</td>
                <td><a href="/services/saas-development" style="text-decoration:underline;font-weight:600;">SaaS Development →</a></td>
              </tr>
              <tr>
                <td><strong>Applied AI &amp; Evaluation</strong></td>
                <td class="mono">Hybrid Lexical + Vector RAG, Structured Outputs, Eval Harnesses</td>
                <td>Permission-filtered context retrieval prior to generation, deterministic JSON tool schemas, regression eval suites, and per-tenant token metering.</td>
                <td><a href="/services/ai-saas-development" style="text-decoration:underline;font-weight:600;">AI SaaS →</a></td>
              </tr>
              <tr>
                <td><strong>Cloud, IaC &amp; Observability</strong></td>
                <td class="mono">Terraform, Vercel, AWS, GCP, OpenTelemetry, CI Gates</td>
                <td>Reproducible infrastructure as code, distributed tracing, structured logs, automated dependency/secret scanning, and zero-downtime rollback workflows.</td>
                <td><a href="/security" style="text-decoration:underline;font-weight:600;">Security &amp; SRE →</a></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container grid-2">
        <div class="card">
          <div class="section-kicker">01 // Data &amp; Isolation Trade-Offs</div>
          <h3>Why PostgreSQL Row-Level Security Leads Our Multi-Tenant Stack</h3>
          <p>
            Spinning up a separate database cluster for every early customer multiplies operational cost and migration complexity. Conversely, relying solely on application-layer <code>WHERE tenant_id = ?</code> clauses leaves room for human error.
          </p>
          <p style="margin-top: 10px;">
            Our default pattern pairs shared PostgreSQL infrastructure with strict <strong>Row-Level Security policies</strong>, scoped transaction variables, and automated cross-tenant integration tests—while keeping the schema clean enough to promote high-compliance enterprise accounts to dedicated schemas or instances when needed.
          </p>
        </div>

        <div class="card">
          <div class="section-kicker">02 // Performance &amp; CWV Discipline</div>
          <h3>Zero-Bloat Frontend &amp; Selective WebGL</h3>
          <p>
            Many modern web apps ship megabytes of client JavaScript for static marketing pages or basic forms, hurting Largest Contentful Paint (LCP) and Interaction to Next Paint (INP).
          </p>
          <p style="margin-top: 10px;">
            We separate static pre-rendered HTML routes from rich application surfaces, convert media to AVIF/WebP with explicit dimensions to eliminate layout shift (CLS), and mount Three.js / WebGL scenes only where spatial storytelling genuinely elevates product clarity.
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="callout-dark">
          <div class="section-kicker">Zero Lock-In Guarantee</div>
          <h2>Every Stack Choice Remains Under Your Control</h2>
          <p>
            We never inject proprietary runtime SDKs or closed-source frameworks into your codebase. Everything is authored in standard, widely supported languages and deployed inside your own cloud accounts and Git repositories.
          </p>
          <div class="tag-row" style="margin-top: 18px;">
            <a href="/solutions" class="btn btn-dark">Explore Solutions →</a>
            <a href="/case-studies" class="btn btn-secondary">Inspect Reference Blueprints</a>
            <a href="/contact" class="btn btn-secondary">Discuss Stack Fit</a>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 4. /case-studies
  {
    route: '/case-studies',
    outputFile: 'case-studies.html',
    title: caseStudiesTitle,
    description: caseStudiesDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: caseStudiesBreadcrumbs,
    h1: 'Reference Architecture Blueprints & Case Study Policy.',
    schemas: [
      webPageSchema({
        url: '/case-studies',
        name: caseStudiesTitle,
        description: caseStudiesDesc,
      }),
      breadcrumbSchema(caseStudiesBreadcrumbs),
    ],
    markdownSummary: `# Reference Architecture Blueprints & Case Study Policy — dot and sphere

**Transparency Notice:** dot and sphere never publishes fabricated client names, invented metrics, or synthetic testimonials. Named client case studies are published only after explicit written client sign-off. Below are three non-client **Reference Architecture Blueprints** demonstrating our production engineering patterns:

1. **Blueprint A (Non-Client): Multi-Tenant B2B SaaS Workspace Isolation & Idempotent Billing**
2. **Blueprint B (Non-Client): Permission-Aware Enterprise RAG & Guardrailed Tool Execution**
3. **Blueprint C (Non-Client): High-Throughput Telemetry Ingestion & Zero-Trust API Gateway**

See also [Work & Proof Policy](/work), [First-Party Portfolio](/portfolio), [Solutions](/solutions), and [Contact](/contact).`,
    sitemapPriority: 0.8,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: caseStudiesBreadcrumbs,
      kicker: 'REFERENCE ARCHITECTURE BLUEPRINTS • ZERO FABRICATION',
      h1: 'Reference Architecture Blueprints & Case Study Policy.',
      lead: 'We never invent client logos, revenue percentages, or synthetic testimonials. While named client engagements remain confidential unless explicitly approved in writing, these three non-client Reference Architecture Blueprints document the exact systems engineering patterns we deploy.',
      actionsHtml: `<a href="/work" class="btn btn-primary">Read Proof Policy →</a>
        <a href="/portfolio" class="btn btn-secondary">View First-Party Craft</a>`,
    })}

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Technical Blueprints (Non-Client)</div>
            <h2 class="section-title">How We Design Production Systems</h2>
          </div>
          <p class="section-desc">
            Each blueprint outlines the problem domain, isolation boundaries, failure recovery mechanics, and verification checks.
          </p>
        </div>

        <div class="legal-wrap" style="max-width: 100%;">
          <article class="card">
            <div class="status-chip" style="margin-bottom: 12px;"><span class="mono">BLUEPRINT A • REFERENCE ARCHITECTURE (NON-CLIENT)</span></div>
            <h3>Multi-Tenant B2B SaaS Isolation &amp; Idempotent Billing</h3>
            <p>
              <strong>Engineering Problem:</strong> Early B2B SaaS products frequently mix tenant records through missing query filters and suffer duplicate plan upgrades or double-invoicing when payment provider webhooks retry under network jitter.
            </p>
            <div class="grid-2" style="margin-top: 16px;">
              <div>
                <h3 style="font-size: 16px;">Architecture &amp; Isolation Pattern</h3>
                <ul class="check-list">
                  <li>PostgreSQL Row-Level Security (RLS) bound to verified session tenant context</li>
                  <li>Webhook deduplication ledger keyed by provider event ID inside ACID transactions</li>
                  <li>Entitlement state machine separating trial, active, grace, and suspended states</li>
                </ul>
              </div>
              <div>
                <h3 style="font-size: 16px;">Verification Checks</h3>
                <ul class="check-list">
                  <li>Automated cross-tenant read/write denial tests in CI</li>
                  <li>Replay tests delivering identical webhook payloads out of order</li>
                  <li>Database migration rollback checks against staging snapshots</li>
                </ul>
              </div>
            </div>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/saas-development" class="tag-pill">SaaS Development →</a>
              <a href="/industries/fintech" class="tag-pill">Fintech Ledger Patterns →</a>
            </div>
          </article>

          <article class="card">
            <div class="status-chip" style="margin-bottom: 12px;"><span class="mono">BLUEPRINT B • REFERENCE ARCHITECTURE (NON-CLIENT)</span></div>
            <h3>Permission-Aware Enterprise RAG &amp; Guardrailed Tools</h3>
            <p>
              <strong>Engineering Problem:</strong> Naive Retrieval-Augmented Generation embeds an entire company knowledge base into one shared vector index, risking cross-department data leakage, prompt injection, and unbounded LLM API spend.
            </p>
            <div class="grid-2" style="margin-top: 16px;">
              <div>
                <h3 style="font-size: 16px;">Architecture &amp; Guardrail Pattern</h3>
                <ul class="check-list">
                  <li>Document-level ACL metadata enforced before vector similarity scoring</li>
                  <li>Typed JSON schema validation and allowlisted read/write tool execution</li>
                  <li>Per-workspace token quotas, semantic caching, and citation grounding</li>
                </ul>
              </div>
              <div>
                <h3 style="font-size: 16px;">Verification Checks</h3>
                <ul class="check-list">
                  <li>Unauthorized-role retrieval probes verifying zero cross-ACL leaks</li>
                  <li>Golden question-answer regression suite on every prompt/model update</li>
                  <li>Structured audit logs recording retrieved source IDs and tool calls</li>
                </ul>
              </div>
            </div>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/ai-saas-development" class="tag-pill">AI SaaS Development →</a>
              <a href="/security" class="tag-pill">Zero-Trust Security →</a>
            </div>
          </article>

          <article class="card">
            <div class="status-chip" style="margin-bottom: 12px;"><span class="mono">BLUEPRINT C • REFERENCE ARCHITECTURE (NON-CLIENT)</span></div>
            <h3>High-Throughput Telemetry &amp; Zero-Trust API Gateway</h3>
            <p>
              <strong>Engineering Problem:</strong> Operational platforms ingesting partner webhooks, fleet telemetry, or third-party ERP updates fail silently when synchronous endpoints block on downstream APIs or lack backpressure.
            </p>
            <div class="grid-2" style="margin-top: 16px;">
              <div>
                <h3 style="font-size: 16px;">Architecture &amp; Gateway Pattern</h3>
                <ul class="check-list">
                  <li>Edge schema validation, OAuth 2.1 / scoped API keys, and per-tenant rate limits</li>
                  <li>Fast-ack ingestion writing to durable queues with exponential backoff workers</li>
                  <li>Dead-letter queues, correlation request IDs, and OpenTelemetry span propagation</li>
                </ul>
              </div>
              <div>
                <h3 style="font-size: 16px;">Verification Checks</h3>
                <ul class="check-list">
                  <li>Malformed payload and media-type contract tests (400 / 415 / 429 envelopes)</li>
                  <li>Downstream timeout simulation confirming clean retry without data loss</li>
                  <li>Latency and error-rate telemetry assertions via OpenTelemetry</li>
                </ul>
              </div>
            </div>
            <div class="tag-row" style="margin-top: 16px;">
              <a href="/services/api-development" class="tag-pill">API Development →</a>
              <a href="/industries/logistics" class="tag-pill">Logistics Telemetry →</a>
              <a href="/docs" class="tag-pill">Inspect Our Live API Docs →</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="callout-dark">
          <div class="section-kicker">Client Confidentiality Policy</div>
          <h2>Named Case Studies Require Written Client Sign-Off</h2>
          <p>
            Most of our engagements are protected by mutual NDA (<a href="/legal" style="text-decoration:underline;color:var(--c-50);">MSA &amp; NDA Framework</a>). Named client case studies are published only after explicit written client authorization. During technical scoping, we walk prospective partners through live architectural walkthroughs and verifiable first-party systems.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <a href="/contact" class="btn btn-dark">Request an Architecture Walkthrough →</a>
            <a href="/portfolio" class="btn btn-secondary">Inspect Live First-Party Systems</a>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 5. /portfolio
  {
    route: '/portfolio',
    outputFile: 'portfolio.html',
    title: portfolioTitle,
    description: portfolioDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: portfolioBreadcrumbs,
    h1: 'Live Interactive Systems & First-Party Engineering Craft.',
    schemas: [
      webPageSchema({
        url: '/portfolio',
        name: portfolioTitle,
        description: portfolioDesc,
      }),
      breadcrumbSchema(portfolioBreadcrumbs),
    ],
    markdownSummary: `# First-Party Engineering & 3D WebGL Portfolio — dot and sphere

Inspect real, verifiable systems running live on \`https://dot-and-sphere.vercel.app\` today:
1. **Interactive 3D WebGL System Universe (/):** Three.js 0.170.0 orbital spatial showcase with compact SEO HUD and reduced-motion support.
2. **3D Isometric Architecture Comparison Arena (/services):** Dual-canvas WebGL/2D comparison arena plus fixed DNA double-helix background with IntersectionObserver lifecycle control.
3. **Agent-Ready OpenAPI 3.1, RFC 9727 Catalog & Markdown Edge Negotiation:** Live \`/openapi.json\`, \`/.well-known/api-catalog\`, \`/llms.txt\`, \`GET /api/services\`, \`POST /api/contact\`, and \`Accept: text/markdown\` middleware.
4. **Zero-Framework SSG & Core Web Vitals Pipeline:** Deterministic HTML compilation, AVIF/WebP image optimization, and CSP-hardened runtime.

Explore [Services](/services), [Reference Blueprints](/case-studies), [Docs](/docs), or [Contact](/contact).`,
    sitemapPriority: 0.8,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: portfolioBreadcrumbs,
      kicker: 'FIRST-PARTY ENGINEERING ARTIFACTS',
      h1: 'Live Interactive Systems & First-Party Engineering Craft.',
      lead: 'Rather than asking you to trust static mockups or unverified claims, this portfolio highlights live first-party software, 3D WebGL systems, and machine-readable APIs running right now on this domain.',
      actionsHtml: `<a href="/" class="btn btn-primary">Launch 3D Showcase →</a>
        <a href="/services#ai-vs-we-arena" class="btn btn-secondary">Inspect 3D Comparison Arena</a>`,
    })}

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Verifiable Live Artifacts</div>
            <h2 class="section-title">Inspect Our Engineering Directly in Your Browser</h2>
          </div>
          <p class="section-desc">
            Every artifact below is deployed in production on <span class="mono">dot-and-sphere.vercel.app</span> and open for technical inspection.
          </p>
        </div>

        <div class="grid-2">
          <article class="card">
            <div class="media-frame" style="margin-bottom: 18px;">
              <picture>
                <source srcset="/images/mobile.avif" type="image/avif" />
                <source srcset="/images/mobile.webp" type="image/webp" />
                <img src="/images/mobile.jpg" width="800" height="800" loading="lazy" decoding="async" alt="Interactive 3D WebGL System Universe visualization" />
              </picture>
            </div>
            <div class="section-kicker">01 // Spatial WebGL</div>
            <h3>Interactive 3D WebGL System Universe</h3>
            <p>
              Built with Three.js (<span class="mono">0.170.0</span>) and native ESM modules, our homepage renders an interactive orbital sphere topology paired with unobtrusive semantic HUD controls, scroll-to-enter transitions, and reduced-motion fallbacks.
            </p>
            <div class="tag-row" style="margin-top: 14px;">
              <a href="/" class="tag-pill">Open 3D Home →</a>
              <a href="/services/web-application-development" class="tag-pill">Web &amp; 3D Engineering →</a>
            </div>
          </article>

          <article class="card">
            <div class="media-frame" style="margin-bottom: 18px;">
              <picture>
                <source srcset="/images/analytics.avif" type="image/avif" />
                <source srcset="/images/analytics.webp" type="image/webp" />
                <img src="/images/analytics.jpg" width="800" height="447" loading="lazy" decoding="async" alt="3D Isometric Architecture Comparison Arena and DNA Canvas" />
              </picture>
            </div>
            <div class="section-kicker">02 // Visual Storytelling</div>
            <h3>3D Isometric Comparison Arena &amp; DNA Canvas</h3>
            <p>
              On <span class="mono">/services</span>, a dual-canvas isometric comparison simulation contrasts unguarded AI snippets against tenant-locked, idempotent architecture—automatically pausing off-screen animation loops via <span class="mono">IntersectionObserver</span> to preserve battery and INP responsiveness.
            </p>
            <div class="tag-row" style="margin-top: 14px;">
              <a href="/services#ai-vs-we-arena" class="tag-pill">View 3D Arena →</a>
              <a href="/services/saas-ui-ux-design" class="tag-pill">SaaS UI/UX Design →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">03 // Agent-Ready APIs</div>
            <h3>OpenAPI 3.1, RFC 9727 Catalog &amp; Markdown Negotiation</h3>
            <p>
              Our platform exposes structured capability discovery for both engineers and AI developer tools: an <span class="mono">OpenAPI 3.1</span> contract, an <span class="mono">RFC 9727</span> API catalog linkset, <span class="mono">/llms.txt</span>, live serverless endpoints (<span class="mono">GET /api/services</span>, <span class="mono">POST /api/contact</span>), and edge routing middleware supporting <span class="mono">Accept: text/markdown</span> with HTTP <span class="mono">Vary: Accept</span>.
            </p>
            <div class="tag-row" style="margin-top: 14px;">
              <a href="/docs" class="tag-pill">Read API Docs →</a>
              <a href="/openapi.json" class="tag-pill">Inspect openapi.json →</a>
              <a href="/services/api-development" class="tag-pill">API Engineering →</a>
            </div>
          </article>

          <article class="card">
            <div class="section-kicker">04 // Performance &amp; Security</div>
            <h3>Zero-Framework SSG &amp; Core Web Vitals Pipeline</h3>
            <p>
              Rather than shipping heavy client-side framework bundles for content routes, our build pipeline compiles pre-rendered HTML with inline JSON-LD graphs, optimizes imagery into AVIF and WebP with explicit dimensions, enforces strict CSP headers, and eliminates header/footer Cumulative Layout Shift.
            </p>
            <div class="tag-row" style="margin-top: 14px;">
              <a href="/technologies" class="tag-pill">Full Tech Stack →</a>
              <a href="/security" class="tag-pill">Security Baseline →</a>
              <a href="/case-studies" class="tag-pill">Reference Blueprints →</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Technical Inspection</div>
            <h2 class="section-title">How Engineers Can Audit These Systems</h2>
          </div>
          <p class="section-desc">
            Every architectural decision on this domain is verifiable through browser DevTools, HTTP headers, and structured API endpoints.
          </p>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Surface</th>
                <th>Engineering Pattern</th>
                <th>How to Inspect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>3D WebGL Homepage (/)</strong></td>
                <td>Three.js orbital geometry paired with unobtrusive SEO HUD and smooth transition to <span class="mono">/services</span>.</td>
                <td>Open <a href="/" style="text-decoration:underline;font-weight:600;">/</a> and check reduced-motion handling plus zero layout shift.</td>
              </tr>
              <tr>
                <td><strong>Dual-Canvas Arena (/services)</strong></td>
                <td>IntersectionObserver pauses off-screen WebGL/2D animations while spotlight cards track pointer input cleanly.</td>
                <td>Scroll <a href="/services#ai-vs-we-arena" style="text-decoration:underline;font-weight:600;">/services</a> and toggle the three comparison levels.</td>
              </tr>
              <tr>
                <td><strong>API &amp; Agent Discovery</strong></td>
                <td>Typed JSON responses with request IDs, rate limiting, <span class="mono">OpenAPI 3.1</span> contracts, and <span class="mono">Accept: text/markdown</span> negotiation.</td>
                <td>Query <a href="/api/services" style="text-decoration:underline;font-weight:600;">/api/services</a> or read <a href="/docs" style="text-decoration:underline;font-weight:600;">/docs</a>.</td>
              </tr>
              <tr>
                <td><strong>Static &amp; Security Pipeline</strong></td>
                <td>Deterministic HTML compilation, AVIF/WebP imagery, JSON-LD graphs, and strict CSP response headers.</td>
                <td>Inspect page source on <a href="/solutions" style="text-decoration:underline;font-weight:600;">/solutions</a> or <a href="/security" style="text-decoration:underline;font-weight:600;">/security</a>.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta-band">
          <div>
            <h2>Want This Level of Detailing in Your Product?</h2>
            <p>Share your SaaS, custom web app, or API integration goals directly with our engineering team.</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;">
            <a href="/contact" class="btn btn-dark">Start a Scope Discussion →</a>
            <a href="/work" class="btn btn-secondary">Read Proof Policy</a>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 6. /work
  {
    route: '/work',
    outputFile: 'work.html',
    title: workTitle,
    description: workDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: workBreadcrumbs,
    h1: 'Honest Engineering Proof & Client Accountability.',
    schemas: [
      webPageSchema({ url: '/work', name: workTitle, description: workDesc }),
      breadcrumbSchema(workBreadcrumbs),
    ],
    markdownSummary: `# Honest Engineering Proof & Client Accountability — dot and sphere

We do not publish fabricated stories or placeholder testimonials.

Instead, prospective partners verify our engineering quality through four transparent mechanisms:
1. **Written Architecture RFC Walkthroughs** — inspecting tenant isolation, schema design, and failure modes before coding begins.
2. **Live Staging Pull Requests** — continuous access to working software in your own repositories.
3. **Open Standards & Documentation** — inspect [/docs](/docs), [/case-studies](/case-studies), and [/security](/security).
4. **First-Party Interactive Systems** — inspect live WebGL, SSG, and OpenAPI engineering in [/portfolio](/portfolio).`,
    sitemapPriority: 0.75,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: workBreadcrumbs,
      kicker: 'ENGINEERING PROOF & ACCOUNTABILITY',
      h1: 'Honest Engineering Proof & Client Accountability.',
      lead: 'We do not publish fabricated stories or placeholder testimonials. Instead, we give technical buyers concrete, verifiable ways to audit how dot and sphere designs, writes, and ships production software.',
      actionsHtml: `<a href="/case-studies" class="btn btn-primary">View Reference Blueprints →</a>
        <a href="/portfolio" class="btn btn-secondary">Inspect Live First-Party Craft</a>`,
    })}

    <section class="section">
      <div class="container">
        <div class="card" style="max-width: 920px; margin: 0 auto 40px; padding: 34px;">
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:18px;">
            <div class="brand-mark" style="width: 56px; height: 56px; border-radius: 14px;">
              <picture>
                <source srcset="/images/logo-icon.webp" type="image/webp" />
                <img src="/images/logo-icon.png" width="56" height="56" alt="dot and sphere logo mark" />
              </picture>
            </div>
            <div>
              <div class="section-kicker" style="margin-bottom:4px;">Editorial &amp; NDA Integrity</div>
              <h2 style="margin-bottom:0;">Zero Fabricated Stories, Zero Synthetic Metrics</h2>
            </div>
          </div>
          <p style="font-size: 15.5px; line-height: 1.7;">
            We do not publish fabricated stories or placeholder testimonials. Most client systems we build sit behind strict mutual non-disclosure agreements and proprietary intellectual property assignments. Named client breakdowns are published only when a partner explicitly authorizes disclosure in writing—never invented to fill a marketing grid.
          </p>
        </div>

        <div class="section-header">
          <div>
            <div class="section-kicker">How Buyers Verify Us</div>
            <h2 class="section-title">Four-Step Engineering Verification Framework</h2>
          </div>
          <p class="section-desc">
            Before committing to a full engagement, founders and engineering leaders can inspect our craft directly across these four proof points.
          </p>
        </div>

        <div class="grid-2">
          <article class="card">
            <div class="section-kicker">01 // Reference Blueprints</div>
            <h3>Architecture RFC Walkthroughs</h3>
            <p>
              Examine our non-client <a href="/case-studies" style="text-decoration:underline;font-weight:600;">Reference Architecture Blueprints</a> covering PostgreSQL Row-Level Security, idempotent billing webhooks, permission-aware RAG, and high-throughput API gateways.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">02 // Live First-Party Craft</div>
            <h3>Production Systems You Can Test Today</h3>
            <p>
              Audit our <a href="/portfolio" style="text-decoration:underline;font-weight:600;">First-Party Portfolio</a>—including the Three.js WebGL universe, isometric 3D comparison arena, <span class="mono">OpenAPI 3.1</span> contract, and static performance pipeline live on this site.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">03 // Transparent Standards</div>
            <h3>Open Playbooks, Security &amp; Legal Terms</h3>
            <p>
              Read our <a href="/docs" style="text-decoration:underline;font-weight:600;">Engineering Documentation</a>, <a href="/security" style="text-decoration:underline;font-weight:600;">Zero-Trust Security Practices</a>, and <a href="/legal" style="text-decoration:underline;font-weight:600;">Master Services Agreement</a> terms upfront—no hidden lock-in clauses.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">04 // Milestone Accountability</div>
            <h3>Live Staging Pull Requests From Week One</h3>
            <p>
              Every engagement runs inside your organization's Git repository with automated CI checks, weekly staging demos, and clean pull requests reviewed directly with our principal architects.
            </p>
          </article>
        </div>

        <div class="tag-row" style="margin-top: 28px;">
          <a href="/case-studies" class="tag-pill">Reference Blueprints →</a>
          <a href="/portfolio" class="tag-pill">First-Party Portfolio →</a>
          <a href="/solutions" class="tag-pill">Software Solutions →</a>
          <a href="/services" class="tag-pill">Explore Services →</a>
          <a href="/docs" class="tag-pill">Documentation Portal →</a>
          <a href="/contact" class="tag-pill">Start a Scope Discussion →</a>
        </div>
      </div>
    </section>`,
  },

  // 7. /docs
  {
    route: '/docs',
    outputFile: 'docs/index.html',
    title: docsTitle,
    description: docsDesc,
    robots: 'index, follow',
    ogType: 'article',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: docsBreadcrumbs,
    h1: 'Engineering Standards, Architecture & Delivery Playbook.',
    schemas: [
      webPageSchema({
        url: '/docs',
        name: docsTitle,
        description: docsDesc,
        type: 'TechArticle',
      }),
      breadcrumbSchema(docsBreadcrumbs),
    ],
    markdownSummary: `# dot and sphere — API & Engineering Documentation

- **Onboarding & Discovery:** Repo ownership, Architecture RFCs, weekly staging demos.
- **Modular Architecture:** Decoupled transport/domain/persistence layers, Terraform IaC, idempotency keys.
- **API Endpoints:**
  - \`GET /api/services\` & \`HEAD /api/services\` (optional \`?category=cloud-ai|security-data|product-mesh\`)
  - \`POST /api/contact\` (required JSON: \`name\`, \`email\`, \`notes\`; optional \`company\`, \`phone\`, \`service\`, \`engagement\`, \`timeline\`; \`_gotcha\` honeypot; 5 req/60s rate limit)
  - Discovery manifests: \`/openapi.json\`, \`/.well-known/api-catalog\`, \`/llms.txt\`, \`/llms-full.txt\`, and \`Accept: text/markdown\` content negotiation.
- **Security & Handover:** OIDC/SAML RBAC, KMS secrets, audit logs, 100% client IP ownership.`,
    sitemapPriority: 0.9,
    sitemapChangefreq: 'weekly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: docsBreadcrumbs,
      kicker: 'DOCUMENTATION PORTAL',
      h1: 'Engineering Standards, Architecture &amp; Delivery Playbook.',
      lead: 'How dot and sphere structures repositories, REST APIs, authentication, security controls, AI agent discovery manifests, and 100% client IP handover.',
      actionsHtml: `<a href="/openapi.json" class="btn btn-primary">View OpenAPI 3.1 Spec →</a>
        <a href="/contact" class="btn btn-secondary">Contact Engineering</a>`,
    })}

    <section class="section">
      <div class="container docs-layout">
        <aside class="docs-sidebar">
          <p class="docs-index-label">Documentation Index</p>
          <ul class="docs-nav">
            <li><a href="#onboarding" class="active">1. Client Onboarding</a></li>
            <li><a href="#architecture">2. Architecture Blueprints</a></li>
            <li><a href="#api-auth">3. API &amp; Agent Reference</a></li>
            <li><a href="#security-compliance">4. Security &amp; Zero-Trust</a></li>
            <li><a href="#delivery-handover">5. Delivery &amp; IP Handover</a></li>
          </ul>
        </aside>

        <div class="docs-content">
          <article id="onboarding" class="doc-section">
            <div class="section-kicker">01 // Getting Started</div>
            <h2>Client Onboarding &amp; Discovery</h2>
            <p>Every engagement begins with a structured technical discovery phase so expectations, boundaries, and deliverables are crystal clear before implementation starts.</p>
            <ul>
              <li><strong>Repository &amp; Access Setup:</strong> Dedicated GitHub/GitLab organization or client-owned repo with branch protection and CI checks enabled from day one.</li>
              <li><strong>Architecture RFC:</strong> Written specification covering domain entities, tenant isolation strategy, third-party integrations, and deployment topology.</li>
              <li><strong>Milestone Cadence:</strong> Weekly async updates paired with live staging demos so stakeholders inspect real working software continuously.</li>
            </ul>
          </article>

          <article id="architecture" class="doc-section">
            <div class="section-kicker">02 // System Design</div>
            <h2>Modular Architecture Standards</h2>
            <p>We avoid tangled monoliths and premature microservice sprawl by organizing systems around clear domain boundaries and typed interfaces.</p>
            <ul>
              <li><strong>Clear Layer Separation:</strong> Transport/API validation, domain services, and persistence adapters remain cleanly decoupled.</li>
              <li><strong>Reproducible Environments:</strong> Infrastructure as Code (Terraform / container manifests) ensures staging and production match reliably.</li>
              <li><strong>Graceful Failure Handling:</strong> Idempotency keys, dead-letter queues, and explicit timeouts prevent cascading failures.</li>
            </ul>
            <p style="margin-top: 12px;">Explore our <a href="/technologies" style="text-decoration:underline;font-weight:600;color:var(--c-900);">Technology Stack</a> and <a href="/case-studies" style="text-decoration:underline;font-weight:600;color:var(--c-900);">Reference Architecture Blueprints</a> for applied examples.</p>
          </article>

          <article id="api-auth" class="doc-section">
            <div class="section-kicker">03 // Connectivity &amp; Discovery</div>
            <h2>API &amp; Agent Integration Reference</h2>
            <p>All APIs built by dot and sphere follow consistent versioning, strict input validation, and structured error envelopes. Below is the exact specification for our live public endpoints and machine-readable discovery files.</p>

            <h3>Live Public Endpoints</h3>
            <div class="table-wrap" style="margin-top: 10px;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Method &amp; Path</th>
                    <th>Parameters / Request Body</th>
                    <th>Behavior &amp; Response Fields</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="mono"><strong>GET</strong> /api/services<br/><strong>HEAD</strong> /api/services</td>
                    <td>Optional query <span class="mono">?category=cloud-ai | security-data | product-mesh</span></td>
                    <td>Returns <span class="mono">ok</span>, <span class="mono">requestId</span>, <span class="mono">company</span>, <span class="mono">headquarters</span>, <span class="mono">url</span>, <span class="mono">contactEmail</span>, <span class="mono">differentiator</span>, <span class="mono">services</span>, <span class="mono">engagementModels</span>, and <span class="mono">links</span>. Invalid category returns <span class="mono">400 INVALID_CATEGORY</span>.</td>
                  </tr>
                  <tr>
                    <td class="mono"><strong>POST</strong> /api/contact</td>
                    <td>JSON (<span class="mono">Content-Type: application/json</span>): required <span class="mono">name</span> (2–120 chars), <span class="mono">email</span>, <span class="mono">notes</span> (10–4000 chars); optional <span class="mono">company</span>, <span class="mono">phone</span>, <span class="mono">service</span>, <span class="mono">engagement</span>, <span class="mono">timeline</span>; keep <span class="mono">_gotcha</span> honeypot empty.</td>
                    <td>Rate limited to <strong>5 requests / 60s</strong> per IP. Status codes: <span class="mono">200</span>, <span class="mono">400</span> (<span class="mono">VALIDATION_ERROR</span>, <span class="mono">INVALID_EMAIL</span>, <span class="mono">INVALID_JSON</span>), <span class="mono">405</span> (<span class="mono">METHOD_NOT_ALLOWED</span>), <span class="mono">415</span> (<span class="mono">UNSUPPORTED_MEDIA_TYPE</span>), <span class="mono">429</span> (<span class="mono">RATE_LIMITED</span>), <span class="mono">502</span> (<span class="mono">UPSTREAM_EMAIL_FAILED</span>).</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3>Machine-Readable Discovery &amp; Markdown Negotiation</h3>
            <ul>
              <li><strong>OpenAPI 3.1 Contract:</strong> <a href="/openapi.json" style="text-decoration:underline;color:var(--c-900);">/openapi.json</a> defines full request/response schemas and <span class="mono">ErrorResponse</span> envelopes.</li>
              <li><strong>RFC 9727 API Catalog:</strong> <a href="/.well-known/api-catalog" style="text-decoration:underline;color:var(--c-900);">/.well-known/api-catalog</a> exposes standard linkset metadata.</li>
              <li><strong>AI Agent Briefings:</strong> <a href="/llms.txt" style="text-decoration:underline;color:var(--c-900);">/llms.txt</a> and <a href="/llms-full.txt" style="text-decoration:underline;color:var(--c-900);">/llms-full.txt</a> summarize capabilities for LLM tools.</li>
              <li><strong>HTTP Content Negotiation:</strong> Send <span class="mono">Accept: text/markdown</span> to canonical routes to receive clean Markdown summaries with <span class="mono">Vary: Accept</span>.</li>
            </ul>

            <pre class="code-block mono">// Standard Success Envelope (POST /api/contact)
{
  "ok": true,
  "requestId": "req_01j8x4a2c9ef",
  "id": "email_..."
}

// Standard Error Envelope (/openapi.json ErrorResponse)
{
  "ok": false,
  "requestId": "req_01j8x4a2c9ef",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Missing or invalid required fields: name (2+ chars), email, and notes (10+ chars).",
    "hint": "Include non-empty name, valid work email, and project overview notes."
  }
}

# Request Markdown representation via Edge Proxy
curl -H "Accept: text/markdown" https://dot-and-sphere.vercel.app/services</pre>
          </article>

          <article id="security-compliance" class="doc-section">
            <div class="section-kicker">04 // Security</div>
            <h2>Security &amp; Zero-Trust Baseline</h2>
            <p>Security controls are verified in code review and CI rather than treated as a pre-launch checklist. See our dedicated <a href="/security" style="text-decoration:underline;font-weight:600;color:var(--c-900);">Security Practices</a> page for full procurement details.</p>
            <ul>
              <li><strong>Authentication &amp; RBAC:</strong> OIDC/SAML enterprise SSO support, short-lived signed tokens, and server-side permission checks on every route.</li>
              <li><strong>Data Protection:</strong> TLS in transit, encrypted secrets management (never hardcoded in client bundles), and strict tenant query scoping.</li>
              <li><strong>Auditability:</strong> Structured immutable logs for administrative actions, role changes, and sensitive data access.</li>
            </ul>
          </article>

          <article id="delivery-handover" class="doc-section">
            <div class="section-kicker">05 // Ownership</div>
            <h2>Delivery, Documentation &amp; IP Handover</h2>
            <p>Upon milestone completion or final transition, your internal team receives complete operational control:</p>
            <ul>
              <li>100% source code and commit history under your organization's ownership (governed by our <a href="/legal" style="text-decoration:underline;color:var(--c-900);">MSA &amp; IP Assignment terms</a>).</li>
              <li>Environment variable reference, deployment runbooks, and local setup guides.</li>
              <li>Recorded or live architectural walkthroughs for your engineering staff.</li>
            </ul>
          </article>
        </div>
      </div>
    </section>`,
  },

  // 8. /contact
  {
    route: '/contact',
    outputFile: 'contact.html',
    title: contactTitle,
    description: contactDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: contactBreadcrumbs,
    h1: 'Discuss Your Architecture Directly With Our Engineers.',
    schemas: [
      contactPageSchema({ url: '/contact', name: contactTitle, description: contactDesc }),
      breadcrumbSchema(contactBreadcrumbs),
    ],
    markdownSummary: `# Contact dot and sphere

Submit a software project inquiry directly to our engineering leads:
- **Web Form:** [${SITE_CONFIG.baseUrl}/contact](${SITE_CONFIG.baseUrl}/contact)
- **Programmatic Intake:** \`POST ${SITE_CONFIG.baseUrl}/api/contact\` with JSON \`{ name, email, service, notes }\`
- **Primary Email:** \`${SITE_CONFIG.emails.primary}\` (Copy: \`${SITE_CONFIG.emails.secondary}\`)`,
    sitemapPriority: 0.85,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: contactBreadcrumbs,
      kicker: 'PROJECT SCOPING &amp; CONTACT',
      h1: 'Discuss Your Architecture Directly With Our Engineers.',
      lead: 'Share your requirements below. Every submission is routed directly to our engineering leads so we can review your scope and respond with concrete next steps.',
    })}

    <section class="section">
      <div class="container split-layout" style="grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);">
        <div>
          <div class="section-kicker">What Happens Next</div>
          <h2 class="section-title" style="margin-bottom: 14px;">Structured Onboarding Process</h2>
          <p style="font-size: 15px; color: var(--c-700); line-height: 1.65;">
            Because dot and sphere works with only a few clients at a time, every inquiry is reviewed personally by a principal architect—never an automated sales script.
          </p>

          <div class="info-cards">
            <div class="info-card">
              <strong>01. Scope &amp; Feasibility Review</strong>
              <span>We review your goals, existing stack, security requirements, and target launch window within one business day.</span>
            </div>
            <div class="info-card">
              <strong>02. Architecture Call</strong>
              <span>A focused 45-minute technical call with the engineers who would actually design and build your system.</span>
            </div>
            <div class="info-card">
              <strong>03. Written Blueprint &amp; Legal Contract</strong>
              <span>Clear deliverables, milestones, IP ownership terms, and transparent pricing before any commitment.</span>
            </div>
            <div class="info-card">
              <strong>Direct Email Channels</strong>
              <span>Primary: <span class="mono">connect.btonot@gmail.com</span><br/>Copy / Escalation: <span class="mono">ambevleaf@gmail.com</span></span>
            </div>
          </div>

          <div class="tag-row" style="margin-top: 20px;">
            <a href="/services" class="tag-pill">Compare Services →</a>
            <a href="/legal" class="tag-pill">MSA &amp; NDA Terms →</a>
            <a href="/security" class="tag-pill">Security Practices →</a>
          </div>
        </div>

        <div class="form-panel">
          <h2 style="font-size: 22px; font-weight: 800; margin-bottom: 6px; color: var(--c-900);">Project Inquiry Form</h2>
          <p style="font-size: 13.5px; color: var(--c-700); margin-bottom: 22px;">Provide complete details so our architects can prepare meaningfully.</p>

          <form id="contact-form" class="form-grid">
            <input id="c-gotcha" name="_gotcha" type="text" autocomplete="off" tabindex="-1" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0;width:1px;height:1px;" />
            <div class="form-field">
              <label for="c-name">Full Name *</label>
              <input id="c-name" type="text" placeholder="Your full name" required />
            </div>
            <div class="form-field">
              <label for="c-email">Work Email *</label>
              <input id="c-email" type="email" placeholder="you@company.com" required />
            </div>
            <div class="form-field">
              <label for="c-company">Company / Organization</label>
              <input id="c-company" type="text" placeholder="Company name" />
            </div>
            <div class="form-field">
              <label for="c-phone">Phone / WhatsApp</label>
              <input id="c-phone" type="tel" placeholder="+91 / +1 ..." />
            </div>
            <div class="form-field">
              <label for="c-service">Primary Service *</label>
              <select id="c-service">
                <option>Cloud Platforms &amp; Multi-Tenant SaaS</option>
                <option>Applied AI &amp; Autonomous Workflows</option>
                <option>Zero-Trust Security &amp; Compliance</option>
                <option>Real-Time Data Lakes &amp; Telemetry</option>
                <option>Web, Mobile &amp; 3D Spatial Apps</option>
                <option>Global API Mesh &amp; Enterprise Sync</option>
              </select>
            </div>
            <div class="form-field">
              <label for="c-engagement">Engagement Model</label>
              <select id="c-engagement">
                <option>End-to-End SaaS Platform</option>
                <option>Dedicated Product Pod</option>
                <option>Global Cloud &amp; SRE</option>
                <option>Architecture Audit / Advisory</option>
              </select>
            </div>
            <div class="form-field full">
              <label for="c-timeline">Target Timeline</label>
              <select id="c-timeline">
                <option>Immediate (Within 2 weeks)</option>
                <option>This Quarter (1–3 months)</option>
                <option>Planning Phase (3+ months)</option>
              </select>
            </div>
            <div class="form-field full">
              <label for="c-notes">Detailed Project Scope *</label>
              <textarea id="c-notes" rows="5" placeholder="Describe what you are building, key technical challenges, integrations, and goals..." required></textarea>
            </div>
            <div class="form-field full">
              <button id="c-submit" type="submit" class="btn btn-primary" style="width: 100%;">Submit Project Details</button>
              <div id="c-status" class="form-status" role="status"></div>
            </div>
          </form>
        </div>
      </div>
    </section>`,
    extraBodyScripts: `  <script>
    const form = document.getElementById('contact-form');
    const btn = document.getElementById('c-submit');
    const statusBox = document.getElementById('c-status');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      btn.disabled = true;
      btn.textContent = 'Sending Inquiry...';
      statusBox.classList.remove('visible', 'error');

      const payload = {
        _gotcha: document.getElementById('c-gotcha')?.value.trim() || '',
        name: document.getElementById('c-name').value.trim(),
        email: document.getElementById('c-email').value.trim(),
        company: document.getElementById('c-company').value.trim(),
        phone: document.getElementById('c-phone').value.trim(),
        service: document.getElementById('c-service').value,
        engagement: document.getElementById('c-engagement').value,
        timeline: document.getElementById('c-timeline').value,
        notes: document.getElementById('c-notes').value.trim(),
      };

      try {
        const resp = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await resp.json();
        if (resp.ok && data.ok) {
          statusBox.textContent = \`Thank you, \${payload.name}. Your full project brief was delivered to connect.btonot@gmail.com (copy to ambevleaf@gmail.com) (Ref: \${data.id || 'sent'}).\`;
          statusBox.classList.add('visible');
          form.reset();
        } else {
          throw new Error(data?.error?.message || data?.error || 'Inquiry delivery failed.');
        }
      } catch (err) {
        statusBox.textContent = \`Delivery error: \${err.message}\`;
        statusBox.classList.add('visible', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Project Details';
      }
    });
  </script>`,
  },

  // 9. /security
  {
    route: '/security',
    outputFile: 'security.html',
    title: securityTitle,
    description: securityDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: securityBreadcrumbs,
    h1: 'Zero-Trust Security Practices & Compliance-Ready Design.',
    schemas: [
      webPageSchema({ url: '/security', name: securityTitle, description: securityDesc }),
      breadcrumbSchema(securityBreadcrumbs),
    ],
    markdownSummary: `# Zero-Trust Security Practices — dot and sphere Engineering

dot and sphere designs security controls into every software layer:
- **SDLC Gates:** Threat modeling during Architecture RFC, peer code review, dependency & secret scanning in CI.
- **Tenant Isolation:** PostgreSQL Row-Level Security (RLS) and server-side workspace authorization on every query.
- **Identity & Access:** OIDC, SAML enterprise SSO, OAuth 2.1, short-lived tokens, granular RBAC.
- **Encryption & Secrets:** TLS in transit, encryption at rest, KMS-managed credentials, zero client-bundle secrets.
- **Compliance-Ready Architecture Patterns:** Engineering controls aligned with HIPAA, PCI-DSS scope minimization, India DPDP Act, and GDPR (without misrepresenting third-party certifications).
- **Vulnerability Disclosure:** Report security concerns directly to \`connect.btonot@gmail.com\`.`,
    sitemapPriority: 0.8,
    sitemapChangefreq: 'monthly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: securityBreadcrumbs,
      kicker: 'SECURITY & COMPLIANCE-READY ARCHITECTURE',
      h1: 'Zero-Trust Security Practices &amp; Compliance-Ready Design.',
      lead: 'Security at dot and sphere is engineered at the schema, identity, and CI pipeline level—never bolted on before launch. We build compliance-ready cloud architectures designed for enterprise security due diligence.',
      actionsHtml: `<a href="/contact" class="btn btn-primary">Discuss Security Requirements →</a>
        <a href="/docs#security-compliance" class="btn btn-secondary">Read Security Baseline</a>`,
    })}

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-kicker">Defense-in-Depth Controls</div>
            <h2 class="section-title">Six Pillars of Our Engineering Security Posture</h2>
          </div>
          <p class="section-desc">
            Every production SaaS platform, API gateway, and custom operational tool follows these baseline engineering safeguards.
          </p>
        </div>

        <div class="grid-3">
          <article class="card">
            <div class="section-kicker">01 // SDLC Gates</div>
            <h3>Threat Modeling &amp; CI Security</h3>
            <p>
              Security begins in the written Architecture RFC with explicit abuse-case mapping, followed by mandatory pull-request review, automated dependency vulnerability scanning, and secret-leak detection in CI.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">02 // Tenant Isolation</div>
            <h3>Strict Multi-Tenant Boundaries</h3>
            <p>
              Every tenant query is guarded by both server-side authorization middleware and database-level PostgreSQL Row-Level Security (RLS) so cross-workspace leakage is structurally prevented.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">03 // Identity &amp; Access</div>
            <h3>OIDC, SAML, OAuth 2.1 &amp; RBAC</h3>
            <p>
              We implement enterprise identity federation (SAML / OIDC), short-lived signed session tokens, scoped API credentials, and fine-grained Role-Based Access Control enforced on every endpoint.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">04 // Secrets &amp; Encryption</div>
            <h3>TLS, KMS &amp; Key Hygiene</h3>
            <p>
              Data is encrypted in transit via TLS and at rest using cloud KMS-managed keys. API secrets and signing credentials stay strictly in server runtime environments—never exposed in client bundles or Git history.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">05 // Auditability</div>
            <h3>Immutable Audit Logging</h3>
            <p>
              Administrative actions, role escalations, SSO logins, and sensitive data exports emit structured, tamper-evident audit trails with correlation request IDs for incident investigation.
            </p>
          </article>

          <article class="card">
            <div class="section-kicker">06 // Privacy Frameworks</div>
            <h3>India DPDP &amp; GDPR Alignment</h3>
            <p>
              Data minimization, clear retention windows, consent-gated browser telemetry, and user export/deletion workflows are designed into products operating under the India DPDP Act and EU GDPR.
            </p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-cement">
      <div class="container split-layout">
        <div class="card">
          <div class="section-kicker">Honest Compliance Framing</div>
          <h2>Compliance-Ready Architecture Patterns</h2>
          <p>
            We design software systems with compliance-ready architecture patterns aligned with HIPAA, PCI-DSS scope minimization (via tokenized payment processors), and SOC 2 engineering controls—so your organization can complete formal audits cleanly without rewriting core infrastructure.
          </p>
          <p style="margin-top: 12px;">
            In keeping with our zero-fabrication commitment, we distinguish clearly between <strong>architectural readiness</strong> and third-party organizational certifications: we build the technical controls your auditors inspect without misrepresenting third-party audit badges.
          </p>
          <div class="tag-row" style="margin-top: 16px;">
            <a href="/industries/healthcare" class="tag-pill">Healthcare Security →</a>
            <a href="/industries/fintech" class="tag-pill">Fintech Controls →</a>
            <a href="/legal" class="tag-pill">Mutual NDA &amp; MSA →</a>
          </div>
        </div>

        <aside class="callout-dark">
          <div class="section-kicker">Responsible Disclosure</div>
          <h3>Vulnerability Reporting Channel</h3>
          <p>
            If you discover a potential security issue on any <span class="mono">dot-and-sphere.vercel.app</span> endpoint or public asset, please report it responsibly with reproduction steps directly to our engineering team.
          </p>
          <ul class="callout-list">
            <li><strong>Primary Security Inbox:</strong> <span class="mono">connect.btonot@gmail.com</span></li>
            <li><strong>Escalation Copy:</strong> <span class="mono">ambevleaf@gmail.com</span></li>
            <li><strong>Scope:</strong> Web routes, <span class="mono">/api/services</span>, <span class="mono">/api/contact</span>, and edge headers.</li>
          </ul>
          <div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 10px;">
            <a href="/contact" class="btn btn-dark">Contact Engineering →</a>
            <a href="/privacy" class="btn btn-secondary">Privacy Policy</a>
          </div>
        </aside>
      </div>
    </section>`,
  },

  // 10. /legal
  {
    route: '/legal',
    outputFile: 'legal.html',
    title: legalTitle,
    description: legalDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: legalBreadcrumbs,
    h1: 'Legal Contract & Master Services Framework.',
    schemas: [
      webPageSchema({ url: '/legal', name: legalTitle, description: legalDesc }),
      breadcrumbSchema(legalBreadcrumbs),
    ],
    markdownSummary: `# Legal Contract & Master Services Framework — dot and sphere

- **MSA & SOW:** Written deliverables, milestone schedule, fee transparency, and designated technical contacts.
- **100% IP Assignment:** Upon full milestone payment, all custom source code, schemas, UI components, and documentation belong exclusively to the Client.
- **Mutual NDA:** Strict confidentiality covering business logic, credentials, architecture diagrams, and data.
- **Clean Handover:** Staging pull requests, written change requests, and clean repository exit.`,
    sitemapPriority: 0.5,
    sitemapChangefreq: 'yearly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: legalBreadcrumbs,
      kicker: 'LEGAL CONTRACT • MASTER SERVICES AGREEMENT',
      h1: 'Legal Contract &amp; Master Services Framework.',
      lead: 'Clear, balanced commercial terms protecting your intellectual property, confidentiality, and delivery milestones.',
    })}

    <section class="section">
      <div class="container legal-wrap">
        <article class="legal-card">
          <h2>1. Master Services Agreement (MSA) &amp; Statements of Work (SOW)</h2>
          <p>Every client engagement with dot and sphere is formalized through a written Master Services Agreement paired with a specific Statement of Work detailing:</p>
          <ul>
            <li>Defined engineering deliverables, architecture boundaries, and acceptance criteria.</li>
            <li>Milestone schedule, sprint cadence, and transparent fee structure.</li>
            <li>Designated technical points of contact on both sides.</li>
          </ul>
        </article>

        <article class="legal-card">
          <h2>2. Intellectual Property Assignment</h2>
          <p>Upon full payment of the corresponding milestone invoices, 100% of custom source code, database schemas, UI components, and technical documentation created specifically for the Client are assigned exclusively to the Client. Open-source libraries remain governed by their respective permissive licenses.</p>
        </article>

        <article class="legal-card">
          <h2>3. Mutual Confidentiality (NDA)</h2>
          <p>Both parties agree to protect proprietary business logic, credentials, architecture diagrams, customer data, and commercial terms with strict confidentiality, limiting access strictly to personnel directly executing the engagement.</p>
        </article>

        <article class="legal-card">
          <h2>4. Acceptance, Changes &amp; Handover</h2>
          <ul>
            <li><strong>Milestone Review:</strong> Clients receive staging access and repository pull requests to verify deliverables against SOW acceptance criteria.</li>
            <li><strong>Change Requests:</strong> Scope additions are estimated and approved in writing before implementation so budgets remain predictable.</li>
            <li><strong>Clean Exit:</strong> Even upon early termination, all paid work-in-progress, repositories, and deployment docs are handed over cleanly.</li>
          </ul>
        </article>

        <article class="legal-card" style="background: var(--c-200);">
          <h2>Related Legal &amp; Trust Documents</h2>
          <p style="margin-bottom: 14px;">Review our companion policies governing website usage, security, data protection, and cookies:</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <a href="/security" class="btn btn-secondary btn-sm">Security Practices</a>
            <a href="/privacy" class="btn btn-secondary btn-sm">Privacy Policy</a>
            <a href="/terms" class="btn btn-secondary btn-sm">Terms &amp; Conditions</a>
            <a href="/cookies" class="btn btn-secondary btn-sm">Cookie Policy</a>
            <a href="/cookie-preferences" class="btn btn-primary btn-sm">Cookie Preferences</a>
          </div>
        </article>
      </div>
    </section>`,
  },

  // 11. /privacy
  {
    route: '/privacy',
    outputFile: 'privacy.html',
    title: privacyTitle,
    description: privacyDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: privacyBreadcrumbs,
    h1: 'Privacy Policy',
    schemas: [
      webPageSchema({ url: '/privacy', name: privacyTitle, description: privacyDesc }),
      breadcrumbSchema(privacyBreadcrumbs),
    ],
    markdownSummary: `# Privacy Policy — dot and sphere

Effective Date: November 2026 • dot and sphere (India)

- Collects only inquiry details voluntarily submitted via contact forms plus local cookie preference storage.
- Never sells, rents, or trades personal data to third-party advertisers.
- Inquiry routing delivers messages to \`connect.btonot@gmail.com\` and \`ambevleaf@gmail.com\`.
- Supports access, correction, and deletion requests under the India DPDP Act and GDPR.`,
    sitemapPriority: 0.4,
    sitemapChangefreq: 'yearly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: privacyBreadcrumbs,
      kicker: 'LEGAL • PRIVACY POLICY',
      h1: 'Privacy Policy',
      lead: 'Effective Date: November 2026 • dot and sphere (India)',
    })}

    <section class="section">
      <div class="container legal-wrap">
        <article class="legal-card">
          <h2>1. Information We Collect</h2>
          <p>When you submit a project inquiry or contact request on dot and sphere, we collect only the details you voluntarily provide:</p>
          <ul>
            <li><strong>Contact Information:</strong> Your full name, work email address, company name, and optional phone/WhatsApp number.</li>
            <li><strong>Project Scope Details:</strong> Selected service area, engagement model, timeline, and technical requirements you enter in the message box.</li>
            <li><strong>Preference Storage:</strong> Local browser storage entries for your cookie consent choices.</li>
          </ul>
        </article>

        <article class="legal-card">
          <h2>2. How We Use Your Information</h2>
          <p>Your information is used strictly to evaluate your technical inquiry, communicate with you regarding software architecture or engineering services, and maintain site security. We do not sell, rent, or trade your personal data to third-party advertisers.</p>
        </article>

        <article class="legal-card">
          <h2>3. Email Delivery &amp; Sub-Processors</h2>
          <p>Contact form submissions are transmitted securely via our transactional email delivery provider to our engineering inbox (<span class="mono">connect.btonot@gmail.com</span> and <span class="mono">ambevleaf@gmail.com</span>) solely to respond to your inquiry.</p>
        </article>

        <article class="legal-card">
          <h2>4. Data Retention &amp; Your Rights</h2>
          <p>Under the Digital Personal Data Protection (DPDP) Act (India) and applicable international privacy frameworks (including GDPR), you may request access to, correction of, or deletion of your inquiry data at any time by writing to <span class="mono">connect.btonot@gmail.com</span>.</p>
        </article>

        <article class="legal-card" style="background: var(--c-200);">
          <h2>Related Trust &amp; Legal Policies</h2>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">
            <a href="/security" class="btn btn-secondary btn-sm">Security Practices</a>
            <a href="/legal" class="btn btn-secondary btn-sm">Legal Contract (MSA)</a>
            <a href="/terms" class="btn btn-secondary btn-sm">Terms &amp; Conditions</a>
            <a href="/cookies" class="btn btn-secondary btn-sm">Cookie Policy</a>
          </div>
        </article>
      </div>
    </section>`,
  },

  // 12. /terms
  {
    route: '/terms',
    outputFile: 'terms.html',
    title: termsTitle,
    description: termsDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: termsBreadcrumbs,
    h1: 'Terms & Conditions',
    schemas: [
      webPageSchema({ url: '/terms', name: termsTitle, description: termsDesc }),
      breadcrumbSchema(termsBreadcrumbs),
    ],
    markdownSummary: `# Terms & Conditions — dot and sphere

Effective Date: November 2026 • dot and sphere

- Governs access to the dot and sphere website, docs portal, and inquiry endpoints.
- Commercial engineering work is governed by an executed Master Services Agreement (/legal).
- Governed by the laws of India.`,
    sitemapPriority: 0.4,
    sitemapChangefreq: 'yearly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: termsBreadcrumbs,
      kicker: 'LEGAL • TERMS &amp; CONDITIONS',
      h1: 'Terms &amp; Conditions',
      lead: 'Effective Date: November 2026 • dot and sphere',
    })}

    <section class="section">
      <div class="container legal-wrap">
        <article class="legal-card">
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing or using the dot and sphere website, documentation portal, or inquiry forms, you agree to these Terms &amp; Conditions. Commercial software engineering engagements are additionally governed by an executed Master Services Agreement (see <a href="/legal" style="text-decoration:underline;color:var(--c-900);">Legal Contract</a>).</p>
        </article>

        <article class="legal-card">
          <h2>2. Intellectual Property</h2>
          <p>All brand marks, visual assets, 3D scenes, documentation, and site content published on this domain belong to dot and sphere unless otherwise stated. Client-commissioned software deliverables and custom source code are assigned to the client upon full milestone settlement as defined in the applicable Statement of Work.</p>
        </article>

        <article class="legal-card">
          <h2>3. Acceptable Use</h2>
          <ul>
            <li>You agree not to probe, disrupt, scrape, or attempt unauthorized access to any API endpoint or infrastructure.</li>
            <li>Contact and scoping forms must be used strictly for legitimate business and engineering inquiries.</li>
          </ul>
        </article>

        <article class="legal-card">
          <h2>4. Limitation of Liability &amp; Governing Law</h2>
          <p>Information on this website is provided for general informational purposes and does not constitute a binding service warranty until formalized in a signed contract. These terms are governed by the laws of India.</p>
        </article>

        <article class="legal-card" style="background: var(--c-200);">
          <h2>Companion Policies</h2>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">
            <a href="/legal" class="btn btn-secondary btn-sm">Legal Contract (MSA)</a>
            <a href="/privacy" class="btn btn-secondary btn-sm">Privacy Policy</a>
            <a href="/security" class="btn btn-secondary btn-sm">Security Practices</a>
            <a href="/cookies" class="btn btn-secondary btn-sm">Cookie Policy</a>
          </div>
        </article>
      </div>
    </section>`,
  },

  // 13. /cookies
  {
    route: '/cookies',
    outputFile: 'cookies.html',
    title: cookiesTitle,
    description: cookiesDesc,
    robots: 'index, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: cookiesBreadcrumbs,
    h1: 'Cookie Policy',
    schemas: [
      webPageSchema({ url: '/cookies', name: cookiesTitle, description: cookiesDesc }),
      breadcrumbSchema(cookiesBreadcrumbs),
    ],
    markdownSummary: `# Cookie Policy — dot and sphere

dot and sphere minimizes browser storage and runs zero third-party ad-network trackers.
- \`dot_sphere_cookie_consent_v1\`: Strictly necessary consent state.
- Optional Flags: Performance Telemetry & Region Preferences configurable on [/cookie-preferences](/cookie-preferences).`,
    sitemapPriority: 0.3,
    sitemapChangefreq: 'yearly',
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: cookiesBreadcrumbs,
      kicker: 'LEGAL • COOKIE POLICY',
      h1: 'Cookie Policy',
      lead: 'Transparent explanation of browser storage and cookies used by dot and sphere.',
    })}

    <section class="section">
      <div class="container legal-wrap">
        <article class="legal-card">
          <h2>1. How We Use Cookies &amp; Local Storage</h2>
          <p>dot and sphere minimizes tracking. We do not run third-party ad-network trackers. We use browser storage strictly to remember your privacy consent choices, maintain form/session integrity, and optionally remember UI preferences.</p>
        </article>

        <article class="legal-card">
          <h2>2. Categories &amp; Storage Keys</h2>
          <div class="table-wrap" style="margin-top: 14px;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Key / Mechanism</th>
                  <th>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Strictly Necessary</strong></td>
                  <td class="mono">dot_sphere_cookie_consent_v1</td>
                  <td>Stores your consent decision so the cookie banner respects your choice across pages.</td>
                </tr>
                <tr>
                  <td><strong>Performance Telemetry</strong></td>
                  <td class="mono">Optional Flag</td>
                  <td>Enables anonymous page performance diagnostics when explicitly consented.</td>
                </tr>
                <tr>
                  <td><strong>Region Preferences</strong></td>
                  <td class="mono">Optional Flag</td>
                  <td>Remembers preferred documentation and regional view settings.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>

        <article class="legal-card">
          <h2>3. Managing Your Preferences &amp; Browser Controls</h2>
          <p style="margin-bottom: 12px;">You can update or withdraw optional telemetry and regional storage consent at any time using our dedicated Cookie Preferences page, consistent with India DPDP Act and EU GDPR user control principles.</p>
          <p style="margin-bottom: 16px;">You can also clear or block browser local storage and cookies directly through your browser privacy settings; strictly necessary consent keys only persist your explicit preference choice.</p>
          <a href="/cookie-preferences" class="btn btn-primary">Open Cookie Preferences →</a>
        </article>
      </div>
    </section>`,
  },

  // 14. /cookie-preferences (noindex, follow — excluded from sitemap.xml)
  {
    route: '/cookie-preferences',
    outputFile: 'cookie-preferences.html',
    title: cookiePrefsTitle,
    description: cookiePrefsDesc,
    robots: 'noindex, follow',
    ogType: 'website',
    ogImage: SITE_CONFIG.defaultOgImage,
    breadcrumbs: cookiePrefsBreadcrumbs,
    h1: 'Cookie Preferences',
    schemas: [
      webPageSchema({
        url: '/cookie-preferences',
        name: cookiePrefsTitle,
        description: cookiePrefsDesc,
      }),
      breadcrumbSchema(cookiePrefsBreadcrumbs),
    ],
    markdownSummary: `# Cookie Preferences — dot and sphere

Manage strictly necessary, performance telemetry, and regional UI preference storage choices on dot and sphere.`,
    sitemapPriority: null,
    sitemapChangefreq: null,
    lastmod: LASTMOD,
    mainHtml: `${hero({
      breadcrumbs: cookiePrefsBreadcrumbs,
      kicker: 'PRIVACY CONTROLS',
      h1: 'Cookie Preferences',
      lead: 'Inspect and customize your active privacy and storage settings for dot and sphere.',
    })}

    <section class="section">
      <div class="container prefs-wrap">
        <div class="prefs-card">
          <div class="pref-row">
            <div>
              <strong>Strictly Necessary Cookies</strong>
              <span>Required for security, CSRF protection, and saving your consent choice. Always active.</span>
            </div>
            <input type="checkbox" checked disabled aria-label="Strictly Necessary Cookies (Always Active)" />
          </div>

          <div class="pref-row">
            <div>
              <strong>Performance Telemetry</strong>
              <span>Optional anonymous diagnostics to monitor page load reliability.</span>
            </div>
            <input id="page-ck-analytics" type="checkbox" aria-label="Performance Telemetry" />
          </div>

          <div class="pref-row">
            <div>
              <strong>Region &amp; UI Preferences</strong>
              <span>Remembers your preferred documentation and regional display choices.</span>
            </div>
            <input id="page-ck-region" type="checkbox" aria-label="Region and UI Preferences" />
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:6px;">
            <button id="save-prefs-btn" type="button" class="btn btn-primary">Save My Preferences</button>
            <button id="accept-all-prefs-btn" type="button" class="btn btn-secondary">Accept All</button>
            <button id="essential-prefs-btn" type="button" class="btn btn-secondary">Essential Only</button>
          </div>

          <div id="prefs-status" class="pref-status" role="status"></div>
        </div>
      </div>
    </section>`,
    extraBodyScripts: `  <script>
    const KEY = 'dot_sphere_cookie_consent_v1';
    const analyticsEl = document.getElementById('page-ck-analytics');
    const regionEl = document.getElementById('page-ck-region');
    const statusEl = document.getElementById('prefs-status');

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      analyticsEl.checked = Boolean(saved.analytics);
      regionEl.checked = Boolean(saved.region);
    } catch (_) {}

    function persist(mode, analytics, region) {
      analyticsEl.checked = analytics;
      regionEl.checked = region;
      localStorage.setItem(KEY, JSON.stringify({
        mode,
        necessary: true,
        analytics,
        region,
        updatedAt: new Date().toISOString(),
      }));
      statusEl.textContent = \`Preferences saved (\${mode}) at \${new Date().toLocaleTimeString()}.\`;
      statusEl.classList.add('visible');
    }

    document.getElementById('save-prefs-btn').addEventListener('click', () => {
      persist('custom', analyticsEl.checked, regionEl.checked);
    });
    document.getElementById('accept-all-prefs-btn').addEventListener('click', () => {
      persist('all', true, true);
    });
    document.getElementById('essential-prefs-btn').addEventListener('click', () => {
      persist('essential', false, false);
    });
  </script>`,
  },
];
