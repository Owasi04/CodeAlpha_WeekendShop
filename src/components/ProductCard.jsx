import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Image } from '@heroui/react';
import { Check, ShoppingCart, Sparkles, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';
import {
  formatCategoryLabel,
  getDiscountInfo,
  getRatingInfo,
  getShippingHint
} from '../utils/marketplace';
import StarRating from './StarRating';

export default function ProductCard({ product, layout = 'grid' }) {
  const { addToCart } = useCart();
  const { notify } = useUI();
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const lowStock = typeof product.stock === 'number' && product.stock > 0 && product.stock <= 10;

  const { hasDiscount, discountPct, originalPrice } = getDiscountInfo(product);
  const { hasRating, ratingValue, reviewCount } = getRatingInfo(product);
  const shipping = getShippingHint(product);

  function handleQuickAdd() {
    if (outOfStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    notify(`Added ${product.name} to cart`);
    setTimeout(() => setJustAdded(false), 1200);
  }

  if (layout === 'list') {
    return (
      <article className="group bg-content1 border border-divider rounded-lg overflow-hidden hover:border-primary/60 hover:shadow-md transition-all flex flex-col sm:flex-row">
        <RouterLink
          to={`/product/${product._id}`}
          className="relative sm:w-56 shrink-0 bg-content2/60 flex items-center justify-center p-3 border-b sm:border-b-0 sm:border-r border-divider"
        >
          <Image
            src={product.image}
            alt={product.name}
            radius="none"
            className="w-full h-44 sm:h-40 object-contain group-hover:scale-[1.03] transition-transform duration-300"
            classNames={{ wrapper: 'w-full !max-w-full flex items-center justify-center' }}
          />
          {hasDiscount && (
            <span className="absolute top-2.5 left-2.5 z-10 rounded bg-[#E11D48] text-white text-[11px] font-bold px-1.5 py-0.5 tabular-nums">
              -{discountPct}%
            </span>
          )}
        </RouterLink>

        <div className="flex-1 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="uppercase tracking-wider font-semibold text-default-500">
                {formatCategoryLabel(product.category)}
              </span>
              {product.brand && (
                <span className="text-default-400">&middot; {product.brand}</span>
              )}
              {product.badge && (
                <span className="rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 font-semibold px-1.5 py-0.5">
                  {product.badge}
                </span>
              )}
            </div>

            <RouterLink
              to={`/product/${product._id}`}
              className="block font-semibold text-base text-foreground group-hover:text-primary transition-colors leading-snug"
            >
              {product.name}
            </RouterLink>

            <div className="flex items-center gap-2 text-xs">
              {hasRating ? (
                <>
                  <StarRating rating={ratingValue} />
                  <span className="font-semibold text-foreground tabular-nums">
                    {ratingValue.toFixed(1)}
                  </span>
                  <span className="text-default-500 tabular-nums">({reviewCount})</span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 text-primary font-semibold">
                  <Sparkles className="w-3 h-3" /> New Arrival
                </span>
              )}
              {lowStock && (
                <span className="text-warning-600 dark:text-warning-400 font-medium">
                  &middot; Only {product.stock} left
                </span>
              )}
            </div>

            <p className="text-sm text-default-600 line-clamp-2">{product.shortDesc}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-divider">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-foreground tabular-nums">
                  ${Number(product.price).toFixed(2)}
                </span>
                {hasDiscount && originalPrice && (
                  <span className="text-xs text-default-400 line-through tabular-nums">
                    ${originalPrice.toFixed(2)}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1 mt-0.5">
                <Truck className="w-3.5 h-3.5" />
                {shipping.label}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                as={RouterLink}
                to={`/product/${product._id}`}
                size="sm"
                variant="bordered"
                radius="md"
                className="border-divider font-medium"
              >
                View Details
              </Button>
              <Button
                color={justAdded ? 'success' : 'primary'}
                size="sm"
                radius="md"
                isDisabled={outOfStock}
                onPress={handleQuickAdd}
                startContent={
                  justAdded ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />
                }
                className="font-semibold px-4"
              >
                {outOfStock ? 'Sold Out' : justAdded ? 'Added' : 'Add to Cart'}
              </Button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-content1 border border-divider rounded-lg overflow-hidden hover:border-primary/60 hover:shadow-md transition-all duration-200 flex flex-col">
      {/* Image Stage */}
      <div className="relative bg-content2/60 border-b border-divider p-2.5">
        <RouterLink to={`/product/${product._id}`} className="block overflow-hidden rounded">
          <Image
            src={product.image}
            alt={product.name}
            radius="none"
            className="w-full h-44 sm:h-48 object-contain group-hover:scale-[1.04] transition-transform duration-300"
            classNames={{ wrapper: 'w-full !max-w-full flex items-center justify-center' }}
          />
        </RouterLink>

        {/* Top-left Discount / Merchandising Ribbons */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap gap-1">
          {hasDiscount && (
            <span className="rounded bg-[#E11D48] text-white text-[11px] font-bold px-1.5 py-0.5 tabular-nums shadow-xs">
              -{discountPct}%
            </span>
          )}
          {product.badge && (
            <span className="rounded bg-[#131921]/90 text-amber-300 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5">
              {product.badge}
            </span>
          )}
        </div>

        {/* Top-right Stock Alert */}
        {outOfStock ? (
          <span className="absolute top-2.5 right-2.5 z-10 rounded bg-danger text-white text-[10px] font-bold px-1.5 py-0.5">
            Sold out
          </span>
        ) : lowStock ? (
          <span className="absolute top-2.5 right-2.5 z-10 rounded bg-amber-100 dark:bg-amber-950/90 text-amber-800 dark:text-amber-300 border border-amber-300/60 text-[10px] font-semibold px-1.5 py-0.5">
            {product.stock} left
          </span>
        ) : null}
      </div>

      {/* Product Metadata */}
      <div className="p-3 flex-1 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-default-500">
          <span className="uppercase tracking-wider font-semibold truncate">
            {formatCategoryLabel(product.category)}
          </span>
          {product.brand && <span className="truncate text-default-400">{product.brand}</span>}
        </div>

        <RouterLink
          to={`/product/${product._id}`}
          className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2 min-h-[2.4rem]"
        >
          {product.name}
        </RouterLink>

        {/* Rating Row */}
        <div className="flex items-center gap-1.5 text-xs min-h-[1.1rem]">
          {hasRating ? (
            <>
              <StarRating rating={ratingValue} />
              <span className="font-semibold text-foreground tabular-nums">
                {ratingValue.toFixed(1)}
              </span>
              <span className="text-default-400 tabular-nums">({reviewCount})</span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
              <Sparkles className="w-3 h-3" /> Choice Pick
            </span>
          )}
        </div>

        {/* Price Block */}
        <div className="pt-0.5 flex items-baseline gap-2 flex-wrap">
          <span className="text-lg font-bold text-[#D14300] dark:text-[#FF6B2B] tabular-nums leading-none">
            ${Number(product.price).toFixed(2)}
          </span>
          {hasDiscount && originalPrice && (
            <span className="text-xs text-default-400 line-through tabular-nums">
              ${originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Shipping micro-badge */}
        <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
          <Truck className="w-3 h-3 shrink-0" />
          <span className="truncate">{shipping.label}</span>
        </p>
      </div>

      {/* Bottom Action */}
      <div className="px-3 pb-3 pt-0">
        <Button
          color={justAdded ? 'success' : 'primary'}
          variant={justAdded ? 'flat' : 'solid'}
          size="sm"
          radius="md"
          isDisabled={outOfStock}
          onPress={handleQuickAdd}
          startContent={
            justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />
          }
          className="w-full font-semibold h-8 text-xs"
        >
          {outOfStock ? 'Out of Stock' : justAdded ? 'Added to Cart' : 'Add to Cart'}
        </Button>
      </div>
    </article>
  );
}
