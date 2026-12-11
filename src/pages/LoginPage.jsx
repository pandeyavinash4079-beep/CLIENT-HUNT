import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { refreshCart, showToast } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const nextErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      await refreshCart();
      showToast(res.message || 'Signed in.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCustomer = () => {
    setEmail('ananya@modave.in');
    setPassword('Modave@2026');
    setError('');
    setFieldErrors({});
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white border border-[#E5E3DD] p-6 sm:p-10 space-y-6">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
            Customer Account
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
            Sign In
          </h1>
          <p className="text-sm text-[#666666]">
            Access your saved bag, address, and order history.
          </p>
        </div>

        {/* Demo Account Shortcut */}
        <div className="bg-[#F5F4F0] border border-[#E5E3DD] p-3.5 flex items-center justify-between gap-3">
          <div className="text-xs text-[#555555]">
            <p className="font-semibold text-[#111111]">Demo Customer</p>
            <p className="font-mono mt-0.5">ananya@modave.in / Modave@2026</p>
          </div>
          <button
            type="button"
            onClick={fillDemoCustomer}
            className="px-3 py-1.5 bg-white border border-[#D6D3CB] text-xs font-semibold text-[#111111] hover:border-[#111111] transition cursor-pointer shrink-0"
          >
            Auto-fill
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 text-sm text-[#A62626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`w-full border px-3.5 py-2.5 text-sm outline-none transition ${
                fieldErrors.email
                  ? 'border-[#A62626] bg-red-50/30'
                  : 'border-[#D6D3CB] focus:border-[#111111]'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`w-full border px-3.5 py-2.5 pr-11 text-sm outline-none transition ${
                  fieldErrors.password
                    ? 'border-[#A62626] bg-red-50/30'
                    : 'border-[#D6D3CB] focus:border-[#111111]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#111111] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] disabled:opacity-50 transition cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-[#666666] pt-2 border-t border-[#E5E3DD]">
          New to MODAVÉ?{' '}
          <Link
            to={`/register${redirectTo !== '/' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-[#111111] underline"
          >
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
