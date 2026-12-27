function shiftDateInput(value: string, days: number) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return shifted.toISOString().slice(0, 10);
}

export function tripDates(startDate: string, days: number) {
  return Array.from({ length: days }, (_, index) => shiftDateInput(startDate, index));
}

export function tripDayCount(startDate: string, endDate: string) {
  const start = startDate.slice(0, 10);
  const end = endDate.slice(0, 10);
  let count = 1;
  let cursor = start;
  while (cursor < end && count < 31) {
    cursor = shiftDateInput(cursor, 1);
    count += 1;
  }
  return count;
}

export function pickCurrentTrip<T extends { startDate: string; endDate: string }>(
  trips: T[],
  today: string,
) {
  const iso = today.slice(0, 10);
  const dated = trips.map((trip) => ({
    trip,
    start: trip.startDate.slice(0, 10),
    end: trip.endDate.slice(0, 10),
  }));

  const current = dated.find((item) => item.start <= iso && item.end >= iso);
  if (current) {
    return current.trip;
  }

  return dated
    .filter((item) => item.start > iso)
    .sort((left, right) => left.start.localeCompare(right.start))[0]?.trip;
}
