import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Clock,
  Flame,
  Globe,
  Leaf,
  MapPin,
  Menu,
  Minus,
  Plus,
  Radio,
  Search,
  Shirt,
  ShoppingBag,
  Star,
  Trash2,
  Trophy,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import {
  ACTIVITY_METRICS,
  CartEntry,
  CustomerInfo,
  EVENTS,
  IMAGES,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  LocalRegistration,
  OrderRecord,
  PAYMENT_METHODS,
  ProductItem,
  SHIPPING_METHODS,
  TEAM,
  TESTIMONIALS,
  TRAINING,
  calcDiscount,
  calcShipping,
  cartItemKey,
  getProductVariants,
} from './data/badmintonData';
import {
  AboutView,
  ActivityView,
  ContactView,
  EventDetailView,
  EventsView,
  ProductDetailView,
  ProductsView,
  ResourcesView,
  TeamDetailView,
  TeamView,
  TestimonialsView,
  TrainingDetailView,
  TrainingView,
} from './components/SubPages';
import {
  CartView,
  CheckoutView,
  OrderConfirmationView,
  OrdersView,
} from './components/EcommerceViews';
import {
  HomeAboutBand,
  HomeProductShowcase,
  HomeTeamSection,
} from './components/HomeSections';

type MetricKey = 'activity' | 'smash' | 'distance';

const readLS = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const EMPTY_CUSTOMER: CustomerInfo = {
  fullName: '',
  email: '',
  phone: '',
  country: 'United States',
  address: '',
  city: '',
  postalCode: '',
};

const sanitizeCustomer = (raw: unknown): CustomerInfo => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...EMPTY_CUSTOMER };
  const c = raw as Partial<CustomerInfo>;
  return {
    fullName: typeof c.fullName === 'string' ? c.fullName : '',
    email: typeof c.email === 'string' ? c.email : '',
    phone: typeof c.phone === 'string' ? c.phone : '',
    country: typeof c.country === 'string' && c.country.trim() ? c.country : 'United States',
    address: typeof c.address === 'string' ? c.address : '',
    city: typeof c.city === 'string' ? c.city : '',
    postalCode: typeof c.postalCode === 'string' ? c.postalCode : '',
  };
};

const sanitizeCart = (raw: unknown): CartEntry[] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((i): i is Record<string, unknown> => Boolean(i && typeof i === 'object'))
    .map((i) => {
      const qty = Math.floor(Number(i.qty));
      const price = Number(i.price);
      if (typeof i.id !== 'string' || !i.id.trim() || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price < 0) {
        return null;
      }
      return {
        id: i.id,
        sku: typeof i.sku === 'string' ? i.sku : '',
        name: typeof i.name === 'string' ? i.name : i.id,
        price,
        image: typeof i.image === 'string' ? i.image : IMAGES.hero,
        category: typeof i.category === 'string' ? i.category : 'Equipment',
        qty,
        variant: typeof i.variant === 'string' && i.variant ? i.variant : 'Standard',
      } as CartEntry;
    })
    .filter((x): x is CartEntry => x !== null);
};

const sanitizeOrders = (raw: unknown): OrderRecord[] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((o): o is Record<string, unknown> => Boolean(o && typeof o === 'object' && typeof (o as OrderRecord).orderId === 'string'))
    .map((o) => {
      const items = sanitizeCart(o.items);
      const subtotal = Number.isFinite(Number(o.subtotal)) ? Math.max(0, Number(o.subtotal)) : 0;
      const shippingFee = Number.isFinite(Number(o.shippingFee)) ? Math.max(0, Number(o.shippingFee)) : 0;
      const discountAmount = Number.isFinite(Number(o.discountAmount)) ? Math.max(0, Number(o.discountAmount)) : undefined;
      const total = Number.isFinite(Number(o.total)) ? Math.max(0, Number(o.total)) : Math.max(0, subtotal - (discountAmount || 0)) + shippingFee;
      return {
        ...(o as unknown as OrderRecord),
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

const sanitizeFavorites = (raw: unknown): string[] =>
  Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && x.length > 0) : [];

const sanitizeRegistrations = (raw: unknown): LocalRegistration[] =>
  Array.isArray(raw)
    ? raw.filter(
        (r): r is LocalRegistration =>
          Boolean(r && typeof r === 'object' && typeof (r as LocalRegistration).name === 'string')
      )
    : [];

interface ParsedRoute {
  path: string;
  segments: string[];
  query: URLSearchParams;
}

const parsePathToRoute = (raw: string): ParsedRoute => {
  const normalized = raw.startsWith('/') ? raw : raw ? `/${raw}` : '/';
  const [pathPart, queryPart = ''] = normalized.split('?');
  const cleanPath = pathPart === '/' || !pathPart ? '/' : pathPart.replace(/\/+$/, '');
  const segments = cleanPath.split('/').filter(Boolean);
  if (segments[0]?.toLowerCase() === 'admin') {
    return { path: '/', segments: [], query: new URLSearchParams() };
  }
  return { path: cleanPath, segments, query: new URLSearchParams(queryPart) };
};

const APP_BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
const withBase = (p: string): string => {
  const clean = p.startsWith('/') ? p : `/${p}`;
  return `${APP_BASE}${clean}`;
};
const stripBase = (pathname: string): string => {
  if (!APP_BASE) return pathname || '/';
  if (pathname === APP_BASE) return '/';
  if (pathname.startsWith(`${APP_BASE}/`)) return pathname.slice(APP_BASE.length) || '/';
  return pathname || '/';
};

const parseCurrentRoute = (): ParsedRoute => {
  if (window.location.hash.startsWith('#/')) {
    return parsePathToRoute(window.location.hash.slice(1));
  }
  return parsePathToRoute(`${stripBase(window.location.pathname)}${window.location.search}`);
};

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseCurrentRoute());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'connections' | 'package' | null>(() => {
    try {
      const saved = localStorage.getItem('granger_accordion');
      if (saved === 'none') return null;
      return saved === 'package' ? 'package' : 'connections';
    } catch {
      return 'connections';
    }
  });
  const [programIdx, setProgramIdx] = useState(0);
  const [activeMetric, setActiveMetric] = useState<MetricKey>(() => {
    try {
      const m = localStorage.getItem('granger_metric') as MetricKey | null;
      return m && ACTIVITY_METRICS[m] ? m : 'activity';
    } catch {
      return 'activity';
    }
  });
  const [activeEventIdx, setActiveEventIdx] = useState<number>(() => {
    try {
      const s = Number(sessionStorage.getItem('granger_active_event'));
      return Number.isFinite(s) && s >= 0 && s < Math.min(5, EVENTS.length) ? s : 1;
    } catch {
      return 1;
    }
  });
  const [products, setProducts] = useState<ProductItem[]>(() => {
    const saved = readLS<ProductItem[] | null>('granger_products_store', null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PRODUCTS;
  });
  const [categories] = useState<string[]>(() => {
    const saved = readLS<string[] | null>('granger_categories_store', null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_CATEGORIES;
  });
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    sanitizeOrders(readLS<unknown>('granger_orders', []))
  );
  const [customer, setCustomer] = useState<CustomerInfo>(() =>
    sanitizeCustomer(readLS<unknown>('granger_customer', EMPTY_CUSTOMER))
  );
  const [cart, setCart] = useState<CartEntry[]>(() =>
    sanitizeCart(readLS<unknown>('granger_cart', []))
  );
  const [promoCode, setPromoCode] = useState<string>(() => {
    try {
      return localStorage.getItem('granger_promo_code') || '';
    } catch {
      return '';
    }
  });
  const [favorites, setFavorites] = useState<string[]>(() =>
    sanitizeFavorites(readLS<unknown>('granger_favorites', []))
  );
  const [registrations, setRegistrations] = useState<LocalRegistration[]>(() =>
    sanitizeRegistrations(readLS<unknown>('granger_registrations', []))
  );
  const [reviewIdx, setReviewIdx] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    try {
      return sessionStorage.getItem('granger_last_search') || '';
    } catch {
      return '';
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const pendingScrollRef = useRef<string | null>(null);
  const manualLockUntilRef = useRef<number>(0);
  const [activeHomeSection, setActiveHomeSection] = useState<string>('');

  const navigate = useCallback((target: string) => {
    const clean = target.startsWith('/') ? target : `/${target}`;
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setCartOpen(false);
    if (clean === '/') {
      manualLockUntilRef.current = Date.now() + 900;
      setActiveHomeSection('');
    }
    const currentFull = window.location.hash.startsWith('#/')
      ? window.location.hash.slice(1)
      : `${stripBase(window.location.pathname)}${window.location.search}`;
    if (currentFull !== clean || window.location.hash.startsWith('#/')) {
      window.history.pushState(null, '', withBase(clean));
    }
    setRoute(parsePathToRoute(clean));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setCartOpen(false);
    manualLockUntilRef.current = Date.now() + 900;
    setActiveHomeSection(sectionId);
    const current = parseCurrentRoute();
    if (current.path === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      pendingScrollRef.current = sectionId;
      window.history.pushState(null, '', withBase('/'));
      setRoute(parsePathToRoute('/'));
    }
  }, []);

  useEffect(() => {
    const normalizeLegacyAdminUrl = () => {
      const raw = window.location.hash.startsWith('#/')
        ? window.location.hash.slice(1)
        : stripBase(window.location.pathname);
      if (/^\/admin(\/|$|\?)/i.test(raw)) {
        window.history.replaceState(null, '', withBase('/'));
      }
    };
    normalizeLegacyAdminUrl();
    const onPopOrHash = () => {
      normalizeLegacyAdminUrl();
      setRoute(parseCurrentRoute());
      setMobileMenuOpen(false);
      if (!pendingScrollRef.current) {
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('popstate', onPopOrHash);
    window.addEventListener('hashchange', onPopOrHash);
    return () => {
      window.removeEventListener('popstate', onPopOrHash);
      window.removeEventListener('hashchange', onPopOrHash);
    };
  }, []);

  useEffect(() => {
    if (route.path !== '/') return;
    if (pendingScrollRef.current) {
      const targetId = pendingScrollRef.current;
      pendingScrollRef.current = null;
      manualLockUntilRef.current = Date.now() + 900;
      setActiveHomeSection(targetId);
      const t = window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => window.clearTimeout(t);
    }
  }, [route.path]);

  useEffect(() => {
    if (route.path !== '/') {
      setActiveHomeSection('');
      return;
    }
    const ids = ['training', 'product-showcase', 'events', 'team', 'about'];
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      if (Date.now() < manualLockUntilRef.current) return;
      if (window.scrollY < 260) {
        setActiveHomeSection('');
        return;
      }
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveHomeSection('about');
        return;
      }
      const anchorY = Math.min(240, window.innerHeight * 0.34);
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= anchorY) {
          current = id;
        }
      }
      setActiveHomeSection(current);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [route.path]);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('granger_theme');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('granger_accordion', openAccordion ?? 'none');
    } catch {
      // ignore
    }
  }, [openAccordion]);

  useEffect(() => {
    try {
      localStorage.setItem('granger_metric', activeMetric);
    } catch {
      // ignore
    }
  }, [activeMetric]);

  useEffect(() => {
    try {
      sessionStorage.setItem('granger_active_event', String(activeEventIdx));
    } catch {
      // ignore
    }
  }, [activeEventIdx]);

  useEffect(() => {
    try {
      localStorage.setItem('granger_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (promoCode) localStorage.setItem('granger_promo_code', promoCode);
      else localStorage.removeItem('granger_promo_code');
    } catch {
      // ignore
    }
  }, [promoCode]);

  useEffect(() => {
    try {
      localStorage.setItem('granger_favorites', JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('granger_registrations', JSON.stringify(registrations));
    } catch {
      // ignore
    }
  }, [registrations]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setCartOpen(false);
        setMobileMenuOpen(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const addToCart = useCallback(
    (p: ProductItem, qtyToAdd = 1, variant?: string) => {
      const live = products.find((x) => x.id === p.id) || p;
      const chosenVariant = variant || getProductVariants(live).options[0];
      const liveStock = Number.isFinite(Number(live.stock)) ? Math.max(0, Math.floor(Number(live.stock))) : 0;
      if (liveStock <= 0) {
        showToast(`${live.name} is out of stock`);
        return false;
      }
      const parsedQty = Number(qtyToAdd);
      const safeAddReq = Number.isFinite(parsedQty) && parsedQty >= 1 ? Math.floor(parsedQty) : 1;
      const totalForProduct = cart
        .filter((x) => x.id === live.id)
        .reduce((sum, x) => sum + x.qty, 0);
      if (totalForProduct >= liveStock) {
        showToast(`Maximum stock (${liveStock}) already in cart`);
        return false;
      }
      const allowedAdd = Math.min(safeAddReq, liveStock - totalForProduct);
      const targetKey = cartItemKey({ id: live.id, variant: chosenVariant });
      setCart((prev) => {
        const prevTotal = prev
          .filter((x) => x.id === live.id)
          .reduce((sum, x) => sum + x.qty, 0);
        const cap = Math.max(0, liveStock - prevTotal);
        if (cap <= 0) return prev;
        const addAmt = Math.min(safeAddReq, cap);
        const existing = prev.find((x) => cartItemKey(x) === targetKey);
        if (existing) {
          return prev.map((x) =>
            cartItemKey(x) === targetKey
              ? {
                  ...x,
                  qty: x.qty + addAmt,
                  price: live.price,
                  name: live.name,
                  image: live.image,
                  sku: live.sku,
                  category: live.category,
                  variant: chosenVariant,
                }
              : x
          );
        }
        return [
          ...prev,
          {
            id: live.id,
            sku: live.sku,
            name: live.name,
            price: live.price,
            image: live.image,
            category: live.category,
            qty: addAmt,
            variant: chosenVariant,
          },
        ];
      });
      const label =
        chosenVariant && chosenVariant !== 'Standard'
          ? `${live.name} (${chosenVariant})`
          : live.name;
      showToast(
        allowedAdd < safeAddReq
          ? `Added ${allowedAdd}× ${label} (stock limit: ${liveStock})`
          : `Added ${label} to cart`
      );
      return true;
    },
    [cart, products, showToast]
  );

  const updateCartQty = useCallback(
    (lineKey: string, delta: number) => {
      if (!Number.isFinite(delta) || Math.trunc(delta) === 0) return;
      const step = Math.trunc(delta);
      const currentTarget = cart.find((item) => cartItemKey(item) === lineKey);
      if (!currentTarget) return;
      const prod = products.find((p) => p.id === currentTarget.id);
      const maxStock = prod ? Math.max(0, Math.floor(Number(prod.stock))) : 99;
      const otherQty = cart
        .filter((item) => item.id === currentTarget.id && cartItemKey(item) !== lineKey)
        .reduce((sum, item) => sum + item.qty, 0);
      const maxForLine = Math.max(0, maxStock - otherQty);
      if (currentTarget.qty + step > maxForLine) {
        showToast(`Only ${maxStock} unit(s) available in stock`);
      }
      setCart((prev) => {
        const targetItem = prev.find((item) => cartItemKey(item) === lineKey);
        if (!targetItem) return prev;
        const prevOther = prev
          .filter((item) => item.id === targetItem.id && cartItemKey(item) !== lineKey)
          .reduce((sum, item) => sum + item.qty, 0);
        const cap = Math.max(0, maxStock - prevOther);
        return prev
          .map((item) => {
            if (cartItemKey(item) !== lineKey) return item;
            const nextQty = Math.min(cap, item.qty + step);
            return { ...item, qty: nextQty };
          })
          .filter((item) => item.qty > 0);
      });
    },
    [cart, products, showToast]
  );

  const removeFromCart = useCallback((lineKey: string) => {
    setCart((prev) => prev.filter((item) => cartItemKey(item) !== lineKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode('');
    showToast('Cart cleared');
  }, [showToast]);

  const applyPromoCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const res = calcDiscount(subtotal, rawCode);
      if (res.error) {
        return { ok: false, message: res.error };
      }
      if (!res.code) {
        return { ok: false, message: 'Enter a demo promo code (ZMASH10 or COURT15).' };
      }
      setPromoCode(res.code);
      showToast(`Promo ${res.code} applied (−$${res.amount})`);
      return { ok: true, message: `Applied ${res.code} (${res.label}).` };
    },
    [cart, showToast]
  );

  const clearPromoCode = useCallback(() => {
    setPromoCode('');
    showToast('Promo code removed');
  }, [showToast]);

  const toggleFavorite = useCallback(
    (id: string, label: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? `Removed ${label} from saved` : `Saved ${label}`);
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [showToast]
  );

  const addRegistration = useCallback(
    (entry: Omit<LocalRegistration, 'id' | 'createdAt'>) => {
      setRegistrations((prev) => [
        { ...entry, id: Date.now(), createdAt: new Date().toLocaleDateString() },
        ...prev,
      ]);
      showToast(`${entry.type} saved locally`);
    },
    [showToast]
  );

  const placeOrder = useCallback(
    ({
      customer: cust,
      shippingMethodId,
      paymentMethodId,
      notes,
      saveDetails,
    }: {
      customer: CustomerInfo;
      shippingMethodId: string;
      paymentMethodId: string;
      notes: string;
      saveDetails: boolean;
    }): OrderRecord | null => {
      if (cart.length === 0) return null;
      const qtyByProduct: Record<string, number> = {};
      for (const item of cart) {
        qtyByProduct[item.id] = (qtyByProduct[item.id] || 0) + item.qty;
      }
      for (const [productId, orderedQty] of Object.entries(qtyByProduct)) {
        const prod = products.find((p) => p.id === productId);
        if (!prod || prod.stock < orderedQty) {
          showToast(`Insufficient stock for ${prod ? prod.name : productId}`);
          return null;
        }
      }
      const shipObj = SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0];
      const payObj = PAYMENT_METHODS.find((m) => m.id === paymentMethodId) || PAYMENT_METHODS[0];
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      const disc = calcDiscount(subtotal, promoCode);
      const discountedSubtotal = Math.max(0, subtotal - disc.amount);
      const shippingFee = calcShipping(discountedSubtotal, shipObj.id);
      const existingIds = new Set(orders.map((o) => o.orderId));
      let orderId = '';
      for (let attempt = 0; attempt < 10; attempt += 1) {
        const candidate = `GRG-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}${String(Date.now() + attempt).slice(-1)}`;
        if (!existingIds.has(candidate)) {
          orderId = candidate;
          break;
        }
      }
      if (!orderId) orderId = `GRG-${new Date().getFullYear()}-${Date.now()}`;
      const order: OrderRecord = {
        orderId,
        displayDate: new Date().toLocaleString(),
        customer: sanitizeCustomer(cust),
        shippingMethod: shipObj.label,
        shippingMethodId: shipObj.id,
        shippingFee,
        paymentMethod: payObj.label,
        paymentMethodId: payObj.id,
        paymentStatus:
          payObj.id === 'bank' || payObj.id === 'cod'
            ? 'Pending Local Confirmation'
            : 'Demo Record — No Payment Charged',
        orderStatus: 'Processing',
        notes,
        items: cart.map((i) => ({ ...i })),
        subtotal,
        discountCode: disc.code || undefined,
        discountAmount: disc.amount || undefined,
        total: discountedSubtotal + shippingFee,
      };
      const updatedProducts = products.map((p) => {
        const orderedQty = qtyByProduct[p.id] || 0;
        return orderedQty > 0 ? { ...p, stock: Math.max(0, p.stock - orderedQty) } : p;
      });
      setProducts(updatedProducts);
      const nextOrders = [order, ...orders];
      setOrders(nextOrders);
      if (saveDetails) {
        setCustomer(cust);
        try {
          localStorage.setItem('granger_customer', JSON.stringify(cust));
        } catch {
          // ignore
        }
      }
      setCart([]);
      setPromoCode('');
      try {
        localStorage.setItem('granger_products_store', JSON.stringify(updatedProducts));
        localStorage.setItem('granger_orders', JSON.stringify(nextOrders));
      } catch {
        // ignore
      }
      showToast(`Demo order ${order.orderId} saved locally`);
      return order;
    },
    [cart, orders, products, promoCode, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, orderStatus?: OrderRecord['orderStatus'], paymentStatus?: OrderRecord['paymentStatus']) => {
      setOrders((prev) => {
        const next = prev.map((o) =>
          o.orderId === orderId
            ? { ...o, orderStatus: orderStatus ?? o.orderStatus, paymentStatus: paymentStatus ?? o.paymentStatus }
            : o
        );
        try {
          localStorage.setItem('granger_orders', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      showToast(`Updated ${orderId}`);
    },
    [showToast]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart]);

  const featuredPrograms = TRAINING.slice(0, 4);
  const currentProgram = featuredPrograms[programIdx % featuredPrograms.length];
  const metric = ACTIVITY_METRICS[activeMetric];
  const homeEvents = EVENTS.slice(0, 5);
  const currentEvent = homeEvents[activeEventIdx] || homeEvents[0];
  const currentReview = TESTIMONIALS[reviewIdx % TESTIMONIALS.length];
  const isEventSaved = favorites.includes(currentEvent.id);

  const searchPool = useMemo(
    () => [
      ...products.map((p) => ({
        label: p.name,
        meta: `Product · ${p.sku} · $${p.price} · Stock ${p.stock}`,
        to: `/product/${p.id}`,
      })),
      ...TRAINING.map((t) => ({
        label: t.title,
        meta: `Training · ${t.level} · $${t.price}`,
        to: `/training/${t.id}`,
      })),
      ...EVENTS.map((ev) => ({
        label: ev.title,
        meta: `Event · ${ev.category} · ${ev.date}`,
        to: `/events/${ev.id}`,
      })),
      ...TEAM.map((m) => ({
        label: m.name,
        meta: `Team · ${m.role}`,
        to: '#team',
      })),
    ],
    [products]
  );

  const q = searchQuery.trim().toLowerCase();
  const searchResults = q
    ? searchPool.filter((item) => `${item.label} ${item.meta}`.toLowerCase().includes(q))
    : searchPool.slice(0, 8);

  const isHome = route.path === '/';
  const navItems: Array<{
    label: string;
    to: string;
    sectionId: string;
    badge?: string;
    match: string;
  }> = [
    { label: 'Product', to: '/product', sectionId: 'product-showcase', badge: 'New', match: 'product' },
    { label: 'Training', to: '/training', sectionId: 'training', match: 'training' },
    { label: 'Events', to: '/events', sectionId: 'events', match: 'events' },
    { label: 'Team', to: '/team', sectionId: 'team', match: 'team' },
    { label: 'About', to: '/about', sectionId: 'about', match: 'about' },
  ];

  const sharedSubProps = {
    navigate,
    products,
    categories,
    cart,
    favorites,
    toggleFavorite,
    addToCart,
    registrations,
    addRegistration,
  };

  const renderPageContent = () => {
    const [section, id] = route.segments;

    if (!section) return null; // Home rendered inline below

    if (section === 'product' || section === 'products') {
      return id ? (
        <ProductDetailView {...sharedSubProps} id={id} />
      ) : (
        <ProductsView
          {...sharedSubProps}
          initialCategory={route.query.get('category') || undefined}
        />
      );
    }
    if (section === 'cart') {
      return (
        <CartView
          navigate={navigate}
          products={products}
          cart={cart}
          promoCode={promoCode}
          applyPromoCode={applyPromoCode}
          clearPromoCode={clearPromoCode}
          updateCartQty={updateCartQty}
          removeFromCart={removeFromCart}
          clearCart={clearCart}
        />
      );
    }
    if (section === 'checkout') {
      return (
        <CheckoutView
          navigate={navigate}
          cart={cart}
          promoCode={promoCode}
          customer={customer}
          placeOrder={placeOrder}
        />
      );
    }
    if (section === 'order-confirmation') {
      return (
        <OrderConfirmationView
          navigate={navigate}
          orders={orders}
          orderId={route.query.get('order') || undefined}
        />
      );
    }
    if (section === 'orders') {
      return (
        <OrdersView
          navigate={navigate}
          orders={orders}
          updateOrderStatus={updateOrderStatus}
        />
      );
    }
    if (section === 'training') {
      return id ? (
        <TrainingDetailView {...sharedSubProps} id={id} />
      ) : (
        <TrainingView {...sharedSubProps} />
      );
    }
    if (section === 'events') {
      return id ? (
        <EventDetailView {...sharedSubProps} id={id} />
      ) : (
        <EventsView
          {...sharedSubProps}
          initialCategory={route.query.get('category') || undefined}
        />
      );
    }
    if (section === 'team') {
      return id ? (
        <TeamDetailView {...sharedSubProps} id={id} />
      ) : (
        <TeamView {...sharedSubProps} />
      );
    }
    if (section === 'activity') {
      return (
        <ActivityView navigate={navigate} initialTab={route.query.get('tab') || undefined} />
      );
    }
    if (section === 'about') return <AboutView navigate={navigate} />;
    if (section === 'testimonials') return <TestimonialsView navigate={navigate} />;
    if (section === 'resources') return <ResourcesView {...sharedSubProps} />;
    if (section === 'contact') return <ContactView {...sharedSubProps} />;

    return (
      <section className="w-full px-4 sm:px-8 lg:px-12 py-20">
        <div className="bg-white dark:bg-[#1A1D24] rounded-[30px] p-12 text-center">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
            404 · Page Not Found
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium">We couldn’t find that page.</h1>
          <p className="mt-2 text-sm text-[#5A5F69] dark:text-neutral-400">
            The route <code>{route.path}</code> does not exist in the ZMASH badminton platform.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
          >
            Return Home
          </button>
        </div>
      </section>
    );
  };

  const renderHeader = (overlay: boolean) => (
    <header
      className={
        overlay
          ? 'absolute top-0 left-0 right-0 z-40 px-4 sm:px-8 lg:px-12 text-white'
          : 'sticky top-0 z-30 w-full px-4 sm:px-8 lg:px-12 bg-white/95 md:bg-[#149EB8] backdrop-blur-md text-[#050505] md:text-white border-b border-black/8 md:border-white/15'
      }
    >
      {!overlay && (
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none"
        >
          <img
            src={IMAGES.hero}
            alt=""
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,42,56,0.34)_0%,rgba(5,42,56,0.16)_100%)]" />
        </div>
      )}

      <div
        className={`relative z-10 flex items-center justify-between ${
          overlay ? 'h-14 lg:h-16 border-b border-white/25' : 'h-16'
        }`}
      >
        <div className="flex items-center gap-8 lg:gap-16">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 font-display text-[19px] lg:text-[21px] font-medium tracking-[-0.03em] whitespace-nowrap shrink-0"
            aria-label="ZMASH Home"
          >
            {overlay ? (
              <img
                src={withBase('/brand/zmash-logo-light.svg')}
                alt=""
                width={22}
                height={22}
                className="w-[21px] h-[21px] lg:w-[23px] lg:h-[23px] object-contain shrink-0"
              />
            ) : (
              <>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#149EB8] shrink-0 md:hidden">
                  <img
                    src={withBase('/brand/zmash-logo-light.svg')}
                    alt=""
                    width={18}
                    height={18}
                    className="w-[18px] h-[18px] object-contain"
                  />
                </span>
                <img
                  src={withBase('/brand/zmash-logo-light.svg')}
                  alt=""
                  width={22}
                  height={22}
                  className="w-[23px] h-[23px] object-contain shrink-0 hidden md:block"
                />
              </>
            )}
            <span>ZMASH</span>
          </button>
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-normal">
            {navItems.map((item) => {
              const active = isHome
                ? activeHomeSection === item.sectionId
                : route.segments[0] === item.match;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => scrollToSection(item.sectionId)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap transition-opacity underline-offset-[6px] decoration-[1.5px] hover:underline focus-visible:underline ${
                    active ? 'opacity-100 underline font-medium' : 'opacity-95 hover:opacity-100'
                  }`}
                >
                  {item.label}
                  {item.badge && (
                    <span className="bg-[#FF4D0B] text-white text-[9px] font-bold px-1.5 py-[2px] rounded-full leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-1 p-1 rounded-full ${
              overlay
                ? 'bg-white/25 backdrop-blur-md'
                : 'bg-[#F3F4F8] border border-black/6 md:bg-white/25 md:border-transparent md:backdrop-blur-md'
            }`}
          >
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search badminton catalog"
              title="Search (Ctrl+K)"
              className={`w-7 h-7 sm:w-6 sm:h-6 rounded-full flex items-center justify-center hover:scale-105 transition-transform ${
                overlay ? 'text-white' : 'text-[#050505] md:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              title="Shopping Cart"
              className={`relative w-7 h-7 sm:w-6 sm:h-6 rounded-full flex items-center justify-center hover:scale-105 transition-transform ${
                overlay
                  ? 'bg-white text-[#050505]'
                  : 'bg-[#050505] text-white md:bg-white md:text-[#050505]'
              }`}
            >
              <ShoppingBag className="w-3 h-3" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF4D0B] text-white text-[9px] font-bold flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            className={`md:hidden w-9 h-9 rounded-full flex items-center justify-center ${
              overlay
                ? 'bg-white/20 text-white backdrop-blur-md'
                : 'bg-[#F3F4F8] text-[#050505]'
            }`}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {overlay && (
        <div className="h-9 lg:h-10 flex items-center justify-between text-[9.5px] lg:text-[10px] font-medium tracking-[0.07em] lg:tracking-[0.08em] uppercase">
          <span className="opacity-90">CUSTOM BADMINTON WELLNESS</span>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="underline underline-offset-4 hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            GET IN TOUCH
          </button>
        </div>
      )}

      {mobileMenuOpen && (
        <nav className="relative z-10 md:hidden my-2 p-4 rounded-2xl bg-[#052634]/95 text-white backdrop-blur-md flex flex-col items-start gap-3 text-sm">
          <button
            type="button"
            className="text-left underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
            onClick={() => navigate('/')}
          >
            Home
          </button>
          {navItems.map((item) => (
            <button
              key={item.to}
              type="button"
              className="text-left underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
              onClick={() => scrollToSection(item.sectionId)}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="text-left underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
            onClick={() => navigate('/cart')}
          >
            Shopping Cart ({cartCount})
          </button>
          <button
            type="button"
            className="text-left underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
            onClick={() => navigate('/orders')}
          >
            My Orders
          </button>
          <button
            type="button"
            className="text-left underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
            onClick={() => navigate('/activity')}
          >
            Activity Tracker
          </button>
          <button
            type="button"
            className="text-left underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
            onClick={() => navigate('/resources')}
          >
            Resources &amp; Saved
          </button>
          <button
            type="button"
            className="text-left underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
            onClick={() => navigate('/contact')}
          >
            Contact
          </button>
          <button
            type="button"
            className="text-left text-[#FF4D0B] font-medium underline-offset-[5px] decoration-[1.5px] hover:underline focus-visible:underline"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(true);
            }}
          >
            Search Catalog (Ctrl+K)
          </button>
        </nav>
      )}
    </header>
  );

  return (
    <div
      className={`min-h-screen w-full text-[#050505] dark:text-[#F4F6FA] transition-colors duration-200 overflow-x-hidden flex flex-col ${
        isHome ? 'bg-[#E4E7EE] dark:bg-[#111318]' : 'bg-white dark:bg-[#16181E]'
      }`}
    >
      {!isHome && renderHeader(false)}

      {isHome ? (
        <>
          {/* SECTION 1: HEADER & HERO */}
          <section className="relative w-full bg-[#149EB8]" id="top">
            {renderHeader(true)}

            {/* Mobile hero: full editorial presence, uncropped wordmark, readable typography */}
            <div className="md:hidden relative w-full h-[74svh] min-h-[520px] max-h-[620px] overflow-hidden bg-[#149EB8] flex flex-col justify-between pt-[108px]">
              <img
                src={IMAGES.hero}
                alt="Turquoise badminton court with diagonal golden line and feather shuttlecock"
                className="absolute inset-0 w-full h-full object-cover object-[60%_50%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,42,56,0.44)_0%,rgba(5,42,56,0.16)_38%,rgba(5,42,56,0.06)_64%,rgba(5,42,56,0.28)_100%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,42,56,0.26)_0%,rgba(5,42,56,0.06)_52%,rgba(5,42,56,0)_76%)]"
              />

              <div className="relative z-10 px-5 text-white max-w-[320px] pointer-events-none">
                <h1 className="font-display text-[clamp(30px,8.6vw,42px)] font-normal leading-[1.06] tracking-[-0.03em] drop-shadow-[0_2px_16px_rgba(5,35,48,0.3)]">
                  A new species
                  <br />
                  of sportainment.
                </h1>
                <p className="mt-3 flex items-center gap-2 text-[12.5px] leading-snug text-white/95 drop-shadow-[0_1px_10px_rgba(5,35,48,0.35)]">
                  <span className="w-5 h-5 rounded-full bg-[#FF4D0B] text-white inline-flex items-center justify-center shrink-0">
                    <Zap className="w-2.5 h-2.5 fill-current" />
                  </span>
                  <span>Improve your footwork — smash &amp; rally well</span>
                </p>
              </div>

              <div className="relative z-10 w-full px-2 pb-3 pointer-events-none">
                <svg
                  viewBox="0 0 1376 310"
                  className="w-full h-auto block"
                  aria-label="ZMASH"
                >
                  <text
                    x="688"
                    y="258"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: '328px',
                      fontWeight: 500,
                      letterSpacing: '-12px',
                    }}
                  >
                    ZMASH
                  </text>
                </svg>
              </div>
            </div>

            {/* Desktop & tablet hero: exact original 1376x768 SVG composition */}
            <div className="hidden md:block relative w-full aspect-[1376/768] max-h-[780px] overflow-hidden [container-type:inline-size]">
              <svg
                className="absolute inset-0 w-full h-full block"
                viewBox="0 0 1376 768"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="Turquoise badminton court with diagonal golden line and feather shuttlecock overlapping the ZMASH wordmark"
              >
                <defs>
                  <clipPath id="shuttleClip">
                    <path d="M758,472 C748,496 768,526 802,526 C830,526 844,504 868,472 L958,408 L1048,334 L1022,272 L912,210 L862,190 L824,234 L794,412 Z" />
                  </clipPath>
                  <linearGradient id="heroScrim" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#052a38" stopOpacity="0.34" />
                    <stop offset="32%" stopColor="#052a38" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#052a38" stopOpacity="0.14" />
                  </linearGradient>
                </defs>
                <image
                  href={IMAGES.hero}
                  x="0"
                  y="0"
                  width="1376"
                  height="768"
                  preserveAspectRatio="xMidYMid slice"
                />
                <rect width="1376" height="768" fill="url(#heroScrim)" />
                <text
                  x="688"
                  y="704"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: '328px',
                    fontWeight: 500,
                    letterSpacing: '-12px',
                  }}
                >
                  ZMASH
                </text>
                <image
                  href={IMAGES.hero}
                  x="0"
                  y="0"
                  width="1376"
                  height="768"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#shuttleClip)"
                />
              </svg>

              <div className="absolute left-[8%] lg:left-[11%] top-[25%] z-10 text-white max-w-sm pointer-events-none">
                <h1 className="font-display text-[clamp(26px,3.25cqw,42px)] font-normal leading-[1.08] tracking-[-0.03em] drop-shadow-sm">
                  A new species
                  <br />
                  of sportainment.
                </h1>
                <p className="mt-3 flex items-center gap-2 text-[clamp(11px,1.05cqw,12.5px)] text-white/95">
                  <span className="w-5 h-5 rounded-full bg-[#FF4D0B] text-white inline-flex items-center justify-center shrink-0">
                    <Zap className="w-2.5 h-2.5 fill-current" />
                  </span>
                  <span>Improve your footwork — smash &amp; rally well</span>
                </p>
              </div>
            </div>
          </section>

          <main className="w-full max-w-none flex flex-col">
            {/* SECTION 2: THE BENEFIT */}
            <section id="benefit" className="w-full px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                <div className="lg:col-span-5 pt-2">
                  <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
                    THE BENEFIT
                  </p>
                  <h2 className="mt-3.5 font-display text-[32px] sm:text-[40px] xl:text-[46px] font-medium leading-[1.08] tracking-[-0.035em]">
                    Explore{' '}
                    <span className="inline-flex w-[54px] h-[32px] sm:w-[64px] sm:h-[36px] rounded-full overflow-hidden align-middle -translate-y-1 shadow-sm">
                      <img
                        src={IMAGES.clay}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </span>{' '}
                    our
                    <br />
                    flexible of activity.
                  </h2>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/resources')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#1A1D24] border border-black/8 dark:border-white/10 text-[11.5px] font-medium hover:border-[#FF4D0B] transition-colors"
                    >
                      <Utensils className="w-3.5 h-3.5" />
                      Eating After the Game
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/product/match-jersey-pro')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-[#1A1D24] border border-black/8 dark:border-white/10 text-[11.5px] font-medium hover:border-[#FF4D0B] transition-colors"
                    >
                      <Shirt className="w-3.5 h-3.5" />
                      Game Jersey
                    </button>
                  </div>

                  <div className="mt-9 flex flex-col gap-2.5">
                    <div
                      className={`rounded-2xl border transition-colors ${
                        openAccordion === 'connections'
                          ? 'bg-white dark:bg-[#1A1D24] border-black/8 dark:border-white/10 shadow-sm'
                          : 'bg-white/45 dark:bg-white/5 border-black/8 dark:border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={openAccordion === 'connections'}
                        onClick={() =>
                          setOpenAccordion((prev) =>
                            prev === 'connections' ? null : 'connections'
                          )
                        }
                        className="w-full px-5 py-4 flex items-center justify-between font-display text-base font-medium text-left"
                      >
                        <span>Connections</span>
                        <span className="text-xl font-normal leading-none">
                          {openAccordion === 'connections' ? '−' : '+'}
                        </span>
                      </button>
                      {openAccordion === 'connections' && (
                        <div className="px-5 pb-4 text-[13px] leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                          <p>
                            Built to connect badminton players — doubles partners, certified
                            coaches, and open courts that keep every rally moving forward.
                          </p>
                          <button
                            type="button"
                            onClick={() => scrollToSection('team')}
                            className="mt-2 text-xs font-semibold text-[#149EB8] hover:underline"
                          >
                            Meet our coaching team →
                          </button>
                        </div>
                      )}
                    </div>

                    <div
                      className={`rounded-2xl border transition-colors ${
                        openAccordion === 'package'
                          ? 'bg-white dark:bg-[#1A1D24] border-black/8 dark:border-white/10 shadow-sm'
                          : 'bg-white/45 dark:bg-white/5 border-black/8 dark:border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={openAccordion === 'package'}
                        onClick={() =>
                          setOpenAccordion((prev) => (prev === 'package' ? null : 'package'))
                        }
                        className="w-full px-5 py-4 flex items-center justify-between font-display text-base font-medium text-left"
                      >
                        <span>Sport Package</span>
                        <span className="text-xl font-normal leading-none">
                          {openAccordion === 'package' ? '−' : '+'}
                        </span>
                      </button>
                      {openAccordion === 'package' && (
                        <div className="px-5 pb-4 text-[13px] leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                          <p>
                            Seasonal passes bundling indoor court bookings, feather shuttlecock
                            tubes, racket stringing checks, and weekend tournament entries.
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate('/training/sport-package-pass')}
                            className="mt-2 text-xs font-semibold text-[#FF4D0B] hover:underline"
                          >
                            Open All-Access Sport Package →
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white dark:bg-[#1A1D24] rounded-[30px] p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-6 items-stretch">
                  <div className="sm:col-span-6 flex flex-col justify-between py-2 px-1">
                    <div>
                      <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.06em]">
                        <span className="w-5 h-5 rounded-full bg-[#FF4D0B]/15 text-[#FF4D0B] inline-flex items-center justify-center">
                          <Clock className="w-3 h-3" />
                        </span>
                        EST — 2026
                      </p>
                      <p className="mt-4 text-[13px] leading-relaxed text-[#5A5F69] dark:text-neutral-400 max-w-[240px]">
                        Smart badminton features built to sharpen split-steps, net touch, and
                        everyday rally precision.
                      </p>
                    </div>

                    <div className="mt-10">
                      <h3 className="font-display text-[28px] sm:text-[32px] font-medium leading-[1.08] tracking-[-0.03em]">
                        Visionary
                        <br />
                        Precision Play
                      </h3>
                      <button
                        type="button"
                        onClick={() => navigate('/training')}
                        className="mt-5 w-full px-5 py-3.5 rounded-full bg-[#050505] dark:bg-[#FF4D0B] text-white text-xs font-medium flex items-center justify-between hover:opacity-90 transition-opacity"
                      >
                        <span>Join Now!</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-6 relative rounded-[22px] overflow-hidden min-h-[340px]">
                    <img
                      src={IMAGES.clay}
                      alt="Terracotta badminton court with three white feather shuttlecocks"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => navigate('/product')}
                      className="absolute top-3.5 right-3.5 px-3 py-1.5 rounded-full bg-white text-[#050505] text-[10.5px] font-semibold inline-flex items-center gap-1.5 shadow-sm hover:scale-105 transition-transform"
                    >
                      <Calendar className="w-3 h-3" />
                      Court Pass Sale
                    </button>
                    <div className="absolute left-3.5 bottom-3.5 w-[166px] rounded-[18px] bg-white/95 text-[#050505] p-3.5 shadow-xl">
                      <span className="block text-[10px] text-neutral-500">Badminton Court</span>
                      <div className="mt-1 mb-2.5 flex items-baseline gap-1.5">
                        <strong className="font-display text-[26px] font-medium tabular-nums leading-none">
                          86%
                        </strong>
                        <span className="text-[10.5px] text-neutral-500">Member</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/training/sport-package-pass')}
                        className="w-full py-1.5 rounded-full bg-[#45A6D5] text-white text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 hover:bg-[#3695c4] transition-colors"
                      >
                        <Zap className="w-3 h-3 fill-current" />
                        Boost
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 3: THE PROGRAM / TRAINING */}
            <section id="training" className="w-full scroll-mt-4">
              <div className="w-full bg-white dark:bg-[#1A1D24] px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/events?category=Challenge')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-[11.5px] font-medium hover:bg-[#FF4D0B] hover:text-white transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      Shuttle Challenges
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/events?category=Tournament')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-[11.5px] font-medium hover:bg-[#FF4D0B] hover:text-white transition-colors"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      Doubles Tournaments
                    </button>
                  </div>
                  <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
                    THE PROGRAM
                  </p>
                </div>

                <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                  <h2 className="font-display text-[30px] sm:text-[40px] lg:text-[46px] font-medium leading-[1.08] tracking-[-0.035em]">
                    Elevate your{' '}
                    <span className="inline-flex w-[56px] h-[32px] sm:w-[66px] sm:h-[36px] rounded-full overflow-hidden align-middle -translate-y-1 shadow-sm">
                      <img
                        src={IMAGES.hero}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover object-[66%_45%]"
                      />
                    </span>{' '}
                    badminton
                    <br />
                    with handpicked featured.
                  </h2>
                  <p className="text-[12.5px] leading-relaxed text-[#5A5F69] dark:text-neutral-400 lg:text-right max-w-xs lg:whitespace-nowrap">
                    Your badminton journey starts
                    <br />
                    right here with us and the crew.
                  </p>
                </div>

                <div
                  className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight')
                      setProgramIdx((i) => (i + 1) % featuredPrograms.length);
                    if (e.key === 'ArrowLeft')
                      setProgramIdx(
                        (i) => (i - 1 + featuredPrograms.length) % featuredPrograms.length
                      );
                  }}
                >
                  <div className="lg:col-span-3 flex flex-col justify-between gap-8 py-1">
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="font-display text-[72px] leading-[0.95] tracking-[-0.04em] tabular-nums">
                          {String((programIdx % featuredPrograms.length) + 1).padStart(2, '0')}
                        </span>
                        <span className="text-lg text-neutral-400">/{TRAINING.length}</span>
                      </div>
                      <p className="mt-3 text-xs leading-snug text-[#5A5F69] dark:text-neutral-400">
                        {currentProgram.level}
                        <br />
                        {currentProgram.format} · {currentProgram.duration}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label="Previous program"
                        onClick={() =>
                          setProgramIdx(
                            (i) => (i - 1 + featuredPrograms.length) % featuredPrograms.length
                          )
                        }
                        className="w-11 h-11 rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-[#232730] flex items-center justify-center hover:scale-105 transition-transform"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next program"
                        onClick={() => setProgramIdx((i) => (i + 1) % featuredPrograms.length)}
                        className="w-11 h-11 rounded-full bg-[#FF4D0B] text-white flex items-center justify-center hover:scale-105 transition-transform"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-4 rounded-[24px] bg-[#050505] text-white p-7 flex flex-col justify-between min-h-[290px]">
                    <p className="font-display text-[22px] sm:text-[24px] leading-[1.24] tracking-[-0.02em]">
                      The coach experts and simple software for faster badminton footwork.{' '}
                      <span className="inline-flex items-center align-middle mx-0.5 -space-x-1.5">
                        <span className="w-6 h-6 rounded-full bg-[#45A6D5] border-2 border-[#050505] text-[9px] font-bold inline-flex items-center justify-center">
                          A
                        </span>
                        <span className="w-6 h-6 rounded-full bg-[#FF4D0B] border-2 border-[#050505] text-[9px] font-bold inline-flex items-center justify-center">
                          M
                        </span>
                        <span className="w-6 h-6 rounded-full bg-[#149EB8] border-2 border-[#050505] text-[9px] font-bold inline-flex items-center justify-center">
                          K
                        </span>
                      </span>
                    </p>
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => navigate('/events')}
                        className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#FF4D0B] transition-colors"
                      >
                        <Radio className="w-3.5 h-3.5" />
                        Live Courts
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/training')}
                        className="px-3 py-1 rounded-full border border-white/35 text-[11px] hover:bg-white hover:text-[#050505] transition-colors"
                      >
                        All Programs
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/training/${currentProgram.id}`)}
                    className="lg:col-span-5 relative rounded-[24px] overflow-hidden min-h-[290px] text-white text-left group"
                  >
                    <img
                      src={currentProgram.image}
                      alt={currentProgram.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/15 to-black/70" />
                    <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-white/25 backdrop-blur-md text-[10px] font-medium">
                      {currentProgram.venue}
                    </span>
                    <div className="absolute top-3.5 right-3.5 rounded-2xl bg-white/95 text-[#050505] px-3.5 py-2.5 flex flex-col items-center">
                      <span className="w-4 h-4 rounded-full bg-[#FF4D0B] text-white inline-flex items-center justify-center mb-1">
                        <Zap className="w-2.5 h-2.5 fill-current" />
                      </span>
                      <strong className="text-sm font-semibold tabular-nums leading-none">
                        ${currentProgram.price}
                      </strong>
                      <span className="text-[9px] text-neutral-500 mt-0.5">
                        {currentProgram.duration}
                      </span>
                    </div>
                    <div className="absolute left-5 right-5 bottom-5">
                      <p className="text-[11px] opacity-90 mb-1">{currentProgram.members}</p>
                      <h3 className="font-display text-[26px] font-medium leading-[1.08] tracking-[-0.025em]">
                        {currentProgram.title}
                      </h3>
                      <p className="mt-2 inline-flex items-center gap-1 text-[10px] tracking-[0.06em] uppercase opacity-90">
                        <MapPin className="w-3 h-3" />
                        Open Training Details →
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </section>

            {/* SECTION 3B: HORIZONTAL PRODUCT SHOWCASE + RECOMMENDED PRODUCTS */}
            <HomeProductShowcase
              products={products}
              categories={categories}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
              addToCart={addToCart}
              navigate={navigate}
            />

            {/* SECTION 4: FEATURED ACTIVITY TRACKING */}
            <section id="features" className="w-full px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
              <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="lg:col-span-6 relative rounded-[30px] overflow-hidden aspect-[4/4.4]">
                  <img
                    src={IMAGES.skyNet}
                    alt="White badminton shuttlecock soaring above net against clear blue sky"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[86%] max-w-[350px] rounded-[24px] bg-white/95 backdrop-blur-md text-[#050505] p-6 shadow-2xl">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                        <Flame className="w-3.5 h-3.5 fill-current" />
                        {metric.title}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#FF4D0B] text-white text-[10px] font-semibold tabular-nums">
                        {metric.badge}
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <strong className="font-display text-[40px] font-medium tracking-[-0.04em] leading-none tabular-nums">
                        {metric.value}
                      </strong>
                      <span className="text-[13px] text-neutral-500">{metric.unit}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-neutral-500">{metric.sub}</p>

                    <svg
                      viewBox="0 0 320 90"
                      className="mt-3 w-full h-[88px] block"
                      preserveAspectRatio="none"
                      aria-label="Badminton performance trend chart"
                    >
                      <defs>
                        <linearGradient id="reactChartArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#FF4D0B" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#FF4D0B" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line
                        x1="0"
                        y1="22"
                        x2="320"
                        y2="22"
                        stroke="#E8EAF0"
                        strokeDasharray="3 4"
                      />
                      <line
                        x1="0"
                        y1="50"
                        x2="320"
                        y2="50"
                        stroke="#E8EAF0"
                        strokeDasharray="3 4"
                      />
                      <line
                        x1="0"
                        y1="78"
                        x2="320"
                        y2="78"
                        stroke="#E8EAF0"
                        strokeDasharray="3 4"
                      />
                      <path d={`${metric.path} L320 90 L0 90 Z`} fill="url(#reactChartArea)" />
                      <path
                        d={metric.path}
                        fill="none"
                        stroke="#FF4D0B"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                      {metric.dots.map(([cx, cy], idx) => (
                        <circle
                          key={idx}
                          cx={cx}
                          cy={cy}
                          r={idx === 1 ? 4 : 3.5}
                          fill={idx === 1 ? '#FF4D0B' : '#FFFFFF'}
                          stroke={idx === 1 ? '#FFFFFF' : '#FF4D0B'}
                          strokeWidth="2"
                        />
                      ))}
                    </svg>

                    <div className="mt-3 pt-3 border-t border-neutral-100 grid grid-cols-3 gap-2">
                      {metric.stats.map((st) => (
                        <div key={st.label}>
                          <span className="flex items-center gap-1 text-[10px] text-neutral-500">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D0B]" />
                            {st.label}
                          </span>
                          <div className="mt-0.5 flex items-baseline gap-0.5">
                            <strong className="font-display text-[17px] font-semibold tabular-nums">
                              {st.value}
                            </strong>
                            <span className="text-[9.5px] text-neutral-500">{st.unit}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-col justify-between gap-10">
                  <div>
                    <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
                      FEATURED FEATURES
                    </p>
                    <h2 className="mt-3.5 font-display text-[32px] sm:text-[42px] font-medium leading-[1.08] tracking-[-0.035em]">
                      Stay motivated with
                      <br />
                      rally{' '}
                      <span className="inline-flex w-[56px] h-[32px] sm:w-[66px] sm:h-[36px] rounded-full overflow-hidden align-middle -translate-y-1 shadow-sm">
                        <img
                          src={IMAGES.skyNet}
                          alt=""
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </span>{' '}
                      tracking.
                    </h2>

                    <div className="mt-7 flex items-center gap-2.5" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeMetric === 'activity'}
                        aria-label="Activity summary"
                        onClick={() => setActiveMetric('activity')}
                        className={`w-12 h-12 rounded-full bg-white dark:bg-[#1A1D24] flex items-center justify-center border-2 transition-all ${
                          activeMetric === 'activity'
                            ? 'border-[#FF4D0B] scale-105'
                            : 'border-transparent hover:border-[#FF4D0B]/50'
                        }`}
                      >
                        <Activity className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeMetric === 'smash'}
                        aria-label="Smash speed"
                        onClick={() => setActiveMetric('smash')}
                        className={`w-12 h-12 rounded-full bg-white dark:bg-[#1A1D24] flex items-center justify-center border-2 transition-all ${
                          activeMetric === 'smash'
                            ? 'border-[#FF4D0B] scale-105'
                            : 'border-transparent hover:border-[#FF4D0B]/50'
                        }`}
                      >
                        <Zap className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeMetric === 'distance'}
                        aria-label="Court movement distance"
                        onClick={() => setActiveMetric('distance')}
                        className={`w-12 h-12 rounded-full bg-white dark:bg-[#1A1D24] flex items-center justify-center border-2 transition-all ${
                          activeMetric === 'distance'
                            ? 'border-[#FF4D0B] scale-105'
                            : 'border-transparent hover:border-[#FF4D0B]/50'
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/activity?tab=${activeMetric}`)}
                        className="px-2.5 py-1 rounded-full bg-[#FF4D0B] text-white text-[11px] font-semibold"
                      >
                        8+
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
                    <div>
                      <p className="text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                        Record — every rally, smash, and split-step to elevate match performance.
                      </p>
                      <span className="mt-3 block text-[11px] font-bold tracking-[0.06em]">
                        LOCAL JSON &amp; SYNC READY
                      </span>
                      <div className="mt-8 flex items-end gap-4">
                        <button
                          type="button"
                          onClick={() => navigate(`/activity?tab=${activeMetric}`)}
                          aria-label="Explore activity tracking"
                          className="w-[78px] h-[78px] rounded-full bg-[#FF4D0B] text-white flex items-center justify-center hover:scale-105 transition-transform"
                        >
                          <ArrowUpRight className="w-6 h-6" />
                        </button>
                        <span className="text-[10.5px] font-semibold leading-tight tracking-[0.06em]">
                          EXPLORE
                          <br />
                          MORE
                        </span>
                      </div>
                    </div>

                    <div className="rounded-[22px] overflow-hidden bg-white dark:bg-[#1A1D24] shadow-sm">
                      <div className="relative h-[182px] overflow-hidden">
                        <img
                          src={IMAGES.hero}
                          alt="Smash analytics preview"
                          loading="lazy"
                          className="w-full h-full object-cover object-[66%_45%] scale-[1.16]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-[#149EB8]/25 to-black/65" />
                        <span className="absolute top-2.5 right-3 text-[10px] font-semibold text-white">
                          • 2026
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate('/activity?tab=smash')}
                          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-full bg-white text-[#050505] text-[11px] font-semibold whitespace-nowrap hover:scale-105 transition-transform"
                        >
                          View More
                        </button>
                        <p className="absolute left-0 right-0 bottom-2.5 text-center text-[11px] tracking-[0.14em] text-white font-semibold">
                          SMASH TELEMETRY
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/activity?tab=smash')}
                        className="w-full py-3 flex items-center justify-center gap-1.5 text-xs font-semibold hover:text-[#FF4D0B] transition-colors"
                      >
                        <Zap className="w-3.5 h-3.5 text-[#FF4D0B] fill-current" />
                        Smash Analytics
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 5: CURRENT EVENTS */}
            <section id="events" className="w-full scroll-mt-4">
              <div className="w-full bg-[#050505] text-white px-4 sm:px-8 lg:px-12 py-14 lg:py-20 relative">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 flex flex-col items-start gap-4">
                    <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      CURRENT EVENTS
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('/events')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/25 text-[11.5px] font-semibold text-white hover:bg-[#FF4D0B] hover:border-[#FF4D0B] transition-colors"
                    >
                      View All Events
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h2 className="lg:col-span-8 font-display text-[28px] sm:text-[38px] lg:text-[44px] font-medium leading-[1.12] tracking-[-0.03em]">
                    To win over{' '}
                    <span className="inline-flex w-[54px] h-[30px] sm:w-[64px] sm:h-[34px] rounded-full overflow-hidden align-middle -translate-y-1">
                      <img
                        src={IMAGES.hero}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover object-[66%_45%]"
                      />
                    </span>{' '}
                    badminton-minded players with{' '}
                    <span className="inline-flex w-11 h-8 rounded-full bg-[#1B9E4B] text-white items-center justify-center align-middle -translate-y-0.5">
                      <Leaf className="w-4 h-4" />
                    </span>{' '}
                    feather craft and court technology.
                  </h2>
                </div>

                <div className="mt-12 relative">
                  <div className="flex flex-col">
                    {homeEvents.map((ev, idx) => {
                      const isActive = idx === activeEventIdx;
                      return (
                        <div
                          key={ev.id}
                          onMouseEnter={() => setActiveEventIdx(idx)}
                          onClick={() => setActiveEventIdx(idx)}
                          className={`w-full flex items-center justify-between gap-4 text-left transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#FF4D0B] rounded-[18px] px-4 sm:px-6 py-5 sm:py-6 border-b border-transparent'
                              : 'px-4 sm:px-6 py-4 sm:py-5 border-b border-white/15 hover:bg-white/5'
                          }`}
                        >
                          <div className="min-w-0 lg:pr-[340px] xl:pr-[390px]">
                            <span className="font-display text-[18px] sm:text-[24px] lg:text-[26px] font-normal block leading-snug">
                              {ev.title}
                            </span>
                            {isActive && (
                              <>
                                <span className="mt-1 block text-[11px] opacity-90">
                                  {ev.date} · {ev.location}
                                </span>
                                <span className="mt-3 flex flex-wrap gap-2">
                                  {ev.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="px-3 py-1 rounded-full border border-white/45 text-[11px] text-white"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </span>
                              </>
                            )}
                          </div>
                          <button
                            type="button"
                            aria-label={`Open ${ev.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/events/${ev.id}`);
                            }}
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform hover:scale-105 ${
                              isActive ? 'bg-white text-[#050505]' : 'text-white'
                            }`}
                          >
                            <ArrowUpRight className="w-5 h-5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div
                    style={{ transform: `translateY(-50%) rotate(${currentEvent.tilt})` }}
                    className="hidden lg:block absolute right-20 top-1/2 w-[290px] xl:w-[320px] aspect-[4/3.5] rounded-[24px] overflow-hidden shadow-2xl z-10 transition-transform duration-300"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/events/${currentEvent.id}`)}
                      className="w-full h-full block"
                    >
                      <img
                        src={currentEvent.image}
                        alt={currentEvent.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(currentEvent.id, currentEvent.title)}
                      aria-label="Bookmark this event"
                      aria-pressed={isEventSaved}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                        isEventSaved ? 'bg-[#FF4D0B] text-white' : 'bg-white text-[#050505]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isEventSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 5B: COACHES & TEAM */}
            <HomeTeamSection team={TEAM} navigate={navigate} />

            {/* SECTION 6: ABOUT & TESTIMONIALS */}
            <section id="about" className="w-full scroll-mt-4 px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
              <HomeAboutBand navigate={navigate} />
              <div className="w-full flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-[32px] sm:text-[42px] font-medium leading-[1.08] tracking-[-0.035em]">
                  What{' '}
                  <span className="inline-flex w-[56px] h-[32px] sm:w-[66px] sm:h-[36px] rounded-full overflow-hidden align-middle -translate-y-1 shadow-sm">
                    <img
                      src={IMAGES.serve}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover object-[35%_25%]"
                    />
                  </span>{' '}
                  players are
                  <br />
                  honestly saying right now
                </h2>
                <div className="flex flex-col items-start sm:items-end gap-2">
                  <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
                    Testimonial
                  </p>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <article
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight')
                      setReviewIdx((i) => (i + 1) % TESTIMONIALS.length);
                    if (e.key === 'ArrowLeft')
                      setReviewIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
                  }}
                  className="lg:col-span-6 bg-white rounded-[26px] sm:rounded-[30px] p-6 sm:p-10 flex flex-col justify-between min-h-[320px] sm:min-h-[390px]"
                >
                  <div>
                    <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.06em]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
                      {currentReview.index}
                    </p>
                    <blockquote className="mt-5 text-[17px] sm:text-[21px] leading-[1.48] max-w-[480px]">
                      {currentReview.quote}
                    </blockquote>
                    <div className="mt-5 flex items-center gap-2">
                      <div
                        className="flex items-center gap-0.5 text-[#FF9F1C]"
                        aria-label={`${currentReview.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <strong className="text-sm font-semibold tabular-nums">
                        {currentReview.rating}
                      </strong>
                    </div>
                  </div>

                  <div className="mt-10 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-[21px] font-medium">
                        {currentReview.author}
                      </h3>
                      <p className="mt-1 text-xs text-[#5A5F69] dark:text-neutral-400">
                        {currentReview.role}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F3F4F8] dark:bg-white/10">
                      <button
                        type="button"
                        aria-label="Previous review"
                        onClick={() =>
                          setReviewIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                        }
                        className="w-7 h-9 text-lg text-[#5A5F69] dark:text-neutral-300"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        aria-label="Next review"
                        onClick={() => setReviewIdx((i) => (i + 1) % TESTIMONIALS.length)}
                        className="w-9 h-9 rounded-full bg-[#FF4D0B] text-white flex items-center justify-center hover:scale-105 transition-transform"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>

                <article className="lg:col-span-6 relative rounded-[26px] sm:rounded-[30px] overflow-hidden min-h-[340px] sm:min-h-[390px] p-6 sm:p-7 text-white flex flex-col justify-between">
                  <img
                    src={IMAGES.serve}
                    alt="White badminton shuttlecock hovering above black racket strings against blue sky"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#1072ae]/25 via-[#0a3056]/15 to-[#0a3056]/45" />

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex flex-col items-start gap-1.5">
                      <span className="px-3 py-1.5 rounded-full bg-white/95 text-[#050505] text-[11px] font-semibold">
                        Certified Coach
                      </span>
                      <span className="px-3 py-1.5 rounded-full bg-white/95 text-[#050505] text-[11px] font-semibold">
                        Shuttle &amp; Jersey
                      </span>
                    </div>
                    <span className="text-[10.5px] font-semibold tracking-[0.08em]">
                      APR — MAY 2026
                    </span>
                  </div>

                  <div className="relative z-10 text-center my-auto">
                    <h3 className="font-display text-[32px] sm:text-[44px] lg:text-[50px] font-medium tracking-[-0.03em] leading-none drop-shadow-sm">
                      Single Session
                    </h3>
                    <p className="mt-2 text-[13.5px] drop-shadow-sm">
                      Private Coaching — Beginner to Club
                    </p>
                    <span className="mt-4 inline-block px-5 py-2 rounded-full bg-white text-[#050505] text-[13px] shadow-md">
                      <strong>$99</strong> /Session
                    </span>
                  </div>

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-[0.06em]">
                      • FULL MATCH
                    </span>
                    <button
                      type="button"
                      aria-label="Open Single Session details"
                      onClick={() => navigate('/training/single-session')}
                      className="w-12 h-12 rounded-full bg-white text-[#050505] flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
                    >
                      <ArrowUpRight className="w-5 h-5" />
                    </button>
                  </div>
                </article>
              </div>
            </section>
          </main>
        </>
      ) : (
        <main className="w-full max-w-none flex-1 bg-white dark:bg-[#16181E]">{renderPageContent()}</main>
      )}

      {/* SHARED FOOTER */}
      <footer
        className={`w-full bg-white dark:bg-[#1A1D24] px-4 sm:px-8 lg:px-12 pt-12 lg:pt-16 pb-8 overflow-hidden ${
          !isHome ? 'border-t border-black/8 dark:border-white/10' : ''
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3 relative rounded-[20px] overflow-hidden aspect-[4/4.2] text-white max-w-[260px] w-full">
            <img
              src={IMAGES.clay}
              alt="Explore badminton court experiences"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/70" />
            <span className="absolute top-3 left-3 text-[9px] font-semibold tracking-[0.08em]">
              • NEW EXPERIENCE
            </span>
            <div className="absolute left-3.5 right-3.5 bottom-3.5 flex items-end justify-between">
              <h3 className="font-display text-xl leading-[1.05] font-medium">
                Explore
                <br />
                More
              </h3>
              <button
                type="button"
                onClick={() => navigate('/product')}
                aria-label="Explore badminton products"
                className="w-9 h-9 rounded-full bg-white text-[#050505] flex items-center justify-center hover:scale-105 transition-transform"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[42px] font-medium leading-[1.1] tracking-[-0.03em]">
              We’re doing everything
              <br />
              for future badminton.
            </h2>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => scrollToSection('team')}
                className="px-3.5 py-1.5 rounded-full bg-[#F3F4F8] text-[11.5px] font-medium hover:bg-[#FF4D0B] hover:text-white transition-colors"
              >
                Coach &amp; Court Access
              </button>
              <button
                type="button"
                onClick={() => navigate('/events')}
                className="px-3.5 py-1.5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-[11.5px] font-medium hover:bg-[#FF4D0B] hover:text-white transition-colors"
              >
                Priority Tournament
              </button>
              <button
                type="button"
                onClick={() => navigate('/resources')}
                className="px-3.5 py-1.5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-[11.5px] font-medium hover:bg-[#FF4D0B] hover:text-white transition-colors"
              >
                Feather Rewards
              </button>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col items-start lg:items-end gap-7">
            <div className="grid grid-cols-2 gap-6 w-full text-xs text-[#5A5F69] dark:text-neutral-400">
              <ul className="flex flex-col gap-2">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('product-showcase')}
                    className="hover:text-[#050505] dark:hover:text-white"
                  >
                    Product
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/cart')}
                    className="hover:text-[#050505] dark:hover:text-white"
                  >
                    Cart
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/orders')}
                    className="hover:text-[#050505] dark:hover:text-white"
                  >
                    Orders
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/resources')}
                    className="hover:text-[#050505] dark:hover:text-white"
                  >
                    Resources
                  </button>
                </li>
              </ul>
              <ul className="flex flex-col gap-2">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('training')}
                    className="hover:text-[#050505] dark:hover:text-white"
                  >
                    Training ↗
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('events')}
                    className="hover:text-[#050505] dark:hover:text-white"
                  >
                    Events ↗
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="hover:text-[#050505] dark:hover:text-white"
                  >
                    Contact ↗
                  </button>
                </li>
              </ul>
            </div>

            <button
              type="button"
              aria-label="Scroll to top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-[78px] h-[78px] rounded-full bg-[#FF4D0B] text-white flex items-center justify-center hover:rotate-12 hover:scale-105 transition-transform shadow-lg shadow-orange-500/20"
            >
              <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <circle cx="20" cy="20" r="2.2" fill="#FFFFFF" />
                <circle cx="20" cy="11" r="2" fill="#FFFFFF" />
                <circle cx="20" cy="29" r="2" fill="#FFFFFF" />
                <circle cx="11" cy="20" r="2" fill="#FFFFFF" />
                <circle cx="29" cy="20" r="2" fill="#FFFFFF" />
                <circle cx="13.6" cy="13.6" r="1.8" fill="#FFFFFF" />
                <circle cx="26.4" cy="13.6" r="1.8" fill="#FFFFFF" />
                <circle cx="13.6" cy="26.4" r="1.8" fill="#FFFFFF" />
                <circle cx="26.4" cy="26.4" r="1.8" fill="#FFFFFF" />
                <circle cx="20" cy="5" r="1.4" fill="#FFFFFF" opacity="0.8" />
                <circle cx="20" cy="35" r="1.4" fill="#FFFFFF" opacity="0.8" />
                <circle cx="5" cy="20" r="1.4" fill="#FFFFFF" opacity="0.8" />
                <circle cx="35" cy="20" r="1.4" fill="#FFFFFF" opacity="0.8" />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-7 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-[#5A5F69] dark:text-neutral-400">
          <div>
            <p>San Diego — California</p>
            <p>Jakarta — Indonesia</p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <a href="mailto:hello@zmash.com" className="hover:underline">
              hello@zmash.com
            </a>
            <span>©2026 Design by Zahrah</span>
          </div>
        </div>

        <div className="mt-5 pt-3.5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[10.5px] text-[#5A5F69] dark:text-neutral-400">
          <button type="button" onClick={() => navigate('/resources')} className="hover:underline">
            Privacy Policy
          </button>
          <span>EST — 2026</span>
          <button type="button" onClick={() => navigate('/resources')} className="hover:underline">
            Terms &amp; Conditions
          </button>
        </div>

        <div className="mt-5 py-2 overflow-hidden text-center select-none" aria-hidden="true">
          <span className="block font-display font-medium tracking-[-0.045em] leading-[1.02] text-[clamp(44px,17.2vw,268px)] text-[#050505] dark:text-white max-w-full">
            ZMASH
          </span>
        </div>

        <div className="mt-5 flex items-center justify-end">
          <span className="text-[11px] text-[#5A5F69] dark:text-neutral-400">
            ©2026 All Right Reserved
          </span>
        </div>
      </footer>

      {/* GLOBAL SEARCH MODAL (Ctrl+K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="relative w-full max-w-lg max-h-[84vh] overflow-y-auto rounded-[26px] bg-white dark:bg-[#1A1D24] p-7 shadow-2xl">
            <button
              type="button"
              aria-label="Close search"
              onClick={() => setSearchOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F3F4F8] dark:bg-white/10 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-medium pr-8">Search ZMASH</h3>
            <p className="mt-1 text-xs text-[#5A5F69] dark:text-neutral-400">
              Jump directly to any badminton product, training program, event, or coach.
            </p>
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                try {
                  sessionStorage.setItem('granger_last_search', e.target.value);
                } catch {
                  // ignore
                }
              }}
              placeholder="Search rackets, shuttlecocks, training, events..."
              className="mt-4 w-full px-4 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 border border-black/10 dark:border-white/10 text-sm outline-none focus:border-[#FF4D0B]"
            />
            <div className="mt-3 flex flex-col gap-2">
              {searchResults.length === 0 ? (
                <p className="text-xs text-[#5A5F69] py-2">
                  No matching badminton items found.
                </p>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={`${item.to}-${item.label}`}
                    type="button"
                    onClick={() =>
                      item.to.startsWith('#')
                        ? scrollToSection(item.to.slice(1))
                        : navigate(item.to)
                    }
                    className="px-3.5 py-3 rounded-xl bg-[#F3F4F8] dark:bg-white/10 hover:bg-[#FF4D0B] hover:text-white transition-colors flex items-center justify-between text-left"
                  >
                    <span>
                      <strong className="block text-sm font-medium">{item.label}</strong>
                      <small className="text-[11px] opacity-75">{item.meta}</small>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SHOPPING CART DRAWER (Client-Side Demo) */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <aside className="w-full max-w-md h-full bg-white dark:bg-[#1A1D24] p-6 sm:p-7 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
              <div>
                <h3 className="font-display text-2xl font-medium">Shopping Cart</h3>
                <p className="text-[11px] text-[#5A5F69] dark:text-neutral-400">
                  Client-side demo · saved in localStorage
                </p>
              </div>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F3F4F8] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 flex flex-col gap-3">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-[#5A5F69] dark:text-neutral-400">
                    Your cart is empty.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/product')}
                    className="mt-4 px-5 py-2.5 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const key = cartItemKey(item);
                  const prod = products.find((p) => p.id === item.id);
                  const maxStock = prod ? prod.stock : item.qty;
                  const totalForProd = cart
                    .filter((c) => c.id === item.id)
                    .reduce((sum, c) => sum + c.qty, 0);
                  return (
                    <div
                      key={key}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-[#F3F4F8] dark:bg-white/10"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${item.id}`)}
                          className="font-display text-sm font-medium truncate block hover:underline"
                        >
                          {item.name}
                        </button>
                        {item.variant && item.variant !== 'Standard' && (
                          <span className="block text-[10.5px] text-[#149EB8] font-medium truncate">
                            {item.variant}
                          </span>
                        )}
                        <span className="text-xs text-[#5A5F69] dark:text-neutral-300 tabular-nums">
                          ${item.price} each
                        </span>
                        <div className="mt-1.5 flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => updateCartQty(key, -1)}
                            className="w-6 h-6 rounded-full bg-white dark:bg-[#1A1D24] flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold tabular-nums w-4 text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            disabled={totalForProd >= maxStock}
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => updateCartQty(key, 1)}
                            className="w-6 h-6 rounded-full bg-white dark:bg-[#1A1D24] flex items-center justify-center disabled:opacity-35"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(key)}
                        className="text-[#FF4D0B] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (() => {
              const disc = calcDiscount(cartTotal, promoCode);
              return (
                <div className="pt-4 border-t border-black/10 dark:border-white/10">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-[#5A5F69] dark:text-neutral-400">Subtotal</span>
                    <strong className="font-display text-lg font-semibold tabular-nums">
                      ${cartTotal}
                    </strong>
                  </div>
                  {disc.amount > 0 && (
                    <div className="flex items-center justify-between mb-2 text-xs text-[#0a6e82]">
                      <span>Discount ({disc.code})</span>
                      <strong className="tabular-nums">−${disc.amount}</strong>
                    </div>
                  )}
                  <div className="flex items-center justify-between mb-3 pt-2 border-t border-black/10">
                    <span className="text-sm font-medium">Estimated Total</span>
                    <strong className="font-display text-2xl font-semibold tabular-nums">
                      ${Math.max(0, cartTotal - disc.amount)}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/checkout')}
                    className="w-full py-3 px-5 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold flex items-center justify-between hover:bg-[#e64207] transition-colors"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/cart')}
                    className="mt-2 w-full py-2.5 px-5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold"
                  >
                    View Full Cart &amp; Promo Codes
                  </button>
                  <p className="mt-2 text-[10.5px] text-center text-[#5A5F69] dark:text-neutral-400">
                    Local browser demo only — no real payment or server submission.
                  </p>
                </div>
              );
            })()}
          </aside>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 rounded-full bg-[#050505] text-white text-xs font-semibold shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
