import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function OrdersPage({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api('/orders')
      .then((data) => setOrders(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="box">
        <p>Please <Link to="/login?next=/orders">log in</Link> to see your orders.</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Your Orders</h1>
      {loading && <p>Loading orders...</p>}
      {error && <p className="error-msg">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="box">
          <p>You haven&apos;t placed any orders yet.</p>
          <Link to="/">Go shop</Link>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => (
          <div className="order-card" key={order._id}>
            <div className="order-head">
              <strong>Order #{order._id.slice(-6)}</strong>
              <span className="muted">
                {new Date(order.createdAt).toLocaleDateString()} &middot; {order.status}
              </span>
            </div>
            <ul className="order-items">
              {order.items.map((item, idx) => (
                <li key={idx}>
                  {item.qty}x {item.name} — ${(item.price * item.qty).toFixed(2)}
                </li>
              ))}
            </ul>
            {order.address && <p className="muted">Ship to: {order.address}</p>}
            <div className="order-total">Total: ${order.total.toFixed(2)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
