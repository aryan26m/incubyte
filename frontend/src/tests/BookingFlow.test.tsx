import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookTicketsModal } from '../components/events/BookTicketsModal';
import { MyBookingsPage } from '../components/bookings/MyBookingsPage';
import type { BookingItem, EventItem } from '../types';

const upcomingEvent: EventItem = {
  id: 'evt-1',
  eventCode: 'SPRT-01',
  name: 'UCL Final Watch Party',
  venue: 'Washington Ave. Manchester',
  category: 'sports',
  dateTime: new Date(Date.now() + 5 * 86400000).toISOString(),
  ticketPrice: 24,
  seatsAvailable: 5,
  totalSeats: 50,
  description: 'Watch party',
  imageUrl: 'https://example.com/ucl.jpg',
  hostName: 'UEFA Zone',
  doorsOpen: '8:00 PM',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

describe('Booking Flow & MyBookingsPage', () => {
  it('computes dynamic total price and submits ticket count', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(<BookTicketsModal event={upcomingEvent} onConfirm={onConfirm} onClose={onClose} />);

    expect(screen.getByText('$24.00')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(screen.getByText('$48.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith('evt-1', 2);

    const qtyInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '4');
    expect(screen.getByText('$96.00')).toBeInTheDocument();
  });

  it('lists user bookings and enables cancel only for cancellable upcoming bookings', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn().mockResolvedValue(undefined);

    const bookings: BookingItem[] = [
      {
        id: 'bk-1',
        userId: 'usr-1',
        eventId: 'evt-1',
        tickets: 2,
        totalPrice: 48,
        bookedAt: new Date().toISOString(),
        status: 'confirmed',
        event: {
          id: 'evt-1',
          eventCode: 'SPRT-01',
          name: 'UCL Final Watch Party',
          venue: 'Manchester',
          category: 'sports',
          dateTime: new Date(Date.now() + 5 * 86400000).toISOString(),
          ticketPrice: 24,
          seatsAvailable: 48,
          imageUrl: 'https://example.com/ucl.jpg'
        }
      },
      {
        id: 'bk-2',
        userId: 'usr-1',
        eventId: 'evt-2',
        tickets: 1,
        totalPrice: 30,
        bookedAt: new Date().toISOString(),
        status: 'cancelled',
        event: {
          id: 'evt-2',
          eventCode: 'CONC-02',
          name: 'Cancelled Gig',
          venue: 'London',
          category: 'concert',
          dateTime: new Date(Date.now() + 7 * 86400000).toISOString(),
          ticketPrice: 30,
          seatsAvailable: 20,
          imageUrl: 'https://example.com/gig.jpg'
        }
      }
    ];

    render(<MyBookingsPage bookings={bookings} loading={false} onCancelBooking={onCancel} />);

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    expect(onCancel).toHaveBeenCalledWith('bk-1');
  });
});
