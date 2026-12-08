import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Button, Card, CardBody, Chip, Divider, Image, Skeleton } from '@heroui/react';
import { ArrowRight, Check, Layers, Plus, RefreshCw } from 'lucide-react';
import { productsApi } from '../api/services';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';

const COLLECTION_BLUEPRINTS = [
  {
    id: 'deep-work-desk',
    eyebrow: 'Workspace Edit',
    title: 'The Deep Work Desk',
    description:
      'Quiet peripherals, warm task lighting, and a soft wool surface built for uninterrupted focus blocks.',
    categories: ['Desk'],
    accent: 'primary'
  },
  {
    id: 'morning-rituals',
    eyebrow: 'Kitchen & Hydration',
    title: 'Morning Rituals',
    description:
      'Stoneware and insulated stainless pieces that keep your coffee warm and water chilled all day.',
    categories: ['Kitchen', 'Everyday'],
    accent: 'secondary'
  },
  {
    id: 'carry-and-notes',
    eyebrow: 'On the Move',
    title: 'Carry & Field Notes',
    description:
      'Heavy-gauge cotton canvas and lay-flat dotted paper ready for studio commutes and weekend errands.',
    categories: ['Accessories', 'Stationery'],
    accent: 'primary'
  },
  {
    id: 'home-and-living',
    eyebrow: 'Living & Pantry',
    title: 'Home, Scent & Pantry',
    description:
      'Warm interior accents, daily personal care, and small-batch pantry staples curated for the weekend.',
    categories: ['furniture', 'fragrances', 'beauty', 'groceries'],
    accent: 'secondary'
  }
];

export default function CollectionsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedId, setAddedId] = useState(null);

  const { addManyToCart } = useCart();
  const { notify } = useUI();
  const navigate = useNavigate();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await productsApi.list({ sort: 'featured' });
      setProducts(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const collections = useMemo(() => {
    return COLLECTION_BLUEPRINTS.map((col) => {
      const items = products
        .filter((p) => col.categories.includes((p.category || '').trim()))
        .slice(0, 4);
      const total = items.reduce((sum, p) => sum + p.price, 0);
      return { ...col, items, total };
    });
  }, [products]);

  function handleAddCollection(col) {
    if (col.items.length === 0) return;
    addManyToCart(col.items.map((product) => ({ product, qty: 1 })));
    setAddedId(col.id);
    notify(`Added ${col.items.length} items from "${col.title}" to cart.`);
    setTimeout(() => setAddedId(null), 1500);
  }

  return (
    <div className="space-y-12 pb-8">
      <div className="max-w-2xl space-y-3">
        <Chip
          size="sm"
          color="primary"
          variant="flat"
          startContent={<Layers className="w-3.5 h-3.5" />}
          className="font-semibold"
        >
          Curated Kits
        </Chip>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
          Coordinated Studio Collections
        </h1>
        <p className="text-base text-default-600 leading-relaxed">
          We grouped our catalog into ready-to-use setups. Add an entire collection to your cart in
          one click or explore individual pieces.
        </p>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2].map((idx) => (
            <Card key={idx} shadow="none" className="border border-divider">
              <CardBody className="p-6 space-y-4">
                <Skeleton className="h-6 w-48 rounded-lg" />
                <Skeleton className="h-4 w-2/3 rounded-lg" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((c) => (
                    <Skeleton key={c} className="h-32 rounded-xl" />
                  ))}
                </div>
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
              onPress={loadProducts}
            >
              Retry
            </Button>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-8">
          {collections.map((col) => (
            <Card key={col.id} shadow="none" className="border border-divider bg-content1">
              <CardBody className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-xl">
                    <span className="text-xs uppercase tracking-widest font-semibold text-primary">
                      {col.eyebrow}
                    </span>
                    <h2 className="font-display text-2xl font-bold text-foreground">{col.title}</h2>
                    <p className="text-sm text-default-600 leading-relaxed">{col.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right mr-2">
                      <p className="text-xs text-default-500">
                        {col.items.length} {col.items.length === 1 ? 'item' : 'items'}
                      </p>
                      <p className="font-mono-code text-lg font-bold text-foreground">
                        ${col.total.toFixed(2)}
                      </p>
                    </div>
                    <Button
                      color={addedId === col.id ? 'success' : col.accent}
                      radius="full"
                      className="font-semibold"
                      isDisabled={col.items.length === 0}
                      startContent={
                        addedId === col.id ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )
                      }
                      onPress={() => handleAddCollection(col)}
                    >
                      {addedId === col.id ? 'Kit Added' : 'Add Kit to Cart'}
                    </Button>
                    {addedId === col.id && (
                      <Button
                        variant="flat"
                        radius="full"
                        onPress={() => navigate('/cart')}
                        endContent={<ArrowRight className="w-4 h-4" />}
                      >
                        Go to Cart
                      </Button>
                    )}
                  </div>
                </div>

                <Divider className="bg-divider" />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {col.items.map((item) => (
                    <RouterLink
                      key={item._id}
                      to={`/product/${item._id}`}
                      className="group rounded-2xl border border-divider bg-content2/50 overflow-hidden hover:border-primary/50 transition-colors"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        radius="none"
                        className="w-full h-36 object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        classNames={{ wrapper: 'w-full !max-w-full' }}
                      />
                      <div className="p-3.5 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                            {item.name}
                          </h3>
                          <span className="font-mono-code text-xs font-semibold text-foreground">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-xs text-default-500 line-clamp-2">{item.shortDesc}</p>
                      </div>
                    </RouterLink>
                  ))}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
