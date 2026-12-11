import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { refreshCart, showToast } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const passwordChecks = {
    length: form.password.length >= 8,
    upper: /[A-Z]/.test(form.password),
    lower: /[a-z]/.test(form.password),
    number: /\d/.test(form.password),
  };

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (form.phone.trim() && !/^[6-9]\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (
      !passwordChecks.length ||
      !passwordChecks.upper ||
      !passwordChecks.lower ||
      !passwordChecks.number
    ) {
      nextErrors.password = 'Password must meet all requirements below.';
    }
    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      await refreshCart();
      showToast(res.message || 'Account created.');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 sm:py-14">
      <div className="bg-white border border-[#E5E3DD] p-6 sm:p-10 space-y-6">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
            Join MODAVÉ
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#111111]">
            Create Account
          </h1>
          <p className="text-sm text-[#666666]">
            Save shipping details and track your orders.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 text-sm text-[#A62626]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Aarav Verma"
              className={`w-full border px-3.5 py-2.5 text-sm outline-none ${
                fieldErrors.name
                  ? 'border-[#A62626] bg-red-50/30'
                  : 'border-[#D6D3CB] focus:border-[#111111]'
              }`}
            />
            {fieldErrors.name && <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.name}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="you@example.com"
              className={`w-full border px-3.5 py-2.5 text-sm outline-none ${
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
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Mobile Number (Optional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="10-digit mobile"
              className={`w-full border px-3.5 py-2.5 text-sm outline-none ${
                fieldErrors.phone
                  ? 'border-[#A62626] bg-red-50/30'
                  : 'border-[#D6D3CB] focus:border-[#111111]'
              }`}
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Password *
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                placeholder="Create a strong password"
                className={`w-full border px-3.5 py-2.5 pr-11 text-sm outline-none ${
                  fieldErrors.password
                    ? 'border-[#A62626] bg-red-50/30'
                    : 'border-[#D6D3CB] focus:border-[#111111]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#111111] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
              {[
                ['length', '8+ characters'],
                ['upper', '1 uppercase letter'],
                ['lower', '1 lowercase letter'],
                ['number', '1 number'],
              ].map(([key, label]) => (
                <span
                  key={key}
                  className={`inline-flex items-center gap-1 ${
                    passwordChecks[key] ? 'text-[#1F5138] font-medium' : 'text-[#757575]'
                  }`}
                >
                  <Check className="w-3 h-3" /> {label}
                </span>
              ))}
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#111111] mb-1.5">
              Confirm Password *
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              placeholder="Re-enter your password"
              className={`w-full border px-3.5 py-2.5 text-sm outline-none ${
                fieldErrors.confirmPassword
                  ? 'border-[#A62626] bg-red-50/30'
                  : 'border-[#D6D3CB] focus:border-[#111111]'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-[#A62626]">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <p className="text-[11px] text-[#666666] leading-relaxed">
            By creating an account, you agree to MODAVÉ&apos;s{' '}
            <Link to="/terms" className="text-[#111111] underline">
              Terms &amp; Conditions
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-[#111111] underline">
              Privacy Policy
            </Link>
            .
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] disabled:opacity-50 transition cursor-pointer"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-[#666666] pt-2 border-t border-[#E5E3DD]">
          Already have an account?{' '}
          <Link
            to={`/login${redirectTo !== '/' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-[#111111] underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
