import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Chip,
  Divider,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Skeleton,
  Tab,
  Tabs
} from '@heroui/react';
import { ArrowUpRight, Package, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { ordersApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';

const STATUS_COLOR = {
  placed: 'success',
  processing: 'primary',
  shipped: 'secondary',
  cancelled: 'danger'
};

export default function OrdersModal() {
  const { isAuthenticated } = useAuth();
  const { addManyToCart } = useCart();
  const { isOrdersOpen, closeOrders, notify } = useUI();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError('');
    try {
      const result = await ordersApi.list({ status: statusFilter });
      setOrders(Array.isArray(result) ? result : result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, statusFilter]);

  useEffect(() => {
    if (isOrdersOpen && isAuthenticated) {
      fetchOrders();
    }
  }, [isOrdersOpen, isAuthenticated, fetchOrders]);

  async function handleCancelOrder(orderId) {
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
    const items = (order.items || []).map((item) => ({
      product: {
        _id: item.product,
        name: item.name,
        price: item.price,
        image: item.image || '/images/coffee-mug.svg'
      },
      qty: item.qty
    }));
    addManyToCart(items);
    closeOrders();
    notify('Order items added to your cart.');
    navigate('/cart');
  }

  return (
    <Modal
      isOpen={isOrdersOpen}
      onOpenChange={(open) => {
        if (!open) closeOrders();
      }}
      size="2xl"
      scrollBehavior="inside"
      backdrop="blur"
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-3 pb-2">
              <div className="flex items-center justify-between pr-6">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Package className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-display font-bold">Your Recent Orders</h2>
                    <p className="text-xs text-default-500 font-normal">
                      Track, reorder, or cancel active studio orders
                    </p>
                  </div>
                </div>
                {isAuthenticated && (
                  <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    aria-label="Refresh orders"
                    onPress={fetchOrders}
                    isDisabled={loading}
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </Button>
                )}
              </div>

              {isAuthenticated && (
                <Tabs
                  aria-label="Filter orders by status"
                  selectedKey={statusFilter}
                  onSelectionChange={(key) => setStatusFilter(String(key))}
                  size="sm"
                  color="primary"
                  variant="underlined"
                >
                  <Tab key="all" title="All Orders" />
                  <Tab key="placed" title="Placed" />
                  <Tab key="cancelled" title="Cancelled" />
                </Tabs>
              )}
            </ModalHeader>

            <ModalBody className="py-3 space-y-3">
              {!isAuthenticated ? (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm text-default-600">
                    Sign in to view and manage your Corner Goods orders.
                  </p>
                  <Button
                    as={RouterLink}
                    to="/login?next=/orders"
                    color="primary"
                    onPress={onClose}
                  >
                    Sign in
                  </Button>
                </div>
              ) : loading ? (
                <div className="space-y-3" aria-busy="true" aria-label="Loading orders">
                  {[1, 2].map((idx) => (
                    <Card key={idx} shadow="none" className="border border-divider">
                      <CardBody className="space-y-3">
                        <div className="flex justify-between">
                          <Skeleton className="h-4 w-28 rounded-lg" />
                          <Skeleton className="h-5 w-16 rounded-full" />
                        </div>
                        <Skeleton className="h-3 w-3/4 rounded-lg" />
                        <Skeleton className="h-3 w-1/2 rounded-lg" />
                      </CardBody>
                    </Card>
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-xl border border-danger-200 bg-danger-50 dark:bg-danger-900/20 p-4 text-center space-y-3">
                  <p className="text-sm text-danger">{error}</p>
                  <Button size="sm" color="danger" variant="flat" onPress={fetchOrders}>
                    Try again
                  </Button>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <Package className="w-10 h-10 mx-auto text-default-300" />
                  <div>
                    <p className="font-semibold text-foreground">No orders found</p>
                    <p className="text-sm text-default-500">
                      {statusFilter === 'all'
                        ? 'Explore our desk and kitchen essentials to place your first order.'
                        : `You don't have any ${statusFilter} orders right now.`}
                    </p>
                  </div>
                  <Button
                    as={RouterLink}
                    to="/shop"
                    color="primary"
                    variant="flat"
                    onPress={onClose}
                  >
                    Browse Shop
                  </Button>
                </div>
              ) : (
                orders.map((order) => (
                  <Card
                    key={order._id}
                    shadow="none"
                    className="border border-divider bg-content2/40"
                  >
                    <CardBody className="p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono-code text-sm font-semibold text-foreground">
                            Order #{order._id.slice(-6).toUpperCase()}
                          </span>
                          <p className="text-xs text-default-500">
                            {new Date(order.createdAt).toLocaleString(undefined, {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Chip
                            size="sm"
                            variant="flat"
                            color={STATUS_COLOR[order.status] || 'default'}
                            className="capitalize font-medium"
                          >
                            {order.status}
                          </Chip>
                          <span className="font-mono-code text-sm font-bold">
                            ${order.total.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <Divider className="bg-divider" />

                      <ul className="space-y-1.5 text-sm">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-xs font-mono-code px-1.5 py-0.5 rounded bg-content3 text-default-700">
                                {item.qty}x
                              </span>
                              <span className="truncate text-foreground">{item.name}</span>
                            </div>
                            <span className="font-mono-code text-xs text-default-600 shrink-0">
                              ${(item.price * item.qty).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {order.address && (
                        <p className="text-xs text-default-500">
                          Ship to: <span className="text-default-700">{order.address}</span>
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="flat"
                          startContent={<RotateCcw className="w-3.5 h-3.5" />}
                          onPress={() => handleReorder(order)}
                        >
                          Reorder
                        </Button>
                        {order.status === 'placed' && (
                          <Button
                            size="sm"
                            color="danger"
                            variant="light"
                            isLoading={cancellingId === order._id}
                            startContent={
                              cancellingId !== order._id && <XCircle className="w-3.5 h-3.5" />
                            }
                            onPress={() => handleCancelOrder(order._id)}
                          >
                            Cancel Order
                          </Button>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                ))
              )}
            </ModalBody>

            <ModalFooter className="border-t border-divider">
              <Button variant="light" onPress={onClose}>
                Close
              </Button>
              {isAuthenticated && (
                <Button
                  as={RouterLink}
                  to="/orders"
                  color="primary"
                  endContent={<ArrowUpRight className="w-4 h-4" />}
                  onPress={onClose}
                >
                  Open Full Orders Page
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
