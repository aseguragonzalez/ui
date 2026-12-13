# Data table

`DataTable<TRow>` renders an accessible `<table>` with a caption, optional column sorting and an empty state.

Examples: [`examples/data-table/data-table-basic.tsx`](../examples/data-table/data-table-basic.tsx) (sorting in
the table), [`examples/data-table/data-table-sortable.tsx`](../examples/data-table/data-table-sortable.tsx) (the
server sorts).

## Row type

`TRow` must extend `Record<string, unknown>`. An `interface` needs it declared; a `type` alias satisfies it as is:

```ts
interface UserRow extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}
```

## Columns

```ts
const columns: TableColumn<UserRow>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'email', header: 'Email' },
  {
    key: 'createdAt',
    header: 'Joined',
    sortable: true,
    render: (value) => new Date(value as string).toLocaleDateString(),
  },
  { key: 'id', header: 'Actions', align: 'right', render: (_, row) => <Link href={`/users/${row.id}`}>View</Link> },
];
```

`render(value, row)` gets `row[key]` as `unknown`; cast it, or use `row` to combine fields. `align` applies to the
header and every cell of the column. `key` doubles as the React key of the column, so two columns can't share one.

## Sorting

**In the table:** pass `defaultSortKey` and `defaultSortDirection`. Clicking a sortable header sorts a copy of
`data` (numbers numerically, everything else with `localeCompare`) and toggles the direction.

```tsx
<DataTable caption="Users" columns={columns} data={users} rowKey="id" defaultSortKey="name" emptyMessage="No users yet." />
```

**Outside the table (server-side):** pass `sortKey`, `sortDirection` and `onSort`. Once `sortKey` is defined the
table doesn't sort `data`: it shows the rows in the order it receives them, and `onSort(key, direction)` tells you
what the user asked for.

```tsx
<DataTable
  caption="Users"
  columns={columns}
  data={users}
  rowKey="id"
  sortKey={sortKey}
  sortDirection={sortDirection}
  onSort={(key, direction) => {
    setSortKey(key);
    setSortDirection(direction);
  }}
/>
```

## Gotchas

- `caption` is required: it is the visible `<caption>` and the `aria-label` of the scrollable region around the table.
- Pass `rowKey` (a field with unique values). Without it rows are keyed by index, which mixes up row state when the
  order changes.
- There is no pagination: every row in `data` renders. Pass one page of rows and render the page controls and the
  total next to the table.
- `emptyMessage` defaults to `'No data available.'`. The screen-reader announcement after sorting
  (`'Table sorted by <header>, ascending.'`) is English and has no prop to change it.
