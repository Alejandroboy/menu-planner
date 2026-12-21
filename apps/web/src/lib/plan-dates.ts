export function shiftDateInput(value: string, days: number) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return shifted.toISOString().slice(0, 10);
}
