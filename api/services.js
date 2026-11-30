import { metric } from '@vercel/functions';
import { jsonError, makeRequestId } from './_shared.js';

const SERVICES_CATALOG = [
  {
    id: 'cloud-saas',
    category: 'cloud-ai',
    title: 'Cloud Platforms & Multi-Tenant SaaS',
    summary: 'Resilient cloud-native backends engineered for clean tenant isolation, elastic scaling, and predictable operations.',
    capabilities: [
      'Multi-tenant architecture & tenant isolation',
      'Infrastructure as Code (IaC) & CI/CD pipelines',
      'Automated workspace provisioning & zero-downtime rollbacks',
    ],
  },
  {
    id: 'applied-ai',
    category: 'cloud-ai',
    title: 'Applied AI & Autonomous Workflows',
    summary: 'Practical AI integration, private knowledge retrieval, and guardrailed workflow automation embedded safely inside your product.',
    capabilities: [
      'Permission-aware RAG & hybrid semantic search',
      'Guardrailed tool-calling workflows',
      'Evaluation & token cost-control pipelines',
    ],
  },
  {
    id: 'zero-trust-security',
    category: 'security-data',
    title: 'Zero-Trust Security & Compliance',
    summary: 'Defense-in-depth engineering covering identity federation, role-based access control, and encrypted data boundaries.',
    capabilities: [
      'SSO, OAuth 2.1, SAML & granular RBAC',
      'Key management & immutable audit logging',
      'Automated CI security scanning',
    ],
  },
  {
    id: 'data-lakes-telemetry',
    category: 'security-data',
    title: 'Real-Time Data Lakes & Telemetry',
    summary: 'Event-driven data pipelines and executive reporting systems designed for accurate usage metering and clear visibility.',
    capabilities: [
      'Streaming event ingestion & data modeling',
      'Usage metering & billing accuracy pipelines',
      'Operational KPI dashboards & alerts',
    ],
  },
  {
    id: 'web-mobile-3d',
    category: 'product-mesh',
    title: 'Web, Mobile & 3D Spatial Apps',
    summary: 'Responsive enterprise web applications, cross-platform mobile apps, and interactive 3D WebGL product showcases.',
    capabilities: [
      'Token-driven design systems & responsive web apps',
      'iOS & Android cross-platform mobile suites',
      'Interactive Three.js / WebGL spatial storytelling',
    ],
  },
  {
    id: 'global-api-mesh',
    category: 'product-mesh',
    title: 'Global API Mesh & Enterprise Sync',
    summary: 'Reliable API gateways, idempotent webhook delivery, and bi-directional integrations with third-party platforms.',
    capabilities: [
      'Typed REST, GraphQL & RPC API contracts',
      'Idempotent webhook & durable queue workers',
      'ERP, CRM & payment ecosystem sync',
    ],
  },
];

const ENGAGEMENT_MODELS = [
  {
    name: 'Dedicated Product Pod',
    cadence: 'Sprint-Ready',
    description: 'Senior full-stack, AI, and UI/UX engineers working directly inside your product roadmap with full IP ownership.',
  },
  {
    name: 'End-to-End SaaS Platform',
    cadence: 'Full Lifecycle',
    description: 'Turnkey architecture, UI/UX design, AI workflows, and production launch with complete documentation handover.',
  },
  {
    name: 'Global Cloud & SRE',
    cadence: 'Ongoing Support',
    description: 'Infrastructure cost tuning, database/API latency optimization, security reviews, and incident runbooks.',
  },
];

const VALID_CATEGORIES = new Set(['cloud-ai', 'security-data', 'product-mesh']);

/** Supports HEAD health probes cleanly without returning 405. */
export async function HEAD(request) {
  const url = new URL(request.url);
  const category = url.searchParams.get('category');
  if (category && !VALID_CATEGORIES.has(category)) {
    return new Response(null, { status: 400 });
  }
  return new Response(null, {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

/**
 * Serves machine-readable service capabilities JSON for developers and AI agents.
 */
export async function GET(request) {
  const startedAt = performance.now();
  const requestId = makeRequestId();
  let outcome = 'success';
  let categoryTag = 'all';

  try {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');

    if (category) {
      if (!VALID_CATEGORIES.has(category)) {
        outcome = 'validation_error';
        categoryTag = 'invalid';
        return jsonError(
          400,
          'INVALID_CATEGORY',
          `Unsupported category "${category}".`,
          'Pass category=cloud-ai, category=security-data, category=product-mesh, or omit category.',
          requestId
        );
      }
      categoryTag = category;
    }

    const services = category
      ? SERVICES_CATALOG.filter((s) => s.category === category)
      : SERVICES_CATALOG;

    return Response.json({
      ok: true,
      requestId,
      company: 'dot and sphere',
      headquarters: 'India',
      url: 'https://dot-and-sphere.vercel.app',
      contactEmail: 'connect.btonot@gmail.com',
      differentiator: 'Select client roster — intentionally working with a few clients at a time for deep architectural and UI detailing.',
      services,
      engagementModels: ENGAGEMENT_MODELS,
      links: {
        servicesPage: 'https://dot-and-sphere.vercel.app/services',
        docs: 'https://dot-and-sphere.vercel.app/docs',
        llmsTxt: 'https://dot-and-sphere.vercel.app/llms.txt',
        openApi: 'https://dot-and-sphere.vercel.app/openapi.json',
        contact: 'https://dot-and-sphere.vercel.app/contact',
      },
    });
  } catch (err) {
    outcome = 'error';
    console.error('[api/services] Unexpected error:', requestId, err);
    return jsonError(
      500,
      'INTERNAL_ERROR',
      'Unable to load services catalog.',
      'Retry the GET /api/services request.',
      requestId
    );
  } finally {
    metric('services.requests', 1, { outcome, category: categoryTag });
    metric('services.duration_ms', performance.now() - startedAt, { outcome });
  }
}
