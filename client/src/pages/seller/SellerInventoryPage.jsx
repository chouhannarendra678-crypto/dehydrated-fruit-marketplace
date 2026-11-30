import React, { useState, useMemo } from 'react';
import {
  Boxes,
  Search,
  AlertTriangle,
  CheckCircle2,
  PackageX,
  Layers,
  ArrowRight,
  TrendingDown,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';
import { useGetSellerProductsQuery } from '../../services/productApi';

const FALLBACK_IMAGE = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="%23E0D4BE"/><circle cx="200" cy="115" r="48" fill="%231D4A35" opacity="0.15"/><path d="M185 95 C185 85, 215 85, 215 95 C225 110, 220 135, 200 145 C180 135, 175 110, 185 95 Z" fill="%231D4A35" opacity="0.65"/><text x="200" y="195" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="bold" fill="%231D4A35" text-anchor="middle">Sun-Dried Natural Fruit</text></svg>`;

const SellerInventoryPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('ALL'); // 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'

  const { data, isLoading, refetch, isFetching } = useGetSellerProductsQuery();
  const products = data?.data?.products || [];

  // Flatten all product variants into individual inventory items
  const inventoryItems = useMemo(() => {
    const list = [];
    products.forEach((product) => {
      const thumbnail = product.images?.[0]?.url || FALLBACK_IMAGE;
      const variants = product.variants && product.variants.length > 0
        ? product.variants
        : [
            {
              _id: 'default',
              weight: '100g',
              price: product.minPrice || 0,
              stock: product.totalStock || 0,
              SKU: 'DF-DEFAULT',
            },
          ];

      variants.forEach((v) => {
        list.push({
          productId: product._id,
          productName: product.name,
          productSlug: product.slug,
          categoryName: product.category?.name || 'General',
          productStatus: product.status,
          thumbnail,
          variantId: v._id,
          weight: v.weight,
          price: v.price,
          stock: Number(v.stock) || 0,
          sku: v.SKU || v.sku || 'N/A',
        });
      });
    });
    return list;
  }, [products]);

  // Inventory stats
  const stats = useMemo(() => {
    let totalUnits = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    inventoryItems.forEach((item) => {
      totalUnits += item.stock;
      if (item.stock === 0) {
        outOfStockCount += 1;
      } else if (item.stock <= 10) {
        lowStockCount += 1;
      }
    });

    return {
      totalProducts: products.length,
      totalVariants: inventoryItems.length,
      totalUnits,
      lowStockCount,
      outOfStockCount,
    };
  }, [products, inventoryItems]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return inventoryItems.filter((item) => {
      // Search check
      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        item.productName.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.weight.toLowerCase().includes(query);

      if (!matchesSearch) return false;

      // Stock status filter
      if (stockFilter === 'IN_STOCK') return item.stock > 10;
      if (stockFilter === 'LOW_STOCK') return item.stock > 0 && item.stock <= 10;
      if (stockFilter === 'OUT_OF_STOCK') return item.stock === 0;

      return true;
    });
  }, [inventoryItems, searchTerm, stockFilter]);

  if (isLoading) {
    return <Loader message="Loading orchard inventory &amp; variant batches..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-forest/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-forest">Inventory Management</h1>
          <p className="text-xs text-ink-muted mt-1">
            Real-time stock levels across all weight variants (100g, 250g, 500g, 1kg) for your orchard products.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-forest/20 text-xs font-semibold text-forest bg-oat-card hover:bg-forest hover:text-white transition-colors"
            title="Refresh inventory"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
          <Link to="/seller/products">
            <Button size="sm" variant="primary" className="gap-1.5 text-xs">
              <span>Manage Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Products */}
        <div className="bg-oat-card p-4 sm:p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Products
            </span>
            <span className="p-1.5 bg-forest/10 text-forest rounded-md">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold font-display text-forest mt-2">
            {stats.totalProducts}
          </p>
          <p className="text-[10px] text-ink-subtle mt-0.5">
            {stats.totalVariants} total batch variants
          </p>
        </div>

        {/* Total Units */}
        <div className="bg-oat-card p-4 sm:p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-ink-muted">
              In-Stock Units
            </span>
            <span className="p-1.5 bg-forest/10 text-forest rounded-md">
              <Boxes className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold font-display text-forest mt-2">
            {stats.totalUnits.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-ink-subtle mt-0.5">
            Across all pouch weights
          </p>
        </div>

        {/* Low Stock (< 10) */}
        <div className="bg-oat-card p-4 sm:p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#C88E2D]">
              Low Stock (&le;10)
            </span>
            <span className="p-1.5 bg-[#C88E2D]/10 text-[#C88E2D] rounded-md">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold font-display text-[#C88E2D] mt-2">
            {stats.lowStockCount}
          </p>
          <p className="text-[10px] text-ink-subtle mt-0.5">
            Reorder/re-pack recommended
          </p>
        </div>

        {/* Out of Stock (0) */}
        <div className="bg-oat-card p-4 sm:p-5 rounded-lg border border-forest/15 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-tomato">
              Depleted Stock
            </span>
            <span className="p-1.5 bg-tomato/10 text-tomato rounded-md">
              <PackageX className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-bold font-display text-tomato mt-2">
            {stats.outOfStockCount}
          </p>
          <p className="text-[10px] text-ink-subtle mt-0.5">
            Cannot be purchased by buyers
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-oat-card p-3 rounded-lg border border-forest/15 shadow-2xs">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-forest/60 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search variant by name, weight, SKU..."
            className="w-full pl-8 pr-3 py-1.5 rounded-md border border-forest/20 text-xs bg-oat-light/80 text-ink focus:outline-none focus:ring-1 focus:ring-forest"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Variants' },
            { id: 'IN_STOCK', label: 'Healthy Stock (>10)' },
            { id: 'LOW_STOCK', label: 'Low Stock (1-10)' },
            { id: 'OUT_OF_STOCK', label: 'Out of Stock (0)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStockFilter(tab.id)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                stockFilter === tab.id
                  ? 'bg-forest text-white shadow-2xs'
                  : 'bg-oat-light/60 text-forest hover:bg-forest/10 border border-forest/15'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title="No Inventory Items Found"
          description={
            searchTerm
              ? `No variants match "${searchTerm}". Try resetting your search filter.`
              : 'Add products and package variants in the Products tab to begin tracking warehouse inventory.'
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-forest/15 bg-oat-card shadow-2xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-oat border-b border-forest/15 text-forest font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Dehydrated Fruit &amp; Batch</th>
                <th className="py-3 px-4">Variant Weight</th>
                <th className="py-3 px-4">SKU Identifier</th>
                <th className="py-3 px-4">Price (₹)</th>
                <th className="py-3 px-4">Units in Stock</th>
                <th className="py-3 px-4">Stock Health</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {filteredItems.map((item) => {
                const isOutOfStock = item.stock === 0;
                const isLowStock = item.stock > 0 && item.stock <= 10;

                return (
                  <tr key={`${item.productId}-${item.variantId}`} className="hover:bg-oat/40 transition-colors">
                    {/* Fruit details */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-md overflow-hidden bg-oat shrink-0 border border-forest/15">
                          <img
                            src={item.thumbnail}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            to={`/products/${item.productSlug}`}
                            target="_blank"
                            className="font-bold text-forest hover:underline truncate block"
                          >
                            {item.productName}
                          </Link>
                          <span className="text-[10px] text-ink-muted block">
                            Category: {item.categoryName}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Weight */}
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded-sm bg-oat text-forest font-semibold text-[11px] border border-forest/15">
                        {item.weight}
                      </span>
                    </td>

                    {/* SKU */}
                    <td className="py-3 px-4 font-mono text-[11px] text-ink-muted">
                      {item.sku}
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4 font-bold font-display text-forest">
                      ₹{item.price?.toLocaleString('en-IN')}
                    </td>

                    {/* Stock Units */}
                    <td className="py-3 px-4">
                      <span
                        className={`font-bold font-mono text-xs ${
                          isOutOfStock
                            ? 'text-tomato'
                            : isLowStock
                            ? 'text-[#C88E2D]'
                            : 'text-forest'
                        }`}
                      >
                        {item.stock} {item.stock === 1 ? 'pack' : 'packs'}
                      </span>
                    </td>

                    {/* Stock Status Badge */}
                    <td className="py-3 px-4">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-tomato/10 text-tomato border border-tomato/20">
                          <AlertTriangle className="w-3 h-3" />
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#C88E2D]/10 text-[#C88E2D] border border-[#C88E2D]/20">
                          <TrendingDown className="w-3 h-3" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-forest/10 text-forest border border-forest/20">
                          <CheckCircle2 className="w-3 h-3" />
                          In Stock
                        </span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      <Link
                        to="/seller/products"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest hover:text-forest-dark hover:underline"
                      >
                        <span>Edit Product</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SellerInventoryPage;
