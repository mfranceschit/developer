import { Input, Select } from '@mfranceschit/ui';
import type { ReactNode } from 'react';

type Option = { value: string; label: string };

export function ListFilterBar({
  search,
  onSearchChange,
  searchPlaceholder,
  sort,
  children,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  sort: { value: string; options: Option[]; onChange: (value: string) => void };
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        className="min-w-[220px] flex-1"
        value={search}
        placeholder={searchPlaceholder}
        aria-label="Search"
        onChange={(event) => onSearchChange(event.target.value)}
      />
      {children}
      <Select<Option>
        className="w-[200px]"
        items={sort.options}
        itemToString={(option) => option.label}
        itemToValue={(option) => option.value}
        value={[sort.value]}
        onValueChange={(value) => value[0] && sort.onChange(value[0])}
      />
    </div>
  );
}
