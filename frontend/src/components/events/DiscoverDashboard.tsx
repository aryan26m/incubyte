import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
  X
} from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { EventCategory, EventItem, EventSearchParams } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import { formatCategoryLabel } from '../../utils/formatters';
import {
  Button,
  EventCardSkeleton,
  EventListSkeleton,
  Section
} from '../ui';
import { EventCard } from './EventCard';
import { FeaturedHeroCarousel } from './FeaturedHeroCarousel';

interface DiscoverDashboardProps {
  events: EventItem[];
  loading: boolean;
  error?: string | null;
  exploreMode?: boolean;
  onSearch: (params: EventSearchParams) => void;
  onSelectEvent: (event: EventItem) => void;
  onBookEvent: (event: EventItem) => void;
}

type SortOption = 'soonest' | 'price-asc' | 'price-desc' | 'seats-desc' | 'name-asc';
type ViewMode = 'grid' | 'list';

const CATEGORIES: Array<EventCategory | 'all'> = [
  'all',
  'concert',
  'conference',
  'sports',
  'theatre',
  'cinema',
  'social'
];

const RECENT_SEARCHES_KEY = 'eventify_recent_searches';

function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}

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
  const [sortBy, setSortBy] = useState<SortOption>('soonest');
  const [viewMode, setViewMode] = useState<ViewMode>(exploreMode ? 'list' : 'grid');
  const [showAllPopular, setShowAllPopular] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => readRecentSearches());

  const prefersReduced = usePrefersReducedMotion();
  const debounceRef = useRef<number | null>(null);
  const trendingRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (trimmed.length < 2) return;
    setRecentSearches((prev) => {
      const next = [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(
        0,
        5
      );
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const removeRecentSearch = (term: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item !== term);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore storage errors
    }
  };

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

  const handleQueryChange = (nextVal: string) => {
    setQuery(nextVal);
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      emitSearch({ q: nextVal || undefined });
      if (nextVal.trim().length >= 2) {
        saveRecentSearch(nextVal);
      }
    }, 220);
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
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    if (query.trim().length >= 2) {
      saveRecentSearch(query);
    }
    emitSearch();
  };

  const handleResetFilters = () => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    setQuery('');
    setSelectedCategory('all');
    setVenueFilter('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    setTimeframe('all');
    setSortBy('soonest');
    onSearch({});
  };

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    switch (sortBy) {
      case 'price-asc':
        return copy.sort((a, b) => a.ticketPrice - b.ticketPrice);
      case 'price-desc':
        return copy.sort((a, b) => b.ticketPrice - a.ticketPrice);
      case 'seats-desc':
        return copy.sort((a, b) => b.seatsAvailable - a.seatsAvailable);
      case 'name-asc':
        return copy.sort((a, b) => a.name.localeCompare(b.name));
      case 'soonest':
      default:
        return copy.sort(
          (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
        );
    }
  }, [events, sortBy]);

  const trendingEvents = useMemo(() => {
    return [...events]
      .sort((a, b) => {
        const aRemainingRatio = a.totalSeats > 0 ? a.seatsAvailable / a.totalSeats : 1;
        const bRemainingRatio = b.totalSeats > 0 ? b.seatsAvailable / b.totalSeats : 1;
        return aRemainingRatio - bRemainingRatio;
      })
      .slice(0, 6);
  }, [events]);

  const visibleGridEvents = exploreMode
    ? sortedEvents
    : showAllPopular
      ? sortedEvents
      : sortedEvents.slice(0, 6);

  const scrollTrending = (direction: -1 | 1) => {
    if (!trendingRailRef.current) return;
    trendingRailRef.current.scrollBy({ left: direction * 320, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Search Bar & Advanced Filters */}
      <div className="space-y-3">
        <form onSubmit={handleFilterSubmit} className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#938ea8] absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search events"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder={
                exploreMode
                  ? 'Instant search by title, artist, venue, or code...'
                  : 'Search concerts, sports, cinema, venues...'
              }
              className="w-full rounded-2xl glass-panel pl-11 pr-10 py-3.5 text-sm text-white placeholder-[#8b86a0] focus:border-[#c8f560] transition"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => {
                  setQuery('');
                  emitSearch({ q: undefined });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-white/10 text-[#938ea8] hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <Button
            type="button"
            variant="primary"
            aria-label="Toggle advanced filters"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((prev) => !prev)}
            className="w-12 h-12 !p-0 !rounded-2xl shrink-0"
          >
            {showFilters ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
            )}
          </Button>
        </form>

        {/* Recent Searches Bar (prominent on Search tab) */}
        {exploreMode && recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#938ea8]">
              <Clock className="w-3 h-3 text-[#a99eff]" aria-hidden="true" />
              Recent:
            </span>
            {recentSearches.map((term) => (
              <div
                key={term}
                className="inline-flex items-center rounded-full bg-[#15141e] border border-white/10 text-xs text-[#aba7bd] hover:border-[#c8f560]/40 transition"
              >
                <button
                  type="button"
                  onClick={() => {
                    setQuery(term);
                    emitSearch({ q: term });
                  }}
                  className="pl-3 pr-1.5 py-1 hover:text-white cursor-pointer"
                >
                  {term}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${term} from recent searches`}
                  onClick={() => removeRecentSearch(term)}
                  className="pr-2 py-1 text-[#938ea8] hover:text-rose-300 cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-[11px] font-semibold text-[#938ea8] hover:text-[#c8f560] transition cursor-pointer ml-1"
            >
              Clear
            </button>
          </div>
        )}

        {/* Collapsible Advanced Filters Drawer */}
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.form
              initial={prefersReduced ? false : { opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, height: 0, y: -6 }}
              transition={{ duration: 0.24 }}
              onSubmit={handleFilterSubmit}
              className="overflow-hidden"
            >
              <div className="rounded-3xl glass-panel p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="lg:col-span-2">
                  <label
                    htmlFor="filter-venue"
                    className="block text-[11px] uppercase tracking-wider text-[#938ea8] mb-1"
                  >
                    Venue
                  </label>
                  <input
                    id="filter-venue"
                    type="text"
                    value={venueFilter}
                    onChange={(e) => setVenueFilter(e.target.value)}
                    placeholder="Manchester, Arena..."
                    className="w-full rounded-xl bg-[#0a0a0f]/90 border border-white/10 px-3 py-2 text-xs text-white focus:border-[#c8f560]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-start-date"
                    className="block text-[11px] uppercase tracking-wider text-[#938ea8] mb-1"
                  >
                    From Date
                  </label>
                  <input
                    id="filter-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl bg-[#0a0a0f]/90 border border-white/10 px-3 py-2 text-xs text-white focus:border-[#c8f560]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-end-date"
                    className="block text-[11px] uppercase tracking-wider text-[#938ea8] mb-1"
                  >
                    To Date
                  </label>
                  <input
                    id="filter-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl bg-[#0a0a0f]/90 border border-white/10 px-3 py-2 text-xs text-white focus:border-[#c8f560]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-min-price"
                    className="block text-[11px] uppercase tracking-wider text-[#938ea8] mb-1"
                  >
                    Min ($)
                  </label>
                  <input
                    id="filter-min-price"
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl bg-[#0a0a0f]/90 border border-white/10 px-3 py-2 text-xs text-white focus:border-[#c8f560]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-max-price"
                    className="block text-[11px] uppercase tracking-wider text-[#938ea8] mb-1"
                  >
                    Max ($)
                  </label>
                  <input
                    id="filter-max-price"
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="500"
                    className="w-full rounded-xl bg-[#0a0a0f]/90 border border-white/10 px-3 py-2 text-xs text-white focus:border-[#c8f560]"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-6 flex items-center justify-end gap-2 pt-1">
                  <Button type="button" variant="secondary" size="sm" onClick={handleResetFilters}>
                    Reset
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Apply Filters
                  </Button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Featured Hero Carousel (Discover Mode) */}
      {!exploreMode && !loading && sortedEvents.length > 0 && (
        <FeaturedHeroCarousel
          events={sortedEvents}
          onSelectEvent={onSelectEvent}
          onBookEvent={onBookEvent}
        />
      )}

      {/* Sticky Category & Sort Filter Bar */}
      <div className="sticky top-[64px] z-20 rounded-3xl glass-panel p-3 sm:p-3.5 space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategoryClick(category)}
                className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-[#0a0a0f]' : 'text-[#aba7bd] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="category-chip-highlight"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#c8f560] shadow-[0_4px_18px_rgba(200,245,96,0.28)] -z-10"
                  />
                )}
                <CategoryIcon
                  category={category}
                  className={`w-3.5 h-3.5 ${active ? 'text-[#0a0a0f]' : 'text-[#c8f560]'}`}
                />
                <span>{formatCategoryLabel(category)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
          <p className="text-xs text-[#938ea8]">
            {loading ? (
              'Loading upcoming events...'
            ) : (
              <>
                Showing <span className="font-bold text-white">{sortedEvents.length}</span>{' '}
                {sortedEvents.length === 1 ? 'event' : 'events'}
                {query.trim() && (
                  <>
                    {' '}
                    for <span className="text-[#c8f560] font-semibold">“{query.trim()}”</span>
                  </>
                )}
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timeframe Filter */}
            <div className="relative">
              <select
                aria-label="Filter timeframe"
                value={timeframe}
                onChange={(e) =>
                  handleTimeframeChange(e.target.value as 'all' | 'week' | 'month')
                }
                className="appearance-none rounded-full bg-[#0a0a0f]/90 border border-white/10 pl-3.5 pr-7 py-1.5 text-xs font-semibold text-[#aba7bd] hover:text-white cursor-pointer"
              >
                <option value="all" className="bg-[#14131c]">
                  All upcoming
                </option>
                <option value="week" className="bg-[#14131c]">
                  This week
                </option>
                <option value="month" className="bg-[#14131c]">
                  This month
                </option>
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#938ea8] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <ArrowUpDown
                className="w-3.5 h-3.5 text-[#c8f560] pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <select
                aria-label="Sort events"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none rounded-full bg-[#0a0a0f]/90 border border-white/10 pl-8 pr-7 py-1.5 text-xs font-semibold text-[#aba7bd] hover:text-white cursor-pointer"
              >
                <option value="soonest" className="bg-[#14131c]">
                  Sort: Soonest
                </option>
                <option value="price-asc" className="bg-[#14131c]">
                  Price: Low to High
                </option>
                <option value="price-desc" className="bg-[#14131c]">
                  Price: High to Low
                </option>
                <option value="seats-desc" className="bg-[#14131c]">
                  Most Seats Left
                </option>
                <option value="name-asc" className="bg-[#14131c]">
                  Name: A to Z
                </option>
              </select>
              <ChevronDown
                className="w-3.5 h-3.5 text-[#938ea8] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            {/* Grid / List View Toggle */}
            <div
              role="group"
              aria-label="Event layout view"
              className="flex items-center rounded-full bg-[#0a0a0f]/90 border border-white/10 p-0.5"
            >
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#c8f560] text-[#0a0a0f]'
                    : 'text-[#938ea8] hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#c8f560] text-[#0a0a0f]'
                    : 'text-[#938ea8] hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {/* Shimmer Loading Skeletons */}
      {loading && (
        <div className="space-y-6">
          {viewMode === 'list' ? (
            <div className="grid grid-cols-1 gap-3.5">
              {[1, 2, 3, 4].map((i) => (
                <EventListSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Animated Empty State */}
      {!loading && sortedEvents.length === 0 && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl glass-panel p-10 text-center space-y-3"
        >
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-12 h-12 rounded-2xl bg-[#1e1c2a] border border-white/10 text-[#c8f560] flex items-center justify-center mx-auto"
          >
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </motion.div>
          <h3 className="text-lg font-bold text-white">
            {query.trim()
              ? `No events matched “${query.trim()}”`
              : 'No matching upcoming events'}
          </h3>
          <p className="text-sm text-[#938ea8] max-w-md mx-auto">
            Try clearing your search filters or switching categories to explore upcoming live shows.
          </p>
          <Button type="button" variant="primary" onClick={handleResetFilters}>
            Show All Upcoming Events
          </Button>
        </motion.div>
      )}

      {/* Trending Horizontal Snap-Scroll Row (Discover Mode) */}
      {!loading && trendingEvents.length > 0 && !exploreMode && (
        <Section
          title="Trending Now"
          subtitle="Fast-filling seats across Manchester"
          icon={<Flame className="w-4 h-4" aria-hidden="true" />}
          action={
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Scroll trending left"
                onClick={() => scrollTrending(-1)}
                className="w-8 h-8 rounded-full bg-[#1c1a27] hover:bg-[#262436] border border-white/10 text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Scroll trending right"
                onClick={() => scrollTrending(1)}
                className="w-8 h-8 rounded-full bg-[#1c1a27] hover:bg-[#262436] border border-white/10 text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          }
        >
          <div
            ref={trendingRailRef}
            className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          >
            {trendingEvents.map((event, idx) => (
              <EventCard
                key={`trend-${event.id}`}
                event={event}
                index={idx}
                variant="carousel"
                highlightQuery={query}
                onSelect={onSelectEvent}
                onBook={onBookEvent}
              />
            ))}
          </div>
        </Section>
      )}

      {/* Main Upcoming / Search Results Section (Grid or List) */}
      {!loading && visibleGridEvents.length > 0 && (
        <Section
          title={
            exploreMode
              ? `Search Results (${sortedEvents.length})`
              : 'Explore Upcoming Events'
          }
          subtitle={
            exploreMode
              ? 'Instant filtering across dates, venues, and ticket tiers'
              : 'Curated live shows with instant digital passes'
          }
          action={
            !exploreMode &&
            sortedEvents.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllPopular((prev) => !prev)}
                className="text-xs font-semibold text-[#aba7bd] hover:text-[#c8f560] transition cursor-pointer"
              >
                {showAllPopular ? 'Show less' : `See all (${sortedEvents.length})`}
              </button>
            )
          }
        >
          <motion.div
            layout={!prefersReduced}
            className={
              viewMode === 'list'
                ? 'grid grid-cols-1 gap-3.5'
                : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
            }
          >
            <AnimatePresence mode="popLayout">
              {visibleGridEvents.map((event, idx) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={idx}
                  variant={viewMode === 'list' ? 'list' : 'grid'}
                  highlightQuery={query}
                  onSelect={onSelectEvent}
                  onBook={onBookEvent}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </Section>
      )}
    </div>
  );
}
