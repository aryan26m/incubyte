import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, User as UserIcon } from 'lucide-react';
import { apiClient } from './api/client';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/auth/AuthScreen';
import { AppShell } from './components/layout/AppShell';
import { DiscoverDashboard } from './components/events/DiscoverDashboard';
import { EventDetailModal } from './components/events/EventDetailModal';
import { BookTicketsModal } from './components/events/BookTicketsModal';
import { CalendarTimeline } from './components/events/CalendarTimeline';
import { MyBookingsPage } from './components/bookings/MyBookingsPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import type {
  BookingItem,
  EventFormValues,
  EventItem,
  EventSearchParams,
  NavTab
} from './types';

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
  const [toast, setToast] = useState<string | null>(null);
  const [lastSearch, setLastSearch] = useState<EventSearchParams>({});

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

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
        setEventsError(err instanceof Error ? err.message : 'Unable to load events');
      } finally {
        setLoadingEvents(false);
      }
    },
    [token, lastSearch, user?.role]
  );

  const fetchBookings = useCallback(async () => {
    if (!token) return;
    setLoadingBookings(true);
    try {
      const res = await apiClient.getMyBookings(token);
      setBookings(res.bookings);
    } finally {
      setLoadingBookings(false);
    }
  }, [token]);

  useEffect(() => {
    fetchEvents({});
    fetchBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSearch = (params: EventSearchParams) => {
    setLastSearch(params);
    fetchEvents(params);
  };

  const handleConfirmBooking = async (eventId: string, tickets: number) => {
    if (!token) return;
    await apiClient.bookTickets(token, eventId, tickets);
    setBookingEvent(null);
    setSelectedEvent(null);
    await Promise.all([fetchEvents(lastSearch), fetchBookings()]);
    showToast(`Confirmed ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}!`);
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!token) return;
    await apiClient.cancelBooking(token, bookingId);
    await Promise.all([fetchEvents(lastSearch), fetchBookings()]);
    showToast('Booking cancelled and seats returned.');
  };

  const handleCreateEvent = async (payload: EventFormValues) => {
    if (!token) return;
    await apiClient.createEvent(token, payload);
    await fetchEvents(lastSearch);
    showToast('Event created!');
  };

  const handleUpdateEvent = async (id: string, payload: Partial<EventFormValues>) => {
    if (!token) return;
    await apiClient.updateEvent(token, id, payload);
    await fetchEvents(lastSearch);
    showToast('Event updated!');
  };

  const handleDeleteEvent = async (id: string) => {
    if (!token) return;
    await apiClient.deleteEvent(token, id);
    await Promise.all([fetchEvents(lastSearch), fetchBookings()]);
    showToast('Event deleted.');
  };

  const handleAddSeats = async (id: string, seats: number) => {
    if (!token) return;
    await apiClient.addSeats(token, id, seats);
    await fetchEvents(lastSearch);
    showToast(`Added ${seats} seats!`);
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
      {toast && (
        <div
          role="status"
          className="fixed top-20 right-4 z-50 rounded-full bg-[#C8F560] text-[#0B0A0F] px-5 py-2.5 text-xs font-extrabold shadow-2xl"
        >
          {toast}
        </div>
      )}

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
          <div className="rounded-3xl bg-[#15141D] border border-white/10 p-8 max-w-lg mx-auto space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#1D1B28] flex items-center justify-center text-[#C8F560]">
                <UserIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">{user.name}</h2>
                <p className="text-xs text-[#9895A6]">{user.email}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-[#0B0A0F] border border-white/8 p-4 flex items-start gap-3 text-xs text-[#9895A6]">
              <ShieldAlert className="w-5 h-5 text-[#8A7BFF] shrink-0" />
              <p>
                You are signed in as a standard <strong className="text-white">Member</strong>.
                Event creation, updates, deletion, and seat allocation require an Admin account.
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 rounded-full bg-[#C8F560] text-[#0B0A0F] text-xs font-extrabold cursor-pointer"
            >
              Sign Out / Switch Account
            </button>
          </div>
        ))}

      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBuyTicket={(evt) => setBookingEvent(evt)}
        />
      )}

      {bookingEvent && (
        <BookTicketsModal
          event={bookingEvent}
          onConfirm={handleConfirmBooking}
          onClose={() => setBookingEvent(null)}
        />
      )}
    </AppShell>
  );
}

function RootRouter() {
  const { user, initializing, login, register } = useAuth();

  if (initializing) {
    return (
      <div className="min-h-screen ambient-backdrop flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#C8F560] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onLogin={login} onRegister={register} />;
  }

  return <AuthenticatedApp />;
}

export default function App() {
  return (
    <AuthProvider>
      <RootRouter />
    </AuthProvider>
  );
}
