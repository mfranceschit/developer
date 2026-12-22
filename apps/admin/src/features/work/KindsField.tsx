import { Checkbox } from '@mfranceschit/ui';
import { PROJECT_KIND_LABELS, PROJECT_KINDS } from '@/shared/schemas';
import type { ProjectKind } from '@/shared/types';

export function KindsField({
  value,
  onChange,
}: {
  value: ProjectKind[];
  onChange: (next: ProjectKind[]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {PROJECT_KINDS.map((kind) => (
        <Checkbox
          key={kind}
          label={PROJECT_KIND_LABELS[kind]}
          checked={value.includes(kind)}
          onCheckedChange={(checked) =>
            onChange(
              checked
                ? PROJECT_KINDS.filter((k) => k === kind || value.includes(k))
                : value.filter((k) => k !== kind),
            )
          }
        />
      ))}
    </div>
  );
}
