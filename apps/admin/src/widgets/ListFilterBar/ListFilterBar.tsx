import { Input, Select } from '@mfranceschit/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';

type Option = { value: string; label: string };

const SEARCH_DELAY_MS = 300;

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
  const [text, setText] = useState(search);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setText(search);
  }, [search]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (value: string) => {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearchChange(value), SEARCH_DELAY_MS);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        className="min-w-[220px] flex-1"
        value={text}
        placeholder={searchPlaceholder}
        aria-label="Search"
        onChange={(event) => handleChange(event.target.value)}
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
