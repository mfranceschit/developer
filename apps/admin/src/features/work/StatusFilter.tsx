import { Select } from '@mfranceschit/ui';
import type { ProjectListSearch } from '@/shared/lib/workFilters';

type StatusFilterValue = ProjectListSearch['status'];
type Option = { value: StatusFilterValue; label: string };

const OPTIONS: Option[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'unpublished-changes', label: 'Changed' },
];

export function StatusFilter({
  value,
  onChange,
}: {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
}) {
  return (
    <Select<Option>
      className="w-[170px]"
      items={OPTIONS}
      itemToString={(option) => option.label}
      itemToValue={(option) => option.value}
      value={[value]}
      onValueChange={(next) => next[0] && onChange(next[0] as StatusFilterValue)}
    />
  );
}
