import { useEffect, useState } from "react";
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  Avatar,
  Badge,
  Button,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSection,
  DropdownTrigger,
  Tooltip,
} from "@heroui/react";
import {
  ChevronDown,
  Flame,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Package,
  Search,
  ShoppingCart,
  Store,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import { productsApi } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useThemeMode } from "../context/ThemeContext";
import { useUI } from "../context/UIContext";
import { formatCategoryLabel } from "../utils/marketplace";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const { cartCount, cartSubtotal } = useCart();
  const { isDark, toggleTheme } = useThemeMode();
  const { openSignOut, openOrders } = useUI();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchParams] = useSearchParams();
  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");
  const [searchCategory, setSearchCategory] = useState(
    searchParams.get("category") || "all",
  );

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    productsApi
      .categories()
      .then((cats) => setCategories(Array.isArray(cats) ? cats : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (location.pathname === "/shop") {
      setSearchValue(searchParams.get("q") || "");
      setSearchCategory(searchParams.get("category") || "all");
    }
  }, [location.pathname, searchParams]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchValue.trim()) params.set("q", searchValue.trim());
    if (searchCategory && searchCategory !== "all")
      params.set("category", searchCategory);
    setIsMenuOpen(false);
    const qs = params.toString();
    navigate(qs ? `/shop?${qs}` : "/shop");
  }

  function isActiveCategory(catName) {
    return (
      location.pathname === "/shop" &&
      (searchParams.get("category") || "").toLowerCase() ===
        catName.toLowerCase()
    );
  }

  return (
    <header className="sticky top-0 z-40 w-full shadow-sm">
      {/* Tier 1: Top Utility Micro-Bar */}
      <div className="bg-[#0F141A] text-slate-300 text-[11px] sm:text-xs border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-6 h-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-flex items-center gap-1 rounded bg-[#F85606] text-white px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0">
              <Flame className="w-3 h-3" /> Deals
            </span>
            <span className="sm:hidden truncate">
              Free shipping $50+ &middot; Daily Deals
            </span>
            <span className="hidden sm:inline truncate">
              Free tracked shipping on orders $50+ &middot; Same-day dispatch
              before 2 PM
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={isAuthenticated ? openOrders : () => navigate("/orders")}
              className="hidden sm:inline-block hover:text-white transition-colors cursor-pointer"
            >
              Track Orders
            </button>
            <RouterLink
              to="/contact"
              className="hidden md:inline-block hover:text-white transition-colors"
            >
              Help &amp; Support
            </RouterLink>
            <RouterLink
              to="/about"
              className="hidden md:inline-block hover:text-white transition-colors"
            >
              About Us
            </RouterLink>
            <Tooltip
              content={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  isDark ? "Switch to light mode" : "Switch to dark mode"
                }
                className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer py-0.5 px-1.5 rounded bg-white/10 hover:bg-white/15 transition-colors"
              >
                {isDark ? (
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <Moon className="w-3.5 h-3.5" />
                )}
                <span className="hidden sm:inline">
                  {isDark ? "Light" : "Dark"}
                </span>
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Tier 2: Main Marketplace Header */}
      <div className="bg-[#131921] text-white">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 flex flex-wrap md:flex-nowrap items-center gap-3 lg:gap-4">
          {/* Left: Mobile Drawer Trigger + Brand */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={
                isMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={isMenuOpen}
              className="md:hidden p-1.5 rounded-md text-white hover:bg-white/10 cursor-pointer"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
              {/* logo */}
            <RouterLink
              to="/"
              className="flex items-center gap-2 text-white hover:opacity-95 transition-opacity pr-1"
            >
              <img className='h-10 w-full p-1' src='./images/logo.png'/>
  
            </RouterLink>

            <RouterLink
              to={isAuthenticated ? "/account" : "/shop"}
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-white/10 transition-colors text-left"
            >
              <MapPin className="w-4 h-4 text-slate-300 shrink-0" />
              <div className="leading-tight">
                <span className="block text-[10px] text-slate-400">
                  Deliver to
                </span>
                <span className="block text-xs font-semibold text-white">
                  {isAuthenticated ? user?.name?.split(" ")[0] : "Worldwide"}
                </span>
              </div>
            </RouterLink>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="order-3 md:order-2 w-full md:flex-1 flex items-stretch h-10 rounded-lg overflow-hidden bg-white text-slate-900 ring-2 ring-transparent focus-within:ring-[#FF9900] transition-shadow"
            role="search"
          >
            <div className="relative hidden sm:flex items-center shrink-0 bg-slate-100 hover:bg-slate-200 border-r border-slate-300 transition-colors">
              <label htmlFor="nav-category-select" className="sr-only">
                Search category
              </label>
              <select
                id="nav-category-select"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="bg-transparent text-slate-700 text-xs font-semibold px-3 h-full outline-none cursor-pointer whitespace-nowrap"
              >
                <option value="all">All</option>
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {formatCategoryLabel(cat.name)}
                  </option>
                ))}
              </select>
            </div>

            <label htmlFor="nav-search-input" className="sr-only">
              Search Corner Goods
            </label>
            <input
              id="nav-search-input"
              type="search"
              placeholder="Search desk gear, stoneware, beauty, furniture &amp; more..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="flex-1 min-w-0 px-3 text-sm text-slate-900 placeholder:text-slate-400 bg-white outline-none"
            />

            <button
              type="submit"
              aria-label="Search products"
              className="bg-[#F85606] hover:bg-[#D14300] text-white px-4 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </form>

          {/* Right: Account, Orders & Cart */}
          <div className="order-2 md:order-3 ml-auto md:ml-0 flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isAuthenticated ? (
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <button
                    type="button"
                    aria-label="Open account menu"
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-white/10 transition-colors text-left cursor-pointer"
                  >
                    <Avatar
                      name={user.name}
                      size="sm"
                      className="w-7 h-7 text-xs bg-[#F85606] text-white font-bold"
                    />
                    <div className="hidden sm:block leading-tight">
                      <span className="block text-[10px] text-slate-300 truncate max-w-[90px]">
                        Hello, {user.name?.split(" ")[0]}
                      </span>
                      <span className="flex items-center gap-0.5 text-xs font-bold text-white">
                        Account <ChevronDown className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                </DropdownTrigger>
                <DropdownMenu aria-label="Account actions" variant="flat">
                  <DropdownSection showDivider>
                    <DropdownItem
                      key="profile-summary"
                      isReadOnly
                      className="h-14 gap-2 opacity-100"
                    >
                      <p className="font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="text-xs text-default-500 truncate">
                        {user.email}
                      </p>
                    </DropdownItem>
                  </DropdownSection>
                  <DropdownSection showDivider>
                    <DropdownItem
                      key="orders-modal"
                      startContent={
                        <Package className="w-4 h-4 text-primary" />
                      }
                      description="Quick preview &amp; cancel"
                      onPress={openOrders}
                    >
                      Quick Orders
                    </DropdownItem>
                    <DropdownItem
                      key="orders-page"
                      startContent={
                        <Package className="w-4 h-4 text-default-500" />
                      }
                      onPress={() => navigate("/orders")}
                    >
                      Order History
                    </DropdownItem>
                    <DropdownItem
                      key="account-page"
                      startContent={
                        <UserIcon className="w-4 h-4 text-default-500" />
                      }
                      onPress={() => navigate("/account")}
                    >
                      Account &amp; Profile
                    </DropdownItem>
                  </DropdownSection>
                  <DropdownSection>
                    <DropdownItem
                      key="signout"
                      color="danger"
                      className="text-danger"
                      startContent={<LogOut className="w-4 h-4" />}
                      onPress={openSignOut}
                    >
                      Sign Out
                    </DropdownItem>
                  </DropdownSection>
                </DropdownMenu>
              </Dropdown>
            ) : (
              <div className="flex items-center gap-1">
                <RouterLink
                  to="/login"
                  className="px-2 py-1.5 rounded-md hover:bg-white/10 transition-colors leading-tight whitespace-nowrap"
                >
                  <span className="hidden sm:block text-[10px] text-slate-300">
                    Hello, Sign in
                  </span>
                  <span className="text-xs font-bold text-white">Sign in</span>
                </RouterLink>
                <RouterLink
                  to="/register"
                  className="hidden lg:inline-flex items-center px-2.5 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                >
                  Join Free
                </RouterLink>
              </div>
            )}

            <button
              type="button"
              onClick={isAuthenticated ? openOrders : () => navigate("/orders")}
              className="hidden sm:flex flex-col px-2.5 py-1.5 rounded-md hover:bg-white/10 transition-colors text-left leading-tight cursor-pointer"
            >
              <span className="text-[10px] text-slate-300">Returns</span>
              <span className="text-xs font-bold text-white">&amp; Orders</span>
            </button>

            <RouterLink
              to="/cart"
              aria-label={`Shopping cart with ${cartCount} items`}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-white/10 transition-colors"
            >
              <Badge
                content={cartCount}
                size="sm"
                shape="circle"
                isInvisible={cartCount === 0}
                classNames={{
                  badge:
                    "bg-[#F85606] text-white border-[#131921] font-bold text-[11px]",
                }}
              >
                <ShoppingCart className="w-6 h-6 text-white" />
              </Badge>
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-[10px] text-slate-300">
                  {cartCount > 0 ? `$${cartSubtotal.toFixed(2)}` : "Empty"}
                </span>
                <span className="text-xs font-bold text-white">Cart</span>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>

      {/* Tier 3: Category & Quick-Filter Strip */}
      <nav
        aria-label="Marketplace categories"
        className="bg-[#232F3E] text-slate-100 border-t border-white/10"
      >
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-6 h-10 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs font-medium">
          <RouterLink
            to="/shop"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded whitespace-nowrap transition-colors ${
              location.pathname === "/shop" &&
              !searchParams.get("category") &&
              !searchParams.get("deals")
                ? "bg-white/15 text-white font-semibold"
                : "hover:bg-white/10 text-slate-100"
            }`}
          >
            <Menu className="w-3.5 h-3.5" />
            All Products
          </RouterLink>

          <RouterLink
            to="/shop?deals=true"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded whitespace-nowrap transition-colors ${
              searchParams.get("deals") === "true"
                ? "bg-[#F85606] text-white font-semibold"
                : "text-amber-300 hover:bg-white/10 font-semibold"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Flash Deals
          </RouterLink>

          <RouterLink
            to="/collections"
            className={`px-2.5 py-1.5 rounded whitespace-nowrap transition-colors ${
              location.pathname === "/collections"
                ? "bg-white/15 text-white font-semibold"
                : "hover:bg-white/10 text-slate-200"
            }`}
          >
            Curated Kits
          </RouterLink>

          <span
            className="h-4 w-px bg-white/15 mx-1 shrink-0"
            aria-hidden="true"
          />

          {categories.map((cat) => (
            <RouterLink
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className={`px-2.5 py-1.5 rounded whitespace-nowrap transition-colors ${
                isActiveCategory(cat.name)
                  ? "bg-white/15 text-white font-semibold"
                  : "text-slate-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              {formatCategoryLabel(cat.name)}
            </RouterLink>
          ))}

          <RouterLink
            to="/shop?price=under25"
            className="ml-auto hidden lg:inline-flex px-2.5 py-1.5 rounded whitespace-nowrap text-emerald-300 hover:bg-white/10 font-semibold transition-colors"
          >
            Under $25 Picks
          </RouterLink>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-content1 border-b border-divider shadow-xl px-4 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 text-sm">
            <RouterLink
              to="/"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-content2 font-medium text-foreground"
            >
              Home
            </RouterLink>
            <RouterLink
              to="/shop"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-content2 font-medium text-foreground"
            >
              Shop All
            </RouterLink>
            <RouterLink
              to="/shop?deals=true"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-primary/10 text-primary font-semibold"
            >
              Flash Deals
            </RouterLink>
            <RouterLink
              to="/collections"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-content2 font-medium text-foreground"
            >
              Curated Kits
            </RouterLink>
            <RouterLink
              to="/orders"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-content2 font-medium text-foreground"
            >
              Orders
            </RouterLink>
            <RouterLink
              to="/contact"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-content2 font-medium text-foreground"
            >
              Help &amp; Support
            </RouterLink>
          </div>

          {categories.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-default-500">
                Categories
              </p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <RouterLink
                    key={cat.name}
                    to={`/shop?category=${encodeURIComponent(cat.name)}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="px-2.5 py-1 rounded-full bg-content2 border border-divider text-xs font-medium capitalize text-foreground"
                  >
                    {cat.name} ({cat.count})
                  </RouterLink>
                ))}
              </div>
            </div>
          )}

          {isAuthenticated ? (
            <div className="flex gap-2 pt-2 border-t border-divider">
              <Button
                as={RouterLink}
                to="/account"
                size="sm"
                variant="flat"
                className="flex-1"
                onPress={() => setIsMenuOpen(false)}
              >
                Account
              </Button>
              <Button
                size="sm"
                color="danger"
                variant="flat"
                className="flex-1"
                onPress={() => {
                  setIsMenuOpen(false);
                  openSignOut();
                }}
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex gap-2 pt-2 border-t border-divider">
              <Button
                as={RouterLink}
                to="/login"
                size="sm"
                variant="bordered"
                className="flex-1"
                onPress={() => setIsMenuOpen(false)}
              >
                Sign in
              </Button>
              <Button
                as={RouterLink}
                to="/register"
                size="sm"
                color="primary"
                className="flex-1 font-semibold"
                onPress={() => setIsMenuOpen(false)}
              >
                Register
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
