import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthScreen } from '../components/auth/AuthScreen';
import { DiscoverDashboard } from '../components/events/DiscoverDashboard';
import { BookTicketsModal } from '../components/events/BookTicketsModal';
import { MyBookingsPage } from '../components/bookings/MyBookingsPage';
import { AppShell } from '../components/layout/AppShell';
import { toFriendlyErrorMessage } from '../utils/errors';
import { formatEventDisplayTitle } from '../utils/formatters';
import type { BookingItem, EventItem, User } from '../types';

const sampleEvents: EventItem[] = [
  {
    id: 'evt-low',
    eventCode: 'SPRT-34',
    name: 'Futsal Midnight Cup',
    venue: 'Manchester Arena',
    category: 'sports',
    dateTime: new Date(Date.now() + 2 * 86400000).toISOString(),
    ticketPrice: 16,
    seatsAvailable: 34,
    totalSeats: 100,
    description: 'Fast-paced 5v5 cup.',
    imageUrl: 'https://example.com/futsal.jpg',
    hostName: 'League Crew',
    doorsOpen: '7:00 PM',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'evt-sold',
    eventCode: 'CONC-08',
    name: 'Afterhours Synthwave VIP (Sold Out)',
    venue: 'Depot Mayfield',
    category: 'concert',
    dateTime: new Date(Date.now() + 5 * 86400000).toISOString(),
    ticketPrice: 95,
    seatsAvailable: 0,
    totalSeats: 80,
    description: 'Sold out VIP set.',
    imageUrl: 'https://example.com/synth.jpg',
    hostName: 'Mayfield Audio',
    doorsOpen: '9:30 PM',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const demoUser: User = {
  id: 'usr-1',
  name: 'Jordan Taylor',
  email: 'user@eventify.dev',
  role: 'user',
  createdAt: new Date().toISOString()
};

describe('UI/UX Redesign Upgrades', () => {
  it('maps raw server errors like "Endpoint not found" to friendly copy on AuthScreen', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn().mockRejectedValue(new Error('Endpoint not found'));

    render(<AuthScreen onLogin={onLogin} onRegister={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /demo user/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/can't reach the server, please try again/i);
    expect(toFriendlyErrorMessage(new Error('Failed to fetch'))).toMatch(
      /can't reach the server/i
    );
  });

  it('strips "(Sold Out)" from display titles, shows low-seat warnings, and supports sort & view toggle', async () => {
    const user = userEvent.setup();
    render(
      <DiscoverDashboard
        events={sampleEvents}
        loading={false}
        onSearch={vi.fn()}
        onSelectEvent={vi.fn()}
        onBookEvent={vi.fn()}
      />
    );

    // Stripped redundant "(Sold Out)" tag from display title
    expect(formatEventDisplayTitle('Afterhours Synthwave VIP (Sold Out)')).toBe(
      'Afterhours Synthwave VIP'
    );
    expect(screen.getAllByText('Afterhours Synthwave VIP').length).toBeGreaterThan(0);
    expect(screen.queryByText(/\(Sold Out\)/i)).not.toBeInTheDocument();

    // Pulsing low-seats warning for < 50 seats
    expect(screen.getAllByText(/only 34 seats left/i).length).toBeGreaterThan(0);

    // View toggle & Sort dropdown
    const listBtn = screen.getByRole('button', { name: /list view/i });
    await user.click(listBtn);
    expect(listBtn).toHaveAttribute('aria-pressed', 'true');

    const sortSelect = screen.getByLabelText(/sort events/i);
    await user.selectOptions(sortSelect, 'price-desc');
    expect((sortSelect as HTMLSelectElement).value).toBe('price-desc');
  });

  it('renders booking confirmation pass state with step indicator when booking returns a BookingItem', async () => {
    const user = userEvent.setup();
    const bookingResult: BookingItem = {
      id: 'bk-abc12345',
      userId: 'usr-1',
      eventId: 'evt-low',
      tickets: 2,
      totalPrice: 32,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      event: {
        id: 'evt-low',
        eventCode: 'SPRT-34',
        name: 'Futsal Midnight Cup',
        venue: 'Manchester Arena',
        category: 'sports',
        dateTime: sampleEvents[0].dateTime,
        ticketPrice: 16,
        seatsAvailable: 32,
        imageUrl: sampleEvents[0].imageUrl
      }
    };

    const onConfirm = vi.fn().mockResolvedValue(bookingResult);

    render(
      <BookTicketsModal
        event={sampleEvents[0]}
        onConfirm={onConfirm}
        onClose={vi.fn()}
        onViewBookings={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/booking progress/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/tickets confirmed!/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/pass #bk-abc12/i)).toBeInTheDocument();
  });

  it('expands QR pass details in MyBookingsPage and shows empty state cleanly', async () => {
    const user = userEvent.setup();
    const bookings: BookingItem[] = [
      {
        id: 'bk-qr-1',
        userId: 'usr-1',
        eventId: 'evt-low',
        tickets: 1,
        totalPrice: 16,
        bookedAt: new Date().toISOString(),
        status: 'confirmed',
        event: {
          id: 'evt-low',
          eventCode: 'SPRT-34',
          name: 'Futsal Midnight Cup',
          venue: 'Manchester Arena',
          category: 'sports',
          dateTime: sampleEvents[0].dateTime,
          ticketPrice: 16,
          seatsAvailable: 33,
          imageUrl: sampleEvents[0].imageUrl
        }
      }
    ];

    const { rerender } = render(
      <MyBookingsPage bookings={bookings} loading={false} onCancelBooking={vi.fn()} />
    );

    await user.click(screen.getByRole('button', { name: /show qr/i }));
    expect(screen.getByText(/digital entry pass/i)).toBeInTheDocument();

    rerender(<MyBookingsPage bookings={[]} loading={false} onCancelBooking={vi.fn()} />);
    expect(screen.getByText(/no tickets booked yet/i)).toBeInTheDocument();
  });

  it('opens notification dropdown in AppShell', async () => {
    const user = userEvent.setup();
    render(
      <AppShell
        user={demoUser}
        activeTab="home"
        bookings={[]}
        onTabChange={vi.fn()}
        onLogout={vi.fn()}
      >
        <div>Content</div>
      </AppShell>
    );

    await user.click(screen.getByRole('button', { name: /notifications/i }));
    expect(screen.getByText(/upcoming passes/i)).toBeInTheDocument();
  });
});
