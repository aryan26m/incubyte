import { useState, type FormEvent } from 'react';
import { Calendar, MapPin, Minus, Plus, Ticket, X } from 'lucide-react';
import type { EventItem } from '../../types';
import { formatCurrency, formatFullDateTime, isEventBookable } from '../../utils/formatters';

interface BookTicketsModalProps {
  event: EventItem;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
  onClose: () => void;
}

export function BookTicketsModal({ event, onConfirm, onClose }: BookTicketsModalProps) {
  const [ticketInput, setTicketInput] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bookable = isEventBookable(event);
  const parsed = Math.floor(Number(ticketInput));
  const tickets =
    Number.isFinite(parsed) && parsed >= 1
      ? Math.min(event.seatsAvailable, parsed)
      : 1;
  const total = event.ticketPrice * tickets;

  const setBoundedTickets = (count: number) => {
    const next = Math.max(1, Math.min(event.seatsAvailable, count));
    setTicketInput(String(next));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Book tickets for ${event.name}`}
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#15141D] border border-white/10 p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#C8F560]">
              {event.eventCode}
            </span>
            <h3 className="text-xl font-extrabold text-white mt-0.5">{event.name}</h3>
            <p className="text-xs text-[#9895A6] flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#8A7BFF]" />
              <span>{event.venue}</span>
            </p>
            <p className="text-xs text-[#9895A6] flex items-center gap-1 mt-1">
              <Calendar className="w-3.5 h-3.5 text-[#C8F560]" />
              <span>{formatFullDateTime(event.dateTime)}</span>
            </p>
          </div>
          <button
            type="button"
            aria-label="Close booking modal"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#1D1B28] text-[#9895A6] hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs text-rose-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-2xl bg-[#0B0A0F] border border-white/10 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#9895A6]">Ticket Quantity</p>
              <p className="text-xs text-[#C8F560] mt-0.5">
                {event.seatsAvailable} seats remaining
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={tickets <= 1 || !bookable}
                onClick={() => setBoundedTickets(tickets - 1)}
                className="w-9 h-9 rounded-full bg-[#1D1B28] hover:bg-[#2A2738] disabled:opacity-40 text-white flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>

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

              <button
                type="button"
                aria-label="Increase tickets"
                disabled={tickets >= event.seatsAvailable || !bookable}
                onClick={() => setBoundedTickets(tickets + 1)}
                className="w-9 h-9 rounded-full bg-[#1D1B28] hover:bg-[#2A2738] disabled:opacity-40 text-white flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#1D1B28]/70 border border-white/8 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#9895A6]">
                {tickets} × {formatCurrency(event.ticketPrice)}
              </p>
              <p className="text-sm font-semibold text-white">Total Price</p>
            </div>
            <span className="text-2xl font-extrabold text-[#C8F560]">
              {formatCurrency(total)}
            </span>
          </div>

          <button
            type="submit"
            disabled={!bookable || submitting}
            className="w-full py-3.5 rounded-full bg-[#C8F560] hover:bg-[#D5FA7C] disabled:opacity-50 text-[#0B0A0F] font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-[0_8px_28px_rgba(200,245,96,0.25)] cursor-pointer"
          >
            <Ticket className="w-4 h-4" />
            <span>{submitting ? 'Reserving...' : 'Confirm Booking'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
