import React, { useEffect, useState, useMemo } from 'react';
import { Tag, Trash2, Sparkles, Clock } from 'lucide-react';
import OfferCountdown from '../../components/common/OfferCountdown';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const apiRequest = async (path, options = {}) => {
  const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
};

const DURATION_PRESETS = [
  { label: '2 Hours', hours: 2 },
  { label: '6 Hours', hours: 6 },
  { label: '12 Hours', hours: 12 },
  { label: '24 Hours', hours: 24 },
  { label: '48 Hours', hours: 48 },
  { label: '7 Days', hours: 168 },
];

const isOfferActive = (offer) => {
  if (!offer || !offer.discountPercent || offer.discountPercent <= 0 || !offer.endAt) return false;
  const now = Date.now();
  const start = offer.startAt ? new Date(offer.startAt).getTime() : 0;
  const end = new Date(offer.endAt).getTime();
  return start <= now && end > now;
};

const SellerOffersPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [selectedProductId, setSelectedProductId] = useState('');
  const [title, setTitle] = useState('');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [durationMode, setDurationMode] = useState('preset'); // 'preset' | 'custom'
  const [durationHours, setDurationHours] = useState(24);
  const [customEndAt, setCustomEndAt] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await apiRequest('/products/seller/my-products');
      const list = data?.data?.products || data?.products || [];
      setProducts(list);
      if (list.length > 0 && !selectedProductId) {
        setSelectedProductId(list[0]._id);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to load your products' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const activeOfferProducts = useMemo(
    () => products.filter((p) => isOfferActive(p.offer)),
    [products]
  );

  const handleApplyOffer = async (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      setFeedback({ type: 'error', text: 'Please select a product' });
      return;
    }

    const discount = Number(discountPercent);
    if (!discount || discount <= 0 || discount > 90) {
      setFeedback({ type: 'error', text: 'Discount must be between 1% and 90%' });
      return;
    }

    const payload = {
      title: title.trim(),
      discountPercent: discount,
    };

    if (durationMode === 'custom') {
      if (!customEndAt) {
        setFeedback({ type: 'error', text: 'Please select an end date and time' });
        return;
      }
      payload.endAt = new Date(customEndAt).toISOString();
    } else {
      payload.durationHours = Number(durationHours);
    }

    try {
      setSubmitting(true);
      await apiRequest(`/products/${selectedProductId}/offer`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setFeedback({ type: 'success', text: 'Offer applied! It is now live on your product.' });
      setTitle('');
      await fetchProducts();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to apply offer' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveOffer = async (productId) => {
    try {
      await apiRequest(`/products/${productId}/offer`, { method: 'DELETE' });
      setFeedback({ type: 'success', text: 'Offer removed' });
      await fetchProducts();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to remove offer' });
    }
  };

  const previewDiscount = Number(discountPercent) || 0;
  const basePrice = selectedProduct?.minPrice || 0;
  const previewPrice =
    previewDiscount > 0 && previewDiscount <= 90
      ? Math.max(1, Math.round(basePrice * (1 - previewDiscount / 100)))
      : basePrice;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold font-display text-forest flex items-center gap-2">
          <Tag className="w-6 h-6 text-forest" />
          Product Offers &amp; Flash Deals
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Select any of your available products to launch a limited-time offer with a live countdown timer.
        </p>
      </div>

      {feedback.text && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border ${
            feedback.type === 'error'
              ? 'bg-tomato/10 text-tomato border-tomato/20'
              : 'bg-forest/10 text-forest border-forest/20'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Add / Update Offer Form */}
      <form
        onSubmit={handleApplyOffer}
        className="bg-oat-card rounded-2xl border border-forest/15 p-6 shadow-2xs space-y-5"
      >
        <h2 className="text-lg font-semibold font-display text-forest flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#C88E2D]" />
          Create or Update Offer
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-pulse">
            <div className="md:col-span-2 space-y-2">
              <div className="h-4 w-28 bg-forest/10 rounded-md" />
              <div className="h-10 w-full bg-forest/10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-36 bg-forest/10 rounded-md" />
              <div className="h-10 w-full bg-forest/10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-32 bg-forest/10 rounded-md" />
              <div className="h-10 w-full bg-forest/10 rounded-xl" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <div className="h-4 w-28 bg-forest/10 rounded-md" />
              <div className="flex flex-wrap gap-2">
                <div className="h-8 w-20 bg-forest/10 rounded-xl" />
                <div className="h-8 w-20 bg-forest/10 rounded-xl" />
                <div className="h-8 w-20 bg-forest/10 rounded-xl" />
                <div className="h-8 w-20 bg-forest/10 rounded-xl" />
              </div>
            </div>
            <div className="md:col-span-2 pt-2">
              <div className="h-10 w-40 bg-forest/15 rounded-xl" />
            </div>
          </div>
        ) : products.length === 0 ? (
          <p className="text-sm text-ink-muted">
            You don&apos;t have any products yet. Add a product first to create an offer.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Choose Product */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1.5">
                Choose Product *
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full rounded-xl bg-oat/50 border border-forest/20 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-forest"
                required
              >
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} — ₹{p.minPrice} {isOfferActive(p.offer) ? `(${p.offer.discountPercent}% OFF Active)` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Discount % */}
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Discount Percentage (%) *
              </label>
              <input
                type="number"
                min="1"
                max="90"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                placeholder="e.g. 20"
                className="w-full rounded-xl bg-oat/50 border border-forest/20 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-forest"
                required
              />
              {selectedProduct && basePrice > 0 && (
                <p className="text-xs text-ink-muted mt-1.5">
                  Price preview: <span className="line-through">₹{basePrice}</span>{' '}
                  <span className="font-bold text-forest">₹{previewPrice}</span>
                </p>
              )}
            </div>

            {/* Offer Title */}
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">
                Offer Label (Optional)
              </label>
              <input
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Flash Sale, Weekend Special"
                className="w-full rounded-xl bg-oat/50 border border-forest/20 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-forest"
              />
            </div>

            {/* Duration */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-ink">
                  Offer Duration *
                </label>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setDurationMode('preset')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition ${
                      durationMode === 'preset'
                        ? 'bg-forest text-white'
                        : 'bg-oat text-ink-muted hover:text-ink'
                    }`}
                  >
                    Quick Duration
                  </button>
                  <button
                    type="button"
                    onClick={() => setDurationMode('custom')}
                    className={`px-2.5 py-1 rounded-lg font-medium transition ${
                      durationMode === 'custom'
                        ? 'bg-forest text-white'
                        : 'bg-oat text-ink-muted hover:text-ink'
                    }`}
                  >
                    Custom End Time
                  </button>
                </div>
              </div>

              {durationMode === 'preset' ? (
                <div className="flex flex-wrap gap-2">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset.hours}
                      type="button"
                      onClick={() => setDurationHours(preset.hours)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                        durationHours === preset.hours
                          ? 'bg-forest/10 border-forest text-forest'
                          : 'bg-oat/40 border-forest/15 text-ink-muted hover:text-ink hover:bg-oat'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type="datetime-local"
                  value={customEndAt}
                  onChange={(e) => setCustomEndAt(e.target.value)}
                  className="w-full md:w-72 rounded-xl bg-oat/50 border border-forest/20 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-forest"
                  required
                />
              )}
            </div>

            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 bg-forest hover:bg-forest-dark text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition disabled:opacity-50 cursor-pointer"
              >
                <Clock className="w-4 h-4" />
                {submitting ? 'Applying Offer...' : 'Launch Live Offer'}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Active Offers List */}
      <div className="bg-oat-card rounded-2xl border border-forest/15 p-6 shadow-2xs space-y-4">
        <h2 className="text-lg font-semibold font-display text-forest">
          Active Offers ({activeOfferProducts.length})
        </h2>

        {activeOfferProducts.length === 0 ? (
          <p className="text-sm text-ink-muted">
            No active offers running right now. Select a product above to launch one!
          </p>
        ) : (
          <div className="divide-y divide-forest/10">
            {activeOfferProducts.map((p) => {
              const discounted = Math.max(
                1,
                Math.round(p.minPrice * (1 - p.offer.discountPercent / 100))
              );
              return (
                <div
                  key={p._id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    {p.images?.[0]?.url && (
                      <img
                        src={p.images[0].url}
                        alt={p.name}
                        className="w-12 h-12 rounded-xl object-cover border border-forest/15"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-ink text-sm">{p.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-xs">
                        <span className="bg-tomato/10 text-tomato font-bold px-2 py-0.5 rounded-md">
                          {p.offer.discountPercent}% OFF
                        </span>
                        {p.offer.title && (
                          <span className="text-ink-muted font-medium">{p.offer.title}</span>
                        )}
                        <span className="text-ink-muted line-through">₹{p.minPrice}</span>
                        <span className="text-forest font-bold">₹{discounted}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <OfferCountdown endAt={p.offer.endAt} onExpire={fetchProducts} />
                    <button
                      type="button"
                      onClick={() => handleRemoveOffer(p._id)}
                      className="p-2 text-ink-muted hover:text-tomato hover:bg-tomato/10 rounded-lg transition cursor-pointer"
                      title="Remove Offer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerOffersPage;
