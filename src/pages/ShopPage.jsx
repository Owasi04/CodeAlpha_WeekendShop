import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Chip,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Pagination,
  Select,
  SelectItem,
  Skeleton
} from '@heroui/react';
import {
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { productsApi } from '../api/services';
import ProductCard from '../components/ProductCard';
import ShopFilterSidebar from '../components/shop/ShopFilterSidebar';
import { formatCategoryLabel, getDiscountInfo, getRatingInfo } from '../utils/marketplace';

const SORT_OPTIONS = [
  { key: 'featured', label: 'Featured' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'discount_desc', label: 'Biggest Discount' },
  { key: 'rating_desc', label: 'Top Rated' },
  { key: 'name_asc', label: 'Name: A to Z' }
];

const PAGE_SIZE = 12;

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'all';
  const sortParam = searchParams.get('sort') || 'featured';
  const priceParam = searchParams.get('price') || 'all';
  const ratingParam = searchParams.get('rating') || '';
  const dealsOnly = searchParams.get('deals') === 'true';
  const inStockOnly = searchParams.get('instock') === 'true';
  const pageParam = Math.max(1, Number(searchParams.get('page')) || 1);

  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(queryParam);
  const [categories, setCategories] = useState([]);
  const [rawProducts, setRawProducts] = useState([]);
  const [serverPagination, setServerPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const usesClientFacet = Boolean(
    priceParam !== 'all' ||
      ratingParam ||
      dealsOnly ||
      inStockOnly ||
      sortParam === 'discount_desc' ||
      sortParam === 'rating_desc'
  );

  useEffect(() => {
    setSearchInput(queryParam);
  }, [queryParam]);

  useEffect(() => {
    productsApi
      .categories()
      .then((cats) => setCategories(Array.isArray(cats) ? cats : []))
      .catch(() => {});
  }, []);

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const apiSort =
        sortParam === 'discount_desc' || sortParam === 'rating_desc' ? 'featured' : sortParam;

      const params = {
        q: queryParam,
        category: categoryParam,
        sort: apiSort,
        ...(usesClientFacet ? {} : { page: pageParam, pageSize: PAGE_SIZE })
      };

      const response = await productsApi.list(params);

      if (Array.isArray(response)) {
        setRawProducts(response);
        setServerPagination(null);
      } else {
        setRawProducts(response.data || []);
        setServerPagination(response.pagination || null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [queryParam, categoryParam, sortParam, pageParam, usesClientFacet]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const { visibleProducts, pagination } = useMemo(() => {
    if (!usesClientFacet && serverPagination) {
      return { visibleProducts: rawProducts, pagination: serverPagination };
    }

    let list = rawProducts.slice();
    if (priceParam === 'under25') list = list.filter((p) => Number(p.price) < 25);
    if (priceParam === '25to50') {
      list = list.filter((p) => Number(p.price) >= 25 && Number(p.price) <= 50);
    }
    if (priceParam === 'over50') list = list.filter((p) => Number(p.price) > 50);
    if (ratingParam === '4') list = list.filter((p) => getRatingInfo(p).ratingValue >= 4);
    if (dealsOnly) list = list.filter((p) => getDiscountInfo(p).hasDiscount);
    if (inStockOnly) list = list.filter((p) => (Number(p.stock) || 0) > 0);

    if (sortParam === 'discount_desc') {
      list.sort((a, b) => getDiscountInfo(b).discountPct - getDiscountInfo(a).discountPct);
    } else if (sortParam === 'rating_desc') {
      list.sort((a, b) => getRatingInfo(b).ratingValue - getRatingInfo(a).ratingValue);
    }

    const totalItems = list.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    const safePage = Math.min(pageParam, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;

    return {
      visibleProducts: list.slice(start, start + PAGE_SIZE),
      pagination: { page: safePage, pageSize: PAGE_SIZE, totalItems, totalPages }
    };
  }, [
    usesClientFacet,
    serverPagination,
    rawProducts,
    priceParam,
    ratingParam,
    dealsOnly,
    inStockOnly,
    sortParam,
    pageParam
  ]);

  function updateFilters(updates) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === 'all' || (key === 'page' && Number(value) === 1)) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateFilters({ q: searchInput.trim(), page: 1 });
  }

  function handleResetFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  const hasActiveFilters = Boolean(
    queryParam ||
      categoryParam !== 'all' ||
      sortParam !== 'featured' ||
      priceParam !== 'all' ||
      ratingParam ||
      dealsOnly ||
      inStockOnly
  );

  return (
    <div className="space-y-4 pb-8">
      {/* Top Toolbar */}
      <div className="bg-content1 border border-divider rounded-xl p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-foreground">
            {categoryParam !== 'all'
              ? formatCategoryLabel(categoryParam)
              : dealsOnly
                ? 'Flash Deals & Markdowns'
                : 'Marketplace Catalog'}
          </h1>
          <p className="text-xs text-default-500">
            {loading
              ? 'Loading products...'
              : `${pagination.totalItems} ${pagination.totalItems === 1 ? 'result' : 'results'} found`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            variant="bordered"
            radius="md"
            className="lg:hidden border-divider font-semibold"
            startContent={<SlidersHorizontal className="w-3.5 h-3.5" />}
            onPress={() => setMobileFiltersOpen(true)}
          >
            Filters
          </Button>

          <form onSubmit={handleSearchSubmit} className="flex-1 sm:w-56">
            <Input
              aria-label="Filter within catalog"
              size="sm"
              placeholder="Refine results..."
              variant="bordered"
              radius="md"
              value={searchInput}
              onValueChange={setSearchInput}
              isClearable
              onClear={() => {
                setSearchInput('');
                updateFilters({ q: '', page: 1 });
              }}
              startContent={<Search className="w-3.5 h-3.5 text-default-400" />}
            />
          </form>

          <Select
            aria-label="Sort products"
            size="sm"
            variant="bordered"
            radius="md"
            selectedKeys={[sortParam]}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys)[0] || 'featured';
              updateFilters({ sort: selected, page: 1 });
            }}
            className="w-44 sm:w-48"
          >
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.key}>{option.label}</SelectItem>
            ))}
          </Select>

          <div
            className="hidden sm:inline-flex items-center rounded-lg border border-divider bg-content2 p-0.5"
            role="group"
            aria-label="View layout"
          >
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-content1 text-primary shadow-xs'
                  : 'text-default-500 hover:text-foreground'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-content1 text-primary shadow-xs'
                  : 'text-default-500 hover:text-foreground'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-default-500 font-medium">Active:</span>
          {queryParam && (
            <Chip size="sm" variant="flat" color="primary" onClose={() => updateFilters({ q: '', page: 1 })}>
              Query: &ldquo;{queryParam}&rdquo;
            </Chip>
          )}
          {categoryParam !== 'all' && (
            <Chip
              size="sm"
              variant="flat"
              color="primary"
              className="capitalize"
              onClose={() => updateFilters({ category: 'all', page: 1 })}
            >
              {formatCategoryLabel(categoryParam)}
            </Chip>
          )}
          {priceParam !== 'all' && (
            <Chip size="sm" variant="flat" color="secondary" onClose={() => updateFilters({ price: '', page: 1 })}>
              Price: {priceParam}
            </Chip>
          )}
          {dealsOnly && (
            <Chip size="sm" variant="flat" color="danger" onClose={() => updateFilters({ deals: '', page: 1 })}>
              Flash Deals
            </Chip>
          )}
          {ratingParam === '4' && (
            <Chip size="sm" variant="flat" color="warning" onClose={() => updateFilters({ rating: '', page: 1 })}>
              4★ &amp; Up
            </Chip>
          )}
          {inStockOnly && (
            <Chip size="sm" variant="flat" color="success" onClose={() => updateFilters({ instock: '', page: 1 })}>
              In Stock
            </Chip>
          )}
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-danger font-semibold hover:underline inline-flex items-center gap-1 ml-1 cursor-pointer"
          >
            <X className="w-3 h-3" /> Clear all
          </button>
        </div>
      )}

      {/* Main Faceted Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 bg-content1 border border-divider rounded-xl p-4 sticky top-36">
          <ShopFilterSidebar
            categories={categories}
            categoryParam={categoryParam}
            priceParam={priceParam}
            ratingParam={ratingParam}
            dealsOnly={dealsOnly}
            inStockOnly={inStockOnly}
            onUpdateFilters={updateFilters}
            onResetFilters={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </aside>

        <div className="lg:col-span-9 xl:col-span-10 space-y-5">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {Array.from({ length: 8 }).map((_, i) => (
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
            <Card shadow="none" className="border border-danger-200 bg-danger-50 dark:bg-danger-900/20">
              <CardBody className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6">
                <p className="text-sm text-danger">{error}</p>
                <Button
                  color="danger"
                  variant="flat"
                  startContent={<RefreshCw className="w-4 h-4" />}
                  onPress={fetchCatalog}
                >
                  Retry
                </Button>
              </CardBody>
            </Card>
          ) : visibleProducts.length === 0 ? (
            <Card shadow="none" className="border border-divider bg-content1">
              <CardBody className="text-center py-14 space-y-3">
                <Search className="w-10 h-10 mx-auto text-default-300" />
                <h2 className="text-xl font-bold text-foreground">No matching products</h2>
                <p className="text-sm text-default-500 max-w-md mx-auto">
                  Try widening your price range or clearing a category filter.
                </p>
                <div>
                  <Button color="primary" variant="flat" onPress={handleResetFilters}>
                    Reset all filters
                  </Button>
                </div>
              </CardBody>
            </Card>
          ) : (
            <>
              <div
                className={
                  viewMode === 'list'
                    ? 'flex flex-col gap-3.5'
                    : 'grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5'
                }
              >
                {visibleProducts.map((product) => (
                  <ProductCard key={product._id} product={product} layout={viewMode} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex justify-center pt-2">
                  <Pagination
                    showControls
                    color="primary"
                    page={pagination.page}
                    total={pagination.totalPages}
                    onChange={(nextPage) => updateFilters({ page: nextPage })}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      <Modal
        isOpen={mobileFiltersOpen}
        onOpenChange={setMobileFiltersOpen}
        scrollBehavior="inside"
        size="sm"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="border-b border-divider">Filter Products</ModalHeader>
              <ModalBody className="py-4">
                <ShopFilterSidebar
                  categories={categories}
                  categoryParam={categoryParam}
                  priceParam={priceParam}
                  ratingParam={ratingParam}
                  dealsOnly={dealsOnly}
                  inStockOnly={inStockOnly}
                  onUpdateFilters={(u) => {
                    updateFilters(u);
                    onClose();
                  }}
                  onResetFilters={() => {
                    handleResetFilters();
                    onClose();
                  }}
                  hasActiveFilters={hasActiveFilters}
                />
              </ModalBody>
              <ModalFooter className="border-t border-divider">
                <Button color="primary" className="w-full font-bold" onPress={onClose}>
                  Show {pagination.totalItems} Results
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
