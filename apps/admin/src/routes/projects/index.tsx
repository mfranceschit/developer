import { Badge, Button, Card, Checkbox, Select, Table } from '@mfranceschit/ui';
import { createFileRoute, type SearchSchemaInput, useNavigate } from '@tanstack/react-router';
import { StatusFilter } from '@/features/work/StatusFilter';
import { type ProjectRow, useWorkRelations } from '@/features/work/useWorkRelations';
import { toPublishedId } from '@/shared/lib/ids';
import {
  filterProjects,
  type ProjectListSearch,
  projectListSearchSchema,
  UNASSIGNED,
} from '@/shared/lib/workFilters';
import { PROJECT_KIND_LABELS, PROJECT_KINDS } from '@/shared/schemas';
import { DocumentStatusBadge } from '@/widgets/DocumentStatusBadge/DocumentStatusBadge';
import { ListFilterBar } from '@/widgets/ListFilterBar/ListFilterBar';
import { PageHeader } from '@/widgets/PageHeader/PageHeader';

export const Route = createFileRoute('/projects/')({
  validateSearch: (search: Partial<ProjectListSearch> & SearchSchemaInput) =>
    projectListSearchSchema.parse(search),
  component: ProjectsListPage,
});

type Option = { value: string; label: string };

const SORT_OPTIONS = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'updated', label: 'Recently updated' },
];

function ProjectsListPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { relations, projects: rows, products, isLoading } = useWorkRelations();
  const published = rows.filter((r) => r._status === 'published').length;
  const pending = rows.length - published;
  const visible = filterProjects(rows, search, relations);

  const setSearch = (patch: Partial<ProjectListSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  const productOptions: Option[] = [
    { value: '', label: 'All products' },
    { value: UNASSIGNED, label: 'Unassigned' },
    ...products.map((p) => ({ value: toPublishedId(p._id), label: p.name })),
  ];

  if (isLoading) {
    return <p className="font-sans text-sm text-[var(--text-muted)]">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Work"
        title="Projects"
        subtitle={`${rows.length} projects · ${published} published · ${pending} with pending changes`}
        action={
          <Button onClick={() => navigate({ to: '/projects/$id', params: { id: 'new' } })}>
            New project
          </Button>
        }
      />
      <ListFilterBar
        search={search.q}
        onSearchChange={(q) => setSearch({ q })}
        searchPlaceholder="Search name or technology"
        sort={{
          value: search.sort,
          options: SORT_OPTIONS,
          onChange: (sort) => setSearch({ sort: sort as ProjectListSearch['sort'] }),
        }}
      >
        <Select<Option>
          className="w-[200px]"
          items={productOptions}
          itemToString={(o) => o.label}
          itemToValue={(o) => o.value}
          value={[search.product]}
          onValueChange={(v) => setSearch({ product: v[0] ?? '' })}
        />
        <StatusFilter value={search.status} onChange={(status) => setSearch({ status })} />
      </ListFilterBar>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {PROJECT_KINDS.map((kind) => (
          <Checkbox
            key={kind}
            label={PROJECT_KIND_LABELS[kind]}
            checked={search.kinds.includes(kind)}
            onCheckedChange={(checked) =>
              setSearch({
                kinds: checked ? [...search.kinds, kind] : search.kinds.filter((k) => k !== kind),
              })
            }
          />
        ))}
      </div>
      <Card padding="0" className="overflow-hidden">
        <Table<ProjectRow>
          rows={visible}
          getRowKey={(row) => row._id}
          onRowClick={(row) => navigate({ to: '/projects/$id', params: { id: row._id } })}
          columns={[
            { header: 'Name', render: (row) => row.name },
            {
              header: 'Product',
              render: (row) =>
                relations.productByProject.get(toPublishedId(row._id))?.name ?? (
                  <Badge tone="neutral">Unassigned</Badge>
                ),
            },
            {
              header: 'Kinds',
              render: (row) => (row.kinds ?? []).map((k) => PROJECT_KIND_LABELS[k]).join(', '),
            },
            {
              header: 'Status',
              align: 'right',
              render: (row) => <DocumentStatusBadge status={row._status} />,
            },
          ]}
        />
      </Card>
    </div>
  );
}
