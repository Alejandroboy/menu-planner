import { useMemo, useState } from 'react';
import { filterSelectOptions, type SearchableOption } from '@/lib/select-options';

export function SearchableSelect({
  label,
  searchLabel,
  value,
  onChange,
  options,
  placeholder = 'Выберите значение',
}: {
  label: string;
  searchLabel: string;
  value: number;
  onChange: (value: number) => void;
  options: SearchableOption[];
  placeholder?: string;
}) {
  const [query, setQuery] = useState('');
  const visible = useMemo(
    () => filterSelectOptions(options, query, value > 0 ? value : undefined),
    [options, query, value],
  );

  return (
    <div className="mb-4">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <input
        className="field"
        type="search"
        value={query}
        placeholder={searchLabel}
        aria-label={searchLabel}
        onChange={(event) => setQuery(event.target.value)}
      />
      <select
        className="field"
        aria-label={label}
        value={value > 0 ? value : ''}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {visible.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {query.trim() && visible.length === 0 ? (
        <p className="mt-1 text-xs text-muted">Ничего не найдено.</p>
      ) : null}
    </div>
  );
}
