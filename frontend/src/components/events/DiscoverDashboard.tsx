import { useState, type FormEvent } from 'react';
import {
  ChevronDown,
  MapPin,
  Music,
  Search,
  SlidersHorizontal,
  Sparkles,
  Ticket,
  X
} from 'lucide-react';
import type { EventCategory, EventItem, EventSearchParams } from '../../types';
import {
  formatCategoryLabel,
  formatCurrency,
  formatShortDate,
  isEventBookable,
  isEventPast,
  isEventSoldOut
} from '../../utils/formatters';

interface DiscoverDashboardProps {
  events: EventItem[];
  loading: boolean;
  error?: string | null;
  exploreMode?: boolean;
  onSearch: (params: EventSearchParams) => void;
  onSelectEvent: (event: EventItem) => void;
  onBookEvent: (event: EventItem) => void;
}

const CATEGORIES: Array<EventCategory | 'all'> = [
  'all',
  'concert',
  'conference',
  'sports',
  'theatre',
  'cinema',
  'social'
];

export function DiscoverDashboard({
  events,
  loading,
  error = null,
  exploreMode = false,
  onSearch,
  onSelectEvent,
  onBookEvent
}: DiscoverDashboardProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');
  const [showFilters, setShowFilters] = useState(exploreMode);
  const [venueFilter, setVenueFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [timeframe, setTimeframe] = useState<'all' | 'week' | 'month'>('all');
  const [showAllPopular, setShowAllPopular] = useState(false);

  const emitSearch = (overrides: Partial<EventSearchParams> = {}) => {
    onSearch({
      q: overrides.q !== undefined ? overrides.q : query || undefined,
      category:
        overrides.category !== undefined
          ? overrides.category
          : selectedCategory === 'all'
            ? undefined
            : selectedCategory,
      venue: overrides.venue !== undefined ? overrides.venue : venueFilter || undefined,
      startDate: overrides.startDate !== undefined ? overrides.startDate : startDate || undefined,
      endDate: overrides.endDate !== undefined ? overrides.endDate : endDate || undefined,
      minPrice:
        overrides.minPrice !== undefined
          ? overrides.minPrice
          : minPrice !== ''
            ? Number(minPrice)
            : undefined,
      maxPrice:
        overrides.maxPrice !== undefined
          ? overrides.maxPrice
          : maxPrice !== ''
            ? Number(maxPrice)
            : undefined
    });
  };

  const handleCategoryClick = (category: EventCategory | 'all') => {
    setSelectedCategory(category);
    emitSearch({ category });
  };

  const handleTimeframeChange = (next: 'all' | 'week' | 'month') => {
    setTimeframe(next);
    if (next === 'all') {
      setStartDate('');
      setEndDate('');
      emitSearch({ startDate: undefined, endDate: undefined });
      return;
    }
    const now = new Date();
    const end = new Date();
    end.setDate(now.getDate() + (next === 'week' ? 7 : 30));
    const startIso = now.toISOString();
    const endIso = end.toISOString();
    setStartDate(startIso.slice(0, 10));
    setEndDate(endIso.slice(0, 10));
    emitSearch({ startDate: startIso, endDate: endIso });
  };

  const handleFilterSubmit = (e: FormEvent) => {
    e.preventDefault();
    emitSearch();
  };

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setVenueFilter('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    setTimeframe('all');
    onSearch({});
  };

  const nearestEvents = events.slice(0, 6);
  const popularEvents = showAllPopular ? events : events.slice(0, 6);

  return (
    <div className="space-y-7">
      {/* Search + Vibrant Lime Filter Trigger (matching reference photo) */}
      <div className="space-y-3">
        <form onSubmit={handleFilterSubmit} className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9895A6] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Search events"
              value={query}
              onChange={(e) => {
                const nextVal = e.target.value;
                setQuery(nextVal);
                emitSearch({ q: nextVal || undefined });
              }}
              placeholder="Search..."
              className="w-full rounded-2xl bg-[#161520] border border-white/10 pl-11 pr-4 py-3.5 text-sm text-white placeholder-[#7D7A8D] focus:outline-none focus:border-[#C8F560] transition"
            />
          </div>

          <button
            type="button"
            aria-label="Toggle advanced filters"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((prev) => !prev)}
            className="w-12 h-12 shrink-0 rounded-2xl bg-[#C8F560] hover:bg-[#D5FA7C] text-[#0B0A0F] flex items-center justify-center transition shadow-[0_8px_24px_rgba(200,245,96,0.22)] cursor-pointer"
          >
            {showFilters ? <X className="w-5 h-5" /> : <SlidersHorizontal className="w-5 h-5" />}
          </button>
        </form>

        {/* Collapsible Advanced Filters (Venue, Date Range, Price Range) */}
        {showFilters && (
          <form
            onSubmit={handleFilterSubmit}
            className="rounded-3xl bg-[#15141D] border border-white/10 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
          >
            <div className="lg:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-[#9895A6] mb-1">
                Venue
              </label>
              <input
                type="text"
                value={venueFilter}
                onChange={(e) => setVenueFilter(e.target.value)}
                placeholder="Manchester, Arena..."
                className="w-full rounded-xl bg-[#0B0A0F] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8F560]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#9895A6] mb-1">
                From Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl bg-[#0B0A0F] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8F560]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#9895A6] mb-1">
                To Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl bg-[#0B0A0F] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8F560]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#9895A6] mb-1">
                Min ($)
              </label>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl bg-[#0B0A0F] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8F560]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#9895A6] mb-1">
                Max ($)
              </label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="500"
                className="w-full rounded-xl bg-[#0B0A0F] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C8F560]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-6 flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-full bg-[#1D1B28] hover:bg-[#272436] text-xs font-semibold text-[#9895A6] hover:text-white transition cursor-pointer"
              >
                Reset
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#C8F560] hover:bg-[#D5FA7C] text-xs font-bold text-[#0B0A0F] transition cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Category Pills (matching reference photo) */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-white tracking-tight">Category</h2>
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition border cursor-pointer ${
                  active
                    ? 'bg-[#262335] text-white border-[#C8F560]/60 shadow-[0_0_20px_rgba(200,245,96,0.14)]'
                    : 'bg-[#15141D] text-[#9895A6] border-white/8 hover:text-white hover:border-white/20'
                }`}
              >
                {formatCategoryLabel(category)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Error alert for invalid filter range / network errors */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 rounded-3xl bg-[#15141D] border border-white/5 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && events.length === 0 && (
        <div className="rounded-3xl bg-[#15141D] border border-white/10 p-10 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#C8F560] mx-auto" />
          <h3 className="text-lg font-bold text-white">No matching upcoming events</h3>
          <p className="text-sm text-[#9895A6] max-w-md mx-auto">
            Try clearing your search filters or switching categories to explore upcoming live shows.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-5 py-2.5 rounded-full bg-[#C8F560] text-[#0B0A0F] text-xs font-bold cursor-pointer"
          >
            Show All Upcoming Events
          </button>
        </div>
      )}

      {/* Nearest Events Carousel / Grid (Screen 1 primary cards) */}
      {!loading && nearestEvents.length > 0 && !exploreMode && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white tracking-tight">Nearest Events</h2>
            <div className="relative">
              <select
                aria-label="Filter timeframe"
                value={timeframe}
                onChange={(e) => handleTimeframeChange(e.target.value as 'all' | 'week' | 'month')}
                className="appearance-none bg-transparent pr-5 text-xs font-medium text-[#9895A6] hover:text-white focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-[#15141D]">
                  All upcoming
                </option>
                <option value="week" className="bg-[#15141D]">
                  This week
                </option>
                <option value="month" className="bg-[#15141D]">
                  This month
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#9895A6] pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
            {nearestEvents.map((event) => {
              const soldOut = isEventSoldOut(event.seatsAvailable);
              const past = isEventPast(event.dateTime);
              const bookable = isEventBookable(event);

              return (
                <article
                  key={event.id}
                  className="min-w-[272px] sm:min-w-[300px] md:min-w-0 snap-start rounded-3xl bg-[#15141D] border border-white/8 hover:border-[#C8F560]/35 p-3 transition group flex flex-col justify-between"
                >
                  <div>
                    <div
                      onClick={() => onSelectEvent(event)}
                      className="relative h-44 rounded-2xl overflow-hidden cursor-pointer"
                    >
                      <img
                        src={event.imageUrl}
                        alt={event.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0F]/85 via-black/15 to-black/30" />

                      {/* Top frosted date badge */}
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[11px] font-medium text-white flex items-center gap-1.5">
                        <Music className="w-3 h-3 text-[#C8F560]" />
                        <span>{formatShortDate(event.dateTime)}</span>
                      </div>

                      {/* Seats badge */}
                      <div
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full backdrop-blur-md text-[11px] font-semibold ${
                          soldOut
                            ? 'bg-rose-500/80 text-white'
                            : 'bg-black/55 text-[#C8F560] border border-white/10'
                        }`}
                      >
                        {soldOut ? 'Sold Out' : `${event.seatsAvailable} seats`}
                      </div>

                      {/* Overlapping Lime Join / Book CTA (iconic motif from photo!) */}
                      <button
                        type="button"
                        disabled={!bookable}
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookEvent(event);
                        }}
                        className={`absolute bottom-3 left-3 px-4 py-1.5 rounded-full text-xs font-bold transition shadow-lg ${
                          bookable
                            ? 'bg-[#C8F560] hover:bg-[#D5FA7C] text-[#0B0A0F] cursor-pointer'
                            : 'bg-[#282636] text-[#8E8B9E] cursor-not-allowed'
                        }`}
                      >
                        {soldOut ? 'Sold Out' : past ? 'Ended' : 'Join Event'}
                      </button>

                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-bold text-white">
                        {formatCurrency(event.ticketPrice)}
                      </span>
                    </div>

                    <div
                      onClick={() => onSelectEvent(event)}
                      className="mt-3 px-1 space-y-1 cursor-pointer"
                    >
                      <h3 className="font-bold text-white text-base leading-snug line-clamp-1 group-hover:text-[#C8F560] transition">
                        {event.name}
                      </h3>
                      <p className="text-xs text-[#9895A6] flex items-center gap-1.5 line-clamp-1">
                        <MapPin className="w-3.5 h-3.5 text-[#8A7BFF] shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Popular Events / Full List (matching bottom section of Screen 1) */}
      {!loading && popularEvents.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white tracking-tight">
              {exploreMode ? `All Upcoming Events (${events.length})` : 'Popular Events'}
            </h2>
            {!exploreMode && events.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllPopular((prev) => !prev)}
                className="text-xs font-medium text-[#9895A6] hover:text-[#C8F560] transition cursor-pointer"
              >
                {showAllPopular ? 'Show less' : 'See all'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {(exploreMode ? events : popularEvents).map((event) => {
              const soldOut = isEventSoldOut(event.seatsAvailable);
              const past = isEventPast(event.dateTime);
              const bookable = isEventBookable(event);

              return (
                <article
                  key={`pop-${event.id}`}
                  onClick={() => onSelectEvent(event)}
                  className="rounded-3xl bg-[#15141D] border border-white/8 hover:border-[#6D5DF6]/50 p-3 flex items-center gap-3.5 cursor-pointer transition group"
                >
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0">
                    <img
                      src={event.imageUrl}
                      alt={event.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-x-1 bottom-1 py-0.5 rounded-lg bg-black/70 backdrop-blur-sm text-[10px] font-medium text-white text-center">
                      {formatShortDate(event.dateTime)}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#6D5DF6]/20 text-[#A99EFF] whitespace-nowrap shrink-0">
                        {formatCategoryLabel(event.category)}
                      </span>
                      <span className="text-[11px] text-[#7D7A8D] font-mono whitespace-nowrap truncate">
                        {event.eventCode}
                      </span>
                    </div>
                    <h3 className="font-bold text-white text-sm sm:text-base truncate group-hover:text-[#C8F560] transition">
                      {event.name}
                    </h3>
                    <p className="text-xs text-[#9895A6] flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#8A7BFF] shrink-0" />
                      <span className="truncate">{event.venue}</span>
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0 pl-2">
                    <span className="text-sm sm:text-base font-extrabold text-white">
                      {formatCurrency(event.ticketPrice)}
                    </span>
                    <button
                      type="button"
                      disabled={!bookable}
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookEvent(event);
                      }}
                      className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                        bookable
                          ? 'bg-[#C8F560] hover:bg-[#D5FA7C] text-[#0B0A0F] cursor-pointer'
                          : 'bg-[#262335] text-[#7D7A8D] cursor-not-allowed'
                      }`}
                    >
                      <Ticket className="w-3 h-3" />
                      <span>{soldOut ? 'Sold Out' : past ? 'Ended' : 'Book'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
