import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supplierApi, formatRupees, formatToken } from '../../utils/api';
import type { CustomerAccount, GrainOrder } from '../../types/graingo';
import { LedgerCard, StatusBadge } from '../shared/GrainGoPrimitives';

interface CustomerProfileResponse {
  customer: CustomerAccount;
  orders: GrainOrder[];
  summary: {
    totalOrders: number;
    grindingOrders: number;
    readymadeOrders: number;
    totalSpent: number;
  };
}

const CustomerProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<CustomerProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    supplierApi
      .get<CustomerProfileResponse>(`/customers/${id}`)
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded p-10 text-center text-sm text-on-surface-variant">
        Loading customer ledger...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded p-10 text-center text-sm text-on-surface-variant">
        Customer record not found.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        to="/owner/customers"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface-variant hover:text-primary"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Customers
      </Link>

      <LedgerCard
        title={data.customer.name}
        subtitle={`${data.customer.phone} · ${data.customer.address}`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
            <p className="text-[11px] font-bold text-on-surface-variant">Total Orders</p>
            <p className="font-mono-tabular text-xl font-bold text-on-surface mt-0.5">
              {data.summary.totalOrders}
            </p>
          </div>
          <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
            <p className="text-[11px] font-bold text-on-surface-variant">Grinding Slots</p>
            <p className="font-mono-tabular text-xl font-bold text-secondary mt-0.5">
              {data.summary.grindingOrders}
            </p>
          </div>
          <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
            <p className="text-[11px] font-bold text-on-surface-variant">Readymade Atta</p>
            <p className="font-mono-tabular text-xl font-bold text-primary mt-0.5">
              {data.summary.readymadeOrders}
            </p>
          </div>
          <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
            <p className="text-[11px] font-bold text-on-surface-variant">Total Spend</p>
            <p className="font-mono-tabular text-xl font-bold text-primary mt-0.5">
              {formatRupees(data.summary.totalSpent)}
            </p>
          </div>
        </div>
      </LedgerCard>

      <LedgerCard title="Grinding & Atta History">
        {data.orders.length === 0 ? (
          <p className="text-xs text-on-surface-variant">No orders recorded yet.</p>
        ) : (
          <div className="divide-y divide-outline-variant">
            {data.orders.map((order) => (
              <div
                key={order._id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-on-surface">
                    {order.orderType === 'CUSTOM_GRINDING'
                      ? `Token ${formatToken(order.tokenNumber)} · ${order.grainType} (${order.approxWeightKg} kg, ${order.grindingTexture})`
                      : (order.items || [])
                          .map((i) => `${i.name} ${i.packSizeKg}kg × ${i.quantity}`)
                          .join(', ')}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-on-surface-variant mt-0.5">
                    {String(order.createdAt).slice(0, 10)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-sm font-bold text-primary">
                    {formatRupees(order.priceBreakdown?.totalAmount || 0)}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </LedgerCard>
    </div>
  );
};

export default CustomerProfile;
