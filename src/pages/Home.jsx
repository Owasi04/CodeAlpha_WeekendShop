import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Home({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [justAdded, setJustAdded] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    api('/products')
      .then((data) => {
        if (!ignore) {
          setProducts(data);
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
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  function handleQuickAdd(product) {
    addToCart(product, 1);
    setJustAdded(product._id);
    setTimeout(() => {
      setJustAdded((prev) => (prev === product._id ? null : prev));
    }, 1200);
  }

  return (
    <div>
      <div className="home-top">
        <div>
          <h1>Stuff for your desk &amp; kitchen</h1>
          <p className="muted">Simple everyday items, shipped in a cardboard box.</p>
        </div>
        <input
          type="text"
          className="search-box"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && <p>Loading products...</p>}
      {error && <p className="error-msg">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <p className="muted">No products matched "{search}".</p>
      )}

      <div className="product-grid">
        {filtered.map((p) => (
          <div className="product-card" key={p._id}>
            <Link to={`/product/${p._id}`}>
              <img src={p.image} alt={p.name} className="product-img" />
            </Link>
            <div className="product-body">
              <div className="product-title-row">
                <Link to={`/product/${p._id}`} className="product-title">
                  {p.name}
                </Link>
                <span className="price">${p.price.toFixed(2)}</span>
              </div>
              <p className="short-desc">{p.shortDesc}</p>
              <div className="card-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => handleQuickAdd(p)}
                >
                  {justAdded === p._id ? 'Added!' : 'Add to cart'}
                </button>
                <Link to={`/product/${p._id}`} className="details-link">
                  Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
