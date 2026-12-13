import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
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
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import type { EventCategory, EventFormValues, EventItem } from '../../types';
import { CategoryIcon } from '../../utils/categoryIcons';
import { toFriendlyErrorMessage } from '../../utils/errors';
import {
  formatCategoryLabel,
  formatCurrency,
  formatEventDisplayTitle,
  formatFullDateTime,
  isEventSoldOut,
  isLowSeats,
  toLocalDateTimeInput
} from '../../utils/formatters';
import { AnimatedNumber, Badge, Button, Card, LazyImage, Modal } from '../ui';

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
  const prefersReduced = usePrefersReducedMotion();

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
      setError(toFriendlyErrorMessage(err, 'Unable to save event.'));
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
      setError(toFriendlyErrorMessage(err, 'Unable to add seats.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (event: EventItem) => {
    setError(null);
    try {
      await onDeleteEvent(event.id);
    } catch (err) {
      setError(toFriendlyErrorMessage(err, 'Unable to delete event.'));
    }
  };

  const totalOpenSeats = events.reduce((sum, evt) => sum + evt.seatsAvailable, 0);
  const soldOutCount = events.filter((evt) => evt.seatsAvailable === 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#7c6bff]/20 border border-[#7c6bff]/40 text-[#b6abff] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#f7f7fb] tracking-tight">
              Admin Event Studio
            </h2>
            <p className="text-xs text-[#938ea8]">
              Create, update, delete events and allocate seat capacity
            </p>
          </div>
        </div>

        <Button type="button" variant="primary" onClick={openCreateForm}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Event</span>
        </Button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#938ea8]">Total Events</p>
          <p className="text-2xl font-extrabold text-white mt-1">
            <AnimatedNumber value={events.length} animateOnMount />
          </p>
        </Card>
        <Card className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#938ea8]">Open Seats Pool</p>
          <p className="text-2xl font-extrabold text-[#c8f560] mt-1">
            <AnimatedNumber value={totalOpenSeats} animateOnMount />
          </p>
        </Card>
        <Card className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#938ea8]">Sold Out Events</p>
          <p className="text-2xl font-extrabold text-[#b6abff] mt-1">
            <AnimatedNumber value={soldOutCount} animateOnMount />
          </p>
        </Card>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-sm text-rose-200 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Event Management List */}
      <div className="space-y-3">
        {events.map((event, idx) => {
          const soldOut = isEventSoldOut(event.seatsAvailable);
          const lowSeats = isLowSeats(event.seatsAvailable);
          const displayTitle = formatEventDisplayTitle(event.name, soldOut);

          return (
            <motion.div
              key={event.id}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx, 8) * 0.04 }}
              className="rounded-3xl glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-white/18 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <LazyImage
                  src={event.imageUrl}
                  alt={displayTitle}
                  containerClassName="w-20 h-16 !aspect-auto rounded-2xl shrink-0"
                  imgClassName={soldOut ? 'grayscale opacity-70' : ''}
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1e1c2a] text-[10px] font-mono text-[#c8f560]">
                      {event.eventCode}
                    </span>
                    <Badge variant="violet" className="py-0.5 text-[10px]">
                      <CategoryIcon category={event.category} className="w-3 h-3" />
                      <span>{formatCategoryLabel(event.category)}</span>
                    </Badge>
                    <span className="text-xs font-bold text-white">
                      {formatCurrency(event.ticketPrice)}
                    </span>
                    {soldOut && (
                      <Badge variant="danger" className="py-0.5 text-[10px]">
                        Sold Out
                      </Badge>
                    )}
                    {lowSeats && (
                      <Badge variant="warning" pulse className="py-0.5 text-[10px]">
                        Only {event.seatsAvailable} left
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-bold text-white truncate">{displayTitle}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#aba7bd]">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#a99eff]" aria-hidden="true" />
                      {event.venue}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#c8f560]" aria-hidden="true" />
                      {formatFullDateTime(event.dateTime)}
                    </span>
                    <span className="flex items-center gap-1 text-white/90 font-semibold">
                      <Ticket className="w-3.5 h-3.5 text-[#c8f560]" aria-hidden="true" />
                      {event.seatsAvailable} / {event.totalSeats} seats
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSeatModalEvent(event);
                    setSeatsToAdd('25');
                    setError(null);
                  }}
                  className="!bg-[#c8f560]/15 hover:!bg-[#c8f560]/25 !border-[#c8f560]/30 !text-[#c8f560] font-bold"
                >
                  <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>+ Add Seats</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => openEditForm(event)}
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(event)}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Create / Edit Event Modal */}
      <AnimatePresence>
        {formOpen && (
          <Modal
            ariaLabel={editingId ? 'Edit Event' : 'Create Event'}
            onClose={() => setFormOpen(false)}
            maxWidthClass="sm:max-w-xl"
            className="p-6 space-y-5 overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-white">
                {editingId ? 'Update Event' : 'Create New Event'}
              </h3>
              <button
                type="button"
                aria-label="Close event form"
                onClick={() => setFormOpen(false)}
                className="w-9 h-9 rounded-full bg-[#1e1c2a] text-[#aba7bd] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {error && (
              <div className="rounded-2xl bg-rose-500/12 border border-rose-500/35 px-4 py-2.5 text-xs text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveEvent} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="evt-code" className="block text-xs text-[#aba7bd] mb-1">
                  Event Code
                </label>
                <input
                  id="evt-code"
                  required
                  value={form.eventCode}
                  onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                  placeholder="CONC-2026-99"
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div>
                <label htmlFor="evt-category" className="block text-xs text-[#aba7bd] mb-1">
                  Category
                </label>
                <select
                  id="evt-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#14131c]">
                      {formatCategoryLabel(c)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-name" className="block text-xs text-[#aba7bd] mb-1">
                  Event Name
                </label>
                <input
                  id="evt-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Midnight Synthwave Live"
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-venue" className="block text-xs text-[#aba7bd] mb-1">
                  Venue
                </label>
                <input
                  id="evt-venue"
                  required
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="4517 Washington Ave. Manchester"
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div>
                <label htmlFor="evt-datetime" className="block text-xs text-[#aba7bd] mb-1">
                  Date &amp; Time
                </label>
                <input
                  id="evt-datetime"
                  type="datetime-local"
                  required
                  value={form.dateTime}
                  onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div>
                <label htmlFor="evt-price" className="block text-xs text-[#aba7bd] mb-1">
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
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div>
                <label htmlFor="evt-seats" className="block text-xs text-[#aba7bd] mb-1">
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
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div>
                <label htmlFor="evt-host" className="block text-xs text-[#aba7bd] mb-1">
                  Event Host
                </label>
                <input
                  id="evt-host"
                  value={form.hostName ?? ''}
                  onChange={(e) => setForm({ ...form, hostName: e.target.value })}
                  placeholder="Andrew Ainsley"
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-image" className="block text-xs text-[#aba7bd] mb-1">
                  Cover Image URL (optional)
                </label>
                <input
                  id="evt-image"
                  type="url"
                  value={form.imageUrl ?? ''}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="evt-desc" className="block text-xs text-[#aba7bd] mb-1">
                  Description
                </label>
                <textarea
                  id="evt-desc"
                  rows={3}
                  value={form.description ?? ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the live experience..."
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={submitting}>
                  {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Event'}
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      {/* Add Seats Modal */}
      <AnimatePresence>
        {seatModalEvent && (
          <Modal
            ariaLabel="Add seats"
            onClose={() => setSeatModalEvent(null)}
            maxWidthClass="sm:max-w-sm"
            className="p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">Add Seats</h3>
              <button
                type="button"
                aria-label="Close add seats modal"
                onClick={() => setSeatModalEvent(null)}
                className="w-8 h-8 rounded-full bg-[#1e1c2a] text-[#aba7bd] hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-[#aba7bd]">
              Adding capacity to{' '}
              <span className="text-white font-semibold">{seatModalEvent.name}</span> (currently{' '}
              {seatModalEvent.seatsAvailable} seats left).
            </p>
            <form onSubmit={handleApplySeats} className="space-y-4">
              <div>
                <label htmlFor="seats-to-add" className="block text-xs text-[#aba7bd] mb-1">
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
                  className="w-full rounded-2xl bg-[#0a0a0f]/90 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#c8f560]"
                />
              </div>
              <Button type="submit" variant="primary" loading={submitting} className="w-full">
                {submitting ? 'Applying...' : 'Apply Seats'}
              </Button>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
