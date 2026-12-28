import React, { useEffect, useState } from 'react';
import { ArrowRight, Heart, Mail, MapPin, Phone, Star } from 'lucide-react';
import {
  ACTIVITY_METRICS,
  CartEntry,
  EVENTS,
  IMAGES,
  ProductItem,
  RESOURCES,
  TEAM,
  TESTIMONIALS,
  TRAINING,
  LocalRegistration,
  getProductVariants,
  stockInfo,
} from '../data/badmintonData';

interface SharedProps {
  navigate: (route: string) => void;
  products: ProductItem[];
  categories: string[];
  cart: CartEntry[];
  favorites: string[];
  toggleFavorite: (id: string, label: string) => void;
  addToCart: (p: ProductItem, qty?: number, variant?: string) => boolean;
  registrations: LocalRegistration[];
  addRegistration: (entry: Omit<LocalRegistration, 'id' | 'createdAt'>) => void;
}

const PageHero: React.FC<{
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
    <h1 className="mt-3 font-display text-[32px] sm:text-[40px] xl:text-[44px] font-medium leading-[1.08] tracking-[-0.03em]">
      {title}
    </h1>
    <p className="mt-2.5 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[#5A5F69] dark:text-neutral-400">
      {lead}
    </p>
  </section>
);

const NotFound: React.FC<{ heading: string; back: string; backLabel: string; navigate: (r: string) => void }> = ({
  heading,
  back,
  backLabel,
  navigate,
}) => (
  <div className="bg-white dark:bg-[#1A1D24] rounded-[30px] p-12 text-center border border-black/8 dark:border-white/10">
    <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase">
      <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
      404 · Not Found
    </p>
    <h2 className="mt-3 font-display text-3xl font-medium">{heading}</h2>
    <p className="mt-2 text-sm text-[#5A5F69] dark:text-neutral-400">
      The requested item could not be found in the local badminton catalog.
    </p>
    <button
      type="button"
      onClick={() => navigate(back)}
      className="mt-6 px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
    >
      {backLabel}
    </button>
  </div>
);

const PRODUCTS_PER_PAGE = 8;

export const ProductsView: React.FC<SharedProps & { initialCategory?: string }> = ({
  navigate,
  products,
  categories,
  favorites,
  toggleFavorite,
  addToCart,
  initialCategory,
}) => {
  const cats = ['All', ...categories];
  const [cat, setCat] = useState(initialCategory && cats.includes(initialCategory) ? initialCategory : 'All');
  const [priceRange, setPriceRange] = useState<'all' | 'under-50' | '50-120' | 'over-120'>('all');
  const [q, setQ] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [cat, priceRange, q, sortBy]);

  const list = products
    .filter((p) => {
      const catOk = cat === 'All' || p.category === cat;
      const qOk =
        !q.trim() || `${p.name} ${p.sku} ${p.summary} ${p.category}`.toLowerCase().includes(q.toLowerCase());
      const priceOk =
        priceRange === 'all' ||
        (priceRange === 'under-50' && p.price < 50) ||
        (priceRange === '50-120' && p.price >= 50 && p.price <= 120) ||
        (priceRange === 'over-120' && p.price > 120);
      return catOk && qOk && priceOk;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'stock-desc') return b.stock - a.stock;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });

  const totalPages = Math.max(1, Math.ceil(list.length / PRODUCTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PRODUCTS_PER_PAGE;
  const pageItems = list.slice(startIdx, startIdx + PRODUCTS_PER_PAGE);

  const resetFilters = () => {
    setCat('All');
    setPriceRange('all');
    setQ('');
    setSortBy('featured');
    setPage(1);
  };

  return (
    <>
      <PageHero
        crumb="Product"
        title="Badminton Products"
        lead="Explore carbon-fiber rackets, tournament goose-feather shuttlecocks, court shoes, and match jerseys."
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                  cat === c
                    ? 'bg-[#050505] dark:bg-[#FF4D0B] text-white border-transparent'
                    : 'bg-white dark:bg-[#1A1D24] border-black/10 dark:border-white/10'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as 'all' | 'under-50' | '50-120' | 'over-120')}
              aria-label="Filter by price"
              className="px-4 py-2 rounded-full bg-white dark:bg-[#1A1D24] border border-black/10 dark:border-white/10 text-xs font-medium"
            >
              <option value="all">Price: All</option>
              <option value="under-50">Under $50</option>
              <option value="50-120">$50 – $120</option>
              <option value="over-120">Over $120</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="px-4 py-2 rounded-full bg-white dark:bg-[#1A1D24] border border-black/10 dark:border-white/10 text-xs font-medium"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A – Z</option>
              <option value="stock-desc">Stock: High to Low</option>
            </select>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, SKU, or gear..."
              className="min-w-[210px] sm:min-w-[240px] px-4 py-2 rounded-full bg-white dark:bg-[#1A1D24] border border-black/10 dark:border-white/10 text-sm outline-none focus:border-[#FF4D0B]"
            />
          </div>
        </div>
        <div className="mb-5 flex items-center justify-between gap-2 text-xs text-[#5A5F69]">
          <span>
            {list.length === 0
              ? '0 products found'
              : `Showing ${startIdx + 1}–${Math.min(startIdx + PRODUCTS_PER_PAGE, list.length)} of ${list.length} products`}
          </span>
          {(cat !== 'All' || priceRange !== 'all' || q.trim() || sortBy !== 'featured') && (
            <button type="button" onClick={resetFilters} className="font-semibold text-[#FF4D0B] hover:underline">
              Reset filters
            </button>
          )}
        </div>
        {pageItems.length === 0 ? (
          <div className="bg-white dark:bg-[#1A1D24] rounded-[28px] p-12 text-center border border-black/8 dark:border-white/10">
            <h3 className="font-display text-2xl font-medium">No Matching Products</h3>
            <p className="mt-2 text-sm text-[#5A5F69] dark:text-neutral-400">
              Try adjusting your search query, category, or price filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pageItems.map((p) => {
              const saved = favorites.includes(p.id);
              const st = stockInfo(p.stock);
              return (
                <article
                  key={p.id}
                  className="bg-white dark:bg-[#1A1D24] rounded-[26px] overflow-hidden border border-black/8 dark:border-white/10 flex flex-col hover:-translate-y-0.5 transition-transform"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${p.id}`)}
                      className="w-full h-full block"
                    >
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    </button>
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#050505] text-[10px] font-semibold">
                      {p.tag}
                    </span>
                    <button
                      type="button"
                      aria-label={`Save ${p.name}`}
                      onClick={() => toggleFavorite(p.id, p.name)}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center ${
                        saved ? 'bg-[#FF4D0B] text-white' : 'bg-white/95 text-[#050505]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A5F69] dark:text-neutral-400">
                        <span>{p.category}</span>
                        <span className="font-mono text-[10px]">{p.sku}</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-medium">
                        <button type="button" onClick={() => navigate(`/product/${p.id}`)} className="text-left hover:underline">
                          {p.name}
                        </button>
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                        {p.summary}
                      </p>
                      <span className={`mt-2.5 inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                      <strong className="font-display text-lg tabular-nums">${p.price}</strong>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={st.qty <= 0}
                          onClick={() => addToCart(p, 1)}
                          className="px-3 py-1.5 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold disabled:opacity-40"
                        >
                          {st.qty <= 0 ? 'Sold Out' : 'Add'}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${p.id}`)}
                          className="px-3.5 py-1.5 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        {totalPages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Product pagination">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage(safePage - 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-full bg-white border border-black/10 text-xs font-semibold disabled:opacity-40"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <button
                key={pNum}
                type="button"
                aria-current={pNum === safePage ? 'page' : undefined}
                onClick={() => {
                  setPage(pNum);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-9 h-9 rounded-full text-xs font-semibold border transition-colors ${
                  pNum === safePage
                    ? 'bg-[#050505] text-white border-transparent'
                    : 'bg-white border-black/10 hover:border-[#FF4D0B]'
                }`}
              >
                {pNum}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage(safePage + 1);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2 rounded-full bg-white border border-black/10 text-xs font-semibold disabled:opacity-40"
            >
              Next →
            </button>
          </nav>
        )}
      </section>
    </>
  );
};

export const ProductDetailView: React.FC<SharedProps & { id: string }> = ({
  id,
  products,
  cart,
  navigate,
  favorites,
  toggleFavorite,
  addToCart,
}) => {
  const item = products.find((p) => p.id === id);
  const variantMeta = item ? getProductVariants(item) : { label: 'Edition', options: ['Standard'] };
  const [selectedVariant, setSelectedVariant] = useState(variantMeta.options[0]);
  const [qty, setQty] = useState(1);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  useEffect(() => {
    const nextMeta = item ? getProductVariants(item) : { label: 'Edition', options: ['Standard'] };
    setSelectedVariant(nextMeta.options[0]);
    setQty(1);
    setAddedNotice(null);
  }, [id, item?.id]);

  // Stock is tracked per product across all selected variants in cart
  const inCartTotal = cart.filter((c) => c.id === id).reduce((sum, c) => sum + c.qty, 0);
  const maxRemain = item ? Math.max(0, item.stock - inCartTotal) : 0;
  const safeQty = maxRemain > 0 ? Math.min(Math.max(1, qty), maxRemain) : 0;

  return (
    <>
      <PageHero
        crumb="Product"
        title={item ? item.name : 'Product Not Found'}
        lead="Full equipment specifications, SKU, variants, stock availability, and related badminton gear."
        tone="light"
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        {!item ? (
          <NotFound heading="Product Not Found" back="/product" backLabel="Back to Products" navigate={navigate} />
        ) : (() => {
          const st = stockInfo(item.stock);
          return (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 rounded-[30px] overflow-hidden aspect-[4/3.2]">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="lg:col-span-6 bg-white dark:bg-[#1A1D24] rounded-[30px] p-8 border border-black/8 dark:border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
                      {item.category} · {item.tag}
                    </p>
                    <span className="font-mono text-xs text-[#5A5F69]">SKU: {item.sku}</span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium">{item.name}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                    {item.summary}
                  </p>
                  <div className="mt-5 flex items-center gap-3 flex-wrap">
                    <p className="font-display text-3xl font-semibold tabular-nums">${item.price}</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${st.cls}`}>{st.label}</span>
                  </div>

                  {variantMeta.options.length > 1 && (
                    <div className="mt-5">
                      <span className="block text-xs font-semibold uppercase tracking-[0.06em] mb-2">
                        {variantMeta.label}: <span className="text-[#149EB8] normal-case tracking-normal">{selectedVariant}</span>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {variantMeta.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setSelectedVariant(opt);
                              setAddedNotice(null);
                            }}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                              selectedVariant === opt
                                ? 'bg-[#050505] text-white border-transparent'
                                : 'bg-[#F3F4F8] border-black/10 hover:border-[#FF4D0B]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-semibold uppercase tracking-[0.06em]">Quantity</span>
                    <div className="inline-flex items-center gap-2 p-1 rounded-full bg-[#F3F4F8] dark:bg-white/10 border border-black/10 dark:border-white/10">
                      <button
                        type="button"
                        disabled={safeQty <= 1}
                        onClick={() => setQty(Math.max(1, safeQty - 1))}
                        className="w-7 h-7 rounded-full bg-white dark:bg-[#1A1D24] font-semibold disabled:opacity-35"
                      >
                        −
                      </button>
                      <span className="min-w-[24px] text-center text-sm font-semibold tabular-nums">{safeQty}</span>
                      <button
                        type="button"
                        disabled={safeQty >= maxRemain}
                        onClick={() => setQty(Math.min(maxRemain, safeQty + 1))}
                        className="w-7 h-7 rounded-full bg-white dark:bg-[#1A1D24] font-semibold disabled:opacity-35"
                      >
                        +
                      </button>
                    </div>
                    <small className="text-xs text-[#5A5F69]">
                      {inCartTotal > 0 ? `${inCartTotal} in cart · ${maxRemain} left` : `${item.stock} available`}
                    </small>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={safeQty <= 0}
                      onClick={() => {
                        if (addToCart(item, safeQty, selectedVariant)) {
                          setAddedNotice(`Added ${safeQty}× ${item.name} (${selectedVariant}) to cart.`);
                        }
                      }}
                      className="px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold disabled:opacity-40"
                    >
                      {st.qty <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button
                      type="button"
                      disabled={safeQty <= 0}
                      onClick={() => {
                        if (safeQty > 0) addToCart(item, safeQty, selectedVariant);
                        navigate('/checkout');
                      }}
                      className="px-6 py-3 rounded-full bg-[#050505] dark:bg-white/15 text-white text-xs font-semibold disabled:opacity-40"
                    >
                      Buy Now →
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id, item.name)}
                      className="px-5 py-3 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold"
                    >
                      {favorites.includes(item.id) ? 'Saved ♥' : 'Save ♡'}
                    </button>
                  </div>
                  {addedNotice && (
                    <p className="mt-3 p-3 rounded-xl bg-[#149EB8]/10 text-xs text-[#0a6e82] flex items-center justify-between gap-3">
                      <span>{addedNotice}</span>
                      <button type="button" onClick={() => navigate('/cart')} className="font-semibold underline shrink-0">
                        View Cart →
                      </button>
                    </p>
                  )}
                  <table className="mt-6 w-full text-sm">
                    <tbody>
                      {Object.entries(item.specs).map(([k, v]) => (
                        <tr key={k} className="border-b border-black/10 dark:border-white/10">
                          <th className="py-3 text-left font-medium text-[#5A5F69] dark:text-neutral-400 w-[42%]">
                            {k}
                          </th>
                          <td className="py-3">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-4 text-[11px] text-[#5A5F69]">
                    Local demo storefront: inventory &amp; cart are stored only in browser localStorage. No server or live payment is connected.
                  </p>
                </div>
              </div>
              <h3 className="mt-12 mb-5 font-display text-2xl font-medium">Related Equipment</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {products
                  .filter((p) => (item.related.includes(p.id) || p.category === item.category) && p.id !== item.id)
                  .slice(0, 3)
                  .map((r) => (
                    <article
                      key={r.id}
                      className="bg-white dark:bg-[#1A1D24] rounded-[24px] overflow-hidden border border-black/8 dark:border-white/10"
                    >
                      <img src={r.image} alt={r.name} className="w-full aspect-[4/2.6] object-cover" />
                      <div className="p-5 flex items-center justify-between gap-2">
                        <div>
                          <strong className="font-display text-base block">{r.name}</strong>
                          <span className="text-xs text-[#5A5F69]">${r.price}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${r.id}`)}
                          className="px-4 py-2 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
                        >
                          View
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
            </>
          );
        })()}
      </section>
    </>
  );
};

export const TrainingView: React.FC<SharedProps> = ({ navigate }) => {
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Professional'];
  const [lvl, setLvl] = useState('All');
  const list = TRAINING.filter((t) => lvl === 'All' || t.level === lvl);

  return (
    <>
      <PageHero
        crumb="Training"
        title="Training Programs"
        lead="Structured badminton pathways from first grip fundamentals to advanced doubles rotations and pro smash power."
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="flex flex-wrap gap-2 mb-7">
          {levels.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLvl(l)}
              className={`px-4 py-2 rounded-full text-xs font-medium border ${
                lvl === l
                  ? 'bg-[#050505] dark:bg-[#FF4D0B] text-white border-transparent'
                  : 'bg-white dark:bg-[#1A1D24] border-black/10 dark:border-white/10'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((t) => (
            <article
              key={t.id}
              className="bg-white dark:bg-[#1A1D24] rounded-[26px] overflow-hidden border border-black/8 dark:border-white/10 flex flex-col"
            >
              <div className="relative aspect-[4/2.8]">
                <img src={t.image} alt={t.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white text-[#050505] text-[10px] font-semibold">
                  {t.level}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex justify-between text-[11px] text-[#5A5F69]">
                    <span>{t.format}</span>
                    <span>{t.duration}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-medium">{t.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                    {t.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between">
                  <strong className="font-display text-xl tabular-nums">${t.price}</strong>
                  <button
                    type="button"
                    onClick={() => navigate(`/training/${t.id}`)}
                    className="px-4 py-2 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
                  >
                    Open Program
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};

export const TrainingDetailView: React.FC<SharedProps & { id: string }> = ({
  id,
  navigate,
  addRegistration,
}) => {
  const item = TRAINING.find((t) => t.id === id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  return (
    <>
      <PageHero
        crumb="Training"
        title={item ? item.title : 'Program Not Found'}
        lead="Detailed drill curriculum, session duration, pricing, and local demo enrollment."
        tone="light"
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        {!item ? (
          <NotFound heading="Training Program Not Found" back="/training" backLabel="Back to Training" navigate={navigate} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 rounded-[30px] overflow-hidden aspect-[4/3.2]">
              <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
            </div>
            <div className="lg:col-span-6 bg-white dark:bg-[#1A1D24] rounded-[30px] p-8 border border-black/8 dark:border-white/10">
              <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#149EB8]">
                {item.level} · {item.format} · {item.duration}
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium">{item.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                {item.summary}
              </p>
              <p className="mt-4 font-display text-3xl font-semibold">${item.price}</p>
              <h4 className="mt-6 text-xs font-semibold uppercase tracking-[0.06em]">
                Included Activities
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-[#5A5F69] dark:text-neutral-300 list-disc pl-5">
                {item.activities.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              {done ? (
                <div className="mt-6 p-4 rounded-2xl bg-[#149EB8]/15 text-sm">
                  <strong>Enrollment saved locally!</strong> Review it anytime inside{' '}
                  <button type="button" onClick={() => navigate('/resources')} className="underline font-semibold">
                    Resources
                  </button>
                  .
                </div>
              ) : (
                <form
                  className="mt-6 flex flex-col gap-3"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                      setErr('Please enter a valid name and email address.');
                      return;
                    }
                    setErr('');
                    addRegistration({ type: 'Training', name: name.trim(), email: email.trim(), detail: item.title });
                    setDone(true);
                  }}
                >
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="px-4 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 text-sm border border-black/10 dark:border-white/10"
                  />
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="px-4 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 text-sm border border-black/10 dark:border-white/10"
                  />
                  {err && <p className="text-xs text-red-600">{err}</p>}
                  <button
                    type="submit"
                    className="w-full py-3 px-5 rounded-full bg-[#050505] dark:bg-[#FF4D0B] text-white text-xs font-semibold flex items-center justify-between"
                  >
                    <span>Enroll (Local Demo)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export const EventsView: React.FC<SharedProps & { initialCategory?: string }> = ({
  navigate,
  initialCategory,
}) => {
  const cats = ['All', ...Array.from(new Set(EVENTS.map((e) => e.category)))];
  const [cat, setCat] = useState(initialCategory && cats.includes(initialCategory) ? initialCategory : 'All');
  const list = EVENTS.filter((e) => cat === 'All' || e.category === cat);
  return (
    <>
      <PageHero
        crumb="Events"
        title="Badminton Events"
        lead="Tournaments, youth camps, multi-shuttle speed drills, friendly matches, and community challenges."
        tone="dark"
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="flex flex-wrap gap-2 mb-7">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full text-xs font-medium border ${
                cat === c
                  ? 'bg-[#FF4D0B] text-white border-transparent'
                  : 'bg-white dark:bg-[#1A1D24] border-black/10 dark:border-white/10'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((ev) => (
            <article
              key={ev.id}
              className="bg-white dark:bg-[#1A1D24] rounded-[26px] overflow-hidden border border-black/8 dark:border-white/10 flex flex-col"
            >
              <div className="relative aspect-[4/2.8]">
                <img src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white text-[#050505] text-[10px] font-semibold">
                  {ev.category}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex justify-between text-[11px] text-[#5A5F69]">
                    <span>{ev.date}</span>
                    <span>{ev.location}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-medium">{ev.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                    {ev.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/events/${ev.id}`)}
                  className="self-start px-5 py-2 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
                >
                  Open Event →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
};

export const EventDetailView: React.FC<SharedProps & { id: string }> = ({
  id,
  navigate,
  addRegistration,
}) => {
  const ev = EVENTS.find((e) => e.id === id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  return (
    <>
      <PageHero
        crumb="Events"
        title={ev ? ev.title : 'Event Not Found'}
        lead="Event schedule, venue details, participation requirements, and local demo registration."
        tone="dark"
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        {!ev ? (
          <NotFound heading="Event Not Found" back="/events" backLabel="Back to Events" navigate={navigate} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 rounded-[30px] overflow-hidden aspect-[4/3.2]">
              <img src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
            </div>
            <div className="lg:col-span-6 bg-white dark:bg-[#1A1D24] rounded-[30px] p-8 border border-black/8 dark:border-white/10">
              <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#FF4D0B]">
                {ev.category} · {ev.date}
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium">{ev.title}</h2>
              <p className="mt-1 text-sm font-medium">{ev.location}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                {ev.summary}
              </p>
              <h4 className="mt-5 text-xs font-semibold uppercase tracking-[0.06em]">Schedule</h4>
              <ul className="mt-2 space-y-1 text-sm text-[#5A5F69] dark:text-neutral-300 list-disc pl-5">
                {ev.schedule.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h4 className="mt-5 text-xs font-semibold uppercase tracking-[0.06em]">Requirements</h4>
              <ul className="mt-2 space-y-1 text-sm text-[#5A5F69] dark:text-neutral-300 list-disc pl-5">
                {ev.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              {done ? (
                <div className="mt-6 p-4 rounded-2xl bg-[#149EB8]/15 text-sm">
                  <strong>Event registration saved locally!</strong>
                </div>
              ) : (
                <form
                  className="mt-6 flex flex-col gap-3"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                      setErr('Please enter a valid name and email address.');
                      return;
                    }
                    setErr('');
                    addRegistration({ type: 'Event', name: name.trim(), email: email.trim(), detail: ev.title });
                    setDone(true);
                  }}
                >
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Participant name"
                    className="px-4 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 text-sm border border-black/10 dark:border-white/10"
                  />
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="px-4 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 text-sm border border-black/10 dark:border-white/10"
                  />
                  {err && <p className="text-xs text-red-600">{err}</p>}
                  <button
                    type="submit"
                    className="w-full py-3 px-5 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold flex items-center justify-between"
                  >
                    <span>Register Locally</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export const TeamView: React.FC<SharedProps> = ({ navigate }) => (
  <>
    <PageHero
      crumb="Team"
      title="Coaches & Team"
      lead="Meet ZMASH’s certified badminton coaches, biomechanics trainers, circuit players, and racket specialists."
      navigate={navigate}
    />
    <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {TEAM.map((m) => (
          <article
            key={m.id}
            className="bg-white dark:bg-[#1A1D24] rounded-[26px] overflow-hidden border border-black/8 dark:border-white/10 flex flex-col"
          >
            <div className="relative aspect-[4/3]">
              <img src={m.image} alt={m.name} className="w-full h-full object-cover object-top" />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white text-[#050505] text-[10px] font-semibold">
                {m.category}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] text-[#5A5F69]">
                  {m.location} · {m.experience}
                </p>
                <h3 className="mt-1 font-display text-xl font-medium">{m.name}</h3>
                <p className="mt-1 text-xs text-[#5A5F69] dark:text-neutral-400">
                  <strong>{m.role}</strong> — {m.specialty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/team/${m.id}`)}
                className="self-start px-4 py-2 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
              >
                View Bio
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  </>
);

export const TeamDetailView: React.FC<SharedProps & { id: string }> = ({ id, navigate }) => {
  const m = TEAM.find((x) => x.id === id);
  return (
    <>
      <PageHero
        crumb="Team"
        title={m ? m.name : 'Profile Not Found'}
        lead="Coach biography, specialty focus, career highlights, and direct session booking."
        tone="light"
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        {!m ? (
          <NotFound heading="Team Member Not Found" back="/team" backLabel="Back to Team" navigate={navigate} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 rounded-[30px] overflow-hidden aspect-[4/3.2]">
              <img src={m.image} alt={m.name} className="w-full h-full object-cover object-top" />
            </div>
            <div className="lg:col-span-6 bg-white dark:bg-[#1A1D24] rounded-[30px] p-8 border border-black/8 dark:border-white/10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#149EB8]">
                {m.category} · {m.location}
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium">{m.name}</h2>
              <p className="mt-1 text-sm font-semibold">
                {m.role} — {m.experience}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                {m.bio}
              </p>
              <ul className="mt-5 space-y-1.5 text-sm text-[#5A5F69] dark:text-neutral-300 list-disc pl-5">
                {m.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <div className="mt-6 flex gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => navigate('/training/single-session')}
                  className="px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
                >
                  Book Session with {m.name.split(' ')[0]}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/team')}
                  className="px-6 py-3 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold"
                >
                  All Team
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
};

export const ActivityView: React.FC<{ navigate: (r: string) => void; initialTab?: string }> = ({
  navigate,
  initialTab,
}) => {
  const valid = initialTab === 'smash' || initialTab === 'distance' ? initialTab : 'activity';
  const [tab, setTab] = useState<'activity' | 'smash' | 'distance'>(valid);
  const m = ACTIVITY_METRICS[tab];
  return (
    <>
      <PageHero
        crumb="Activity"
        title="Activity Tracking"
        lead="Monitor rally energy output, overhead smash velocity, and six-corner court movement insights."
        tone="dark"
        navigate={navigate}
      />
      <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
        <div className="flex flex-wrap gap-2 mb-7">
          {(['activity', 'smash', 'distance'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`px-5 py-2 rounded-full text-xs font-semibold ${
                tab === k
                  ? 'bg-[#FF4D0B] text-white'
                  : 'bg-white dark:bg-[#1A1D24] border border-black/10 dark:border-white/10'
              }`}
            >
              {ACTIVITY_METRICS[k].title}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-white dark:bg-[#1A1D24] rounded-[30px] p-8 border border-black/8 dark:border-white/10">
            <div className="flex justify-between items-center">
              <strong className="text-sm">{m.title}</strong>
              <span className="px-3 py-1 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold">
                {m.badge}
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <strong className="font-display text-5xl font-medium tabular-nums">{m.value}</strong>
              <span className="text-sm text-[#5A5F69]">{m.unit}</span>
            </div>
            <p className="mt-1 text-xs text-[#5A5F69]">{m.sub}</p>
            <svg viewBox="0 0 320 90" className="mt-4 w-full h-36" preserveAspectRatio="none">
              <line x1="0" y1="22" x2="320" y2="22" stroke="#E8EAF0" strokeDasharray="3 4" />
              <line x1="0" y1="50" x2="320" y2="50" stroke="#E8EAF0" strokeDasharray="3 4" />
              <path d={`${m.path} L320 90 L0 90 Z`} fill="rgba(255,77,11,0.14)" />
              <path d={m.path} fill="none" stroke="#FF4D0B" strokeWidth="2.5" strokeLinecap="round" />
              {m.dots.map(([cx, cy], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={i === 1 ? 5 : 4}
                  fill={i === 1 ? '#FF4D0B' : '#FFF'}
                  stroke={i === 1 ? '#FFF' : '#FF4D0B'}
                  strokeWidth="2"
                />
              ))}
            </svg>
            <div className="mt-5 pt-4 border-t border-black/10 dark:border-white/10 grid grid-cols-3 gap-4">
              {m.stats.map((s) => (
                <div key={s.label}>
                  <span className="text-[11px] text-[#5A5F69]">{s.label}</span>
                  <div className="font-display text-xl font-semibold tabular-nums">
                    {s.value} <small className="text-xs font-normal text-[#5A5F69]">{s.unit}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6 bg-white dark:bg-[#1A1D24] rounded-[30px] p-8 border border-black/8 dark:border-white/10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#149EB8]">
              Badminton Insights
            </p>
            <h3 className="mt-2 font-display text-3xl font-medium">{m.title} Breakdown</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
              {m.description}
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#5A5F69] dark:text-neutral-300 list-disc pl-5">
              {m.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};

export const AboutView: React.FC<{ navigate: (r: string) => void }> = ({ navigate }) => (
  <>
    <PageHero
      crumb="About"
      title="About ZMASH"
      lead="Our story, mission, vision, training philosophy, and global badminton community."
      navigate={navigate}
    />
    <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 rounded-[30px] overflow-hidden aspect-[4/3]">
          <img src={IMAGES.greenCourt} alt="ZMASH badminton court" className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-6 bg-white dark:bg-[#1A1D24] rounded-[30px] p-8 border border-black/8 dark:border-white/10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#149EB8]">
            Brand Story
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium">
            A new species of badminton sportainment.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
            ZMASH unites tournament-grade courts, carbon racket craft, guided coaching, and simple local-first performance tracking into one modern sports platform.
          </p>
          <div className="mt-6 flex gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => navigate('/training')}
              className="px-6 py-3 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold"
            >
              Explore Training
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-6 py-3 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold"
            >
              Contact Our Team
            </button>
          </div>
        </div>
      </div>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          ['01 · Mission', 'Elevate Everyday Rallies', 'Make structured badminton coaching, feather shuttles, and welcoming doubles communities accessible to everyone.'],
          ['02 · Vision', 'Built for Future Healthiness', 'Shape vibrant local sports halls where movement science and minimalist gear sustain lifelong fitness.'],
          ['03 · Philosophy', 'Footwork First, Always', 'Every smash begins with balance. Our clinics prioritize split-step timing and calm shot selection under pressure.'],
        ].map(([k, t, d]) => (
          <article key={k} className="bg-white dark:bg-[#1A1D24] rounded-[26px] p-7 border border-black/8 dark:border-white/10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#149EB8]">{k}</p>
            <h3 className="mt-2 font-display text-xl font-medium">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">{d}</p>
          </article>
        ))}
      </div>
    </section>
  </>
);

export const TestimonialsView: React.FC<{ navigate: (r: string) => void }> = ({ navigate }) => (
  <>
    <PageHero
      crumb="Reviews"
      title="Player Reviews"
      lead="Honest ratings and reflections from club doubles players, team captains, and weekend regulars."
      tone="light"
      navigate={navigate}
    />
    <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {TESTIMONIALS.map((r) => (
          <article key={r.id} className="bg-white dark:bg-[#1A1D24] rounded-[26px] p-7 border border-black/8 dark:border-white/10 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-1.5 text-[#FF9F1C] mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
                <strong className="text-sm text-[#050505] dark:text-white ml-1">{r.rating}</strong>
              </div>
              <blockquote className="text-[15px] leading-relaxed">{r.quote}</blockquote>
            </div>
            <div className="pt-4 border-t border-black/10 dark:border-white/10">
              <strong className="font-display block">{r.author}</strong>
              <span className="text-xs text-[#5A5F69]">
                {r.role} · {r.program}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  </>
);

export const ResourcesView: React.FC<SharedProps> = ({ navigate, products, favorites, registrations }) => (
  <>
    <PageHero
      crumb="Resources"
      title="Resources & Saved"
      lead="Post-match recovery guides, string tension tips, feather shuttle speed charts, and your local saved items."
      tone="light"
      navigate={navigate}
    />
    <section className="w-full px-4 sm:px-8 lg:px-12 py-12">
      <div className="flex flex-wrap gap-2.5 mb-7">
        <button type="button" onClick={() => navigate('/cart')} className="px-4 py-2 rounded-full bg-white dark:bg-[#1A1D24] border border-black/10 dark:border-white/10 text-xs font-semibold">Open Cart</button>
        <button type="button" onClick={() => navigate('/orders')} className="px-4 py-2 rounded-full bg-white border border-black/10 text-xs font-semibold">My Orders</button>
        <button type="button" onClick={() => navigate('/product')} className="px-4 py-2 rounded-full bg-[#FF4D0B] text-white text-xs font-semibold">Browse Products →</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {RESOURCES.map((res) => (
          <article key={res.id} id={res.id} className="bg-white dark:bg-[#1A1D24] rounded-[26px] p-6 border border-black/8 dark:border-white/10">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#149EB8]">
              {res.category} · {res.readTime}
            </p>
            <h3 className="mt-2 font-display text-lg font-medium">{res.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5A5F69] dark:text-neutral-400">
              {res.summary}
            </p>
            <ul className="mt-3 space-y-1 text-xs text-[#5A5F69] dark:text-neutral-300 list-disc pl-4">
              {res.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#1A1D24] rounded-[28px] p-7 border border-black/8 dark:border-white/10">
          <h3 className="font-display text-xl font-medium">Favorite Products ({favorites.length})</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {favorites.length === 0 ? (
              <li className="text-[#5A5F69]">No saved products yet.</li>
            ) : (
              products.filter((p) => favorites.includes(p.id)).map((p) => (
                <li key={p.id} className="flex justify-between px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10">
                  <button type="button" onClick={() => navigate(`/product/${p.id}`)} className="font-medium hover:underline">
                    {p.name}
                  </button>
                  <span>${p.price}</span>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="bg-white dark:bg-[#1A1D24] rounded-[28px] p-7 border border-black/8 dark:border-white/10">
          <h3 className="font-display text-xl font-medium">Local Registrations ({registrations.length})</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {registrations.length === 0 ? (
              <li className="text-[#5A5F69]">No local submissions yet.</li>
            ) : (
              registrations.map((r) => (
                <li key={r.id} className="px-3.5 py-2.5 rounded-xl bg-[#F3F4F8] dark:bg-white/10 flex justify-between gap-3">
                  <span>
                    <strong>{r.type}:</strong> {r.name} — {r.detail}
                  </span>
                  <small className="text-[#5A5F69] shrink-0">{r.createdAt}</small>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  </>
);

export const ContactView: React.FC<SharedProps> = ({ navigate, addRegistration }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  return (
    <section className="w-full bg-white dark:bg-[#16181E] px-4 sm:px-8 lg:px-12 py-12 lg:py-16 min-h-[70vh] flex items-center">
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Column — Heading, Subtitle & Contact Details */}
        <div className="lg:col-span-6 flex flex-col justify-center gap-8 py-2">
          <div>
            <h1 className="font-display text-[32px] sm:text-[40px] lg:text-[44px] font-normal leading-[1.08] tracking-[-0.03em] text-[#050505] dark:text-white">
              Talk to our
              <br />
              support team
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400 max-w-md">
              Feel free to reach out for help with your order, coaching sessions, or any questions
              you may have regarding your purchase.
            </p>
          </div>

          <div className="flex flex-col gap-3.5">
            <a
              href="mailto:hello@zmash.com"
              className="inline-flex items-center gap-3 text-[13.5px] font-normal text-[#050505] dark:text-white hover:opacity-75 transition-opacity"
            >
              <span className="w-9 h-9 rounded-lg bg-[#F3F4F8] dark:bg-white/10 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#050505] dark:text-white" />
              </span>
              <span>hello@zmash.com</span>
            </a>

            <div className="inline-flex items-center gap-3 text-[13.5px] font-normal text-[#050505] dark:text-white">
              <span className="w-9 h-9 rounded-lg bg-[#F3F4F8] dark:bg-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#050505] dark:text-white" />
              </span>
              <span>San Diego, California &amp; Jakarta, Indonesia</span>
            </div>

            <a
              href="tel:+16195550194"
              className="inline-flex items-center gap-3 text-[13.5px] font-normal text-[#050505] dark:text-white hover:opacity-75 transition-opacity"
            >
              <span className="w-9 h-9 rounded-lg bg-[#F3F4F8] dark:bg-white/10 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-[#050505] dark:text-white" />
              </span>
              <span>+1 (619) 555-0194</span>
            </a>
          </div>
        </div>

        {/* Right Column — Soft Gray Form Card */}
        <div className="lg:col-span-6 bg-[#F3F4F8] dark:bg-[#1E2129] rounded-[24px] p-6 sm:p-8 lg:p-9">
          {done ? (
            <div className="h-full min-h-[340px] flex flex-col justify-center items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[#050505] dark:bg-[#FF4D0B] text-white flex items-center justify-center text-lg">
                ✓
              </div>
              <h2 className="font-display text-2xl font-medium">Message saved locally</h2>
              <p className="text-sm leading-relaxed text-[#5A5F69] dark:text-neutral-400">
                Thank you for reaching out. Since this is a static demo with no backend server,
                your inquiry has been saved in your browser storage. View it under{' '}
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="underline font-semibold text-[#050505] dark:text-white"
                >
                  Resources
                </button>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setDone(false);
                  setName('');
                  setEmail('');
                  setPhone('');
                  setMessage('');
                }}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#050505] dark:bg-[#FF4D0B] text-white text-xs font-semibold"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              className="flex flex-col gap-5"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim().length < 2) {
                  setErr('Please enter your full name.');
                  return;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                  setErr('Please enter a valid email address.');
                  return;
                }
                if (
                  phone.trim() &&
                  (!/^[0-9+\-\s().]+$/.test(phone.trim()) || phone.replace(/\D/g, '').length < 7)
                ) {
                  setErr('Please enter a valid phone number (at least 7 digits).');
                  return;
                }
                if (message.trim().length < 5) {
                  setErr('Please write a brief message.');
                  return;
                }
                setErr('');
                addRegistration({
                  type: 'Contact',
                  name: name.trim(),
                  email: email.trim(),
                  detail: phone.trim() ? `${phone.trim()} — ${message.trim()}` : message.trim(),
                });
                setDone(true);
              }}
            >
              <label className="flex flex-col gap-2 text-[12.5px] font-medium text-[#050505] dark:text-neutral-200">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter Your Full Name"
                  className="w-full px-4 py-3 rounded-[10px] bg-white dark:bg-[#14171D] border border-black/5 dark:border-white/10 text-sm text-[#050505] dark:text-white placeholder:text-neutral-400 outline-none focus:border-black/25 dark:focus:border-white/30 transition-colors"
                />
              </label>

              <label className="flex flex-col gap-2 text-[12.5px] font-medium text-[#050505] dark:text-neutral-200">
                <span>Email Address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Your Email Address"
                  className="w-full px-4 py-3 rounded-[10px] bg-white dark:bg-[#14171D] border border-black/5 dark:border-white/10 text-sm text-[#050505] dark:text-white placeholder:text-neutral-400 outline-none focus:border-black/25 dark:focus:border-white/30 transition-colors"
                />
              </label>

              <label className="flex flex-col gap-2 text-[12.5px] font-medium text-[#050505] dark:text-neutral-200">
                <span>Phone Number</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter Your Phone Number"
                  className="w-full px-4 py-3 rounded-[10px] bg-white dark:bg-[#14171D] border border-black/5 dark:border-white/10 text-sm text-[#050505] dark:text-white placeholder:text-neutral-400 outline-none focus:border-black/25 dark:focus:border-white/30 transition-colors"
                />
              </label>

              <label className="flex flex-col gap-2 text-[12.5px] font-medium text-[#050505] dark:text-neutral-200">
                <span>Message</span>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write Your Message Here"
                  className="w-full px-4 py-3 rounded-[10px] bg-white dark:bg-[#14171D] border border-black/5 dark:border-white/10 text-sm text-[#050505] dark:text-white placeholder:text-neutral-400 outline-none focus:border-black/25 dark:focus:border-white/30 transition-colors resize-none"
                />
              </label>

              {err && <p className="text-xs text-red-600 dark:text-red-400">{err}</p>}

              <div className="pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1C1D20] dark:bg-[#FF4D0B] text-white text-[13px] font-medium hover:opacity-90 transition-opacity"
                >
                  <span>Send Message</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

