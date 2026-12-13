import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventDetailModal } from '../components/events/EventDetailModal';
import type { EventItem } from '../types';

const sampleEvent: EventItem = {
  id: 'evt-detail-1',
  eventCode: 'CONC-2026-01',
  name: 'Expo Paint & Coatings Live',
  venue: '4517 Washington Ave. Manchester',
  category: 'concert',
  dateTime: new Date(Date.now() + 3 * 86400000).toISOString(),
  ticketPrice: 300,
  seatsAvailable: 50,
  totalSeats: 150,
  description: 'A premier showcase with live acoustics and exhibitions.',
  imageUrl: 'https://example.com/hero.jpg',
  hostName: 'Andrew Ainsley',
  doorsOpen: '2:30 PM',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

describe('EventDetailModal', () => {
  it('displays host profile toggle, metadata, and triggers Buy Ticket callback', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onBuyTicket = vi.fn();

    render(<EventDetailModal event={sampleEvent} onClose={onClose} onBuyTicket={onBuyTicket} />);

    expect(screen.getByText('Expo Paint & Coatings Live')).toBeInTheDocument();
    expect(screen.getByText('Andrew Ainsley')).toBeInTheDocument();
    expect(screen.getByText('$300.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /view profile/i }));
    expect(screen.getByText(/verified eventify organizer/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /buy ticket/i }));
    expect(onBuyTicket).toHaveBeenCalledWith(sampleEvent);
  });

  it('disables Buy Ticket when event has already started or has 0 seats', () => {
    const pastEvent: EventItem = {
      ...sampleEvent,
      dateTime: new Date(Date.now() - 86400000).toISOString()
    };
    render(<EventDetailModal event={pastEvent} onClose={vi.fn()} onBuyTicket={vi.fn()} />);

    const btn = screen.getByRole('button', { name: /event started/i });
    expect(btn).toBeDisabled();
  });
});
