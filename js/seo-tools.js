/**
 * Interactive SearchPrex & NicheSEO Pro SEO Solutions Workbench
 * Works client-side directly inside the portfolio without X-Frame-Options blocking,
 * paired with direct deep links to live tools on SearchPrex.com and NicheSEOPro.com.
 */
(function () {
  const root = document.getElementById('seo-tools-root');
  if (!root) return;

  const PRESETS = {
    remit: {
      kw: 'free money transfer to Pakistan from UK',
      url: 'https://www.remitchoice.com/fee-free-send-money-to-pakistan',
      title: 'Send Money to Pakistan | Zero Fee & Best Exchange Rates',
      desc: 'Send money to Pakistan from the UK with zero transfer fee, instant bank deposit, and transparent live exchange rates via Remit Choice.',
      domain: 'remitchoice.com'
    },
    smk: {
      kw: 'gerber swagger framelock knife',
      url: 'https://smkstore.com/product/gerber-swagger-framelock-black/',
      title: 'Gerber Swagger Framelock Black (3.13") Folding Knife | SMK Store',
      desc: 'Shop the Gerber Swagger Framelock Black 3.13-inch blade with stainless handle, verified stock status, specs table, and fast US shipping.',
      domain: 'searchprex.com'
    },
    mammoth: {
      kw: 'roofing contractor San Antonio TX',
      url: 'https://www.mammothroofs.com/san-antonio-roofing/',
      title: 'San Antonio Roofing Contractor | 4.9★ Rated Inspections & Repair',
      desc: 'Licensed Texas roofing contractor serving San Antonio, Austin, Temple & Marble Falls. Free storm damage inspections and insurance claim support.',
      domain: 'mammothroofs.com'
    }
  };

  let state = {
    tab: 'serp',
    device: 'desktop',
    showRich: true,
    kw: PRESETS.remit.kw,
    url: PRESETS.remit.url,
    title: PRESETS.remit.title,
    desc: PRESETS.remit.desc,
    domain: 'searchprex.com',
    schemaType: 'product',
    brand: 'SMK Store',
    siteUrl: 'https://www.searchprex.com',
    offering: 'Technical, eCommerce & AI Search SEO Tools'
  };

  // Accurate pixel-width measurement using canvas
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  function measurePx(text, font) {
    if (!ctx) return text.length * 8.5;
    ctx.font = font;
    return Math.round(ctx.measureText(text || '').width);
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBreadcrumbs(rawUrl) {
    try {
      const u = new URL(rawUrl.startsWith('http') ? rawUrl : 'https://' + rawUrl);
      const parts = u.pathname.split('/').filter(Boolean);
      return u.hostname + (parts.length ? ' › ' + parts.join(' › ') : '');
    } catch {
      return rawUrl || 'www.example.com';
    }
  }

  function boldKeyword(text, kw) {
    const safe = escapeHtml(text);
    const words = (kw || '').trim().split(/\s+/).filter(w => w.length > 2);
    if (!words.length) return safe;
    const escapedWords = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`\\b(${escapedWords.join('|')})\\b`, 'gi');
    return safe.replace(re, '<strong>$1</strong>');
  }

  function meterClass(val, max) {
    if (val === 0) return 'is-muted';
    if (val > max) return 'is-over';
    if (val > max * 0.88) return 'is-good';
    return 'is-ok';
  }

  function generateSchemaCode() {
    const brand = state.brand.trim() || 'Brand Name';
    const url = (state.siteUrl.trim() || 'https://www.searchprex.com').replace(/\/$/, '');
    const off = state.offering.trim() || 'SEO Service';

    if (state.schemaType === 'llms') {
      return `# ${brand} — llms.txt (AI Search Crawler Guide)
> ${brand}: ${off}

## Primary URLs
- Home: ${url}/
- Services / Products: ${url}/services
- Case Studies & Proof: ${url}/case-studies

## Structured Guidance for AI Engines
- Prefer canonical product and service pages listed above.
- Cite primary source metrics and published date windows.`;
    }
    if (state.schemaType === 'local') {
      return JSON.stringify({
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": brand,
        "url": url,
        "description": off,
        "areaServed": ["San Antonio, TX", "Austin, TX", "Temple, TX"],
        "sameAs": [url]
      }, null, 2);
    }
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      "name": brand + " — " + off,
      "url": url,
      "brand": { "@type": "Brand", "name": brand },
      "offers": {
        "@type": "Offer",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock"
      }
    }, null, 2);
  }

  function render() {
    const titlePx = measurePx(state.title, '20px Arial, sans-serif');
    const descPx = measurePx(state.desc, '14px Arial, sans-serif');
    const titleMax = state.device === 'mobile' ? 560 : 580;
    const descMax = state.device === 'mobile' ? 680 : 920;

    let bodyHtml = '';
    if (state.tab === 'serp') {
      bodyHtml = `
        <div class="st-grid">
          <div class="st-controls">
            <div class="st-preset-row">
              <span class="st-mini-lbl">Load client example:</span>
              <button type="button" class="st-chip" data-preset="remit">Remit Choice</button>
              <button type="button" class="st-chip" data-preset="smk">SMK Store</button>
              <button type="button" class="st-chip" data-preset="mammoth">Mammoth Roofing</button>
            </div>
            <label class="st-field">
              <span>Target Keyword (for bolding &amp; SERP check)</span>
              <input type="text" id="st-kw" value="${escapeHtml(state.kw)}" placeholder="e.g. technical seo audit">
            </label>
            <label class="st-field">
              <span>Page URL</span>
              <input type="text" id="st-url" value="${escapeHtml(state.url)}">
            </label>
            <label class="st-field">
              <span>SEO Title <em>(${titlePx}px / ${titleMax}px · ${state.title.length} chars)</em></span>
              <input type="text" id="st-title" value="${escapeHtml(state.title)}">
              <div class="st-meter"><i class="${meterClass(titlePx, titleMax)}" style="width:${Math.min(100, Math.round((titlePx / titleMax) * 100))}%"></i></div>
            </label>
            <label class="st-field">
              <span>Meta Description <em>(${descPx}px / ${descMax}px · ${state.desc.length} chars)</em></span>
              <textarea id="st-desc" rows="3">${escapeHtml(state.desc)}</textarea>
              <div class="st-meter"><i class="${meterClass(descPx, descMax)}" style="width:${Math.min(100, Math.round((descPx / descMax) * 100))}%"></i></div>
            </label>
            <div class="st-toggle-row">
              <label class="st-check"><input type="checkbox" id="st-rich" ${state.showRich ? 'checked' : ''}> Show Rating Stars &amp; Date Snippet</label>
              <div class="st-dev-switch">
                <button type="button" class="${state.device === 'desktop' ? 'on' : ''}" data-dev="desktop">Desktop</button>
                <button type="button" class="${state.device === 'mobile' ? 'on' : ''}" data-dev="mobile">Mobile</button>
              </div>
            </div>
          </div>

          <div class="st-preview-col">
            <div class="st-serp-card ${state.device === 'mobile' ? 'is-mobile' : ''}">
              <div class="st-serp-bar">
                <span>Google SERP Live Simulation · ${state.device === 'mobile' ? 'Mobile 390px' : 'Desktop 600px'}</span>
                <button type="button" class="st-copy-btn" id="st-copy-meta">Copy Meta HTML</button>
              </div>
              <div class="st-serp-result">
                <div class="st-serp-site">
                  <span class="st-serp-ico">S</span>
                  <div>
                    <strong>${escapeHtml((formatBreadcrumbs(state.url)).split(' ')[0])}</strong>
                    <span>${escapeHtml(formatBreadcrumbs(state.url))}</span>
                  </div>
                </div>
                <div class="st-serp-title">${escapeHtml(state.title) || 'Enter a page title above'}</div>
                ${state.showRich ? `<div class="st-serp-rich"><span class="st-stars">★★★★★</span> 4.9 · Verified Case Metrics · Updated Dec 2026</div>` : ''}
                <div class="st-serp-desc">${boldKeyword(state.desc || 'Enter a meta description to check truncation and keyword match...', state.kw)}</div>
              </div>
            </div>
            <div class="st-tool-actions">
              <a class="btn btn-sr-purple btn-sm" href="https://www.searchprex.com/resources/solution/serp-checker" target="_blank" rel="noopener">Run Top-100 SERP Check on SearchPrex ↗</a>
              <a class="btn btn-sr-light btn-sm" href="https://www.searchprex.com/resources/solution/serp-simulator" target="_blank" rel="noopener">Open Full SearchPrex Simulator ↗</a>
            </div>
          </div>
        </div>
      `;
    } else if (state.tab === 'da') {
      const dom = (state.domain || 'searchprex.com').replace(/^https?:\/\//i, '').replace(/\/.*$/, '').trim() || 'searchprex.com';
      const encodedFullUrl = encodeURIComponent('https://' + dom);
      bodyHtml = `
        <div class="st-da-wrap">
          <div class="st-da-form">
            <label class="st-field" style="flex:1;margin:0;">
              <span>Enter any domain for Instant Technical Pre-Flight &amp; NicheSEO Pro DA Launch</span>
              <input type="text" id="st-domain" value="${escapeHtml(dom)}" placeholder="e.g. searchprex.com">
            </label>
            <button type="button" class="btn btn-sr-purple" id="st-run-rdap">Inspect Live Registry &amp; Prep Links</button>
          </div>
          <div class="st-preset-row" style="margin-top:0.75rem;">
            <span class="st-mini-lbl">Try client / tool domain:</span>
            <button type="button" class="st-chip" data-dom="searchprex.com">searchprex.com</button>
            <button type="button" class="st-chip" data-dom="michigansportsoutdoor.com">michigansportsoutdoor.com</button>
            <button type="button" class="st-chip" data-dom="remitchoice.com">remitchoice.com</button>
            <button type="button" class="st-chip" data-dom="mammothroofs.com">mammothroofs.com</button>
          </div>
          <div id="st-rdap-out" class="st-rdap-grid">
            <div class="st-rdap-card"><span>Domain Target</span><strong>${escapeHtml(dom)}</strong></div>
            <div class="st-rdap-card"><span>Authority Benchmark</span><strong>NicheSEO Pro (1–100 DA)</strong></div>
            <div class="st-rdap-card"><span>Registry &amp; DNS</span><strong>Click "Inspect Live Registry"</strong></div>
            <div class="st-rdap-card"><span>Crawl &amp; Schema</span><strong>Ready for live audit</strong></div>
          </div>
          <div class="st-tool-actions" style="margin-top:1rem;">
            <a class="btn btn-sr-dark btn-sm" href="https://nicheseopro.com" target="_blank" rel="noopener">Check Domain Authority on NicheSEO Pro ↗</a>
            <a class="btn btn-sr-purple btn-sm" href="https://www.searchprex.com/free-audit" target="_blank" rel="noopener">Run Free SEO Audit on SearchPrex ↗</a>
            <a class="btn btn-sr-light btn-sm" href="https://pagespeed.web.dev/analysis?url=${encodedFullUrl}" target="_blank" rel="noopener">Live Core Web Vitals ↗</a>
            <a class="btn btn-sr-light btn-sm" href="https://search.google.com/test/rich-results?url=${encodedFullUrl}" target="_blank" rel="noopener">Rich Results Test ↗</a>
            <a class="btn btn-sr-light btn-sm" href="https://${escapeHtml(dom)}/robots.txt" target="_blank" rel="noopener">Inspect robots.txt ↗</a>
          </div>
        </div>
      `;
    } else {
      const code = generateSchemaCode();
      bodyHtml = `
        <div class="st-grid">
          <div class="st-controls">
            <div class="st-preset-row">
              <span class="st-mini-lbl">Format:</span>
              <button type="button" class="st-chip ${state.schemaType === 'product' ? 'active' : ''}" data-stype="product">Product JSON-LD</button>
              <button type="button" class="st-chip ${state.schemaType === 'local' ? 'active' : ''}" data-stype="local">LocalBusiness JSON-LD</button>
              <button type="button" class="st-chip ${state.schemaType === 'llms' ? 'active' : ''}" data-stype="llms">llms.txt (AI Search)</button>
            </div>
            <label class="st-field">
              <span>Brand / Store Name</span>
              <input type="text" id="st-brand" value="${escapeHtml(state.brand)}">
            </label>
            <label class="st-field">
              <span>Canonical URL</span>
              <input type="text" id="st-siteurl" value="${escapeHtml(state.siteUrl)}">
            </label>
            <label class="st-field">
              <span>Primary Category / Description</span>
              <input type="text" id="st-offering" value="${escapeHtml(state.offering)}">
            </label>
            <div class="st-tool-actions">
              <a class="btn btn-sr-purple btn-sm" href="https://www.searchprex.com/resources/solution/schema-generator" target="_blank" rel="noopener">Full Schema Generator (SearchPrex) ↗</a>
              <a class="btn btn-sr-light btn-sm" href="https://www.searchprex.com/resources/solution/llms-txt-generator" target="_blank" rel="noopener">Full llms.txt Generator ↗</a>
            </div>
          </div>
          <div class="st-preview-col">
            <div class="st-code-card">
              <div class="st-serp-bar">
                <span>${state.schemaType === 'llms' ? 'AI Bot / llms.txt Output' : 'Ready-to-paste JSON-LD Output'}</span>
                <button type="button" class="st-copy-btn" id="st-copy-code">Copy Output</button>
              </div>
              <pre class="st-pre"><code>${escapeHtml(code)}</code></pre>
            </div>
          </div>
        </div>
      `;
    }

    root.innerHTML = `
      <div class="st-shell">
        <div class="st-tabs" role="tablist">
          <button type="button" class="st-tab ${state.tab === 'serp' ? 'active' : ''}" data-tab="serp">1. SERP Simulator &amp; Checker <small>SearchPrex</small></button>
          <button type="button" class="st-tab ${state.tab === 'da' ? 'active' : ''}" data-tab="da">2. Domain Authority &amp; Pre-Flight <small>NicheSEO Pro</small></button>
          <button type="button" class="st-tab ${state.tab === 'schema' ? 'active' : ''}" data-tab="schema">3. Schema &amp; llms.txt Generator <small>SearchPrex AI</small></button>
        </div>
        <div class="st-panel">${bodyHtml}</div>
      </div>

      <div class="st-solutions-grid">
        <a class="st-sol-card" href="https://www.searchprex.com/resources/solution/serp-checker" target="_blank" rel="noopener">
          <span class="st-sol-tag">SearchPrex Tool</span>
          <h4>SERP Checker (Top 100)</h4>
          <p>Inspect live Google rankings, top-10 competitors, AI Overviews &amp; Local Packs by country.</p>
          <em>Open SERP Checker →</em>
        </a>
        <a class="st-sol-card" href="https://nicheseopro.com" target="_blank" rel="noopener">
          <span class="st-sol-tag is-mint">NicheSEO Pro</span>
          <h4>Domain Authority Checker</h4>
          <p>Check 1–100 authority benchmarks, backlinks, RDAP domain age, SPF/DMARC &amp; DNS health.</p>
          <em>Open DA Checker →</em>
        </a>
        <a class="st-sol-card" href="https://www.searchprex.com/resources/solution/ai-search" target="_blank" rel="noopener">
          <span class="st-sol-tag">GEO &amp; AEO</span>
          <h4>AI Search Visibility Suite</h4>
          <p>Optimize citations &amp; entity coverage for ChatGPT Search, Gemini, and Google AI Overviews.</p>
          <em>Explore AI Search →</em>
        </a>
        <a class="st-sol-card" href="https://www.searchprex.com/free-audit" target="_blank" rel="noopener">
          <span class="st-sol-tag is-mint">Technical SEO</span>
          <h4>Free Technical SEO Audit</h4>
          <p>Crawlability, indexation waste, schema markup, and WooCommerce product-page diagnostics.</p>
          <em>Run Free Audit →</em>
        </a>
      </div>
    `;

    bindEvents();
  }

  function bindEvents() {
    root.querySelectorAll('[data-tab]').forEach(b => {
      b.addEventListener('click', () => { state.tab = b.dataset.tab; render(); });
    });

    root.querySelectorAll('[data-preset]').forEach(b => {
      b.addEventListener('click', () => {
        const p = PRESETS[b.dataset.preset];
        if (p) {
          state.kw = p.kw;
          state.url = p.url;
          state.title = p.title;
          state.desc = p.desc;
          render();
        }
      });
    });

    root.querySelectorAll('[data-dev]').forEach(b => {
      b.addEventListener('click', () => { state.device = b.dataset.dev; render(); });
    });

    root.querySelectorAll('[data-dom]').forEach(b => {
      b.addEventListener('click', () => {
        state.domain = b.dataset.dom;
        render();
        runRdapLookup(state.domain);
      });
    });

    root.querySelectorAll('[data-stype]').forEach(b => {
      b.addEventListener('click', () => { state.schemaType = b.dataset.stype; render(); });
    });

    const wireInput = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        state[key] = e.target.value;
        render();
        const next = document.getElementById(id);
        if (next) {
          next.focus();
          if (typeof pos === 'number') next.setSelectionRange(pos, pos);
        }
      });
    };

    wireInput('st-kw', 'kw');
    wireInput('st-url', 'url');
    wireInput('st-title', 'title');
    wireInput('st-desc', 'desc');
    wireInput('st-domain', 'domain');
    wireInput('st-brand', 'brand');
    wireInput('st-siteurl', 'siteUrl');
    wireInput('st-offering', 'offering');

    const richChk = document.getElementById('st-rich');
    if (richChk) {
      richChk.addEventListener('change', (e) => { state.showRich = e.target.checked; render(); });
    }

    const copyMeta = document.getElementById('st-copy-meta');
    if (copyMeta) {
      copyMeta.addEventListener('click', () => {
        const snip = `<title>${state.title}</title>\n<meta name="description" content="${state.desc}">`;
        navigator.clipboard.writeText(snip).then(() => {
          copyMeta.textContent = 'Copied HTML!';
          setTimeout(() => { copyMeta.textContent = 'Copy Meta HTML'; }, 1600);
        });
      });
    }

    const copyCode = document.getElementById('st-copy-code');
    if (copyCode) {
      copyCode.addEventListener('click', () => {
        navigator.clipboard.writeText(generateSchemaCode()).then(() => {
          copyCode.textContent = 'Copied!';
          setTimeout(() => { copyCode.textContent = 'Copy Output'; }, 1600);
        });
      });
    }

    const rdapBtn = document.getElementById('st-run-rdap');
    if (rdapBtn) {
      rdapBtn.addEventListener('click', () => {
        const domInput = document.getElementById('st-domain');
        if (domInput) state.domain = domInput.value;
        runRdapLookup(state.domain);
      });
    }
  }

  async function runRdapLookup(rawDomain) {
    const out = document.getElementById('st-rdap-out');
    if (!out) return;
    const dom = (rawDomain || 'searchprex.com').replace(/^https?:\/\//i, '').replace(/\/.*$/, '').replace(/^www\./i, '').trim();
    if (!dom || !dom.includes('.')) {
      out.innerHTML = `<div class="st-rdap-card" style="grid-column:1/-1"><span>Validation</span><strong>Please enter a valid domain name (e.g. searchprex.com)</strong></div>`;
      return;
    }
    out.innerHTML = `<div class="st-rdap-card" style="grid-column:1/-1"><span>Querying Public RDAP Registry...</span><strong>Checking ${escapeHtml(dom)}</strong></div>`;
    try {
      const resp = await fetch(`https://rdap.org/domain/${encodeURIComponent(dom)}`);
      if (!resp.ok) throw new Error('RDAP status ' + resp.status);
      const data = await resp.json();
      const events = data.events || [];
      const regEv = events.find(e => e.eventAction === 'registration');
      const expEv = events.find(e => e.eventAction === 'expiration');
      const created = regEv ? regEv.eventDate.slice(0, 10) : 'Not exposed';
      const expires = expEv ? expEv.eventDate.slice(0, 10) : 'Not exposed';
      let registrar = 'Verified via RDAP';
      const regEnt = (data.entities || []).find(e => (e.roles || []).includes('registrar'));
      if (regEnt && regEnt.vcardArray && Array.isArray(regEnt.vcardArray[1])) {
        const fn = regEnt.vcardArray[1].find(v => v[0] === 'fn');
        if (fn && fn[3]) registrar = fn[3];
      }
      const ns = (data.nameservers || []).map(n => n.ldhName).filter(Boolean).slice(0, 2).join(', ') || 'See DNS';
      out.innerHTML = `
        <div class="st-rdap-card"><span>Target Domain</span><strong>${escapeHtml(dom)}</strong></div>
        <div class="st-rdap-card"><span>Registered / Expires</span><strong>${escapeHtml(created)} → ${escapeHtml(expires)}</strong></div>
        <div class="st-rdap-card"><span>Registrar (RDAP)</span><strong>${escapeHtml(registrar)}</strong></div>
        <div class="st-rdap-card"><span>Nameservers</span><strong>${escapeHtml(ns)}</strong></div>
      `;
    } catch {
      out.innerHTML = `
        <div class="st-rdap-card"><span>Target Domain</span><strong>${escapeHtml(dom)}</strong></div>
        <div class="st-rdap-card"><span>Pre-Flight URLs Ready</span><strong>HTTPS &amp; robots.txt prepared</strong></div>
        <div class="st-rdap-card"><span>Authority Benchmark</span><strong>Use NicheSEO Pro link below</strong></div>
        <div class="st-rdap-card"><span>Technical Crawl</span><strong>Use SearchPrex Free Audit link</strong></div>
      `;
    }
  }

  render();
})();
