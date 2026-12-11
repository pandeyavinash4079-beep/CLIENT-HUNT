import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound, Package, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useCart();

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileErrorMsg, setProfileErrorMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        address_line1: user.address_line1 || '',
        address_line2: user.address_line2 || '',
        city: user.city || '',
        state: user.state || '',
        pincode: user.pincode || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileErrors({});
    setProfileErrorMsg('');

    const errors = {};
    if (profileForm.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }
    if (profileForm.phone.trim() && !/^[6-9]\d{9}$/.test(profileForm.phone.trim())) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (profileForm.pincode.trim() && !/^[1-9]\d{5}$/.test(profileForm.pincode.trim())) {
      errors.pincode = 'PIN code must be a valid 6-digit Indian postal code.';
    }

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      showToast('Profile and shipping address updated.');
    } catch (err) {
      setProfileErrorMsg(err.message);
      if (err.errors) setProfileErrors(err.errors);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdErrors({});
    setPwdMsg({ type: '', text: '' });

    const errors = {};
    if (!pwdForm.currentPassword) errors.currentPassword = 'Enter current password.';
    if (
      pwdForm.newPassword.length < 8 ||
      !/[A-Z]/.test(pwdForm.newPassword) ||
      !/[a-z]/.test(pwdForm.newPassword) ||
      !/\d/.test(pwdForm.newPassword)
    ) {
      errors.newPassword = 'Must be 8+ chars with uppercase, lowercase, and a number.';
    }
    if (pwdForm.newPassword !== pwdForm.confirmNewPassword) {
      errors.confirmNewPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setPwdErrors(errors);
      return;
    }

    setSavingPwd(true);
    try {
      const res = await api.auth.changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      setPwdMsg({ type: 'success', text: res.message });
      setPwdForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      showToast('Password updated.');
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.message });
      if (err.errors) setPwdErrors(err.errors);
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E3DD] pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
            Customer Account
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#111111] mt-1">
            Profile &amp; Preferences
          </h1>
          <p className="text-sm text-[#666666] mt-1">{user?.email}</p>
        </div>

        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-[0.12em] font-semibold hover:bg-[#333333] transition self-start sm:self-auto"
        >
          <Package className="w-4 h-4" /> View Order History
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleProfileSubmit}
          className="lg:col-span-7 bg-white border border-[#E5E3DD] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#111111]" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Personal &amp; Shipping Details
            </h2>
          </div>

          {profileErrorMsg && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-xs text-[#A62626]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{profileErrorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">Full Name *</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-[#A62626]">{profileErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="10-digit mobile"
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
              {profileErrors.phone && (
                <p className="mt-1 text-xs text-[#A62626]">{profileErrors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Street Address / House No.
            </label>
            <input
              type="text"
              value={profileForm.address_line1}
              onChange={(e) => setProfileForm({ ...profileForm, address_line1: e.target.value })}
              placeholder="House no., building, street"
              className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Apartment, Suite, Landmark (Optional)
            </label>
            <input
              type="text"
              value={profileForm.address_line2}
              onChange={(e) => setProfileForm({ ...profileForm, address_line2: e.target.value })}
              placeholder="Landmark or floor"
              className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">City</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">State</label>
              <input
                type="text"
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111] mb-1">PIN Code</label>
              <input
                type="text"
                value={profileForm.pincode}
                onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                placeholder="6-digit PIN"
                className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
              />
              {profileErrors.pincode && (
                <p className="mt-1 text-xs text-[#A62626]">{profileErrors.pincode}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-7 py-3 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#333333] disabled:opacity-50 transition cursor-pointer"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          className="lg:col-span-5 bg-white border border-[#E5E3DD] p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#111111]" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Update Password
            </h2>
          </div>

          {pwdMsg.text && (
            <div
              className={`flex items-center gap-2 p-3 text-xs border ${
                pwdMsg.type === 'success'
                  ? 'bg-[#F0F5F1] border-[#1F5138]/20 text-[#1F5138]'
                  : 'bg-red-50 border-red-200 text-[#A62626]'
              }`}
            >
              {pwdMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{pwdMsg.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
            {pwdErrors.currentPassword && (
              <p className="mt-1 text-xs text-[#A62626]">{pwdErrors.currentPassword}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              New Password
            </label>
            <input
              type="password"
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
            {pwdErrors.newPassword && (
              <p className="mt-1 text-xs text-[#A62626]">{pwdErrors.newPassword}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111111] mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={pwdForm.confirmNewPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, confirmNewPassword: e.target.value })}
              className="w-full border border-[#D6D3CB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
            />
            {pwdErrors.confirmNewPassword && (
              <p className="mt-1 text-xs text-[#A62626]">{pwdErrors.confirmNewPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="w-full py-3 border border-[#111111] text-[#111111] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#111111] hover:text-white disabled:opacity-50 transition cursor-pointer"
          >
            {savingPwd ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
