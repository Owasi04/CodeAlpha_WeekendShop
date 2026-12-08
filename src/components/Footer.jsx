import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@heroui/react';
import { ArrowRight, ArrowUp, CheckCircle2, Mail, ShieldCheck, Store, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

export default function Footer() {
  const { isAuthenticated } = useAuth();
  const { openOrders, openSignOut, notify } = useUI();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function handleBackToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSubscribe(e) {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      notify('Please enter a valid email address.', 'danger');
      return;
    }
    setSubscribed(true);
    setEmail('');
    notify('Subscribed to Corner Goods deal alerts.');
  }

  return (
    <footer className="mt-14 text-slate-200">
      {/* Amazon-inspired Back to Top Strip */}
      <button
        type="button"
        onClick={handleBackToTop}
        className="w-full bg-[#37475A] hover:bg-[#485769] text-white text-xs font-semibold py-3 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <ArrowUp className="w-3.5 h-3.5" />
        Back to top
      </button>

      {/* Main Directory */}
      <div className="bg-[#232F3E] border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-4">
              <RouterLink to="/" className="inline-flex items-center gap-2.5 text-white">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F85606] text-white">
                  <Store className="w-5 h-5" />
                </span>
                <div>
                  <span className="font-bold text-lg tracking-tight block leading-none">
                    Corner Goods
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-amber-400 font-semibold">
                    Everyday Marketplace
                  </span>
                </div>
              </RouterLink>
              <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
                Curated desk hardware, home furniture, kitchenware, beauty, and everyday pantry
                picks — direct pricing, transparent stock, and fast dispatch.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-xs text-slate-200">
                  <Truck className="w-3.5 h-3.5 text-amber-400" /> Free Delivery $50+
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-xs text-slate-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Buyer Protection
                </span>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Marketplace
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>
                  <RouterLink to="/shop" className="hover:text-white hover:underline">
                    All Products
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/shop?deals=true" className="hover:text-white hover:underline">
                    Flash Deals
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/collections" className="hover:text-white hover:underline">
                    Curated Kits
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/shop?category=Desk" className="hover:text-white hover:underline">
                    Desk &amp; Tech
                  </RouterLink>
                </li>
                <li>
                  <RouterLink
                    to="/shop?category=furniture"
                    className="hover:text-white hover:underline"
                  >
                    Home &amp; Furniture
                  </RouterLink>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Customer Care
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>
                  <RouterLink to="/about" className="hover:text-white hover:underline">
                    About Corner Goods
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/contact" className="hover:text-white hover:underline">
                    Help &amp; Contact
                  </RouterLink>
                </li>
                <li>
                  <RouterLink to="/cart" className="hover:text-white hover:underline">
                    Shopping Cart
                  </RouterLink>
                </li>
                {isAuthenticated ? (
                  <>
                    <li>
                      <button
                        type="button"
                        onClick={openOrders}
                        className="hover:text-white hover:underline cursor-pointer"
                      >
                        Track &amp; Cancel Orders
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={openSignOut}
                        className="text-rose-300 hover:text-rose-200 hover:underline cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </li>
                  </>
                ) : (
                  <li>
                    <RouterLink to="/login" className="hover:text-white hover:underline">
                      Sign In / Register
                    </RouterLink>
                  </li>
                )}
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Deal Alerts &amp; Restocks
              </h3>
              <p className="text-sm text-slate-300">
                Get notified about Flash Deals, weekend drops, and member vouchers.
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-500/20 border border-emerald-400/30 px-3.5 py-2.5 text-sm text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>You&apos;re subscribed to Deal Alerts.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      aria-label="Email for deal alerts"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 rounded-lg bg-white text-slate-900 text-sm placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#F85606]"
                    />
                  </div>
                  <Button
                    type="submit"
                    color="primary"
                    radius="md"
                    className="h-10 px-4 font-semibold shrink-0"
                    endContent={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Join
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Trust Strip */}
      <div className="bg-[#131921] text-slate-400 text-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>&copy; {new Date().getFullYear()} Corner Goods Marketplace. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <RouterLink to="/about" className="hover:text-white transition-colors">
              Buyer Protection
            </RouterLink>
            <RouterLink to="/contact" className="hover:text-white transition-colors">
              Shipping &amp; Returns
            </RouterLink>
            <RouterLink to="/orders" className="hover:text-white transition-colors">
              Order Lookup
            </RouterLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
