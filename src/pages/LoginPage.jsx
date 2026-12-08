import { useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, CardBody, Input } from '@heroui/react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

export default function LoginPage() {
  const { persistAuth } = useAuth();
  const { notify } = useUI();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
      const data = await authApi.login({ email, password });
      persistAuth(data.token, data.user);
      notify(`Welcome back, ${data.user.name}.`);
      navigate(nextPath);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <Card shadow="none" className="border border-divider bg-content1">
        <CardBody className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1 text-center">
            <h1 className="font-display text-3xl font-bold text-foreground">Welcome Back</h1>
            <p className="text-sm text-default-500">
              Sign in to manage orders and checkout faster.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="email"
              label="Email"
              labelPlacement="outside"
              placeholder="you@example.com"
              variant="bordered"
              isRequired
              value={email}
              onValueChange={setEmail}
              startContent={<Mail className="w-4 h-4 text-default-400" />}
            />

            <Input
              type={showPassword ? 'text' : 'password'}
              label="Password"
              labelPlacement="outside"
              placeholder="Enter your password"
              variant="bordered"
              isRequired
              value={password}
              onValueChange={setPassword}
              startContent={<Lock className="w-4 h-4 text-default-400" />}
              endContent={
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-default-400 hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            {error && (
              <p role="alert" className="text-sm text-danger font-medium">
                {error}
              </p>
            )}

            <Button
              type="submit"
              color="primary"
              size="lg"
              radius="full"
              className="w-full font-semibold"
              isLoading={loading}
            >
              {loading ? 'Signing in...' : 'Log in'}
            </Button>
          </form>

          <p className="text-center text-sm text-default-600">
            Don&apos;t have an account?{' '}
            <RouterLink
              to={`/register${nextPath !== '/' ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
              className="text-primary font-semibold hover:underline"
            >
              Create one
            </RouterLink>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
