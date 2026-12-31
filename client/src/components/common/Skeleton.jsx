import React from 'react';

/**
 * Base Skeleton block with subtle pulse animation.
 */
export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-forest/20 ${className}`}
      aria-hidden="true"
    />
  );
}

/**
 * Simple, lightweight ProductCard placeholder.
 */
export function ProductCardSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-3/4" />
        <Skeleton className="h-3.5 w-1/2" />
      </div>
    </div>
  );
}

/**
 * Grid of simple ProductCardSkeletons.
 */
export function ProductGridSkeleton({
  count = 8,
  className = 'w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6',
}) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

/**
 * Horizontal single-row skeleton for carousel/marquee tracks.
 */
export function ProductRowSkeleton({ count = 5 }) {
  return (
    <div className="flex gap-3 sm:gap-4 overflow-hidden py-1.5">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="w-[220px] sm:w-[250px] shrink-0">
          <ProductCardSkeleton />
        </div>
      ))}
    </div>
  );
}

/**
 * Simple placeholder for Seller / Brand items.
 */
export function SellerCardSkeleton({ count = 3 }) {
  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="space-y-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-3 w-full" />
        </div>
      ))}
    </div>
  );
}

/**
 * Simple placeholder for Detail pages.
 */
export function DetailsSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Skeleton className="aspect-square w-full rounded-2xl" />
        <div className="space-y-4 py-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-5 w-28" />
          <div className="space-y-2.5 pt-4">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
          <Skeleton className="h-10 w-48 rounded-xl mt-4" />
        </div>
      </div>
    </div>
  );
}

/**
 * Simple placeholder for list-based pages.
 */
export function ListSkeleton({ count = 4 }) {
  return (
    <div className="w-full space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 py-2">
          <Skeleton className="h-14 w-14 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-7 w-20 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
}

/**
 * Simple placeholder for Admin/Seller tables.
 */
export function TableSkeleton({ rows = 6, cols = 5 }) {
  const colWidths = ['w-28', 'w-24', 'w-20', 'w-16', 'w-20'];

  return (
    <div className="w-full divide-y divide-forest/10">
      {/* Table Header */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-forest/10">
        {Array.from({ length: cols }).map((_, idx) => (
          <Skeleton
            key={idx}
            className={`h-3 rounded-full ${idx === 0 ? 'w-28' : 'w-16'}`}
          />
        ))}
      </div>

      {/* Table Rows */}
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="flex items-center justify-between gap-4 px-4 py-3.5">
          {Array.from({ length: cols }).map((_, cIdx) => {
            if (cIdx === 0) {
              return (
                <div key={cIdx} className="flex items-center gap-3 min-w-[160px]">
                  <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-28 rounded-full" />
                    <Skeleton className="h-2.5 w-20 rounded-full opacity-70" />
                  </div>
                </div>
              );
            }
            if (cIdx === cols - 1) {
              return (
                <Skeleton key={cIdx} className="h-7 w-20 rounded-lg shrink-0" />
              );
            }
            return (
              <Skeleton
                key={cIdx}
                className={`h-3.5 rounded-full ${colWidths[cIdx % colWidths.length]}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

/**
 * Simple placeholder for Dashboard pages.
 */
export function DashboardSkeleton() {
  return (
    <div className="w-full space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="space-y-2.5 py-2">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-7 w-2/3" />
          </div>
        ))}
      </div>
      <TableSkeleton rows={5} cols={5} />
    </div>
  );
}

export default Skeleton;
