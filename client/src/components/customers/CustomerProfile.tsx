import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supplierApi, formatRupees, formatToken, ORDER_STATUS_META } from '../../utils/api';
import type { GrainOrder } from '../../types/graingo';

const CustomerProfile: React.FC = () => {
  const { id } = useParams();
  const [customer, setCustomer] = useState<any>(null);
  const [orders, setOrders] = useState<GrainOrder[]>([]);
  const [summary, setSummary] = useState({ totalOrders: 0, grindingOrders: 0, readymadeOrders: 0, totalSpent: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supplierApi
      .get(`/customers/${id}`)
      .then((res) => {
        setCustomer(res.data.customer);
        setOrders(res.data.orders || []);
        setSummary(res.data.summary || summary);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-sm text-on-surface-variant">Loading customer ledger...</div>;
  if (!customer) return <div className="p-8 text-sm text-error">Customer not found.</div>;

  return (
    <div className="space-y-6">
      <Link to="/owner/customers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="w-4 h-4" />
        Back to Customers
      </Link>

      <div className="rounded border border-outline bg-surface-container-lowest p-6 flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-on-surface">{customer.name}</h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {customer.phone} · {customer.address}
          </p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="text-xs font-bold text-on-surface-variant">Grinding Slots</p>
            <p className="font-mono-tabular text-2xl font-bold text-on-surface">{summary.grindingOrders}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-on-surface-variant">Atta Orders</p>
            <p className="font-mono-tabular text-2xl font-bold text-on-surface">{summary.readymadeOrders}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-on-surface-variant">Total Billed</p>
            <p className="font-mono-tabular text-2xl font-bold text-primary">{formatRupees(summary.totalSpent)}</p>
          </div>
        </div>
      </div>

      <div className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-5 py-3 bg-surface-container-low border-b border-outline-variant">
          <h2 className="font-display font-bold text-base text-on-surface">Order &amp; Milling History</h2>
        </div>
        <div className="divide-y divide-outline-variant">
          {orders.length === 0 ? (
            <div className="p-8 text-center text-sm text-on-surface-variant">No orders recorded yet.</div>
          ) : (
            orders.map((ord) => (
              <div key={ord._id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-on-surface">
                    {ord.orderType === 'CUSTOM_GRINDING'
                      ? `Token ${formatToken(ord.tokenNumber)} · ${ord.grainType} ${ord.approxWeightKg} kg (${ord.grindingTexture})`
                      : (ord.items || []).map((i) => `${i.name} ${i.packSizeKg}kg × ${i.quantity}`).join(', ')}
                  </p>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    {new Date(ord.createdAt).toLocaleDateString()} · {ORDER_STATUS_META[ord.status].label}
                  </p>
                </div>
                <p className="font-mono-tabular font-bold text-on-surface">
                  {formatRupees(ord.priceBreakdown?.totalAmount || 0)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;
