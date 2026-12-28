/* ZMASH — Core Client-Side E-Commerce Engine (No Backend, No Database) */
(() => {
  'use strict';

  const base = document.documentElement.dataset.base || '';
  const resolveAsset = (p) => {
    if (!p) return `${base}assets/images/hero-badminton-court.jpg`;
    return p.startsWith('http') || p.startsWith('/') || p.startsWith('data:') ? p : `${base}${p}`;
  };
  const pageHref = (p) => `${base}${p}`;

  const escapeHtml = (str) =>
    String(str ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));

  const readStore = (store, key, fallback) => {
    try {
      const raw = store.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const writeStore = (store, key, val) => {
    try {
      store.setItem(key, JSON.stringify(val));
    } catch {}
  };

  const EMPTY_CUSTOMER = {
    fullName: '', email: '', phone: '', address: '', city: '', postalCode: '', country: 'United States',
  };
  const sanitizeCustomer = (raw) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_CUSTOMER };
    return {
      fullName: typeof raw.fullName === 'string' ? raw.fullName : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      phone: typeof raw.phone === 'string' ? raw.phone : '',
      address: typeof raw.address === 'string' ? raw.address : '',
      city: typeof raw.city === 'string' ? raw.city : '',
      postalCode: typeof raw.postalCode === 'string' ? raw.postalCode : '',
      country: typeof raw.country === 'string' && raw.country.trim() ? raw.country : 'United States',
    };
  };
  const sanitizeCart = (raw) => {
    if (!Array.isArray(raw)) return [];
    const out = [];
    raw.forEach((i) => {
      if (!i || typeof i !== 'object' || typeof i.id !== 'string' || !i.id.trim()) return;
      const qty = Math.floor(Number(i.qty));
      const price = Number(i.price);
      if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price < 0) return;
      out.push({
        id: i.id,
        sku: typeof i.sku === 'string' ? i.sku : '',
        name: typeof i.name === 'string' ? i.name : i.id,
        price,
        image: typeof i.image === 'string' ? i.image : 'assets/images/hero-badminton-court.jpg',
        category: typeof i.category === 'string' ? i.category : 'Equipment',
        variant: typeof i.variant === 'string' && i.variant ? i.variant : 'Standard',
        qty,
      });
    });
    return out;
  };
  const sanitizeOrders = (raw) => {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((o) => o && typeof o === 'object' && typeof o.orderId === 'string' && o.orderId.trim())
      .map((o) => {
        const items = sanitizeCart(o.items);
        const subtotal = Number.isFinite(Number(o.subtotal)) ? Math.max(0, Number(o.subtotal)) : 0;
        const shippingFee = Number.isFinite(Number(o.shippingFee)) ? Math.max(0, Number(o.shippingFee)) : 0;
        const discountAmount = Number.isFinite(Number(o.discountAmount)) ? Math.max(0, Number(o.discountAmount)) : undefined;
        const total = Number.isFinite(Number(o.total))
          ? Math.max(0, Number(o.total))
          : Math.max(0, subtotal - (discountAmount || 0)) + shippingFee;
        return {
          ...o,
          customer: sanitizeCustomer(o.customer),
          items,
          subtotal,
          shippingFee,
          discountAmount,
          total,
          notes: typeof o.notes === 'string' ? o.notes : '',
          displayDate: typeof o.displayDate === 'string' ? o.displayDate : '',
        };
      });
  };
  const sanitizeFavorites = (raw) =>
    Array.isArray(raw) ? raw.filter((x) => typeof x === 'string' && x.length > 0) : [];
  const sanitizeRegistrations = (raw) =>
    Array.isArray(raw) ? raw.filter((r) => r && typeof r === 'object' && typeof r.name === 'string') : [];

  const money = (n) => `$${Number(n || 0).toFixed(2).replace(/\.00$/, '')}`;

  const BUNDLED_IMAGES = [
    { label: 'Turquoise Court', path: 'assets/images/hero-badminton-court.jpg' },
    { label: 'Clay Shuttles', path: 'assets/images/clay-shuttlecocks.jpg' },
    { label: 'Green Racket', path: 'assets/images/green-badminton-court.jpg' },
    { label: 'Sky Net', path: 'assets/images/badminton-sky-net.jpg' },
    { label: 'Court Shoes', path: 'assets/images/badminton-shoes-court.jpg' },
    { label: 'Match Serve', path: 'assets/images/badminton-session-serve.jpg' },
  ];

  const SHIPPING_METHODS = [
    { id: 'standard', label: 'Standard Ground', desc: '3–5 business days (Free over $200)', price: 8 },
    { id: 'express', label: 'Express Court Air', desc: '1–2 business days priority dispatch', price: 18 },
    { id: 'pickup', label: 'Local Arena Pickup', desc: 'Pick up at San Diego or Jakarta hub', price: 0 },
  ];

  const PAYMENT_METHODS = [
    { id: 'card', label: 'Card Preference (Demo Only)', desc: 'Saved as a local demo note — no card input or charge' },
    { id: 'ewallet', label: 'E-Wallet / QRIS Preference (Demo Only)', desc: 'Local preference record — no payment processed' },
    { id: 'bank', label: 'Bank Transfer Preference (Demo Only)', desc: 'Recorded as Pending Local Confirmation' },
    { id: 'cod', label: 'Cash on Delivery Preference (Demo Only)', desc: 'Recorded as Pending Local Confirmation' },
  ];

  const PROMO_CODES = [
    { code: 'ZMASH10', label: '10% off order', minSubtotal: 0, type: 'percent', value: 10 },
    { code: 'COURT15', label: '$15 off orders $100+', minSubtotal: 100, type: 'flat', value: 15 },
  ];

  const cartItemKey = (item) => `${item.id}::${item.variant || 'Standard'}`;

  const getProductVariants = (product) => {
    if (product.id === 'court-grip-shoes') {
      return { label: 'Shoe Size', options: ['US 7 / EU 40', 'US 8 / EU 41', 'US 9 / EU 42', 'US 10 / EU 43', 'US 11 / EU 44'] };
    }
    if (product.id === 'match-jersey-pro') {
      return { label: 'Size', options: ['XS', 'S', 'M', 'L', 'XL'] };
    }
    if (product.id === 'pro-grip-pack') {
      return { label: 'Color Pack', options: ['Orange / Black / White', 'All White', 'All Black'] };
    }
    if (product.id === 'tour-string-66') {
      return { label: 'Color', options: ['Optic White', 'ZMASH Orange', 'Slate Black'] };
    }
    if (product.id === 'outdoor-shuttle-6') {
      return { label: 'Skirt Color', options: ['High-Contrast White', 'Optic Yellow'] };
    }
    if (product.id === 'velocity-smash-x') {
      return { label: 'Grip / Tension', options: ['3U / G5 · 26 lbs', '3U / G4 · 28 lbs'] };
    }
    if (product.id === 'carbon-rally-5u') {
      return { label: 'Grip / Tension', options: ['5U / G5 · 23 lbs', '5U / G5 · 25 lbs'] };
    }
    if (product.category === 'Rackets') {
      return { label: 'Grip / Tension', options: ['4U / G5 · 24 lbs', '4U / G5 · 26 lbs', '3U / G4 · 27 lbs'] };
    }
    if (product.category === 'Shuttlecocks') {
      return { label: 'Speed', options: ['Speed 76 (Warm)', 'Speed 77 (Standard)', 'Speed 78 (Cool)'] };
    }
    return { label: 'Edition', options: ['Standard'] };
  };

  const getPromoCode = () => {
    try { return localStorage.getItem('granger_promo_code') || ''; } catch { return ''; }
  };
  const setPromoCode = (code) => {
    try {
      const clean = String(code || '').trim().toUpperCase();
      if (clean) localStorage.setItem('granger_promo_code', clean);
      else localStorage.removeItem('granger_promo_code');
    } catch {}
  };
  const calcDiscount = (subtotal, rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { code: '', amount: 0, label: '' };
    const found = PROMO_CODES.find((p) => p.code === code);
    if (!found) return { code: '', amount: 0, label: '', error: `Promo code "${code}" not recognized. Try ZMASH10 or COURT15.` };
    if (subtotal < found.minSubtotal) {
      return { code: '', amount: 0, label: '', error: `${found.code} requires a minimum subtotal of $${found.minSubtotal}.` };
    }
    const amount = found.type === 'percent' ? Math.round((subtotal * found.value) / 100) : Math.min(subtotal, found.value);
    return { code: found.code, amount, label: found.label };
  };

  const loadJson = async (name) => {
    try {
      const res = await fetch(`${base}data/${name}.json`, { cache: 'no-store' });
      if (!res.ok) throw new Error('fallback');
      return await res.json();
    } catch {
      return (window.__GRANGER_FALLBACK__ && window.__GRANGER_FALLBACK__[name]) || [];
    }
  };

  let _cachedBase = null;
  const loadAllData = async () => {
    const keys = ['products', 'categories', 'training', 'events', 'team', 'testimonials', 'activity', 'resources'];
    const entries = await Promise.all(keys.map(async (k) => [k, await loadJson(k)]));
    const loaded = Object.fromEntries(entries);
    _cachedBase = loaded;
    // Overlay localStorage catalog overrides (e.g., stock deductions after checkout)
    loaded.products = getProducts(loaded.products);
    loaded.categories = getCategories(loaded.categories);
    return loaded;
  };

  const getProducts = (seed) => {
    const stored = readStore(localStorage, 'granger_products_store', null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    const baseList = Array.isArray(seed)
      ? seed
      : (_cachedBase && Array.isArray(_cachedBase.products) ? _cachedBase.products : (window.__GRANGER_FALLBACK__?.products || []));
    return baseList.map((p) => ({ ...p, stock: Number.isFinite(Number(p.stock)) ? Number(p.stock) : 10 }));
  };

  const saveProducts = (list) => {
    writeStore(localStorage, 'granger_products_store', list);
    syncCartWithCatalog(list);
  };

  const resetCatalog = () => {
    localStorage.removeItem('granger_products_store');
    localStorage.removeItem('granger_categories_store');
    showToast('Demo catalog restored to initial JSON defaults');
  };

  const getProductById = (id, list) => {
    const catalog = list || getProducts();
    return catalog.find((p) => p.id === id) || null;
  };

  const getCategories = (seed) => {
    const stored = readStore(localStorage, 'granger_categories_store', null);
    if (Array.isArray(stored) && stored.length > 0) return stored;
    const baseList = Array.isArray(seed)
      ? seed
      : (_cachedBase && Array.isArray(_cachedBase.categories) ? _cachedBase.categories : (window.__GRANGER_FALLBACK__?.categories || ['Rackets', 'Shuttlecocks', 'Equipment', 'Accessories']));
    return [...baseList];
  };

  const saveCategories = (list) => {
    writeStore(localStorage, 'granger_categories_store', list);
  };

  const showToast = (msg) => {
    let el = document.getElementById('grangerToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'grangerToast';
      el.className = 'toast-msg';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 2800);
  };

  const stockInfo = (stock) => {
    const n = Number(stock || 0);
    if (n <= 0) return { label: 'Out of Stock', cls: 'out', qty: 0 };
    if (n <= 5) return { label: `Low Stock (${n})`, cls: 'low', qty: n };
    return { label: `In Stock (${n})`, cls: 'in', qty: n };
  };

  const getCart = () => sanitizeCart(readStore(localStorage, 'granger_cart', []));
  const setCart = (items) => {
    writeStore(localStorage, 'granger_cart', sanitizeCart(items));
    syncCartBadges();
  };

  // Keeps cart quantities valid against current localStorage stock levels across variants
  const syncCartWithCatalog = (catalog) => {
    const list = catalog || getProducts();
    const cart = getCart();
    const usedByProd = {};
    let changed = false;
    const next = [];
    cart.forEach((item) => {
      const prod = list.find((p) => p.id === item.id);
      if (!prod || Number(prod.stock || 0) <= 0) {
        changed = true;
        return;
      }
      const alreadyUsed = usedByProd[prod.id] || 0;
      const avail = Math.max(0, Math.floor(Number(prod.stock)) - alreadyUsed);
      if (avail <= 0) { changed = true; return; }
      const itemQty = Math.floor(Number(item.qty));
      if (!Number.isFinite(itemQty) || itemQty <= 0) { changed = true; return; }
      const clampedQty = Math.min(itemQty, avail);
      usedByProd[prod.id] = alreadyUsed + clampedQty;
      if (clampedQty !== item.qty || Number(prod.price) !== item.price || prod.name !== item.name) {
        changed = true;
      }
      next.push({
        id: prod.id,
        sku: prod.sku || item.sku || '',
        name: prod.name,
        price: Number(prod.price),
        image: prod.image,
        category: prod.category,
        variant: item.variant || getProductVariants(prod).options[0],
        qty: clampedQty,
      });
    });
    if (changed) setCart(next);
  };

  const addToCart = (product, qtyToAdd = 1, variant) => {
    const live = getProductById(product.id) || product;
    const chosenVariant = variant || getProductVariants(live).options[0];
    const maxStock = Number(live.stock ?? 0);
    if (maxStock <= 0) {
      showToast(`"${live.name}" is currently out of stock`);
      return false;
    }
    const cart = getCart();
    const totalForProd = cart.filter((c) => c.id === live.id).reduce((s, c) => s + Number(c.qty), 0);
    if (totalForProd >= maxStock) {
      showToast(`Maximum available stock (${maxStock}) already in cart`);
      return false;
    }
    const parsedQty = Number(qtyToAdd);
    const addAmt = Number.isFinite(parsedQty) && parsedQty >= 1 ? Math.floor(parsedQty) : 1;
    const actuallyAdded = Math.min(addAmt, Math.max(1, maxStock - totalForProd));
    const key = cartItemKey({ id: live.id, variant: chosenVariant });
    const existing = cart.find((c) => cartItemKey(c) === key);
    if (existing) {
      existing.qty += actuallyAdded;
      existing.price = Number(live.price);
      existing.name = live.name;
      existing.image = live.image;
      existing.sku = live.sku || '';
      existing.category = live.category;
      existing.variant = chosenVariant;
    } else {
      cart.push({
        id: live.id,
        sku: live.sku || '',
        name: live.name,
        price: Number(live.price),
        image: live.image,
        category: live.category,
        variant: chosenVariant,
        qty: actuallyAdded,
      });
    }
    setCart(cart);
    const label = chosenVariant && chosenVariant !== 'Standard' ? `${live.name} (${chosenVariant})` : live.name;
    if (actuallyAdded < addAmt) {
      showToast(`Added ${actuallyAdded}× "${label}" (stock limit: ${maxStock})`);
    } else {
      showToast(`Added ${actuallyAdded}× "${label}" to cart`);
    }
    return true;
  };

  const matchesLineKey = (item, lineKey) => {
    const key = String(lineKey || '');
    if (cartItemKey(item) === key) return true;
    return !key.includes('::') && item.id === key;
  };

  const updateCartQty = (lineKey, delta) => {
    if (!Number.isFinite(Number(delta)) || Math.trunc(Number(delta)) === 0) return;
    const step = Math.trunc(Number(delta));
    const cart = getCart();
    const idx = cart.findIndex((c) => matchesLineKey(c, lineKey));
    if (idx === -1) return;
    const item = cart[idx];
    const prod = getProductById(item.id);
    const maxStock = prod ? Math.max(0, Math.floor(Number(prod.stock || 0))) : 99;
    const otherQty = cart.reduce((s, c, i) => (i !== idx && c.id === item.id ? s + Number(c.qty) : s), 0);
    const maxForLine = Math.max(0, maxStock - otherQty);
    const nextQty = item.qty + step;
    if (nextQty <= 0) {
      cart.splice(idx, 1);
      showToast('Item removed from cart');
    } else if (nextQty > maxForLine) {
      showToast(`Only ${maxStock} unit(s) available in stock`);
      cart[idx].qty = maxForLine;
    } else {
      cart[idx].qty = nextQty;
    }
    setCart(cart);
    renderCartDrawer();
  };

  const removeFromCart = (lineKey) => {
    setCart(getCart().filter((c) => !matchesLineKey(c, lineKey)));
    renderCartDrawer();
  };

  const calcShipping = (subtotal, shippingMethodId) => {
    const method = SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0];
    if (subtotal <= 0) return 0;
    if (method.id === 'standard' && subtotal >= 200) return 0;
    return method.price;
  };

  const getCartTotals = (shippingMethodId = 'standard') => {
    const cart = getCart();
    const subtotal = cart.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0);
    const disc = calcDiscount(subtotal, getPromoCode());
    const discountedSubtotal = Math.max(0, subtotal - disc.amount);
    const shipping = calcShipping(discountedSubtotal, shippingMethodId);
    const count = cart.reduce((sum, i) => sum + Number(i.qty), 0);
    return {
      subtotal,
      discountCode: disc.code,
      discountAmount: disc.amount,
      discountLabel: disc.label,
      shipping,
      total: discountedSubtotal + shipping,
      count,
    };
  };

  const syncCartBadges = () => {
    const count = getCart().reduce((sum, i) => sum + i.qty, 0);
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = String(count);
      el.hidden = count === 0;
    });
  };

  const getFavorites = () => sanitizeFavorites(readStore(localStorage, 'granger_favorites', []));
  const toggleFavorite = (id, label) => {
    const favs = new Set(getFavorites());
    let added = false;
    if (favs.has(id)) favs.delete(id);
    else { favs.add(id); added = true; }
    writeStore(localStorage, 'granger_favorites', [...favs]);
    showToast(added ? `Saved "${label}"` : `Removed "${label}" from saved`);
    return added;
  };

  const getCustomer = () => sanitizeCustomer(readStore(localStorage, 'granger_customer', EMPTY_CUSTOMER));
  const saveCustomer = (info) => writeStore(localStorage, 'granger_customer', sanitizeCustomer(info));

  const getOrders = () => sanitizeOrders(readStore(localStorage, 'granger_orders', []));
  const saveOrders = (list) => writeStore(localStorage, 'granger_orders', sanitizeOrders(list));

  const generateOrderId = (existingOrders = []) => {
    const yr = new Date().getFullYear();
    const used = new Set((existingOrders || []).map((o) => o.orderId));
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const rnd = Math.floor(10000 + Math.random() * 89999);
      const seq = String(Date.now() + attempt).slice(-1);
      const candidate = `GRG-${yr}-${rnd}${seq}`;
      if (!used.has(candidate)) return candidate;
    }
    return `GRG-${yr}-${Date.now()}`;
  };

  const createOrder = ({ customer, shippingMethodId, paymentMethodId, notes, saveToProfile = true }) => {
    const cart = getCart();
    if (!cart.length) return null;
    const catalog = getProducts();
    const qtyByProd = {};
    cart.forEach((item) => {
      qtyByProd[item.id] = (qtyByProd[item.id] || 0) + Number(item.qty);
    });
    for (const [pid, orderedQty] of Object.entries(qtyByProd)) {
      const prod = catalog.find((p) => p.id === pid);
      if (!prod || prod.stock < orderedQty) {
        showToast(`Insufficient stock for "${prod ? prod.name : pid}". Please review your cart.`);
        return null;
      }
    }
    const shipObj = SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0];
    const payObj = PAYMENT_METHODS.find((m) => m.id === paymentMethodId) || PAYMENT_METHODS[0];
    const subtotal = cart.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
    const disc = calcDiscount(subtotal, getPromoCode());
    const discountedSubtotal = Math.max(0, subtotal - disc.amount);
    const shippingFee = calcShipping(discountedSubtotal, shipObj.id);
    const total = discountedSubtotal + shippingFee;
    const isPendingPref = payObj.id === 'bank' || payObj.id === 'cod';

    const existingOrders = getOrders();
    const order = {
      orderId: generateOrderId(existingOrders),
      createdAt: new Date().toISOString(),
      displayDate: new Date().toLocaleString(),
      customer: sanitizeCustomer(customer),
      shippingMethod: shipObj.label,
      shippingMethodId: shipObj.id,
      shippingFee,
      paymentMethod: payObj.label,
      paymentMethodId: payObj.id,
      paymentStatus: isPendingPref ? 'Pending Local Confirmation' : 'Demo Record — No Payment Charged',
      orderStatus: 'Processing',
      notes: notes || '',
      items: cart.map((i) => ({ ...i })),
      subtotal,
      discountCode: disc.code || undefined,
      discountAmount: disc.amount || undefined,
      total,
      simulated: true,
    };

    const updatedCatalog = catalog.map((p) => {
      const orderedQty = qtyByProd[p.id] || 0;
      if (!orderedQty) return p;
      return { ...p, stock: Math.max(0, Number(p.stock) - orderedQty) };
    });
    saveProducts(updatedCatalog);

    existingOrders.unshift(order);
    saveOrders(existingOrders);
    if (saveToProfile) saveCustomer(customer);
    setCart([]);
    setPromoCode('');
    return order;
  };

  const updateOrderStatus = (orderId, orderStatus, paymentStatus) => {
    const orders = getOrders();
    const target = orders.find((o) => o.orderId === orderId);
    if (!target) return null;
    if (orderStatus) target.orderStatus = orderStatus;
    if (paymentStatus) target.paymentStatus = paymentStatus;
    target.updatedAt = new Date().toLocaleString();
    saveOrders(orders);
    return target;
  };

  const getRegistrations = () => sanitizeRegistrations(readStore(localStorage, 'granger_registrations', []));
  const saveRegistration = (entry) => {
    const list = getRegistrations();
    list.unshift({ ...entry, createdAt: new Date().toLocaleDateString() });
    writeStore(localStorage, 'granger_registrations', list);
  };

  const ensureCartDrawer = () => {
    if (document.getElementById('cartDrawerBackdrop')) return;
    const wrap = document.createElement('div');
    wrap.id = 'cartDrawerBackdrop';
    wrap.className = 'cart-drawer-backdrop';
    wrap.hidden = true;
    wrap.innerHTML = `<div class="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="margin:0;font-family:var(--font-display);font-size:22px">Your Cart</h3>
          <button type="button" id="cartCloseBtn" class="modal-close" style="position:static" aria-label="Close cart">×</button>
        </div>
        <p class="local-note">Saved locally in your browser (localStorage). Stock limits apply.</p>
      </div>
      <div class="cart-items" id="cartItemsList"></div>
      <div class="cart-drawer-actions">
        <div class="cart-total-row"><span>Subtotal</span><span id="cartTotal">$0</span></div>
        <a href="${pageHref('pages/checkout.html')}" id="drawerCheckoutLink" class="btn-black-pill"><span>Proceed to Checkout</span><span>→</span></a>
        <a href="${pageHref('pages/cart.html')}" class="btn-outline-sm" style="text-align:center;padding:11px">View Full Cart</a>
      </div>
    </div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.hidden = true; });
    wrap.querySelector('#cartCloseBtn').addEventListener('click', () => { wrap.hidden = true; });
  };

  const renderCartDrawer = () => {
    ensureCartDrawer();
    const list = document.getElementById('cartItemsList');
    const totalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('drawerCheckoutLink');
    const cart = getCart();
    const catalog = getProducts();
    if (!list || !totalEl) return;
    if (cart.length === 0) {
      list.innerHTML = `<div style="text-align:center;padding:30px 10px">
        <p class="local-note" style="margin-bottom:14px">Your badminton cart is empty.</p>
        <a href="${pageHref('pages/product.html')}" class="btn-orange-sm">Browse Products →</a>
      </div>`;
      totalEl.textContent = '$0';
      if (checkoutBtn) checkoutBtn.style.display = 'none';
      return;
    }
    if (checkoutBtn) checkoutBtn.style.display = 'flex';
    let subtotal = 0;
    list.innerHTML = '';
    cart.forEach((item) => {
      const key = cartItemKey(item);
      const prod = catalog.find((p) => p.id === item.id);
      const maxStock = prod ? Number(prod.stock || 0) : item.qty;
      const totalForProd = cart.filter((c) => c.id === item.id).reduce((s, c) => s + Number(c.qty), 0);
      subtotal += Number(item.price) * Number(item.qty);
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `<img src="${resolveAsset(item.image)}" alt="${escapeHtml(item.name)}" />
        <div>
          <a href="${pageHref(`pages/product-detail.html?id=${encodeURIComponent(item.id)}`)}" style="font-size:13px;font-weight:600;display:block">${escapeHtml(item.name)}</a>
          ${item.variant && item.variant !== 'Standard' ? `<small style="color:var(--teal);display:block;font-size:10.5px">${escapeHtml(item.variant)}</small>` : ''}
          <small style="color:var(--ink-muted)">${money(item.price)} each</small>
          <div class="cart-drawer-qty">
            <button type="button" class="qty-btn" style="width:24px;height:24px;font-size:13px" data-dec="${escapeHtml(key)}" aria-label="Decrease quantity">−</button>
            <span class="qty-val" style="min-width:20px">${item.qty}</span>
            <button type="button" class="qty-btn" style="width:24px;height:24px;font-size:13px" data-inc="${escapeHtml(key)}" ${totalForProd >= maxStock ? 'disabled' : ''} aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div style="text-align:right">
          <strong style="font-size:13px;display:block;margin-bottom:6px">${money(item.price * item.qty)}</strong>
          <button type="button" class="saved-remove" data-rm="${escapeHtml(key)}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button>
        </div>`;
      row.querySelector('[data-dec]').addEventListener('click', () => updateCartQty(key, -1));
      row.querySelector('[data-inc]').addEventListener('click', () => updateCartQty(key, 1));
      row.querySelector('[data-rm]').addEventListener('click', () => removeFromCart(key));
      list.appendChild(row);
    });
    const disc = calcDiscount(subtotal, getPromoCode());
    totalEl.textContent = disc.amount > 0 ? `${money(Math.max(0, subtotal - disc.amount))} (−${money(disc.amount)})` : money(subtotal);
  };

  const openCart = () => {
    renderCartDrawer();
    document.getElementById('cartDrawerBackdrop').hidden = false;
  };

  const ensureSearchModal = () => {
    if (document.getElementById('globalSearchBackdrop')) return;
    const div = document.createElement('div');
    div.id = 'globalSearchBackdrop';
    div.className = 'modal-backdrop';
    div.hidden = true;
    div.innerHTML = `<div class="modal-dialog" role="dialog" aria-modal="true" aria-label="Site search">
      <button type="button" class="modal-close" id="globalSearchClose" aria-label="Close search">×</button>
      <h3>Search ZMASH</h3>
      <p>Find badminton products (by name or SKU), training programs, events, and coaches.</p>
      <div class="modal-search"><input type="search" id="globalSearchInput" placeholder="Type racket, SKU, feather, camp, coach..." /></div>
      <div id="globalSearchResults" class="search-results"></div>
    </div>`;
    document.body.appendChild(div);
    div.addEventListener('click', (e) => { if (e.target === div) div.hidden = true; });
    div.querySelector('#globalSearchClose').addEventListener('click', () => { div.hidden = true; });
    div.querySelector('#globalSearchInput').addEventListener('input', async (e) => {
      const data = await loadAllData();
      renderSearch(e.target.value, data);
    });
  };

  const renderSearch = (query, data) => {
    const out = document.getElementById('globalSearchResults');
    if (!out) return;
    const q = (query || '').trim().toLowerCase();
    try { sessionStorage.setItem('granger_last_search', query || ''); } catch {}
    const pool = [
      ...data.products.map((p) => ({
        title: p.name,
        meta: `Product · ${p.sku || p.category} · ${money(p.price)} · Stock ${p.stock}`,
        href: pageHref(`pages/product-detail.html?id=${encodeURIComponent(p.id)}`),
      })),
      ...data.training.map((t) => ({
        title: t.title,
        meta: `Training · ${t.level}`,
        href: pageHref(`pages/training-detail.html?id=${encodeURIComponent(t.id)}`),
      })),
      ...data.events.map((e) => ({
        title: e.title,
        meta: `Event · ${e.date}`,
        href: pageHref(`pages/event-detail.html?id=${encodeURIComponent(e.id)}`),
      })),
      ...data.team.map((m) => ({
        title: m.name,
        meta: `Team · ${m.role}`,
        href: base === '' ? '#team' : `${base}index.html#team`,
      })),
    ];
    const matches = q ? pool.filter((i) => `${i.title} ${i.meta}`.toLowerCase().includes(q)) : pool.slice(0, 8);
    out.innerHTML = matches.length
      ? matches.map((i) => `<a class="search-result-item" href="${i.href}"><span><strong>${escapeHtml(i.title)}</strong><small>${escapeHtml(i.meta)}</small></span><span>→</span></a>`).join('')
      : '<p class="local-note">No matches found.</p>';
  };

  const openSearch = async () => {
    ensureSearchModal();
    const bg = document.getElementById('globalSearchBackdrop');
    const inp = document.getElementById('globalSearchInput');
    bg.hidden = false;
    const data = await loadAllData();
    const last = sessionStorage.getItem('granger_last_search') || '';
    inp.value = last;
    renderSearch(last, data);
    setTimeout(() => inp.focus(), 40);
  };

  const initChrome = () => {
    document.documentElement.classList.remove('dark');
    try { localStorage.removeItem('granger_theme'); } catch {}
    document.querySelectorAll('#openCartBtn, .mobile-cart-btn').forEach((b) => b.addEventListener('click', openCart));
    document.querySelectorAll('#searchOpenBtn, #mobileSearchBtn').forEach((b) => b.addEventListener('click', openSearch));
    document.getElementById('scrollTopBtn')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    menuBtn?.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      mobileNav.setAttribute('aria-hidden', String(!open));
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav?.querySelectorAll('a, button').forEach((el) => el.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      mobileNav.setAttribute('aria-hidden', 'true');
    }));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const sb = document.getElementById('globalSearchBackdrop');
        const cb = document.getElementById('cartDrawerBackdrop');
        if (sb) sb.hidden = true;
        if (cb) cb.hidden = true;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    });
    syncCartBadges();
  };

  window.Granger = {
    base, resolveAsset, pageHref, escapeHtml, money, readStore, writeStore, loadJson, loadAllData,
    BUNDLED_IMAGES, SHIPPING_METHODS, PAYMENT_METHODS, PROMO_CODES,
    cartItemKey, getProductVariants, getPromoCode, setPromoCode, calcDiscount,
    getProducts, saveProducts, resetCatalog, getProductById,
    getCategories, saveCategories, stockInfo,
    showToast, getCart, setCart, addToCart, updateCartQty, removeFromCart,
    calcShipping, getCartTotals, syncCartBadges, openCart,
    getFavorites, toggleFavorite,
    getCustomer, saveCustomer,
    getOrders, saveOrders, createOrder, updateOrderStatus,
    getRegistrations, saveRegistration,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initChrome);
  else initChrome();
})();
