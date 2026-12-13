import { Badge, DataTable, type TableColumn } from '@aseguragonzalez/ui';

// An interface needs `extends Record<string, unknown>`; a `type` alias satisfies it without one.
interface ProductRow extends Record<string, unknown> {
  id: string;
  name: string;
  category: string;
  price: number;
  active: boolean;
}

const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });

const COLUMNS: TableColumn<ProductRow>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'category', header: 'Category', sortable: true },
  { key: 'price', header: 'Price', align: 'right', sortable: true, render: (value) => price.format(value as number) },
  {
    key: 'active',
    header: 'Status',
    align: 'center',
    render: (value) => <Badge variant={value ? 'success' : 'neutral'}>{value ? 'Active' : 'Inactive'}</Badge>,
  },
];

const PRODUCTS: ProductRow[] = [
  { id: '1', name: 'Basic plan', category: 'Subscription', price: 9.99, active: true },
  { id: '2', name: 'Pro plan', category: 'Subscription', price: 29.99, active: true },
  { id: '3', name: 'Analytics add-on', category: 'Add-on', price: 14.99, active: false },
];

export function ProductTable({ products = PRODUCTS }: { products?: ProductRow[] }) {
  return (
    <DataTable<ProductRow>
      caption="Product catalog"
      columns={COLUMNS}
      data={products}
      rowKey="id"
      defaultSortKey="name"
      defaultSortDirection="asc"
      emptyMessage="No products yet."
    />
  );
}
