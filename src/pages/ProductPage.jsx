import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Image,
  Skeleton
} from '@heroui/react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Zap
} from 'lucide-react';
import { productsApi } from '../api/services';
import ProductCard from '../components/ProductCard';
import StarRating from '../components/StarRating';
import ProductReviewsSection from '../components/product/ProductReviewsSection';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';
import {
  formatCategoryLabel,
  getDiscountInfo,
  getProductImages,
  getRatingInfo,
  getShippingHint
} from '../utils/marketplace';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { notify } = useUI();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedMsg, setAddedMsg] = useState('');

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    setAddedMsg('');
    setQty(1);
    setSelectedImage(0);
    try {
      const item = await productsApi.getById(id);
      setProduct(item);

      const all = await productsApi.list({ category: item.category });
      const list = Array.isArray(all) ? all : all.data || [];
      setRelated(list.filter((p) => p._id !== item._id).slice(0, 5));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  function handleAddToCart(goToCart = false) {
    if (!product) return;
    addToCart(product, qty);
    const msg = `Added ${qty} × ${product.name} to cart.`;
    setAddedMsg(msg);
    notify(msg);
    if (goToCart) {
      navigate('/cart');
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 py-2">
        <Skeleton className="h-5 w-64 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-content1 border border-divider rounded-xl p-6">
          <Skeleton className="lg:col-span-5 h-96 rounded-xl" />
          <div className="lg:col-span-4 space-y-4">
            <Skeleton className="h-6 w-28 rounded" />
            <Skeleton className="h-9 w-full rounded" />
            <Skeleton className="h-6 w-36 rounded" />
            <Skeleton className="h-28 w-full rounded" />
          </div>
          <Skeleton className="lg:col-span-3 h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card shadow="none" className="border border-danger-200 bg-danger-50 dark:bg-danger-900/20">
        <CardBody className="p-8 text-center space-y-4">
          <p className="text-danger font-medium">{error}</p>
          <div className="flex justify-center gap-3">
            <Button
              color="danger"
              variant="flat"
              startContent={<RefreshCw className="w-4 h-4" />}
              onPress={loadProduct}
            >
              Retry
            </Button>
            <Button as={RouterLink} to="/shop" variant="bordered">
              Back to catalog
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (!product) return null;

  const images = getProductImages(product);
  const activeImg = images[selectedImage] || images[0];
  const maxStock = typeof product.stock === 'number' ? product.stock : 99;
  const outOfStock = maxStock <= 0;
  const { hasDiscount, discountPct, originalPrice } = getDiscountInfo(product);
  const { hasRating, ratingValue, reviewCount } = getRatingInfo(product);
  const shipping = getShippingHint(product);

  const specRows = [
    ...(product.brand ? [{ label: 'Brand', value: product.brand }] : []),
    ...(product.sku ? [{ label: 'SKU', value: product.sku }] : []),
    { label: 'Department', value: formatCategoryLabel(product.category) },
    ...(product.weight ? [{ label: 'Weight', value: `${product.weight} oz / units` }] : []),
    ...(product.dimensions &&
    (product.dimensions.width || product.dimensions.height || product.dimensions.depth)
      ? [
          {
            label: 'Dimensions',
            value: `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth}`
          }
        ]
      : []),
    ...(product.warrantyInformation
      ? [{ label: 'Warranty', value: product.warrantyInformation }]
      : []),
    ...(product.returnPolicy ? [{ label: 'Returns', value: product.returnPolicy }] : [])
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs size="sm">
          <BreadcrumbItem>
            <RouterLink to="/">Home</RouterLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <RouterLink to="/shop">Shop</RouterLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <RouterLink
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="capitalize"
            >
              {formatCategoryLabel(product.category)}
            </RouterLink>
          </BreadcrumbItem>
          <BreadcrumbItem>{product.name}</BreadcrumbItem>
        </Breadcrumbs>

        <Button
          as={RouterLink}
          to="/shop"
          size="sm"
          variant="light"
          startContent={<ArrowLeft className="w-3.5 h-3.5" />}
        >
          Back to results
        </Button>
      </div>

      {/* Amazon / Daraz 3-Column Buy Box Stage */}
      <div className="bg-content1 border border-divider rounded-xl p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Column 1: Gallery */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative rounded-xl border border-divider bg-content2/50 p-4 flex items-center justify-center">
              <Image
                src={activeImg}
                alt={product.name}
                radius="none"
                className="w-full h-72 sm:h-96 object-contain"
                classNames={{ wrapper: 'w-full !max-w-full flex items-center justify-center' }}
              />
              {hasDiscount && (
                <span className="absolute top-3 left-3 z-10 rounded bg-[#E11D48] text-white text-xs font-bold px-2 py-1 tabular-nums">
                  -{discountPct}% OFF
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View image ${idx + 1}`}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 rounded-lg border p-1 bg-content2/60 shrink-0 transition-all cursor-pointer ${
                      idx === selectedImage
                        ? 'border-primary ring-2 ring-primary/30'
                        : 'border-divider hover:border-default-400'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} preview ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Product Core Info & Highlights */}
          <div className="lg:col-span-4 space-y-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <RouterLink
                  to={`/shop?category=${encodeURIComponent(product.category)}`}
                  className="font-bold text-primary hover:underline uppercase tracking-wider"
                >
                  {formatCategoryLabel(product.category)}
                </RouterLink>
                {product.brand && (
                  <span className="text-default-500">
                    &middot; Brand: <strong className="text-foreground">{product.brand}</strong>
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 text-sm">
                {hasRating ? (
                  <>
                    <StarRating rating={ratingValue} size="md" />
                    <span className="font-bold text-foreground tabular-nums">
                      {ratingValue.toFixed(1)}
                    </span>
                    <a
                      href="#reviews-heading"
                      className="text-xs text-primary hover:underline tabular-nums"
                    >
                      {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                    </a>
                  </>
                ) : (
                  <Chip size="sm" variant="flat" color="primary" className="font-semibold">
                    Choice New Arrival
                  </Chip>
                )}
                {product.badge && (
                  <Chip size="sm" color="secondary" variant="flat" className="font-bold">
                    {product.badge}
                  </Chip>
                )}
              </div>
            </div>

            <Divider className="bg-divider" />

            {/* Price Block */}
            <div className="space-y-1">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                {hasDiscount && (
                  <span className="text-lg font-bold text-[#E11D48] tabular-nums">
                    -{discountPct}%
                  </span>
                )}
                <span className="text-3xl font-extrabold text-[#D14300] dark:text-[#FF6B2B] tabular-nums">
                  ${Number(product.price).toFixed(2)}
                </span>
              </div>
              {hasDiscount && originalPrice && (
                <p className="text-xs text-default-500">
                  List Price:{' '}
                  <span className="line-through tabular-nums">${originalPrice.toFixed(2)}</span>
                </p>
              )}
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5 pt-1">
                <Truck className="w-4 h-4" />
                {shipping.label} &middot; Free shipping on orders over $50
              </p>
            </div>

            <Divider className="bg-divider" />

            {/* About this item */}
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-foreground">About this item</h2>
              <p className="text-sm text-default-600 leading-relaxed">{product.description}</p>
              {Array.isArray(product.specs) && product.specs.length > 0 && (
                <ul className="space-y-1.5 text-sm text-default-700 list-disc pl-5 pt-1">
                  {product.specs.map((spec, idx) => (
                    <li key={idx}>{spec}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* Key Tags */}
            {Array.isArray(product.tags) && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {product.tags.map((tag) => (
                  <Chip key={tag} size="sm" variant="flat" className="text-[11px] capitalize">
                    #{tag}
                  </Chip>
                ))}
              </div>
            )}
          </div>

          {/* Column 3: Dedicated Buy Box */}
          <aside className="lg:col-span-3 border border-divider rounded-xl bg-content2/50 p-4 sm:p-5 space-y-4 lg:sticky lg:top-36">
            <div className="space-y-1">
              <span className="text-2xl font-extrabold text-foreground tabular-nums block">
                ${Number(product.price).toFixed(2)}
              </span>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                {Number(product.price) >= 50
                  ? 'Qualifies for FREE delivery'
                  : 'Add $50+ to cart for FREE delivery'}
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold">
              <span
                className={`inline-block w-2.5 h-2.5 rounded-full ${
                  outOfStock
                    ? 'bg-danger'
                    : maxStock <= 10
                      ? 'bg-warning'
                      : 'bg-success'
                }`}
              />
              <span
                className={
                  outOfStock
                    ? 'text-danger'
                    : maxStock <= 10
                      ? 'text-warning-600 dark:text-warning-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                }
              >
                {outOfStock
                  ? 'Currently Out of Stock'
                  : maxStock <= 10
                    ? `Only ${maxStock} left in stock`
                    : `In Stock (${maxStock} available)`}
              </span>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-default-600">Quantity</span>
              <div className="inline-flex items-center rounded-lg border border-divider bg-content1 p-0.5">
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  aria-label="Decrease quantity"
                  isDisabled={qty <= 1 || outOfStock}
                  onPress={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus className="w-3.5 h-3.5" />
                </Button>
                <span className="w-9 text-center font-mono-code text-sm font-bold">{qty}</span>
                <Button
                  isIconOnly
                  size="sm"
                  variant="light"
                  aria-label="Increase quantity"
                  isDisabled={qty >= maxStock || outOfStock}
                  onPress={() => setQty((q) => Math.min(maxStock, q + 1))}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            {/* Primary Marketplace CTAs */}
            <div className="space-y-2.5 pt-1">
              <Button
                color="primary"
                size="md"
                radius="full"
                isDisabled={outOfStock}
                onPress={() => handleAddToCart(false)}
                startContent={<ShoppingCart className="w-4 h-4" />}
                className="w-full font-bold"
              >
                {outOfStock ? 'Out of Stock' : `Add to Cart — $${(product.price * qty).toFixed(2)}`}
              </Button>

              <Button
                color="secondary"
                size="md"
                radius="full"
                isDisabled={outOfStock}
                onPress={() => handleAddToCart(true)}
                startContent={<Zap className="w-4 h-4" />}
                className="w-full font-bold"
              >
                Buy Now
              </Button>
            </div>

            {addedMsg && (
              <div className="rounded-lg bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 p-3 text-xs text-success-700 dark:text-success-300 space-y-2">
                <p className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {addedMsg}
                </p>
                <Button as={RouterLink} to="/cart" size="sm" color="success" variant="flat" className="w-full font-bold">
                  Proceed to Cart
                </Button>
              </div>
            )}

            <Divider className="bg-divider" />

            {/* Seller & Protection Metadata */}
            <ul className="space-y-2 text-xs text-default-600">
              <li className="flex items-center gap-2">
                <Store className="w-3.5 h-3.5 text-default-400 shrink-0" />
                <span>
                  Ships from <strong className="text-foreground">Corner Goods</strong>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <RotateCcw className="w-3.5 h-3.5 text-default-400 shrink-0" />
                <span>{product.returnPolicy || '30-day easy return policy'}</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-default-400 shrink-0" />
                <span>{product.warrantyInformation || 'Marketplace Buyer Protection'}</span>
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="w-3.5 h-3.5 text-default-400 shrink-0" />
                <span>Secure checkout &amp; instant tracking</span>
              </li>
            </ul>
          </aside>
        </div>
      </div>

      {/* Specifications Table */}
      {specRows.length > 0 && (
        <section
          aria-labelledby="specs-heading"
          className="bg-content1 border border-divider rounded-xl p-5 sm:p-6 space-y-4"
        >
          <h2 id="specs-heading" className="text-lg font-extrabold text-foreground">
            Product Specifications
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 rounded-lg bg-content2/60 border border-divider px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-default-500">{row.label}</span>
                <span className="font-bold text-foreground text-right">{row.value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews & Ratings */}
      <ProductReviewsSection product={product} />

      {/* Related Products */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 id="related-heading" className="text-lg sm:text-xl font-extrabold text-foreground">
              Customers Also Viewed in {formatCategoryLabel(product.category)}
            </h2>
            <RouterLink
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-bold text-primary hover:underline"
            >
              See all
            </RouterLink>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
