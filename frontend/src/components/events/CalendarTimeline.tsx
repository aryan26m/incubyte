import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import type { EventItem } from '../../types';
import { formatCurrency, formatTimeOnly } from '../../utils/formatters';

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

  const timelineHours = [9, 11, 13, 15, 18, 20, 22];

  return (
    <div className="space-y-6">
      {/* Month & 7-Day Strip (Screen 3 exact layout) */}
      <div className="rounded-3xl bg-[#15141D] border border-white/10 p-5 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold text-white">{monthLabel}</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous week"
              onClick={() => shiftWeek(-7)}
              className="w-8 h-8 rounded-full bg-[#1D1B28] hover:bg-[#292638] text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next week"
              onClick={() => shiftWeek(7)}
              className="w-8 h-8 rounded-full bg-[#1D1B28] hover:bg-[#292638] text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 7-day selector */}
        <div className="grid grid-cols-7 gap-2 text-center">
          {weekDays.map((date) => {
            const key = dayKey(date);
            const active = selectedDay === key;
            const hasEvents = (eventCountByDay.get(key)?.length ?? 0) > 0;
            const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDay(key)}
                className="flex flex-col items-center gap-1.5 py-2 rounded-2xl hover:bg-white/5 transition cursor-pointer"
              >
                <span className="text-[11px] font-medium text-[#9895A6]">{weekday}</span>
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition ${
                    active
                      ? 'bg-[#C8F560] text-[#0B0A0F] shadow-[0_0_20px_rgba(200,245,96,0.35)]'
                      : 'text-white'
                  }`}
                >
                  {date.getDate()}
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    hasEvents ? 'bg-[#C8F560]' : 'bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Quick Jump Dates with Scheduled Events */}
        {events.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-white/8">
            <span className="text-[11px] text-[#9895A6] shrink-0">Scheduled dates:</span>
            {Array.from(eventCountByDay.entries()).map(([k, list]) => (
              <button
                key={k}
                type="button"
                onClick={() => jumpToEventDay(list[0].dateTime)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                  selectedDay === k
                    ? 'bg-[#6D5DF6] text-white'
                    : 'bg-[#1D1B28] text-[#9895A6] hover:text-white'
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
      </div>

      {/* Upcoming Events Hourly Timeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">Upcoming events</h3>
          <span className="text-xs text-[#9895A6]">
            {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'} on{' '}
            {new Date(`${selectedDay}T12:00:00`).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric'
            })}
          </span>
        </div>

        {dayEvents.length === 0 ? (
          <div className="rounded-3xl bg-[#15141D] border border-white/8 p-8 text-center space-y-2">
            <CalendarIcon className="w-7 h-7 text-[#8A7BFF] mx-auto" />
            <p className="text-sm font-semibold text-white">No events scheduled for this day</p>
            <p className="text-xs text-[#9895A6]">
              Pick one of the highlighted dates above to inspect the live schedule.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#15141D] border border-white/8 p-4 sm:p-5 space-y-4">
            {timelineHours.map((hour) => {
              const slotEvents = dayEvents.filter((evt) => {
                const h = new Date(evt.dateTime).getHours();
                return Math.abs(h - hour) <= 1 && (hour === 9 || h >= hour - 1);
              });

              const uniqueSlotEvents = slotEvents.filter((evt) => {
                const h = new Date(evt.dateTime).getHours();
                const closest = timelineHours.reduce((best, cand) =>
                  Math.abs(h - cand) < Math.abs(h - best) ? cand : best
                );
                return closest === hour;
              });

              const label = `${hour > 12 ? String(hour - 12).padStart(2, '0') : String(hour).padStart(2, '0')}:00 ${
                hour >= 12 ? 'pm' : 'am'
              }`;

              return (
                <div key={hour} className="flex items-start gap-4">
                  <span className="w-16 shrink-0 text-xs font-medium text-[#7D7A8D] pt-2">
                    {label}
                  </span>
                  <div className="flex-1 min-h-[44px] border-t border-dashed border-white/10 pt-2 space-y-2">
                    {uniqueSlotEvents.map((event) => (
                      <div
                        key={event.id}
                        onClick={() => onSelectEvent(event)}
                        className="rounded-2xl bg-[#1D1B28] hover:bg-[#252234] border border-white/10 p-3 flex items-center justify-between gap-3 cursor-pointer transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={event.imageUrl}
                            alt={event.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-white truncate">{event.name}</p>
                            <div className="flex items-center gap-2 text-xs text-[#9895A6] mt-0.5">
                              <span className="w-2 h-2 rounded-full bg-[#C8F560]" />
                              <span>{formatTimeOnly(event.dateTime)}</span>
                              <span>•</span>
                              <span>{formatCurrency(event.ticketPrice)}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectEvent(event);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#6D5DF6]/35 hover:bg-[#6D5DF6]/55 text-xs font-semibold text-[#DED8FF] shrink-0 cursor-pointer"
                        >
                          See Tickets
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
