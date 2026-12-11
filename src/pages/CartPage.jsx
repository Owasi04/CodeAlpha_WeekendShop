import { useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Image,
  Input,
  Progress,
  Textarea
} from '@heroui/react';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  Truck
} from 'lucide-react';
import { ordersApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';
import { formatCategoryLabel } from '../utils/marketplace';

const FREE_SHIPPING_THRESHOLD = 50;

export default function CartPage() {
  const { user, isAuthenticated } = useAuth();
  const { cart, cartCount, cartSubtotal, updateQty, removeFromCart, clearCart } = useCart();
  const { openOrders, notify } = useUI();

  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const idempotencyRef = useRef({ signature: '', key: '' });
  const cartSignature = cart.map((i) => `${i._id}:${i.qty}`).join('|');

  if (idempotencyRef.current.signature !== cartSignature) {
    idempotencyRef.current = {
      signature: cartSignature,
      key:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    };
  }

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const shippingProgress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  async function handleCheckout(e) {
    e.preventDefault();
    setError('');

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (!isAuthenticated) {
      setError('Please sign in before placing an order.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await ordersApi.create(
        {
          items: cart.map((item) => ({ productId: item._id, qty: item.qty })),
          address,
          note
        },
        idempotencyRef.current.key
      );
      setPlacedOrder(order);
      clearCart();
      setAddress('');
      setNote('');
      notify(`Order #${order._id.slice(-6).toUpperCase()} placed!`);
    } catch (err) {
      if (err.code === 'PRODUCT_MISSING' && Array.isArray(err.details?.missingProductIds)) {
        const missingSet = new Set(err.details.missingProductIds);
        const removedNames = cart.filter((item) => missingSet.has(item._id)).map((item) => item.name);
        for (const id of missingSet) {
          removeFromCart(id);
        }
        const msg = removedNames.length
          ? `Removed unavailable item(s) from your cart: ${removedNames.join(', ')}.`
          : err.message;
        setError(msg);
        notify(msg, 'danger');
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-8 text-center space-y-5">
            <span className="inline-flex h-14 w-14 mx-auto items-center justify-center rounded-full bg-success-50 dark:bg-success-900/30 text-success">
              <CheckCircle2 className="w-8 h-8" />
            </span>

            <div className="space-y-1.5">
              <Chip size="sm" color="success" variant="flat" className="font-bold">
                Order Confirmed
              </Chip>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                Thank you, {user?.name || 'friend'}!
              </h1>
              <p className="text-sm text-default-600">
                Order{' '}
                <strong className="font-mono-code text-foreground">
                  #{placedOrder._id.slice(-6).toUpperCase()}
                </strong>{' '}
                is confirmed and queued for dispatch.
              </p>
            </div>

            <div className="rounded-xl bg-content2 border border-divider p-4 text-sm flex justify-between items-center">
              <span className="text-default-600">Total charged</span>
              <span className="font-mono-code text-lg font-extrabold text-[#D14300] dark:text-[#FF6B2B]">
                ${placedOrder.total.toFixed(2)}
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button
                color="primary"
                radius="full"
                className="font-bold"
                startContent={<Package className="w-4 h-4" />}
                onPress={openOrders}
              >
                Track in Orders Modal
              </Button>
              <Button as={RouterLink} to="/orders" variant="flat" radius="full">
                Full Order History
              </Button>
              <Button
                as={RouterLink}
                to="/shop"
                variant="bordered"
                radius="full"
                className="border-divider"
              >
                Continue Shopping
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <div className="bg-content1 border border-divider rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground">
            Shopping Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})
          </h1>
          <p className="text-xs text-default-500">
            Review items, adjust quantities, and complete express checkout
          </p>
        </div>
        {cart.length > 0 && (
          <Button size="sm" variant="light" color="danger" onPress={clearCart} className="font-semibold">
            Clear cart
          </Button>
        )}
      </div>

      {cart.length === 0 ? (
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="py-16 text-center space-y-4">
            <ShoppingCart className="w-12 h-12 mx-auto text-default-300" />
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-foreground">
                Your Corner Goods Cart is empty
              </h2>
              <p className="text-sm text-default-500">
                Explore today&apos;s Flash Deals, desk gear, home essentials, and more.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Button as={RouterLink} to="/shop?deals=true" color="primary" radius="full" className="font-bold">
                Shop Flash Deals
              </Button>
              <Button
                as={RouterLink}
                to="/shop"
                variant="bordered"
                radius="full"
                className="border-divider font-semibold"
              >
                Browse Full Catalog
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Cart Items */}
          <div className="lg:col-span-8 space-y-3.5">
            {/* Free Shipping Meter */}
            <div className="bg-content1 border border-divider rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-foreground">
                  <Truck className="w-4 h-4 text-primary" />
                  {remainingForFreeShipping === 0
                    ? 'Your order qualifies for FREE tracked delivery!'
                    : `Add $${remainingForFreeShipping.toFixed(2)} more to unlock FREE delivery`}
                </span>
                <span className="font-mono-code text-primary">
                  {Math.round(shippingProgress)}%
                </span>
              </div>
              <Progress
                aria-label="Free shipping progress"
                value={shippingProgress}
                color={remainingForFreeShipping === 0 ? 'success' : 'primary'}
                size="sm"
              />
            </div>

            {/* Fulfilled Package Box */}
            <div className="bg-content1 border border-divider rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-content2/70 border-b border-divider flex items-center justify-between text-xs">
                <span className="font-bold text-foreground inline-flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-primary" />
                  Shipped &amp; Fulfilled by Corner Goods
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Same-day dispatch
                </span>
              </div>

              <div className="divide-y divide-divider">
                {cart.map((item) => (
                  <div
                    key={item._id}
                    className="p-4 flex flex-wrap sm:flex-nowrap items-center gap-4"
                  >
                    <RouterLink
                      to={`/product/${item._id}`}
                      className="shrink-0 bg-content2/60 rounded-lg border border-divider p-1.5"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-contain"
                      />
                    </RouterLink>

                    <div className="flex-1 min-w-[160px] space-y-1">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-default-400">
                        {formatCategoryLabel(item.category)}
                      </span>
                      <RouterLink
                        to={`/product/${item._id}`}
                        className="block font-bold text-sm sm:text-base text-foreground hover:text-primary transition-colors"
                      >
                        {item.name}
                      </RouterLink>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        In Stock &middot; ${Number(item.price).toFixed(2)} each
                      </p>
                    </div>

                    <div className="inline-flex items-center rounded-lg border border-divider bg-content2 p-0.5">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onPress={() => updateQty(item._id, item.qty - 1)}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </Button>
                      <span className="w-8 text-center font-mono-code text-sm font-bold">
                        {item.qty}
                      </span>
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        aria-label={`Increase quantity of ${item.name}`}
                        onPress={() => updateQty(item._id, item.qty + 1)}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    <div className="w-24 text-right font-mono-code font-extrabold text-base text-[#D14300] dark:text-[#FF6B2B]">
                      ${(item.price * item.qty).toFixed(2)}
                    </div>

                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      color="danger"
                      aria-label={`Remove ${item.name} from cart`}
                      onPress={() => removeFromCart(item._id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Order Summary & Checkout */}
          <aside className="lg:col-span-4 bg-content1 border border-divider rounded-xl p-5 space-y-5 lg:sticky lg:top-36">
            <h2 className="text-lg font-extrabold text-foreground">Order Summary</h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-default-600">
                <span>Subtotal ({cartCount} items)</span>
                <span className="font-mono-code font-semibold text-foreground">
                  ${cartSubtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-default-600">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {remainingForFreeShipping === 0 ? 'FREE' : 'Standard'}
                </span>
              </div>
              <Divider className="bg-divider my-2" />
              <div className="flex justify-between text-base font-extrabold text-foreground">
                <span>Order Total</span>
                <span className="font-mono-code text-xl text-[#D14300] dark:text-[#FF6B2B]">
                  ${cartSubtotal.toFixed(2)}
                </span>
              </div>
            </div>

            <form onSubmit={handleCheckout} className="space-y-4">
              <Textarea
                label="Shipping Address"
                labelPlacement="outside"
                placeholder="123 Maple St, Apt 4, Portland, OR"
                variant="bordered"
                minRows={2}
                value={address}
                onValueChange={setAddress}
              />

              <Input
                label="Delivery Instructions (optional)"
                labelPlacement="outside"
                placeholder="Leave at front desk or porch"
                variant="bordered"
                value={note}
                onValueChange={setNote}
              />

              {!isAuthenticated && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 text-xs space-y-2">
                  <p className="text-amber-900 dark:text-amber-200 font-semibold">
                    Sign in to place your order and track delivery.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      as={RouterLink}
                      to="/login?next=/cart"
                      size="sm"
                      color="primary"
                      className="font-bold"
                    >
                      Sign In
                    </Button>
                    <Button
                      as={RouterLink}
                      to="/register?next=/cart"
                      size="sm"
                      variant="bordered"
                    >
                      Register
                    </Button>
                  </div>
                </div>
              )}

              {error && (
                <p role="alert" className="text-sm text-danger font-medium">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                color="secondary"
                size="lg"
                radius="full"
                className="w-full font-extrabold"
                isLoading={submitting}
                isDisabled={!isAuthenticated}
                startContent={!submitting && <Lock className="w-4 h-4" />}
                endContent={!submitting && <ArrowRight className="w-4 h-4" />}
              >
                {submitting ? 'Placing order...' : `Proceed to Checkout — $${cartSubtotal.toFixed(2)}`}
              </Button>

              <p className="text-[11px] text-default-500 flex items-center justify-center gap-1.5 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Protected by 30-day Buyer Protection
              </p>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
