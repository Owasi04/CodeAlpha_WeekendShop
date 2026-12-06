import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';

export default function RegisterPage({ onAuth }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next') || '/';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      onAuth(data.token, data.user);
      navigate(nextPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-box">
      <h1>Create Account</h1>
      <form onSubmit={handleSubmit}>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex"
          />
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
          />
        </label>

        <label className="field">
          <span>Password (min 6 chars)</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <p className="error-msg">{error}</p>}

        <button type="submit" className="btn full-width" disabled={loading}>
          {loading ? 'Creating...' : 'Register'}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 14 }}>
        Already have an account?{' '}
        <Link to={`/login${nextPath !== '/' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}>
          Log in
        </Link>
      </p>
    </div>
  );
}
