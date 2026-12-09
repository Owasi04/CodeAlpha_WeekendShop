import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Avatar, Button, Image, Skeleton } from '@heroui/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Package,
  ShoppingBag,
  Sparkles,
  Zap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';
import { formatCategoryLabel, getDiscountInfo } from '../../utils/marketplace';
import CategoryIcon from './CategoryIcon';

const PROMO_SLIDES = [
  {
    id: 'flash-event',
    badge: 'Weekend Super Deals',
    title: 'Up to 25% Off Everyday & Studio Picks',
    subtitle: 'Limited-stock markdowns on furniture, pantry favorites, beauty, and desk essentials.',
    ctaLabel: 'Shop Flash Deals',
    ctaTo: '/shop?deals=true',
    bgClass: 'from-[#131921] via-[#1E293B] to-[#2D1A12]',
    accentText: 'text-amber-300'
  },
  {
    id: 'desk-setup',
    badge: 'Workspace Upgrade',
    title: 'Quiet Peripherals & Warm Task Lighting',
    subtitle: 'Build a distraction-free desk with dye-sub PBT keycaps, wool felt mats, and USB-C lamps.',
    ctaLabel: 'Explore Desk Gear',
    ctaTo: '/shop?category=Desk',
    bgClass: 'from-[#0F2937] via-[#133B4D] to-[#1A202C]',
    accentText: 'text-sky-300'
  },
  {
    id: 'under-25',
    badge: 'Value Finds',
    title: 'Daily Essentials Under $25',
    subtitle: 'Free tracked delivery automatically unlocks when your cart reaches $50.',
    ctaLabel: 'Browse Under $25',
    ctaTo: '/shop?price=under25',
    bgClass: 'from-[#3B180C] via-[#6C270D] to-[#1E242B]',
    accentText: 'text-orange-300'
  }
];

export default function HeroMarketplaceSection({ categories, products, loading }) {
  const { user, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const { openOrders } = useUI();

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [paused]);

  const activeSlide = PROMO_SLIDES[slideIdx];
  const heroSpotlight =
    products.find((p) => getDiscountInfo(p).hasDiscount) || products[0] || null;
  const heroDiscount = heroSpotlight ? getDiscountInfo(heroSpotlight) : null;

  return (
    <section aria-label="Marketplace showcase" className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
      {/* Left Rail: Category Directory (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 flex-col bg-content1 border border-divider rounded-xl overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-divider bg-content2/70 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-foreground">
            Categories
          </span>
          <RouterLink to="/shop" className="text-[11px] font-semibold text-primary hover:underline">
            View All
          </RouterLink>
        </div>

        <ul className="flex-1 divide-y divide-divider/60 overflow-y-auto max-h-[340px]">
          {loading && categories.length === 0 ? (
            Array.from({ length: 7 }).map((_, i) => (
              <li key={i} className="px-3.5 py-2.5">
                <Skeleton className="h-4 w-full rounded" />
              </li>
            ))
          ) : (
            categories.map((cat) => (
              <li key={cat.name}>
                <RouterLink
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="flex items-center justify-between px-3.5 py-2 text-xs font-medium text-default-700 hover:bg-primary/5 hover:text-primary transition-colors group"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <CategoryIcon
                      category={cat.name}
                      className="w-3.5 h-3.5 text-default-400 group-hover:text-primary shrink-0"
                    />
                    <span className="truncate capitalize">{formatCategoryLabel(cat.name)}</span>
                  </span>
                  <span className="text-[11px] text-default-400 tabular-nums">{cat.count}</span>
                </RouterLink>
              </li>
            ))
          )}
        </ul>
      </aside>

      {/* Center Stage: Promo Carousel */}
      <div
        className="lg:col-span-6 xl:col-span-7 relative rounded-xl overflow-hidden border border-divider bg-[#131921] text-white min-h-[300px] sm:min-h-[340px] flex flex-col justify-between"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={`absolute inset-0 bg-gradient-to-br ${activeSlide.bgClass} transition-colors duration-500`}
        />

        <div className="relative z-10 flex-1 grid grid-cols-1 sm:grid-cols-12 items-center gap-4 p-6 sm:p-8">
          <div className="sm:col-span-7 space-y-3.5">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${activeSlide.accentText}`}
            >
              <Zap className="w-3.5 h-3.5" />
              {activeSlide.badge}
            </span>

            <h1 className="text-2xl sm:text-3xl lg:text-[2rem] font-extrabold tracking-tight leading-[1.15] text-white">
              {activeSlide.title}
            </h1>

            <p className="text-sm text-slate-200 leading-relaxed max-w-md">
              {activeSlide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                as={RouterLink}
                to={activeSlide.ctaTo}
                color="primary"
                radius="md"
                className="font-bold px-5"
                endContent={<ArrowRight className="w-4 h-4" />}
              >
                {activeSlide.ctaLabel}
              </Button>
              <Button
                as={RouterLink}
                to="/collections"
                variant="flat"
                radius="md"
                className="bg-white/15 text-white hover:bg-white/25 font-semibold"
              >
                Curated Kits
              </Button>
            </div>
          </div>

          <div className="hidden sm:flex sm:col-span-5 justify-center">
            {products[slideIdx] ? (
              <RouterLink
                to={`/product/${products[slideIdx]._id}`}
                className="group w-full max-w-[210px] rounded-xl bg-content1 text-foreground border border-divider p-3 shadow-lg hover:scale-[1.02] transition-transform"
              >
                <div className="relative bg-content2 rounded-lg p-2 mb-2">
                  <Image
                    src={products[slideIdx].image}
                    alt={products[slideIdx].name}
                    radius="none"
                    className="w-full h-28 object-contain"
                    classNames={{ wrapper: 'w-full !max-w-full flex items-center justify-center' }}
                  />
                  {getDiscountInfo(products[slideIdx]).hasDiscount && (
                    <span className="absolute top-1.5 left-1.5 rounded bg-[#E11D48] text-white text-[10px] font-bold px-1.5 py-0.5">
                      -{getDiscountInfo(products[slideIdx]).discountPct}%
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold line-clamp-1 group-hover:text-primary">
                  {products[slideIdx].name}
                </p>
                <p className="text-sm font-bold text-[#D14300] dark:text-[#FF6B2B] tabular-nums mt-0.5">
                  ${Number(products[slideIdx].price).toFixed(2)}
                </p>
              </RouterLink>
            ) : (
              <Skeleton className="w-48 h-48 rounded-xl bg-white/10" />
            )}
          </div>
        </div>

        {/* Carousel Controls */}
        <div className="relative z-10 px-6 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Promo slides">
            {PROMO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === slideIdx}
                aria-label={`Show slide ${idx + 1}: ${slide.badge}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === slideIdx ? 'w-6 bg-[#F85606]' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)
              }
              className="p-1.5 rounded-full bg-black/30 hover:bg-black/55 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setSlideIdx((prev) => (prev + 1) % PROMO_SLIDES.length)}
              className="p-1.5 rounded-full bg-black/30 hover:bg-black/55 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Rail: Account Card + Deal of the Day */}
      <div className="lg:col-span-3 flex flex-col gap-3.5">
        {/* AliExpress/Daraz-inspired Member Welcome Card */}
        <div className="bg-content1 border border-divider rounded-xl p-4 space-y-3">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3">
                <Avatar
                  name={user.name}
                  size="sm"
                  className="bg-primary text-primary-foreground font-bold shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs text-default-500">Welcome back,</p>
                  <p className="text-sm font-bold text-foreground truncate">{user.name}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant="flat"
                  color="primary"
                  radius="md"
                  startContent={<Package className="w-3.5 h-3.5" />}
                  onPress={openOrders}
                  className="font-semibold text-xs"
                >
                  My Orders
                </Button>
                <Button
                  as={RouterLink}
                  to="/cart"
                  size="sm"
                  variant="bordered"
                  radius="md"
                  startContent={<ShoppingBag className="w-3.5 h-3.5" />}
                  className="font-semibold text-xs border-divider"
                >
                  Cart ({cartCount})
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground leading-tight">
                    Welcome to Corner Goods
                  </p>
                  <p className="text-xs text-default-500">Sign in for fast checkout &amp; tracking</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  as={RouterLink}
                  to="/register"
                  color="primary"
                  size="sm"
                  radius="md"
                  className="font-bold text-xs"
                >
                  Join Free
                </Button>
                <Button
                  as={RouterLink}
                  to="/login"
                  variant="bordered"
                  size="sm"
                  radius="md"
                  className="font-semibold text-xs border-divider"
                >
                  Sign In
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Deal of the Day Spotlight */}
        <div className="flex-1 bg-content1 border border-divider rounded-xl p-4 flex flex-col justify-start gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#D14300] dark:text-[#FF6B2B]">
              <Flame className="w-3.5 h-3.5" /> Deal of the Day
            </span>
            {heroDiscount?.hasDiscount && (
              <span className="rounded bg-[#E11D48] text-white text-[11px] font-bold px-1.5 py-0.5 tabular-nums">
                Save {heroDiscount.discountPct}%
              </span>
            )}
          </div>

          {loading || !heroSpotlight ? (
            <Skeleton className="h-28 w-full rounded-lg" />
          ) : (
            <RouterLink
              to={`/product/${heroSpotlight._id}`}
              className="group flex-1 flex items-center gap-3 p-2.5 rounded-lg bg-content2/70 hover:bg-content2 transition-colors"
            >
              <Image
                src={heroSpotlight.image}
                alt={heroSpotlight.name}
                radius="md"
                className="w-20 h-20 object-contain bg-content1 rounded-md p-1 shrink-0 border border-divider/60"
              />
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                  {heroSpotlight.name}
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-bold text-[#D14300] dark:text-[#FF6B2B] tabular-nums">
                    ${Number(heroSpotlight.price).toFixed(2)}
                  </span>
                  {heroDiscount?.hasDiscount && heroDiscount.originalPrice && (
                    <span className="text-[11px] text-default-400 line-through tabular-nums">
                      ${heroDiscount.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-primary font-semibold flex items-center gap-0.5">
                  View Deal <ArrowRight className="w-3 h-3" />
                </p>
              </div>
            </RouterLink>
          )}
        </div>
      </div>
    </section>
  );
}
