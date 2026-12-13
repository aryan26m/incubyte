import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { EventItem } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import {
  formatCategoryLabel,
  formatCurrency,
  formatEventDisplayTitle,
  formatTimeOnly,
  isEventSoldOut
} from '../../utils/formatters';
import { Badge, Button, Card, LazyImage } from '../ui';

interface CalendarTimelineProps {
  events: EventItem[];
  onSelectEvent: (event: EventItem) => void;
}

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CalendarTimeline({ events, onSelectEvent }: CalendarTimelineProps) {
  const prefersReduced = usePrefersReducedMotion();

  const initialDate = useMemo(() => {
    if (events.length > 0) {
      return new Date(events[0].dateTime);
    }
    return new Date();
  }, [events]);

  const [selectedDay, setSelectedDay] = useState<string>(() => dayKey(initialDate));
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => {
    const start = new Date(initialDate);
    start.setDate(start.getDate() - start.getDay());
    return start;
  });

  const eventCountByDay = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const evt of events) {
      const k = dayKey(new Date(evt.dateTime));
      const list = map.get(k) ?? [];
      list.push(evt);
      map.set(k, list);
    }
    return map;
  }, [events]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekAnchor);
      d.setDate(weekAnchor.getDate() + i);
      return d;
    });
  }, [weekAnchor]);

  const shiftWeek = (deltaDays: number) => {
    const next = new Date(weekAnchor);
    next.setDate(next.getDate() + deltaDays);
    setWeekAnchor(next);
  };

  const jumpToEventDay = (iso: string) => {
    const d = new Date(iso);
    setSelectedDay(dayKey(d));
    const start = new Date(d);
    start.setDate(d.getDate() - d.getDay());
    setWeekAnchor(start);
  };

  const dayEvents = eventCountByDay.get(selectedDay) ?? [];
  const monthLabel = weekDays[3].toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const timelineHours = useMemo(() => {
    const baseHours = new Set([9, 11, 13, 15, 18, 20, 22]);
    for (const evt of dayEvents) {
      baseHours.add(new Date(evt.dateTime).getHours());
    }
    return Array.from(baseHours).sort((a, b) => a - b);
  }, [dayEvents]);

  return (
    <div className="space-y-6">
      {/* Month & 7-Day Selector */}
      <Card elevated className="p-5 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#938ea8]">
              Live Schedule
            </span>
            <h2 className="text-xl font-extrabold text-white">{monthLabel}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Previous week"
              onClick={() => shiftWeek(-7)}
              className="!w-9 !h-9"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Next week"
              onClick={() => shiftWeek(7)}
              className="!w-9 !h-9"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* 7-day strip */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
          {weekDays.map((date) => {
            const key = dayKey(date);
            const active = selectedDay === key;
            const hasEvents = (eventCountByDay.get(key)?.length ?? 0) > 0;
            const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });

            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedDay(key)}
                className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-white/5 transition cursor-pointer"
              >
                <span className="text-[11px] font-medium text-[#938ea8]">{weekday}</span>
                <span
                  className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    active ? 'text-[#0a0a0f]' : 'text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="calendar-day-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#c8f560] shadow-[0_0_20px_rgba(200,245,96,0.35)] -z-10"
                    />
                  )}
                  {date.getDate()}
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full transition ${
                    hasEvents ? 'bg-[#c8f560]' : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Quick Jump Dates */}
        {events.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-3 border-t border-white/8">
            <span className="text-[11px] font-medium text-[#938ea8] shrink-0">
              Scheduled dates:
            </span>
            {Array.from(eventCountByDay.entries()).map(([k, list]) => (
              <button
                key={k}
                type="button"
                onClick={() => jumpToEventDay(list[0].dateTime)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedDay === k
                    ? 'bg-[#7c6bff] text-white shadow-[0_4px_16px_rgba(124,107,255,0.35)]'
                    : 'bg-[#1c1a27] text-[#aba7bd] hover:text-white border border-white/8'
                }`}
              >
                {new Date(list[0].dateTime).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                })}{' '}
                ({list.length})
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Hourly Timeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Upcoming events</h3>
          <span className="text-xs text-[#938ea8]">
            {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'} on{' '}
            {new Date(`${selectedDay}T12:00:00`).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric'
            })}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {dayEvents.length === 0 ? (
            <motion.div
              key={`empty-${selectedDay}`}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
            >
              <Card className="p-8 text-center space-y-2.5">
                <CalendarIcon className="w-8 h-8 text-[#a99eff] mx-auto" aria-hidden="true" />
                <p className="text-sm font-bold text-white">No events scheduled for this day</p>
                <p className="text-xs text-[#938ea8]">
                  Pick one of the highlighted dates above to inspect the live schedule.
                </p>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key={`timeline-${selectedDay}`}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
            >
              <Card className="p-4 sm:p-5 space-y-4">
                {timelineHours.map((hour) => {
                  const uniqueSlotEvents = dayEvents.filter(
                    (evt) => new Date(evt.dateTime).getHours() === hour
                  );

                  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
                  const label = `${String(displayHour).padStart(2, '0')}:00 ${
                    hour >= 12 ? 'pm' : 'am'
                  }`;

                  return (
                    <div key={hour} className="flex items-start gap-3 sm:gap-4">
                      <span className="w-16 shrink-0 text-xs font-semibold text-[#938ea8] pt-2">
                        {label}
                      </span>
                      <div className="flex-1 min-h-[44px] border-t border-dashed border-white/10 pt-2.5 space-y-2.5">
                        {uniqueSlotEvents.map((event, idx) => {
                          const soldOut = isEventSoldOut(event.seatsAvailable);
                          const displayTitle = formatEventDisplayTitle(event.name, soldOut);
                          return (
                            <motion.div
                              key={event.id}
                              initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              whileHover={prefersReduced ? undefined : { y: -2 }}
                              onClick={() => onSelectEvent(event)}
                              className="rounded-2xl bg-[#1c1a27]/90 hover:bg-[#252234] border border-white/10 hover:border-[#c8f560]/35 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <LazyImage
                                  src={event.imageUrl}
                                  alt={displayTitle}
                                  containerClassName="w-16 h-12 !aspect-auto rounded-xl shrink-0"
                                  imgClassName={soldOut ? 'grayscale opacity-75' : ''}
                                />
                                <div className="min-w-0 space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="violet" className="py-0.5 text-[10px]">
                                      <CategoryIcon category={event.category} className="w-3 h-3" />
                                      <span>{formatCategoryLabel(event.category)}</span>
                                    </Badge>
                                    {soldOut && (
                                      <Badge variant="danger" className="py-0.5 text-[10px]">
                                        Sold Out
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="font-bold text-sm text-white truncate">
                                    {displayTitle}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#aba7bd]">
                                    <span className="inline-flex items-center gap-1">
                                      <span className="w-2 h-2 rounded-full bg-[#c8f560]" />
                                      {formatTimeOnly(event.dateTime)}
                                    </span>
                                    <span>•</span>
                                    <span className="inline-flex items-center gap-1 truncate">
                                      <MapPin className="w-3 h-3 text-[#a99eff]" aria-hidden="true" />
                                      {event.venue}
                                    </span>
                                    <span>•</span>
                                    <span className="font-bold text-white">
                                      {formatCurrency(event.ticketPrice)}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <Button
                                type="button"
                                variant="violet"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectEvent(event);
                                }}
                                className="shrink-0 self-end sm:self-center"
                              >
                                See Tickets
                              </Button>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
