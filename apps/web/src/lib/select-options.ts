export type SearchableOption = {
  value: number;
  label: string;
  disabled?: boolean;
};

export function filterSelectOptions(
  options: SearchableOption[],
  query: string,
  selectedValue?: number,
): SearchableOption[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return options;
  }

  return options.filter(
    (option) => option.value === selectedValue || option.label.toLowerCase().includes(normalized),
  );
}
