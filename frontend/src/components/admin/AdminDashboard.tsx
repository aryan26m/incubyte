import { useState, type FormEvent } from 'react';
import {
  Calendar,
  Edit3,
  MapPin,
  Plus,
  PlusCircle,
  ShieldCheck,
  Ticket,
  Trash2,
  X
} from 'lucide-react';
import type { EventCategory, EventFormValues, EventItem } from '../../types';
import {
  formatCategoryLabel,
  formatCurrency,
  formatFullDateTime,
  toLocalDateTimeInput
} from '../../utils/formatters';

interface AdminDashboardProps {
  events: EventItem[];
  onCreateEvent: (payload: EventFormValues) => Promise<void>;
  onUpdateEvent: (id: string, payload: Partial<EventFormValues>) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onAddSeats: (id: string, seats: number) => Promise<void>;
}

const CATEGORIES: EventCategory[] = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'cinema',
  'social'
];

const EMPTY_FORM: EventFormValues = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: toLocalDateTimeInput(),
  ticketPrice: 45,
  seatsAvailable: 100,
  description: '',
  hostName: 'Eventify Live',
  doorsOpen: '6:30 PM',
  imageUrl: ''
};

export function AdminDashboard({
  events,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddSeats
}: AdminDashboardProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventFormValues>(EMPTY_FORM);
  const [seatModalEvent, setSeatModalEvent] = useState<EventItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('25');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, dateTime: toLocalDateTimeInput() });
    setError(null);
    setFormOpen(true);
  };

  const openEditForm = (event: EventItem) => {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalDateTimeInput(event.dateTime),
      ticketPrice: event.ticketPrice,
      seatsAvailable: event.seatsAvailable,
      description: event.description,
      hostName: event.hostName,
      doorsOpen: event.doorsOpen,
      imageUrl: event.imageUrl
    });
    setError(null);
    setFormOpen(true);
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload: EventFormValues = {
        ...form,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
        imageUrl: form.imageUrl?.trim() || undefined
      };
      if (editingId) {
        await onUpdateEvent(editingId, payload);
      } else {
        await onCreateEvent(payload);
      }
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save event');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplySeats = async (e: FormEvent) => {
    e.preventDefault();
    if (!seatModalEvent) return;
    setError(null);
    setSubmitting(true);
    try {
      await onAddSeats(seatModalEvent.id, Number(seatsToAdd));
      setSeatModalEvent(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add seats');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (event: EventItem) => {
    setError(null);
    try {
      await onDeleteEvent(event.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete event');
    }
  };

  const totalOpenSeats = events.reduce((sum, evt) => sum + evt.seatsAvailable, 0);
  const soldOutCount = events.filter((evt) => evt.seatsAvailable === 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#6D5DF6]/20 border border-[#6D5DF6]/40 text-[#A99EFF] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white">Admin Event Studio</h2>
            <p className="text-xs text-[#9895A6]">
              Create, update, delete events and allocate seat capacity
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="px-5 py-3 rounded-full bg-[#C8F560] hover:bg-[#D5FA7C] text-[#0B0A0F] text-xs font-extrabold flex items-center gap-2 transition shadow-[0_8px_24px_rgba(200,245,96,0.22)] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Event</span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-[#15141D] border border-white/8 p-4">
          <p className="text-xs text-[#9895A6]">Total Events</p>
          <p className="text-2xl font-extrabold text-white mt-1">{events.length}</p>
        </div>
        <div className="rounded-3xl bg-[#15141D] border border-white/8 p-4">
          <p className="text-xs text-[#9895A6]">Open Seats Pool</p>
          <p className="text-2xl font-extrabold text-[#C8F560] mt-1">{totalOpenSeats}</p>
        </div>
        <div className="rounded-3xl bg-[#15141D] border border-white/8 p-4">
          <p className="text-xs text-[#9895A6]">Sold Out Events</p>
          <p className="text-2xl font-extrabold text-[#A99EFF] mt-1">{soldOutCount}</p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Event Management List */}
      <div className="space-y-3">
        {events.map((event) => (
          <div
            key={event.id}
            className="rounded-3xl bg-[#15141D] border border-white/8 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={event.imageUrl}
                alt={event.name}
                className="w-16 h-16 rounded-2xl object-cover shrink-0"
              />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1D1B28] text-[10px] font-mono text-[#C8F560]">
                    {event.eventCode}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#6D5DF6]/20 text-[10px] font-semibold text-[#BEB5FF]">
                    {formatCategoryLabel(event.category)}
                  </span>
                  <span className="text-xs font-bold text-white">
                    {formatCurrency(event.ticketPrice)}
                  </span>
                </div>
                <h3 className="font-bold text-white truncate">{event.name}</h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#9895A6]">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#8A7BFF]" />
                    {event.venue}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#C8F560]" />
                    {formatFullDateTime(event.dateTime)}
                  </span>
                  <span className="flex items-center gap-1 text-white/90 font-semibold">
                    <Ticket className="w-3.5 h-3.5 text-[#C8F560]" />
                    {event.seatsAvailable} / {event.totalSeats} seats
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSeatModalEvent(event);
                  setSeatsToAdd('25');
                  setError(null);
                }}
                className="px-3.5 py-2 rounded-full bg-[#C8F560]/15 hover:bg-[#C8F560]/25 border border-[#C8F560]/30 text-xs font-bold text-[#C8F560] flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Add Seats</span>
              </button>
              <button
                type="button"
                onClick={() => openEditForm(event)}
                className="px-3.5 py-2 rounded-full bg-[#1D1B28] hover:bg-[#2A2738] border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(event)}
                className="px-3.5 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-semibold text-rose-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Event Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Event' : 'Create Event'}
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#15141D] border border-white/10 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-white">
                {editingId ? 'Update Event' : 'Create New Event'}
              </h3>
              <button
                type="button"
                aria-label="Close event form"
                onClick={() => setFormOpen(false)}
                className="w-9 h-9 rounded-full bg-[#1D1B28] text-[#9895A6] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveEvent} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="evt-code" className="block text-xs text-[#9895A6] mb-1">
                  Event Code
                </label>
                <input
                  id="evt-code"
                  required
                  value={form.eventCode}
                  onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                  placeholder="CONC-2026-99"
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div>
                <label htmlFor="evt-category" className="block text-xs text-[#9895A6] mb-1">
                  Category
                </label>
                <select
                  id="evt-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {formatCategoryLabel(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-name" className="block text-xs text-[#9895A6] mb-1">
                  Event Name
                </label>
                <input
                  id="evt-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Midnight Synthwave Live"
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-venue" className="block text-xs text-[#9895A6] mb-1">
                  Venue
                </label>
                <input
                  id="evt-venue"
                  required
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="4517 Washington Ave. Manchester"
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div>
                <label htmlFor="evt-datetime" className="block text-xs text-[#9895A6] mb-1">
                  Date &amp; Time
                </label>
                <input
                  id="evt-datetime"
                  type="datetime-local"
                  required
                  value={form.dateTime}
                  onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div>
                <label htmlFor="evt-price" className="block text-xs text-[#9895A6] mb-1">
                  Ticket Price ($)
                </label>
                <input
                  id="evt-price"
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={form.ticketPrice}
                  onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })}
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div>
                <label htmlFor="evt-seats" className="block text-xs text-[#9895A6] mb-1">
                  Seats Available
                </label>
                <input
                  id="evt-seats"
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={form.seatsAvailable}
                  onChange={(e) => setForm({ ...form, seatsAvailable: Number(e.target.value) })}
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div>
                <label htmlFor="evt-host" className="block text-xs text-[#9895A6] mb-1">
                  Event Host
                </label>
                <input
                  id="evt-host"
                  value={form.hostName ?? ''}
                  onChange={(e) => setForm({ ...form, hostName: e.target.value })}
                  placeholder="Andrew Ainsley"
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-image" className="block text-xs text-[#9895A6] mb-1">
                  Cover Image URL (optional)
                </label>
                <input
                  id="evt-image"
                  type="url"
                  value={form.imageUrl ?? ''}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-desc" className="block text-xs text-[#9895A6] mb-1">
                  Description
                </label>
                <textarea
                  id="evt-desc"
                  rows={3}
                  value={form.description ?? ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the live experience..."
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-[#1D1B28] text-xs font-semibold text-[#9895A6] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-full bg-[#C8F560] hover:bg-[#D5FA7C] text-[#0B0A0F] text-xs font-extrabold cursor-pointer"
                >
                  {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Seats Modal */}
      {seatModalEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add seats"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#15141D] border border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">Add Seats</h3>
              <button
                type="button"
                aria-label="Close add seats modal"
                onClick={() => setSeatModalEvent(null)}
                className="w-8 h-8 rounded-full bg-[#1D1B28] text-[#9895A6] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#9895A6]">
              Adding capacity to <span className="text-white font-semibold">{seatModalEvent.name}</span>{' '}
              (currently {seatModalEvent.seatsAvailable} seats left).
            </p>
            <form onSubmit={handleApplySeats} className="space-y-4">
              <div>
                <label htmlFor="seats-to-add" className="block text-xs text-[#9895A6] mb-1">
                  Seats to Add
                </label>
                <input
                  id="seats-to-add"
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(e.target.value)}
                  className="w-full rounded-2xl bg-[#0B0A0F] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#C8F560]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#C8F560] hover:bg-[#D5FA7C] text-[#0B0A0F] text-xs font-extrabold cursor-pointer"
              >
                {submitting ? 'Applying...' : 'Apply Seats'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
