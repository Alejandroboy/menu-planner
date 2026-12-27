const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const;

export function shiftDateInput(value: string, days: number) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return shifted.toISOString().slice(0, 10);
}

export function tripDates(startDate: string, days: number) {
  return Array.from({ length: days }, (_, index) => shiftDateInput(startDate, index));
}

export function tripEndDate(startDate: string, days: number) {
  return shiftDateInput(startDate, days - 1);
}

export function dateOnly(value: Date | string) {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

export function asUtcDate(value: string) {
  return new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
}

export function formatTripDay(value: string) {
  const [, month, day] = value.slice(0, 10).split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

export function dayPlanName(tripName: string, date: string) {
  return `${tripName} · ${formatTripDay(date)}`.slice(0, 255);
}
