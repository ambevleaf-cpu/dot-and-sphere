import { webPageSchema } from '../templates/schema.mjs';

export const SYSTEM_PAGES = [
  {
    route: '/404',
    outputFile: '404.html',
    title: '404 Page Not Found — dot and sphere',
    description:
      'The requested page could not be found on dot and sphere. Explore our SaaS engineering services, documentation portal, studio overview, or contact our team.',
    robots: 'noindex, nofollow',
    omitCanonical: true,
    ogType: 'website',
    ogImage: '/images/og-cover.webp',
    breadcrumbs: [{ name: 'Home', url: '/' }],
    h1: "We couldn't find that page.",
    schemas: [
      webPageSchema({
        url: '/404',
        name: '404 Page Not Found — dot and sphere',
        description:
          'The requested route was not found. Navigate to dot and sphere services, documentation, or contact pages.',
      }),
    ],
    markdownSummary: `# 404 — Page Not Found

The requested URL was not found on **dot and sphere**.

- [Home](https://dot-and-sphere.vercel.app/)
- [Services](https://dot-and-sphere.vercel.app/services)
- [Documentation](https://dot-and-sphere.vercel.app/docs)
- [About](https://dot-and-sphere.vercel.app/about)
- [Contact](https://dot-and-sphere.vercel.app/contact)`,
    extraHeadHtml: `  <style>
    .nf-wrap { max-width: 740px; margin: 0 auto; text-align: center; }
    .nf-card {
      background: var(--c-50);
      border: 1px solid var(--c-400);
      border-radius: 20px;
      padding: 48px 32px;
      box-shadow: 0 20px 44px rgba(38, 38, 38, 0.06);
    }
    .nf-code { font-size: clamp(44px, 7vw, 72px); font-weight: 800; letter-spacing: -0.04em; color: var(--c-900); line-height: 1; margin-bottom: 12px; }
    .nf-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 26px; }
  </style>`,
    mainHtml: `    <section class="section">
      <div class="container nf-wrap">
        <div class="nf-card">
          <div class="status-chip" style="margin-bottom: 18px;"><span class="pulse-dot"></span><span class="mono">404 • ROUTE NOT FOUND</span></div>
          <div class="nf-code mono">404</div>
          <h1 style="font-size: clamp(24px, 3vw, 34px); font-weight: 800; margin-bottom: 12px;">We couldn't find that page.</h1>
          <p class="section-desc" style="margin: 0 auto;">
            The link may be outdated or mistyped. Explore our SaaS engineering services, documentation portal, studio overview, or contact our team below.
          </p>
          <h2 style="font-size: 16px; font-weight: 700; margin-top: 28px; color: var(--c-900);">Helpful Destinations</h2>
          <div class="nf-actions">
            <a href="/" class="btn btn-secondary">3D Home</a>
            <a href="/services" class="btn btn-primary">Explore Services →</a>
            <a href="/docs" class="btn btn-secondary">Documentation</a>
            <a href="/about" class="btn btn-secondary">About Studio</a>
            <a href="/contact" class="btn btn-secondary">Contact Engineers</a>
          </div>
        </div>
      </div>
    </section>`,
  },
];
