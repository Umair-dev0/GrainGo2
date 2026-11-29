import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus } from 'lucide-react';
import { supplierApi } from '../../utils/api';

interface SupplierCustomer {
  _id: string;
  name: string;
  phone: string;
  address: string;
  customerType: string;
  stats?: { totalOrders: number };
}

const CustomerList: React.FC = () => {
  const [customers, setCustomers] = useState<SupplierCustomer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [customerType, setCustomerType] = useState<'home' | 'shop' | 'office'>('home');
  const [message, setMessage] = useState('');

  const loadCustomers = async (q = '') => {
    try {
      const res = await supplierApi.get(`/customers${q ? `?search=${encodeURIComponent(q)}` : ''}`);
      setCustomers(res.data.customers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers(search);
  }, [search]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      await supplierApi.post('/customers', { name, phone, address, customerType });
      setName('');
      setPhone('');
      setAddress('');
      setShowAdd(false);
      setMessage('Customer added to mill directory.');
      loadCustomers(search);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Could not add customer');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-on-surface">Chakki Customers</h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Households and local shops booking grinding slots or readymade atta from your mill.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>{showAdd ? 'Close Form' : 'Add Walk-in Customer'}</span>
        </button>
      </div>

      {message && (
        <div className="px-4 py-3 rounded border border-primary/40 bg-surface-variant text-sm font-semibold text-primary">
          {message}
        </div>
      )}

      {showAdd && (
        <form onSubmit={handleAdd} className="p-5 rounded border border-outline bg-surface-container-lowest grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label htmlFor="cust-name" className="block text-xs font-bold text-on-surface-variant mb-1">Full Name</label>
            <input id="cust-name" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded border border-outline-variant text-sm" />
          </div>
          <div>
            <label htmlFor="cust-phone" className="block text-xs font-bold text-on-surface-variant mb-1">Phone Number</label>
            <input id="cust-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 rounded border border-outline-variant text-sm font-mono-tabular" />
          </div>
          <div>
            <label htmlFor="cust-addr" className="block text-xs font-bold text-on-surface-variant mb-1">Address</label>
            <input id="cust-addr" required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 rounded border border-outline-variant text-sm" />
          </div>
          <div className="flex gap-2">
            <select aria-label="Customer type" value={customerType} onChange={(e) => setCustomerType(e.target.value as 'home' | 'shop' | 'office')} className="px-2.5 py-2 rounded border border-outline-variant text-sm">
              <option value="home">Home</option>
              <option value="shop">Shop</option>
              <option value="office">Office</option>
            </select>
            <button type="submit" className="flex-1 px-4 py-2 rounded bg-primary text-on-primary text-sm font-semibold cursor-pointer">
              Save
            </button>
          </div>
        </form>
      )}

      <div className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant flex items-center gap-3">
          <Search className="w-4 h-4 text-on-surface-variant" />
          <input
            type="text"
            placeholder="Search by customer name, phone, or lane..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-on-surface focus:outline-none"
          />
          <span className="font-mono-tabular text-xs font-bold text-on-surface-variant">{customers.length} total</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-on-surface-variant">Loading directory...</div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center text-sm text-on-surface-variant">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low/50 text-xs font-bold text-on-surface-variant">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4 text-right">Orders</th>
                  <th className="py-3 px-4 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-sm">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-surface-container-low/40">
                    <td className="py-3.5 px-4 font-semibold text-on-surface">
                      {c.name} <span className="text-xs font-normal text-on-surface-variant">· {c.customerType}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-on-surface-variant">{c.phone}</td>
                    <td className="py-3.5 px-4 text-on-surface-variant max-w-xs truncate">{c.address}</td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-on-surface">
                      {c.stats?.totalOrders ?? 0}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/owner/customers/${c._id}/profile`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        View Ledger
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerList;
