import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  Mail,
  Phone,
  Calendar,
  ShieldCheck,
  LogOut,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { selectCurrentUser, updateUser } from '../../redux/slices/authSlice';
import { ROLES } from '../../constants/roles';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import LogoutConfirmDialog from '../../components/auth/LogoutConfirmDialog';
import AddressForm from '../../components/checkout/AddressForm';
import { useUpdateProfileMutation, useChangePasswordMutation } from '../../services/authApi';
import {
  useGetAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useSetDefaultAddressMutation,
  useDeleteAddressMutation,
} from '../../services/addressApi';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

  const user = useSelector(selectCurrentUser);
  const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

  const { data: addressData, isLoading: isLoadingAddresses } = useGetAddressesQuery();
  const [createAddress, { isLoading: isCreating }] = useCreateAddressMutation();
  const [updateAddress, { isLoading: isUpdating }] = useUpdateAddressMutation();
  const [setDefaultAddress] = useSetDefaultAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();

  const addresses = addressData?.data?.addresses || [];

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const handleSaveAddress = async (formData) => {
    try {
      if (editingAddress?._id) {
        await updateAddress({ id: editingAddress._id, ...formData }).unwrap();
      } else {
        await createAddress(formData).unwrap();
      }
      setShowAddressForm(false);
      setEditingAddress(null);
    } catch (err) {
      alert(err?.data?.message || 'Failed to save address');
    }
  };

  const handleStartEditProfile = () => {
    setProfileName(user?.name || '');
    setProfilePhone(user?.phone || '');
    setProfileMsg({ type: '', text: '' });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });
    try {
      const res = await updateProfile({
        name: profileName.trim(),
        phone: profilePhone.trim(),
      }).unwrap();
      if (res?.data?.user) {
        dispatch(updateUser(res.data.user));
      }
      setIsEditingProfile(false);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err?.data?.message || 'Failed to update profile.',
      });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: '', text: '' });
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }
    try {
      await changePassword({ currentPassword, newPassword }).unwrap();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({ type: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setPasswordMsg({
        type: 'error',
        text: err?.data?.message || 'Failed to update password.',
      });
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Remove this saved delivery address?')) return;
    try {
      await deleteAddress(id).unwrap();
    } catch (err) {
      alert(err?.data?.message || 'Failed to delete address');
    }
  };

  const profileTitle =
    user?.role === ROLES.ADMIN
      ? 'Super Admin Account Profile'
      : user?.role === ROLES.SELLER
        ? 'Seller Account Profile'
        : 'Customer Account Profile';

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-2">
      <div className="pb-4 border-b border-forest/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-forest">{profileTitle}</h1>
          <p className="text-xs text-ink-muted mt-1">
            Manage your personal credentials, contact info, and security.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout} className="text-tomato border-tomato/30 hover:bg-tomato/10">
          <LogOut className="w-4 h-4 mr-1.5" />
          Sign Out
        </Button>
      </div>

      <div className="bg-oat-card rounded-lg p-6 tablet:p-8 border border-forest/15 shadow-2xs space-y-6">
        {/* User Identity Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-forest/15">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-md bg-forest text-oat flex items-center justify-center font-bold text-2xl font-display shadow-2xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="text-lg font-bold font-display text-forest">{user?.name || 'Verified User'}</h2>
              <p className="text-xs text-ink-muted">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-forest/10 text-forest border border-forest/20">
                  {user?.role || 'CUSTOMER'}
                </span>
                {user?.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-forest bg-forest/10 px-2 py-0.5 rounded-md border border-forest/20">
                    <ShieldCheck className="w-3 h-3" /> Email Verified
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-[#C88E2D] bg-[#C88E2D]/10 px-2 py-0.5 rounded-md border border-[#C88E2D]/20">
                    Verification Pending
                  </span>
                )}
              </div>
            </div>
          </div>

          {!isEditingProfile && (
            <Button variant="outline" size="sm" onClick={handleStartEditProfile}>
              <Pencil className="w-3.5 h-3.5 mr-1.5" />
              Edit Profile
            </Button>
          )}
        </div>

        {profileMsg.text && (
          <div
            className={`p-3 rounded-md text-xs font-medium border ${
              profileMsg.type === 'success'
                ? 'bg-forest/10 border-forest/20 text-forest'
                : 'bg-tomato/10 border-tomato/20 text-tomato'
            }`}
          >
            {profileMsg.text}
          </div>
        )}

        {isEditingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Enter your full name"
              />
              <Input
                label="Contact Phone"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="e.g. 9876543210"
              />
            </div>
            <div className="flex items-center gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditingProfile(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" loading={isUpdatingProfile}>
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          /* Profile Details Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          <div className="p-4 rounded-md bg-oat/60 border border-forest/15 space-y-1">
            <span className="text-ink-muted flex items-center gap-1.5 font-medium">
              <User className="w-3.5 h-3.5 text-forest" /> Full Name
            </span>
            <p className="text-sm font-bold text-forest">{user?.name || 'N/A'}</p>
          </div>

          <div className="p-4 rounded-md bg-oat/60 border border-forest/15 space-y-1">
            <span className="text-ink-muted flex items-center gap-1.5 font-medium">
              <Mail className="w-3.5 h-3.5 text-forest" /> Email Address
            </span>
            <p className="text-sm font-bold text-forest">{user?.email || 'N/A'}</p>
          </div>

          <div className="p-4 rounded-md bg-oat/60 border border-forest/15 space-y-1">
            <span className="text-ink-muted flex items-center gap-1.5 font-medium">
              <Phone className="w-3.5 h-3.5 text-forest" /> Contact Phone
            </span>
            <p className="text-sm font-bold text-forest">{user?.phone || 'Not provided'}</p>
          </div>

            <div className="p-4 rounded-md bg-oat/60 border border-forest/15 space-y-1">
              <span className="text-ink-muted flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-forest" /> Member Since
              </span>
              <p className="text-sm font-bold text-forest">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active Member'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Change Password Section */}
      <div className="bg-oat-card rounded-lg p-6 tablet:p-8 border border-forest/15 shadow-2xs space-y-5">
        <div className="pb-4 border-b border-forest/15">
          <h3 className="text-base font-bold font-display text-forest flex items-center gap-2">
            <Lock className="w-4 h-4 text-forest" />
            <span>Update Password</span>
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Change your account password to keep your account secure.
          </p>
        </div>

        {passwordMsg.text && (
          <div
            className={`p-3 rounded-md text-xs font-medium border ${
              passwordMsg.type === 'success'
                ? 'bg-forest/10 border-forest/20 text-forest'
                : 'bg-tomato/10 border-tomato/20 text-tomato'
            }`}
          >
            {passwordMsg.text}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Current Password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
            />
            <Input
              label="New Password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters"
            />
            <Input
              label="Confirm Password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" loading={isChangingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </div>

      {/* Saved Delivery Addresses Section */}
      <div className="bg-oat-card rounded-lg p-6 tablet:p-8 border border-forest/15 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-forest/15">
          <div>
            <h3 className="text-base font-bold font-display text-forest flex items-center gap-2">
              <MapPin className="w-4 h-4 text-forest" />
              <span>Saved Delivery Addresses</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Add, edit, or set your default shipping address for faster checkout.
            </p>
          </div>
          {!showAddressForm && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingAddress(null);
                setShowAddressForm(true);
              }}
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add New Address
            </Button>
          )}
        </div>

        {showAddressForm ? (
          <AddressForm
            initialValues={editingAddress}
            onSubmit={handleSaveAddress}
            onCancel={() => {
              setShowAddressForm(false);
              setEditingAddress(null);
            }}
            isLoading={isCreating || isUpdating}
          />
        ) : isLoadingAddresses ? (
          <p className="text-xs text-ink-muted py-4">Loading saved addresses...</p>
        ) : addresses.length === 0 ? (
          <div className="p-6 rounded-md bg-oat/60 border border-dashed border-forest/20 text-center space-y-2">
            <p className="text-xs text-ink-muted">No delivery address saved yet.</p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingAddress(null);
                setShowAddressForm(true);
              }}
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Delivery Address
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className={`p-4 rounded-md border space-y-2 transition-colors ${
                  addr.isDefault
                    ? 'bg-forest/5 border-forest/40'
                    : 'bg-oat/60 border-forest/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-forest/10 text-forest border border-forest/20">
                      {addr.type || 'HOME'}
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest">
                        <CheckCircle2 className="w-3 h-3" /> Default
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddress(addr);
                        setShowAddressForm(true);
                      }}
                      className="p-1.5 rounded hover:bg-forest/10 text-forest cursor-pointer"
                      title="Edit address"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="p-1.5 rounded hover:bg-tomato/10 text-tomato cursor-pointer"
                      title="Delete address"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-forest">{addr.fullName}</p>
                  <p className="text-ink-muted">
                    {addr.apartment ? `${addr.apartment}, ` : ''}
                    {addr.street}
                  </p>
                  <p className="text-ink-muted">
                    {addr.city}, {addr.state} - {addr.postalCode}
                  </p>
                  <p className="text-forest font-medium pt-0.5">Phone: {addr.phone}</p>
                </div>

                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(addr._id)}
                    className="text-[11px] font-semibold text-forest hover:underline pt-1 cursor-pointer"
                  >
                    Set as Default
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <LogoutConfirmDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        redirectToLogin
      />
    </div>
  );
};

export default ProfilePage;
