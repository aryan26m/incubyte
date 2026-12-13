import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  MapPin,
  QrCode,
  Ticket,
  XCircle
} from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { BookingItem } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import { toFriendlyErrorMessage } from '../../utils/errors';
import {
  formatCategoryLabel,
  formatCurrency,
  formatEventDisplayTitle,
  formatFullDateTime,
  isEventPast
} from '../../utils/formatters';
import {
  AnimatedNumber,
  Badge,
  BookingTicketSkeleton,
  Button,
  Card,
  LazyImage
} from '../ui';

interface MyBookingsPageProps {
  bookings: BookingItem[];
  loading: boolean;
  onCancelBooking: (bookingId: string) => Promise<void>;
}

export function MyBookingsPage({
  bookings,
  loading,
  onCancelBooking
}: MyBookingsPageProps) {
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [expandedPassId, setExpandedPassId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  const handleCancel = async (bookingId: string) => {
    setError(null);
    setCancellingId(bookingId);
    try {
      await onCancelBooking(bookingId);
    } catch (err) {
      setError(toFriendlyErrorMessage(err, 'Unable to cancel booking.'));
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#f7f7fb] tracking-tight">My Bookings</h2>
          <p className="text-xs text-[#938ea8] mt-0.5">
            {confirmedCount} active {confirmedCount === 1 ? 'reservation' : 'reservations'} •{' '}
            {bookings.length} total
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <BookingTicketSkeleton key={i} />
          ))}
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <Card className="p-10 text-center space-y-3">
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="w-14 h-14 rounded-2xl bg-[#1e1c2a] border border-white/10 text-[#c8f560] flex items-center justify-center mx-auto shadow-[0_12px_30px_rgba(200,245,96,0.12)]"
          >
            <Ticket className="w-7 h-7" aria-hidden="true" />
          </motion.div>
          <h3 className="text-lg font-bold text-white">No tickets booked yet</h3>
          <p className="text-sm text-[#938ea8] max-w-md mx-auto">
            Explore upcoming concerts, sports finals, and conferences to reserve your seats.
          </p>
        </Card>
      )}

      {!loading && bookings.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {bookings.map((booking, idx) => {
            const eventStarted = isEventPast(booking.event.dateTime);
            const canCancel = booking.status === 'confirmed' && !eventStarted;
            const isExpanded = expandedPassId === booking.id;
            const displayTitle = formatEventDisplayTitle(booking.event.name);
            const passCode = `${booking.event.eventCode}-${booking.id.slice(0, 6).toUpperCase()}`;

            return (
              <motion.article
                key={booking.id}
                layout={!prefersReduced}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx, 6) * 0.05 }}
                className="relative rounded-3xl glass-panel overflow-hidden flex flex-col justify-between hover:border-white/20 transition-colors"
              >
                {/* Top Ticket Body */}
                <div className="p-5 flex gap-4">
                  <LazyImage
                    src={booking.event.imageUrl}
                    alt={displayTitle}
                    containerClassName="w-22 h-24 !aspect-auto rounded-2xl shrink-0"
                    imgClassName={booking.status === 'cancelled' ? 'grayscale opacity-65' : ''}
                  />

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="violet" className="uppercase tracking-wider text-[10px] py-0.5">
                        <CategoryIcon category={booking.event.category} className="w-3 h-3" />
                        <span>{formatCategoryLabel(booking.event.category)}</span>
                      </Badge>
                      <Badge
                        variant={booking.status === 'confirmed' ? 'lime' : 'danger'}
                        className={
                          booking.status === 'cancelled'
                            ? '!bg-rose-500/15 !text-rose-300 !border-rose-500/35'
                            : ''
                        }
                      >
                        {booking.status === 'confirmed' ? (
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span className="capitalize">{booking.status}</span>
                      </Badge>
                    </div>

                    <h3 className="font-bold text-base text-white truncate">{displayTitle}</h3>

                    <p className="text-xs text-[#aba7bd] flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#a99eff] shrink-0" aria-hidden="true" />
                      <span className="truncate">{booking.event.venue}</span>
                    </p>

                    <p className="text-xs text-[#aba7bd] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#c8f560] shrink-0" aria-hidden="true" />
                      <span>{formatFullDateTime(booking.event.dateTime)}</span>
                    </p>
                  </div>
                </div>

                {/* Expandable Digital QR Pass Drawer */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden px-5"
                    >
                      <div className="mb-3 rounded-2xl bg-[#0a0a0f]/85 border border-white/10 p-3.5 flex items-center justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-[#c8f560]">
                            Digital Entry Pass
                          </span>
                          <p className="text-xs font-mono font-bold text-white truncate">
                            {passCode}
                          </p>
                          <p className="text-[11px] text-[#938ea8]">
                            Present this QR code at venue check-in.
                          </p>
                        </div>
                        <div className="w-16 h-16 rounded-2xl bg-white text-[#0a0a0f] flex items-center justify-center shrink-0 shadow-md">
                          <QrCode className="w-12 h-12" aria-hidden="true" />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Perforated Ticket Divider with Notch Cutouts */}
                <div className="relative px-5 py-1 flex items-center">
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 rounded-full bg-[#0a0a0f] border border-white/10 -ml-7.5 shrink-0"
                  />
                  <div className="flex-1 h-px ticket-divider mx-2" />
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 rounded-full bg-[#0a0a0f] border border-white/10 -mr-7.5 shrink-0"
                  />
                </div>

                {/* Ticket Footer */}
                <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div>
                      <p className="text-[11px] text-[#938ea8]">Tickets</p>
                      <p className="text-sm font-bold text-white">
                        {booking.tickets} {booking.tickets === 1 ? 'Pass' : 'Passes'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#938ea8]">Total Paid</p>
                      <p className="text-sm font-extrabold text-[#c8f560]">
                        <AnimatedNumber
                          value={booking.totalPrice}
                          formatter={formatCurrency}
                          animateOnMount
                        />
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedPassId((prev) => (prev === booking.id ? null : booking.id))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1e1c2a] hover:bg-[#2a273b] border border-white/10 text-[11px] font-semibold text-white transition cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5 text-[#c8f560]" aria-hidden="true" />
                      <span>{isExpanded ? 'Hide Pass' : 'Show QR'}</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {canCancel ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      loading={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                    </Button>
                  ) : (
                    <span className="text-[11px] text-[#938ea8]">
                      {booking.status === 'cancelled'
                        ? 'Seats returned to pool'
                        : 'Event already started'}
                    </span>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
