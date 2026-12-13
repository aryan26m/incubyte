import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  Calendar,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Ticket,
  X
} from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { BookingItem, EventItem } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import { toFriendlyErrorMessage } from '../../utils/errors';
import {
  formatCurrency,
  formatEventDisplayTitle,
  formatFullDateTime,
  isEventBookable,
  isEventSoldOut
} from '../../utils/formatters';
import { AnimatedNumber, Button, Modal } from '../ui';

interface BookTicketsModalProps {
  event: EventItem;
  onConfirm: (eventId: string, tickets: number) => Promise<BookingItem | void>;
  onClose: () => void;
  onViewBookings?: () => void;
}

const STEPS = ['Select Seats', 'Reserve', 'Pass Ready'] as const;

export function BookTicketsModal({
  event,
  onConfirm,
  onClose,
  onViewBookings
}: BookTicketsModalProps) {
  const [ticketInput, setTicketInput] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  const bookable = isEventBookable(event);
  const soldOut = isEventSoldOut(event.seatsAvailable);
  const displayTitle = formatEventDisplayTitle(event.name, soldOut);

  const parsed = Math.floor(Number(ticketInput));
  const tickets =
    Number.isFinite(parsed) && parsed >= 1 ? Math.min(event.seatsAvailable, parsed) : 1;
  const total = event.ticketPrice * tickets;

  const currentStep = confirmedBooking ? 2 : submitting ? 1 : 0;

  useEffect(() => {
    if (!confirmedBooking || prefersReduced) return;
    try {
      confetti({
        particleCount: 70,
        spread: 68,
        origin: { y: 0.62 },
        colors: ['#c8f560', '#7c6bff', '#ffffff', '#b6abff']
      });
    } catch {
      // Safe no-op in non-canvas environments
    }
  }, [confirmedBooking, prefersReduced]);

  const setBoundedTickets = (count: number) => {
    const next = Math.max(1, Math.min(event.seatsAvailable, count));
    setTicketInput(String(next));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await onConfirm(event.id, tickets);
      if (result) {
        setConfirmedBooking(result);
      }
    } catch (err) {
      setError(toFriendlyErrorMessage(err, 'Unable to complete booking.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      ariaLabel={`Book tickets for ${displayTitle}`}
      onClose={onClose}
      alignBottomOnMobile
      maxWidthClass="sm:max-w-md"
      className="p-6 space-y-5 overflow-y-auto"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#c8f560]">
              <CategoryIcon category={event.category} className="w-3.5 h-3.5" />
              {event.eventCode}
            </span>
          </div>
          <h3 className="text-xl font-extrabold text-white mt-0.5 truncate">{displayTitle}</h3>
          <p className="text-xs text-[#aba7bd] flex items-center gap-1 mt-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#a99eff] shrink-0" aria-hidden="true" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="text-xs text-[#aba7bd] flex items-center gap-1 mt-1">
            <Calendar className="w-3.5 h-3.5 text-[#c8f560] shrink-0" aria-hidden="true" />
            <span>{formatFullDateTime(event.dateTime)}</span>
          </p>
        </div>
        <button
          type="button"
          aria-label="Close booking modal"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-[#1e1c2a] hover:bg-[#2a273a] text-[#aba7bd] hover:text-white flex items-center justify-center cursor-pointer shrink-0 transition"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Step Progress Indicator */}
      <div aria-label="Booking progress" className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((label, idx) => {
            const completed = idx < currentStep;
            const active = idx === currentStep;
            return (
              <div key={label} className="space-y-1.5">
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{
                      width: completed || active ? '100%' : '0%'
                    }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={`h-full rounded-full ${
                      completed || active ? 'bg-[#c8f560]' : 'bg-transparent'
                    }`}
                  />
                </div>
                <span
                  className={`block text-[10px] font-bold uppercase tracking-wider ${
                    active ? 'text-[#c8f560]' : completed ? 'text-white' : 'text-[#938ea8]'
                  }`}
                >
                  {idx + 1}. {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {confirmedBooking ? (
          /* Success State: SVG Checkmark Draw + Perforated Ticket Pass */
          <motion.div
            key="booking-success"
            initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="space-y-4"
          >
            <div className="flex flex-col items-center text-center space-y-2 py-1">
              <div className="w-14 h-14 rounded-full bg-[#c8f560]/18 border border-[#c8f560]/50 flex items-center justify-center shadow-[0_0_32px_rgba(200,245,96,0.25)]">
                <svg
                  viewBox="0 0 24 24"
                  className="w-7 h-7 text-[#c8f560]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M5 13l4 4L19 7"
                    initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.1, ease: 'easeOut' }}
                  />
                </svg>
              </div>
              <h4 className="text-lg font-extrabold text-white">Tickets Confirmed!</h4>
              <p className="text-xs text-[#aba7bd]">
                Your digital pass is locked in and ready for entry.
              </p>
            </div>

            {/* Perforated Ticket Card */}
            <div className="relative rounded-3xl bg-[#0a0a0f]/90 border border-[#c8f560]/30 overflow-hidden">
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#c8f560]">
                    PASS #{confirmedBooking.id.slice(0, 8).toUpperCase()}
                  </span>
                  <p className="font-bold text-sm text-white truncate">
                    {formatEventDisplayTitle(confirmedBooking.event.name)}
                  </p>
                  <p className="text-xs text-[#938ea8] truncate">
                    {confirmedBooking.tickets}{' '}
                    {confirmedBooking.tickets === 1 ? 'Pass' : 'Passes'} •{' '}
                    {formatCurrency(confirmedBooking.totalPrice)}
                  </p>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-white text-[#0a0a0f] flex items-center justify-center shrink-0">
                  <QrCode className="w-10 h-10" aria-hidden="true" />
                </div>
              </div>

              <div className="relative px-4 py-1 flex items-center">
                <span className="w-4 h-4 rounded-full bg-[#14131c] border border-white/15 -ml-6 shrink-0" />
                <div className="flex-1 h-px ticket-divider mx-2" />
                <span className="w-4 h-4 rounded-full bg-[#14131c] border border-white/15 -mr-6 shrink-0" />
              </div>

              <div className="px-4 py-3 flex items-center justify-between text-[11px] text-[#aba7bd]">
                <span>{formatFullDateTime(confirmedBooking.event.dateTime)}</span>
                <span className="font-bold text-[#c8f560] uppercase">Confirmed</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {onViewBookings && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={onViewBookings}
                  className="flex-1"
                >
                  View My Bookings
                </Button>
              )}
              <Button type="button" variant="primary" onClick={onClose} className="flex-1">
                Done
              </Button>
            </div>
          </motion.div>
        ) : (
          /* Ticket Selection Form */
          <motion.div key="booking-form" className="space-y-4">
            <AnimatePresence>
              {error && (
                <motion.div
                  role="alert"
                  initial={prefersReduced ? false : { opacity: 0, y: -6 }}
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }
                  }
                  exit={prefersReduced ? undefined : { opacity: 0 }}
                  className="rounded-2xl bg-rose-500/12 border border-rose-500/35 px-4 py-2.5 text-xs text-rose-200 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-2xl bg-[#0a0a0f]/90 border border-white/10 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#aba7bd]">Ticket Quantity</p>
                  <p className="text-xs font-semibold text-[#c8f560] mt-0.5">
                    {event.seatsAvailable} seats remaining
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    aria-label="Decrease tickets"
                    disabled={tickets <= 1 || !bookable}
                    whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                    onClick={() => setBoundedTickets(tickets - 1)}
                    className="w-9 h-9 rounded-full bg-[#1e1c2a] hover:bg-[#2a273a] disabled:opacity-40 text-white flex items-center justify-center cursor-pointer transition"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </motion.button>

                  <input
                    aria-label="Number of tickets"
                    type="number"
                    min={1}
                    max={event.seatsAvailable}
                    disabled={!bookable}
                    value={ticketInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        setTicketInput('');
                        return;
                      }
                      const val = Math.floor(Number(raw));
                      if (!Number.isNaN(val)) {
                        setTicketInput(String(Math.min(event.seatsAvailable, Math.max(0, val))));
                      }
                    }}
                    onBlur={() => setBoundedTickets(tickets)}
                    className="w-12 text-center bg-transparent text-lg font-extrabold text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />

                  <motion.button
                    type="button"
                    aria-label="Increase tickets"
                    disabled={tickets >= event.seatsAvailable || !bookable}
                    whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                    onClick={() => setBoundedTickets(tickets + 1)}
                    className="w-9 h-9 rounded-full bg-[#1e1c2a] hover:bg-[#2a273a] disabled:opacity-40 text-white flex items-center justify-center cursor-pointer transition"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1e1c2a]/75 border border-white/10 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#aba7bd]">
                    {tickets} × {formatCurrency(event.ticketPrice)}
                  </p>
                  <p className="text-sm font-bold text-white">Total Price</p>
                </div>
                <AnimatedNumber
                  value={total}
                  formatter={formatCurrency}
                  durationMs={260}
                  className="text-2xl font-extrabold text-[#c8f560]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                disabled={!bookable || submitting}
                className="w-full"
              >
                {!submitting && <Ticket className="w-4 h-4" aria-hidden="true" />}
                <span>{submitting ? 'Reserving...' : 'Confirm Booking'}</span>
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
