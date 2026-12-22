import { Badge, Button, Card, Select, Table } from '@mfranceschit/ui';
import { createFileRoute, type SearchSchemaInput, useNavigate } from '@tanstack/react-router';
import { StatusFilter } from '@/features/work/StatusFilter';
import { type ProductRow, useWorkRelations } from '@/features/work/useWorkRelations';
import { toPublishedId } from '@/shared/lib/ids';
import { countExisting } from '@/shared/lib/workRelations';
import {
  filterProducts,
  type ProductListSearch,
  productListSearchSchema,
  UNASSIGNED,
} from '@/shared/lib/workFilters';
import { DocumentStatusBadge } from '@/widgets/DocumentStatusBadge/DocumentStatusBadge';
import { ListFilterBar } from '@/widgets/ListFilterBar/ListFilterBar';
import { PageHeader } from '@/widgets/PageHeader/PageHeader';

export const Route = createFileRoute('/products/')({
  validateSearch: (search: Partial<ProductListSearch> & SearchSchemaInput) =>
    productListSearchSchema.parse(search),
  component: ProductsListPage,
});

type Option = { value: string; label: string };

const SORT_OPTIONS = [
  { value: 'story', label: 'Story order' },
  { value: 'name', label: 'Name A–Z' },
];

function ProductsListPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { relations, projects, products: rows, experiences, isLoading } = useWorkRelations();
  const projectIds = new Set(projects.map((p) => toPublishedId(p._id)));
  const published = rows.filter((r) => r._status === 'published').length;
  const visible = filterProducts(rows, search, relations, experiences);

  const setSearch = (patch: Partial<ProductListSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  const experienceOptions: Option[] = [
    { value: '', label: 'All experiences' },
    { value: UNASSIGNED, label: 'Not in an experience' },
    ...experiences.map((e) => ({ value: toPublishedId(e._id), label: e.company })),
  ];

  if (isLoading) {
    return <p className="font-sans text-sm text-[var(--text-muted)]">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Work"
        title="Products"
        subtitle={`${rows.length} products · ${published} published · ${rows.length - published} with pending changes`}
        action={
          <Button onClick={() => navigate({ to: '/products/$id', params: { id: 'new' } })}>
            New product
          </Button>
        }
      />
      <ListFilterBar
        search={search.q}
        onSearchChange={(q) => setSearch({ q })}
        searchPlaceholder="Search name or client"
        sort={{
          value: search.sort,
          options: SORT_OPTIONS,
          onChange: (sort) => setSearch({ sort: sort as ProductListSearch['sort'] }),
        }}
      >
        <Select<Option>
          className="w-[200px]"
          items={experienceOptions}
          itemToString={(o) => o.label}
          itemToValue={(o) => o.value}
          value={[search.experience]}
          onValueChange={(v) => setSearch({ experience: v[0] ?? '' })}
        />
        <StatusFilter value={search.status} onChange={(status) => setSearch({ status })} />
      </ListFilterBar>
      <Card padding="0" className="overflow-hidden">
        <Table<ProductRow>
          rows={visible}
          getRowKey={(row) => row._id}
          onRowClick={(row) => navigate({ to: '/products/$id', params: { id: row._id } })}
          columns={[
            { header: 'Name', render: (row) => row.name },
            {
              header: 'Experience',
              render: (row) =>
                relations.experienceByProduct.get(toPublishedId(row._id))?.company ?? (
                  <Badge tone="neutral">Not in an experience</Badge>
                ),
            },
            { header: 'Client', render: (row) => row.client ?? '' },
            { header: 'Projects', align: 'right', render: (row) => countExisting(row.projects, projectIds) },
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
