import React, { useEffect, useState } from 'react';
import { Plus, Power, Save, Trash2 } from 'lucide-react';
import { supplierApi, formatRupees } from '../../utils/api';
import type { GrainType, GrindingRates, ReadymadeProduct } from '../../types/graingo';

const GRAIN_OPTIONS: GrainType[] = ['Wheat', 'Jowar', 'Makka', 'Bajra', 'Multigrain'];

const SupplierSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Machine & Capacity
  const [isMachineOpen, setIsMachineOpen] = useState(true);
  const [maxCapacityKgPerHour, setMaxCapacityKgPerHour] = useState(50);
  const [pickupDeliveryCharge, setPickupDeliveryCharge] = useState(30);

  // Grinding Rates & Cleaning Fee
  const [rates, setRates] = useState<GrindingRates>({
    wheat: 6,
    jowar: 8,
    makka: 8,
    bajra: 8,
    multigrain: 10,
  });
  const [cleaningChargePerKg, setCleaningChargePerKg] = useState(2);

  // Time Slots
  const [slots, setSlots] = useState<string[]>([]);
  const [newSlot, setNewSlot] = useState('');

  // Readymade Atta Catalog
  const [products, setProducts] = useState<ReadymadeProduct[]>([]);
  const [newProdName, setNewProdName] = useState('');
  const [newProdGrain, setNewProdGrain] = useState<GrainType>('Wheat');
  const [newProdPack, setNewProdPack] = useState<5 | 10 | 25>(5);
  const [newProdPrice, setNewProdPrice] = useState('260');
  const [editingPrices, setEditingPrices] = useState<Record<string, string>>({});

  const loadSettings = async () => {
    try {
      const res = await supplierApi.get('/supplier-settings');
      const d = res.data;
      setIsMachineOpen(Boolean(d.isMachineOpen));
      setMaxCapacityKgPerHour(Number(d.maxCapacityKgPerHour || 50));
      setPickupDeliveryCharge(Number(d.pickupDeliveryCharge ?? 30));
      setRates(d.grindingRates || { wheat: 6, jowar: 8, makka: 8, bajra: 8, multigrain: 10 });
      setCleaningChargePerKg(Number(d.cleaningChargePerKg ?? 0));
      setSlots(d.availableSlots || []);
      setProducts(d.readymadeProducts || []);
      const priceMap: Record<string, string> = {};
      (d.readymadeProducts || []).forEach((p: ReadymadeProduct) => {
        priceMap[p._id] = String(p.price);
      });
      setEditingPrices(priceMap);
    } catch {
      setError('Failed to load mill settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const showSaved = (msg: string) => {
    setError('');
    setNotice(msg);
  };

  const saveMachineSettings = async (nextOpen = isMachineOpen) => {
    setSavingSection('machine');
    try {
      await supplierApi.put('/supplier-settings/machine', {
        isMachineOpen: nextOpen,
        maxCapacityKgPerHour: Number(maxCapacityKgPerHour),
        pickupDeliveryCharge: Number(pickupDeliveryCharge),
      });
      setIsMachineOpen(nextOpen);
      showSaved('Machine status and hourly capacity updated.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not save machine settings');
    } finally {
      setSavingSection(null);
    }
  };

  const saveRates = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSection('rates');
    try {
      await supplierApi.put('/supplier-settings/rates', {
        grindingRates: rates,
        cleaningChargePerKg: Number(cleaningChargePerKg),
      });
      showSaved('Per-kg grinding rates and Safai cleaning fee saved.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not save grinding rates');
    } finally {
      setSavingSection(null);
    }
  };

  const addSlot = async () => {
    const trimmed = newSlot.trim();
    if (!trimmed) return;
    if (slots.includes(trimmed)) {
      setError('That time slot already exists.');
      return;
    }
    const updated = [...slots, trimmed];
    setSavingSection('slots');
    try {
      const res = await supplierApi.put('/supplier-settings/slots', { availableSlots: updated });
      setSlots(res.data.availableSlots);
      setNewSlot('');
      showSaved('Added new grinding time slot.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not update slots');
    } finally {
      setSavingSection(null);
    }
  };

  const removeSlot = async (slotToRemove: string) => {
    if (slots.length <= 1) {
      setError('Keep at least one active grinding time slot.');
      return;
    }
    const updated = slots.filter((s) => s !== slotToRemove);
    setSavingSection('slots');
    try {
      const res = await supplierApi.put('/supplier-settings/slots', { availableSlots: updated });
      setSlots(res.data.availableSlots);
      showSaved('Time slot removed.');
    } finally {
      setSavingSection(null);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) {
      setError('Please enter a pack name (e.g., Sharbati Whole Wheat Atta).');
      return;
    }
    const parsedPrice = Number(newProdPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Enter a valid price greater than 0.');
      return;
    }
    setSavingSection('add-product');
    try {
      const res = await supplierApi.post('/supplier-settings/products', {
        name: newProdName.trim(),
        grainType: newProdGrain,
        packSizeKg: newProdPack,
        price: parsedPrice,
        inStock: true,
      });
      setProducts(res.data.readymadeProducts);
      setEditingPrices((prev) => ({ ...prev, [res.data.product._id]: String(parsedPrice) }));
      setNewProdName('');
      showSaved('Added readymade atta pack to your storefront catalog.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not add product');
    } finally {
      setSavingSection(null);
    }
  };

  const handleToggleStock = async (prod: ReadymadeProduct) => {
    setSavingSection(`stock-${prod._id}`);
    try {
      const res = await supplierApi.put(`/supplier-settings/products/${prod._id}`, {
        inStock: !prod.inStock,
      });
      setProducts(res.data.readymadeProducts);
      showSaved(`${prod.name} marked ${!prod.inStock ? 'In Stock' : 'Out of Stock'}.`);
    } finally {
      setSavingSection(null);
    }
  };

  const handleUpdatePrice = async (prod: ReadymadeProduct) => {
    const val = Number(editingPrices[prod._id]);
    if (!Number.isFinite(val) || val <= 0) {
      setError('Enter a valid price greater than 0.');
      return;
    }
    setSavingSection(`price-${prod._id}`);
    try {
      const res = await supplierApi.put(`/supplier-settings/products/${prod._id}`, { price: val });
      setProducts(res.data.readymadeProducts);
      showSaved(`Updated price for ${prod.name} to ${formatRupees(val)}.`);
    } finally {
      setSavingSection(null);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setSavingSection(`del-${productId}`);
    try {
      const res = await supplierApi.delete(`/supplier-settings/products/${productId}`);
      setProducts(res.data.readymadeProducts);
      showSaved('Removed atta pack from catalog.');
    } finally {
      setSavingSection(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-on-surface-variant">Loading Chakki configuration...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-on-surface">Chakki Control Panel &amp; Atta Catalog</h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Changes save immediately to your live customer storefront and slot capacity engine.
        </p>
      </div>

      {notice && (
        <div className="px-4 py-3 rounded border border-primary/40 bg-surface-variant text-sm font-semibold text-primary">
          {notice}
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded border border-error bg-error-container text-sm font-semibold text-on-error-container">
          {error}
        </div>
      )}

      {/* 1. Machine Status & Capacity */}
      <section className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display font-bold text-lg text-on-surface">1. Machine Status &amp; Hourly Capacity</h2>
          <button
            type="button"
            disabled={savingSection === 'machine'}
            onClick={() => saveMachineSettings(!isMachineOpen)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold border transition-colors duration-state-change cursor-pointer ${
              isMachineOpen
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-error-container text-on-error-container border-error'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{isMachineOpen ? 'Machine Open — Click to Close' : 'Machine Closed — Click to Open'}</span>
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          <div>
            <label htmlFor="capacity-kg" className="block text-xs font-bold text-on-surface-variant mb-1.5">
              Max Grinding Capacity (kg / hour)
            </label>
            <input
              id="capacity-kg"
              type="number"
              min={5}
              max={500}
              value={maxCapacityKgPerHour}
              onChange={(e) => setMaxCapacityKgPerHour(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded border border-outline-variant bg-surface-container-lowest font-mono-tabular text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="delivery-charge" className="block text-xs font-bold text-on-surface-variant mb-1.5">
              Home Pickup &amp; Delivery Fee (₹)
            </label>
            <input
              id="delivery-charge"
              type="number"
              min={0}
              max={500}
              value={pickupDeliveryCharge}
              onChange={(e) => setPickupDeliveryCharge(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded border border-outline-variant bg-surface-container-lowest font-mono-tabular text-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <button
              type="button"
              disabled={savingSection === 'machine'}
              onClick={() => saveMachineSettings(isMachineOpen)}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Capacity
            </button>
          </div>
        </div>
      </section>

      {/* 2. Per-kg Grinding Rate Card + Cleaning Fee */}
      <form
        onSubmit={saveRates}
        className="rounded border border-outline bg-surface-container-lowest overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant">
          <h2 className="font-display font-bold text-lg text-on-surface">
            2. Per-kg Grinding Rate Card (Pisai) &amp; Cleaning Fee
          </h2>
        </div>

        <div className="p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {(
            [
              ['wheat', 'Wheat (Gehun)'],
              ['jowar', 'Jowar (Jari)'],
              ['makka', 'Makka (Maize)'],
              ['bajra', 'Bajra'],
              ['multigrain', 'Multigrain'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`rate-${key}`} className="block text-xs font-bold text-on-surface-variant mb-1.5">
                {label} (₹/kg)
              </label>
              <input
                id={`rate-${key}`}
                type="number"
                step="0.5"
                min={0}
                value={rates[key]}
                onChange={(e) => setRates((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded border border-outline-variant font-mono-tabular text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          ))}

          <div>
            <label htmlFor="cleaning-fee" className="block text-xs font-bold text-secondary mb-1.5">
              Safai / Chhanai (₹/kg)
            </label>
            <input
              id="cleaning-fee"
              type="number"
              step="0.5"
              min={0}
              value={cleaningChargePerKg}
              onChange={(e) => setCleaningChargePerKg(Number(e.target.value))}
              className="w-full px-3 py-2 rounded border border-secondary/60 font-mono-tabular text-sm text-on-surface focus:outline-none focus:border-secondary"
            />
          </div>
        </div>

        <div className="px-5 py-3.5 bg-surface-container-low/50 border-t border-outline-variant flex justify-end">
          <button
            type="submit"
            disabled={savingSection === 'rates'}
            className="inline-flex items-center gap-2 px-5 py-2 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Rate Card
          </button>
        </div>
      </form>

      {/* 3. Time Slot Manager */}
      <section className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant">
          <h2 className="font-display font-bold text-lg text-on-surface">3. Grinding Time Slots</h2>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap gap-2.5">
            {slots.map((slot) => (
              <div
                key={slot}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-low text-sm font-mono-tabular font-semibold text-on-surface"
              >
                <span>{slot}</span>
                <button
                  type="button"
                  aria-label={`Remove slot ${slot}`}
                  onClick={() => removeSlot(slot)}
                  className="text-on-surface-variant hover:text-error cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 max-w-lg">
            <input
              type="text"
              placeholder="e.g. 12:00 PM - 02:00 PM"
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded border border-outline-variant text-sm text-on-surface focus:outline-none focus:border-primary"
            />
            <button
              type="button"
              onClick={addSlot}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-primary text-primary text-sm font-semibold hover:bg-surface-variant transition-colors duration-state-change cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Time Slot
            </button>
          </div>
        </div>
      </section>

      {/* 4. Readymade Atta Catalog Manager */}
      <section className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant">
          <h2 className="font-display font-bold text-lg text-on-surface">4. Readymade Atta Catalog Manager</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Sell your mill&apos;s own packaged stone-ground atta in 5 kg, 10 kg, or 25 kg sacks.
          </p>
        </div>

        {/* Add Product Form */}
        <form onSubmit={handleAddProduct} className="p-5 border-b border-outline-variant bg-surface-container-low/40">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div className="lg:col-span-2">
              <label htmlFor="prod-name" className="block text-xs font-bold text-on-surface-variant mb-1">
                Pack Name
              </label>
              <input
                id="prod-name"
                type="text"
                placeholder="e.g. Sharbati Whole Wheat Atta"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="prod-grain" className="block text-xs font-bold text-on-surface-variant mb-1">
                Grain
              </label>
              <select
                id="prod-grain"
                value={newProdGrain}
                onChange={(e) => setNewProdGrain(e.target.value as GrainType)}
                className="w-full px-3 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm"
              >
                {GRAIN_OPTIONS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="prod-pack" className="block text-xs font-bold text-on-surface-variant mb-1">
                  Size
                </label>
                <select
                  id="prod-pack"
                  value={newProdPack}
                  onChange={(e) => setNewProdPack(Number(e.target.value) as 5 | 10 | 25)}
                  className="w-full px-2.5 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm font-mono-tabular"
                >
                  <option value={5}>5 kg</option>
                  <option value={10}>10 kg</option>
                  <option value={25}>25 kg</option>
                </select>
              </div>
              <div>
                <label htmlFor="prod-price" className="block text-xs font-bold text-on-surface-variant mb-1">
                  Price (₹)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min={1}
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="w-full px-2.5 py-2 rounded border border-outline-variant bg-surface-container-lowest text-sm font-mono-tabular"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSection === 'add-product'}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Pack
            </button>
          </div>
        </form>

        {/* Catalog List */}
        <div className="divide-y divide-outline-variant">
          {products.length === 0 ? (
            <div className="p-8 text-center text-sm text-on-surface-variant">
              No readymade atta packs listed yet. Add your first pack above.
            </div>
          ) : (
            products.map((prod) => (
              <div
                key={prod._id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container-low/40"
              >
                <div>
                  <p className="font-display font-bold text-base text-on-surface">{prod.name}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    {prod.grainType} · <span className="font-mono-tabular font-semibold">{prod.packSizeKg} kg</span> sack
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-on-surface-variant">₹</span>
                    <input
                      aria-label={`Price for ${prod.name}`}
                      type="number"
                      min={1}
                      value={editingPrices[prod._id] ?? String(prod.price)}
                      onChange={(e) =>
                        setEditingPrices((prev) => ({ ...prev, [prod._id]: e.target.value }))
                      }
                      className="w-24 px-2.5 py-1.5 rounded border border-outline-variant font-mono-tabular text-sm text-on-surface"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdatePrice(prod)}
                      className="px-2.5 py-1.5 rounded border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
                    >
                      Save
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStock(prod)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors duration-state-change cursor-pointer ${
                      prod.inStock
                        ? 'bg-surface-variant text-primary border-primary/30'
                        : 'bg-error-container text-on-error-container border-error/30'
                    }`}
                  >
                    {prod.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${prod.name}`}
                    onClick={() => handleDeleteProduct(prod._id)}
                    className="p-2 rounded border border-outline-variant text-error hover:bg-error-container/50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default SupplierSettings;
