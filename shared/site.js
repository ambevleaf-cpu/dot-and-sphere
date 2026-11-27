/** Shared navigation, footer, and Cookie Consent Pop-Up for dot and sphere standard pages. */
(function () {
  const path = window.location.pathname;
  const isActive = (target) => {
    if (target === '/service') return path === '/service' || path === '/services' || path === '/services.html';
    if (target === '/about') return path === '/about' || path === '/about.html';
    if (target === '/work') return path === '/work' || path === '/work.html' || path === '/solutions';
    if (target === '/docs') return path === '/docs' || path === '/docs.html' || path === '/documentation';
    if (target === '/contact') return path === '/contact' || path === '/contact.html';
    return false;
  };

  // Inject shared Navbar if placeholder exists
  const navHost = document.getElementById('site-navbar');
  if (navHost) {
    navHost.innerHTML = `
      <header class="navbar">
        <div class="container nav-inner">
          <a href="/" class="brand">
            <div class="brand-mark">
              <img src="/images/logo.png" alt="dot and sphere logo" />
            </div>
            <div>
              <div class="brand-name">dot and sphere</div>
              <div class="brand-sub">India • Global SaaS Engineering</div>
            </div>
          </a>

          <nav class="nav-pill-group" aria-label="Primary">
            <a href="/">3D Home</a>
            <a href="/services" class="${isActive('/service') ? 'active' : ''}">Services</a>
            <a href="/about" class="${isActive('/about') ? 'active' : ''}">About</a>
            <a href="/work" class="${isActive('/work') ? 'active' : ''}">Case Studies</a>
            <a href="/docs" class="${isActive('/docs') ? 'active' : ''}">Docs</a>
            <a href="/contact" class="${isActive('/contact') ? 'active' : ''}">Contact</a>
          </nav>

          <div class="nav-actions">
            <a href="/" class="btn btn-secondary btn-sm">3D Universe</a>
            <a href="/contact" class="btn btn-primary btn-sm">Start Project →</a>
          </div>
        </div>
      </header>
    `;
  }

  // Inject shared Footer if placeholder exists
  const footerHost = document.getElementById('site-footer');
  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="/" class="brand" style="margin-bottom: 14px;">
                <div class="brand-mark">
                  <img src="/images/logo.png" alt="dot and sphere logo" />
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
              <h4>Company</h4>
              <ul>
                <li><a href="/">3D Home Showcase</a></li>
                <li><a href="/about">About Us &amp; Culture</a></li>
                <li><a href="/work">Case Studies</a></li>
                <li><a href="/contact">Global Contact</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Platform &amp; Docs</h4>
              <ul>
                <li><a href="/services">SaaS Services</a></li>
                <li><a href="/docs">Documentation Portal</a></li>
                <li><a href="/llms.txt">AI Agent Guide (llms.txt)</a></li>
                <li><a href="/openapi.json">OpenAPI 3.1 Spec</a></li>
                <li><a href="/sitemap.xml">XML Sitemap</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Legal &amp; Trust</h4>
              <ul>
                <li><a href="/privacy">Privacy Policy</a></li>
                <li><a href="/terms">Terms &amp; Conditions</a></li>
                <li><a href="/legal">Legal Contract (MSA)</a></li>
                <li><a href="/cookies">Cookie Policy</a></li>
                <li><a href="/cookie-preferences">Cookie Preferences</a></li>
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
          <img src="/images/logo.png" alt="dot and sphere logo" />
        </div>
        <div>
          <div class="cookie-title">Cookies &amp; Privacy Controls</div>
          <div class="cookie-sub mono">dot and sphere • GDPR &amp; India DPDP Ready</div>
        </div>
      </div>

      <p class="cookie-copy">
        We use essential cookies to keep our SaaS platform secure and optional telemetry cookies to improve global routing latency. Read our <a href="/legal#cookies">Cookie Policy</a>.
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

  // Show popup automatically on first visit if no consent saved
  try {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setTimeout(() => popup.classList.add('open'), 450);
    }
  } catch (_) {
    popup.classList.add('open');
  }
})();
