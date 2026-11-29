export type GrainType = 'Wheat' | 'Jowar' | 'Makka' | 'Bajra' | 'Multigrain';

export type GrindingTexture = 'Fine (Baarik)' | 'Medium' | 'Coarse (Mota)';

export type ServiceMode = 'SELF_DROP_PICKUP' | 'HOME_PICKUP_DELIVERY';

export type OrderType = 'CUSTOM_GRINDING' | 'READYMADE_ATTA';

export type OrderStatus =
  | 'TOKEN_BOOKED'
  | 'GRAIN_RECEIVED'
  | 'GRINDING_IN_PROGRESS'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export interface GrindingRates {
  wheat: number;
  jowar: number;
  makka: number;
  bajra: number;
  multigrain: number;
}

export interface ReadymadeProduct {
  _id: string;
  name: string;
  grainType: GrainType;
  packSizeKg: 5 | 10 | 25;
  price: number;
  inStock: boolean;
}

export interface ReviewItem {
  _id: string;
  supplier: string;
  customer: {
    _id: string;
    name: string;
  };
  rating: number;
  comment: string;
  reply?: string;
  createdAt: string;
}

export interface ChakkiSupplier {
  _id: string;
  id?: string;
  name: string;
  email?: string;
  phone: string;
  address: string;
  businessName: string;
  imageUrl?: string;
  distanceKm?: number;
  rating?: number;
  reviewCount?: number;
  isMachineOpen: boolean;
  currentServingToken: number;
  lastIssuedToken: number;
  maxCapacityKgPerHour: number;
  grindingRates: GrindingRates;
  cleaningChargePerKg: number;
  pickupDeliveryCharge: number;
  availableSlots: string[];
  readymadeProducts: ReadymadeProduct[];
  startingRatePerKg?: number;
  hasReadymadeAtta?: boolean;
  readymadeCount?: number;
  estimatedWaitMinutes?: number;
  reviews?: ReviewItem[];
}

export interface SlotAvailability {
  slotTime: string;
  durationHours: number;
  slotCapacityKg: number;
  bookedKg: number;
  remainingKg: number;
  bookedOrdersCount: number;
  utilizationPct: number;
  isAvailable: boolean;
}

export interface SlotAvailabilityResponse {
  supplierId: string;
  businessName: string;
  date: string;
  isMachineOpen: boolean;
  maxCapacityKgPerHour: number;
  currentServingToken: number;
  lastIssuedToken: number;
  tokensPending: number;
  estimatedWaitMinutes: number;
  slots: SlotAvailability[];
}

export interface OrderItemLine {
  productId: string;
  name: string;
  grainType: GrainType;
  packSizeKg: 5 | 10 | 25;
  quantity: number;
  unitPrice: number;
}

export interface PriceBreakdown {
  baseAmount: number;
  cleaningAmount: number;
  deliveryAmount: number;
  totalAmount: number;
}

export interface GrainOrder {
  _id: string;
  orderType: OrderType;
  customer: {
    _id: string;
    name: string;
    phone: string;
    address: string;
    customerType?: string;
  };
  supplier: {
    _id: string;
    name: string;
    businessName: string;
    phone: string;
    address: string;
    isMachineOpen: boolean;
    currentServingToken: number;
    lastIssuedToken: number;
    maxCapacityKgPerHour: number;
    pickupDeliveryCharge?: number;
  };
  grainType?: GrainType;
  approxWeightKg?: number;
  grindingTexture?: GrindingTexture;
  needsCleaning?: boolean;
  slotDate?: string;
  slotTime?: string;
  tokenNumber?: number;
  serviceMode?: ServiceMode;
  pickupDeliveryCharge?: number;
  items?: OrderItemLine[];
  isMonthlySubscription?: boolean;
  subscriptionActive?: boolean;
  subscriptionDayOfMonth?: number;
  nextSubscriptionDate?: string;
  status: OrderStatus;
  priceBreakdown: PriceBreakdown;
  deliveryAddress?: string;
  paymentMethod?: 'cash' | 'upi' | 'card';
  notes?: string;
  createdAt: string;
}

export interface CustomerAccount {
  id: string;
  _id?: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  customerType: 'home' | 'shop' | 'office';
}

export interface PaymentRecord {
  _id: string;
  order?: string;
  customer: {
    _id: string;
    name: string;
    phone: string;
  };
  amount: number;
  amountPaid: number;
  paymentDate: string;
  paymentMethod: 'cash' | 'upi' | 'card';
  paymentType: 'grinding' | 'readymade_atta' | 'subscription' | 'advance';
  status: 'completed' | 'pending' | 'failed';
  notes?: string;
}
