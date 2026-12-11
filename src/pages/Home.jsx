import { useCallback, useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Button, Card, CardBody, Skeleton } from "@heroui/react";
import {
  ArrowRight,
  BadgeCheck,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { productsApi } from "../api/services";
import ProductCard from "../components/ProductCard";
import CategoryTilesAndQuad from "../components/home/CategoryTilesAndQuad";
import FlashDealsSection from "../components/home/FlashDealsSection";
import HeroMarketplaceSection from "../components/home/HeroMarketplaceSection";
import { formatCategoryLabel } from "../utils/marketplace";

const TRUST_PILLARS = [
  {
    icon: Truck,
    title: "Free Delivery Over $50",
    desc: "Same-day dispatch on orders before 2 PM",
  },
  {
    icon: BadgeCheck,
    title: "Verified Quality",
    desc: "Curated & inspected everyday products",
  },
  {
    icon: RotateCcw,
    title: "Easy 30-Day Returns",
    desc: "Hassle-free cancellation & return policy",
  },
  {
    icon: ShieldCheck,
    title: "Buyer Protection",
    desc: "Secure checkout & transparent order tracking",
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(10);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productsRes, catsRes] = await Promise.all([
        productsApi.list({ sort: "featured" }),
        productsApi.categories(),
      ]);
      setProducts(
        Array.isArray(productsRes) ? productsRes : productsRes.data || [],
      );
      setCategories(Array.isArray(catsRes) ? catsRes : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMarketplace();
  }, [loadMarketplace]);

  const filterTabs = useMemo(() => {
    return ["All", ...categories.map((c) => c.name)];
  }, [categories]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter(
      (p) => (p.category || "").toLowerCase() === activeCategory.toLowerCase(),
    );
  }, [products, activeCategory]);

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  return (
    <div className="space-y-6 pb-8">
      {/* Above-the-Fold 3-Zone Marketplace Hero */}
      <HeroMarketplaceSection
        categories={categories}
        products={products}
        loading={loading}
      />

      {/* Marketplace Value & Trust Strip */}
      <section
        aria-label="Marketplace guarantees"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 bg-content1 border border-divider rounded-xl p-3.5 sm:px-5"
      >
        {TRUST_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.title} className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-foreground truncate">
                  {pillar.title}
                </p>
                <p className="text-[11px] text-default-500 truncate">
                  {pillar.desc}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Flash Deals Row with Countdown */}
      {!error && <FlashDealsSection products={products} loading={loading} />}

      {/* Category Icon Grid + Amazon-Style 4-Box Quad */}
      {!error && (
        <CategoryTilesAndQuad
          categories={categories}
          products={products}
          loading={loading}
        />
      )}

      {/* Just For You / Marketplace Product Feed */}
      <section aria-labelledby="just-for-you-heading" className="space-y-4">
        <div className="bg-content1 border border-divider rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2
              id="just-for-you-heading"
              className="text-lg sm:text-xl font-extrabold text-foreground"
            >
              Just For You
            </h2>
            <p className="text-xs text-default-500">
              Explore trending marketplace items across all categories
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            {filterTabs.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <Button
                  key={cat}
                  size="sm"
                  radius="full"
                  variant={isSelected ? "solid" : "flat"}
                  color={isSelected ? "primary" : "default"}
                  onPress={() => {
                    setActiveCategory(cat);
                    setVisibleCount(10);
                  }}
                  className="font-semibold capitalize shrink-0 h-8 text-xs"
                >
                  {cat === "All" ? "All Items" : formatCategoryLabel(cat)}
                </Button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
            {Array.from({ length: 10 }).map((_, i) => (
              <Card key={i} shadow="none" className="border border-divider">
                <Skeleton className="h-44 w-full rounded-none" />
                <CardBody className="space-y-2.5 p-3">
                  <Skeleton className="h-3.5 w-3/4 rounded" />
                  <Skeleton className="h-4 w-1/2 rounded" />
                  <Skeleton className="h-8 w-full rounded" />
                </CardBody>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card
            shadow="none"
            className="border border-danger-200 bg-danger-50 dark:bg-danger-900/20"
          >
            <CardBody className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6">
              <div>
                <h3 className="font-bold text-danger">
                  Could not load marketplace catalog
                </h3>
                <p className="text-sm text-danger-700 dark:text-danger-300">
                  {error}
                </p>
              </div>
              <Button
                color="danger"
                variant="flat"
                startContent={<RefreshCw className="w-4 h-4" />}
                onPress={loadMarketplace}
              >
                Retry
              </Button>
            </CardBody>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
              {displayedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {visibleCount < filteredProducts.length && (
                <Button
                  color="primary"
                  variant="flat"
                  radius="md"
                  className="font-bold px-6"
                  onPress={() => setVisibleCount((c) => c + 10)}
                >
                  Load More
                </Button>
              )}
              <Button
                as={RouterLink}
                to="/shop"
                variant="bordered"
                radius="md"
                className="border-divider bg-content1 font-semibold px-6"
                endContent={<ArrowRight className="w-4 h-4" />}
              >
                Open Full Catalog &amp; Filters
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
