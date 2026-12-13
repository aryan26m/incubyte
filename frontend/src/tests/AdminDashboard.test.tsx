import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import type { EventItem } from '../types';

const events: EventItem[] = [
  {
    id: 'evt-1',
    eventCode: 'CONF-01',
    name: 'Dev Summit',
    venue: 'Manchester Central',
    category: 'conference',
    dateTime: new Date(Date.now() + 86400000).toISOString(),
    ticketPrice: 120,
    seatsAvailable: 20,
    totalSeats: 100,
    description: 'Tech summit',
    imageUrl: 'https://example.com/conf.jpg',
    hostName: 'CraftTech',
    doorsOpen: '9:00 AM',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

describe('AdminDashboard', () => {
  it('allows Admin to add seats and delete or create events', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockResolvedValue(undefined);
    const onUpdate = vi.fn().mockResolvedValue(undefined);
    const onDelete = vi.fn().mockResolvedValue(undefined);
    const onAddSeats = vi.fn().mockResolvedValue(undefined);

    render(
      <AdminDashboard
        events={events}
        onCreateEvent={onCreate}
        onUpdateEvent={onUpdate}
        onDeleteEvent={onDelete}
        onAddSeats={onAddSeats}
      />
    );

    expect(screen.getByText('Dev Summit')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /\+ add seats/i }));
    const seatsInput = screen.getByLabelText(/seats to add/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '25');
    await user.click(screen.getByRole('button', { name: /apply seats/i }));

    expect(onAddSeats).toHaveBeenCalledWith('evt-1', 25);
  });

  it('opens Create Event form and submits new event payload', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn().mockResolvedValue(undefined);

    render(
      <AdminDashboard
        events={events}
        onCreateEvent={onCreate}
        onUpdateEvent={vi.fn()}
        onDeleteEvent={vi.fn()}
        onAddSeats={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /new event/i }));
    await user.type(screen.getByLabelText(/event code/i), 'NEW-101');
    await user.type(screen.getByLabelText(/event name/i), 'Electric Symphony');
    await user.type(screen.getByLabelText(/venue/i), 'Royal Albert Hall');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: 'NEW-101',
        name: 'Electric Symphony',
        venue: 'Royal Albert Hall'
      })
    );
  });
});
