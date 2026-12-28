import productsJson from '../../granger-source/data/products.json';
import categoriesJson from '../../granger-source/data/categories.json';
import trainingJson from '../../granger-source/data/training.json';
import eventsJson from '../../granger-source/data/events.json';
import teamJson from '../../granger-source/data/team.json';
import testimonialsJson from '../../granger-source/data/testimonials.json';
import activityJson from '../../granger-source/data/activity.json';
import resourcesJson from '../../granger-source/data/resources.json';

import heroCourtImg from '../assets/images/badminton_hero_court_1797862341466.jpg';
import clayShuttlesImg from '../assets/images/badminton_clay_shuttles_1797862341871.jpg';
import greenRacketImg from '../assets/images/badminton_green_racket_1797862343261.jpg';
import skyNetImg from '../assets/images/badminton_sky_net_1797862346214.jpg';
import shoesCourtImg from '../assets/images/badminton_shoes_court_1797862343136.jpg';
import sessionServeImg from '../assets/images/badminton_session_serve_1797862345714.jpg';
import coachHendroImg from '../assets/images/coach_hendro_pratama_1798470601766.jpg';
import trainerClaireImg from '../assets/images/trainer_claire_dubois_1798470601841.jpg';
import playerMeiLinImg from '../assets/images/player_mei_lin_zhou_1798470602611.jpg';
import specialistDanielImg from '../assets/images/specialist_daniel_okafor_1798470603788.jpg';
import gearRacketImg from '../assets/images/gear_carbon_racket_1798470642210.jpg';
import gearShuttlesImg from '../assets/images/gear_feather_shuttles_1798470642093.jpg';
import gearShoesImg from '../assets/images/gear_court_shoes_1798470642276.jpg';
import gearBagImg from '../assets/images/gear_racket_bag_1798470644411.jpg';
import gearJerseyImg from '../assets/images/gear_match_jersey_1798470688105.jpg';
import gearGripImg from '../assets/images/gear_overgrip_pack_1798470687686.jpg';
import eventCampImg from '../assets/images/event_badminton_camp_1798470690088.jpg';

const ASSET_MAP: Record<string, string> = {
  'assets/images/hero-badminton-court.jpg': heroCourtImg,
  'assets/images/clay-shuttlecocks.jpg': clayShuttlesImg,
  'assets/images/green-badminton-court.jpg': greenRacketImg,
  'assets/images/badminton-sky-net.jpg': skyNetImg,
  'assets/images/badminton-shoes-court.jpg': shoesCourtImg,
  'assets/images/badminton-session-serve.jpg': sessionServeImg,
  'assets/images/coach-hendro.jpg': coachHendroImg,
  'assets/images/trainer-claire.jpg': trainerClaireImg,
  'assets/images/player-mei-lin.jpg': playerMeiLinImg,
  'assets/images/specialist-daniel.jpg': specialistDanielImg,
  'assets/images/gear-racket.jpg': gearRacketImg,
  'assets/images/gear-shuttles.jpg': gearShuttlesImg,
  'assets/images/gear-shoes.jpg': gearShoesImg,
  'assets/images/gear-bag.jpg': gearBagImg,
  'assets/images/gear-jersey.jpg': gearJerseyImg,
  'assets/images/gear-grip.jpg': gearGripImg,
  'assets/images/event-camp.jpg': eventCampImg,
};

export const BUNDLED_IMAGE_OPTIONS = [
  { label: 'Carbon Racket', src: ASSET_MAP['assets/images/gear-racket.jpg'] },
  { label: 'Feather Shuttles', src: ASSET_MAP['assets/images/gear-shuttles.jpg'] },
  { label: 'Court Shoes', src: ASSET_MAP['assets/images/gear-shoes.jpg'] },
  { label: 'Racket Bag', src: ASSET_MAP['assets/images/gear-bag.jpg'] },
  { label: 'Match Jersey', src: ASSET_MAP['assets/images/gear-jersey.jpg'] },
  { label: 'Overgrip Pack', src: ASSET_MAP['assets/images/gear-grip.jpg'] },
  { label: 'Youth Camp', src: ASSET_MAP['assets/images/event-camp.jpg'] },
  { label: 'Turquoise Court', src: ASSET_MAP['assets/images/hero-badminton-court.jpg'] },
  { label: 'Clay Shuttles', src: ASSET_MAP['assets/images/clay-shuttlecocks.jpg'] },
  { label: 'Green Racket', src: ASSET_MAP['assets/images/green-badminton-court.jpg'] },
  { label: 'Sky Net', src: ASSET_MAP['assets/images/badminton-sky-net.jpg'] },
  { label: 'Match Serve', src: ASSET_MAP['assets/images/badminton-session-serve.jpg'] },
];

export const resolveBadmintonImage = (path: string) => ASSET_MAP[path] || path;

export const IMAGES = {
  hero: ASSET_MAP['assets/images/hero-badminton-court.jpg'],
  clay: ASSET_MAP['assets/images/clay-shuttlecocks.jpg'],
  greenCourt: ASSET_MAP['assets/images/green-badminton-court.jpg'],
  skyNet: ASSET_MAP['assets/images/badminton-sky-net.jpg'],
  shoes: ASSET_MAP['assets/images/badminton-shoes-court.jpg'],
  serve: ASSET_MAP['assets/images/badminton-session-serve.jpg'],
};

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  featured?: boolean;
  tag: string;
  image: string;
  summary: string;
  specs: Record<string, string>;
  related: string[];
}

export interface TrainingItem {
  id: string;
  title: string;
  shortTitle: string;
  level: string;
  format: string;
  duration: string;
  price: number;
  venue: string;
  members: string;
  image: string;
  summary: string;
  activities: string[];
}

export interface EventItem {
  id: string;
  title: string;
  category: string;
  date: string;
  location: string;
  image: string;
  tilt: string;
  tags: string[];
  summary: string;
  schedule: string[];
  requirements: string[];
}

export interface TeamItem {
  id: string;
  name: string;
  role: string;
  category: string;
  location: string;
  experience: string;
  specialty: string;
  image: string;
  bio: string;
  highlights: string[];
}

export interface TestimonialItem {
  id: string;
  index: string;
  quote: string;
  rating: string;
  author: string;
  role: string;
  program: string;
}

export interface ActivityMetric {
  title: string;
  badge: string;
  value: string;
  unit: string;
  sub: string;
  description: string;
  stats: Array<{ label: string; value: string; unit: string }>;
  path: string;
  dots: Array<[number, number]>;
  tips: string[];
}

export interface ResourceItem {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  details: string[];
}

export interface CartEntry {
  id: string;
  sku: string;
  name: string;
  price: number;
  image: string;
  category: string;
  qty: number;
  variant?: string;
}

export const cartItemKey = (item: Pick<CartEntry, 'id' | 'variant'>) =>
  `${item.id}::${item.variant || 'Standard'}`;

export const getProductVariants = (
  product: Pick<ProductItem, 'id' | 'category'>
): { label: string; options: string[] } => {
  if (product.id === 'court-grip-shoes') {
    return {
      label: 'Shoe Size',
      options: ['US 7 / EU 40', 'US 8 / EU 41', 'US 9 / EU 42', 'US 10 / EU 43', 'US 11 / EU 44'],
    };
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
    return {
      label: 'Grip / Tension',
      options: ['4U / G5 · 24 lbs', '4U / G5 · 26 lbs', '3U / G4 · 27 lbs'],
    };
  }
  if (product.category === 'Shuttlecocks') {
    return {
      label: 'Speed',
      options: ['Speed 76 (Warm)', 'Speed 77 (Standard)', 'Speed 78 (Cool)'],
    };
  }
  return { label: 'Edition', options: ['Standard'] };
};

export interface CustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface OrderRecord {
  orderId: string;
  displayDate: string;
  customer: CustomerInfo;
  shippingMethod: string;
  shippingMethodId: string;
  shippingFee: number;
  paymentMethod: string;
  paymentMethodId: string;
  paymentStatus:
    | 'Demo Record — No Payment Charged'
    | 'Pending Local Confirmation'
    | 'Confirmed (Local Demo)'
    | 'Cancelled (Local Demo)'
    | string;
  orderStatus: 'Processing' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';
  notes: string;
  items: CartEntry[];
  subtotal: number;
  discountCode?: string;
  discountAmount?: number;
  total: number;
}

export interface LocalRegistration {
  id: number;
  type: string;
  name: string;
  email: string;
  detail: string;
  createdAt: string;
}

export const SHIPPING_METHODS = [
  { id: 'standard', label: 'Standard Ground', desc: '3–5 business days (Free over $200)', price: 8 },
  { id: 'express', label: 'Express Court Air', desc: '1–2 business days priority dispatch', price: 18 },
  { id: 'pickup', label: 'Local Arena Pickup', desc: 'Pick up at San Diego or Jakarta hub', price: 0 },
] as const;

export const PAYMENT_METHODS = [
  { id: 'card', label: 'Card Preference (Demo Only)', desc: 'Saved as a local demo note — no card input or charge' },
  { id: 'ewallet', label: 'E-Wallet / QRIS Preference (Demo Only)', desc: 'Local preference record — no payment processed' },
  { id: 'bank', label: 'Bank Transfer Preference (Demo Only)', desc: 'Recorded as Pending Local Confirmation' },
  { id: 'cod', label: 'Cash on Delivery Preference (Demo Only)', desc: 'Recorded as Pending Local Confirmation' },
] as const;

export const PROMO_CODES = [
  { code: 'ZMASH10', label: '10% off order', minSubtotal: 0, type: 'percent' as const, value: 10 },
  { code: 'COURT15', label: '$15 off orders $100+', minSubtotal: 100, type: 'flat' as const, value: 15 },
] as const;

export const calcDiscount = (
  subtotal: number,
  rawCode: string
): { code: string; amount: number; label: string; error?: string } => {
  const code = (rawCode || '').trim().toUpperCase();
  if (!code) return { code: '', amount: 0, label: '' };
  const found = PROMO_CODES.find((p) => p.code === code);
  if (!found) {
    return { code: '', amount: 0, label: '', error: `Promo code "${code}" not recognized. Try ZMASH10 or COURT15.` };
  }
  if (subtotal < found.minSubtotal) {
    return {
      code: '',
      amount: 0,
      label: '',
      error: `${found.code} requires a minimum subtotal of $${found.minSubtotal}.`,
    };
  }
  const amount =
    found.type === 'percent'
      ? Math.round((subtotal * found.value) / 100)
      : Math.min(subtotal, found.value);
  return { code: found.code, amount, label: found.label };
};

export const calcShipping = (subtotal: number, methodId: string) => {
  if (subtotal <= 0) return 0;
  if (methodId === 'standard' && subtotal >= 200) return 0;
  const found = SHIPPING_METHODS.find((m) => m.id === methodId);
  return found ? found.price : 8;
};

export const stockInfo = (stock: number) => {
  const n = Math.max(0, Number(stock || 0));
  if (n <= 0) return { label: 'Out of Stock', cls: 'bg-red-500/15 text-red-700 dark:text-red-300', qty: 0 };
  if (n <= 5) return { label: `Low Stock (${n})`, cls: 'bg-amber-500/20 text-amber-800 dark:text-amber-300', qty: n };
  return { label: `In Stock (${n})`, cls: 'bg-[#149EB8]/15 text-[#0a6e82] dark:text-[#56c9df]', qty: n };
};

export const INITIAL_PRODUCTS: ProductItem[] = (productsJson as unknown as ProductItem[]).map((p) => ({
  ...p,
  image: resolveBadmintonImage(p.image),
}));
export const PRODUCTS = INITIAL_PRODUCTS;
export const INITIAL_CATEGORIES: string[] = categoriesJson as string[];

export const TRAINING: TrainingItem[] = (trainingJson as unknown as TrainingItem[]).map((t) => ({
  ...t,
  image: resolveBadmintonImage(t.image),
}));

export const EVENTS: EventItem[] = (eventsJson as unknown as EventItem[]).map((e) => ({
  ...e,
  image: resolveBadmintonImage(e.image),
}));

export const TEAM: TeamItem[] = (teamJson as unknown as TeamItem[]).map((m) => ({
  ...m,
  image: resolveBadmintonImage(m.image),
}));

export const TESTIMONIALS: TestimonialItem[] = testimonialsJson as TestimonialItem[];
export const ACTIVITY_METRICS = activityJson as Record<'activity' | 'smash' | 'distance', ActivityMetric>;
export const RESOURCES: ResourceItem[] = resourcesJson as ResourceItem[];
