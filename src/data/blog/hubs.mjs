import { BLOG_TOPIC_HUBS, buildBlogHubPage } from './shared.mjs';

function selectFeaturedArticles(articles = []) {
  if (!Array.isArray(articles) || articles.length === 0) return [];
  const featured = [];
  for (const hub of BLOG_TOPIC_HUBS) {
    const firstInCluster = articles.find((item) => item.hubRoute === hub.route);
    if (firstInCluster) {
      featured.push(firstInCluster);
    }
  }
  const seen = new Set(featured.map((item) => item.route));
  for (const item of articles) {
    if (featured.length >= 6) break;
    if (!seen.has(item.route)) {
      featured.push(item);
      seen.add(item.route);
    }
  }
  return featured;
}

export function buildBlogHubPages(articles = []) {
  const safeArticles = Array.isArray(articles) ? articles : [];
  const articlesForHub = (hubRoute) =>
    safeArticles.filter((article) => article.hubRoute === hubRoute);

  const mainHub = buildBlogHubPage({
    route: '/blog',
    outputFile: 'blog/index.html',
    title: 'SaaS Engineering & Architecture Blog | dot and sphere',
    description:
      'Deep technical guides from dot and sphere Engineering on multi-tenant SaaS development, startup MVPs, cloud architecture, billing systems, and TCO planning.',
    h1: 'SaaS Engineering & Architecture Journal.',
    schemaType: 'Blog',
    kicker: 'ENGINEERING JOURNAL • FIVE SAAS CLUSTERS',
    heroLead:
      'Architectural field notes, implementation blueprints, and total-cost frameworks written by dot and sphere Engineering for founders, CTOs, and product teams.',
    primaryCta: { label: 'Discuss Your Architecture', url: '/contact' },
    secondaryCta: { label: 'Explore SaaS Services', url: '/services' },
    overviewKicker: 'Why We Publish Engineering Notes',
    overviewHeading: 'Architecture Decisions Explained Without Marketing Noise',
    overviewParagraphs: [
      'Most SaaS failures are not caused by missing UI polish—they trace back to rushed database schemas, missing tenant boundaries, non-idempotent billing webhooks, and ad-hoc AI integrations that break under real enterprise traffic.',
      '<strong>dot and sphere Engineering</strong> maintains this journal as a working technical reference for B2B founders, engineering leads, and technical evaluators. Every topic hub maps directly to concrete engineering disciplines across our <a href="/services">SaaS development services</a>, <a href="/solutions">architecture solutions</a>, <a href="/technologies">core stack</a>, and <a href="/docs">engineering documentation</a>.',
    ],
    visualKey: 'cloud',
    visualAlt: 'Multi-tenant cloud architecture and distributed SaaS engineering diagram',
    standardsList: [
      'Authored directly by dot and sphere Engineering without ghostwritten filler.',
      'Grounded in PostgreSQL Row-Level Security, OpenAPI 3.1, and zero-trust controls.',
      'Zero fabricated metrics, fake client logos, or speculative keyword fluff.',
    ],
    topicHubCards: BLOG_TOPIC_HUBS,
    hubsSectionKicker: 'Five Topic Hubs',
    hubsSectionTitle: 'Browse Engineering Guides by Discipline',
    hubsSectionDesc:
      'Select a topic hub to explore deep-dive articles across SaaS development, startup execution, architecture, business mechanics, and software TCO.',
    articles: selectFeaturedArticles(safeArticles),
    articlesSectionKicker: 'Featured Deep Dives',
    articlesSectionTitle: 'Representative Guides Across Our Five Clusters',
    articlesSectionDesc:
      'Start with a high-impact architectural reference or jump directly into one of the five topic hubs above.',
    emptyArticlesHeading: 'Five Topic Hubs Mapped Directly to Production Services',
    emptyArticlesNote:
      'Explore each of the five topic hubs above—SaaS Development, Startup Guide, SaaS Architecture, SaaS Business, and SaaS Cost & TCO—alongside our service specifications and engineering documentation.',
    pillarsKicker: 'Editorial Methodology',
    pillarsTitle: 'How Every Guide Connects Architecture to Business Outcomes',
    pillarsDesc:
      'We structure our technical writing around four repeatable engineering lenses used in production client builds.',
    pillars: [
      {
        title: 'Isolation & Security By Construction',
        body: 'Multi-tenant data boundaries, OIDC/SAML federation, workspace RBAC, and permission-aware AI retrieval are designed at the database and middleware layers before UI work begins.',
      },
      {
        title: 'Deterministic Billing, Metering & Operations',
        body: 'Subscription state machines, webhook deduplication ledgers, usage aggregation windows, and tenant-fair background queues protect revenue and availability under burst load.',
      },
      {
        title: 'Scope Discipline & Transparent TCO Planning',
        body: 'Written Architecture RFCs, strangler-fig modernization plans, and three-year build-vs-buy worksheets keep engineering budgets grounded in real complexity drivers.',
      },
      {
        title: 'Clean IP Custody & Maintainable Handover',
        body: 'Standard TypeScript, PostgreSQL, OpenAPI contracts, and reproducible Terraform pipelines ensure your internal engineering team can take ownership without vendor lock-in.',
      },
    ],
    commercialLinks: [
      { label: 'SaaS Services Hub', url: '/services' },
      { label: 'Architecture Solutions', url: '/solutions' },
      { label: 'Technology Stack', url: '/technologies' },
      { label: 'Documentation Portal', url: '/docs' },
      { label: 'Industries We Serve', url: '/industries' },
      { label: 'Start a Scope Conversation', url: '/contact' },
    ],
    ctaBand: {
      title: 'Need Principal Architects on Your Next SaaS Build?',
      body: 'Share your current system constraints, prototype audit needs, or greenfield roadmap to book a technical scoping session with dot and sphere.',
      primaryLabel: 'Request Engineering Consultation',
      primaryUrl: '/contact',
      secondaryLabel: 'Review Service Capabilities',
      secondaryUrl: '/services',
    },
    sitemapPriority: 0.85,
  });

  const saasDevelopmentHub = buildBlogHubPage({
    route: '/blog/saas-development',
    outputFile: 'blog/saas-development.html',
    crumbLabel: 'SaaS Development',
    title: 'SaaS Development Guides & Patterns | dot and sphere Blog',
    description:
      'Practical engineering guides on building B2B SaaS platforms: multi-tenant RBAC, SAML SSO, idempotent billing webhooks, zero-downtime CI/CD, and job queues.',
    h1: 'SaaS Development Guides & Engineering Patterns.',
    schemaType: 'CollectionPage',
    kicker: 'CLUSTER A • SAAS DEVELOPMENT',
    heroLead:
      'Implementation playbooks for full-stack B2B SaaS engineering—covering platform lifecycles, RBAC and SSO, idempotent billing, zero-downtime migrations, onboarding UX, and background queues.',
    primaryCta: { label: 'Explore SaaS Development Service', url: '/services/saas-development' },
    secondaryCta: { label: 'Discuss Your Build', url: '/contact' },
    overviewKicker: 'Cluster A // Core SaaS Craft',
    overviewHeading: 'Engineering Patterns That Hold Up After Launch',
    overviewParagraphs: [
      'Shipping a B2B SaaS application requires far more than scaffolding CRUD screens. Enterprise teams expect workspace-scoped permissions, single sign-on, clean onboarding flows, reliable subscription billing, and zero-downtime database deployments.',
      'This cluster pairs directly with our <a href="/services/saas-development">SaaS development service</a>, <a href="/services/api-development">API development practice</a>, and <a href="/services/saas-ui-ux-design">SaaS UI/UX design team</a> to document how production platforms are engineered end to end.',
    ],
    visualKey: 'cloud',
    visualAlt: 'B2B SaaS development lifecycle, cloud workers, and relational database architecture',
    articles: articlesForHub('/blog/saas-development'),
    articlesSectionKicker: 'Cluster A Articles',
    articlesSectionTitle: 'SaaS Development Guides & Implementation Playbooks',
    articlesSectionDesc:
      'Step-by-step patterns for B2B authentication, billing resilience, schema migrations, user activation, and tenant queue fairness.',
    emptyArticlesHeading: 'SaaS Development Engineering Curriculum',
    emptyArticlesNote:
      'Inspect our SaaS Development, API Engineering, and SaaS UI/UX service blueprints while reviewing the architectural pillars below.',
    pillarsKicker: 'Cluster A Focus Areas',
    pillarsTitle: 'Six Foundational Pillars of B2B SaaS Delivery',
    pillarsDesc:
      'Every production SaaS platform engineered at dot and sphere builds around these core operational capabilities.',
    pillars: [
      {
        title: 'Workspace-Scoped Auth, RBAC & Enterprise SSO',
        body: 'Separate global identity from per-workspace memberships, enforce server-side policy checks, and integrate SAML 2.0 or OIDC with safe Just-in-Time provisioning.',
      },
      {
        title: 'Idempotent Billing & Schema-Safe CI/CD',
        body: 'Verify payment webhooks cryptographically, deduplicate events inside ACID database transactions, and run expand-and-contract PostgreSQL migrations under lock timeouts.',
      },
      {
        title: 'Activation UX & Fair Background Processing',
        body: 'Guide new workspaces through role-aware empty states and sample fixtures while isolating heavy exports and batch jobs inside per-tenant fair queues.',
      },
    ],
    commercialLinks: [
      { label: 'SaaS Development Services', url: '/services/saas-development' },
      { label: 'API Development & Integrations', url: '/services/api-development' },
      { label: 'SaaS UI/UX Design', url: '/services/saas-ui-ux-design' },
      { label: 'All Blog Topics', url: '/blog' },
      { label: 'Contact Engineering Team', url: '/contact' },
    ],
    ctaBand: {
      title: 'Building or Refactoring a Multi-Tenant SaaS Product?',
      body: 'Talk with dot and sphere principal engineers about your schema, auth boundaries, billing flows, or delivery timeline.',
      primaryLabel: 'Book a SaaS Scoping Call',
      primaryUrl: '/contact',
      secondaryLabel: 'View SaaS Development Service',
      secondaryUrl: '/services/saas-development',
    },
    sitemapPriority: 0.8,
  });

  const startupGuideHub = buildBlogHubPage({
    route: '/blog/startup-guide',
    outputFile: 'blog/startup-guide.html',
    crumbLabel: 'Startup Guide',
    title: 'SaaS Startup & MVP Launch Guides | dot and sphere Blog',
    description:
      'Founder playbooks for B2B SaaS startups: MVP scope discipline, hardening AI prototypes, technical due diligence, design partners, and engineering partners.',
    h1: 'SaaS Startup & Production MVP Field Guide.',
    schemaType: 'CollectionPage',
    kicker: 'CLUSTER B • SAAS STARTUPS',
    heroLead:
      'Actionable engineering guidance for pre-seed and Series A founders—scoping lean v1 loops, hardening AI-generated prototypes, passing due diligence, and converting pilot customers.',
    primaryCta: { label: 'Explore SaaS MVP Service', url: '/services/saas-mvp-development' },
    secondaryCta: { label: 'Discuss Your MVP', url: '/contact' },
    overviewKicker: 'Cluster B // Founder Execution',
    overviewHeading: 'Move Fast Without Creating Immediate Rewrite Debt',
    overviewParagraphs: [
      'Early-stage B2B startups face an unavoidable tension: you need working software in front of design partners quickly, yet cutting corners on authentication, tenant boundaries, or relational data models can stall your first enterprise sale or diligence review.',
      'This hub connects our <a href="/services/saas-mvp-development">SaaS MVP development service</a>, <a href="/about">studio operating model</a>, and <a href="/work">honest proof policy</a> with practical execution frameworks for technical and non-technical founders alike.',
    ],
    visualKey: 'mobile',
    visualAlt: 'Startup SaaS MVP product interface and iterative delivery roadmap',
    articles: articlesForHub('/blog/startup-guide'),
    articlesSectionKicker: 'Cluster B Articles',
    articlesSectionTitle: 'Startup & MVP Engineering Playbooks',
    articlesSectionDesc:
      'Focused guides on MVP scoping, prototype hardening, technical diligence readiness, studio evaluation, and pilot-to-paid launches.',
    emptyArticlesHeading: 'Startup & MVP Engineering Curriculum',
    emptyArticlesNote:
      'Explore our SaaS MVP Development service and studio proof standards while reviewing our startup execution pillars below.',
    pillarsKicker: 'Cluster B Focus Areas',
    pillarsTitle: 'How Successful Startups Sequence Early Engineering',
    pillarsDesc:
      'Keep your v1 surface area focused while keeping foundational architecture investment-grade.',
    pillars: [
      {
        title: 'Core Value Loop Scoping & Prototype Hardening',
        body: 'Separate must-have customer workflows from premature admin dashboards, and audit AI-generated prototypes for client-side auth leaks or unindexed queries before onboarding live accounts.',
      },
      {
        title: 'Technical Due Diligence & Clean IP Custody',
        body: 'Maintain clean Git history, automated dependency scanning, reproducible infrastructure definitions, and clear IP assignment from day one so enterprise buyers and investors gain confidence quickly.',
      },
      {
        title: 'Design-Partner Pilots Without Bespoke Forks',
        body: 'Use tenant-scoped feature flags and clean telemetry to validate early pilot workflows on a single shared codebase ready for general availability.',
      },
    ],
    commercialLinks: [
      { label: 'SaaS MVP Development', url: '/services/saas-mvp-development' },
      { label: 'About dot and sphere', url: '/about' },
      { label: 'Work & Proof Policy', url: '/work' },
      { label: 'All Blog Topics', url: '/blog' },
      { label: 'Start Your MVP Scope', url: '/contact' },
    ],
    ctaBand: {
      title: 'Launching a Production SaaS MVP or Hardening a Prototype?',
      body: 'Get an honest architectural review and phased delivery plan from dot and sphere principal engineers.',
      primaryLabel: 'Discuss Your MVP Roadmap',
      primaryUrl: '/contact',
      secondaryLabel: 'Explore SaaS MVP Service',
      secondaryUrl: '/services/saas-mvp-development',
    },
    sitemapPriority: 0.8,
  });

  const saasArchitectureHub = buildBlogHubPage({
    route: '/blog/saas-architecture',
    outputFile: 'blog/saas-architecture.html',
    crumbLabel: 'SaaS Architecture',
    title: 'SaaS Architecture & System Design | dot and sphere Blog',
    description:
      'Technical deep dives into PostgreSQL Row-Level Security, permission-aware RAG, OpenAPI 3.1 contracts, tenant-tagged telemetry, and WebGL performance.',
    h1: 'SaaS Architecture, Isolation & System Design.',
    schemaType: 'CollectionPage',
    kicker: 'CLUSTER C • SAAS ARCHITECTURE',
    heroLead:
      'Principal-level system design guides covering PostgreSQL Row-Level Security, ACL-enforced enterprise RAG, contract-first OpenAPI 3.1 meshes, OpenTelemetry tracing, and fast 3D WebGL.',
    primaryCta: { label: 'Explore Technology Stack', url: '/technologies' },
    secondaryCta: { label: 'Book Architecture Review', url: '/contact' },
    overviewKicker: 'Cluster C // System Internals',
    overviewHeading: 'Designing Hard Boundaries Into Data, AI, and Web Layers',
    overviewParagraphs: [
      'Durable SaaS architecture relies on explicit invariants enforced by the database, API gateway, and runtime telemetry—not developer memory alone. When tenant isolation, retrieval permissions, or API contracts live only in scattered application handlers, subtle regressions inevitably slip into production.',
      'These deep dives complement our <a href="/technologies">technology stack reference</a>, <a href="/services/ai-saas-development">AI SaaS engineering service</a>, and <a href="/services/web-application-development">web application engineering practice</a>.',
    ],
    visualKey: 'security',
    visualAlt: 'Zero-trust SaaS system architecture showing Row-Level Security and API gateway isolation',
    articles: articlesForHub('/blog/saas-architecture'),
    articlesSectionKicker: 'Cluster C Articles',
    articlesSectionTitle: 'System Design & Technical Deep Dives',
    articlesSectionDesc:
      'Detailed architectural analyses of database isolation, permission-aware AI, API contracts, observability, and Core Web Vitals.',
    emptyArticlesHeading: 'SaaS Architecture & System Design Curriculum',
    emptyArticlesNote:
      'Review our Technology Stack, AI SaaS Development, and Web Application Development pages alongside these core architecture principles.',
    pillarsKicker: 'Cluster C Focus Areas',
    pillarsTitle: 'Architectural Invariants Across Every Layer',
    pillarsDesc:
      'Every subsystem is engineered for predictable latency, verifiable tenant isolation, and clean observability.',
    pillars: [
      {
        title: 'PostgreSQL Row-Level Security & Pooling Hygiene',
        body: 'Combine shared-schema RLS policies with transaction-scoped tenant context via SET LOCAL so connection poolers never leak tenant state across requests.',
      },
      {
        title: 'Permission-Aware RAG & OpenAPI 3.1 Contracts',
        body: 'Filter document ACLs before vector retrieval, validate AI tool calls against typed schemas, and enforce deterministic OpenAPI contracts across partners and UIs.',
      },
      {
        title: 'Tenant-Tagged Observability & Web Vitals Budgets',
        body: 'Propagate correlation IDs and PII-sanitized tenant spans in OpenTelemetry while gating heavy 3D WebGL scenes so LCP, INP, and CLS remain fast.',
      },
    ],
    commercialLinks: [
      { label: 'Technology Stack', url: '/technologies' },
      { label: 'AI SaaS Development', url: '/services/ai-saas-development' },
      { label: 'Web Application Development', url: '/services/web-application-development' },
      { label: 'All Blog Topics', url: '/blog' },
      { label: 'Request Architecture Review', url: '/contact' },
    ],
    ctaBand: {
      title: 'Need an Architecture RFC Before Writing Production Code?',
      body: 'Partner with dot and sphere to design multi-tenant schemas, guardrailed AI pipelines, or high-speed web interfaces.',
      primaryLabel: 'Schedule Architecture Consultation',
      primaryUrl: '/contact',
      secondaryLabel: 'Inspect Technology Stack',
      secondaryUrl: '/technologies',
    },
    sitemapPriority: 0.8,
  });

  const saasBusinessHub = buildBlogHubPage({
    route: '/blog/saas-business',
    outputFile: 'blog/saas-business.html',
    crumbLabel: 'SaaS Business',
    title: 'SaaS Business, Billing & Governance | dot and sphere',
    description:
      'Engineering perspectives on SaaS business mechanics: usage-based metering, entitlement gating, enterprise security readiness, vertical SaaS, and IP rights.',
    h1: 'SaaS Business Mechanics, Metering & Governance.',
    schemaType: 'CollectionPage',
    kicker: 'CLUSTER D • SAAS BUSINESS',
    heroLead:
      'Where software engineering meets commercial leverage—usage-based metering, decoupled plan entitlements, enterprise procurement security readiness, vertical SaaS design, and IP ownership.',
    primaryCta: { label: 'Explore Solutions Hub', url: '/solutions' },
    secondaryCta: { label: 'Talk With Engineering', url: '/contact' },
    overviewKicker: 'Cluster D // Commercial Systems',
    overviewHeading: 'Engineering Choices That Directly Unlock Revenue and Enterprise Deals',
    overviewParagraphs: [
      'Commercial agility in SaaS is fundamentally an engineering problem. If plan tiers are hardcoded across UI components, usage events are dropped during traffic spikes, or security questionnaires uncover missing audit trails, go-to-market teams stall.',
      'This hub ties business outcomes directly to our <a href="/solutions">architecture solutions</a>, <a href="/industries">vertical industry blueprints</a>, <a href="/security">zero-trust security standards</a>, and <a href="/legal">transparent MSA and IP policies</a>.',
    ],
    visualKey: 'analytics',
    visualAlt: 'SaaS usage metering, entitlement governance, and enterprise analytics dashboard',
    articles: articlesForHub('/blog/saas-business'),
    articlesSectionKicker: 'Cluster D Articles',
    articlesSectionTitle: 'Monetization, Procurement & Vertical Strategy Guides',
    articlesSectionDesc:
      'Practical blueprints for usage metering, entitlement catalogs, enterprise security readiness, vertical modeling, and vendor lock-in prevention.',
    emptyArticlesHeading: 'SaaS Business & Governance Curriculum',
    emptyArticlesNote:
      'Explore our Solutions, Industries, Zero-Trust Security, and Legal MSA pages alongside these commercial engineering pillars.',
    pillarsKicker: 'Cluster D Focus Areas',
    pillarsTitle: 'Building Commercial & Procurement Readiness Into the Codebase',
    pillarsDesc:
      'Align billing mechanics, domain modeling, security evidence, and contract ownership before enterprise scale.',
    pillars: [
      {
        title: 'Metered Usage Pipelines & Decoupled Entitlements',
        body: 'Ingest billable usage idempotently, reconcile rolling aggregation windows with invoices, and separate runtime feature gates from marketing plan names.',
      },
      {
        title: 'Enterprise Security Readiness & Vertical Invariants',
        body: 'Build SSO, KMS encryption, and customer-visible audit logs early while honoring clinical, financial, and logistics domain constraints accurately without overclaiming certifications.',
      },
      {
        title: 'Source Code Custody & Zero Vendor Lock-In',
        body: 'Ensure clear repository ownership, CI/CD control, standard languages, and portable Terraform infrastructure in every software agreement.',
      },
    ],
    commercialLinks: [
      { label: 'Architecture Solutions', url: '/solutions' },
      { label: 'Industries We Serve', url: '/industries' },
      { label: 'Zero-Trust Security', url: '/security' },
      { label: 'Legal Contract (MSA)', url: '/legal' },
      { label: 'All Blog Topics', url: '/blog' },
      { label: 'Discuss Your Platform', url: '/contact' },
    ],
    ctaBand: {
      title: 'Align Your Product Architecture With Enterprise Buyers',
      body: 'From usage-based metering to procurement-ready security controls and full IP handover, dot and sphere builds for long-term commercial leverage.',
      primaryLabel: 'Discuss Commercial Architecture',
      primaryUrl: '/contact',
      secondaryLabel: 'Explore Solutions Hub',
      secondaryUrl: '/solutions',
    },
    sitemapPriority: 0.8,
  });

  const saasCostHub = buildBlogHubPage({
    route: '/blog/saas-cost',
    outputFile: 'blog/saas-cost.html',
    crumbLabel: 'SaaS Cost & TCO',
    title: 'SaaS Cost & Custom Software TCO | dot and sphere Blog',
    description:
      'Transparent engineering frameworks for custom software vs SaaS TCO, scope cost drivers, strangler-fig modernization, LLM token budgets, and delivery pods.',
    h1: 'Custom Software TCO & SaaS Cost Engineering.',
    schemaType: 'CollectionPage',
    kicker: 'CLUSTER E • COST & CUSTOM SOFTWARE',
    heroLead:
      'Practical total-cost-of-ownership models and scope planning frameworks—custom software vs. off-the-shelf SaaS, budget drivers, strangler modernization, LLM unit margins, and pod economics.',
    primaryCta: { label: 'Explore Custom Software Service', url: '/services/custom-software-development' },
    secondaryCta: { label: 'Request Project Estimate', url: '/contact' },
    overviewKicker: 'Cluster E // Engineering Economics',
    overviewHeading: 'Replacing Arbitrary Quotes With Architectural Cost Transparency',
    overviewParagraphs: [
      'Evaluating software budgets without inspecting underlying engineering drivers produces misleading fixed-bid quotes and runaway post-launch maintenance. Real software cost is governed by tenant isolation depth, integration complexity, data migration integrity, and operational reliability requirements.',
      'This cluster connects our <a href="/services/custom-software-development">custom software development practice</a>, <a href="/services/ai-saas-development">AI SaaS engineering service</a>, and <a href="/services">planning-range methodology</a> to help founders, COOs, and CFOs budget responsibly.',
    ],
    visualKey: 'global',
    visualAlt: 'Custom software total cost of ownership and phased delivery planning model',
    articles: articlesForHub('/blog/saas-cost'),
    articlesSectionKicker: 'Cluster E Articles',
    articlesSectionTitle: 'Cost Engineering, TCO & Modernization Guides',
    articlesSectionDesc:
      'Decision frameworks for build-vs.-buy economics, scope drivers, incremental legacy replacement, AI token margins, and team structuring.',
    emptyArticlesHeading: 'SaaS Cost & Custom Software TCO Curriculum',
    emptyArticlesNote:
      'Review our Custom Software Development and AI SaaS Development services alongside the budget planning principles below.',
    pillarsKicker: 'Cluster E Focus Areas',
    pillarsTitle: 'How Engineering Leaders Control Cost Without Cutting Corners',
    pillarsDesc:
      'Use architectural clarity and phased milestones to keep multi-year TCO and AI unit economics predictable.',
    pillars: [
      {
        title: 'Three-Year Build-vs.-Buy & Glue-Code TCO',
        body: 'Account for per-seat license escalation, manual spreadsheet reconciliation, and brittle third-party glue scripts when comparing commodity SaaS against owned custom workflows.',
      },
      {
        title: 'Strangler-Fig Modernization & Scope Drivers',
        body: 'Avoid risky big-bang rewrites by routing legacy traffic incrementally through verified API facades and sizing budgets around actual integration and migration complexity.',
      },
      {
        title: 'AI Token Margin Governance & Pod Velocity',
        body: 'Protect AI SaaS unit economics with tiered model routing, semantic caching, and hard tenant quotas while matching delivery pod capacity to milestone priorities.',
      },
    ],
    commercialLinks: [
      { label: 'Custom Software Development', url: '/services/custom-software-development' },
      { label: 'AI SaaS Development', url: '/services/ai-saas-development' },
      { label: 'All SaaS Services', url: '/services' },
      { label: 'All Blog Topics', url: '/blog' },
      { label: 'Request Planning Range', url: '/contact' },
    ],
    ctaBand: {
      title: 'Need an Honest Engineering Scope & Planning Range?',
      body: 'Share your workflow goals, legacy constraints, or AI unit-cost targets for a grounded scoping consultation with dot and sphere.',
      primaryLabel: 'Request Project Estimate',
      primaryUrl: '/contact',
      secondaryLabel: 'Explore Custom Software',
      secondaryUrl: '/services/custom-software-development',
    },
    sitemapPriority: 0.8,
  });

  return [
    mainHub,
    saasDevelopmentHub,
    startupGuideHub,
    saasArchitectureHub,
    saasBusinessHub,
    saasCostHub,
  ];
}
