function shiftDateInput(value: string, days: number) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return shifted.toISOString().slice(0, 10);
}

export function weekRange(value: string, weekStartsOn = 1) {
  const iso = value.slice(0, 10);
  const [year, month, day] = iso.split('-').map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const start = ((weekStartsOn % 7) + 7) % 7;
  const offset = (weekday - start + 7) % 7;
  const from = shiftDateInput(iso, -offset);
  return { from, to: shiftDateInput(from, 6) };
}

const WEEKDAY_NAMES = [
  'Воскресенье',
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
] as const;

export const WEEKDAY_LABELS = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
  'Воскресенье',
] as const;

export function weekdayLabels(weekStartsOn = 1) {
  const start = ((weekStartsOn % 7) + 7) % 7;
  return Array.from({ length: 7 }, (_, index) => WEEKDAY_NAMES[(start + index) % 7]);
}

export function weekDays(from: string) {
  return Array.from({ length: 7 }, (_, index) => shiftDateInput(from, index));
}

export { shiftDateInput };

export function defaultShoppingWeekDate(planDates: string[], today: string, weekStartsOn = 1) {
  const todayIso = today.slice(0, 10);
  const currentWeek = weekRange(todayIso, weekStartsOn);
  const dates = planDates.map((value) => value.slice(0, 10)).filter(Boolean);
  const hasCurrentWeekPlan = dates.some(
    (date) => date >= currentWeek.from && date <= currentWeek.to,
  );

  if (hasCurrentWeekPlan || dates.length === 0) {
    return todayIso;
  }

  return dates.reduce((latest, date) => (date > latest ? date : latest));
}
