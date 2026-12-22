import { Button, Card, Table } from '@mfranceschit/ui';
import { createFileRoute, type SearchSchemaInput, useNavigate } from '@tanstack/react-router';
import { StatusFilter } from '@/features/work/StatusFilter';
import { type ExperienceRow, useWorkRelations } from '@/features/work/useWorkRelations';
import { toPublishedId } from '@/shared/lib/ids';
import { countExisting } from '@/shared/lib/workRelations';
import {
  type ExperienceListSearch,
  experienceListSearchSchema,
  filterExperiences,
} from '@/shared/lib/workFilters';
import { DocumentStatusBadge } from '@/widgets/DocumentStatusBadge/DocumentStatusBadge';
import { ListFilterBar } from '@/widgets/ListFilterBar/ListFilterBar';
import { PageHeader } from '@/widgets/PageHeader/PageHeader';

export const Route = createFileRoute('/experience/')({
  validateSearch: (search: Partial<ExperienceListSearch> & SearchSchemaInput) =>
    experienceListSearchSchema.parse(search),
  component: ExperienceListPage,
});

const SORT_OPTIONS = [
  { value: 'start', label: 'Newest first' },
  { value: 'company', label: 'Company A–Z' },
];

function period(row: ExperienceRow): string {
  return `${row.startDate ?? ''} – ${row.endDate || 'Present'}`;
}

function ExperienceListPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { experiences: rows, products, isLoading } = useWorkRelations();
  const productIds = new Set(products.map((p) => toPublishedId(p._id)));
  const published = rows.filter((r) => r._status === 'published').length;
  const visible = filterExperiences(rows, search);

  const setSearch = (patch: Partial<ExperienceListSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  if (isLoading) {
    return <p className="font-sans text-sm text-[var(--text-muted)]">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Work"
        title="Experience"
        subtitle={`${rows.length} entries · ${published} published · ${rows.length - published} with pending changes`}
        action={
          <Button onClick={() => navigate({ to: '/experience/$id', params: { id: 'new' } })}>
            New experience
          </Button>
        }
      />
      <ListFilterBar
        search={search.q}
        onSearchChange={(q) => setSearch({ q })}
        searchPlaceholder="Search company or role"
        sort={{
          value: search.sort,
          options: SORT_OPTIONS,
          onChange: (sort) => setSearch({ sort: sort as ExperienceListSearch['sort'] }),
        }}
      >
        <StatusFilter value={search.status} onChange={(status) => setSearch({ status })} />
      </ListFilterBar>
      <Card padding="0" className="overflow-hidden">
        <Table<ExperienceRow>
          rows={visible}
          getRowKey={(row) => row._id}
          onRowClick={(row) => navigate({ to: '/experience/$id', params: { id: row._id } })}
          columns={[
            { header: 'Company', render: (row) => row.company },
            { header: 'Role', render: (row) => row.role?.en ?? '' },
            { header: 'Period', render: period },
            { header: 'Products', align: 'right', render: (row) => countExisting(row.products, productIds) },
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
