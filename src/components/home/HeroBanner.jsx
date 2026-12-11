import { AnimatePresence, motion } from "framer-motion";
import { Image, Skeleton } from "@heroui/react";
import { Link as RouterLink } from "react-router-dom";
import { ArrowRightCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getDiscountInfo } from "../../utils/marketplace";

const coupons = [
  { _id: 1, off: "$51.00 OFF", minOrder: "Orders $400+", code: "Happy400" },
  { _id: 2, off: "$35.50 OFF", minOrder: "Orders $280+", code: "GoodDay280" },
  { _id: 3, off: "$19.00 OFF", minOrder: "Orders $150+", code: "HolyDay150" },
];

// pre + highlighted part (gold) + post
const titles = [
  { pre: "UP TO ", highlight: "60%", post: " OFF" },
  { pre: "END OF ", highlight: "YEAR", post: " SALE" },
];

/* ---------- Desktop / large: one ticket with dashed dividers + Top deal ---------- */
const CouponsTicket = () => (
  <div className="w-full max-w-xl rounded-xl border border-divider bg-green-400 p-2">
    <div className="flex rounded-lg bg-content1">
      {coupons.map((coupon, index) => (
        <div
          key={coupon._id}
          className="relative flex flex-1 flex-col items-center px-2 py-4 text-center lg:px-4"
        >
          <span className="text-base font-extrabold text-[#D14300] dark:text-[#FF6B2B] lg:text-xl">
            {coupon.off}
          </span>
          <span className="mt-1 text-xs text-default-500 lg:text-sm">
            {coupon.minOrder}
          </span>
          <span className="mt-3 text-xs font-bold text-primary">
            Code: {coupon.code}
          </span>

          {index !== coupons.length - 1 && (
            <>
              <span className="absolute right-0 top-0 h-full border-r-2 border-dashed border-divider" />
              <span className="absolute -top-2 right-[-8px] h-4 w-4 rounded-full bg-content2" />
              <span className="absolute -bottom-2 right-[-8px] h-4 w-4 rounded-full bg-content2" />
            </>
          )}
        </div>
      ))}
    </div>
  </div>
);

const TopDealCard = ({ product, loading }) => {
  if (loading) {
    return (
      <div className="flex w-full items-center gap-3 rounded-xl border border-divider bg-content1 p-2 md:w-56 md:shrink-0 lg:w-64">
        <Skeleton className="h-20 w-20 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-3/4 rounded" />
          <Skeleton className="h-4 w-1/2 rounded" />
        </div>
      </div>
    );
  }

  if (!product) return null;

  const { hasDiscount, discountPct, originalPrice } = getDiscountInfo(product);

  return (
    <RouterLink
      to={`/product/${product._id}`}
      className="group flex w-full min-w-0 items-center gap-3 rounded-xl border border-divider bg-content1 p-2 transition-colors hover:border-primary/50 md:w-56 md:shrink-0 lg:w-64"
    >
      <Image
        src={product.image}
        alt={product.name}
        radius="md"
        className="h-20 w-20 shrink-0 rounded-lg bg-content2/60 object-contain p-1"
        classNames={{ wrapper: "h-20 w-20 shrink-0" }}
      />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-wide text-default-500">
          Top deal
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-foreground group-hover:text-primary">
          {product.name}
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
          <span className="text-base font-bold text-[#D14300] dark:text-[#FF6B2B] tabular-nums">
            ${Number(product.price).toFixed(2)}
          </span>
          {hasDiscount && originalPrice && (
            <span className="text-[11px] text-default-400 line-through tabular-nums">
              ${originalPrice.toFixed(2)}
            </span>
          )}
        </div>
        {hasDiscount && (
          <span className="text-[10px] font-bold text-primary">
            Save {discountPct}%
          </span>
        )}
      </div>
    </RouterLink>
  );
};

/* ---------- Mobile: three separate cards, each with a "Get now" button ---------- */
const CouponsMobile = () => (
  <div className="grid w-full grid-cols-3 gap-2">
    {coupons.map((coupon) => (
      <div
        key={coupon._id}
        className="flex min-w-0 flex-col items-center rounded-xl border border-divider bg-content1 px-1 py-3 text-center"
      >
        <span className="text-[15px] font-extrabold leading-tight text-[#D14300] dark:text-[#FF6B2B]">
          {coupon.off}
        </span>
        <span className="mt-1 text-[11px] leading-tight text-default-500">
          {coupon.minOrder}
        </span>
        <span className="mt-2 text-[10px] font-bold text-primary">
          {coupon.code}
        </span>
      </div>
    ))}
  </div>
);

const HeroBanner = ({ products = [], loading = false }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % titles.length);
    }, 3000);

    return () => clearInterval(id);
  }, []);

  const title = titles[index];
  const featuredProduct =
    products
      .slice()
      .sort(
        (a, b) =>
          (Number(b.discountPercentage) || 0) -
          (Number(a.discountPercentage) || 0),
      )[0] || null;

  return (
    <div className="relative mb-4 flex items-center justify-between gap-4 overflow-hidden bg-[#0b5f37] p-4 sm:p-6 lg:p-8">
      <div className="relative z-10 flex w-full flex-1 flex-col items-start justify-center gap-3 md:gap-4">
        <p className="text-xs font-bold text-white sm:text-sm md:text-base">
          Sale Ends: Dec 25, 23:59 (GMT+6)
        </p>

        {/* Rotating headline */}
        <div className="relative h-10 w-full overflow-hidden sm:h-14 lg:h-20">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h1
              key={index}
              initial={{ y: 30, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: -30, opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 flex items-center whitespace-nowrap text-3xl font-black text-white sm:text-5xl lg:text-6xl"
            >
              {title.pre}
              <span className="text-[#ffd98a]">{title.highlight}</span>
              {title.post}
              <ArrowRightCircle className="ml-3 h-6 w-6 shrink-0 sm:h-8 sm:w-8" />
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* Mobile coupons */}
        <div className="w-full space-y-3 md:hidden">
          <CouponsMobile />
          <TopDealCard product={featuredProduct} loading={loading} />
        </div>

        {/* Desktop coupons + top deal */}
        <div className="hidden w-full items-stretch gap-3 md:flex">
          <CouponsTicket />
          <TopDealCard product={featuredProduct} loading={loading} />
        </div>
      </div>

      {/* Illustration: tucked top-right behind the coupons on mobile, full size on desktop */}
      <img
        className="pointer-events-none absolute right-0 top-0 z-0 h-auto w-36 object-contain opacity-90 sm:w-44 md:static md:w-64 md:opacity-100 lg:w-96"
        src="/images/dealsoff.png"
        alt=""
      />
    </div>
  );
};

export default HeroBanner;
