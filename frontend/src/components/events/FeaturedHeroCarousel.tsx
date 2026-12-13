import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, MapPin, Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { EventItem } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import {
  formatCategoryLabel,
  formatCurrency,
  formatEventDisplayTitle,
  formatFullDateTime,
  isEventBookable,
  isEventPast,
  isEventSoldOut,
  isLowSeats
} from '../../utils/formatters';
import { AnimatedNumber, Badge, Button, LazyImage } from '../ui';

interface FeaturedHeroCarouselProps {
  events: EventItem[];
  onSelectEvent: (event: EventItem) => void;
  onBookEvent: (event: EventItem) => void;
}

export function FeaturedHeroCarousel({
  events,
  onSelectEvent,
  onBookEvent
}: FeaturedHeroCarouselProps) {
  const featured = events.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReduced = usePrefersReducedMotion();

  const safeIndex = featured.length > 0 ? activeIndex % featured.length : 0;

  useEffect(() => {
    if (featured.length <= 1 || paused || prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [featured.length, paused, prefersReduced]);

  if (featured.length === 0) return null;

  const current = featured[safeIndex];
  const soldOut = isEventSoldOut(current.seatsAvailable);
  const past = isEventPast(current.dateTime);
  const bookable = isEventBookable(current);
  const lowSeats = isLowSeats(current.seatsAvailable);
  const displayTitle = formatEventDisplayTitle(current.name, soldOut);

  return (
    <section
      aria-label="Featured live events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative rounded-3xl overflow-hidden glass-elevated"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={prefersReduced ? false : { opacity: 0, scale: 1.01 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-h-[290px] sm:min-h-[340px] flex flex-col justify-end"
        >
          <div className="absolute inset-0">
            <LazyImage
              src={current.imageUrl}
              alt={displayTitle}
              eager
              containerClassName="!aspect-auto h-full w-full"
              imgClassName={soldOut ? 'grayscale opacity-65' : ''}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/65 to-black/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0f]/85 via-transparent to-transparent" />
          </div>

          {soldOut && (
            <div
              aria-hidden="true"
              className="absolute top-6 -right-10 rotate-45 bg-rose-500 text-white text-[11px] font-extrabold uppercase tracking-widest px-12 py-1 shadow-xl z-10"
            >
              Sold Out
            </div>
          )}

          {/* Top Bar inside Hero */}
          <div className="relative z-10 p-5 sm:p-7 pb-0 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lime" className="font-bold">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>Featured</span>
              </Badge>
              <Badge variant="glass">
                <CategoryIcon category={current.category} className="w-3.5 h-3.5 text-[#c8f560]" />
                <span>{formatCategoryLabel(current.category)}</span>
              </Badge>
              {lowSeats && (
                <Badge variant="warning" pulse>
                  Only {current.seatsAvailable} seats left
                </Badge>
              )}
            </div>

            {featured.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous featured event"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + featured.length) % featured.length)
                  }
                  className="w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next featured event"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % featured.length)}
                  className="w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Hero Bottom Details */}
          <div className="relative z-10 p-5 sm:p-7 mt-auto flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <h2
                onClick={() => onSelectEvent(current)}
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#f7f7fb] tracking-tight leading-tight cursor-pointer hover:text-[#c8f560] transition-colors"
              >
                {displayTitle}
              </h2>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#c7c3d6]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#c8f560]" aria-hidden="true" />
                  <span>{formatFullDateTime(current.dateTime)}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#a99eff]" aria-hidden="true" />
                  <span>{current.venue}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="px-3.5 py-2 rounded-2xl bg-black/55 backdrop-blur-md border border-white/12">
                <span className="block text-[10px] uppercase tracking-wider text-[#938ea8]">
                  From
                </span>
                <span className="text-base sm:text-lg font-extrabold text-[#c8f560]">
                  <AnimatedNumber
                    value={current.ticketPrice}
                    formatter={formatCurrency}
                    animateOnMount
                  />
                </span>
              </div>

              <Button variant="secondary" onClick={() => onSelectEvent(current)}>
                Details
              </Button>

              <Button
                variant={bookable ? 'primary' : 'secondary'}
                disabled={!bookable}
                onClick={() => onBookEvent(current)}
              >
                {soldOut ? 'Sold Out' : past ? 'Ended' : 'Join Event'}
              </Button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Progress Dots */}
      {featured.length > 1 && (
        <div className="relative z-10 px-5 sm:px-7 pb-4 pt-1 flex items-center justify-center gap-2 bg-[#0a0a0f]/80">
          {featured.map((item, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Featured slide ${idx + 1}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? 'w-8 bg-[#c8f560]' : 'w-2 bg-white/25 hover:bg-white/45'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
