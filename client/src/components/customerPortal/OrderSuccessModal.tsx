import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CalendarClock, ShoppingBag } from 'lucide-react';
import { formatRupees, formatToken } from '../../utils/api';
import type { GrainOrder } from '../../types/graingo';

interface OrderSuccessModalProps {
  order: GrainOrder;
  onBookAnother: () => void;
}

const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ order, onBookAnother }) => {
  const isGrinding = order.orderType === 'CUSTOM_GRINDING';

  return (
    <section
      aria-label="Order Confirmation Receipt"
      className="max-w-2xl mx-auto rounded border border-outline bg-surface-container-lowest overflow-hidden animate-surface-enter"
    >
      <div className="px-6 py-5 bg-primary text-on-primary flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <div>
            <h2 className="font-display font-bold text-xl">
              {isGrinding ? 'Grinding Slot Confirmed' : 'Readymade Atta Order Placed'}
            </h2>
            <p className="text-xs text-on-primary/80 mt-0.5">
              {order.supplier?.businessName} · {order.supplier?.address}
            </p>
          </div>
        </div>
        {isGrinding && order.tokenNumber && (
          <div className="text-right px-4 py-2 rounded bg-surface-container-lowest text-primary border border-on-primary/30">
            <span className="block text-[11px] font-bold text-on-surface-variant">Your Token</span>
            <span className="font-mono-tabular text-2xl font-bold text-secondary">
              {formatToken(order.tokenNumber)}
            </span>
          </div>
        )}
      </div>

      <div className="p-6 space-y-5">
        {isGrinding ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded border border-outline-variant bg-surface-container-low">
            <div>
              <p className="text-xs text-on-surface-variant">Grain &amp; Weight</p>
              <p className="font-semibold text-sm text-on-surface mt-0.5">
                {order.grainType} · <span className="font-mono-tabular">{order.approxWeightKg} kg</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Texture</p>
              <p className="font-semibold text-sm text-on-surface mt-0.5">{order.grindingTexture}</p>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Cleaning (Safai)</p>
              <p className="font-semibold text-sm text-on-surface mt-0.5">
                {order.needsCleaning ? 'Included' : 'Not requested'}
              </p>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">Reserved Slot</p>
              <p className="font-mono-tabular font-semibold text-xs text-on-surface mt-1">
                {order.slotTime}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded border border-outline-variant bg-surface-container-low space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-on-surface-variant">
              <ShoppingBag className="w-4 h-4 text-primary" />
              <span>Packaged Atta Summary</span>
            </div>
            {(order.items || []).map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-on-surface">
                  {item.name} ({item.packSizeKg} kg × {item.quantity})
                </span>
                <span className="font-mono-tabular font-bold text-on-surface">
                  {formatRupees(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
            {order.isMonthlySubscription && (
              <p className="text-xs font-semibold text-primary pt-2 border-t border-outline-variant">
                Monthly Auto-Delivery Active · Next scheduled date:{' '}
                <span className="font-mono-tabular">
                  {order.nextSubscriptionDate
                    ? new Date(order.nextSubscriptionDate).toLocaleDateString()
                    : 'Next month'}
                </span>
              </p>
            )}
          </div>
        )}

        {/* Itemized Bill */}
        <div className="border-t border-b border-outline-variant py-4 space-y-2 text-sm">
          <div className="flex justify-between text-on-surface-variant">
            <span>{isGrinding ? 'Grinding Charges (Pisai)' : 'Atta Packs Subtotal'}</span>
            <span className="font-mono-tabular">{formatRupees(order.priceBreakdown.baseAmount)}</span>
          </div>
          {order.priceBreakdown.cleaningAmount > 0 && (
            <div className="flex justify-between text-on-surface-variant">
              <span>Grain Cleaning (Safai / Chhanai)</span>
              <span className="font-mono-tabular">{formatRupees(order.priceBreakdown.cleaningAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-on-surface-variant">
            <span>
              {isGrinding
                ? order.serviceMode === 'HOME_PICKUP_DELIVERY'
                  ? 'Home Pickup & Delivery'
                  : 'Self Drop & Pickup'
                : 'Home Delivery'}
            </span>
            <span className="font-mono-tabular">
              {order.priceBreakdown.deliveryAmount === 0
                ? 'Free (₹0)'
                : formatRupees(order.priceBreakdown.deliveryAmount)}
            </span>
          </div>
          <div className="flex justify-between font-bold text-base text-on-surface pt-2 border-t border-outline-variant">
            <span>Total Payable</span>
            <span className="font-mono-tabular text-primary">
              {formatRupees(order.priceBreakdown.totalAmount)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/customer/orders"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change"
          >
            <CalendarClock className="w-4 h-4" />
            <span>{isGrinding ? 'Track Live Token Queue' : 'View My Orders'}</span>
          </Link>
          <button
            type="button"
            onClick={onBookAnother}
            className="px-4 py-2.5 rounded border border-outline text-sm font-semibold text-on-surface hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer"
          >
            Book Another Slot
          </button>
          <Link
            to="/customer"
            className="px-4 py-2.5 text-sm font-semibold text-on-surface-variant hover:text-primary"
          >
            Back to Nearby Chakkis
          </Link>
        </div>
      </div>
    </section>
  );
};

export default OrderSuccessModal;
