/* ZMASH — Homepage Interactive Wiring (links every control to its real destination) */
(() => {
  'use strict';

  const initHome = async () => {
    const G = window.Granger;
    const data = await G.loadAllData();
    const programs = data.training.slice(0, 4);
    const events = data.events.slice(0, 5);
    const reviews = data.testimonials;
    const metrics = data.activity;

    // Benefit Accordion (with localStorage persistence)
    const accItems = document.querySelectorAll('#benefitAccordion .accordion-item');
    const savedAcc = localStorage.getItem('granger_accordion') || 'connections';
    const setAcc = (key) => {
      accItems.forEach((item) => {
        const match = item.dataset.acc === key;
        item.classList.toggle('is-open', match);
        item.querySelector('.accordion-trigger')?.setAttribute('aria-expanded', String(match));
        const icon = item.querySelector('.accordion-icon');
        if (icon) icon.textContent = match ? '−' : '+';
      });
      try { localStorage.setItem('granger_accordion', key || 'none'); } catch {}
    };
    if (savedAcc !== 'connections') setAcc(savedAcc === 'none' ? '' : savedAcc);
    accItems.forEach((item) => {
      item.querySelector('.accordion-trigger')?.addEventListener('click', () => {
        setAcc(item.classList.contains('is-open') ? '' : item.dataset.acc);
      });
    });

    // Program Carousel linking directly to training-detail.html?id=...
    let pIdx = 0;
    const renderProgram = () => {
      const p = programs[pIdx];
      if (!p) return;
      document.getElementById('programIndex').textContent = `0${pIdx + 1}`;
      document.getElementById('programLabel').textContent = `${p.level}\n${p.format}`;
      document.getElementById('programDarkCopy').textContent = p.summary;
      document.getElementById('programVenue').textContent = p.venue;
      document.getElementById('programMembersTop').textContent = `$${p.price}`;
      document.getElementById('programMembersInline').textContent = p.members;
      document.getElementById('programTitle').textContent = p.shortTitle;
      const img = document.getElementById('programPhoto');
      if (img) { img.src = G.resolveAsset(p.image); img.alt = p.title; }
      const link = document.getElementById('programDetailLink');
      if (link) link.href = G.pageHref(`pages/training-detail.html?id=${p.id}`);
    };
    document.getElementById('programNext')?.addEventListener('click', () => { pIdx = (pIdx + 1) % programs.length; renderProgram(); });
    document.getElementById('programPrev')?.addEventListener('click', () => { pIdx = (pIdx - 1 + programs.length) % programs.length; renderProgram(); });
    renderProgram();

    // Activity Tracking Dashboard Switcher
    const metricBtns = document.querySelectorAll('.feature-icon-btn');
    const applyMetric = (key) => {
      const m = metrics[key] || metrics.activity;
      if (!m) return;
      metricBtns.forEach((b) => {
        const active = b.dataset.metric === key;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.getElementById('metricTitle').textContent = m.title;
      document.getElementById('metricBadge').textContent = m.badge;
      document.getElementById('metricPrimaryValue').textContent = m.value;
      document.getElementById('metricPrimaryUnit').textContent = m.unit;
      document.getElementById('metricSub').textContent = m.sub;
      m.stats.forEach((s, i) => {
        document.getElementById(`subLabel${i + 1}`).textContent = s.label;
        document.getElementById(`subVal${i + 1}`).textContent = s.value;
        document.getElementById(`subUnit${i + 1}`).textContent = s.unit;
      });
      document.getElementById('chartStroke').setAttribute('d', m.path);
      document.getElementById('chartFill').setAttribute('d', `${m.path} L320 90 L0 90 Z`);
      m.dots.forEach(([cx, cy], i) => {
        const d = document.getElementById(`chartDot${i + 1}`);
        d?.setAttribute('cx', String(cx));
        d?.setAttribute('cy', String(cy));
      });
      const link = document.getElementById('activityCardLink');
      if (link) link.href = G.pageHref(`pages/activity.html?tab=${key}`);
      try { localStorage.setItem('granger_metric', key); } catch {}
    };
    metricBtns.forEach((b) => b.addEventListener('click', () => applyMetric(b.dataset.metric)));
    applyMetric(localStorage.getItem('granger_metric') || 'activity');

    // Current Events (highlight swaps photo; arrow opens real event-detail.html?id=...)
    let activeEv = Number(sessionStorage.getItem('granger_active_event')) || 1;
    if (activeEv >= events.length) activeEv = 0;
    const eventsList = document.getElementById('eventsList');
    const renderEvents = () => {
      if (!eventsList) return;
      eventsList.innerHTML = '';
      events.forEach((ev, idx) => {
        const row = document.createElement('div');
        row.className = `event-row${idx === activeEv ? ' is-active' : ''}`;
        row.setAttribute('role', 'listitem');
        row.style.cursor = 'pointer';
        row.innerHTML = `<div>
          <span class="event-row-title">${ev.title}</span>
          <span class="event-row-meta">${ev.date} · ${ev.location}</span>
          <span class="event-row-tags">${ev.tags.map((t) => `<span class="event-pill">${t}</span>`).join('')}</span>
        </div>
        <a href="${G.pageHref(`pages/event-detail.html?id=${ev.id}`)}" class="event-row-arrow" aria-label="Open ${ev.title} details">↗</a>`;
        row.addEventListener('click', (e) => {
          if (e.target.closest('a')) return;
          activeEv = idx;
          try { sessionStorage.setItem('granger_active_event', String(idx)); } catch {}
          renderEvents();
        });
        eventsList.appendChild(row);
      });
      const cur = events[activeEv];
      const floatingLink = document.getElementById('floatingEventLink');
      if (floatingLink && cur) {
        const img = floatingLink.querySelector('img');
        if (img) { img.src = G.resolveAsset(cur.image); img.alt = cur.title; }
        floatingLink.style.transform = `translateY(-50%) rotate(${cur.tilt || '-5deg'})`;
        floatingLink.href = G.pageHref(`pages/event-detail.html?id=${cur.id}`);
      }
    };
    renderEvents();

    // Testimonials Carousel
    let rIdx = 0;
    const renderReview = () => {
      const r = reviews[rIdx];
      if (!r) return;
      document.getElementById('reviewIndex').textContent = r.index;
      document.getElementById('reviewQuote').textContent = r.quote;
      document.getElementById('reviewRating').textContent = r.rating;
      document.getElementById('reviewAuthor').textContent = r.author;
      document.getElementById('reviewRole').textContent = r.role;
    };
    document.getElementById('reviewNext')?.addEventListener('click', () => { rIdx = (rIdx + 1) % reviews.length; renderReview(); });
    document.getElementById('reviewPrev')?.addEventListener('click', () => { rIdx = (rIdx - 1 + reviews.length) % reviews.length; renderReview(); });
    renderReview();

    // Horizontal Product Showcase + Category Filter + Recommended Products
    const prodTrack = document.getElementById('homeProductTrack');
    const prodFilters = document.getElementById('homeProductFilters');
    const prodCountEl = document.getElementById('homeProductCount');
    const prodMoreLink = document.getElementById('homeProductMoreLink');
    const recGrid = document.getElementById('homeRecommendedGrid');
    let activeCat = 'All';

    const renderProductShowcase = () => {
      if (!prodTrack) return;
      const catalog = G.getProducts(data.products);
      const favs = new Set(G.getFavorites());
      const items = activeCat === 'All' ? catalog : catalog.filter((p) => p.category === activeCat);
      if (prodCountEl) prodCountEl.textContent = `Swipe or use arrows · ${items.length} items`;
      if (prodMoreLink) {
        prodMoreLink.href = activeCat === 'All'
          ? G.pageHref('pages/product.html')
          : G.pageHref(`pages/product.html?category=${encodeURIComponent(activeCat)}`);
      }
      prodTrack.innerHTML = items.map((p) => {
        const st = G.stockInfo(p.stock);
        const saved = favs.has(p.id);
        return `<article class="product-carousel-card">
          <div class="catalog-media">
            <a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}">
              <img src="${G.resolveAsset(p.image)}" alt="${G.escapeHtml(p.name)}" loading="lazy" />
            </a>
            <span class="catalog-tag">${G.escapeHtml(p.tag || p.category)}</span>
            <button type="button" class="fav-toggle${saved ? ' is-saved' : ''}" data-fav-id="${G.escapeHtml(p.id)}" data-fav-name="${G.escapeHtml(p.name)}" aria-label="Save ${G.escapeHtml(p.name)}">${saved ? '★' : '☆'}</button>
          </div>
          <div class="catalog-body">
            <div>
              <div class="catalog-meta">
                <span class="sku-label">${G.escapeHtml(p.sku || '')}</span>
                <span class="stock-pill ${st.cls}">${G.escapeHtml(st.label)}</span>
              </div>
              <h3 class="catalog-title" style="font-size:19px"><a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}">${G.escapeHtml(p.name)}</a></h3>
              <p class="catalog-desc">${G.escapeHtml(p.summary)}</p>
            </div>
            <div class="catalog-foot">
              <span class="price-strong">${G.money(p.price)}</span>
              <div style="display:flex;gap:6px">
                <a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}" class="btn-outline-sm" style="padding:8px 12px;font-size:11px">Details</a>
                <button type="button" class="btn-orange-sm" style="padding:8px 13px;font-size:11px" data-add-id="${G.escapeHtml(p.id)}" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Sold' : '+ Add'}</button>
              </div>
            </div>
          </div>
        </article>`;
      }).join('');

      prodTrack.querySelectorAll('[data-add-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = G.getProductById(btn.dataset.addId, catalog);
          if (item) G.addToCart(item, 1);
        });
      });
      prodTrack.querySelectorAll('[data-fav-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const isSaved = G.toggleFavorite(btn.dataset.favId, btn.dataset.favName);
          btn.classList.toggle('is-saved', isSaved);
          btn.textContent = isSaved ? '★' : '☆';
        });
      });
    };

    if (prodFilters) {
      const cats = ['All', ...G.getCategories(data.categories)];
      prodFilters.innerHTML = cats.map((c) => `<button type="button" class="filter-btn${c === 'All' ? ' is-active' : ''}" data-cat="${G.escapeHtml(c)}">${G.escapeHtml(c)}</button>`).join('');
      prodFilters.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          prodFilters.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
          renderProductShowcase();
          prodTrack?.scrollTo({ left: 0, behavior: 'smooth' });
        });
      });
    }
    document.getElementById('prodScrollPrev')?.addEventListener('click', () => {
      prodTrack?.scrollBy({ left: -Math.max(300, Math.round(prodTrack.clientWidth * 0.72)), behavior: 'smooth' });
    });
    document.getElementById('prodScrollNext')?.addEventListener('click', () => {
      prodTrack?.scrollBy({ left: Math.max(300, Math.round(prodTrack.clientWidth * 0.72)), behavior: 'smooth' });
    });
    renderProductShowcase();

    if (recGrid) {
      const catalog = G.getProducts(data.products);
      const ordered = [
        ...catalog.filter((p) => p.featured && p.stock > 0),
        ...catalog.filter((p) => !p.featured && p.stock > 0),
      ];
      const picks = [];
      const seen = new Set();
      for (const p of ordered) {
        if (picks.length >= 4) break;
        if (!seen.has(p.category)) { picks.push(p); seen.add(p.category); }
      }
      for (const p of ordered) {
        if (picks.length >= 4) break;
        if (!picks.some((x) => x.id === p.id)) picks.push(p);
      }
      recGrid.innerHTML = picks.map((p) => {
        const st = G.stockInfo(p.stock);
        return `<article class="rec-card">
          <a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}" class="rec-card-media">
            <img src="${G.resolveAsset(p.image)}" alt="${G.escapeHtml(p.name)}" loading="lazy" />
            <span class="rec-badge">Recommended · ${G.escapeHtml(p.category)}</span>
          </a>
          <div class="rec-card-body">
            <div>
              <div class="catalog-meta" style="margin-bottom:4px">
                <span class="sku-label">${G.escapeHtml(p.sku || '')}</span>
                <span class="stock-pill ${st.cls}">${G.escapeHtml(st.label)}</span>
              </div>
              <a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`)}" style="font-family:var(--font-display);font-size:16px;font-weight:500;display:block;line-height:1.3">${G.escapeHtml(p.name)}</a>
            </div>
            <div class="catalog-foot" style="padding-top:10px">
              <span class="price-strong" style="font-size:18px">${G.money(p.price)}</span>
              <button type="button" class="btn-orange-sm" style="padding:7px 13px;font-size:11px;background:#050505" data-rec-add="${G.escapeHtml(p.id)}" ${p.stock <= 0 ? 'disabled' : ''}>+ Cart</button>
            </div>
          </div>
        </article>`;
      }).join('');
      recGrid.querySelectorAll('[data-rec-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = G.getProductById(btn.dataset.recAdd, catalog);
          if (item) G.addToCart(item, 1);
        });
      });
    }

    // Coaches & Team Section (inline on Home, no separate page navigation)
    const teamGrid = document.getElementById('homeTeamGrid');
    if (teamGrid && Array.isArray(data.team)) {
      teamGrid.innerHTML = data.team.map((m) => `<article class="home-team-card">
        <div class="catalog-media" style="aspect-ratio:4/3.6">
          <img src="${G.resolveAsset(m.image)}" alt="${G.escapeHtml(m.name)}" loading="lazy" />
          <span class="catalog-tag">${G.escapeHtml(m.category)}</span>
        </div>
        <div class="catalog-body" style="gap:12px">
          <div>
            <p class="catalog-meta" style="margin:0 0 6px"><span>${G.escapeHtml(m.location)} · ${G.escapeHtml(m.experience)}</span></p>
            <h3 class="catalog-title" style="font-size:20px">${G.escapeHtml(m.name)}</h3>
            <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#149EB8">${G.escapeHtml(m.role)}</p>
            <p class="catalog-desc">${G.escapeHtml(m.bio || m.specialty)}</p>
          </div>
          <ul style="margin:auto 0 0;padding:12px 0 0 16px;border-top:1px solid var(--border);font-size:11.5px;line-height:1.5;color:var(--ink-muted)">
            ${(m.highlights || []).map((h) => `<li>${G.escapeHtml(h)}</li>`).join('')}
          </ul>
        </div>
      </article>`).join('');
    }

    // Scroll-spy highlight for in-page navigation links (clears at top / logo click)
    const sectionIds = ['training', 'product-showcase', 'events', 'team', 'about'];
    const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
    let lockUntil = 0;
    let rafId = 0;
    const setActive = (id) => {
      navLinks.forEach((a) => a.classList.toggle('is-current', Boolean(id) && a.getAttribute('href') === `#${id}`));
    };
    const updateActive = () => {
      rafId = 0;
      if (Date.now() < lockUntil) return;
      if (window.scrollY < 260) {
        setActive('');
        return;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActive('about');
        return;
      }
      const anchorY = Math.min(240, window.innerHeight * 0.34);
      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= anchorY) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActive);
    };
    navLinks.forEach((a) => {
      a.addEventListener('click', () => {
        const id = (a.getAttribute('href') || '').slice(1);
        lockUntil = Date.now() + 900;
        setActive(id);
      });
    });
    document.querySelectorAll('.brand-logo').forEach((logo) => {
      logo.addEventListener('click', () => {
        lockUntil = Date.now() + 900;
        setActive('');
      });
    });
    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHome);
  else initHome();
})();

