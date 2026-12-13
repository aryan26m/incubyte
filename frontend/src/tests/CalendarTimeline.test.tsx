import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarTimeline } from '../components/events/CalendarTimeline';
import type { EventItem } from '../types';

const targetDate = new Date(Date.now() + 2 * 86400000);
targetDate.setHours(13, 0, 0, 0);

const events: EventItem[] = [
  {
    id: 'evt-cal-1',
    eventCode: 'CINE-01',
    name: 'Spider-Man: Into The Spider-Verse',
    venue: 'AMC Dolby Manchester',
    category: 'cinema',
    dateTime: targetDate.toISOString(),
    ticketPrice: 18,
    seatsAvailable: 42,
    totalSeats: 100,
    description: 'Dolby screening',
    imageUrl: 'https://example.com/spider.jpg',
    hostName: 'CineVerse',
    doorsOpen: '12:30 PM',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

describe('CalendarTimeline', () => {
  it('renders scheduled events on selected date and handles See Tickets click', async () => {
    const user = userEvent.setup();
    const onSelectEvent = vi.fn();

    render(<CalendarTimeline events={events} onSelectEvent={onSelectEvent} />);

    expect(screen.getByText('Spider-Man: Into The Spider-Verse')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /see tickets/i }));
    expect(onSelectEvent).toHaveBeenCalledWith(events[0]);
  });
});
