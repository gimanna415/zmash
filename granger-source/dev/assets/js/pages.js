/* ZMASH — Dynamic Multi-Page Subpage Renderer (Zero Database) */
(() => {
  'use strict';

  const getParam = (k) => new URLSearchParams(window.location.search).get(k);

  const renderNotFound = (root, heading, backHref, backLabel) => {
    root.innerHTML = `<div class="not-found-box">
      <p class="kicker"><span class="kicker-dot"></span>404 · Not Found</p>
      <h2>${heading}</h2>
      <p style="color:var(--ink-muted);max-width:440px;margin:0 auto 22px">The item you requested could not be found in the local catalog.</p>
      <a href="${backHref}" class="btn-orange-sm">${backLabel}</a>
    </div>`;
  };

  const renderProductsPage = (root, data) => {
    const G = window.Granger;
    const esc = G.escapeHtml;
    const cats = ['All', ...G.getCategories(data.categories)];
    const PER_PAGE = 8;
    let activeCat = getParam('category') || 'All';
    let priceRange = 'all';
    let query = getParam('q') || '';
    let sortBy = 'featured';
    let currentPage = 1;

    root.innerHTML = `<div class="toolbar">
      <div class="filter-pills" id="prodCats"></div>
      <div class="toolbar-right">
        <select class="select-inline" id="prodPrice" aria-label="Filter by price">
          <option value="all">Price: All</option>
          <option value="under-50">Under $50</option>
          <option value="50-120">$50 – $120</option>
          <option value="over-120">Over $120</option>
        </select>
        <select class="select-inline" id="prodSort" aria-label="Sort products">
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name-asc">Name: A – Z</option>
          <option value="stock-desc">Stock: High to Low</option>
        </select>
        <input type="search" class="search-inline" id="prodSearch" value="${esc(query)}" placeholder="Search name, SKU, or gear..." />
      </div>
    </div>
    <div class="results-bar"><span id="prodCount"></span><button type="button" id="prodResetBtn" class="link-reset" hidden>Reset filters</button></div>
    <div class="catalog-grid" id="prodGrid"></div>
    <nav class="pagination-bar" id="prodPagination" aria-label="Product pagination"></nav>`;

    const resetFilters = () => {
      activeCat = 'All';
      priceRange = 'all';
      query = '';
      sortBy = 'featured';
      currentPage = 1;
      document.getElementById('prodPrice').value = 'all';
      document.getElementById('prodSort').value = 'featured';
      document.getElementById('prodSearch').value = '';
      draw();
    };

    const draw = () => {
      const liveProducts = G.getProducts(data.products);
      document.getElementById('prodCats').innerHTML = cats.map((c) => `<button type="button" class="filter-btn${c === activeCat ? ' is-active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
      document.querySelectorAll('#prodCats button').forEach((b) => b.addEventListener('click', () => { activeCat = b.dataset.cat; currentPage = 1; draw(); }));
      const favs = new Set(G.getFavorites());
      const q = query.trim().toLowerCase();
      let items = liveProducts.filter((p) => {
        const catOk = activeCat === 'All' || p.category === activeCat;
        const qOk = !q || `${p.name} ${p.sku || ''} ${p.summary} ${p.category}`.toLowerCase().includes(q);
        const priceOk = priceRange === 'all' || (priceRange === 'under-50' && p.price < 50) || (priceRange === '50-120' && p.price >= 50 && p.price <= 120) || (priceRange === 'over-120' && p.price > 120);
        return catOk && qOk && priceOk;
      });

      items = [...items].sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
        if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
        if (sortBy === 'name-asc') return String(a.name).localeCompare(String(b.name));
        if (sortBy === 'stock-desc') return Number(b.stock || 0) - Number(a.stock || 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });

      const totalPages = Math.max(1, Math.ceil(items.length / PER_PAGE));
      if (currentPage > totalPages) currentPage = totalPages;
      const start = (currentPage - 1) * PER_PAGE;
      const pageItems = items.slice(start, start + PER_PAGE);

      const countEl = document.getElementById('prodCount');
      countEl.textContent = items.length ? `Showing ${start + 1}–${Math.min(start + PER_PAGE, items.length)} of ${items.length} products` : '0 products found';
      document.getElementById('prodResetBtn').hidden = !(activeCat !== 'All' || priceRange !== 'all' || q || sortBy !== 'featured');

      const grid = document.getElementById('prodGrid');
      if (!pageItems.length) {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>No Matching Products</h3><p>Try clearing your search or adjusting your category or price filter.</p><button type="button" id="emptyResetBtn" class="btn-orange-sm">Reset All Filters</button></div>';
        document.getElementById('emptyResetBtn')?.addEventListener('click', resetFilters);
      } else {
        grid.innerHTML = '';
        pageItems.forEach((p) => {
          const card = document.createElement('article');
          card.className = 'catalog-card';
          const saved = favs.has(p.id);
          const st = G.stockInfo(p.stock);
          card.innerHTML = `<div class="catalog-media">
            <a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}"><img src="${G.resolveAsset(p.image)}" alt="${esc(p.name)}" loading="lazy" /></a>
            <span class="catalog-tag">${esc(p.tag || p.category)}</span>
            <button type="button" class="fav-toggle${saved ? ' is-saved' : ''}" aria-label="Save ${esc(p.name)}">${saved ? '♥' : '♡'}</button>
          </div>
          <div class="catalog-body">
            <div>
              <div class="catalog-meta"><span>${esc(p.category)}</span><span class="sku-label">${esc(p.sku || '')}</span></div>
              <h3 class="catalog-title"><a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}">${esc(p.name)}</a></h3>
              <p class="catalog-desc">${esc(p.summary)}</p>
              <div style="margin-top:10px"><span class="stock-pill ${st.cls}">${st.label}</span></div>
            </div>
            <div class="catalog-foot">
              <span class="price-strong">${G.money(p.price)}</span>
              <div style="display:flex;gap:8px">
                <button type="button" class="btn-outline-sm" data-add="${esc(p.id)}" ${st.qty <= 0 ? 'disabled' : ''}>${st.qty <= 0 ? 'Sold Out' : 'Add'}</button>
                <a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}" class="btn-orange-sm">Details</a>
              </div>
            </div>
          </div>`;
          card.querySelector('.fav-toggle').addEventListener('click', (e) => {
            const added = G.toggleFavorite(p.id, p.name);
            e.currentTarget.classList.toggle('is-saved', added);
            e.currentTarget.textContent = added ? '♥' : '♡';
          });
          const addBtn = card.querySelector('[data-add]');
          if (addBtn && st.qty > 0) addBtn.addEventListener('click', () => G.addToCart(p, 1));
          grid.appendChild(card);
        });
      }

      const pag = document.getElementById('prodPagination');
      if (totalPages <= 1) {
        pag.innerHTML = '';
      } else {
        let html = `<button type="button" class="page-btn" data-pg="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''}>← Prev</button>`;
        for (let i = 1; i <= totalPages; i += 1) {
          html += `<button type="button" class="page-btn${i === currentPage ? ' is-active' : ''}" data-pg="${i}">${i}</button>`;
        }
        html += `<button type="button" class="page-btn" data-pg="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''}>Next →</button>`;
        pag.innerHTML = html;
        pag.querySelectorAll('[data-pg]').forEach((btn) => btn.addEventListener('click', () => {
          const next = Number(btn.dataset.pg);
          if (next >= 1 && next <= totalPages) {
            currentPage = next;
            draw();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }));
      }
    };
    document.getElementById('prodSearch').addEventListener('input', (e) => { query = e.target.value; currentPage = 1; draw(); });
    document.getElementById('prodSort').addEventListener('change', (e) => { sortBy = e.target.value; currentPage = 1; draw(); });
    document.getElementById('prodPrice').addEventListener('change', (e) => { priceRange = e.target.value; currentPage = 1; draw(); });
    document.getElementById('prodResetBtn').addEventListener('click', resetFilters);
    draw();
  };

  const renderProductDetail = (root, data) => {
    const G = window.Granger;
    const esc = G.escapeHtml;
    const catalog = G.getProducts(data.products);
    const item = catalog.find((p) => p.id === getParam('id'));
    if (!item) return renderNotFound(root, 'Product Not Found', G.pageHref('pages/product.html'), 'Back to Products');
    const related = catalog.filter((p) => (item.related || []).includes(p.id) || (p.category === item.category && p.id !== item.id)).slice(0, 3);
    const specsRows = Object.entries(item.specs || {}).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
    const st = G.stockInfo(item.stock);
    const variantMeta = G.getProductVariants(item);
    let selectedVariant = variantMeta.options[0];
    let selectedQty = st.qty > 0 ? 1 : 0;

    root.innerHTML = `<div class="detail-grid">
      <div class="detail-photo"><img src="${G.resolveAsset(item.image)}" alt="${esc(item.name)}" /></div>
      <div class="detail-panel">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <p class="kicker" style="margin:0"><span class="kicker-dot"></span>${esc(item.category)} · ${esc(item.tag || '')}</p>
          <span class="sku-label">SKU: ${esc(item.sku || item.id)}</span>
        </div>
        <h2 class="section-heading" style="margin-top:10px">${esc(item.name)}</h2>
        <p style="font-size:14.5px;line-height:1.6;color:var(--ink-muted);margin:14px 0 0">${esc(item.summary)}</p>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:20px 0 18px">
          <p class="price-strong" style="font-size:34px;margin:0">${G.money(item.price)}</p>
          <span class="stock-pill ${st.cls}">${st.label}</span>
        </div>

        ${variantMeta.options.length > 1 ? `<div style="margin-bottom:16px">
          <span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.06em">${esc(variantMeta.label)}: <span id="variantLabelVal" style="color:var(--teal);text-transform:none;letter-spacing:0">${esc(selectedVariant)}</span></span>
          <div class="variant-row" id="variantBtns">
            ${variantMeta.options.map((opt) => `<button type="button" class="variant-chip${opt === selectedVariant ? ' is-active' : ''}" data-var="${esc(opt)}">${esc(opt)}</button>`).join('')}
          </div>
        </div>` : ''}

        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px">
          <span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.06em">Quantity</span>
          <div class="qty-stepper">
            <button type="button" class="qty-btn" id="qtyDec" ${st.qty <= 0 ? 'disabled' : ''} aria-label="Decrease quantity">−</button>
            <span class="qty-val" id="qtyVal">${selectedQty}</span>
            <button type="button" class="qty-btn" id="qtyInc" ${st.qty <= 0 ? 'disabled' : ''} aria-label="Increase quantity">+</button>
          </div>
          <small id="qtyHint" style="color:var(--ink-muted);font-size:12px"></small>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <button type="button" id="detailAddCart" class="btn-orange-sm" style="padding:13px 24px;font-size:13px" ${st.qty <= 0 ? 'disabled' : ''}>${st.qty <= 0 ? 'Out of Stock' : 'Add to Cart'}</button>
          <button type="button" id="detailBuyNow" class="btn-outline-sm" style="padding:13px 22px;font-size:13px;background:#050505;color:#FFFFFF;border-color:#050505" ${st.qty <= 0 ? 'disabled' : ''}>Buy Now →</button>
          <button type="button" id="detailFavBtn" class="btn-outline-sm" style="padding:13px 20px;font-size:13px">${G.getFavorites().includes(item.id) ? 'Saved ♥' : 'Save ♡'}</button>
        </div>
        <div id="addedNotice" class="added-notice" hidden></div>
        <table class="spec-table">${specsRows}</table>
        <p class="local-note" style="margin-top:14px">Local demo storefront: inventory &amp; cart persist only in browser <code>localStorage</code>. No server or live payment gateway is connected.</p>
      </div>
    </div>
    <h3 class="section-heading" style="margin:56px 0 24px;font-size:28px">Related Equipment</h3>
    <div class="catalog-grid">${related.map((r) => {
      const rs = G.stockInfo(r.stock);
      return `<article class="catalog-card"><div class="catalog-media"><img src="${G.resolveAsset(r.image)}" alt="${esc(r.name)}" loading="lazy" /></div><div class="catalog-body"><div><div class="catalog-meta"><span>${esc(r.category)}</span><span class="stock-pill ${rs.cls}">${rs.label}</span></div><h4 class="catalog-title">${esc(r.name)}</h4><p class="catalog-desc">${esc(r.summary)}</p></div><div class="catalog-foot"><span class="price-strong">${G.money(r.price)}</span><a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(r.id)}`)}" class="btn-orange-sm">View</a></div></div></article>`;
    }).join('')}</div>`;

    document.querySelectorAll('#variantBtns button').forEach((btn) => btn.addEventListener('click', () => {
      selectedVariant = btn.dataset.var;
      document.getElementById('variantLabelVal').textContent = selectedVariant;
      document.querySelectorAll('#variantBtns button').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.getElementById('addedNotice').hidden = true;
    }));

    const getInCartTotal = () => G.getCart().filter((c) => c.id === item.id).reduce((s, c) => s + Number(c.qty), 0);
    const syncQtyUI = () => {
      const inCart = getInCartTotal();
      const remain = Math.max(0, st.qty - inCart);
      const valEl = document.getElementById('qtyVal');
      const hintEl = document.getElementById('qtyHint');
      if (remain > 0 && selectedQty < 1) selectedQty = 1;
      if (selectedQty > remain) selectedQty = remain;
      valEl.textContent = String(selectedQty);
      hintEl.textContent = inCart > 0 ? `${inCart} in cart · ${remain} left available` : `${st.qty} unit(s) available`;
      document.getElementById('qtyDec').disabled = selectedQty <= 1;
      document.getElementById('qtyInc').disabled = selectedQty >= remain;
    };
    if (st.qty > 0) {
      syncQtyUI();
      document.getElementById('qtyDec').addEventListener('click', () => { selectedQty = Math.max(1, selectedQty - 1); syncQtyUI(); });
      document.getElementById('qtyInc').addEventListener('click', () => {
        const remain = Math.max(0, st.qty - getInCartTotal());
        selectedQty = Math.min(remain, selectedQty + 1);
        syncQtyUI();
      });
    }
    document.getElementById('detailAddCart').addEventListener('click', () => {
      if (selectedQty > 0 && G.addToCart(item, selectedQty, selectedVariant)) {
        const notice = document.getElementById('addedNotice');
        notice.innerHTML = `<span>Added ${selectedQty}× ${esc(item.name)} (${esc(selectedVariant)}).</span><a href="${G.pageHref('pages/cart.html')}" style="font-weight:700;text-decoration:underline;white-space:nowrap">View Cart →</a>`;
        notice.hidden = false;
        syncQtyUI();
      } else if (selectedQty <= 0) {
        G.showToast('Maximum available stock is already in your cart');
      }
    });
    document.getElementById('detailBuyNow').addEventListener('click', () => {
      if (selectedQty > 0) G.addToCart(item, selectedQty, selectedVariant);
      window.location.href = G.pageHref('pages/checkout.html');
    });
    document.getElementById('detailFavBtn').addEventListener('click', (e) => {
      const added = G.toggleFavorite(item.id, item.name);
      e.currentTarget.textContent = added ? 'Saved ♥' : 'Save ♡';
    });
  };

  const renderTrainingPage = (root, data) => {
    const G = window.Granger;
    const levels = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'];
    let activeLevel = getParam('level') || 'All';
    root.innerHTML = `<div class="toolbar"><div class="filter-pills" id="lvlBtns"></div></div><div class="catalog-grid" id="trnGrid"></div>`;
    const draw = () => {
      document.getElementById('lvlBtns').innerHTML = levels.map((l) => `<button type="button" class="filter-btn${l === activeLevel ? ' is-active' : ''}" data-l="${l}">${l}</button>`).join('');
      document.querySelectorAll('#lvlBtns button').forEach((b) => b.addEventListener('click', () => { activeLevel = b.dataset.l; draw(); }));
      const items = data.training.filter((t) => activeLevel === 'All' || t.level === activeLevel);
      document.getElementById('trnGrid').innerHTML = items.map((t) => `<article class="catalog-card">
        <div class="catalog-media"><img src="${G.resolveAsset(t.image)}" alt="${t.title}" loading="lazy" /><span class="catalog-tag">${t.level}</span></div>
        <div class="catalog-body">
          <div>
            <div class="catalog-meta"><span>${t.format}</span><span>${t.duration}</span></div>
            <h3 class="catalog-title">${t.title}</h3>
            <p class="catalog-desc">${t.summary}</p>
          </div>
          <div class="catalog-foot"><span class="price-strong">$${t.price}</span><a href="${G.pageHref(`pages/training-detail.html?id=${t.id}`)}" class="btn-orange-sm">Open Program</a></div>
        </div>
      </article>`).join('');
    };
    draw();
  };

  const renderTrainingDetail = (root, data) => {
    const G = window.Granger;
    const item = data.training.find((t) => t.id === getParam('id'));
    if (!item) return renderNotFound(root, 'Training Program Not Found', G.pageHref('pages/training.html'), 'Back to Training');
    root.innerHTML = `<div class="detail-grid">
      <div class="detail-photo"><img src="${G.resolveAsset(item.image)}" alt="${item.title}" /></div>
      <div class="detail-panel">
        <p class="kicker"><span class="kicker-dot"></span>${item.level} · ${item.format} · ${item.duration}</p>
        <h2 class="section-heading" style="margin-top:10px">${item.title}</h2>
        <p style="font-size:14.5px;line-height:1.6;color:var(--ink-muted);margin:14px 0 0">${item.summary}</p>
        <p class="price-strong" style="font-size:32px;margin:18px 0 12px">$${item.price}</p>
        <h4 style="margin:18px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.06em">Included Activities</h4>
        <ul class="bullet-list">${item.activities.map((a) => `<li>${a}</li>`).join('')}</ul>
        <form id="trnRegForm" class="modal-form" style="margin-top:22px" novalidate>
          <input type="text" id="regName" placeholder="Your full name" required />
          <input type="email" id="regEmail" placeholder="you@domain.com" required />
          <p class="form-error" id="regErr" hidden></p>
          <button type="submit" class="btn-black-pill"><span>Enroll (Local Demo)</span><span>→</span></button>
          <p class="local-note">Saved locally in localStorage — no database or server submission.</p>
        </form>
        <div id="regOk" class="modal-success" style="margin-top:16px" hidden><strong>Enrollment saved locally!</strong> View it anytime inside Resources.</div>
      </div>
    </div>`;
    document.getElementById('trnRegForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const err = document.getElementById('regErr');
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        err.textContent = 'Please enter a valid name and email address.';
        err.hidden = false;
        return;
      }
      err.hidden = true;
      G.saveRegistration({ type: 'Training', name, email, detail: item.title });
      e.target.hidden = true;
      document.getElementById('regOk').hidden = false;
      G.showToast('Training demo enrollment saved locally');
    });
  };

  const renderEventsPage = (root, data) => {
    const G = window.Granger;
    const cats = ['All', ...new Set(data.events.map((e) => e.category))];
    let activeCat = getParam('category') || 'All';
    root.innerHTML = `<div class="toolbar"><div class="filter-pills" id="evCats"></div></div><div class="catalog-grid" id="evGrid"></div>`;
    const draw = () => {
      document.getElementById('evCats').innerHTML = cats.map((c) => `<button type="button" class="filter-btn${c === activeCat ? ' is-active' : ''}" data-c="${c}">${c}</button>`).join('');
      document.querySelectorAll('#evCats button').forEach((b) => b.addEventListener('click', () => { activeCat = b.dataset.c; draw(); }));
      const items = data.events.filter((ev) => activeCat === 'All' || ev.category === activeCat);
      document.getElementById('evGrid').innerHTML = items.map((ev) => `<article class="catalog-card">
        <div class="catalog-media"><img src="${G.resolveAsset(ev.image)}" alt="${ev.title}" loading="lazy" /><span class="catalog-tag">${ev.category}</span></div>
        <div class="catalog-body">
          <div>
            <div class="catalog-meta"><span>${ev.date}</span><span>${ev.location}</span></div>
            <h3 class="catalog-title">${ev.title}</h3>
            <p class="catalog-desc">${ev.summary}</p>
          </div>
          <div class="catalog-foot">
            <span style="font-size:11px;color:var(--ink-muted)">${ev.tags[0]}</span>
            <a href="${G.pageHref(`pages/event-detail.html?id=${ev.id}`)}" class="btn-orange-sm">View Event</a>
          </div>
        </div>
      </article>`).join('');
    };
    draw();
  };

  const renderEventDetail = (root, data) => {
    const G = window.Granger;
    const ev = data.events.find((x) => x.id === getParam('id'));
    if (!ev) return renderNotFound(root, 'Event Not Found', G.pageHref('pages/events.html'), 'Back to Events');
    const related = data.events.filter((x) => x.id !== ev.id).slice(0, 3);
    root.innerHTML = `<div class="detail-grid">
      <div class="detail-photo"><img src="${G.resolveAsset(ev.image)}" alt="${ev.title}" /></div>
      <div class="detail-panel">
        <p class="kicker"><span class="kicker-dot"></span>${ev.category} · ${ev.date}</p>
        <h2 class="section-heading" style="margin-top:10px">${ev.title}</h2>
        <p style="font-size:13px;font-weight:600;margin:8px 0 0">${ev.location}</p>
        <p style="font-size:14.5px;line-height:1.6;color:var(--ink-muted);margin:14px 0 0">${ev.summary}</p>
        <h4 style="margin:20px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.06em">Schedule</h4>
        <ul class="bullet-list">${ev.schedule.map((s) => `<li>${s}</li>`).join('')}</ul>
        <h4 style="margin:20px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.06em">Requirements</h4>
        <ul class="bullet-list">${ev.requirements.map((r) => `<li>${r}</li>`).join('')}</ul>
        <form id="evRegForm" class="modal-form" style="margin-top:22px" novalidate>
          <input type="text" id="evName" placeholder="Participant name" required />
          <input type="email" id="evEmail" placeholder="you@domain.com" required />
          <p class="form-error" id="evErr" hidden></p>
          <button type="submit" class="btn-black-pill"><span>Register Locally</span><span>→</span></button>
          <p class="local-note">Local demonstration registration saved in localStorage only.</p>
        </form>
        <div id="evOk" class="modal-success" style="margin-top:16px" hidden><strong>Registration saved!</strong> Your spot note is stored in this browser.</div>
      </div>
    </div>
    <h3 class="section-heading" style="margin:56px 0 24px;font-size:28px">More Upcoming Events</h3>
    <div class="catalog-grid">${related.map((r) => `<article class="catalog-card"><div class="catalog-media"><img src="${G.resolveAsset(r.image)}" alt="${r.title}" loading="lazy" /></div><div class="catalog-body"><div><div class="catalog-meta"><span>${r.date}</span></div><h4 class="catalog-title">${r.title}</h4></div><div class="catalog-foot"><span>${r.category}</span><a href="${G.pageHref(`pages/event-detail.html?id=${r.id}`)}" class="btn-orange-sm">Open</a></div></div></article>`).join('')}</div>`;
    document.getElementById('evRegForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('evName').value.trim();
      const email = document.getElementById('evEmail').value.trim();
      const err = document.getElementById('evErr');
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        err.textContent = 'Please enter a valid name and email address.';
        err.hidden = false;
        return;
      }
      err.hidden = true;
      G.saveRegistration({ type: 'Event', name, email, detail: ev.title });
      e.target.hidden = true;
      document.getElementById('evOk').hidden = false;
      G.showToast('Event registration saved locally');
    });
  };

  const renderTeamPage = (root, data) => {
    const G = window.Granger;
    const cats = ['All', ...new Set(data.team.map((m) => m.category))];
    let activeCat = 'All';
    root.innerHTML = `<div class="toolbar"><div class="filter-pills" id="teamCats"></div></div><div class="catalog-grid" id="teamGrid"></div>`;
    const draw = () => {
      document.getElementById('teamCats').innerHTML = cats.map((c) => `<button type="button" class="filter-btn${c === activeCat ? ' is-active' : ''}" data-c="${c}">${c}</button>`).join('');
      document.querySelectorAll('#teamCats button').forEach((b) => b.addEventListener('click', () => { activeCat = b.dataset.c; draw(); }));
      const list = data.team.filter((m) => activeCat === 'All' || m.category === activeCat);
      document.getElementById('teamGrid').innerHTML = list.map((m) => `<article class="catalog-card">
        <div class="catalog-media"><img src="${G.resolveAsset(m.image)}" alt="${m.name}" loading="lazy" /><span class="catalog-tag">${m.category}</span></div>
        <div class="catalog-body">
          <div>
            <div class="catalog-meta"><span>${m.location}</span><span>${m.experience}</span></div>
            <h3 class="catalog-title">${m.name}</h3>
            <p class="catalog-desc"><strong>${m.role}</strong> — ${m.specialty}</p>
          </div>
          <div class="catalog-foot"><span style="font-size:11px;color:var(--ink-muted)">Profile</span><a href="${G.pageHref(`pages/team-detail.html?id=${m.id}`)}" class="btn-orange-sm">View Bio</a></div>
        </div>
      </article>`).join('');
    };
    draw();
  };

  const renderTeamDetail = (root, data) => {
    const G = window.Granger;
    const m = data.team.find((x) => x.id === getParam('id'));
    if (!m) return renderNotFound(root, 'Team Member Not Found', G.pageHref('pages/team.html'), 'Back to Team');
    root.innerHTML = `<div class="detail-grid">
      <div class="detail-photo"><img src="${G.resolveAsset(m.image)}" alt="${m.name}" /></div>
      <div class="detail-panel">
        <p class="kicker"><span class="kicker-dot"></span>${m.category} · ${m.location}</p>
        <h2 class="section-heading" style="margin-top:10px">${m.name}</h2>
        <p style="font-size:15px;font-weight:600;margin:8px 0 0">${m.role} — ${m.experience}</p>
        <p style="font-size:14.5px;line-height:1.6;color:var(--ink-muted);margin:16px 0 0">${m.bio}</p>
        <h4 style="margin:22px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.06em">Career Highlights</h4>
        <ul class="bullet-list">${m.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
        <div style="margin-top:26px;display:flex;gap:10px;flex-wrap:wrap">
          <a href="${G.pageHref('pages/training-detail.html?id=single-session')}" class="btn-orange-sm" style="padding:12px 22px">Book Session with ${m.name.split(' ')[0]}</a>
          <a href="${G.pageHref('pages/team.html')}" class="btn-outline-sm" style="padding:12px 22px">All Team</a>
        </div>
      </div>
    </div>`;
  };

  const renderActivityPage = (root, data) => {
    let tab = getParam('tab') || 'activity';
    if (!data.activity[tab]) tab = 'activity';
    root.innerHTML = `<div class="toolbar"><div class="filter-pills" id="actTabs"></div></div><div id="actView"></div>`;
    const draw = () => {
      const m = data.activity[tab];
      document.getElementById('actTabs').innerHTML = Object.entries(data.activity).map(([k, v]) => `<button type="button" class="filter-btn${k === tab ? ' is-active' : ''}" data-t="${k}">${v.title}</button>`).join('');
      document.querySelectorAll('#actTabs button').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; draw(); }));
      document.getElementById('actView').innerHTML = `<div class="detail-grid">
        <div class="detail-panel">
          <div class="dash-header"><span class="dash-title">${m.title}</span><span class="dash-badge">${m.badge}</span></div>
          <div class="dash-primary-metric"><strong>${m.value}</strong><span>${m.unit}</span></div>
          <p class="dash-sub">${m.sub}</p>
          <svg viewBox="0 0 320 90" class="dash-chart" style="height:140px" preserveAspectRatio="none">
            <line x1="0" y1="22" x2="320" y2="22" stroke="#E8EAF0" stroke-dasharray="3 4" />
            <line x1="0" y1="50" x2="320" y2="50" stroke="#E8EAF0" stroke-dasharray="3 4" />
            <path d="${m.path} L320 90 L0 90 Z" fill="rgba(255,77,11,0.14)" />
            <path d="${m.path}" fill="none" stroke="#FF4D0B" stroke-width="2.5" stroke-linecap="round" />
            ${m.dots.map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${i === 1 ? 5 : 4}" fill="${i === 1 ? '#FF4D0B' : '#FFF'}" stroke="${i === 1 ? '#FFF' : '#FF4D0B'}" stroke-width="2" />`).join('')}
          </svg>
          <div class="dash-stats-row">${m.stats.map((s) => `<div class="dash-stat"><span><i class="dot orange"></i>${s.label}</span><strong>${s.value}</strong> <small>${s.unit}</small></div>`).join('')}</div>
        </div>
        <div class="detail-panel">
          <p class="kicker"><span class="kicker-dot"></span>Badminton Insights</p>
          <h3 style="font-family:var(--font-display);font-size:26px;margin:10px 0">${m.title} Breakdown</h3>
          <p style="font-size:14px;line-height:1.6;color:var(--ink-muted)">${m.description}</p>
          <ul class="bullet-list">${m.tips.map((tip) => `<li>${tip}</li>`).join('')}</ul>
        </div>
      </div>`;
    };
    draw();
  };

  const renderTestimonialsPage = (root, data) => {
    root.innerHTML = `<div class="catalog-grid">${data.testimonials.map((r) => `<article class="info-card">
      <div class="review-stars" style="margin:0 0 12px"><span class="stars-row">★★★★★</span><strong>${r.rating}</strong></div>
      <blockquote style="margin:0;font-size:16px;line-height:1.55">${r.quote}</blockquote>
      <div style="margin-top:20px;padding-top:14px;border-top:1px solid var(--border)">
        <strong style="display:block;font-family:var(--font-display);font-size:17px">${r.author}</strong>
        <small style="color:var(--ink-muted)">${r.role} · ${r.program}</small>
      </div>
    </article>`).join('')}</div>`;
  };

  const renderResourcesPage = (root, data) => {
    const G = window.Granger;
    const esc = G.escapeHtml;
    const regs = G.getRegistrations ? G.getRegistrations() : [];
    const orders = G.getOrders();
    const favIds = G.getFavorites();
    const favItems = G.getProducts(data.products).filter((p) => favIds.includes(p.id));
    root.innerHTML = `<div class="toolbar" style="margin-bottom:24px">
      <div class="filter-pills">
        <a href="${G.pageHref('pages/cart.html')}" class="btn-outline-sm">Open Cart</a>
        <a href="${G.pageHref('pages/orders.html')}" class="btn-outline-sm">My Orders (${orders.length})</a>
        <a href="${G.pageHref('pages/product.html')}" class="btn-orange-sm">Browse Products →</a>
      </div>
    </div>
    <div class="catalog-grid">${data.resources.map((res) => `<article class="info-card" id="${esc(res.id)}">
      <p class="kicker"><span class="kicker-dot"></span>${esc(res.category)} · ${esc(res.readTime)}</p>
      <h3>${esc(res.title)}</h3>
      <p>${esc(res.summary)}</p>
      <ul class="bullet-list">${res.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
    </article>`).join('')}</div>
    <div class="detail-grid" style="margin-top:36px">
      <div class="detail-panel">
        <p class="kicker"><span class="kicker-dot"></span>Saved Locally</p>
        <h3 style="font-family:var(--font-display);font-size:22px;margin:10px 0 14px">Favorite Equipment (${favItems.length})</h3>
        <ul class="saved-list">${favItems.length ? favItems.map((i) => `<li><a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(i.id)}`)}"><strong>${esc(i.name)}</strong> — ${G.money(i.price)}</a></li>`).join('') : '<li><span>No saved equipment yet.</span></li>'}</ul>
      </div>
      <div class="detail-panel">
        <p class="kicker"><span class="kicker-dot"></span>LocalStorage Log</p>
        <h3 style="font-family:var(--font-display);font-size:22px;margin:10px 0 14px">Registrations &amp; Inquiries (${regs.length})</h3>
        <ul class="saved-list">${regs.length ? regs.map((r) => `<li><span><strong>${esc(r.type)}:</strong> ${esc(r.name)} — ${esc(r.detail)}</span><small>${esc(r.createdAt || '')}</small></li>`).join('') : '<li><span>No local submissions yet.</span></li>'}</ul>
      </div>
    </div>`;
  };

  const renderContactPage = (root) => {
    const G = window.Granger;
    root.innerHTML = `<section class="contact-surface">
      <div class="contact-split">
        <div class="contact-left">
          <div>
            <h1 class="contact-title">Talk to our<br />support team</h1>
            <p class="contact-sub">Feel free to reach out for help with your order, coaching sessions, or any questions you may have regarding your purchase.</p>
          </div>
          <div class="contact-info-list">
            <a href="mailto:hello@zmash.com" class="contact-info-item">
              <span class="contact-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              </span>
              <span>hello@zmash.com</span>
            </a>
            <div class="contact-info-item">
              <span class="contact-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              </span>
              <span>San Diego, California &amp; Jakarta, Indonesia</span>
            </div>
            <a href="tel:+16195550194" class="contact-info-item">
              <span class="contact-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.81.32 1.6.59 2.36a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.76.27 1.55.47 2.36.59A2 2 0 0 1 22 16.92Z"/></svg>
              </span>
              <span>+1 (619) 555-0194</span>
            </a>
          </div>
        </div>
        <div class="contact-form-card">
          <form id="contactPageForm" class="contact-form-stack" novalidate>
            <label class="contact-field">Full Name<input type="text" id="cName" placeholder="Enter Your Full Name" required /></label>
            <label class="contact-field">Email Address<input type="email" id="cEmail" placeholder="Enter Your Email Address" required /></label>
            <label class="contact-field">Phone Number<input type="tel" id="cPhone" placeholder="Enter Your Phone Number" /></label>
            <label class="contact-field">Message<textarea id="cMsg" placeholder="Write Your Message Here" required></textarea></label>
            <p class="form-error" id="cErr" hidden></p>
            <div>
              <button type="submit" class="contact-send-btn"><span>Send Message</span><span>→</span></button>
            </div>
          </form>
          <div id="cOk" hidden style="padding:24px 0">
            <h3 style="margin:0 0 8px;font-family:var(--font-display);font-size:24px;font-weight:500">Message saved locally</h3>
            <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:var(--ink-muted)">No backend server is connected, so your inquiry is stored in this browser. View it under <a href="${G.pageHref('pages/resources.html')}" style="text-decoration:underline;font-weight:600;color:var(--ink)">Resources</a>.</p>
            <button type="button" id="cAgainBtn" class="contact-send-btn">Send Another Message</button>
          </div>
        </div>
      </div>
    </section>`;
    const form = document.getElementById('contactPageForm');
    const okBox = document.getElementById('cOk');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cName').value.trim();
      const email = document.getElementById('cEmail').value.trim();
      const phone = document.getElementById('cPhone').value.trim();
      const msg = document.getElementById('cMsg').value.trim();
      const err = document.getElementById('cErr');
      if (name.length < 2) { err.textContent = 'Please enter your full name.'; err.hidden = false; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; return; }
      if (phone && (!/^[0-9+\-\s().]+$/.test(phone) || phone.replace(/\D/g, '').length < 7)) {
        err.textContent = 'Please enter a valid phone number (at least 7 digits).';
        err.hidden = false;
        return;
      }
      if (msg.length < 5) { err.textContent = 'Please write a brief message.'; err.hidden = false; return; }
      err.hidden = true;
      G.saveRegistration({ type: 'Contact', name, email, detail: phone ? `${phone} — ${msg}` : msg });
      form.hidden = true;
      okBox.hidden = false;
      G.showToast('Message saved locally');
    });
    document.getElementById('cAgainBtn')?.addEventListener('click', () => {
      form.reset();
      form.hidden = false;
      okBox.hidden = true;
    });
  };

  const init = async () => {
    const root = document.getElementById('pageRoot');
    if (!root) return;
    const data = await window.Granger.loadAllData();
    const view = document.body.dataset.page;
    const E = window.GrangerEcom || {};
    const map = {
      product: renderProductsPage,
      'product-detail': renderProductDetail,
      cart: E.renderCartPage,
      checkout: E.renderCheckoutPage,
      'order-confirmation': E.renderOrderConfirmation,
      orders: E.renderOrdersPage,
      training: renderTrainingPage,
      'training-detail': renderTrainingDetail,
      events: renderEventsPage,
      'event-detail': renderEventDetail,
      team: renderTeamPage,
      'team-detail': renderTeamDetail,
      activity: renderActivityPage,
      testimonials: renderTestimonialsPage,
      resources: renderResourcesPage,
      contact: renderContactPage
    };
    if (map[view]) map[view](root, data);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
