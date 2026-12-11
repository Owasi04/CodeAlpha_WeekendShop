import { Link as RouterLink } from 'react-router-dom';
import { Image, Skeleton } from '@heroui/react';
import { ArrowRight } from 'lucide-react';
import { formatCategoryLabel } from '../../utils/marketplace';
import CategoryIcon from './CategoryIcon';

const QUAD_CARDS = [
  {
    id: 'desk-gear',
    title: 'Upgrade Your Desk Setup',
    cta: 'Shop Desk & Tech',
    to: '/shop?category=Desk',
    filterFn: (p) => p.category?.toLowerCase() === 'desk'
  },
  {
    id: 'home-living',
    title: 'Home, Furniture & Decor',
    cta: 'Explore Furniture',
    to: '/shop?category=furniture',
    filterFn: (p) => p.category?.toLowerCase() === 'furniture'
  },
  {
    id: 'beauty-scent',
    title: 'Beauty & Signature Scents',
    cta: 'Shop Beauty & Care',
    to: '/shop?category=beauty',
    filterFn: (p) => ['beauty', 'fragrances'].includes(p.category?.toLowerCase())
  },
  {
    id: 'under-25',
    title: 'Everyday Finds Under $25',
    cta: 'Browse Budget Picks',
    to: '/shop?price=under25',
    filterFn: (p) => Number(p.price) < 25
  }
];

export default function CategoryTilesAndQuad({ categories, products, loading }) {
  return (
    <div className="space-y-6 m-5">
      {/* Daraz/AliExpress Style Category Icon Tiles */}
      <section aria-labelledby="categories-heading" className="bg-content1 border border-divider rounded-xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 id="categories-heading" className="text-base sm:text-lg font-extrabold text-foreground">
            Shop by Category
          </h2>
          <RouterLink
            to="/shop"
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            All Categories <ArrowRight className="w-3.5 h-3.5" />
          </RouterLink>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
          {loading && categories.length === 0
            ? Array.from({ length: 9 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-lg" />
              ))
            : categories.map((cat) => (
                <RouterLink
                  key={cat.name}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="group flex flex-col items-center justify-center text-center p-3 rounded-lg border border-divider bg-content2/40 hover:bg-primary/5 hover:border-primary/50 transition-all gap-2"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-content1 border border-divider text-default-700 group-hover:text-primary group-hover:border-primary/40 transition-colors">
                    <CategoryIcon category={cat.name} className="w-4 h-4" />
                  </span>
                  <div className="leading-tight">
                    <span className="block text-xs font-semibold text-foreground capitalize truncate max-w-[90px]">
                      {formatCategoryLabel(cat.name)}
                    </span>
                    <span className="block text-[10px] text-default-400 tabular-nums">
                      {cat.count} items
                    </span>
                  </div>
                </RouterLink>
              ))}
        </div>
      </section>

      {/* Amazon-Style 4-Card Merchandising Quad */}
      <section aria-label="Featured marketplace collections" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {QUAD_CARDS.map((card) => {
          const items = products.filter(card.filterFn).slice(0, 4);
          return (
            <div
              key={card.id}
              className="bg-content1 border border-divider rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <h3 className="text-base font-extrabold text-foreground leading-snug">{card.title}</h3>

              {loading ? (
                <div className="grid grid-cols-2 gap-2">
                  {[1, 2, 3, 4].map((n) => (
                    <Skeleton key={n} className="h-24 rounded-md" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {items.map((item) => (
                    <RouterLink
                      key={item._id}
                      to={`/product/${item._id}`}
                      className="group block rounded-md bg-content2/60 p-1.5 border border-transparent hover:border-primary/40 transition-colors"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        radius="none"
                        className="w-full h-20 object-contain group-hover:scale-[1.03] transition-transform"
                        classNames={{ wrapper: 'w-full !max-w-full flex items-center justify-center' }}
                      />
                      <p className="text-[11px] font-medium text-default-700 truncate mt-1">
                        {item.name}
                      </p>
                    </RouterLink>
                  ))}
                </div>
              )}

              <RouterLink
                to={card.to}
                className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 pt-1"
              >
                {card.cta} <ArrowRight className="w-3.5 h-3.5" />
              </RouterLink>
            </div>
          );
        })}
      </section>
    </div>
  );
}
