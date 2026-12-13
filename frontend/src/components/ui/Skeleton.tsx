export interface SkeletonProps {
  className?: string;
}

/**
 * GPU-composited shimmer skeleton placeholder.
 */
export function Skeleton({ className = '' }: SkeletonProps) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-2xl ${className}`} />;
}

export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-3xl bg-[#14131c] border border-white/8 p-3 space-y-3"
    >
      <Skeleton className="w-full aspect-[16/10] rounded-2xl" />
      <div className="px-1 space-y-2 pb-1">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="h-4 w-14 rounded-full" />
        </div>
        <Skeleton className="h-5 w-4/5 rounded-lg" />
        <Skeleton className="h-3.5 w-2/3 rounded-lg" />
      </div>
    </div>
  );
}

export function EventListSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-3xl bg-[#14131c] border border-white/8 p-3.5 flex items-center gap-4"
    >
      <Skeleton className="w-28 sm:w-32 aspect-[16/10] rounded-2xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-24 rounded-full" />
        <Skeleton className="h-5 w-3/4 rounded-lg" />
        <Skeleton className="h-3.5 w-1/2 rounded-lg" />
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <Skeleton className="h-5 w-16 rounded-lg" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
    </div>
  );
}

export function BookingTicketSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-3xl bg-[#14131c] border border-white/8 p-5 space-y-4"
    >
      <div className="flex gap-4">
        <Skeleton className="w-24 aspect-[16/10] rounded-2xl shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20 rounded-full" />
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <Skeleton className="h-5 w-4/5 rounded-lg" />
          <Skeleton className="h-3.5 w-2/3 rounded-lg" />
        </div>
      </div>
      <div className="h-px ticket-divider" />
      <div className="flex items-center justify-between">
        <div className="flex gap-5">
          <Skeleton className="h-8 w-16 rounded-lg" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
    </div>
  );
}
