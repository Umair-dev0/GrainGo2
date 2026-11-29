import React, { useEffect, useState } from 'react';
import { Save, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { supplierApi, formatRupees } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import type { GrainType, GrindingRates, ReadymadeProduct } from '../../types/graingo';
import { LedgerCard } from '../shared/GrainGoPrimitives';

interface SettingsState {
  isMachineOpen: boolean;
  maxCapacityKgPerHour: number;
  pickupDeliveryCharge: number;
  grindingRates: GrindingRates;
  cleaningChargePerKg: number;
  availableSlots: string[];
  readymadeProducts: ReadymadeProduct[];
}

const SupplierSettings: React.FC = () => {
  const { refreshProfile } = useAuth();
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [newProduct, setNewProduct] = useState<{
    name: string;
    grainType: GrainType;
    packSizeKg: 5 | 10 | 25;
    price: string;
  }>({
    name: '',
    grainType: 'Wheat',
    packSizeKg: 5,
    price: '',
  });

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await supplierApi.get<SettingsState>('/supplier-settings');
      setSettings(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
  };

  const handleSaveMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving('machine');
    try {
      await supplierApi.put('/supplier-settings/machine', {
        isMachineOpen: settings.isMachineOpen,
        maxCapacityKgPerHour: Number(settings.maxCapacityKgPerHour),
        pickupDeliveryCharge: Number(settings.pickupDeliveryCharge),
      });
      await refreshProfile();
      flashNotice('Machine status, capacity & pickup charge saved.');
    } finally {
      setSaving(null);
    }
  };

  const handleSaveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving('rates');
    try {
      await supplierApi.put('/supplier-settings/rates', {
        grindingRates: settings.grindingRates,
        cleaningChargePerKg: Number(settings.cleaningChargePerKg),
      });
      flashNotice('Per-kg grinding rates & Safai cleaning fee updated.');
    } finally {
      setSaving(null);
    }
  };

  const handleSaveSlots = async (nextSlots: string[]) => {
    setSaving('slots');
    try {
      const res = await supplierApi.put('/supplier-settings/slots', {
        availableSlots: nextSlots,
      });
      setSettings((prev) => (prev ? { ...prev, availableSlots: res.data.availableSlots } : prev));
      flashNotice('Available grinding time slots updated.');
    } finally {
      setSaving(null);
    }
  };

  const handleAddSlot = async () => {
    if (!settings || !newSlot.trim()) return;
    const nextSlots = [...settings.availableSlots, newSlot.trim()];
    setNewSlot('');
    await handleSaveSlots(nextSlots);
  };

  const handleRemoveSlot = async (slot: string) => {
    if (!settings || settings.availableSlots.length <= 1) return;
    await handleSaveSlots(settings.availableSlots.filter((s) => s !== slot));
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name.trim() || !Number(newProduct.price)) return;
    setSaving('addProduct');
    try {
      const res = await supplierApi.post('/supplier-settings/products', {
        name: newProduct.name.trim(),
        grainType: newProduct.grainType,
        packSizeKg: newProduct.packSizeKg,
        price: Number(newProduct.price),
        inStock: true,
      });
      setSettings((prev) =>
        prev ? { ...prev, readymadeProducts: res.data.readymadeProducts } : prev
      );
      setNewProduct({ name: '', grainType: 'Wheat', packSizeKg: 5, price: '' });
      flashNotice('New readymade atta pack added to your catalog.');
    } finally {
      setSaving(null);
    }
  };

  const handleToggleStock = async (product: ReadymadeProduct) => {
    setSaving(product._id);
    try {
      const res = await supplierApi.put(`/supplier-settings/products/${product._id}`, {
        inStock: !product.inStock,
      });
      setSettings((prev) =>
        prev ? { ...prev, readymadeProducts: res.data.readymadeProducts } : prev
      );
    } finally {
      setSaving(null);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setSaving(productId);
    try {
      const res = await supplierApi.delete(`/supplier-settings/products/${productId}`);
      setSettings((prev) =>
        prev ? { ...prev, readymadeProducts: res.data.readymadeProducts } : prev
      );
      flashNotice('Product removed from catalog.');
    } finally {
      setSaving(null);
    }
  };

  if (loading || !settings) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded p-10 text-center text-sm text-on-surface-variant">
        Loading mill settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-secondary">
          Chakki Rate Card &amp; Catalog
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
          Rates, Time Slots &amp; Readymade Atta
        </h1>
      </div>

      {notice && (
        <div className="px-4 py-3 rounded bg-surface-variant border border-primary/30 text-primary text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 1. Machine Capacity & Pickup Charge */}
      <LedgerCard
        title="Machine Operations & Capacity"
        subtitle="Control live open status, hourly milling capacity (prevents slot overbooking), and pickup fee."
      >
        <form onSubmit={handleSaveMachine} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex items-center gap-2.5 p-3 rounded border border-outline-variant bg-surface-container-low cursor-pointer">
            <input
              type="checkbox"
              checked={settings.isMachineOpen}
              onChange={(e) =>
                setSettings({ ...settings, isMachineOpen: e.target.checked })
              }
              className="w-4 h-4 accent-primary"
            />
            <span className="text-xs font-bold text-on-surface">
              Chakki Open for Orders
            </span>
          </label>

          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">
              Max Capacity (kg/hour)
            </label>
            <input
              type="number"
              min={5}
              max={500}
              value={settings.maxCapacityKgPerHour}
              onChange={(e) =>
                setSettings({ ...settings, maxCapacityKgPerHour: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-sm font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">
              Home Pickup / Delivery Fee (₹)
            </label>
            <input
              type="number"
              min={0}
              max={500}
              value={settings.pickupDeliveryCharge}
              onChange={(e) =>
                setSettings({ ...settings, pickupDeliveryCharge: Number(e.target.value) })
              }
              className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-sm font-bold"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={saving === 'machine'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Machine Settings
            </button>
          </div>
        </form>
      </LedgerCard>

      {/* 2. Per-Kg Grinding Rates & Safai Cleaning */}
      <LedgerCard
        title="Per-Kg Grinding Rates & Cleaning (Safai)"
        subtitle="Displayed live on your marketplace card and used for automatic slot billing."
      >
        <form onSubmit={handleSaveRates} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(
              [
                ['wheat', 'Wheat (Gehun)'],
                ['jowar', 'Jowar (Jari)'],
                ['makka', 'Makka (Maize)'],
                ['bajra', 'Bajra'],
                ['multigrain', 'Multigrain'],
              ] as [keyof GrindingRates, string][]
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-[11px] font-bold text-on-surface mb-1">
                  {label} (₹/kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  value={settings.grindingRates[key]}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      grindingRates: {
                        ...settings.grindingRates,
                        [key]: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-sm font-bold"
                />
              </div>
            ))}

            <div>
              <label className="block text-[11px] font-bold text-secondary mb-1">
                Safai Cleaning (₹/kg)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={settings.cleaningChargePerKg}
                onChange={(e) =>
                  setSettings({ ...settings, cleaningChargePerKg: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded border border-secondary bg-surface-container-lowest font-mono-tabular text-sm font-bold"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving === 'rates'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Grinding Rates
          </button>
        </form>
      </LedgerCard>

      {/* 3. Available Time Slots */}
      <LedgerCard
        title="Grinding Time Slots"
        subtitle="Customers reserve tokens inside these daily grinding windows."
      >
        <div className="flex flex-wrap gap-2 mb-4">
          {settings.availableSlots.map((slot) => (
            <span
              key={slot}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-surface-container-low border border-outline-variant font-mono-tabular text-xs font-bold text-on-surface"
            >
              {slot}
              {settings.availableSlots.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSlot(slot)}
                  className="text-on-surface-variant hover:text-error cursor-pointer"
                  title="Remove slot"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </span>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 max-w-md">
          <input
            type="text"
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
            placeholder="e.g. 12:00 PM - 02:00 PM"
            className="flex-1 px-3 py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-xs"
          />
          <button
            type="button"
            disabled={saving === 'slots'}
            onClick={handleAddSlot}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Slot
          </button>
        </div>
      </LedgerCard>

      {/* 4. Readymade Atta Catalog Manager */}
      <LedgerCard
        title={`Readymade Packaged Atta Catalog (${settings.readymadeProducts.length})`}
        subtitle="Add, stock-toggle, or remove pre-ground packaged atta sacks sold directly by your Chakki."
      >
        <div className="divide-y divide-outline-variant mb-6">
          {settings.readymadeProducts.length === 0 ? (
            <p className="text-xs text-on-surface-variant py-4">
              No readymade atta packs listed yet. Add your first pack below.
            </p>
          ) : (
            settings.readymadeProducts.map((product) => (
              <div
                key={product._id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-on-surface">
                    {product.name}{' '}
                    <span className="font-mono-tabular text-xs text-primary">
                      ({product.packSizeKg} kg · {product.grainType})
                    </span>
                  </p>
                  <p className="font-mono-tabular text-xs font-bold text-secondary">
                    {formatRupees(product.price)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving === product._id}
                    onClick={() => handleToggleStock(product)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      product.inStock
                        ? 'bg-surface-variant text-primary border-primary/30'
                        : 'bg-error-container text-on-error-container border-error/30'
                    }`}
                  >
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                  <button
                    type="button"
                    disabled={saving === product._id}
                    onClick={() => handleDeleteProduct(product._id)}
                    className="p-1.5 rounded border border-outline-variant text-on-surface-variant hover:border-error hover:text-error cursor-pointer"
                    title="Delete pack"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add New Readymade Pack Form */}
        <form
          onSubmit={handleAddProduct}
          className="p-4 rounded bg-surface-container-low border border-outline-variant grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-bold text-on-surface mb-1">
              Pack Name
            </label>
            <input
              type="text"
              required
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              placeholder="e.g. Sharbati Whole Wheat Atta"
              className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-on-surface mb-1">Grain</label>
            <select
              value={newProduct.grainType}
              onChange={(e) =>
                setNewProduct({ ...newProduct, grainType: e.target.value as GrainType })
              }
              className="w-full px-2.5 py-2 rounded border border-outline bg-surface-container-lowest text-xs font-bold"
            >
              <option value="Wheat">Wheat</option>
              <option value="Jowar">Jowar</option>
              <option value="Makka">Makka</option>
              <option value="Bajra">Bajra</option>
              <option value="Multigrain">Multigrain</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-on-surface mb-1">Pack Size</label>
            <select
              value={newProduct.packSizeKg}
              onChange={(e) =>
                setNewProduct({
                  ...newProduct,
                  packSizeKg: Number(e.target.value) as 5 | 10 | 25,
                })
              }
              className="w-full px-2.5 py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-xs font-bold"
            >
              <option value={5}>5 kg</option>
              <option value={10}>10 kg</option>
              <option value={25}>25 kg</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-on-surface mb-1">Price (₹)</label>
            <input
              type="number"
              required
              min={1}
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              placeholder="260"
              className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-xs font-bold"
            />
          </div>
          <div className="sm:col-span-1">
            <button
              type="submit"
              disabled={saving === 'addProduct'}
              className="w-full py-2 px-3 rounded bg-primary text-on-primary text-xs font-bold flex items-center justify-center cursor-pointer"
              title="Add Readymade Atta Pack"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </form>
      </LedgerCard>
    </div>
  );
};

export default SupplierSettings;
