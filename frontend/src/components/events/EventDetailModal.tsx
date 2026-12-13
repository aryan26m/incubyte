import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ChevronLeft, Clock, Heart, MapPin, Ticket, UserCheck } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { EventItem } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import {
  formatCategoryLabel,
  formatCurrency,
  formatEventDisplayTitle,
  formatFullDateTime,
  getBookActionLabel,
  isEventBookable,
  isEventSoldOut,
  isLowSeats
} from '../../utils/formatters';
import { AnimatedNumber, Badge, Button, LazyImage, Modal } from '../ui';

interface EventDetailModalProps {
  event: EventItem;
  onClose: () => void;
  onBuyTicket: (event: EventItem) => void;
}

export function EventDetailModal({ event, onClose, onBuyTicket }: EventDetailModalProps) {
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [showHostBio, setShowHostBio] = useState(false);
  const prefersReduced = usePrefersReducedMotion();

  const soldOut = isEventSoldOut(event.seatsAvailable);
  const bookable = isEventBookable(event);
  const lowSeats = isLowSeats(event.seatsAvailable);
  const buyLabel = getBookActionLabel(event, 'Buy Ticket');
  const displayTitle = formatEventDisplayTitle(event.name, soldOut);

  return (
    <Modal
      ariaLabel={displayTitle}
      onClose={onClose}
      fullScreenOnMobile
      maxWidthClass="sm:max-w-xl"
      className="flex flex-col"
    >
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto pb-28">
        {/* Hero Cover Image with Atmospheric Gradient */}
        <div className="relative h-64 sm:h-72 overflow-hidden">
          <LazyImage
            src={event.imageUrl}
            alt={displayTitle}
            eager
            containerClassName="!aspect-auto h-full w-full"
            imgClassName={soldOut ? 'grayscale opacity-70' : ''}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0d15] via-[#0e0d15]/50 to-black/35" />

          {soldOut && (
            <div
              aria-hidden="true"
              className="absolute top-12 -right-9 rotate-45 bg-rose-500 text-white text-[10px] font-extrabold uppercase tracking-widest px-10 py-1 shadow-lg"
            >
              Sold Out
            </div>
          )}

          {/* Top overlay controls */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between">
            <motion.button
              type="button"
              aria-label="Back to events"
              whileHover={prefersReduced ? undefined : { scale: 1.06 }}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white flex items-center justify-center hover:bg-black/75 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              aria-label="Bookmark event"
              aria-pressed={liked}
              whileHover={prefersReduced ? undefined : { scale: 1.06 }}
              whileTap={prefersReduced ? undefined : { scale: 0.9 }}
              onClick={() => setLiked((prev) => !prev)}
              className={`w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center transition cursor-pointer ${
                liked ? 'text-[#c8f560] border-[#c8f560]/50' : 'text-white hover:text-[#c8f560]'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} aria-hidden="true" />
            </motion.button>
          </div>

          <div className="absolute bottom-4 inset-x-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lime" className="bg-[#c8f560] !text-[#0a0a0f] border-0 font-bold">
                <CategoryIcon category={event.category} className="w-3.5 h-3.5" />
                <span>{formatCategoryLabel(event.category)}</span>
              </Badge>
              <span className="px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-mono text-white/90">
                {event.eventCode}
              </span>
              {lowSeats && (
                <Badge variant="warning" pulse>
                  Only {event.seatsAvailable} seats left
                </Badge>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {displayTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#c7c3d6] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#a99eff] shrink-0" aria-hidden="true" />
              <span>{event.venue}</span>
            </p>
          </div>
        </div>

        {/* Description + Metadata */}
        <div className="px-5 pt-4 space-y-5">
          <div>
            <p
              className={`text-sm text-[#aba7bd] leading-relaxed ${
                expanded ? '' : 'line-clamp-3'
              }`}
            >
              {event.description}
            </p>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-1.5 text-xs font-semibold text-white/90 hover:text-[#c8f560] transition cursor-pointer"
            >
              {expanded ? '« Show Less »' : '« Show More »'}
            </button>
          </div>

          {/* Metadata Rows */}
          <div className="space-y-3 border-t border-white/8 pt-4">
            <div className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2.5 text-[#aba7bd]">
                <div className="w-8 h-8 rounded-xl bg-[#1b1926] flex items-center justify-center text-[#a99eff]">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                </div>
                <span>Date &amp; Time</span>
              </div>
              <span className="font-semibold text-white text-right">
                {formatFullDateTime(event.dateTime)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2.5 text-[#aba7bd]">
                <div className="w-8 h-8 rounded-xl bg-[#1b1926] flex items-center justify-center text-[#a99eff]">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </div>
                <span>Doors Open</span>
              </div>
              <span className="font-semibold text-white">{event.doorsOpen || '6:00 PM'}</span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-2.5 text-[#aba7bd]">
                <div className="w-8 h-8 rounded-xl bg-[#1b1926] flex items-center justify-center text-[#c8f560]">
                  <Ticket className="w-4 h-4" aria-hidden="true" />
                </div>
                <span>Seats Available</span>
              </div>
              <span
                className={`font-bold ${
                  soldOut ? 'text-rose-400' : lowSeats ? 'text-amber-300' : 'text-[#c8f560]'
                }`}
              >
                {soldOut ? 'Sold Out' : `${event.seatsAvailable} / ${event.totalSeats} open`}
              </span>
            </div>
          </div>

          {/* Organizer Card */}
          <div className="rounded-2xl glass-panel p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7c6bff] to-[#2b2452] flex items-center justify-center text-white font-bold shrink-0">
                  {event.hostName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-white truncate">{event.hostName}</p>
                  <p className="text-xs text-[#938ea8]">Event Host</p>
                </div>
              </div>
              <Button
                type="button"
                variant="violet"
                size="sm"
                onClick={() => setShowHostBio((prev) => !prev)}
              >
                {showHostBio ? 'Hide Profile' : 'View Profile'}
              </Button>
            </div>
            <AnimatePresence initial={false}>
              {showHostBio && (
                <motion.p
                  initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                  className="text-xs text-[#aba7bd] pt-2 border-t border-white/8 flex items-center gap-2 overflow-hidden"
                >
                  <UserCheck className="w-4 h-4 text-[#c8f560] shrink-0" aria-hidden="true" />
                  <span>
                    Verified Eventify organizer • Instant digital QR ticket delivery &amp; pre-event
                    self-cancellation supported.
                  </span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Price + Buy Ticket Bar */}
      <div className="absolute inset-x-0 bottom-0 bg-[#111019]/95 backdrop-blur-xl border-t border-white/10 px-5 py-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#938ea8]">Starting from</p>
          <p className="text-2xl font-extrabold text-white">
            <AnimatedNumber value={event.ticketPrice} formatter={formatCurrency} animateOnMount />
          </p>
        </div>

        <Button
          type="button"
          variant={bookable ? 'primary' : 'secondary'}
          size="lg"
          disabled={!bookable}
          onClick={() => onBuyTicket(event)}
          className="flex-1 max-w-[230px]"
        >
          {buyLabel}
        </Button>
      </div>
    </Modal>
  );
}
