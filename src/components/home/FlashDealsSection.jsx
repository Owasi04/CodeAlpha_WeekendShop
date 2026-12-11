import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Image, Progress, Skeleton } from '@heroui/react';
import { ArrowRight, Check, ShoppingCart, Zap } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';
import { getDiscountInfo } from '../../utils/marketplace';

function useCountdown(initialSeconds = 4 * 3600 + 23 * 60 + 45) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : initialSeconds));
    }, 1000);
    return () => clearInterval(timer);
  }, [initialSeconds]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  return { hrs, mins, secs };
}

export default function FlashDealsSection({ products, loading }) {
  const { addToCart } = useCart();
  const { notify } = useUI();
  const { hrs, mins, secs } = useCountdown();
  const [addedId, setAddedId] = useState(null);

  const dealProducts = products
    .slice()
    .sort((a, b) => (Number(b.discountPercentage) || 0) - (Number(a.discountPercentage) || 0))
    .slice(0, 5);

  function handleAdd(product) {
    addToCart(product, 1);
    setAddedId(product._id);
    notify(`Added ${product.name} to cart`);
    setTimeout(() => setAddedId(null), 1100);
  }

  return (
    <section
      id="flash-deals"
      aria-labelledby="flash-deals-heading"
      className="bg-content1 border border-divider rounded-xl overflow-hidden m-5"
    >
      {/* Header Strip */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-divider flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#FFF4ED] to-transparent dark:from-[#431407]/40">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#F85606] text-white">
              <Zap className="w-4 h-4 fill-current" />
            </span>
            <h2 id="flash-deals-heading" className="text-lg sm:text-xl font-extrabold text-foreground">
              Flash Deals
            </h2>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-default-600 font-medium hidden sm:inline">Ends in</span>
            <span className="font-mono-code font-bold bg-[#131921] text-white px-2 py-1 rounded tabular-nums">
              {hrs}
            </span>
            <span className="font-bold text-foreground">:</span>
            <span className="font-mono-code font-bold bg-[#131921] text-white px-2 py-1 rounded tabular-nums">
              {mins}
            </span>
            <span className="font-bold text-foreground">:</span>
            <span className="font-mono-code font-bold bg-[#F85606] text-white px-2 py-1 rounded tabular-nums">
              {secs}
            </span>
          </div>
        </div>

        <Button
          as={RouterLink}
          to="/shop?deals=true"
          size="sm"
          variant="light"
          color="primary"
          className="font-bold"
          endContent={<ArrowRight className="w-3.5 h-3.5" />}
        >
          Shop All Deals
        </Button>
      </div>

      {/* Deal Cards Grid */}
      <div className="p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="border border-divider rounded-lg p-3 space-y-2">
                <Skeleton className="h-32 w-full rounded" />
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
              </div>
            ))
          : dealProducts.map((product) => {
              const { hasDiscount, discountPct, originalPrice } = getDiscountInfo(product);
              const stock = typeof product.stock === 'number' ? product.stock : 20;
              const stockProgress = Math.min(95, Math.max(25, 100 - stock));
              const isAdded = addedId === product._id;

              return (
                <article
                  key={product._id}
                  className="group border border-divider rounded-lg p-2.5 flex flex-col justify-between bg-content1 hover:border-primary/60 hover:shadow-sm transition-all"
                >
                  <div>
                    <RouterLink
                      to={`/product/${product._id}`}
                      className="relative block bg-content2/60 rounded-md p-2 mb-2"
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        radius="none"
                        className="w-full h-32 object-contain group-hover:scale-[1.04] transition-transform"
                        classNames={{ wrapper: 'w-full !max-w-full flex items-center justify-center' }}
                      />
                      {hasDiscount && (
                        <span className="absolute top-1.5 left-1.5 z-10 rounded bg-[#E11D48] text-white text-[10px] font-bold px-1.5 py-0.5 tabular-nums">
                          -{discountPct}%
                        </span>
                      )}
                    </RouterLink>

                    <RouterLink
                      to={`/product/${product._id}`}
                      className="text-xs font-semibold text-foreground line-clamp-2 hover:text-primary leading-snug min-h-[2rem]"
                    >
                      {product.name}
                    </RouterLink>

                    <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-base font-bold text-[#D14300] dark:text-[#FF6B2B] tabular-nums">
                        ${Number(product.price).toFixed(2)}
                      </span>
                      {hasDiscount && originalPrice && (
                        <span className="text-[11px] text-default-400 line-through tabular-nums">
                          ${originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 space-y-2">
                    <div className="space-y-1">
                      <Progress
                        aria-label={`Stock status for ${product.name}`}
                        size="sm"
                        value={stockProgress}
                        color="primary"
                        classNames={{ track: 'h-1.5' }}
                      />
                      <p className="text-[10px] text-default-500 font-medium tabular-nums">
                        {stock > 0 ? `${stock} left in stock` : 'Sold out'}
                      </p>
                    </div>

                    <Button
                      size="sm"
                      color={isAdded ? 'success' : 'primary'}
                      variant={isAdded ? 'flat' : 'solid'}
                      radius="md"
                      isDisabled={stock <= 0}
                      onPress={() => handleAdd(product)}
                      startContent={
                        isAdded ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <ShoppingCart className="w-3.5 h-3.5" />
                        )
                      }
                      className="w-full h-7 text-[11px] font-bold"
                    >
                      {isAdded ? 'Added' : 'Grab Deal'}
                    </Button>
                  </div>
                </article>
              );
            })}
      </div>
    </section>
  );
}
