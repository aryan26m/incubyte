import { forwardRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Ticket } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { EventItem } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import {
  formatCategoryLabel,
  formatCurrency,
  formatEventDisplayTitle,
  formatShortDate,
  isEventBookable,
  isEventPast,
  isEventSoldOut,
  isLowSeats
} from '../../utils/formatters';
import { AnimatedNumber, Badge, Button, LazyImage } from '../ui';

interface EventCardProps {
  event: EventItem;
  index?: number;
  variant?: 'grid' | 'list' | 'carousel';
  highlightQuery?: string;
  onSelect: (event: EventItem) => void;
  onBook: (event: EventItem) => void;
}

function HighlightText({ text, query }: { text: string; query?: string }): ReactNode {
  const trimmed = query?.trim();
  if (!trimmed) return text;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'ig');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, i) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={`${part}-${i}`}
        className="bg-[#c8f560]/25 text-[#d8fb82] rounded px-0.5 font-bold"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export const EventCard = forwardRef<HTMLElement, EventCardProps>(function EventCard(
  {
    event,
    index = 0,
    variant = 'grid',
    highlightQuery,
    onSelect,
    onBook
  },
  ref
) {
  const prefersReduced = usePrefersReducedMotion();
  const canObserve = typeof window !== 'undefined' && 'IntersectionObserver' in window;

  const soldOut = isEventSoldOut(event.seatsAvailable);
  const past = isEventPast(event.dateTime);
  const bookable = isEventBookable(event);
  const lowSeats = isLowSeats(event.seatsAvailable);
  const displayTitle = formatEventDisplayTitle(event.name, soldOut);

  const motionProps =
    !prefersReduced && canObserve
      ? {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.1 },
          transition: {
            duration: 0.36,
            delay: Math.min(index, 8) * 0.06,
            ease: [0.22, 1, 0.36, 1] as const
          },
          whileHover: { y: -6 }
        }
      : {};

  if (variant === 'list') {
    return (
      <motion.article
        ref={ref}
        layout={!prefersReduced}
        {...motionProps}
        onClick={() => onSelect(event)}
        className={`group rounded-3xl glass-panel p-3.5 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer transition-colors ${
          soldOut
            ? 'border-white/8 opacity-85'
            : 'hover:border-[#c8f560]/45 hover:shadow-[0_16px_42px_rgba(200,245,96,0.11)]'
        }`}
      >
        <div className="relative w-full sm:w-40 rounded-2xl overflow-hidden shrink-0">
          <LazyImage
            src={event.imageUrl}
            alt={displayTitle}
            imgClassName={`group-hover:scale-[1.06] transition duration-500 ${
              soldOut ? 'grayscale opacity-70' : ''
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/85 via-transparent to-black/25 pointer-events-none" />
          {soldOut && (
            <div
              aria-hidden="true"
              className="absolute top-2.5 -right-7 rotate-45 bg-rose-500 text-white text-[9px] font-extrabold uppercase tracking-widest px-8 py-0.5 shadow-lg"
            >
              Sold Out
            </div>
          )}
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-[10px] font-medium text-white flex items-center gap-1">
            <CategoryIcon category={event.category} className="w-3 h-3 text-[#c8f560]" />
            <span>{formatShortDate(event.dateTime)}</span>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="violet" className="uppercase tracking-wider text-[10px] py-0.5">
              <CategoryIcon category={event.category} className="w-3 h-3" />
              <span>{formatCategoryLabel(event.category)}</span>
            </Badge>
            <span className="text-[11px] text-[#938ea8] font-mono truncate">
              {event.eventCode}
            </span>
            {lowSeats && (
              <Badge variant="warning" pulse className="py-0.5 text-[10px]">
                Only {event.seatsAvailable} seats left
              </Badge>
            )}
          </div>

          <h3 className="font-bold text-[#f7f7fb] text-base leading-snug truncate group-hover:text-[#c8f560] transition-colors">
            <HighlightText text={displayTitle} query={highlightQuery} />
          </h3>

          <p className="text-xs text-[#aba7bd] flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#a99eff] shrink-0" aria-hidden="true" />
            <span className="truncate">
              <HighlightText text={event.venue} query={highlightQuery} />
            </span>
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/8">
          <div className="text-left sm:text-right">
            <span className="block text-[11px] text-[#938ea8]">
              {soldOut ? 'Unavailable' : `${event.seatsAvailable} open`}
            </span>
            <span className="text-base sm:text-lg font-extrabold text-white">
              <AnimatedNumber
                value={event.ticketPrice}
                formatter={formatCurrency}
                animateOnMount
              />
            </span>
          </div>

          <Button
            type="button"
            variant={bookable ? 'primary' : 'secondary'}
            size="sm"
            disabled={!bookable}
            onClick={(e) => {
              e.stopPropagation();
              onBook(event);
            }}
            className="group-hover:-translate-y-0.5 transition-transform"
          >
            <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{soldOut ? 'Sold Out' : past ? 'Ended' : 'Join Event'}</span>
          </Button>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      ref={ref}
      layout={!prefersReduced}
      {...motionProps}
      onClick={() => onSelect(event)}
      className={`group rounded-3xl glass-panel p-3 flex flex-col justify-between cursor-pointer transition-colors ${
        variant === 'carousel' ? 'min-w-[276px] sm:min-w-[308px] snap-start shrink-0' : ''
      } ${
        soldOut
          ? 'border-white/8'
          : 'hover:border-[#c8f560]/45 hover:shadow-[0_18px_46px_rgba(200,245,96,0.12)]'
      }`}
    >
      <div>
        <div className="relative rounded-2xl overflow-hidden">
          <LazyImage
            src={event.imageUrl}
            alt={displayTitle}
            imgClassName={`group-hover:scale-[1.06] transition duration-500 ${
              soldOut ? 'grayscale opacity-70' : ''
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/90 via-[#0a0a0f]/20 to-black/35 pointer-events-none" />

          {/* Sold Out Diagonal Corner Ribbon */}
          {soldOut && (
            <div
              aria-hidden="true"
              className="absolute top-4 -right-9 rotate-45 bg-rose-500 text-white text-[10px] font-extrabold uppercase tracking-widest px-10 py-1 shadow-lg border-y border-white/20"
            >
              Sold Out
            </div>
          )}

          {/* Top-left Frosted Category + Date Badge */}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white flex items-center gap-1.5">
            <CategoryIcon category={event.category} className="w-3.5 h-3.5 text-[#c8f560]" />
            <span>{formatShortDate(event.dateTime)}</span>
          </div>

          {/* Top-right Seats / Low-Seats Pulsing Badge */}
          {!soldOut && (
            <div className="absolute top-3 right-3">
              {lowSeats ? (
                <Badge variant="warning" pulse className="backdrop-blur-md bg-[#1f1608]/85">
                  Only {event.seatsAvailable} seats left
                </Badge>
              ) : (
                <Badge variant="glass" className="text-[#c8f560]">
                  <AnimatedNumber value={event.seatsAvailable} animateOnMount /> seats
                </Badge>
              )}
            </div>
          )}

          {/* Bottom-left Join Event / Sold Out CTA */}
          <div className="absolute bottom-3 left-3">
            <Button
              type="button"
              variant={bookable ? 'primary' : 'secondary'}
              size="sm"
              disabled={!bookable}
              onClick={(e) => {
                e.stopPropagation();
                onBook(event);
              }}
              className={`shadow-lg transition-all ${
                bookable ? 'group-hover:-translate-y-0.5 group-hover:brightness-110' : ''
              }`}
            >
              {soldOut ? 'Sold Out' : past ? 'Ended' : 'Join Event'}
            </Button>
          </div>

          {/* Bottom-right Price Pill */}
          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-xs font-extrabold text-white">
            <AnimatedNumber
              value={event.ticketPrice}
              formatter={formatCurrency}
              animateOnMount
            />
          </span>
        </div>

        <div className="mt-3.5 px-1 pb-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#b6abff] flex items-center gap-1">
              <CategoryIcon category={event.category} className="w-3 h-3" />
              {formatCategoryLabel(event.category)}
            </span>
            <span className="text-[11px] font-mono text-[#938ea8]">{event.eventCode}</span>
          </div>

          <h3 className="font-bold text-[#f7f7fb] text-base leading-snug line-clamp-1 group-hover:text-[#c8f560] transition-colors">
            <HighlightText text={displayTitle} query={highlightQuery} />
          </h3>

          <p className="text-xs text-[#aba7bd] flex items-center gap-1.5 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-[#a99eff] shrink-0" aria-hidden="true" />
            <span className="truncate">
              <HighlightText text={event.venue} query={highlightQuery} />
            </span>
          </p>
        </div>
      </div>
    </motion.article>
  );
});
