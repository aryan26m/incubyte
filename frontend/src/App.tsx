import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { apiClient } from './api/client';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/auth/AuthScreen';
import { AppShell } from './components/layout/AppShell';
import { AccountView } from './components/layout/AccountView';
import {
  BookingTicketSkeleton,
  EventCardSkeleton,
  ToastContainer,
  type ToastItem,
  type ToastType
} from './components/ui';
import { toFriendlyErrorMessage } from './utils/errors';
import type {
  BookingItem,
  EventFormValues,
  EventItem,
  EventSearchParams,
  NavTab
} from './types';

const DiscoverDashboard = lazy(() =>
  import('./components/events/DiscoverDashboard').then((m) => ({
    default: m.DiscoverDashboard
  }))
);
const EventDetailModal = lazy(() =>
  import('./components/events/EventDetailModal').then((m) => ({
    default: m.EventDetailModal
  }))
);
const BookTicketsModal = lazy(() =>
  import('./components/events/BookTicketsModal').then((m) => ({
    default: m.BookTicketsModal
  }))
);
const CalendarTimeline = lazy(() =>
  import('./components/events/CalendarTimeline').then((m) => ({
    default: m.CalendarTimeline
  }))
);
const MyBookingsPage = lazy(() =>
  import('./components/bookings/MyBookingsPage').then((m) => ({
    default: m.MyBookingsPage
  }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({
    default: m.AdminDashboard
  }))
);

function RouteFallback({ tab }: { tab: NavTab }) {
  if (tab === 'bookings') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BookingTicketSkeleton />
        <BookingTicketSkeleton />
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <EventCardSkeleton />
      <EventCardSkeleton />
      <EventCardSkeleton />
    </div>
  );
}

function AuthenticatedApp() {
  const { user, token, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [adminEvents, setAdminEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [lastSearch, setLastSearch] = useState<EventSearchParams>({});

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3800);
    },
    [dismissToast]
  );

  const fetchEvents = useCallback(
    async (params: EventSearchParams = lastSearch) => {
      if (!token) return;
      setLoadingEvents(true);
      setEventsError(null);
      try {
        const hasSearch = Object.values(params).some(
          (val) => val !== undefined && val !== '' && val !== 'all'
        );
        const res = hasSearch
          ? await apiClient.searchEvents(token, params)
          : await apiClient.listUpcomingEvents(token);
        setEvents(res.events);
        if (user?.role === 'admin') {
          const allRes = await apiClient.listUpcomingEvents(token, true);
          setAdminEvents(allRes.events);
        }
      } catch (err) {
        const friendly = toFriendlyErrorMessage(err, 'Unable to load events right now.');
        setEventsError(friendly);
        showToast(friendly, 'error');
      } finally {
        setLoadingEvents(false);
      }
    },
    [token, lastSearch, user?.role, showToast]
  );

  const fetchBookings = useCallback(async () => {
    if (!token) return;
    setLoadingBookings(true);
    try {
      const res = await apiClient.getMyBookings(token);
      setBookings(res.bookings);
    } catch (err) {
      showToast(toFriendlyErrorMessage(err, 'Unable to load your bookings.'), 'error');
    } finally {
      setLoadingBookings(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    fetchEvents({});
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSearch = useCallback(
    (params: EventSearchParams) => {
      setLastSearch(params);
      fetchEvents(params);
    },
    [fetchEvents]
  );

  const handleConfirmBooking = async (eventId: string, tickets: number): Promise<BookingItem | void> => {
    if (!token) return;
    try {
      const res = await apiClient.bookTickets(token, eventId, tickets);
      await Promise.all([fetchEvents(lastSearch), fetchBookings()]);
      showToast(`Confirmed ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}!`, 'success');
      return res.booking;
    } catch (err) {
      const friendly = toFriendlyErrorMessage(err, 'Unable to complete booking.');
      showToast(friendly, 'error');
      throw new Error(friendly);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!token) return;
    try {
      await apiClient.cancelBooking(token, bookingId);
      await Promise.all([fetchEvents(lastSearch), fetchBookings()]);
      showToast('Booking cancelled and seats returned.', 'success');
    } catch (err) {
      const friendly = toFriendlyErrorMessage(err, 'Unable to cancel booking.');
      showToast(friendly, 'error');
      throw new Error(friendly);
    }
  };

  const handleCreateEvent = async (payload: EventFormValues) => {
    if (!token) return;
    try {
      await apiClient.createEvent(token, payload);
      await fetchEvents(lastSearch);
      showToast('Event created!', 'success');
    } catch (err) {
      const friendly = toFriendlyErrorMessage(err, 'Unable to create event.');
      showToast(friendly, 'error');
      throw new Error(friendly);
    }
  };

  const handleUpdateEvent = async (id: string, payload: Partial<EventFormValues>) => {
    if (!token) return;
    try {
      await apiClient.updateEvent(token, id, payload);
      await fetchEvents(lastSearch);
      showToast('Event updated!', 'success');
    } catch (err) {
      const friendly = toFriendlyErrorMessage(err, 'Unable to update event.');
      showToast(friendly, 'error');
      throw new Error(friendly);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!token) return;
    try {
      await apiClient.deleteEvent(token, id);
      await Promise.all([fetchEvents(lastSearch), fetchBookings()]);
      showToast('Event deleted.', 'success');
    } catch (err) {
      const friendly = toFriendlyErrorMessage(err, 'Unable to delete event.');
      showToast(friendly, 'error');
      throw new Error(friendly);
    }
  };

  const handleAddSeats = async (id: string, seats: number) => {
    if (!token) return;
    try {
      await apiClient.addSeats(token, id, seats);
      await fetchEvents(lastSearch);
      showToast(`Added ${seats} seats!`, 'success');
    } catch (err) {
      const friendly = toFriendlyErrorMessage(err, 'Unable to add seats.');
      showToast(friendly, 'error');
      throw new Error(friendly);
    }
  };

  if (!user) return null;

  return (
    <AppShell
      user={user}
      activeTab={activeTab}
      bookings={bookings}
      onTabChange={setActiveTab}
      onLogout={logout}
    >
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <Suspense fallback={<RouteFallback tab={activeTab} />}>
            {(activeTab === 'home' || activeTab === 'explore') && (
              <DiscoverDashboard
                events={events}
                loading={loadingEvents}
                error={eventsError}
                exploreMode={activeTab === 'explore'}
                onSearch={handleSearch}
                onSelectEvent={setSelectedEvent}
                onBookEvent={setBookingEvent}
              />
            )}

            {activeTab === 'bookings' && (
              <MyBookingsPage
                bookings={bookings}
                loading={loadingBookings}
                onCancelBooking={handleCancelBooking}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarTimeline events={events} onSelectEvent={setSelectedEvent} />
            )}

            {activeTab === 'admin' &&
              (user.role === 'admin' ? (
                <AdminDashboard
                  events={adminEvents}
                  onCreateEvent={handleCreateEvent}
                  onUpdateEvent={handleUpdateEvent}
                  onDeleteEvent={handleDeleteEvent}
                  onAddSeats={handleAddSeats}
                />
              ) : (
                <AccountView
                  user={user}
                  bookings={bookings}
                  onLogout={logout}
                  onGoToBookings={() => setActiveTab('bookings')}
                />
              ))}
          </Suspense>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {selectedEvent && (
          <Suspense fallback={null}>
            <EventDetailModal
              key={`detail-${selectedEvent.id}`}
              event={selectedEvent}
              onClose={() => setSelectedEvent(null)}
              onBuyTicket={(evt) => setBookingEvent(evt)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {bookingEvent && (
          <Suspense fallback={null}>
            <BookTicketsModal
              key={`book-${bookingEvent.id}`}
              event={bookingEvent}
              onConfirm={handleConfirmBooking}
              onClose={() => {
                setBookingEvent(null);
                setSelectedEvent(null);
              }}
              onViewBookings={() => {
                setBookingEvent(null);
                setSelectedEvent(null);
                setActiveTab('bookings');
              }}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

function RootRouter() {
  const { user, initializing, login, register } = useAuth();

  if (initializing) {
    return (
      <div className="min-h-screen ambient-backdrop bg-grain flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#c8f560] border-t-transparent animate-spin" />
          <span className="text-xs font-medium text-[#938ea8]">Loading Eventify...</span>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {!user ? (
        <motion.div
          key="auth-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <AuthScreen onLogin={login} onRegister={register} />
        </motion.div>
      ) : (
        <motion.div
          key="authenticated-app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <AuthenticatedApp />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <RootRouter />
      </AuthProvider>
    </MotionConfig>
  );
}
