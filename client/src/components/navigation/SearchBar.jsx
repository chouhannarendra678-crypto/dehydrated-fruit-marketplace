import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, Store, ArrowUpRight, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGetPublicProductsQuery } from '../../services/productApi';
import { useGetPublicSellersQuery } from '../../services/sellerApi';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const HighlightMatch = ({ text = '', query = '' }) => {
  const trimmed = query.trim();
  if (!trimmed || !text) return <>{text}</>;

  const regex = new RegExp(`(${escapeRegex(trimmed)})`, 'ig');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-transparent font-semibold text-forest underline decoration-forest/30 underline-offset-2"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
};

const SearchBar = ({ className = '', placeholder = 'Search fruits, brands & more' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const urlSearch = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('search') || '';
  }, [location.search]);

  const [searchTerm, setSearchTerm] = useState(urlSearch);
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Sync input value when URL search param changes externally (e.g. Clear Search)
  useEffect(() => {
    setSearchTerm(urlSearch);
  }, [urlSearch]);

  // Debounce typed query for live suggestions
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setDebouncedTerm('');
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedTerm(trimmed);
    }, 220);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Close dropdown on route change
  useEffect(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, [location.pathname, location.search]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmedInput = searchTerm.trim();
  const shouldFetch = isOpen && debouncedTerm.length >= 1;

  const {
    data: prodData,
    isFetching: productsFetching,
    isError: productsError,
  } = useGetPublicProductsQuery(
    { search: debouncedTerm, limit: 5 },
    { skip: !shouldFetch }
  );

  const {
    data: sellersData,
    isFetching: sellersFetching,
    isError: sellersError,
  } = useGetPublicSellersQuery(
    { search: debouncedTerm, limit: 4 },
    { skip: !shouldFetch }
  );

  const products = prodData?.data?.products || [];
  const sellers = sellersData?.data?.sellers || [];
  const isWaitingDebounce = trimmedInput.length >= 1 && trimmedInput !== debouncedTerm;
  const isLoading = shouldFetch && (productsFetching || sellersFetching);
  const hasError = shouldFetch && productsError && sellersError;

  // Build flat keyboard-navigable list of suggestions
  const suggestionItems = useMemo(() => {
    const items = [];
    sellers.forEach((s) => {
      items.push({ type: 'brand', id: s._id, path: `/sellers/${s.slug}`, item: s });
    });
    products.forEach((p) => {
      items.push({ type: 'product', id: p._id, path: `/products/${p.slug}`, item: p });
    });
    if (trimmedInput) {
      items.push({
        type: 'all',
        id: 'search-all',
        path: `/explore?search=${encodeURIComponent(trimmedInput)}`,
      });
    }
    return items;
  }, [sellers, products, trimmedInput]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedTerm, sellers.length, products.length]);

  const handleNavigate = (path) => {
    setIsOpen(false);
    setActiveIndex(-1);
    navigate(path);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeIndex >= 0 && suggestionItems[activeIndex]) {
      handleNavigate(suggestionItems[activeIndex].path);
      return;
    }
    if (trimmedInput) {
      handleNavigate(`/explore?search=${encodeURIComponent(trimmedInput)}`);
    } else if (location.pathname === '/explore' && urlSearch) {
      handleNavigate('/explore');
    }
  };

  const handleClear = () => {
    setSearchTerm('');
    setDebouncedTerm('');
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen || suggestionItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestionItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestionItems.length - 1 : prev - 1));
    }
  };

  const showDropdown = isOpen && trimmedInput.length >= 1;
  let runningIndex = -1;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSearch} className="relative w-full" role="search">
        <div className="relative group">
          <button
            type="submit"
            aria-label="Submit search"
            className="absolute inset-y-0 left-0 pl-3.5 pr-1 flex items-center text-forest/50 hover:text-forest group-focus-within:text-forest transition-colors duration-200 ease-out motion-reduce:transition-none cursor-pointer focus:outline-none"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.65} />
          </button>

          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (searchTerm.trim().length >= 1) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Search fruits, brands and more"
            aria-expanded={showDropdown}
            aria-autocomplete="list"
            autoComplete="off"
            className={`w-full h-9 pl-10 ${
              searchTerm ? 'pr-8' : 'pr-3.5'
            } bg-oat-light/65 hover:bg-oat-light/95 focus:bg-oat-card border border-forest/[0.12] hover:border-forest/[0.22] focus:border-forest rounded-[11px] text-[13px] tablet:text-[13.5px] text-ink placeholder:text-ink-subtle/85 focus:placeholder:text-ink-muted/80 focus:outline-none focus:ring-2 focus:ring-forest/[0.08] transition-[background-color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none`}
          />

          {searchTerm && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search text"
              className="absolute inset-y-0 right-0 pr-2.5 pl-1 flex items-center text-ink-subtle hover:text-forest transition-colors duration-150 cursor-pointer focus:outline-none"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      </form>

      {/* Live Autocomplete Dropdown Modal */}
      {showDropdown && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 top-[calc(100%+8px)] w-full tablet:w-[360px] bg-oat-card border border-forest/15 rounded-2xl shadow-elevated z-50 overflow-hidden"
        >
          <div className="max-h-[65vh] sm:max-h-[400px] overflow-y-auto divide-y divide-forest/[0.07]">
            {(isWaitingDebounce || isLoading) && sellers.length === 0 && products.length === 0 ? (
              <div className="px-4 py-6 flex items-center justify-center gap-2 text-xs text-ink-muted">
                <Loader2 className="w-4 h-4 animate-spin text-forest" />
                <span>Searching fruits &amp; brands...</span>
              </div>
            ) : hasError ? (
              <div className="px-4 py-5 text-center space-y-1">
                <p className="text-xs font-medium text-ink-muted">
                  Could not load live suggestions right now.
                </p>
                <p className="text-[11px] text-ink-subtle">
                  Press Enter to view search results on Explore.
                </p>
              </div>
            ) : sellers.length === 0 && products.length === 0 ? (
              <div className="px-4 py-6 text-center space-y-1.5">
                <p className="text-xs font-medium text-ink">
                  No matching fruits or brands for <span className="text-forest font-semibold">"{trimmedInput}"</span>
                </p>
                <p className="text-[11px] text-ink-subtle">
                  Try another fruit name, ingredient, or orchard brand.
                </p>
              </div>
            ) : (
              <>
                {/* Matching Brands */}
                {sellers.length > 0 && (
                  <div className="py-1.5">
                    <div className="px-3.5 pt-1.5 pb-1 flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                        Brands
                      </span>
                      {isLoading && <Loader2 className="w-3 h-3 animate-spin text-forest/60" />}
                    </div>
                    {sellers.map((seller) => {
                      runningIndex += 1;
                      const isActive = activeIndex === runningIndex;
                      const path = `/sellers/${seller.slug}`;
                      return (
                        <button
                          key={seller._id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => handleNavigate(path)}
                          className={`w-full px-3.5 py-2 flex items-center justify-between gap-3 text-left transition-colors duration-150 cursor-pointer ${
                            isActive ? 'bg-forest/[0.08]' : 'hover:bg-forest/[0.05]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-forest text-oat flex items-center justify-center text-xs font-display font-bold shrink-0 overflow-hidden border border-forest/15">
                              {seller.logo?.url ? (
                                <img
                                  src={seller.logo.url}
                                  alt={seller.storeName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                seller.storeName?.charAt(0) || <Store className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] text-ink truncate leading-tight">
                                <HighlightMatch text={seller.storeName} query={trimmedInput} />
                              </p>
                              <p className="text-[11px] text-ink-subtle truncate mt-0.5">
                                {seller.businessAddress?.city
                                  ? `${seller.businessAddress.city}${
                                      seller.businessAddress.state ? `, ${seller.businessAddress.state}` : ''
                                    }`
                                  : 'Verified Orchard Brand'}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-forest/40 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Matching Fruits / Products */}
                {products.length > 0 && (
                  <div className="py-1.5">
                    <div className="px-3.5 pt-1.5 pb-1 flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                        Fruits &amp; Items
                      </span>
                      {sellers.length === 0 && isLoading && (
                        <Loader2 className="w-3 h-3 animate-spin text-forest/60" />
                      )}
                    </div>
                    {products.map((product) => {
                      runningIndex += 1;
                      const isActive = activeIndex === runningIndex;
                      const path = `/products/${product.slug}`;
                      const thumb = product.images?.[0]?.url;
                      return (
                        <button
                          key={product._id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => handleNavigate(path)}
                          className={`w-full px-3.5 py-2 flex items-center justify-between gap-3 text-left transition-colors duration-150 cursor-pointer ${
                            isActive ? 'bg-forest/[0.08]' : 'hover:bg-forest/[0.05]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-oat-dark/40 border border-forest/10 flex items-center justify-center shrink-0 overflow-hidden">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Sparkles className="w-4 h-4 text-forest/50" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] text-ink truncate leading-tight">
                                <HighlightMatch text={product.name} query={trimmedInput} />
                              </p>
                              <p className="text-[11px] text-ink-subtle truncate mt-0.5">
                                {product.seller?.storeName || 'Certified Orchard'}
                                {product.minPrice > 0 ? ` · ₹${product.minPrice}` : ''}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-forest/40 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer: View all matching results */}
          <button
            type="button"
            role="option"
            aria-selected={
              suggestionItems.length > 0 && activeIndex === suggestionItems.length - 1
            }
            onClick={() =>
              handleNavigate(`/explore?search=${encodeURIComponent(trimmedInput)}`)
            }
            className={`w-full px-3.5 py-2.5 border-t border-forest/10 bg-oat-light/70 hover:bg-oat-light flex items-center justify-between text-xs font-medium text-forest transition-colors duration-150 cursor-pointer ${
              suggestionItems.length > 0 && activeIndex === suggestionItems.length - 1
                ? 'bg-forest/[0.08]'
                : ''
            }`}
          >
            <span className="truncate">
              View all results for <span className="font-semibold">"{trimmedInput}"</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-forest shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
