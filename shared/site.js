/** Shared navigation, mobile drawer, footer, and Cookie Consent Pop-Up for dot and sphere pages. */
(function () {
  const rawPath = window.location.pathname || '/';
  const path = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '');

  const isActive = (target) => {
    if (target === '/') return path === '/' || path === '/index.html';
    if (target === '/service' || target === '/services') {
      return (
        path === '/service' ||
        path === '/services' ||
        path === '/services.html' ||
        path.startsWith('/services/') ||
        path === '/industries' ||
        path === '/industries.html' ||
        path.startsWith('/industries/') ||
        path === '/technologies' ||
        path === '/technologies.html'
      );
    }
    if (target === '/about') return path === '/about' || path === '/about.html';
    if (target === '/work') {
      return (
        path === '/work' ||
        path === '/work.html' ||
        path === '/solutions' ||
        path === '/solutions.html' ||
        path === '/case-study' ||
        path === '/case-studies' ||
        path === '/case-studies.html' ||
        path === '/portfolio' ||
        path === '/portfolio.html'
      );
    }
    if (target === '/docs') {
      return (
        path === '/docs' ||
        path === '/docs.html' ||
        path === '/documentation' ||
        path.startsWith('/docs/') ||
        path === '/security' ||
        path === '/security.html'
      );
    }
    if (target === '/contact') return path === '/contact' || path === '/contact.html';
    return path === target;
  };

  const navItems = [
    { href: '/', label: '3D Home', key: '/' },
    { href: '/services', label: 'Services', key: '/services' },
    { href: '/about', label: 'About', key: '/about' },
    { href: '/work', label: 'Case Studies', key: '/work' },
    { href: '/docs', label: 'Docs', key: '/docs' },
    { href: '/contact', label: 'Contact', key: '/contact' },
  ];

  const renderLinks = () =>
    navItems
      .map((item) => `<a href="${item.href}" class="${isActive(item.key) ? 'active' : ''}">${item.label}</a>`)
      .join('');

  // Inject shared Navbar + accessible Mobile Drawer only if not already pre-rendered
  const navHost = document.getElementById('site-navbar');
  if (navHost) {
    if (!navHost.querySelector('header.navbar')) {
      navHost.innerHTML = `
      <header class="navbar">
        <div class="container nav-inner">
          <a href="/" class="brand">
            <div class="brand-mark">
              <picture>
                <source srcset="/images/logo-icon.webp" type="image/webp" />
                <img src="/images/logo-icon.png" width="44" height="44" alt="dot and sphere logo" />
              </picture>
            </div>
            <div>
              <div class="brand-name">dot and sphere</div>
              <div class="brand-sub">India • Global SaaS Engineering</div>
            </div>
          </a>

          <nav class="nav-pill-group" aria-label="Primary">
            ${renderLinks()}
          </nav>

          <div class="nav-actions">
            <a href="/" class="btn btn-secondary btn-sm">3D Universe</a>
            <a href="/contact" class="btn btn-primary btn-sm">Start Project →</a>
            <button type="button" id="nav-toggle" class="nav-toggle" aria-expanded="false" aria-controls="mobile-nav-drawer" aria-label="Toggle navigation menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <line x1="4" y1="7" x2="20" y2="7"></line>
                <line x1="4" y1="12" x2="20" y2="12"></line>
                <line x1="4" y1="17" x2="20" y2="17"></line>
              </svg>
            </button>
          </div>
        </div>
        <nav id="mobile-nav-drawer" class="mobile-nav-drawer" aria-label="Mobile Navigation" hidden>
          ${renderLinks()}
          <div class="mobile-nav-cta">
            <a href="/" class="btn btn-secondary btn-sm">3D Universe</a>
            <a href="/contact" class="btn btn-primary btn-sm">Start Project →</a>
          </div>
        </nav>
      </header>
    `;
    } else {
      // Ensure active link highlight stays accurate on pre-rendered headers
      navHost.querySelectorAll('.nav-pill-group a, .mobile-nav-drawer > a').forEach((link) => {
        const href = link.getAttribute('href') || '';
        link.classList.toggle('active', isActive(href));
      });
    }

    const navToggle = document.getElementById('nav-toggle');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    if (navToggle && mobileDrawer) {
      const closeDrawer = () => {
        mobileDrawer.classList.remove('open');
        mobileDrawer.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      };

      navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextOpen = mobileDrawer.hidden;
        mobileDrawer.hidden = !nextOpen;
        mobileDrawer.classList.toggle('open', nextOpen);
        navToggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });

      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
      });

      document.addEventListener('click', (e) => {
        if (!mobileDrawer.hidden && !navHost.contains(e.target)) {
          closeDrawer();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !mobileDrawer.hidden) {
          closeDrawer();
          navToggle.focus();
        }
      });
    }
  }

  // Inject shared Footer only if not already pre-rendered
  const footerHost = document.getElementById('site-footer');
  if (footerHost && !footerHost.querySelector('footer.footer')) {
    footerHost.innerHTML = `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="/" class="brand" style="margin-bottom: 14px;">
                <div class="brand-mark">
                  <picture>
                    <source srcset="/images/logo-icon.webp" type="image/webp" />
                    <img src="/images/logo-icon.png" width="44" height="44" alt="dot and sphere logo" />
                  </picture>
                </div>
                <div>
                  <div class="brand-name">dot and sphere</div>
                  <div class="brand-sub">Indian Software Solutions • Worldwide</div>
                </div>
              </a>
              <p style="font-size: 13px; color: var(--c-400); max-width: 310px;">
                Autonomous cloud platforms, applied AI engines, and zero-trust enterprise systems built in India for global teams.
              </p>
            </div>

            <div class="footer-col">
              <p class="footer-heading">Company</p>
              <ul>
                <li><a href="/">3D Home Showcase</a></li>
                <li><a href="/about">About Us &amp; Culture</a></li>
                <li><a href="/work">Work &amp; Proof Policy</a></li>
                <li><a href="/case-studies">Case Studies &amp; Blueprints</a></li>
                <li><a href="/portfolio">Engineering Portfolio</a></li>
                <li><a href="/contact">Global Contact</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <p class="footer-heading">Platform &amp; Docs</p>
              <ul>
                <li><a href="/services">SaaS Services</a></li>
                <li><a href="/solutions">Architecture Solutions</a></li>
                <li><a href="/industries">Industries We Serve</a></li>
                <li><a href="/technologies">Technology Stack</a></li>
                <li><a href="/docs">Documentation Portal</a></li>
                <li><a href="/blog">Engineering Blog</a></li>
                <li><a href="/llms.txt">AI Agent Guide (llms.txt)</a></li>
                <li><a href="/openapi.json">OpenAPI 3.1 Spec</a></li>
                <li><a href="/sitemap.xml">XML Sitemap</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <p class="footer-heading">Legal &amp; Trust</p>
              <ul>
                <li><a href="/security">Zero-Trust Security</a></li>
                <li><a href="/privacy">Privacy Policy</a></li>
                <li><a href="/terms">Terms &amp; Conditions</a></li>
                <li><a href="/legal">Legal Contract (MSA)</a></li>
                <li><a href="/cookies">Cookie Policy</a></li>
                <li><a href="/cookie-preferences">Cookie Preferences</a></li>
                <li><button type="button" id="open-cookie-settings" class="footer-cookie-btn">Manage Cookie Banner</button></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© 2026 dot and sphere. All rights reserved.</span>
            <span class="mono">India HQ • Global Edge Architecture</span>
          </div>
        </div>
      </footer>
    `;
  }

  // Inject Cookie Consent Pop-Up Screen
  const STORAGE_KEY = 'dot_sphere_cookie_consent_v1';
  const popup = document.createElement('div');
  popup.id = 'cookie-popup';
  popup.className = 'cookie-popup-backdrop';
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-label', 'Cookie preferences');
  popup.innerHTML = `
    <div class="cookie-card">
      <div class="cookie-head">
        <div class="brand-mark">
          <picture>
            <source srcset="/images/logo-icon.webp" type="image/webp" />
            <img src="/images/logo-icon.png" width="34" height="34" alt="dot and sphere logo" />
          </picture>
        </div>
        <div>
          <div class="cookie-title">Cookies &amp; Privacy Controls</div>
          <div class="cookie-sub mono">dot and sphere • GDPR &amp; India DPDP Ready</div>
        </div>
      </div>

      <p class="cookie-copy">
        We use essential cookies to keep our SaaS platform secure and optional telemetry cookies to improve global routing latency. Read our <a href="/cookies">Cookie Policy</a>.
      </p>

      <div id="cookie-prefs" class="cookie-prefs">
        <div class="cookie-toggle-row">
          <div>
            <strong>Strictly Necessary</strong>
            <span>Session integrity, security &amp; CSRF</span>
          </div>
          <input type="checkbox" checked disabled />
        </div>
        <div class="cookie-toggle-row">
          <div>
            <strong>Performance Telemetry</strong>
            <span>Edge latency &amp; anonymous diagnostics</span>
          </div>
          <input id="ck-analytics" type="checkbox" checked />
        </div>
        <div class="cookie-toggle-row">
          <div>
            <strong>Region Routing Preferences</strong>
            <span>Remember preferred cloud &amp; doc view</span>
          </div>
          <input id="ck-region" type="checkbox" checked />
        </div>
      </div>

      <div class="cookie-actions">
        <button type="button" id="ck-accept" class="cookie-btn-light">Accept All</button>
        <button type="button" id="ck-reject" class="cookie-btn-dark">Essential Only</button>
        <button type="button" id="ck-toggle-prefs" class="cookie-btn-dark">Preferences</button>
      </div>
    </div>
  `;
  document.body.appendChild(popup);

  const prefsBox = document.getElementById('cookie-prefs');
  const toggleBtn = document.getElementById('ck-toggle-prefs');

  function saveConsent(mode) {
    const payload = {
      mode,
      necessary: true,
      analytics: mode === 'all' ? true : mode === 'essential' ? false : document.getElementById('ck-analytics').checked,
      region: mode === 'all' ? true : mode === 'essential' ? false : document.getElementById('ck-region').checked,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
    popup.classList.remove('open');
  }

  document.getElementById('ck-accept').addEventListener('click', () => saveConsent('all'));
  document.getElementById('ck-reject').addEventListener('click', () => saveConsent('essential'));
  toggleBtn.addEventListener('click', () => {
    const isOpen = prefsBox.classList.toggle('open');
    toggleBtn.textContent = isOpen ? 'Save Choices' : 'Preferences';
    if (!isOpen) {
      saveConsent('custom');
    }
  });

  const openTrigger = document.getElementById('open-cookie-settings');
  if (openTrigger) {
    openTrigger.addEventListener('click', () => {
      prefsBox.classList.add('open');
      toggleBtn.textContent = 'Save Choices';
      popup.classList.add('open');
    });
  }

  // Show popup automatically on first visit if no consent saved (skip auto-open on /cookie-preferences)
  const isCookiePrefsRoute = path === '/cookie-preferences' || path === '/cookie-preferences.html';
  try {
    if (!isCookiePrefsRoute && !localStorage.getItem(STORAGE_KEY)) {
      setTimeout(() => popup.classList.add('open'), 450);
    }
  } catch (_) {
    if (!isCookiePrefsRoute) {
      popup.classList.add('open');
    }
  }
})();
