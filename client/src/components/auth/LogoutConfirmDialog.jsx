import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ConfirmDialog from '../common/ConfirmDialog';
import { logout, selectCurrentUser } from '../../redux/slices/authSlice';
import { ROLES } from '../../constants/roles';

/**
 * Reusable sign-out confirmation dialog for Customer, Seller, and Super Admin
 */
const LogoutConfirmDialog = ({ isOpen, onClose, redirectToLogin = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);

  const getMessageByRole = (role) => {
    if (role === ROLES.ADMIN) {
      return 'Are you sure you want to sign out of the Super Admin console?';
    }
    if (role === ROLES.SELLER) {
      return 'Are you sure you want to sign out of your Seller Portal?';
    }
    return 'Are you sure you want to sign out of your account?';
  };

  const handleConfirm = () => {
    onClose();
    if (redirectToLogin) {
      navigate('/login', { replace: true, state: null });
    }
    dispatch(logout());
  };

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Confirm Sign Out"
      message={getMessageByRole(user?.role)}
      confirmText="Yes, Sign Out"
      cancelText="Cancel"
      isDestructive
    />
  );
};

export default LogoutConfirmDialog;
