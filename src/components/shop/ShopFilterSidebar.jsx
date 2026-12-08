import { Button, Checkbox, Divider } from '@heroui/react';
import { Flame, RotateCcw, Star } from 'lucide-react';
import { formatCategoryLabel } from '../../utils/marketplace';

const PRICE_OPTIONS = [
  { key: 'all', label: 'Any Price' },
  { key: 'under25', label: 'Under $25' },
  { key: '25to50', label: '$25 to $50' },
  { key: 'over50', label: '$50 & Above' }
];

export default function ShopFilterSidebar({
  categories,
  categoryParam,
  priceParam,
  ratingParam,
  dealsOnly,
  inStockOnly,
  onUpdateFilters,
  onResetFilters,
  hasActiveFilters
}) {
  return (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-foreground">
          Filters
        </h2>
        {hasActiveFilters && (
          <Button
            size="sm"
            variant="light"
            color="danger"
            onPress={onResetFilters}
            startContent={<RotateCcw className="w-3 h-3" />}
            className="h-7 px-2 text-xs font-semibold"
          >
            Reset
          </Button>
        )}
      </div>

      <Divider className="bg-divider" />

      {/* Categories */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-default-500">
          Department
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => onUpdateFilters({ category: 'all', page: 1 })}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                categoryParam === 'all'
                  ? 'bg-primary/10 text-primary font-bold'
                  : 'text-default-700 hover:bg-content2'
              }`}
            >
              <span>All Departments</span>
            </button>
          </li>
          {categories.map((cat) => {
            const active = categoryParam.toLowerCase() === cat.name.toLowerCase();
            return (
              <li key={cat.name}>
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ category: cat.name, page: 1 })}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'text-default-700 hover:bg-content2'
                  }`}
                >
                  <span className="truncate">{formatCategoryLabel(cat.name)}</span>
                  <span className="text-[11px] text-default-400 tabular-nums">({cat.count})</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <Divider className="bg-divider" />

      {/* Price Range */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-default-500">Price</h3>
        <ul className="space-y-1">
          {PRICE_OPTIONS.map((opt) => {
            const active = priceParam === opt.key;
            return (
              <li key={opt.key}>
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ price: opt.key === 'all' ? '' : opt.key, page: 1 })}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'text-default-700 hover:bg-content2'
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <Divider className="bg-divider" />

      {/* Customer Rating */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-default-500">
          Customer Rating
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() =>
              onUpdateFilters({ rating: ratingParam === '4' ? '' : '4', page: 1 })
            }
            className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              ratingParam === '4'
                ? 'bg-primary/10 text-primary font-bold'
                : 'text-default-700 hover:bg-content2'
            }`}
          >
            <span className="inline-flex items-center gap-0.5 text-[#FF9900]">
              {Array.from({ length: 4 }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
              <Star className="w-3.5 h-3.5 text-default-300" />
            </span>
            <span>&amp; Up</span>
          </button>
        </div>
      </div>

      <Divider className="bg-divider" />

      {/* Deals & Stock Toggles */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-default-500">
          Deals &amp; Availability
        </h3>

        <Checkbox
          size="sm"
          color="primary"
          isSelected={dealsOnly}
          onValueChange={(val) => onUpdateFilters({ deals: val ? 'true' : '', page: 1 })}
        >
          <span className="inline-flex items-center gap-1 text-xs font-medium">
            <Flame className="w-3.5 h-3.5 text-[#F85606]" />
            Flash Deals / Discounted
          </span>
        </Checkbox>

        <Checkbox
          size="sm"
          color="primary"
          isSelected={inStockOnly}
          onValueChange={(val) => onUpdateFilters({ instock: val ? 'true' : '', page: 1 })}
        >
          <span className="text-xs font-medium">In Stock Only</span>
        </Checkbox>
      </div>
    </div>
  );
}
