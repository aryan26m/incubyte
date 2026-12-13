import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DiscoverDashboard } from '../components/events/DiscoverDashboard';
import type { EventItem } from '../types';

const sampleEvents: EventItem[] = [
  {
    id: 'evt-1',
    eventCode: 'CONC-01',
    name: 'Expo Paint & Coatings Live',
    venue: '4517 Washington Ave. Manchester',
    category: 'concert',
    dateTime: new Date(Date.now() + 2 * 86400000).toISOString(),
    ticketPrice: 300,
    seatsAvailable: 40,
    totalSeats: 100,
    description: 'Live concert and exhibition.',
    imageUrl: 'https://example.com/1.jpg',
    hostName: 'Andrew Ainsley',
    doorsOpen: '2:30 PM',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'evt-2',
    eventCode: 'CONC-02',
    name: 'Sold Out Underground',
    venue: 'Depot Mayfield',
    category: 'sports',
    dateTime: new Date(Date.now() + 3 * 86400000).toISOString(),
    ticketPrice: 24,
    seatsAvailable: 0,
    totalSeats: 50,
    description: 'Packed match night.',
    imageUrl: 'https://example.com/2.jpg',
    hostName: 'Arena Crew',
    doorsOpen: '7:00 PM',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

describe('DiscoverDashboard', () => {
  it('displays events, disables booking for sold out events, and triggers category/search filters', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onSelectEvent = vi.fn();
    const onBookEvent = vi.fn();

    render(
      <DiscoverDashboard
        events={sampleEvents}
        loading={false}
        onSearch={onSearch}
        onSelectEvent={onSelectEvent}
        onBookEvent={onBookEvent}
      />
    );

    expect(screen.getAllByText('Expo Paint & Coatings Live').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Sold Out Underground').length).toBeGreaterThan(0);

    const soldOutButtons = screen.getAllByRole('button', { name: /sold out/i });
    expect(soldOutButtons[0]).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Concert' }));
    expect(onSearch).toHaveBeenCalledWith(expect.objectContaining({ category: 'concert' }));
  });

  it('opens advanced filter panel and applies venue & price range filters', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(
      <DiscoverDashboard
        events={sampleEvents}
        loading={false}
        onSearch={onSearch}
        onSelectEvent={vi.fn()}
        onBookEvent={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /toggle advanced filters/i }));
    await user.type(screen.getByPlaceholderText(/manchester, arena/i), 'Manchester');
    await user.type(screen.getByPlaceholderText('500'), '350');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        venue: 'Manchester',
        maxPrice: 350
      })
    );
  });
});
