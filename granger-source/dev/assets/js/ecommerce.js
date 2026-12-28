/* ZMASH — Cart, Checkout, Order Confirmation & Local Order History (LocalStorage) */
(() => {
  'use strict';

  const getParam = (k) => new URLSearchParams(window.location.search).get(k);

  const paymentBadgeClass = (s) => {
    const v = String(s || '').toLowerCase();
    if (v.includes('cancel') || v.includes('refund')) return 'sim-refunded';
    if (v.includes('confirmed') || v.includes('paid') || v.includes('no payment')) return 'sim-paid';
    return 'sim-pending';
  };
  const orderBadgeClass = (s) => {
    const v = String(s || '').toLowerCase();
    if (v === 'delivered') return 'delivered';
    if (v === 'shipped') return 'shipped';
    if (v === 'packed') return 'packed';
    if (v === 'cancelled') return 'cancelled';
    return 'processing';
  };

  /* ───── 1. FULL SHOPPING CART PAGE ───── */
  const renderCartPage = (root) => {
    const G = window.Granger;
    const esc = G.escapeHtml;
    let promoFeedback = null;

    const draw = () => {
      const cart = G.getCart();
      const catalog = G.getProducts();
      if (!cart.length) {
        root.innerHTML = `<div class="empty-state">
          <p class="kicker" style="justify-content:center;margin-bottom:10px"><span class="kicker-dot"></span>Empty Cart</p>
          <h3>Your shopping cart is empty.</h3>
          <p>Add carbon badminton rackets, goose-feather shuttlecocks, court shoes, or accessories to start your order.</p>
          <a href="${G.pageHref('pages/product.html')}" class="btn-orange-sm" style="padding:12px 24px">Browse Badminton Products →</a>
        </div>`;
        return;
      }

      const totals = G.getCartTotals('standard');
      const discountedSubtotal = Math.max(0, totals.subtotal - totals.discountAmount);
      const freeShipLeft = Math.max(0, 200 - discountedSubtotal);

      root.innerHTML = `<div class="sim-banner">
        <span>ℹ️</span>
        <div><strong>Local Browser Demo Store:</strong> Cart items, variants, promo codes, and stock limits persist locally inside your browser (<code>localStorage</code>).</div>
      </div>
      <div class="ecom-grid">
        <div class="ecom-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:10px">
            <h3 style="margin:0">Cart Items (${totals.count})</h3>
            <button type="button" id="clearCartBtn" class="btn-danger-sm">Clear Cart</button>
          </div>
          <div id="cartPageRows"></div>
        </div>
        <aside class="ecom-card">
          <h3>Order Summary</h3>
          <form id="promoForm" class="promo-box" novalidate>
            <span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-muted)">Demo Promo Code</span>
            <div class="promo-row">
              <input id="promoInput" value="${esc(G.getPromoCode())}" placeholder="ZMASH10 or COURT15" />
              <button type="submit" class="btn-orange-sm" style="background:#050505">Apply</button>
            </div>
            ${totals.discountCode
              ? `<div class="promo-applied"><span>Applied <strong>${esc(totals.discountCode)}</strong> (${esc(totals.discountLabel)})</span><button type="button" id="promoRemoveBtn" class="link-reset" style="color:inherit;text-decoration:underline">Remove</button></div>`
              : (promoFeedback ? `<p style="margin:6px 0 0;font-size:11px;color:${promoFeedback.ok ? '#0a6e82' : '#DC2626'}">${esc(promoFeedback.msg)}</p>` : '<p class="local-note" style="margin:6px 0 0">Demo codes: <code>ZMASH10</code> (10% off), <code>COURT15</code> ($15 off $100+).</p>')}
          </form>
          <div class="summary-line"><span>Subtotal</span><strong>${G.money(totals.subtotal)}</strong></div>
          ${totals.discountAmount > 0 ? `<div class="summary-line" style="color:#0a6e82"><span>Discount (${esc(totals.discountCode)})</span><strong>−${G.money(totals.discountAmount)}</strong></div>` : ''}
          <div class="summary-line"><span>Estimated Shipping (Standard)</span><strong>${totals.shipping === 0 ? 'FREE' : G.money(totals.shipping)}</strong></div>
          ${freeShipLeft > 0
            ? `<p class="local-note" style="margin:4px 0 8px">Add <strong>${G.money(freeShipLeft)}</strong> more to qualify for free standard shipping.</p>`
            : `<p class="local-note" style="margin:4px 0 8px;color:#0a6e82"><strong>Unlocked:</strong> Free standard shipping over $200!</p>`}
          <div class="summary-line total"><span>Total</span><span>${G.money(totals.total)}</span></div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-top:18px">
            <a href="${G.pageHref('pages/checkout.html')}" class="btn-black-pill"><span>Proceed to Checkout</span><span>→</span></a>
            <a href="${G.pageHref('pages/product.html')}" class="btn-outline-sm" style="text-align:center;padding:11px">← Continue Shopping</a>
          </div>
        </aside>
      </div>`;

      const rows = document.getElementById('cartPageRows');
      cart.forEach((item) => {
        const key = G.cartItemKey(item);
        const prod = catalog.find((p) => p.id === item.id);
        const maxStock = prod ? Number(prod.stock || 0) : item.qty;
        const totalForProd = cart.filter((c) => c.id === item.id).reduce((s, c) => s + Number(c.qty), 0);
        const st = G.stockInfo(maxStock);
        const el = document.createElement('div');
        el.className = 'cart-row';
        el.innerHTML = `<img src="${G.resolveAsset(item.image)}" alt="${esc(item.name)}" />
          <div>
            <span class="sku-label">${esc(item.sku || '')}</span>
            <h4 style="margin:2px 0 4px;font-family:var(--font-display);font-size:17px">
              <a href="${G.pageHref(`pages/product-detail.html?id=${encodeURIComponent(item.id)}`)}">${esc(item.name)}</a>
            </h4>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              ${item.variant && item.variant !== 'Standard' ? `<span class="variant-tag">${esc(item.variant)}</span>` : ''}
              <span style="font-size:13px;color:var(--ink-muted)">${G.money(item.price)} each</span>
              <span class="stock-pill ${st.cls}">${st.label}</span>
            </div>
            <div style="margin-top:10px">
              <div class="qty-stepper">
                <button type="button" class="qty-btn" data-dec="${esc(key)}" aria-label="Decrease quantity">−</button>
                <span class="qty-val">${item.qty}</span>
                <button type="button" class="qty-btn" data-inc="${esc(key)}" ${totalForProd >= maxStock ? 'disabled' : ''} aria-label="Increase quantity">+</button>
              </div>
            </div>
          </div>
          <div class="cart-row-right">
            <strong class="price-strong">${G.money(item.price * item.qty)}</strong>
            <button type="button" class="btn-danger-sm" data-rm="${esc(key)}">Remove</button>
          </div>`;
        el.querySelector('[data-dec]').addEventListener('click', () => { G.updateCartQty(key, -1); draw(); });
        el.querySelector('[data-inc]').addEventListener('click', () => { G.updateCartQty(key, 1); draw(); });
        el.querySelector('[data-rm]').addEventListener('click', () => { G.removeFromCart(key); draw(); });
        rows.appendChild(el);
      });

      document.getElementById('promoForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('promoInput').value.trim().toUpperCase();
        const res = G.calcDiscount(totals.subtotal, code);
        if (res.error) { promoFeedback = { ok: false, msg: res.error }; }
        else if (!res.code) { promoFeedback = { ok: false, msg: 'Enter ZMASH10 or COURT15.' }; }
        else { G.setPromoCode(res.code); promoFeedback = { ok: true, msg: `Applied ${res.code}` }; G.showToast(`Promo ${res.code} applied`); }
        draw();
      });
      document.getElementById('promoRemoveBtn')?.addEventListener('click', () => {
        G.setPromoCode('');
        promoFeedback = null;
        G.showToast('Promo code removed');
        draw();
      });
      document.getElementById('clearCartBtn').addEventListener('click', () => {
        G.setCart([]);
        G.setPromoCode('');
        promoFeedback = null;
        G.showToast('Cart cleared');
        draw();
      });
    };
    draw();
  };

  /* ───── 2. CHECKOUT (LOCAL DEMO) PAGE ───── */
  const renderCheckoutPage = (root) => {
    const G = window.Granger;
    const esc = G.escapeHtml;
    const cart = G.getCart();

    if (!cart.length) {
      root.innerHTML = `<div class="empty-state">
        <p class="kicker" style="justify-content:center;margin-bottom:10px"><span class="kicker-dot"></span>No Items</p>
        <h3>Nothing to check out yet.</h3>
        <p>Add badminton products to your cart before proceeding to checkout.</p>
        <a href="${G.pageHref('pages/product.html')}" class="btn-orange-sm" style="padding:12px 24px">Shop Products →</a>
      </div>`;
      return;
    }

    const saved = G.getCustomer();
    let shipId = 'standard';
    let payId = 'card';

    root.innerHTML = `<div class="sim-banner warn">
      <span>⚠️</span>
      <div><strong>Local Demo Only — No Real Payment Charged:</strong> This static storefront has no backend server or payment gateway. Submitting saves a local demo order in <code>localStorage</code> and deducts demo stock. Never enter real card details.</div>
    </div>
    <form id="checkoutForm" class="ecom-grid" novalidate>
      <div>
        <div class="ecom-card">
          <h3>1. Customer Information</h3>
          <div class="form-grid-2">
            <label class="field-label">Full Name *<input class="field-input" id="chkName" value="${esc(saved.fullName)}" placeholder="Alex Rivera" required /></label>
            <label class="field-label">Email Address *<input type="email" class="field-input" id="chkEmail" value="${esc(saved.email)}" placeholder="alex@example.com" required /></label>
          </div>
          <div style="margin-top:14px" class="form-grid-2">
            <label class="field-label">Phone Number *<input class="field-input" id="chkPhone" value="${esc(saved.phone)}" placeholder="+1 555 234 5678" required /></label>
            <label class="field-label">Country *<input class="field-input" id="chkCountry" value="${esc(saved.country || 'United States')}" required /></label>
          </div>
          <label class="checkout-save-toggle">
            <input type="checkbox" id="chkSaveProfile" checked />
            <span>Remember these details in this browser for faster checkout next time</span>
          </label>
        </div>

        <div class="ecom-card">
          <h3>2. Shipping Address</h3>
          <label class="field-label">Street Address *<input class="field-input" id="chkAddress" value="${esc(saved.address)}" placeholder="742 Harbor Court Blvd, Apt 4B" required /></label>
          <div style="margin-top:14px" class="form-grid-2">
            <label class="field-label">City *<input class="field-input" id="chkCity" value="${esc(saved.city)}" placeholder="San Diego" required /></label>
            <label class="field-label">Postal / ZIP Code *<input class="field-input" id="chkPostal" value="${esc(saved.postalCode)}" placeholder="92101" required /></label>
          </div>
          <label class="field-label" style="margin-top:14px">Order Notes (optional)<textarea class="field-textarea" id="chkNotes" placeholder="Preferred string tension, delivery notes..."></textarea></label>
        </div>

        <div class="ecom-card">
          <h3>3. Shipping Method</h3>
          <div class="option-cards" id="shipOptions"></div>
        </div>

        <div class="ecom-card">
          <h3>4. Preferred Payment Method (Demo Only)</h3>
          <p class="local-note" style="margin:0 0 12px">Choose how you would prefer to pay on a live store. <strong>No online payment is processed or charged here.</strong></p>
          <div class="option-cards" id="payOptions"></div>
        </div>
      </div>

      <aside class="ecom-card" style="position:sticky;top:92px">
        <h3>Order Summary</h3>
        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:14px;max-height:290px;overflow-y:auto">
          ${cart.map((i) => `<div style="display:grid;grid-template-columns:54px 1fr auto;gap:10px;align-items:center">
            <img src="${G.resolveAsset(i.image)}" alt="${esc(i.name)}" style="width:54px;height:44px;object-fit:cover;border-radius:10px" />
            <div><strong style="font-size:12.5px;display:block">${esc(i.name)}</strong><small style="color:var(--ink-muted)">${i.variant && i.variant !== 'Standard' ? `${esc(i.variant)} · ` : ''}Qty ${i.qty} × ${G.money(i.price)}</small></div>
            <strong style="font-size:13px">${G.money(i.price * i.qty)}</strong>
          </div>`).join('')}
        </div>
        <div id="chkTotals"></div>
        <p class="form-error" id="chkError" style="margin:12px 0" hidden></p>
        <button type="submit" class="btn-black-pill" style="margin-top:14px"><span>Place Local Demo Order</span><span>→</span></button>
        <a href="${G.pageHref('pages/cart.html')}" class="btn-outline-sm" style="display:block;text-align:center;margin-top:10px;padding:10px">← Edit Cart &amp; Promo Code</a>
      </aside>
    </form>`;

    const drawOptions = () => {
      const subtotal = cart.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
      const disc = G.calcDiscount(subtotal, G.getPromoCode());
      const discountedSubtotal = Math.max(0, subtotal - disc.amount);

      document.getElementById('shipOptions').innerHTML = G.SHIPPING_METHODS.map((m) => {
        const fee = G.calcShipping(discountedSubtotal, m.id);
        const active = m.id === shipId;
        return `<label class="option-card${active ? ' is-selected' : ''}">
          <span style="display:flex;align-items:center"><input type="radio" name="ship" value="${m.id}" ${active ? 'checked' : ''} /><span><strong>${esc(m.label)}</strong><small>${esc(m.desc)}</small></span></span>
          <strong style="font-size:13.5px;white-space:nowrap">${fee === 0 ? 'FREE' : G.money(fee)}</strong>
        </label>`;
      }).join('');
      document.querySelectorAll('input[name="ship"]').forEach((r) => r.addEventListener('change', (e) => {
        shipId = e.target.value;
        drawOptions();
      }));

      document.getElementById('payOptions').innerHTML = G.PAYMENT_METHODS.map((m) => {
        const active = m.id === payId;
        return `<label class="option-card${active ? ' is-selected' : ''}">
          <span style="display:flex;align-items:center"><input type="radio" name="pay" value="${m.id}" ${active ? 'checked' : ''} /><span><strong>${esc(m.label)}</strong><small>${esc(m.desc)}</small></span></span>
        </label>`;
      }).join('');
      document.querySelectorAll('input[name="pay"]').forEach((r) => r.addEventListener('change', (e) => {
        payId = e.target.value;
        drawOptions();
      }));

      const fee = G.calcShipping(discountedSubtotal, shipId);
      document.getElementById('chkTotals').innerHTML = `
        <div class="summary-line"><span>Subtotal (${cart.reduce((s, i) => s + i.qty, 0)} items)</span><strong>${G.money(subtotal)}</strong></div>
        ${disc.amount > 0 ? `<div class="summary-line" style="color:#0a6e82"><span>Discount (${esc(disc.code)})</span><strong>−${G.money(disc.amount)}</strong></div>` : ''}
        <div class="summary-line"><span>Shipping Fee</span><strong>${fee === 0 ? 'FREE' : G.money(fee)}</strong></div>
        <div class="summary-line total"><span>Total</span><span>${G.money(discountedSubtotal + fee)}</span></div>`;
    };
    drawOptions();

    let isSubmitting = false;
    document.getElementById('checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      const err = document.getElementById('chkError');
      const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
      const customer = {
        fullName: document.getElementById('chkName').value.trim(),
        email: document.getElementById('chkEmail').value.trim(),
        phone: document.getElementById('chkPhone').value.trim(),
        country: document.getElementById('chkCountry').value.trim() || 'United States',
        address: document.getElementById('chkAddress').value.trim(),
        city: document.getElementById('chkCity').value.trim(),
        postalCode: document.getElementById('chkPostal').value.trim(),
      };
      const notes = document.getElementById('chkNotes').value.trim();
      const saveToProfile = Boolean(document.getElementById('chkSaveProfile')?.checked);
      const phoneDigits = customer.phone.replace(/\D/g, '');

      if (customer.fullName.length < 2) { err.textContent = 'Please enter your full name.'; err.hidden = false; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; return; }
      if (!/^[0-9+\-\s().]+$/.test(customer.phone) || phoneDigits.length < 7) {
        err.textContent = 'Please enter a valid phone number (at least 7 digits).';
        err.hidden = false;
        return;
      }
      if (customer.address.length < 4 || customer.city.length < 2 || customer.postalCode.length < 3) {
        err.textContent = 'Please complete your shipping street address, city, and postal code.';
        err.hidden = false;
        return;
      }
      err.hidden = true;
      isSubmitting = true;
      if (submitBtn) submitBtn.disabled = true;

      const order = G.createOrder({ customer, shippingMethodId: shipId, paymentMethodId: payId, notes, saveToProfile });
      if (!order) {
        isSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
        return;
      }
      G.showToast(`Demo order ${order.orderId} saved locally!`);
      window.location.href = G.pageHref(`pages/order-confirmation.html?order=${encodeURIComponent(order.orderId)}`);
    });
  };

  /* ───── 3. ORDER CONFIRMATION PAGE ───── */
  const renderOrderConfirmation = (root) => {
    const G = window.Granger;
    const esc = G.escapeHtml;
    const orderId = getParam('order');
    const orders = G.getOrders();
    const order = orderId ? orders.find((o) => o.orderId === orderId) : orders[0];

    if (!order) {
      root.innerHTML = `<div class="empty-state">
        <h3>No Order Found</h3>
        <p>We could not find order <strong>${esc(orderId || '')}</strong> in this browser's local storage.</p>
        <a href="${G.pageHref('pages/orders.html')}" class="btn-orange-sm">View Order History</a>
      </div>`;
      return;
    }

    root.innerHTML = `<div class="receipt-box">
      <div class="sim-banner">
        <span>ℹ️</span>
        <div><strong>Local Demo Record:</strong> This order was stored only inside this browser. No server submission or real payment was processed.</div>
      </div>
      <div class="receipt-head">
        <div>
          <p class="kicker"><span class="kicker-dot"></span>Demo Order Saved Locally</p>
          <h2 style="margin:8px 0 4px;font-family:var(--font-display);font-size:32px">${esc(order.orderId)}</h2>
          <small style="color:var(--ink-muted)">Placed ${esc(order.displayDate)}</small>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span class="status-badge ${paymentBadgeClass(order.paymentStatus)}">${esc(order.paymentStatus)}</span>
          <span class="status-badge ${orderBadgeClass(order.orderStatus)}">${esc(order.orderStatus)}</span>
        </div>
      </div>

      <div class="form-grid-2" style="margin:24px 0">
        <div>
          <p class="kicker" style="margin-bottom:8px">Customer &amp; Shipping</p>
          <p style="margin:0;font-size:13.5px;line-height:1.6">
            <strong>${esc(order.customer?.fullName || 'Guest')}</strong><br />
            ${esc(order.customer?.email || '')} ${order.customer?.phone ? `· ${esc(order.customer.phone)}` : ''}<br />
            ${esc(order.customer?.address || '')}<br />
            ${esc(order.customer?.city || '')}, ${esc(order.customer?.postalCode || '')} · ${esc(order.customer?.country || '')}
          </p>
        </div>
        <div>
          <p class="kicker" style="margin-bottom:8px">Shipping &amp; Payment Preference</p>
          <p style="margin:0;font-size:13.5px;line-height:1.6">
            <strong>Shipping:</strong> ${esc(order.shippingMethod)}<br />
            <strong>Payment Preference:</strong> ${esc(order.paymentMethod)}<br />
            ${order.notes ? `<strong>Notes:</strong> ${esc(order.notes)}` : ''}
          </p>
        </div>
      </div>

      <div class="table-wrap" style="margin:20px 0">
        <table class="data-table" style="min-width:480px">
          <thead><tr><th>Item</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
          <tbody>
            ${(Array.isArray(order.items) ? order.items : []).map((i) => `<tr>
              <td><strong>${esc(i.name)}</strong>${i.variant && i.variant !== 'Standard' ? `<br /><small style="color:var(--ink-muted)">${esc(i.variant)}</small>` : ''}</td>
              <td><span class="sku-label">${esc(i.sku || '—')}</span></td>
              <td>${i.qty}</td>
              <td>${G.money(i.price)}</td>
              <td><strong>${G.money(i.price * i.qty)}</strong></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div style="max-width:340px;margin-left:auto">
        <div class="summary-line"><span>Subtotal</span><strong>${G.money(order.subtotal)}</strong></div>
        ${Number(order.discountAmount || 0) > 0 ? `<div class="summary-line" style="color:#0a6e82"><span>Discount (${esc(order.discountCode || '')})</span><strong>−${G.money(order.discountAmount)}</strong></div>` : ''}
        <div class="summary-line"><span>Shipping Fee</span><strong>${order.shippingFee === 0 ? 'FREE' : G.money(order.shippingFee)}</strong></div>
        <div class="summary-line total"><span>Total</span><span>${G.money(order.total)}</span></div>
      </div>

      <div class="no-print" style="margin-top:26px;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between">
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a href="${G.pageHref('pages/orders.html')}" class="btn-orange-sm" style="padding:11px 20px">View Order History</a>
          <a href="${G.pageHref('pages/product.html')}" class="btn-outline-sm" style="padding:11px 20px">Continue Shopping</a>
        </div>
        <button type="button" class="btn-outline-sm" style="padding:11px 20px" onclick="window.print()">Print Receipt</button>
      </div>
    </div>`;
  };

  /* ───── 4. ORDER HISTORY & ORDER DETAIL PAGE ───── */
  const renderOrdersPage = (root) => {
    const G = window.Granger;
    const esc = G.escapeHtml;
    let selectedId = getParam('order') || '';
    let search = '';

    const renderResults = () => {
      const orders = G.getOrders();
      if (!orders.length) {
        root.innerHTML = `<div class="empty-state">
          <p class="kicker" style="justify-content:center;margin-bottom:10px"><span class="kicker-dot"></span>No Orders Yet</p>
          <h3>Your order history is empty.</h3>
          <p>Once you complete a local demo checkout, your order record and printable receipt appear here in this browser.</p>
          <a href="${G.pageHref('pages/product.html')}" class="btn-orange-sm" style="padding:12px 24px">Shop Badminton Gear →</a>
        </div>`;
        return;
      }

      const q = search.trim().toLowerCase();
      const filtered = q
        ? orders.filter((o) => {
            const c = o.customer || {};
            return `${o.orderId} ${c.fullName || ''} ${c.email || ''}`.toLowerCase().includes(q);
          })
        : orders;
      const active = filtered.find((o) => o.orderId === selectedId) || filtered[0];

      const tbody = document.getElementById('ordTableBody');
      if (tbody) {
        tbody.innerHTML = filtered.length ? filtered.map((o) => `<tr style="${active && active.orderId === o.orderId ? 'background:rgba(255,77,11,0.06)' : ''}">
          <td><strong class="sku-label" style="color:var(--ink);font-size:12px">${esc(o.orderId)}</strong></td>
          <td><small>${esc(o.displayDate)}</small></td>
          <td><strong>${G.money(o.total)}</strong></td>
          <td><span class="status-badge ${paymentBadgeClass(o.paymentStatus)}">${esc(o.paymentStatus)}</span></td>
          <td><span class="status-badge ${orderBadgeClass(o.orderStatus)}">${esc(o.orderStatus)}</span></td>
          <td><button type="button" class="btn-outline-sm" data-open="${esc(o.orderId)}">Inspect</button></td>
        </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--ink-muted)">No matching orders.</td></tr>';
        tbody.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
          selectedId = b.dataset.open;
          renderResults();
        }));
      }

      const pane = document.getElementById('ordDetailPane');
      if (!pane) return;
      if (!active) { pane.innerHTML = '<p class="local-note">Select an order to view details.</p>'; return; }
      const cust = active.customer || {};
      const items = Array.isArray(active.items) ? active.items : [];
      pane.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:start;gap:8px;flex-wrap:wrap">
        <div>
          <span class="sku-label">${esc(active.orderId)}</span>
          <h3 style="margin:4px 0 0">${esc(cust.fullName || 'Guest')}</h3>
        </div>
        <span class="status-badge ${orderBadgeClass(active.orderStatus)}">${esc(active.orderStatus)}</span>
      </div>
      <p style="font-size:12.5px;color:var(--ink-muted);margin:10px 0">${esc(cust.address || '')}, ${esc(cust.city || '')} ${esc(cust.postalCode || '')}</p>
      <div style="margin:12px 0"><span class="status-badge ${paymentBadgeClass(active.paymentStatus)}">${esc(active.paymentStatus)}</span></div>
      <div style="border-top:1px solid var(--border);margin:14px 0;padding-top:12px;display:flex;flex-direction:column;gap:8px">
        ${items.map((i) => `<div style="display:flex;justify-content:space-between;font-size:13px"><span>${i.qty}× ${esc(i.name)}${i.variant && i.variant !== 'Standard' ? `<br /><small style="color:var(--ink-muted)">${esc(i.variant)}</small>` : ''}</span><strong>${G.money(i.price * i.qty)}</strong></div>`).join('')}
      </div>
      ${Number(active.discountAmount || 0) > 0 ? `<div class="summary-line" style="color:#0a6e82"><span>Discount (${esc(active.discountCode || '')})</span><strong>−${G.money(active.discountAmount)}</strong></div>` : ''}
      <div class="summary-line"><span>Shipping (${esc(active.shippingMethod)})</span><strong>${active.shippingFee === 0 ? 'FREE' : G.money(active.shippingFee)}</strong></div>
      <div class="summary-line total"><span>Total</span><span>${G.money(active.total)}</span></div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
        ${active.orderStatus !== 'Cancelled' ? `<button type="button" id="cancelDemoOrderBtn" class="btn-danger-sm" style="padding:10px;text-align:center">Cancel Local Demo Order</button>` : ''}
        <a href="${G.pageHref(`pages/order-confirmation.html?order=${encodeURIComponent(active.orderId)}`)}" class="btn-outline-sm" style="text-align:center;padding:10px">Open Printable Receipt →</a>
      </div>`;

      document.getElementById('cancelDemoOrderBtn')?.addEventListener('click', () => {
        G.updateOrderStatus(active.orderId, 'Cancelled', 'Cancelled (Local Demo)');
        G.showToast(`Cancelled local demo order ${active.orderId}`);
        renderResults();
      });
    };

    const draw = () => {
      const orders = G.getOrders();
      if (!orders.length) {
        renderResults();
        return;
      }
      root.innerHTML = `<div class="sim-banner">
        <span>ℹ️</span>
        <div><strong>Local Demo Order History:</strong> These records are stored only in this browser (<code>localStorage</code>). No server or payment gateway is connected.</div>
      </div>
      <div class="toolbar">
        <input type="search" class="search-inline" id="ordSearch" value="${esc(search)}" placeholder="Search order ID, name, or email..." />
        <a href="${G.pageHref('pages/product.html')}" class="btn-outline-sm">Continue Shopping →</a>
      </div>
      <div class="ecom-grid">
        <div class="table-wrap">
          <table class="data-table" style="min-width:520px">
            <thead><tr><th>Order #</th><th>Date</th><th>Total</th><th>Demo Status</th><th>Fulfillment</th><th></th></tr></thead>
            <tbody id="ordTableBody"></tbody>
          </table>
        </div>
        <aside class="ecom-card" id="ordDetailPane"></aside>
      </div>`;

      document.getElementById('ordSearch').addEventListener('input', (e) => {
        search = e.target.value;
        renderResults();
      });
      renderResults();
    };
    draw();
  };

  window.GrangerEcom = {
    renderCartPage,
    renderCheckoutPage,
    renderOrderConfirmation,
    renderOrdersPage,
  };
})();
