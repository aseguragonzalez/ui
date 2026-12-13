import { useEffect, useState } from 'react';
import { DataTable, Spinner, type SortDirection, type TableColumn } from '@aseguragonzalez/ui';

interface OrderRow extends Record<string, unknown> {
  id: string;
  customer: string;
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  date: string;
}

const STATUS_LABEL: Record<OrderRow['status'], string> = {
  pending: 'Pending',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });

const COLUMNS: TableColumn<OrderRow>[] = [
  { key: 'id', header: 'Order' },
  { key: 'customer', header: 'Customer', sortable: true },
  { key: 'total', header: 'Total', align: 'right', sortable: true, render: (value) => money.format(value as number) },
  { key: 'status', header: 'Status', render: (value) => STATUS_LABEL[value as OrderRow['status']] },
  {
    key: 'date',
    header: 'Date',
    sortable: true,
    render: (value) => new Date(value as string).toLocaleDateString('en-US'),
  },
];

export type FetchOrders = (sort: { sortKey: string; sortDirection: SortDirection }) => Promise<OrderRow[]>;

// Controlled sort: the server sorts, so the table shows `data` in the order it receives it.
export function OrdersTable({ fetchOrders }: { fetchOrders: FetchOrders }) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [sortKey, setSortKey] = useState('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    fetchOrders({ sortKey, sortDirection })
      .then((rows) => current && setOrders(rows))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [fetchOrders, sortKey, sortDirection]);

  if (loading) {
    return <Spinner size="lg" label="Loading orders" />;
  }

  return (
    <DataTable<OrderRow>
      caption="Orders"
      columns={COLUMNS}
      data={orders}
      rowKey="id"
      sortKey={sortKey}
      sortDirection={sortDirection}
      onSort={(key, direction) => {
        setLoading(true);
        setSortKey(key);
        setSortDirection(direction);
      }}
      emptyMessage="No orders found."
    />
  );
}
