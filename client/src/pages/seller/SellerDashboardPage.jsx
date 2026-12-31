import React from 'react';
import { Link } from 'react-router-dom';
import {
  Store,
  ShieldCheck,
  AlertTriangle,
  Clock,
  ExternalLink,
  Settings,
  CreditCard,
  FileText,
  CheckCircle2,
  DollarSign,
  Package,
  ArrowUpRight,
  Boxes,
} from 'lucide-react';
import {
  useGetSellerProfileQuery,
  useGetSellerDashboardStatsQuery,
} from '../../services/sellerApi';
import NotificationBell from '../../components/navigation/NotificationBell';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import Button from '../../components/common/Button';

const SellerDashboardPage = () => {
  const { data: profileData, isLoading: profileLoading } = useGetSellerProfileQuery();
  const { data: statsData, isLoading: statsLoading } = useGetSellerDashboardStatsQuery();

  if (profileLoading || statsLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <DashboardSkeleton />
      </div>
    );
  }

  const seller = profileData?.data?.seller || {};
  const stats = statsData?.data?.stats || {};
  const status = seller.status || 'PENDING';

  const isFssaiSubmitted = Boolean(seller.businessInfo?.fssaiNumber);
  const isPanSubmitted = Boolean(seller.businessInfo?.pan);
  const isBankSubmitted = Boolean(seller.bankInfo?.accountNumber);

  return (
    <div className="space-y-8">
      {/* Header (Matched to Admin Executive Dashboard) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-forest/15">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold font-display text-forest">
              {seller.storeName || 'Vendor Portal'}
            </h1>
            {seller.isVerified ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-forest/10 text-forest border border-forest/20">
                <ShieldCheck className="w-3.5 h-3.5" /> FSSAI Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#C88E2D]/10 text-[#C88E2D] border border-[#C88E2D]/20">
                <Clock className="w-3.5 h-3.5" /> Verification Pending
              </span>
            )}
          </div>
          <p className="text-xs text-ink-muted mt-1">
            Platform Take-Rate: <span className="font-semibold text-forest">{seller.commissionRate || 10}%</span>
            {seller.slug ? (
              <>
                {' '}| Slug: <span className="font-mono text-forest">/sellers/{seller.slug}</span>
              </>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <NotificationBell className="hidden tablet:block" />
          <Link
            to="/seller/settings"
            className="px-3.5 py-1.5 bg-oat-card hover:bg-oat-dark/30 text-forest border border-forest/20 rounded-md text-xs font-semibold transition-colors"
          >
            Settings
          </Link>
          {seller.slug && (
            <Link
              to={`/sellers/${seller.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-oat-card hover:bg-oat-dark/30 text-forest border border-forest/20 rounded-md text-xs font-semibold transition-colors"
            >
              <span>View Public Storefront</span>
              <ExternalLink className="w-3.5 h-3.5 text-ink-subtle" />
            </Link>
          )}
          <Link
            to="/seller/products"
            className="px-3.5 py-1.5 bg-forest hover:bg-forest-muted text-white rounded-md text-xs font-bold transition-colors shadow-2xs"
          >
            Manage Products
          </Link>
        </div>
      </div>

      {/* KPI Cards Row 1 (Matched to Admin Dashboard Card Layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Gross Sales */}
        <div className="bg-oat-card p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Gross Sales</span>
            <div className="w-10 h-10 rounded-md bg-forest/10 text-forest flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-2xl font-bold font-display text-forest">
              ₹{(stats.grossSales ?? stats.totalSales ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <p className="text-[11px] text-ink-muted mt-1">{stats.completedOrders || 0} completed orders</p>
          </div>
        </div>

        {/* Platform Take-Rate */}
        <div className="bg-oat-card p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Platform Take-Rate</span>
            <div className="w-10 h-10 rounded-md bg-[#C88E2D]/10 text-[#C88E2D] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-2xl font-bold font-display text-[#C88E2D]">{seller.commissionRate || 10}%</h2>
            <p className="text-[11px] text-ink-muted mt-1">Admin configured rate</p>
          </div>
        </div>

        {/* Active Products */}
        <div className="bg-oat-card p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Active Products</span>
            <div className="w-10 h-10 rounded-md bg-forest/10 text-forest flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-2xl font-bold font-display text-forest">{stats.activeProducts || 0}</h2>
            <p className="text-[11px] text-forest font-medium mt-1">
              {status === 'APPROVED'
                ? `${stats.totalProducts ?? stats.activeProducts ?? 0} total listed (${stats.pendingProducts || 0} pending)`
                : 'Gated until approved'}
            </p>
          </div>
        </div>

        {/* Available Balance */}
        <div className="bg-oat-card p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">Available Balance</span>
            <div className="w-10 h-10 rounded-md bg-forest/10 text-forest flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-2xl font-bold font-display text-forest">
              ₹{(stats.availableBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <p className="text-[11px] text-ink-muted mt-1">Direct bank transfer</p>
          </div>
        </div>
      </div>

      {/* Store Operations & Action Center (Matched to Admin Moderation & Action Center) */}
      <div>
        <h3 className="text-sm font-bold font-display text-forest mb-3">Orchard Operations & Action Center</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/seller/products"
            className="bg-oat-card p-4 rounded-lg border border-forest/15 hover:border-forest/40 transition-all shadow-2xs group"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-ink-muted">Fruit Listings</span>
              <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-oat text-forest">
                {status === 'APPROVED' ? `${stats.activeProducts || 0} Active` : 'Pending'}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-2 group-hover:text-forest flex items-center gap-1 font-semibold">
              <span>Add &amp; edit fruit batches</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </p>
          </Link>

          <Link
            to="/seller/orders"
            className="bg-oat-card p-4 rounded-lg border border-forest/15 hover:border-forest/40 transition-all shadow-2xs group"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-ink-muted">Vendor Orders</span>
              <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-oat text-forest">
                {stats.pendingOrders || 0} Active
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-2 group-hover:text-forest flex items-center gap-1 font-semibold">
              <span>Fulfill &amp; ship batches</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </p>
          </Link>

          <Link
            to="/seller/inventory"
            className="bg-oat-card p-4 rounded-lg border border-forest/15 hover:border-forest/40 transition-all shadow-2xs group"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-ink-muted">Variant Stock</span>
              <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-oat text-forest">
                <Boxes className="w-3.5 h-3.5 inline" />
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-2 group-hover:text-forest flex items-center gap-1 font-semibold">
              <span>Inspect 100g–1kg stock</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </p>
          </Link>

          <Link
            to="/seller/payouts"
            className="bg-oat-card p-4 rounded-lg border border-forest/15 hover:border-forest/40 transition-all shadow-2xs group"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-ink-muted">Payout Settlements</span>
              <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-oat text-forest">
                {isBankSubmitted ? 'Ready' : 'Setup'}
              </span>
            </div>
            <p className="text-xs text-ink-muted mt-2 group-hover:text-forest flex items-center gap-1 font-semibold">
              <span>Track bank disbursements</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </p>
          </Link>
        </div>
      </div>

      {/* Verification Status Alerts */}
      {status === 'PENDING' && (
        <div className="p-6 rounded-lg bg-oat-card border border-forest/15 text-ink shadow-2xs space-y-4">
          <div className="flex items-start gap-3">
            <Clock className="w-6 h-6 text-[#C88E2D] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-display text-forest">
                Seller Verification In Progress (Status: PENDING)
              </h3>
              <p className="text-xs text-ink-muted leading-relaxed max-w-3xl">
                Your application has been received. In accordance with marketplace food safety policy, an administrator must review your 14-digit FSSAI registration, business PAN, and bank details before you can publish or sell dehydrated fruits.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-forest/15 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-forest" />
              <span className="font-medium text-forest">1. Store Name &amp; Account</span>
            </div>
            <div className="flex items-center gap-2">
              {isFssaiSubmitted && isPanSubmitted ? (
                <CheckCircle2 className="w-4 h-4 text-forest" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#C88E2D]" />
              )}
              <span className="font-medium text-forest">
                2. FSSAI &amp; PAN {isFssaiSubmitted ? '(Submitted)' : '(Required in Settings)'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {isBankSubmitted ? (
                <CheckCircle2 className="w-4 h-4 text-forest" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#C88E2D]" />
              )}
              <span className="font-medium text-forest">
                3. Payout Bank Details {isBankSubmitted ? '(Submitted)' : '(Required in Settings)'}
              </span>
            </div>
          </div>

          {(!isFssaiSubmitted || !isBankSubmitted) && (
            <div className="pt-2">
              <Link to="/seller/settings">
                <Button size="sm" variant="accent" className="font-semibold">
                  Complete Verification Details
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {status === 'APPROVED' && (
        <div className="p-5 rounded-lg bg-oat-card border border-forest/15 text-forest shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-forest shrink-0" />
            <div>
              <h3 className="text-sm font-bold font-display text-forest">
                Verified Fruit Vendor (Status: APPROVED)
              </h3>
              <p className="text-xs text-ink-muted">
                Your store is fully verified and authorized. You have permission to publish dehydrated fruit listings and accept customer orders.
              </p>
            </div>
          </div>
          <Link to="/seller/products" className="shrink-0">
            <Button size="sm" variant="primary">
              Manage Products
            </Button>
          </Link>
        </div>
      )}

      {status === 'REJECTED' && (
        <div className="p-6 rounded-lg bg-tomato/10 border border-tomato/20 text-tomato shadow-2xs space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-tomato shrink-0" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold font-display text-tomato">
                Seller Verification Rejected (Status: REJECTED)
              </h3>
              <p className="text-xs text-tomato/90">
                Reason: {seller.rejectionReason || 'FSSAI credentials or business information could not be verified.'}
              </p>
            </div>
          </div>
          <div className="pt-2">
            <Link to="/seller/settings">
              <Button size="sm" variant="danger">
                Update Information &amp; Re-submit
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Row 2: Setup & Compliance Cards (Matched to Admin 2-Column Feed Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-oat-card rounded-lg border border-forest/15 shadow-2xs p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center pb-3 border-b border-forest/15">
              <h3 className="font-bold font-display text-sm text-forest flex items-center gap-2">
                <Store className="w-4 h-4 text-forest" />
                <span>Store Profile &amp; Branding</span>
              </h3>
              <Link to="/seller/store-profile" className="text-xs text-forest hover:underline font-semibold">
                Edit Store Profile
              </Link>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed mt-3">
              Customize your banner, logo, and orchard story. Highlight drying methods (solar, air dehydrator, no sulfur, zero added sugar) to appeal to health-conscious buyers.
            </p>
          </div>
          <Link to="/seller/store-profile">
            <Button size="sm" variant="outline" className="w-full">
              Edit Store Profile
            </Button>
          </Link>
        </div>

        <div className="bg-oat-card rounded-lg border border-forest/15 shadow-2xs p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center pb-3 border-b border-forest/15">
              <h3 className="font-bold font-display text-sm text-forest flex items-center gap-2">
                <Settings className="w-4 h-4 text-forest" />
                <span>Verification &amp; Bank Setup</span>
              </h3>
              <Link to="/seller/settings" className="text-xs text-forest hover:underline font-semibold">
                Manage Settings
              </Link>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed mt-3">
              Keep your 14-digit FSSAI license, business PAN, GSTIN, and payout bank details up to date to guarantee automatic payout settlements upon order completion.
            </p>
          </div>
          <Link to="/seller/settings">
            <Button size="sm" variant="outline" className="w-full">
              Manage Verification &amp; Payout Details
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboardPage;
