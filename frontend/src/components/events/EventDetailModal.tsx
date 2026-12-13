import { useState } from 'react';
import { Calendar, ChevronLeft, Clock, Heart, MapPin, Ticket, UserCheck } from 'lucide-react';
import type { EventItem } from '../../types';
import {
  formatCategoryLabel,
  formatCurrency,
  formatFullDateTime,
  isEventBookable,
  isEventPast,
  isEventSoldOut
} from '../../utils/formatters';

interface EventDetailModalProps {
  event: EventItem;
  onClose: () => void;
  onBuyTicket: (event: EventItem) => void;
}

export function EventDetailModal({ event, onClose, onBuyTicket }: EventDetailModalProps) {
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [showHostBio, setShowHostBio] = useState(false);

  const soldOut = isEventSoldOut(event.seatsAvailable);
  const past = isEventPast(event.dateTime);
  const bookable = isEventBookable(event);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={event.name}
    >
      <div className="relative w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-xl bg-[#0B0A0F] sm:rounded-3xl border border-white/10 overflow-hidden flex flex-col shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-28">
          {/* Hero Cover Image with Atmospheric Gradient */}
          <div className="relative h-64 sm:h-72">
            <img src={event.imageUrl} alt={event.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0F] via-[#0B0A0F]/45 to-black/35" />

            {/* Top overlay controls */}
            <div className="absolute top-4 inset-x-4 flex items-center justify-between">
              <button
                type="button"
                aria-label="Back to events"
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:bg-black/70 transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Bookmark event"
                onClick={() => setLiked((prev) => !prev)}
                className={`w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center transition cursor-pointer ${
                  liked ? 'text-[#C8F560]' : 'text-white hover:text-[#C8F560]'
                }`}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="absolute bottom-4 inset-x-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#C8F560] text-[#0B0A0F] text-xs font-bold">
                  {formatCategoryLabel(event.category)}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-mono text-white/90">
                  {event.eventCode}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {event.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#C4C1D1] flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#8A7BFF] shrink-0" />
                <span>{event.venue}</span>
              </p>
            </div>
          </div>

          {/* Description + Show More motif from Screen 2 */}
          <div className="px-5 pt-4 space-y-5">
            <div>
              <p
                className={`text-sm text-[#9895A6] leading-relaxed ${
                  expanded ? '' : 'line-clamp-3'
                }`}
              >
                {event.description}
              </p>
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="mt-1.5 text-xs font-semibold text-white/90 hover:text-[#C8F560] transition cursor-pointer"
              >
                {expanded ? '« Show Less »' : '« Show More »'}
              </button>
            </div>

            {/* Metadata Rows */}
            <div className="space-y-3 border-t border-white/8 pt-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 text-[#9895A6]">
                  <div className="w-8 h-8 rounded-xl bg-[#181622] flex items-center justify-center text-[#8A7BFF]">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <span>Date &amp; Time</span>
                </div>
                <span className="font-semibold text-white text-right">
                  {formatFullDateTime(event.dateTime)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 text-[#9895A6]">
                  <div className="w-8 h-8 rounded-xl bg-[#181622] flex items-center justify-center text-[#8A7BFF]">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span>Doors Open</span>
                </div>
                <span className="font-semibold text-white">{event.doorsOpen || '6:00 PM'}</span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 text-[#9895A6]">
                  <div className="w-8 h-8 rounded-xl bg-[#181622] flex items-center justify-center text-[#C8F560]">
                    <Ticket className="w-4 h-4" />
                  </div>
                  <span>Seats Available</span>
                </div>
                <span
                  className={`font-bold ${
                    soldOut ? 'text-rose-400' : 'text-[#C8F560]'
                  }`}
                >
                  {soldOut ? 'Sold Out' : `${event.seatsAvailable} / ${event.totalSeats} open`}
                </span>
              </div>
            </div>

            {/* Organizer / Event Host Card (matching Screen 2) */}
            <div className="rounded-2xl bg-[#15141D] border border-white/8 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6D5DF6] to-[#2B2452] flex items-center justify-center text-white font-bold">
                    {event.hostName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-white">{event.hostName}</p>
                    <p className="text-xs text-[#9895A6]">Event Host</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHostBio((prev) => !prev)}
                  className="px-3.5 py-1.5 rounded-full bg-[#6D5DF6]/30 hover:bg-[#6D5DF6]/45 text-xs font-semibold text-[#D2CBFF] transition cursor-pointer"
                >
                  {showHostBio ? 'Hide Profile' : 'View Profile'}
                </button>
              </div>
              {showHostBio && (
                <p className="text-xs text-[#9895A6] pt-2 border-t border-white/8 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#C8F560] shrink-0" />
                  <span>
                    Verified Eventify organizer • Instant digital QR ticket delivery &amp; pre-event
                    self-cancellation supported.
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Price + Buy Ticket Bar */}
        <div className="absolute inset-x-0 bottom-0 bg-[#121119]/95 backdrop-blur-xl border-t border-white/10 px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#9895A6]">Starting from</p>
            <p className="text-2xl font-extrabold text-white">
              {formatCurrency(event.ticketPrice)}
            </p>
          </div>

          <button
            type="button"
            disabled={!bookable}
            onClick={() => onBuyTicket(event)}
            className={`flex-1 max-w-[230px] py-3.5 px-6 rounded-full text-sm font-extrabold transition shadow-lg ${
              bookable
                ? 'bg-[#C8F560] hover:bg-[#D5FA7C] text-[#0B0A0F] shadow-[0_8px_28px_rgba(200,245,96,0.28)] cursor-pointer'
                : 'bg-[#262335] text-[#8E8B9E] cursor-not-allowed'
            }`}
          >
            {soldOut ? 'Sold Out' : past ? 'Event Started' : 'Buy Ticket'}
          </button>
        </div>
      </div>
    </div>
  );
}
