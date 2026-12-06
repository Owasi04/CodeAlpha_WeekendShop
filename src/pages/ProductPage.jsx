import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';

export default function ProductPage({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedMsg, setAddedMsg] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    api(`/products/${id}`)
      .then((data) => {
        if (!ignore) {
          setProduct(data);
          setError('');
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  function handleAdd(e) {
    e.preventDefault();
    if (!product) return;
    addToCart(product, qty);
    setAddedMsg(`Added ${qty} to your cart.`);
  }

  if (loading) return <p>Loading...</p>;
  if (error) {
    return (
      <div>
        <p className="error-msg">{error}</p>
        <Link to="/">Back to shop</Link>
      </div>
    );
  }
  if (!product) return null;

  return (
    <div>
      <Link to="/" className="back-link">
        &larr; Back to shop
      </Link>

      <div className="product-detail">
        <img src={product.image} alt={product.name} className="detail-img" />

        <div className="detail-info">
          <span className="tag">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="detail-price">${product.price.toFixed(2)}</p>
          <p className="detail-desc">{product.description}</p>
          <p className="muted">In stock: {product.stock}</p>

          <form onSubmit={handleAdd} className="add-form">
            <label>
              Qty:{' '}
              <input
                type="number"
                min="1"
                max={product.stock || 99}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="qty-input"
              />
            </label>
            <button type="submit" className="btn">
              Add to Cart
            </button>
          </form>

          {addedMsg && (
            <p className="success-msg">
              {addedMsg} <Link to="/cart">Go to cart</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
