import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Skeleton,
  Tab,
  Tabs
} from '@heroui/react';
import { Package, RefreshCw, RotateCcw, ShoppingBag, XCircle } from 'lucide-react';
import { ordersApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useUI } from '../context/UIContext';

const STATUS_COLOR = {
  placed: 'success',
  processing: 'primary',
  shipped: 'secondary',
  cancelled: 'danger'
};

export default function OrdersPage() {
  const { isAuthenticated } = useAuth();
  const { addManyToCart } = useCart();
  const { openOrders, notify } = useUI();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await ordersApi.list();
      setOrders(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'cancelled');
    const totalSpent = active.reduce((sum, o) => sum + (o.total || 0), 0);
    return {
      totalCount: orders.length,
      activeCount: active.length,
      totalSpent
    };
  }, [orders]);

  async function handleCancel(orderId) {
    setCancellingId(orderId);
    try {
      const updated = await ordersApi.cancel(orderId);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
      notify('Order cancelled and stock restored.');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setCancellingId(null);
    }
  }

  function handleReorder(order) {
    addManyToCart(
      (order.items || []).map((item) => ({
        product: {
          _id: item.product,
          name: item.name,
          price: item.price,
          image: item.image || '/images/coffee-mug.svg'
        },
        qty: item.qty
      }))
    );
    notify('Order items added back to cart.');
    navigate('/cart');
  }

  if (!isAuthenticated) {
    return (
      <Card shadow="none" className="max-w-lg mx-auto border border-divider bg-content1 my-8">
        <CardBody className="p-8 text-center space-y-4">
          <Package className="w-10 h-10 mx-auto text-primary" />
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-foreground">Sign in for Orders</h1>
            <p className="text-sm text-default-600">
              View order receipts, delivery addresses, and cancel or reorder past purchases.
            </p>
          </div>
          <Button as={RouterLink} to="/login?next=/orders" color="primary" radius="full">
            Log in to continue
          </Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-divider pb-5">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold text-primary">Account</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mt-1">
            Order History
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="flat" size="sm" radius="full" onPress={openOrders}>
            Open Quick Orders Modal
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="bordered"
            radius="full"
            className="border-divider"
            aria-label="Refresh orders"
            onPress={loadOrders}
            isDisabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-5">
            <p className="text-xs uppercase tracking-wider text-default-500 font-semibold">
              Total Orders
            </p>
            <p className="font-display text-2xl font-bold text-foreground mt-1">
              {stats.totalCount}
            </p>
          </CardBody>
        </Card>
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-5">
            <p className="text-xs uppercase tracking-wider text-default-500 font-semibold">
              Active Orders
            </p>
            <p className="font-display text-2xl font-bold text-foreground mt-1">
              {stats.activeCount}
            </p>
          </CardBody>
        </Card>
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="p-5">
            <p className="text-xs uppercase tracking-wider text-default-500 font-semibold">
              Total Spent
            </p>
            <p className="font-mono-code text-2xl font-bold text-foreground mt-1">
              ${stats.totalSpent.toFixed(2)}
            </p>
          </CardBody>
        </Card>
      </div>

      <Tabs
        aria-label="Filter order history"
        selectedKey={statusFilter}
        onSelectionChange={(k) => setStatusFilter(String(k))}
        color="primary"
        variant="underlined"
      >
        <Tab key="all" title={`All (${orders.length})`} />
        <Tab
          key="placed"
          title={`Placed (${orders.filter((o) => o.status === 'placed').length})`}
        />
        <Tab
          key="cancelled"
          title={`Cancelled (${orders.filter((o) => o.status === 'cancelled').length})`}
        />
      </Tabs>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} shadow="none" className="border border-divider">
              <CardBody className="p-5 space-y-3">
                <Skeleton className="h-5 w-40 rounded-lg" />
                <Skeleton className="h-4 w-2/3 rounded-lg" />
                <Skeleton className="h-4 w-1/3 rounded-lg" />
              </CardBody>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card shadow="none" className="border border-danger-200 bg-danger-50 dark:bg-danger-900/20">
          <CardBody className="flex items-center justify-between p-6">
            <p className="text-sm text-danger">{error}</p>
            <Button size="sm" color="danger" variant="flat" onPress={loadOrders}>
              Retry
            </Button>
          </CardBody>
        </Card>
      ) : filteredOrders.length === 0 ? (
        <Card shadow="none" className="border border-divider bg-content1">
          <CardBody className="py-14 text-center space-y-3">
            <ShoppingBag className="w-10 h-10 mx-auto text-default-300" />
            <p className="font-semibold text-foreground">No orders in this view</p>
            <p className="text-sm text-default-500">
              {statusFilter === 'all'
                ? 'You have not placed any orders yet.'
                : `No ${statusFilter} orders found.`}
            </p>
            <div>
              <Button as={RouterLink} to="/shop" color="primary" variant="flat" radius="full">
                Go to Shop
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card key={order._id} shadow="none" className="border border-divider bg-content1">
              <CardBody className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-code font-bold text-base text-foreground">
                        Order #{order._id.slice(-6).toUpperCase()}
                      </span>
                      <Chip
                        size="sm"
                        variant="flat"
                        color={STATUS_COLOR[order.status] || 'default'}
                        className="capitalize font-medium"
                      >
                        {order.status}
                      </Chip>
                    </div>
                    <p className="text-xs text-default-500 mt-0.5">
                      Placed on{' '}
                      {new Date(order.createdAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </p>
                  </div>

                  <span className="font-mono-code text-lg font-bold text-foreground">
                    ${order.total.toFixed(2)}
                  </span>
                </div>

                <Divider className="bg-divider" />

                <ul className="space-y-2 text-sm">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-code text-xs px-2 py-0.5 rounded bg-content2 border border-divider">
                          {item.qty}×
                        </span>
                        <span className="font-medium text-foreground">{item.name}</span>
                      </div>
                      <span className="font-mono-code text-default-600">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                {(order.address || order.note) && (
                  <div className="rounded-xl bg-content2/60 border border-divider px-3.5 py-2.5 text-xs text-default-600 space-y-1">
                    {order.address && (
                      <p>
                        <strong className="text-foreground">Ship to:</strong> {order.address}
                      </p>
                    )}
                    {order.note && (
                      <p>
                        <strong className="text-foreground">Note:</strong> {order.note}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="flat"
                    radius="full"
                    startContent={<RotateCcw className="w-3.5 h-3.5" />}
                    onPress={() => handleReorder(order)}
                  >
                    Reorder Items
                  </Button>
                  {order.status === 'placed' && (
                    <Button
                      size="sm"
                      color="danger"
                      variant="light"
                      radius="full"
                      isLoading={cancellingId === order._id}
                      startContent={cancellingId !== order._id && <XCircle className="w-3.5 h-3.5" />}
                      onPress={() => handleCancel(order._id)}
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
