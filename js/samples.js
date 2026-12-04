/**
 * Interactive Original-Format Work Samples Vault & Modal Viewer
 * Works identically on both https:// (GitHub Pages) and file:// (local preview).
 */
(function () {
  const root = document.getElementById('samples-vault-root');
  if (!root || !Array.isArray(window.SAMPLES_CATALOG)) return;

  const basePath = root.dataset.base || '';
  const isHubPage = root.dataset.mode === 'full';
  const FEATURED_LIMIT = 6;

  const catalog = window.SAMPLES_CATALOG;
  const sheetCache = {};
  const pendingSheetCallbacks = {};

  window.__registerSampleSheet = function (slug, data) {
    sheetCache[slug] = data;
    if (pendingSheetCallbacks[slug]) {
      pendingSheetCallbacks[slug].forEach((cb) => cb(data));
      delete pendingSheetCallbacks[slug];
    }
  };

  function resolveUrl(rel) {
    if (!rel) return '';
    return basePath + rel;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatCellHtml(val) {
    const escaped = escapeHtml(val);
    if (/^https?:\/\/\S+$/i.test(val.trim())) {
      const safeHref = escapeHtml(val.trim());
      return `<a href="${safeHref}" target="_blank" rel="noopener">${escaped}</a>`;
    }
    return escaped;
  }

  const state = {
    format: 'all',
    category: 'all',
    query: '',
    showAll: isHubPage,
    tier: isHubPage ? 'headline' : 'all',
  };

  const CATEGORY_LABELS = {
    all: 'All Topics',
    audits: 'Technical Audits',
    roadmaps: 'SEO Roadmaps',
    keywords: 'Keyword Research',
    reports: 'Reports & Dashboards',
    local: 'Local SEO & GMB',
    offpage: 'Off-Page & Links',
    ai: 'AI Search & GEO',
  };

  const FORMAT_LABELS = {
    all: 'All Formats',
    pdf: 'Unedited PDFs',
    xlsx: 'Excel (.xlsx)',
    csv: 'CSV Exports',
    screenshot: 'Screenshots',
    html: 'Sheet HTML',
  };

  function tierPool() {
    if (state.tier === 'headline' && !state.query.trim()) {
      return catalog.filter((item) => item.tier === 'headline');
    }
    return catalog;
  }

  function countBy(key, val) {
    const pool = tierPool();
    if (val === 'all') return pool.length;
    return pool.filter((item) => item[key] === val).length;
  }

  function getFilteredItems() {
    const q = state.query.trim().toLowerCase();
    return tierPool().filter((item) => {
      if (state.format !== 'all' && item.format !== state.format) return false;
      if (state.category !== 'all' && item.category !== state.category) return false;
      if (q) {
        const hay = `${item.title} ${item.client} ${item.desc} ${item.proves || ''} ${item.rawName} ${item.formatLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function formatBadgeClass(fmt) {
    return 'ws-format-badge ws-fmt-' + fmt;
  }

  function actionText(item) {
    if (item.format === 'screenshot') return 'Inspect Screenshot &rarr;';
    if (item.format === 'xlsx' || item.format === 'csv') return 'Inspect Original Sheets &rarr;';
    if (item.format === 'html') return 'Open Sheet HTML &rarr;';
    return 'Preview / Open PDF &rarr;';
  }

  function renderVault() {
    const matches = getFilteredItems();
    const isDefaultHomeView =
      !isHubPage &&
      !state.showAll &&
      state.format === 'all' &&
      state.category === 'all' &&
      state.query.trim() === '';

    let visible = matches;
    if (isDefaultHomeView) {
      const featured = matches.filter((m) => m.featured);
      const pool = featured.length ? featured : matches;
      const picked = [];
      const seenFormats = new Set();
      for (const item of pool) {
        if (!seenFormats.has(item.format)) {
          picked.push(item);
          seenFormats.add(item.format);
        }
        if (picked.length === FEATURED_LIMIT) break;
      }
      for (const item of pool) {
        if (picked.length >= FEATURED_LIMIT) break;
        if (!picked.includes(item)) picked.push(item);
      }
      visible = picked;
    }

    const headlineCount = catalog.filter((item) => item.tier === 'headline').length;
    const tierPillsHtml = isHubPage
      ? `<button type="button" class="ws-pill ${state.tier === 'headline' ? 'active' : ''}" data-tier="headline">Headline work (${headlineCount})</button>` +
        `<button type="button" class="ws-pill ${state.tier === 'all' ? 'active' : ''}" data-tier="all">All ${catalog.length} samples</button>`
      : '';

    const formatPillsHtml = Object.keys(FORMAT_LABELS)
      .map((fmt) => {
        const cnt = countBy('format', fmt);
        if (fmt !== 'all' && cnt === 0) return '';
        const active = state.format === fmt ? 'active' : '';
        return `<button type="button" class="ws-pill ${active}" data-fmt="${fmt}">${FORMAT_LABELS[fmt]} (${cnt})</button>`;
      })
      .join('');

    const topicPillsHtml = Object.keys(CATEGORY_LABELS)
      .map((cat) => {
        const cnt = countBy('category', cat);
        if (cat !== 'all' && cnt === 0) return '';
        const active = state.category === cat ? 'active' : '';
        return `<button type="button" class="ws-pill ws-pill-topic ${active}" data-cat="${cat}">${CATEGORY_LABELS[cat]} (${cnt})</button>`;
      })
      .join('');

    const cardsHtml = visible.length
      ? visible
          .map(
            (item) => `
          <button type="button" class="ws-card" data-slug="${escapeHtml(item.slug)}">
            <div class="ws-thumb-wrap">
              <img src="${resolveUrl(item.thumb)}" loading="lazy" alt="${escapeHtml(item.title)}">
              <span class="${formatBadgeClass(item.format)}">${escapeHtml(item.formatLabel)}</span>
            </div>
            <div class="ws-body">
              <div class="ws-meta-line">
                <span class="ws-tag">${escapeHtml(CATEGORY_LABELS[item.category] || item.category)}</span>
                <span class="ws-client-pill">${escapeHtml(item.client)}</span>
                ${item.year ? `<span class="ws-year">${escapeHtml(item.year)}</span>` : ''}
              </div>
              <h3>${escapeHtml(item.title)}</h3>
              ${item.proves ? `<p class="ws-proves"><b>Shows:</b> ${escapeHtml(item.proves)}</p>` : ''}
              <p class="ws-desc">${escapeHtml(item.desc)}</p>
              <div class="ws-raw-name" title="${escapeHtml(item.rawName)}">${escapeHtml(item.rawName)}</div>
              <div class="ws-card-foot">
                <span class="ws-link">${actionText(item)}</span>
              </div>
            </div>
          </button>`
          )
          .join('')
      : `<div style="grid-column:1/-1;text-align:center;padding:2.5rem;color:#64748b;background:#fafaf9;border:1px dashed #d4d4d4;border-radius:14px;">No matching samples for this filter. Try clearing the search or choosing All Formats.</div>`;

    let footerHtml = '';
    if (!isHubPage) {
      if (isDefaultHomeView && matches.length > visible.length) {
        footerHtml = `
          <div class="ws-actions-row">
            <button type="button" class="btn btn-primary btn-lg" id="ws-show-all-btn">Show all ${matches.length} original samples here</button>
            <a href="${resolveUrl('work-samples/index.html')}" class="btn btn-outline-dark btn-lg">Open Full Samples Vault &rarr;</a>
          </div>`;
      } else {
        footerHtml = `
          <div class="ws-actions-row">
            <span class="ws-count-note">Showing ${visible.length} of ${matches.length} matching samples (${catalog.length} total original files)</span>
            ${
              state.showAll && state.format === 'all' && state.category === 'all' && !state.query
                ? `<button type="button" class="btn btn-outline-dark btn-sm" id="ws-collapse-btn">Show featured 6 only</button>`
                : ''
            }
            <a href="${resolveUrl('work-samples/index.html')}" class="btn btn-outline-dark btn-sm">Open Full Samples Vault &rarr;</a>
          </div>`;
      }
    } else {
      footerHtml = `
        <div class="ws-actions-row">
          <span class="ws-count-note">Showing ${visible.length} of ${catalog.length} original working deliverables</span>
        </div>`;
    }

    root.innerHTML = `
      <div class="ws-toolbar">
        ${isHubPage ? `<div class="ws-filter-row"><span class="ws-filter-label">Show</span>${tierPillsHtml}</div>` : ''}
        <div class="ws-toolbar-top">
          <div class="ws-filter-row">
            <span class="ws-filter-label">Format</span>
            ${formatPillsHtml}
          </div>
          <div class="ws-search-wrap">
            <svg class="ws-search-icon" width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" stroke-width="2"/><path d="M21 21l-4.35-4.35" stroke-width="2" stroke-linecap="round"/></svg>
            <input type="search" class="ws-search-input" id="ws-search-input" placeholder="Search client, tool, filename..." value="${escapeHtml(state.query)}">
          </div>
        </div>
        <div class="ws-filter-row">
          <span class="ws-filter-label">Topic</span>
          ${topicPillsHtml}
        </div>
      </div>
      <div class="ws-grid">${cardsHtml}</div>
      ${footerHtml}
    `;

    // Bind events
    root.querySelectorAll('[data-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tier = btn.dataset.tier;
        state.format = 'all';
        state.category = 'all';
        renderVault();
      });
    });

    root.querySelectorAll('[data-fmt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.format = btn.dataset.fmt;
        renderVault();
      });
    });

    root.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        renderVault();
      });
    });

    const searchInput = document.getElementById('ws-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        state.query = e.target.value;
        renderVault();
        const nextInput = document.getElementById('ws-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    const showAllBtn = document.getElementById('ws-show-all-btn');
    if (showAllBtn) {
      showAllBtn.addEventListener('click', () => {
        state.showAll = true;
        renderVault();
      });
    }

    const collapseBtn = document.getElementById('ws-collapse-btn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        state.showAll = false;
        renderVault();
      });
    }

    root.querySelectorAll('.ws-card[data-slug]').forEach((card) => {
      card.addEventListener('click', () => {
        const item = catalog.find((c) => c.slug === card.dataset.slug);
        if (item) openSampleModal(item);
      });
    });
  }

  // Modal setup
  let modal = document.getElementById('sv-sample-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'sv-sample-modal';
    modal.className = 'sv-modal';
    modal.innerHTML = `
      <div class="sv-dialog" role="dialog" aria-modal="true" aria-labelledby="sv-modal-title">
        <div class="sv-head">
          <div class="sv-head-info">
            <div class="sv-head-kicker" id="sv-modal-kicker"></div>
            <h3 class="sv-head-title" id="sv-modal-title"></h3>
            <div class="sv-head-file" id="sv-modal-file"></div>
          </div>
          <div class="sv-head-actions" id="sv-modal-actions"></div>
        </div>
        <div class="sv-body" id="sv-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    document.getElementById('sv-modal-body').innerHTML = '';
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  function loadSheetData(item, cb) {
    if (sheetCache[item.slug]) {
      cb(sheetCache[item.slug]);
      return;
    }
    if (!pendingSheetCallbacks[item.slug]) {
      pendingSheetCallbacks[item.slug] = [];
      const s = document.createElement('script');
      s.src = resolveUrl(item.dataJs);
      s.onerror = () => cb(null);
      document.body.appendChild(s);
    }
    pendingSheetCallbacks[item.slug].push(cb);
  }

  function renderSpreadsheetBody(container, item, sheetData, activeTabIdx) {
    if (!sheetData || !sheetData.tabs || !sheetData.tabs.length) {
      container.innerHTML = `<div class="sv-loading">Could not load inline sheet preview. Use "Open PDF" above to view.</div>`;
      return;
    }

    const tab = sheetData.tabs[activeTabIdx] || sheetData.tabs[0];
    const rows = tab.rows || [];
    const headerRow = rows[0] || [];
    const bodyRows = rows.slice(1);

    const tabsHtml = sheetData.tabs
      .map(
        (t, idx) =>
          `<button type="button" class="sv-tab-btn ${idx === activeTabIdx ? 'active' : ''}" data-tab-idx="${idx}">${escapeHtml(t.name)} (${t.shown_rows}/${t.total_rows})</button>`
      )
      .join('');

    const skippedTabsNote =
      sheetData.total_tabs > sheetData.tabs.length
        ? ` · Showing ${sheetData.tabs.length} key tabs of ${sheetData.total_tabs}`
        : '';

    function buildTableRows(filterQ) {
      const fq = filterQ.trim().toLowerCase();
      const filtered = fq
        ? bodyRows.filter((r) => r.some((cell) => String(cell).toLowerCase().includes(fq)))
        : bodyRows;

      return filtered
        .map(
          (r, idx) => `
          <tr>
            <td class="sv-rownum">${idx + 2}</td>
            ${r.map((c) => `<td>${formatCellHtml(c)}</td>`).join('')}
          </tr>`
        )
        .join('');
    }

    container.innerHTML = `
      <div class="sv-sheet-bar">
        <div class="sv-sheet-meta">
          Tab: <strong>${escapeHtml(tab.name)}</strong> · Showing ${tab.shown_rows} of ${tab.total_rows} rows${escapeHtml(skippedTabsNote)}
        </div>
        <input type="search" class="sv-sheet-filter" id="sv-row-filter" placeholder="Filter rows in this tab...">
      </div>
      <div class="sv-table-wrap">
        <table class="sv-table">
          <thead>
            <tr>
              <th class="sv-rownum">1</th>
              ${headerRow.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}
            </tr>
          </thead>
          <tbody id="sv-sheet-tbody">
            ${buildTableRows('')}
          </tbody>
        </table>
      </div>
      <div class="sv-tabs-bar">${tabsHtml}</div>
    `;

    container.querySelectorAll('.sv-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        renderSpreadsheetBody(container, item, sheetData, Number(btn.dataset.tabIdx));
      });
    });

    const rowFilter = document.getElementById('sv-row-filter');
    const tbody = document.getElementById('sv-sheet-tbody');
    if (rowFilter && tbody) {
      rowFilter.addEventListener('input', (e) => {
        tbody.innerHTML = buildTableRows(e.target.value);
      });
    }
  }

  function renderPdfView(bodyEl, pdfHref) {
    bodyEl.innerHTML = `
      <div class="sv-pdf-bar">
        <span>Viewing unedited PDF preview. If your browser blocks inline PDFs, open it directly in a new tab.</span>
        <a href="${escapeHtml(pdfHref)}" target="_blank" rel="noopener" style="font-weight:700;color:#111111;">Open PDF in new tab &rarr;</a>
      </div>
      <iframe class="sv-iframe" src="${escapeHtml(pdfHref)}#toolbar=1&view=FitH" title="PDF Preview"></iframe>
    `;
  }

  function openSampleModal(item) {
    const kickerEl = document.getElementById('sv-modal-kicker');
    const titleEl = document.getElementById('sv-modal-title');
    const fileEl = document.getElementById('sv-modal-file');
    const actionsEl = document.getElementById('sv-modal-actions');
    const bodyEl = document.getElementById('sv-modal-body');

    kickerEl.textContent = `${item.client} · ${item.formatLabel}`;
    titleEl.textContent = item.title;
    fileEl.textContent = `Original file: ${item.rawName}`;

    const actionBtns = [];

    if (item.format === 'screenshot') {
      const rawImg = resolveUrl(item.imgUrl);
      actionBtns.push(`<a class="sv-btn sv-btn-mint" href="${escapeHtml(rawImg)}" target="_blank" rel="noopener">Open Full Image &#8599;</a>`);
      bodyEl.innerHTML = `<div class="sv-img-stage"><img src="${escapeHtml(rawImg)}" alt="${escapeHtml(item.title)}"></div>`;
    } else if (item.format === 'html') {
      const h1 = resolveUrl(item.htmlUrl);
      const h2 = resolveUrl(item.altHtmlUrl);
      actionBtns.push(`<button type="button" class="sv-btn sv-btn-mint" id="sv-html-tab1">SEO Roadmap Tab</button>`);
      if (item.altHtmlUrl) {
        actionBtns.push(`<button type="button" class="sv-btn" id="sv-html-tab2">Objectives Tab</button>`);
      }
      actionBtns.push(`<a class="sv-btn" href="${escapeHtml(h1)}" target="_blank" rel="noopener">Open Raw HTML &#8599;</a>`);
      bodyEl.innerHTML = `<iframe class="sv-iframe" id="sv-html-frame" src="${escapeHtml(h1)}" title="${escapeHtml(item.title)}"></iframe>`;
      setTimeout(() => {
        const b1 = document.getElementById('sv-html-tab1');
        const b2 = document.getElementById('sv-html-tab2');
        const fr = document.getElementById('sv-html-frame');
        if (b1 && fr) {
          b1.addEventListener('click', () => {
            fr.src = h1;
            b1.classList.add('sv-btn-mint');
            if (b2) b2.classList.remove('sv-btn-mint');
          });
        }
        if (b2 && fr) {
          b2.addEventListener('click', () => {
            fr.src = h2;
            b2.classList.add('sv-btn-mint');
            if (b1) b1.classList.remove('sv-btn-mint');
          });
        }
      }, 0);
    } else if (item.dataJs) {
      // XLSX, CSV, or selective PPTX index with interactive sheet view + PDF view toggle
      const pdfHref = resolveUrl(item.pdfUrl);
      actionBtns.push(`<button type="button" class="sv-btn sv-btn-mint" id="sv-toggle-pdf-btn">View as Selective PDF</button>`);
      actionBtns.push(`<a class="sv-btn" href="${escapeHtml(pdfHref)}" target="_blank" rel="noopener">Open PDF &#8599;</a>`);
      if (item.downloadUrl) {
        const dlHref = resolveUrl(item.downloadUrl);
        const extLabel = item.format === 'xlsx' ? '.XLSX' : '.CSV';
        actionBtns.push(`<a class="sv-btn" href="${escapeHtml(dlHref)}" download>Download ${extLabel}</a>`);
      }
      bodyEl.innerHTML = `<div class="sv-loading">Loading original sheets...</div>`;
      loadSheetData(item, (data) => {
        if (modal.classList.contains('open')) {
          renderSpreadsheetBody(bodyEl, item, data, 0);
        }
      });
      setTimeout(() => {
        let mode = 'sheet';
        const toggleBtn = document.getElementById('sv-toggle-pdf-btn');
        if (toggleBtn) {
          toggleBtn.addEventListener('click', () => {
            if (mode === 'sheet') {
              mode = 'pdf';
              toggleBtn.textContent = 'Back to Interactive Sheet';
              renderPdfView(bodyEl, pdfHref);
            } else {
              mode = 'sheet';
              toggleBtn.textContent = 'View as Selective PDF';
              renderSpreadsheetBody(bodyEl, item, sheetCache[item.slug], 0);
            }
          });
        }
      }, 0);
    } else {
      // Unedited PDF (or DOCX->PDF)
      const pdfHref = resolveUrl(item.pdfUrl);
      actionBtns.push(`<a class="sv-btn sv-btn-mint" href="${escapeHtml(pdfHref)}" target="_blank" rel="noopener">Open Unedited PDF &#8599;</a>`);
      actionBtns.push(`<a class="sv-btn" href="${escapeHtml(pdfHref)}" download>Download PDF</a>`);
      if (item.downloadUrl) {
        actionBtns.push(`<a class="sv-btn" href="${escapeHtml(resolveUrl(item.downloadUrl))}" download>Download Original</a>`);
      }
      renderPdfView(bodyEl, pdfHref);
    }

    actionBtns.push(`<button type="button" class="sv-close" id="sv-close-btn" aria-label="Close modal">&times;</button>`);
    actionsEl.innerHTML = actionBtns.join('');
    document.getElementById('sv-close-btn').addEventListener('click', closeModal);

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  renderVault();
})();
