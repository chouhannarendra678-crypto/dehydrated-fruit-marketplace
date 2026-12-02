export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  SELLER: 'SELLER',
  ADMIN: 'ADMIN',
};

export const SELLER_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
};

export const getDefaultRouteForRole = (role) => {
  if (role === ROLES.ADMIN) return '/admin/dashboard';
  if (role === ROLES.SELLER) return '/seller/dashboard';
  return '/';
};

export const getSafePostLoginRoute = (role, fromPathname) => {
  const fallback = getDefaultRouteForRole(role);
  if (!fromPathname || typeof fromPathname !== 'string') {
    return fallback;
  }

  if (role === ROLES.ADMIN) {
    return fromPathname.startsWith('/admin') ? fromPathname : fallback;
  }

  if (role === ROLES.SELLER) {
    return fromPathname.startsWith('/seller') ? fromPathname : fallback;
  }

  if (role === ROLES.CUSTOMER) {
    const blockedPrefixes = ['/admin', '/seller', '/login', '/register'];
    const isBlocked = blockedPrefixes.some((prefix) => fromPathname.startsWith(prefix));
    return isBlocked ? fallback : fromPathname;
  }

  return fallback;
};

