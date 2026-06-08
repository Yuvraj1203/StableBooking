import { Booking } from '@/types/booking';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function todayKey(date = new Date()) {
  return toDateKey(date);
}

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseBookingDateTime(booking: Pick<Booking, 'eventDate' | 'eventTime'>) {
  const [hours = '0', minutes = '0'] = booking.eventTime.split(':');
  const date = new Date(`${booking.eventDate}T00:00:00`);
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date;
}

export function formatDate(value: string | Date) {
  const date = typeof value === 'string' ? new Date(`${value}T00:00:00`) : value;
  return new Intl.DateTimeFormat(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTime(value: string) {
  const [hours = '0', minutes = '0'] = value.split(':');
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function isToday(dateKey: string) {
  return dateKey === todayKey();
}

export function isUpcoming(booking: Booking) {
  return parseBookingDateTime(booking).getTime() >= Date.now() && booking.status !== 'Cancelled';
}

export function isWithinNextDays(dateKey: string, days: number) {
  const start = new Date(`${todayKey()}T00:00:00`).getTime();
  const target = new Date(`${dateKey}T00:00:00`).getTime();
  return target >= start && target <= start + days * MS_PER_DAY;
}

export function monthStart(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function weekStart(date = new Date()) {
  const copy = new Date(date);
  const day = copy.getDay();
  copy.setDate(copy.getDate() - day);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function sameMonth(dateKey: string, date = new Date()) {
  const target = new Date(`${dateKey}T00:00:00`);
  return target.getMonth() === date.getMonth() && target.getFullYear() === date.getFullYear();
}

export function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function monthGrid(activeDate: Date) {
  const first = new Date(activeDate.getFullYear(), activeDate.getMonth(), 1);
  const gridStart = addDays(first, -first.getDay());
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}
