import type { EventCategory } from '../types';

export function formatCurrency(amount: number): string {
  return `$${Number(amount).toFixed(2)}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatFullDateTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export function formatTimeOnly(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function isEventPast(dateTime: string): boolean {
  return new Date(dateTime).getTime() <= Date.now();
}

export function isEventSoldOut(seatsAvailable: number): boolean {
  return seatsAvailable <= 0;
}

export function isLowSeats(seatsAvailable: number): boolean {
  return seatsAvailable > 0 && seatsAvailable < 50;
}

export function isEventBookable(event: { dateTime: string; seatsAvailable: number }): boolean {
  return !isEventPast(event.dateTime) && !isEventSoldOut(event.seatsAvailable);
}

export function getBookActionLabel(
  event: { dateTime: string; seatsAvailable: number },
  availableLabel: string
): string {
  if (isEventSoldOut(event.seatsAvailable)) return 'Sold Out';
  if (isEventPast(event.dateTime)) return 'Event Started';
  return availableLabel;
}

export function formatCategoryLabel(category: EventCategory | 'all'): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

/**
 * Strips redundant "(Sold Out)" suffixes from event titles in display views
 * when the UI status badge/ribbon already indicates sold-out status.
 * Does not mutate underlying event data.
 */
export function formatEventDisplayTitle(name: string, hideSoldOutTag = true): string {
  if (!hideSoldOutTag) return name;
  return name.replace(/\s*\(sold\s*out\)\s*$/i, '').trim() || name;
}

export function toLocalDateTimeInput(iso?: string): string {
  const date = iso ? new Date(iso) : new Date(Date.now() + 3 * 86400000);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}
