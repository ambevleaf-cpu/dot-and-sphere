import { next } from '@vercel/functions';

const MARKDOWN_PAGES = {
  '/': `# dot and sphere — Indian Software & SaaS Architecture Studio

> Engineered in India for global teams: Multi-tenant cloud SaaS platforms, applied AI workflows, zero-trust security, real-time data pipelines, and web, mobile, and interactive 3D applications.

## Navigation & Machine-Readable Endpoints
- **Services & Comparisons:** [https://dot-and-sphere.vercel.app/services](https://dot-and-sphere.vercel.app/services)
- **Engineering Docs:** [https://dot-and-sphere.vercel.app/docs](https://dot-and-sphere.vercel.app/docs)
- **About Us:** [https://dot-and-sphere.vercel.app/about](https://dot-and-sphere.vercel.app/about)
- **Contact / Scope Inquiry:** [https://dot-and-sphere.vercel.app/contact](https://dot-and-sphere.vercel.app/contact)
- **AI Agent Context:** [https://dot-and-sphere.vercel.app/llms.txt](https://dot-and-sphere.vercel.app/llms.txt)
- **OpenAPI 3.1 Spec:** [https://dot-and-sphere.vercel.app/openapi.json](https://dot-and-sphere.vercel.app/openapi.json)
- **Services JSON API:** \`GET https://dot-and-sphere.vercel.app/api/services\`

## Core Services
1. Cloud Platforms & Multi-Tenant SaaS
2. Applied AI & Autonomous Workflows (RAG & guardrails)
3. Zero-Trust Security & Compliance (OIDC/SAML, RBAC, KMS)
4. Real-Time Data Lakes & Telemetry
5. Web, Mobile & 3D Spatial Apps
6. Global API Mesh & Enterprise Sync

## Why dot and sphere
- **Select Client Roster:** Unlike high-volume IT agencies juggling thousands of clients, dot and sphere intentionally works with a few clients at a time for deep architectural detailing.
- **Accountable Engineering:** We use AI selectively as an engineering accelerator while senior architects design, review, and own the codebase.
- **100% IP Ownership:** Clean repositories, automated CI checks, and complete handover documentation.`,

  '/services': `# dot and sphere — Software & SaaS Engineering Services

> Precision-engineered cloud platforms, applied AI, zero-trust security, telemetry data lakes, web/mobile/3D UI, and global API integrations.

## Six Core Solutions
1. **Cloud Platforms & Multi-Tenant SaaS** — Tenant isolation, IaC, CI/CD, zero-downtime provisioning.
2. **Applied AI & Autonomous Workflows** — Permission-aware RAG, guardrailed tools, evaluation pipelines.
3. **Zero-Trust Security & Compliance** — Enterprise SSO (OIDC/SAML), RBAC, audit trails.
4. **Real-Time Data Lakes & Telemetry** — Streaming ingestion, metering, KPI dashboards.
5. **Web, Mobile & 3D Spatial Apps** — Design systems, native mobile, interactive WebGL/Three.js.
6. **Global API Mesh & Enterprise Sync** — Typed REST/GraphQL/RPC gateways and idempotent webhooks.

## How We Compare
- **AI Code Generators vs. dot and sphere:** We prevent tenant-isolation leaks, duplicate webhook charges, and fragile patchwork by designing unified systems checked by engineers.
- **In-House Hiring vs. dot and sphere:** Immediate cross-functional delivery without months of recruiting lag; clean handover with zero lock-in.
- **Mass IT Agencies vs. dot and sphere:** We stay intentionally selective so your project receives dedicated principal focus instead of competing in a thousand-client queue.

- Live JSON Catalog: \`GET https://dot-and-sphere.vercel.app/api/services\`
- Start a Scope Request: [https://dot-and-sphere.vercel.app/contact](https://dot-and-sphere.vercel.app/contact)`,

  '/docs': `# dot and sphere — Documentation Portal

> Engineering standards, onboarding workflow, API envelopes, security baseline, and IP handover documentation.

1. **Client Onboarding:** Client-owned Git repositories, Architecture RFCs, weekly async updates + staging demos.
2. **Modular Architecture:** Separation between API transport validation, domain logic, and persistence adapters with reproducible IaC.
3. **API Reference:** Standard \`{ ok, requestId, data }\` and \`{ ok, code, message, hint }\` JSON envelopes. See [https://dot-and-sphere.vercel.app/openapi.json](https://dot-and-sphere.vercel.app/openapi.json).
4. **Security Baseline:** OIDC/SAML SSO, TLS, encrypted environment secrets, tenant query scoping, and immutable audit logs.
5. **IP Handover:** 100% client ownership of code, docs, and deployment runbooks.`,

  '/about': `# About dot and sphere

**dot and sphere** is an Indian software engineering and SaaS architecture studio serving select global teams. We limit active engagements intentionally so senior engineers focus on architectural depth, security, and UI detailing rather than volume outsourcing.`,

  '/contact': `# Contact dot and sphere

- **Web Form:** [https://dot-and-sphere.vercel.app/contact](https://dot-and-sphere.vercel.app/contact)
- **Programmatic Intake:** \`POST https://dot-and-sphere.vercel.app/api/contact\` with JSON \`{ name, email, service, notes }\`
- **Primary Email:** \`connect.btonot@gmail.com\` (CC: \`ambevleaf@gmail.com\`)`,

  '/work': `# Case Studies — dot and sphere

Case studies are currently coming soon. See [Services](https://dot-and-sphere.vercel.app/services) or [Engineering Docs](https://dot-and-sphere.vercel.app/docs).`,
};

const ALIAS_MAP = {
  '/service': '/services',
  '/case-study': '/work',
  '/case-studies': '/work',
  '/documentation': '/docs',
  '/contract': '/legal',
  '/legal-contract': '/legal',
  '/privacy-policy': '/privacy',
  '/terms-and-condition': '/terms',
  '/cookie-policy': '/cookies',
  '/cookie-preference': '/cookie-preferences',
};

const KNOWN_PATHS = new Set([
  '/',
  '/services',
  '/about',
  '/docs',
  '/contact',
  '/work',
  '/legal',
  '/privacy',
  '/terms',
  '/cookies',
  '/cookie-preferences',
]);

function wantsMarkdown(acceptHeader) {
  const acc = (acceptHeader || '').toLowerCase();
  if (!acc.includes('text/markdown')) return false;
  const mdIdx = acc.indexOf('text/markdown');
  const htmlIdx = acc.indexOf('text/html');
  return htmlIdx === -1 || mdIdx <= htmlIdx;
}

/**
 * Vercel Routing Middleware: negotiates Accept: text/markdown for AI agents while
 * preserving normal HTML/3D rendering for browsers.
 */
export default function proxy(request) {
  const url = new URL(request.url);
  const rawPath = url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '');
  const normalized = ALIAS_MAP[rawPath] || rawPath;

  if (wantsMarkdown(request.headers.get('accept'))) {
    if (MARKDOWN_PAGES[normalized]) {
      return new Response(MARKDOWN_PAGES[normalized], {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept',
        },
      });
    }
    if (KNOWN_PATHS.has(normalized)) {
      return new Response(
        `# dot and sphere (${normalized})\n\nView [Services](https://dot-and-sphere.vercel.app/services), [Documentation](https://dot-and-sphere.vercel.app/docs), or [llms.txt](https://dot-and-sphere.vercel.app/llms.txt).`,
        {
          status: 200,
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            Vary: 'Accept',
          },
        }
      );
    }
    return new Response(
      `# 404 — Page Not Found\n\nThe requested path \`${rawPath}\` does not exist on **dot and sphere**.\n\nExplore these valid resources instead:\n- Documentation: https://dot-and-sphere.vercel.app/docs\n- AI Agent Instructions: https://dot-and-sphere.vercel.app/llms.txt\n- Sitemap: https://dot-and-sphere.vercel.app/sitemap.xml\n- Services API: https://dot-and-sphere.vercel.app/api/services\n`,
      {
        status: 404,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept',
        },
      }
    );
  }

  return next({ headers: { Vary: 'Accept' } });
}
