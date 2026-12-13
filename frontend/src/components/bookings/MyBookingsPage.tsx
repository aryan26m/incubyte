import { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Ticket, XCircle } from 'lucide-react';
import type { BookingItem } from '../../types';
import {
  formatCategoryLabel,
  formatCurrency,
  formatFullDateTime,
  isEventPast
} from '../../utils/formatters';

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
  const [error, setError] = useState<string | null>(null);

  const handleCancel = async (bookingId: string) => {
    setError(null);
    setCancellingId(bookingId);
    try {
      await onCancelBooking(bookingId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-white">My Bookings</h2>
          <p className="text-xs text-[#9895A6] mt-0.5">
            {confirmedCount} active {confirmedCount === 1 ? 'reservation' : 'reservations'} •{' '}
            {bookings.length} total
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-48 rounded-3xl bg-[#15141D] border border-white/5 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <div className="rounded-3xl bg-[#15141D] border border-white/10 p-10 text-center space-y-3">
          <Ticket className="w-9 h-9 text-[#C8F560] mx-auto" />
          <h3 className="text-lg font-bold text-white">No tickets booked yet</h3>
          <p className="text-sm text-[#9895A6] max-w-md mx-auto">
            Explore upcoming concerts, sports finals, and conferences to reserve your seats.
          </p>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {bookings.map((booking) => {
            const eventStarted = isEventPast(booking.event.dateTime);
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <article
                key={booking.id}
                className="relative rounded-3xl bg-[#15141D] border border-white/10 overflow-hidden flex flex-col justify-between"
              >
                {/* Top Ticket Body */}
                <div className="p-5 flex gap-4">
                  <img
                    src={booking.event.imageUrl}
                    alt={booking.event.name}
                    className="w-20 h-24 rounded-2xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#6D5DF6]/25 text-[#BEB5FF] text-[10px] font-bold uppercase tracking-wider">
                        {formatCategoryLabel(booking.event.category)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          booking.status === 'confirmed'
                            ? 'bg-[#C8F560]/15 text-[#C8F560]'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {booking.status === 'confirmed' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span className="capitalize">{booking.status}</span>
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-white truncate">
                      {booking.event.name}
                    </h3>

                    <p className="text-xs text-[#9895A6] flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#8A7BFF] shrink-0" />
                      <span className="truncate">{booking.event.venue}</span>
                    </p>

                    <p className="text-xs text-[#9895A6] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C8F560] shrink-0" />
                      <span>{formatFullDateTime(booking.event.dateTime)}</span>
                    </p>
                  </div>
                </div>

                {/* Perforated Ticket Divider */}
                <div className="relative px-5 py-1 flex items-center">
                  <span className="w-4 h-4 rounded-full bg-[#0B0A0F] border border-white/10 -ml-7 shrink-0" />
                  <div className="flex-1 h-px ticket-divider mx-2" />
                  <span className="w-4 h-4 rounded-full bg-[#0B0A0F] border border-white/10 -mr-7 shrink-0" />
                </div>

                {/* Ticket Footer */}
                <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-5">
                    <div>
                      <p className="text-[11px] text-[#9895A6]">Tickets</p>
                      <p className="text-sm font-bold text-white">
                        {booking.tickets} {booking.tickets === 1 ? 'Pass' : 'Passes'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#9895A6]">Total Paid</p>
                      <p className="text-sm font-extrabold text-[#C8F560]">
                        {formatCurrency(booking.totalPrice)}
                      </p>
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-[11px] text-[#9895A6]">Booked On</p>
                      <p className="text-xs text-white/80">
                        {new Date(booking.bookedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {canCancel ? (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="px-4 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-bold text-rose-300 transition cursor-pointer"
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#7D7A8D]">
                      {booking.status === 'cancelled'
                        ? 'Seats returned to pool'
                        : 'Event already started'}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
