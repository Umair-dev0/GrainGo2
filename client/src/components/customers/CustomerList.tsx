import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Users, ArrowRight } from 'lucide-react';
import { supplierApi } from '../../utils/api';
import type { CustomerAccount } from '../../types/graingo';
import { LedgerCard, EmptyState } from '../shared/GrainGoPrimitives';

const CustomerList: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerAccount[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    customerType: 'home' as 'home' | 'shop' | 'office',
  });
  const [notice, setNotice] = useState('');

  const loadCustomers = async (q = '') => {
    setLoading(true);
    try {
      const res = await supplierApi.get<{ customers: CustomerAccount[] }>(
        `/customers${q ? `?search=${encodeURIComponent(q)}` : ''}`
      );
      setCustomers(res.data.customers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      await supplierApi.post('/customers', form);
      setForm({ name: '', phone: '', address: '', customerType: 'home' });
      setShowAdd(false);
      setNotice('Customer linked to your Chakki ledger.');
      await loadCustomers(search);
    } catch (err: any) {
      setNotice(err.response?.data?.message || 'Could not add customer.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Neighbourhood Directory
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
            Chakki Customers
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>{showAdd ? 'Close Form' : 'Add Walk-In Customer'}</span>
        </button>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded bg-surface-variant border border-primary/30 text-primary text-xs font-bold">
          {notice}
        </div>
      )}

      {showAdd && (
        <LedgerCard title="Add Walk-In Household / Shop Customer">
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Customer Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-3 py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-xs"
            />
            <input
              type="text"
              required
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs sm:col-span-2"
            />
            <div className="sm:col-span-2 flex items-center justify-between gap-3">
              <select
                value={form.customerType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    customerType: e.target.value as 'home' | 'shop' | 'office',
                  })
                }
                className="px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs font-bold"
              >
                <option value="home">Household</option>
                <option value="shop">Kirana / Shop</option>
                <option value="office">Office / Canteen</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold cursor-pointer"
              >
                Save Customer
              </button>
            </div>
          </form>
        </LedgerCard>
      )}

      <LedgerCard
        title={`Registered Households (${customers.length})`}
        rightSlot={
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadCustomers(e.target.value);
              }}
              placeholder="Search name or phone..."
              className="pl-8 pr-3 py-1.5 rounded border border-outline bg-surface-container-lowest text-xs"
            />
          </div>
        }
      >
        {loading ? (
          <p className="text-xs text-on-surface-variant py-6 text-center">Loading directory...</p>
        ) : customers.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" />}
            title="No customers yet"
            description="Households who book grinding slots or buy readymade atta will be linked here automatically."
          />
        ) : (
          <div className="divide-y divide-outline-variant">
            {customers.map((c) => (
              <div
                key={c._id || c.id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm text-on-surface">
                      {c.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-[2px] bg-surface-container-low border border-outline-variant text-[11px] font-bold uppercase text-on-surface-variant">
                      {c.customerType}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    <span className="font-mono-tabular font-bold text-on-surface">{c.phone}</span>{' '}
                    · {c.address}
                  </p>
                </div>

                <Link
                  to={`/owner/customers/${c._id || c.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline shrink-0"
                >
                  <span>Order Ledger</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </LedgerCard>
    </div>
  );
};

export default CustomerList;
