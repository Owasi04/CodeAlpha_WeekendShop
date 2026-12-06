import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function CartPage({ cart, updateQty, removeFromCart, clearCart, user }) {
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  async function handleCheckout(e) {
    e.preventDefault();
    setError('');

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (!user) {
      setError('Please log in before placing an order.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({ productId: item._id, qty: item.qty })),
          address
        })
      });
      setPlacedOrder(order);
      clearCart();
      setAddress('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="box">
        <h1>Order placed!</h1>
        <p>
          Thanks {user?.name || ''}. Your order <strong>#{placedOrder._id.slice(-6)}</strong> has
          been saved.
        </p>
        <p>Total paid: <strong>${placedOrder.total.toFixed(2)}</strong></p>
        <p style={{ marginTop: 14 }}>
          <Link to="/orders" className="btn">View my orders</Link>{' '}
          <Link to="/" style={{ marginLeft: 10 }}>Keep shopping</Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1>Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="box">
          <p>Your cart is empty right now.</p>
          <Link to="/">Browse products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-row" key={item._id}>
                <img src={item.image} alt={item.name} className="cart-thumb" />
                <div className="cart-item-info">
                  <Link to={`/product/${item._id}`} className="product-title">
                    {item.name}
                  </Link>
                  <div className="muted">${item.price.toFixed(2)} each</div>
                </div>

                <div className="qty-controls">
                  <button
                    type="button"
                    className="small-btn"
                    onClick={() => updateQty(item._id, item.qty - 1)}
                  >
                    -
                  </button>
                  <span>{item.qty}</span>
                  <button
                    type="button"
                    className="small-btn"
                    onClick={() => updateQty(item._id, item.qty + 1)}
                  >
                    +
                  </button>
                </div>

                <div className="cart-subtotal">
                  ${(item.price * item.qty).toFixed(2)}
                </div>

                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFromCart(item._id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <form className="checkout-box" onSubmit={handleCheckout}>
            <h3>Summary</h3>
            <div className="summary-row">
              <span>Items ({cart.reduce((n, i) => n + i.qty, 0)})</span>
              <strong>${total.toFixed(2)}</strong>
            </div>

            <label className="field">
              <span>Shipping address (optional for demo)</span>
              <textarea
                rows="2"
                placeholder="123 Maple St, Apt 4"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </label>

            {!user && (
              <div className="notice-box">
                You need to <Link to="/login?next=/cart">log in</Link> or{' '}
                <Link to="/register?next=/cart">register</Link> to place this order.
              </div>
            )}

            {error && <p className="error-msg">{error}</p>}

            <button
              type="submit"
              className="btn full-width"
              disabled={submitting || !user}
            >
              {submitting ? 'Placing order...' : 'Place Order'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
