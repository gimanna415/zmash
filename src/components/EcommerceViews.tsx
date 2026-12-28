import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Minus, Plus, Printer, Tag, Trash2 } from 'lucide-react';
import {
  CartEntry,
  CustomerInfo,
  OrderRecord,
  PAYMENT_METHODS,
  ProductItem,
  SHIPPING_METHODS,
  calcDiscount,
  calcShipping,
  cartItemKey,
  stockInfo,
} from '../data/badmintonData';

const HeroBand: React.FC<{
  crumb: string;
  title: string;
  lead: string;
  tone?: 'teal' | 'dark' | 'light';
  navigate: (r: string) => void;
}> = ({ crumb, title, lead, navigate }) => (
  <section className="w-full px-4 sm:px-8 lg:px-12 py-10 lg:py-12 bg-white dark:bg-[#16181E] text-[#050505] dark:text-white border-b border-black/8 dark:border-white/10">
    <nav className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#5A5F69] dark:text-neutral-400">
      <button type="button" onClick={() => navigate('/')} className="hover:text-[#050505] dark:hover:text-white">
        Home
      </button>
      <span>/</span>
      <span className="text-[#050505] dark:text-white">{crumb}</span>
    </nav>
    <h1 className="mt-3 font-display text-[34px] sm:text-[48px] font-medium leading-[1.05] tracking-[-0.04em]">
      {title}
    </h1>
    <p className="mt-2.5 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[#5A5F69] dark:text-neutral-400">
      {lead}
    </p>
  </section>
);

const payBadgeCls = (s: OrderRecord['paymentStatus']) => {
  const v = String(s || '').toLowerCase();
  if (v.includes('cancel') || v.includes('refund')) {
    return 'bg-red-500/15 text-red-700 dark:text-red-300';
  }
  if (v.includes('confirmed') || v.includes('paid') || v.includes('no payment')) {
    return 'bg-[#149EB8]/15 text-[#0a6e82] dark:text-[#56c9df]';
  }
  return 'bg-amber-500/20 text-amber-800 dark:text-amber-300';
};

const ordBadgeCls = (s: OrderRecord['orderStatus']) => {
  if (s === 'Delivered') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
  if (s === 'Shipped') return 'bg-[#FF4D0B]/15 text-[#c43600] dark:text-[#ff8e62]';
  if (s === 'Packed') return 'bg-violet-500/15 text-violet-700 dark:text-violet-300';
  if (s === 'Cancelled') return 'bg-red-500/15 text-red-700 dark:text-red-300';
  return 'bg-[#45A6D5]/20 text-[#0f5678] dark:text-[#7bc8ee]';
};

/* ───── 1. CART VIEW ───── */
export const CartView: React.FC<{
  navigate: (r: string) => void;
  products: ProductItem[];
  cart: CartEntry[];
  promoCode: string;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  updateCartQty: (lineKey: string, delta: number) => void;
  removeFromCart: (lineKey: string) => void;
  clearCart: () => void;
}> = ({
  navigate,
  products,
  cart,
  promoCode,
  applyPromoCode,
  clearPromoCode,
  updateCartQty,
  removeFromCart,
  clearCart,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const disc = calcDiscount(subtotal, promoCode);
  const discountedSubtotal = Math.max(0, subtotal - disc.amount);
  const shipping = calcShipping(discountedSubtotal, 'standard');
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const leftForFree = Math.max(0, 200 - discountedSubtotal);

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
  };

  return (
    <>
      <HeroBand
        crumb="Cart"
        title="Shopping Cart"
        lead="Review items and variants, apply demo promo codes, and proceed to local browser checkout."
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        {cart.length === 0 ? (
          <div className="bg-white dark:bg-[#1A1D24] rounded-[28px] p-12 text-center border border-black/8 dark:border-white/10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#149EB8]">Empty Cart</p>
            <h2 className="mt-2 font-display text-3xl font-medium">Your shopping cart is empty.</h2>
            <p className="mt-2 text-sm text-[#5A5F69] dark:text-neutral-400">
              Add badminton rackets, feather shuttlecocks, court shoes, or accessories to start your order.
            </p>
            <button
              type="button"
              onClick={() => navigate('/product')}
              className="mt-6 px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
            >
              Browse Badminton Products →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            <div className="lg:col-span-8 bg-white dark:bg-[#1A1D24] rounded-[28px] p-6 sm:p-8 border border-black/8 dark:border-white/10">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-black/10 dark:border-white/10">
                <h2 className="font-display text-xl font-medium">Cart Items ({count})</h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="px-3.5 py-1.5 rounded-full bg-red-500/10 text-red-700 dark:text-red-300 text-xs font-semibold"
                >
                  Clear Cart
                </button>
              </div>
              <div className="divide-y divide-black/10 dark:divide-white/10">
                {cart.map((item) => {
                  const key = cartItemKey(item);
                  const prod = products.find((p) => p.id === item.id);
                  const maxStock = prod ? prod.stock : item.qty;
                  const totalForProd = cart.filter((c) => c.id === item.id).reduce((s, c) => s + c.qty, 0);
                  const st = stockInfo(maxStock);
                  return (
                    <div key={key} className="py-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <img src={item.image} alt={item.name} className="w-24 h-20 rounded-2xl object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="font-mono text-[10.5px] text-[#5A5F69]">{item.sku}</span>
                        <h3 className="font-display text-lg font-medium">
                          <button type="button" onClick={() => navigate(`/product/${item.id}`)} className="hover:underline text-left">
                            {item.name}
                          </button>
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          {item.variant && item.variant !== 'Standard' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#F3F4F8] border border-black/10 text-[10px] font-medium">
                              {item.variant}
                            </span>
                          )}
                          <span className="text-xs text-[#5A5F69] dark:text-neutral-300">${item.price} each</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${st.cls}`}>{st.label}</span>
                        </div>
                        <div className="mt-3 inline-flex items-center gap-2 p-1 rounded-full bg-[#F3F4F8] dark:bg-white/10 border border-black/10 dark:border-white/10">
                          <button
                            type="button"
                            onClick={() => updateCartQty(key, -1)}
                            className="w-7 h-7 rounded-full bg-white dark:bg-[#1A1D24] flex items-center justify-center"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center text-xs font-semibold tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            disabled={totalForProd >= maxStock}
                            onClick={() => updateCartQty(key, 1)}
                            className="w-7 h-7 rounded-full bg-white dark:bg-[#1A1D24] flex items-center justify-center disabled:opacity-35"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                        <strong className="font-display text-xl font-semibold tabular-nums">${item.price * item.qty}</strong>
                        <button
                          type="button"
                          onClick={() => removeFromCart(key)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-500/10 text-red-700 dark:text-red-300 text-xs font-semibold"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <aside className="lg:col-span-4 bg-white dark:bg-[#1A1D24] rounded-[28px] p-6 sm:p-8 border border-black/8 dark:border-white/10">
              <h2 className="font-display text-xl font-medium mb-4">Order Summary</h2>

              <form onSubmit={handlePromo} className="mb-4 pb-4 border-b border-black/10">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5A5F69] mb-2">
                  <Tag className="w-3.5 h-3.5 text-[#FF4D0B]" />
                  Demo Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="ZMASH10 or COURT15"
                    className="flex-1 min-w-0 px-3.5 py-2 rounded-full bg-[#F3F4F8] border border-black/10 text-xs font-mono uppercase outline-none focus:border-[#FF4D0B]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-[#050505] text-white text-xs font-semibold shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {disc.code && (
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#0a6e82] bg-[#149EB8]/10 px-3 py-1.5 rounded-xl">
                    <span>Applied <strong>{disc.code}</strong> ({disc.label})</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPromoCode();
                        setPromoInput('');
                        setPromoMsg(null);
                      }}
                      className="font-semibold underline ml-2"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {promoMsg && !disc.code && (
                  <p className={`mt-1.5 text-[11px] ${promoMsg.ok ? 'text-[#0a6e82]' : 'text-red-600'}`}>
                    {promoMsg.text}
                  </p>
                )}
                {!disc.code && !promoMsg && (
                  <p className="mt-1.5 text-[10.5px] text-[#5A5F69]">
                    Demo codes: <code>ZMASH10</code> (10% off), <code>COURT15</code> ($15 off $100+).
                  </p>
                )}
              </form>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#5A5F69] dark:text-neutral-300">
                  <span>Subtotal</span>
                  <strong className="tabular-nums text-[#050505] dark:text-white">${subtotal}</strong>
                </div>
                {disc.amount > 0 && (
                  <div className="flex justify-between text-[#0a6e82]">
                    <span>Discount ({disc.code})</span>
                    <strong className="tabular-nums">−${disc.amount}</strong>
                  </div>
                )}
                <div className="flex justify-between text-[#5A5F69] dark:text-neutral-300">
                  <span>Shipping (Standard)</span>
                  <strong className="tabular-nums text-[#050505] dark:text-white">{shipping === 0 ? 'FREE' : `$${shipping}`}</strong>
                </div>
                <p className="text-[11px] text-[#149EB8]">
                  {leftForFree > 0 ? `Add $${leftForFree} more for free standard shipping.` : 'Free standard shipping unlocked!'}
                </p>
                <div className="pt-3 border-t border-black/10 dark:border-white/10 flex justify-between font-display text-2xl font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">${discountedSubtotal + shipping}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="mt-5 w-full py-3.5 px-5 rounded-full bg-[#050505] dark:bg-[#FF4D0B] text-white text-xs font-semibold flex items-center justify-between"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/product')}
                className="mt-2.5 w-full py-2.5 px-5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold"
              >
                ← Continue Shopping
              </button>
            </aside>
          </div>
        )}
      </section>
    </>
  );
};

/* ───── 2. CHECKOUT VIEW ───── */
export const CheckoutView: React.FC<{
  navigate: (r: string) => void;
  cart: CartEntry[];
  promoCode: string;
  customer: CustomerInfo;
  placeOrder: (opts: {
    customer: CustomerInfo;
    shippingMethodId: string;
    paymentMethodId: string;
    notes: string;
    saveDetails: boolean;
  }) => OrderRecord | null;
}> = ({ navigate, cart, promoCode, customer: initialCustomer, placeOrder }) => {
  const [form, setForm] = useState<CustomerInfo>(initialCustomer);
  const [saveDetails, setSaveDetails] = useState(true);
  const [notes, setNotes] = useState('');
  const [shipId, setShipId] = useState('standard');
  const [payId, setPayId] = useState('card');
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  if (cart.length === 0) {
    return (
      <>
        <HeroBand crumb="Checkout" title="Checkout" lead="Add items to your cart to begin checkout." navigate={navigate} />
        <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
          <div className="bg-white rounded-[28px] p-12 text-center border border-black/8">
            <h2 className="font-display text-2xl font-medium">Nothing to check out yet.</h2>
            <button
              type="button"
              onClick={() => navigate('/product')}
              className="mt-5 px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
            >
              Shop Products →
            </button>
          </div>
        </section>
      </>
    );
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const disc = calcDiscount(subtotal, promoCode);
  const discountedSubtotal = Math.max(0, subtotal - disc.amount);
  const fee = calcShipping(discountedSubtotal, shipId);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    const trimmed: CustomerInfo = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      country: form.country.trim() || 'United States',
      address: form.address.trim(),
      city: form.city.trim(),
      postalCode: form.postalCode.trim(),
    };
    const phoneDigits = trimmed.phone.replace(/\D/g, '');
    if (trimmed.fullName.length < 2) return setErr('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) return setErr('Please enter a valid email address.');
    if (!/^[0-9+\-\s().]+$/.test(trimmed.phone) || phoneDigits.length < 7) {
      return setErr('Please enter a valid phone number (at least 7 digits).');
    }
    if (trimmed.address.length < 4 || trimmed.city.length < 2 || trimmed.postalCode.length < 3) {
      return setErr('Please complete your shipping address, city, and postal code.');
    }
    setErr('');
    submitLockRef.current = true;
    setSubmitting(true);
    const order = placeOrder({
      customer: trimmed,
      shippingMethodId: shipId,
      paymentMethodId: payId,
      notes: notes.trim(),
      saveDetails,
    });
    if (order) {
      navigate(`/order-confirmation?order=${encodeURIComponent(order.orderId)}`);
    } else {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <>
      <HeroBand
        crumb="Checkout"
        title="Checkout (Local Demo)"
        lead="Complete shipping details and review your order summary. Stored only in your browser."
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="mb-5 p-4 rounded-2xl bg-[#FF4D0B]/10 border border-[#FF4D0B]/30 text-xs sm:text-sm leading-relaxed">
          <strong>Local Demo Only — No Real Payment Charged:</strong> This storefront runs entirely in your browser with no backend server or payment gateway. Submitting this form saves a local demo order record in <code>localStorage</code> and deducts demo stock. Never enter real credit card details.
        </div>

        <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="bg-white rounded-[26px] p-6 sm:p-8 border border-black/8">
              <h2 className="font-display text-xl font-medium mb-4">1. Customer Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-xs font-semibold flex flex-col gap-1.5">Full Name *
                  <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Alex Rivera" className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] border border-black/10 text-sm font-normal" />
                </label>
                <label className="text-xs font-semibold flex flex-col gap-1.5">Email Address *
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="alex@example.com" className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] border border-black/10 text-sm font-normal" />
                </label>
                <label className="text-xs font-semibold flex flex-col gap-1.5">Phone Number *
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 234 5678" className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] border border-black/10 text-sm font-normal" />
                </label>
                <label className="text-xs font-semibold flex flex-col gap-1.5">Country *
                  <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] border border-black/10 text-sm font-normal" />
                </label>
              </div>
              <label className="mt-4 inline-flex items-center gap-2 text-xs text-[#5A5F69] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveDetails}
                  onChange={(e) => setSaveDetails(e.target.checked)}
                  className="accent-[#FF4D0B] w-4 h-4 rounded"
                />
                <span>Remember these details in this browser for faster checkout next time</span>
              </label>
            </div>

            <div className="bg-white dark:bg-[#1A1D24] rounded-[26px] p-6 sm:p-8 border border-black/8 dark:border-white/10">
              <h2 className="font-display text-xl font-medium mb-4">2. Shipping Address</h2>
              <label className="text-xs font-semibold flex flex-col gap-1.5">Street Address *
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="742 Harbor Court Blvd, Apt 4B" className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 border border-black/10 dark:border-white/10 text-sm font-normal" />
              </label>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-xs font-semibold flex flex-col gap-1.5">City *
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="San Diego" className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 border border-black/10 dark:border-white/10 text-sm font-normal" />
                </label>
                <label className="text-xs font-semibold flex flex-col gap-1.5">Postal Code *
                  <input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} placeholder="92101" className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 border border-black/10 dark:border-white/10 text-sm font-normal" />
                </label>
              </div>
              <label className="mt-4 text-xs font-semibold flex flex-col gap-1.5">Order Notes (optional)
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="String tension preference or delivery instructions..." className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 border border-black/10 dark:border-white/10 text-sm font-normal min-h-[72px]" />
              </label>
            </div>

            <div className="bg-white dark:bg-[#1A1D24] rounded-[26px] p-6 sm:p-8 border border-black/8 dark:border-white/10">
              <h2 className="font-display text-xl font-medium mb-4">3. Shipping Method</h2>
              <div className="flex flex-col gap-2.5">
                {SHIPPING_METHODS.map((m) => {
                  const mf = calcShipping(discountedSubtotal, m.id);
                  const active = m.id === shipId;
                  return (
                    <label
                      key={m.id}
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                        active ? 'border-[#FF4D0B] bg-[#FF4D0B]/5' : 'border-black/10 dark:border-white/10 bg-[#F3F4F8] dark:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <input type="radio" name="ship" checked={active} onChange={() => setShipId(m.id)} className="accent-[#FF4D0B]" />
                        <span>
                          <strong className="text-sm block">{m.label}</strong>
                          <small className="text-xs text-[#5A5F69] dark:text-neutral-400">{m.desc}</small>
                        </span>
                      </span>
                      <strong className="text-sm tabular-nums">{mf === 0 ? 'FREE' : `$${mf}`}</strong>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="bg-white dark:bg-[#1A1D24] rounded-[26px] p-6 sm:p-8 border border-black/8 dark:border-white/10">
              <h2 className="font-display text-xl font-medium mb-2">4. Preferred Payment Method (Demo Only)</h2>
              <p className="text-xs text-[#5A5F69] dark:text-neutral-400 mb-4">
                Select how you would prefer to pay on a real store. <strong>No online payment is processed or charged here.</strong>
              </p>
              <div className="flex flex-col gap-2.5">
                {PAYMENT_METHODS.map((m) => {
                  const active = m.id === payId;
                  return (
                    <label
                      key={m.id}
                      className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer ${
                        active ? 'border-[#FF4D0B] bg-[#FF4D0B]/5' : 'border-black/10 dark:border-white/10 bg-[#F3F4F8] dark:bg-white/5'
                      }`}
                    >
                      <input type="radio" name="pay" checked={active} onChange={() => setPayId(m.id)} className="accent-[#FF4D0B]" />
                      <span>
                        <strong className="text-sm block">{m.label}</strong>
                        <small className="text-xs text-[#5A5F69] dark:text-neutral-400">{m.desc}</small>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white dark:bg-[#1A1D24] rounded-[26px] p-6 sm:p-8 border border-black/8 dark:border-white/10 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-medium mb-4">Order Summary</h2>
            <div className="space-y-3 mb-5 max-h-72 overflow-y-auto">
              {cart.map((i) => (
                <div key={cartItemKey(i)} className="flex items-center gap-3">
                  <img src={i.image} alt={i.name} className="w-14 h-12 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <strong className="text-xs block truncate">{i.name}</strong>
                    <span className="text-[11px] text-[#5A5F69]">
                      {i.variant && i.variant !== 'Standard' ? `${i.variant} · ` : ''}Qty {i.qty} × ${i.price}
                    </span>
                  </div>
                  <strong className="text-xs tabular-nums">${i.price * i.qty}</strong>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-sm border-t border-black/10 dark:border-white/10 pt-4">
              <div className="flex justify-between text-[#5A5F69]">
                <span>Subtotal</span>
                <strong className="text-[#050505] dark:text-white tabular-nums">${subtotal}</strong>
              </div>
              {disc.amount > 0 && (
                <div className="flex justify-between text-[#0a6e82]">
                  <span>Discount ({disc.code})</span>
                  <strong className="tabular-nums">−${disc.amount}</strong>
                </div>
              )}
              <div className="flex justify-between text-[#5A5F69]">
                <span>Shipping Fee</span>
                <strong className="text-[#050505] dark:text-white tabular-nums">{fee === 0 ? 'FREE' : `$${fee}`}</strong>
              </div>
              <div className="pt-3 border-t border-black/10 dark:border-white/10 flex justify-between font-display text-2xl font-semibold">
                <span>Total</span>
                <span className="tabular-nums">${discountedSubtotal + fee}</span>
              </div>
            </div>
            {err && <p className="mt-3 text-xs text-red-600 font-medium">{err}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full py-3.5 px-5 rounded-full bg-[#050505] dark:bg-[#FF4D0B] text-white text-xs font-semibold flex items-center justify-between disabled:opacity-50"
            >
              <span>{submitting ? 'Saving Order…' : 'Place Local Demo Order'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="mt-2.5 w-full py-2.5 px-5 rounded-full bg-[#F3F4F8] text-xs font-semibold"
            >
              ← Edit Cart &amp; Promo Code
            </button>
          </aside>
        </form>
      </section>
    </>
  );
};

/* ───── 3. ORDER CONFIRMATION VIEW ───── */
export const OrderConfirmationView: React.FC<{
  navigate: (r: string) => void;
  orders: OrderRecord[];
  orderId?: string;
}> = ({ navigate, orders, orderId }) => {
  const order = orderId ? orders.find((o) => o.orderId === orderId) : orders[0];
  return (
    <>
      <HeroBand crumb="Confirmation" title="Order Confirmation" lead="Printable local browser order record — no payment was charged." navigate={navigate} />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        {!order ? (
          <div className="bg-white dark:bg-[#1A1D24] rounded-[28px] p-12 text-center border border-black/8 dark:border-white/10">
            <h2 className="font-display text-2xl font-medium">Order Not Found</h2>
            <button type="button" onClick={() => navigate('/orders')} className="mt-5 px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold">
              View Order History
            </button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto bg-white dark:bg-[#1A1D24] rounded-[30px] p-7 sm:p-10 border border-black/8 dark:border-white/10">
            <div className="mb-5 p-3.5 rounded-2xl bg-[#149EB8]/10 border border-[#149EB8]/25 text-xs text-[#0a6e82]">
              <strong>Local Demo Record:</strong> This order was saved only inside this browser (<code>localStorage</code>). It was not transmitted to a server and no real payment was processed.
            </div>
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-black/10 dark:border-white/10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#149EB8]">Demo Order Saved Locally</p>
                <h2 className="mt-1 font-display text-3xl font-medium">{order.orderId}</h2>
                <p className="text-xs text-[#5A5F69] mt-1">{order.displayDate}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={`px-3 py-1 rounded-full text-[11px] font-semibold ${payBadgeCls(order.paymentStatus)}`}>{order.paymentStatus}</span>
                <span className={`px-3 py-1 rounded-full text-[11px] font-semibold ${ordBadgeCls(order.orderStatus)}`}>{order.orderStatus}</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 text-sm">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#5A5F69] mb-1">Shipping To</p>
                <p className="leading-relaxed">
                  <strong>{order.customer?.fullName || 'Guest'}</strong><br />
                  {order.customer?.email || ''} {order.customer?.phone ? `· ${order.customer.phone}` : ''}<br />
                  {order.customer?.address || ''}, {order.customer?.city || ''} {order.customer?.postalCode || ''}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#5A5F69] mb-1">Delivery &amp; Payment Preference</p>
                <p className="leading-relaxed">
                  <strong>Shipping:</strong> {order.shippingMethod}<br />
                  <strong>Payment Preference:</strong> {order.paymentMethod}
                  {order.notes ? (<><br /><strong>Notes:</strong> {order.notes}</>) : null}
                </p>
              </div>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-black/10 dark:border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-[#F3F4F8] dark:bg-white/5 text-left text-[11px] uppercase tracking-[0.06em] text-[#5A5F69]">
                  <tr><th className="p-3">Item</th><th className="p-3">SKU</th><th className="p-3">Qty</th><th className="p-3 text-right">Total</th></tr>
                </thead>
                <tbody className="divide-y divide-black/10 dark:divide-white/10">
                  {(Array.isArray(order.items) ? order.items : []).map((i) => (
                    <tr key={cartItemKey(i)}>
                      <td className="p-3">
                        <span className="font-medium block">{i.name}</span>
                        {i.variant && i.variant !== 'Standard' && (
                          <span className="text-[11px] text-[#5A5F69]">{i.variant}</span>
                        )}
                      </td>
                      <td className="p-3 font-mono text-xs text-[#5A5F69]">{i.sku}</td>
                      <td className="p-3">{i.qty}</td>
                      <td className="p-3 text-right font-semibold tabular-nums">${i.price * i.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 ml-auto max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-[#5A5F69]"><span>Subtotal</span><strong className="text-[#050505] dark:text-white">${order.subtotal}</strong></div>
              {(order.discountAmount || 0) > 0 && (
                <div className="flex justify-between text-[#0a6e82]">
                  <span>Discount ({order.discountCode})</span>
                  <strong>−${order.discountAmount}</strong>
                </div>
              )}
              <div className="flex justify-between text-[#5A5F69]"><span>Shipping</span><strong className="text-[#050505] dark:text-white">{order.shippingFee === 0 ? 'FREE' : `$${order.shippingFee}`}</strong></div>
              <div className="pt-2 border-t border-black/10 dark:border-white/10 flex justify-between font-display text-2xl font-semibold"><span>Total</span><span>${order.total}</span></div>
            </div>
            <div className="mt-7 flex flex-wrap justify-between gap-3 print:hidden">
              <div className="flex gap-2.5 flex-wrap">
                <button type="button" onClick={() => navigate('/orders')} className="px-5 py-2.5 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold">View Order History</button>
                <button type="button" onClick={() => navigate('/product')} className="px-5 py-2.5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold">Continue Shopping</button>
              </div>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold">
                <Printer className="w-3.5 h-3.5" /> Print Receipt
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
};

/* ───── 4. ORDER HISTORY VIEW ───── */
export const OrdersView: React.FC<{
  navigate: (r: string) => void;
  orders: OrderRecord[];
  updateOrderStatus: (id: string, status?: OrderRecord['orderStatus'], payStatus?: OrderRecord['paymentStatus']) => void;
}> = ({ navigate, orders, updateOrderStatus }) => {
  const [selected, setSelected] = useState(orders[0]?.orderId || '');
  const [q, setQ] = useState('');
  const filtered = orders.filter((o) => {
    const cust = o.customer || { fullName: '', email: '' };
    return (
      !q.trim() ||
      `${o.orderId} ${cust.fullName || ''} ${cust.email || ''}`.toLowerCase().includes(q.toLowerCase())
    );
  });
  const active = filtered.find((o) => o.orderId === selected) || filtered[0];

  return (
    <>
      <HeroBand
        crumb="My Orders"
        title="My Orders"
        lead="Local demo order records saved in this browser (localStorage). No server or payment gateway is connected."
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        {orders.length === 0 ? (
          <div className="bg-white rounded-[28px] p-12 text-center border border-black/8">
            <h2 className="font-display text-3xl font-medium">No Orders Yet</h2>
            <p className="mt-2 text-sm text-[#5A5F69]">
              Complete a local demo checkout to view your saved order records and printable receipts here.
            </p>
            <button type="button" onClick={() => navigate('/product')} className="mt-5 px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold">Shop Gear →</button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order ID, name, or email..." className="min-w-[260px] px-4 py-2 rounded-full bg-white border border-black/10 text-sm" />
              <button type="button" onClick={() => navigate('/product')} className="px-4 py-2 rounded-full bg-[#050505] text-white text-xs font-semibold">Continue Shopping →</button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 overflow-x-auto bg-white dark:bg-[#1A1D24] rounded-[24px] border border-black/8 dark:border-white/10">
                <table className="w-full text-sm min-w-[560px]">
                  <thead className="bg-[#F3F4F8] dark:bg-white/5 text-left text-[11px] uppercase tracking-[0.06em] text-[#5A5F69]">
                    <tr><th className="p-4">Order #</th><th className="p-4">Customer</th><th className="p-4">Total</th><th className="p-4">Demo Status</th><th className="p-4">Fulfillment</th></tr>
                  </thead>
                  <tbody className="divide-y divide-black/10 dark:divide-white/10">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-xs text-[#5A5F69]">
                          No matching orders found.
                        </td>
                      </tr>
                    ) : filtered.map((o) => (
                      <tr key={o.orderId} onClick={() => setSelected(o.orderId)} className={`cursor-pointer ${active?.orderId === o.orderId ? 'bg-[#FF4D0B]/5' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
                        <td className="p-4 font-mono text-xs font-semibold">{o.orderId}</td>
                        <td className="p-4">{o.customer?.fullName || 'Guest'}</td>
                        <td className="p-4 font-semibold tabular-nums">${o.total}</td>
                        <td className="p-4"><span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${payBadgeCls(o.paymentStatus)}`}>{o.paymentStatus}</span></td>
                        <td className="p-4"><span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${ordBadgeCls(o.orderStatus)}`}>{o.orderStatus}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {active && (
                <aside className="lg:col-span-5 bg-white dark:bg-[#1A1D24] rounded-[26px] p-6 border border-black/8 dark:border-white/10">
                  <span className="font-mono text-xs text-[#5A5F69]">{active.orderId}</span>
                  <h3 className="font-display text-2xl font-medium mt-1">{active.customer.fullName}</h3>
                  <p className="text-xs text-[#5A5F69] mt-1">{active.customer.address}, {active.customer.city} {active.customer.postalCode}</p>
                  <div className="my-4 flex flex-wrap gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold ${payBadgeCls(active.paymentStatus)}`}>{active.paymentStatus}</span>
                    <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold ${ordBadgeCls(active.orderStatus)}`}>{active.orderStatus}</span>
                  </div>
                  <div className="space-y-2 text-sm border-t border-black/10 dark:border-white/10 pt-3">
                    {active.items.map((i) => (
                      <div key={cartItemKey(i)} className="flex justify-between gap-2">
                        <span>
                          {i.qty}× {i.name}
                          {i.variant && i.variant !== 'Standard' ? <small className="block text-[11px] text-[#5A5F69]">{i.variant}</small> : null}
                        </span>
                        <strong>${i.price * i.qty}</strong>
                      </div>
                    ))}
                  </div>
                  {(active.discountAmount || 0) > 0 && (
                    <div className="mt-3 flex justify-between text-xs text-[#0a6e82]">
                      <span>Discount ({active.discountCode})</span>
                      <strong>−${active.discountAmount}</strong>
                    </div>
                  )}
                  <div className="mt-2 flex justify-between text-xs text-[#5A5F69]">
                    <span>Shipping ({active.shippingMethod || 'Standard'})</span>
                    <strong>{Number(active.shippingFee || 0) === 0 ? 'FREE' : `$${active.shippingFee}`}</strong>
                  </div>
                  <div className="mt-4 pt-3 border-t border-black/10 dark:border-white/10 flex justify-between font-display text-xl font-semibold">
                    <span>Total</span><span>${active.total}</span>
                  </div>
                  <div className="mt-4 flex flex-col gap-2">
                    {active.orderStatus !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(active.orderId, 'Cancelled', 'Cancelled (Local Demo)')}
                        className="py-2 px-4 rounded-full bg-red-500/10 text-red-700 text-xs font-semibold"
                      >
                        Cancel Local Demo Order
                      </button>
                    )}
                    <button type="button" onClick={() => navigate(`/order-confirmation?order=${encodeURIComponent(active.orderId)}`)} className="py-2.5 px-4 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold">
                      Open Printable Receipt →
                    </button>
                  </div>
                </aside>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
};
