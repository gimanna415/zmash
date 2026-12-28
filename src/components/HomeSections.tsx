import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  MapPin,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  IMAGES,
  ProductItem,
  TeamItem,
  stockInfo,
} from '../data/badmintonData';

interface HomeProductShowcaseProps {
  products: ProductItem[];
  categories: string[];
  favorites: string[];
  toggleFavorite: (id: string, label: string) => void;
  addToCart: (p: ProductItem, qty?: number) => boolean;
  navigate: (to: string) => void;
}

export function HomeProductShowcase({
  products,
  categories,
  favorites,
  toggleFavorite,
  addToCart,
  navigate,
}: HomeProductShowcaseProps) {
  const [activeCat, setActiveCat] = useState('All');
  const trackRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    if (activeCat === 'All') return products;
    return products.filter((p) => p.category === activeCat);
  }, [products, activeCat]);

  const recommended = useMemo(() => {
    const featured = products.filter((p) => p.featured && p.stock > 0);
    const others = products.filter((p) => !p.featured && p.stock > 0);
    const combined = [...featured, ...others];
    // Pick up to 4 diverse items across categories first
    const picked: ProductItem[] = [];
    const seenCats = new Set<string>();
    for (const p of combined) {
      if (picked.length >= 4) break;
      if (!seenCats.has(p.category)) {
        picked.push(p);
        seenCats.add(p.category);
      }
    }
    for (const p of combined) {
      if (picked.length >= 4) break;
      if (!picked.some((x) => x.id === p.id)) picked.push(p);
    }
    return picked;
  }, [products]);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section
      id="product-showcase"
      className="w-full scroll-mt-4 px-4 sm:px-8 lg:px-12 py-12 lg:py-16"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D0B]" />
            SHOP GEAR
          </p>
          <h2 className="mt-3 font-display text-[32px] sm:text-[40px] lg:text-[46px] font-medium leading-[1.08] tracking-[-0.035em]">
            Explore{' '}
            <span className="inline-flex w-[56px] h-[32px] sm:w-[66px] sm:h-[36px] rounded-full overflow-hidden align-middle -translate-y-1 shadow-sm">
              <img
                src={IMAGES.greenCourt}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </span>{' '}
            our
            <br />
            badminton products.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-label="Scroll products left"
            onClick={() => scrollTrack(-1)}
            className="w-11 h-11 rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-[#1A1D24] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Scroll products right"
            onClick={() => scrollTrack(1)}
            className="w-11 h-11 rounded-full bg-[#FF4D0B] text-white flex items-center justify-center hover:scale-105 transition-transform"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              navigate(
                activeCat === 'All'
                  ? '/product'
                  : `/product?category=${encodeURIComponent(activeCat)}`
              )
            }
            className="ml-1 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#050505] dark:bg-white text-white dark:text-[#050505] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            View All Products
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex flex-wrap gap-2">
          {['All', ...categories].map((cat) => {
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCat(cat);
                  trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                }}
                className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-[#050505] text-white border-[#050505] dark:bg-[#FF4D0B] dark:border-[#FF4D0B]'
                    : 'bg-white dark:bg-[#1A1D24] border-black/10 dark:border-white/10 hover:border-[#FF4D0B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-[#5A5F69] dark:text-neutral-400">
          Swipe or use arrows · {filtered.length} items
        </span>
      </div>

      {/* Horizontal Scrolling Product Carousel */}
      <div
        ref={trackRef}
        className="mt-6 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 no-scrollbar scroll-smooth"
        aria-label="Horizontal product showcase"
      >
        {filtered.map((p) => {
          const saved = favorites.includes(p.id);
          const st = stockInfo(p.stock);
          return (
            <article
              key={p.id}
              className="snap-start shrink-0 w-[266px] sm:w-[304px] lg:w-[324px] bg-white rounded-[24px] sm:rounded-[26px] border border-black/8 overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-200 shadow-sm hover:shadow-xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <button
                  type="button"
                  onClick={() => navigate(`/product/${p.id}`)}
                  className="w-full h-full block"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </button>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#050505] text-[10px] font-semibold">
                  {p.tag}
                </span>
                <button
                  type="button"
                  onClick={() => toggleFavorite(p.id, p.name)}
                  aria-label={`Save ${p.name}`}
                  className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow transition-colors ${
                    saved
                      ? 'bg-[#FF4D0B] text-white'
                      : 'bg-white/95 text-[#050505]'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="font-mono text-[#5A5F69] dark:text-neutral-400">
                      {p.sku}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${st.cls}`}>
                      {st.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${p.id}`)}
                    className="mt-2 block text-left font-display text-[19px] font-medium leading-snug hover:text-[#FF4D0B] transition-colors"
                  >
                    {p.name}
                  </button>
                  <p className="mt-1.5 text-xs text-[#5A5F69] dark:text-neutral-400 line-clamp-2 leading-relaxed">
                    {p.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/8 dark:border-white/10 flex items-center justify-between gap-2">
                  <strong className="font-display text-xl font-semibold tabular-nums">
                    ${p.price}
                  </strong>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${p.id}`)}
                      className="px-3 py-2 rounded-full border border-black/10 dark:border-white/15 text-[11px] font-semibold hover:border-[#FF4D0B] transition-colors"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      disabled={p.stock <= 0}
                      onClick={() => addToCart(p, 1)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#FF4D0B] text-white text-[11px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      {p.stock <= 0 ? 'Sold' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* RECOMMENDED PRODUCTS DIRECTLY BELOW */}
      <div className="mt-12 rounded-[30px] bg-white dark:bg-[#1A1D24] border border-black/8 dark:border-white/10 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#FF4D0B]" />
              RECOMMENDED FOR YOU
            </p>
            <h3 className="mt-2 font-display text-[24px] sm:text-[30px] font-medium leading-[1.12] tracking-[-0.03em]">
              Top picks for your next match.
            </h3>
          </div>
          <button
            type="button"
            onClick={() => navigate('/product')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F3F4F8] dark:bg-white/10 text-xs font-semibold hover:bg-[#FF4D0B] hover:text-white transition-colors"
          >
            See Full Catalog →
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recommended.map((p) => {
            const st = stockInfo(p.stock);
            return (
              <article
                key={p.id}
                className="rounded-[22px] bg-[#F3F4F8] dark:bg-[#232730] overflow-hidden flex flex-col border border-black/5 dark:border-white/5 hover:-translate-y-0.5 transition-transform"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/product/${p.id}`)}
                  className="relative aspect-[4/3] overflow-hidden block"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#050505]/80 text-white text-[10px] font-medium">
                    Recommended · {p.category}
                  </span>
                </button>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-mono text-[#5A5F69] dark:text-neutral-400">
                        {p.sku}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/product/${p.id}`)}
                      className="mt-1.5 text-left font-display text-[16px] font-medium leading-snug hover:text-[#FF4D0B] transition-colors"
                    >
                      {p.name}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-black/8 dark:border-white/10">
                    <strong className="font-display text-lg font-semibold tabular-nums">
                      ${p.price}
                    </strong>
                    <button
                      type="button"
                      disabled={p.stock <= 0}
                      onClick={() => addToCart(p, 1)}
                      className="px-3.5 py-1.5 rounded-full bg-[#050505] dark:bg-[#FF4D0B] text-white text-[11px] font-semibold disabled:opacity-45 hover:opacity-90 transition-opacity"
                    >
                      + Cart
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface HomeTeamSectionProps {
  team: TeamItem[];
  navigate?: (to: string) => void;
}

export function HomeTeamSection({ team }: HomeTeamSectionProps) {
  return (
    <section
      id="team"
      className="w-full scroll-mt-4 px-4 sm:px-8 lg:px-12 py-12 lg:py-16"
    >
      <div>
        <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#149EB8]" />
          COACHES &amp; TEAM
        </p>
        <h2 className="mt-3 font-display text-[32px] sm:text-[40px] lg:text-[46px] font-medium leading-[1.08] tracking-[-0.035em]">
          Meet the minds behind
          <br />
          every winning rally.
        </h2>
      </div>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {team.map((m) => (
          <article
            key={m.id}
            className="bg-white rounded-[26px] border border-black/8 overflow-hidden flex flex-col shadow-sm"
          >
            <div className="relative aspect-[4/3.6] overflow-hidden">
              <img
                src={m.image}
                alt={m.name}
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#050505] text-[10px] font-semibold">
                {m.category}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col gap-3">
              <div>
                <p className="inline-flex items-center gap-1 text-[10.5px] text-[#5A5F69]">
                  <MapPin className="w-3 h-3" />
                  {m.location} · {m.experience}
                </p>
                <h3 className="mt-1.5 font-display text-[20px] font-medium">{m.name}</h3>
                <p className="text-xs font-medium text-[#149EB8] mt-0.5">{m.role}</p>
                <p className="mt-2 text-xs text-[#5A5F69] leading-relaxed">{m.bio}</p>
              </div>
              <ul className="mt-auto pt-3 border-t border-black/8 space-y-1 text-[11.5px] text-[#5A5F69] list-disc pl-4">
                {m.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

interface HomeAboutBandProps {
  navigate: (to: string) => void;
}

export function HomeAboutBand({ navigate }: HomeAboutBandProps) {
  return (
    <div className="rounded-[30px] bg-white border border-black/8 p-6 sm:p-8 lg:p-10 mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 relative rounded-[24px] overflow-hidden aspect-[4/3]">
          <img
            src={IMAGES.greenCourt}
            alt="ZMASH badminton collective court"
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/95 text-[#050505] text-[10.5px] font-semibold">
            EST — 2026 · San Diego &amp; Jakarta
          </span>
        </div>

        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.08em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D0B]" />
            ABOUT ZMASH
          </p>
          <h2 className="mt-3 font-display text-[30px] sm:text-[38px] lg:text-[42px] font-medium leading-[1.08] tracking-[-0.035em]">
            A new species of badminton sportainment.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5A5F69] max-w-2xl">
            Founded as a design-driven badminton collective, ZMASH unites tournament-grade courts,
            carbon racket craftsmanship, guided coaching, and simple local-first performance
            tracking into one calm, modern platform.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-[20px] bg-[#F3F4F8] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#149EB8]">
                01 · Mission
              </p>
              <h3 className="mt-1.5 font-display text-[15px] font-medium">
                Elevate Everyday Rallies
              </h3>
              <p className="mt-1 text-[11.5px] text-[#5A5F69] leading-relaxed">
                Make structured coaching, feather shuttles, and welcoming doubles communities
                accessible to everyone.
              </p>
            </div>
            <div className="rounded-[20px] bg-[#F3F4F8] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#FF4D0B]">
                02 · Vision
              </p>
              <h3 className="mt-1.5 font-display text-[15px] font-medium">
                Built for Future Health
              </h3>
              <p className="mt-1 text-[11.5px] text-[#5A5F69] leading-relaxed">
                Shape vibrant indoor halls combining movement science, minimalist gear, and lifelong
                fitness.
              </p>
            </div>
            <div className="rounded-[20px] bg-[#F3F4F8] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#149EB8]">
                03 · Philosophy
              </p>
              <h3 className="mt-1.5 font-display text-[15px] font-medium">
                Footwork First, Always
              </h3>
              <p className="mt-1 text-[11.5px] text-[#5A5F69] leading-relaxed">
                Every smash begins with balance, split-step timing, safe lunges, and calm shot
                selection.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#050505] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Contact Our Team
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

