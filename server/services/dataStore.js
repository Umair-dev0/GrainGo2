const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const Supplier = require('../models/Supplier');
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const { isMongoConnected } = require('../config/database');
const { computeNextSubscriptionDate } = require('./grindingLogic');

function makeId(prefix = '') {
  // 24-hex ObjectId-compatible string
  const hex = crypto.randomBytes(12).toString('hex');
  return prefix ? hex : hex;
}

const todayStr = () => new Date().toISOString().slice(0, 10);

const IDS = {
  supGanesh: '660000000000000000000101',
  supAnnapurna: '660000000000000000000102',
  supLaxmi: '660000000000000000000103',
  supMahalaxmi: '660000000000000000000104',
  custPriya: '660000000000000000000201',
  custRamesh: '660000000000000000000202',
  custSunita: '660000000000000000000203',
  custVikram: '660000000000000000000204',
};

const hashSync = (val) => bcrypt.hashSync(val, 10);

function buildInitialState() {
  const todayIso = new Date().toISOString();
  const todayDate = todayStr();

  const suppliers = [
    {
      _id: IDS.supGanesh,
      name: 'Raghavendra Kulkarni',
      email: 'ganesh@graingo.in',
      password: hashSync('mill1234'),
      phone: '9822011223',
      address: 'Shop 4, Shivaji Chowk, Sadashiv Peth',
      businessName: 'Shree Ganesh Stone Chakki',
      imageUrl: '/src/assets/images/chakki_ganesh_mill_1795964179708.jpg',
      distanceKm: 0.4,
      rating: 4.9,
      reviewCount: 128,
      isActive: true,
      isMachineOpen: true,
      currentServingToken: 4,
      lastIssuedToken: 7,
      lastTokenResetDate: todayDate,
      maxCapacityKgPerHour: 50,
      grindingRates: { wheat: 6, jowar: 8, makka: 8, bajra: 8, multigrain: 10 },
      cleaningChargePerKg: 2,
      pickupDeliveryCharge: 30,
      availableSlots: [
        '08:00 AM - 10:00 AM',
        '10:00 AM - 12:00 PM',
        '04:00 PM - 06:00 PM',
        '06:00 PM - 08:00 PM',
      ],
      readymadeProducts: [
        {
          _id: '660000000000000000000301',
          name: 'MP Sharbati Whole Wheat Atta',
          grainType: 'Wheat',
          packSizeKg: 5,
          price: 265,
          inStock: true,
        },
        {
          _id: '660000000000000000000302',
          name: 'MP Sharbati Whole Wheat Atta',
          grainType: 'Wheat',
          packSizeKg: 10,
          price: 510,
          inStock: true,
        },
        {
          _id: '660000000000000000000303',
          name: 'Fresh Maldandi Jowar Bhakri Atta',
          grainType: 'Jowar',
          packSizeKg: 5,
          price: 295,
          inStock: true,
        },
        {
          _id: '660000000000000000000304',
          name: 'Seven-Grain Chakki Multigrain Atta',
          grainType: 'Multigrain',
          packSizeKg: 10,
          price: 620,
          inStock: true,
        },
      ],
      createdAt: todayIso,
    },
    {
      _id: IDS.supAnnapurna,
      name: 'Mahesh Patil',
      email: 'annapurna@graingo.in',
      password: hashSync('mill1234'),
      phone: '9822044556',
      address: 'Near Hanuman Mandir, Tilak Road',
      businessName: 'Annapurna Agro Flour Mill',
      imageUrl: '/src/assets/images/chakki_annapurna_mill_1795964181544.jpg',
      distanceKm: 0.9,
      rating: 4.7,
      reviewCount: 94,
      isActive: true,
      isMachineOpen: true,
      currentServingToken: 2,
      lastIssuedToken: 4,
      lastTokenResetDate: todayDate,
      maxCapacityKgPerHour: 60,
      grindingRates: { wheat: 5, jowar: 7, makka: 7, bajra: 8, multigrain: 9 },
      cleaningChargePerKg: 1.5,
      pickupDeliveryCharge: 25,
      availableSlots: [
        '08:00 AM - 10:00 AM',
        '10:00 AM - 12:00 PM',
        '04:00 PM - 06:00 PM',
        '06:00 PM - 08:00 PM',
      ],
      readymadeProducts: [
        {
          _id: '660000000000000000000305',
          name: 'Lokwan Daily Roti Wheat Atta',
          grainType: 'Wheat',
          packSizeKg: 10,
          price: 460,
          inStock: true,
        },
        {
          _id: '660000000000000000000306',
          name: 'Family Bulk Sharbati Sack',
          grainType: 'Wheat',
          packSizeKg: 25,
          price: 1125,
          inStock: true,
        },
        {
          _id: '660000000000000000000307',
          name: 'Winter Bajra Coarse Atta',
          grainType: 'Bajra',
          packSizeKg: 5,
          price: 250,
          inStock: true,
        },
      ],
      createdAt: todayIso,
    },
    {
      _id: IDS.supLaxmi,
      name: 'Suresh Jadhav',
      email: 'laxmi@graingo.in',
      password: hashSync('mill1234'),
      phone: '9822077889',
      address: 'Lane 2, Market Yard Gate, Station Road',
      businessName: 'Laxmi Grain & Millet Mill',
      imageUrl: '/src/assets/images/chakki_laxmi_millet_1795964181531.jpg',
      distanceKm: 1.3,
      rating: 4.8,
      reviewCount: 76,
      isActive: true,
      isMachineOpen: true,
      currentServingToken: 6,
      lastIssuedToken: 8,
      lastTokenResetDate: todayDate,
      maxCapacityKgPerHour: 45,
      grindingRates: { wheat: 6, jowar: 7, makka: 7, bajra: 7, multigrain: 9 },
      cleaningChargePerKg: 2,
      pickupDeliveryCharge: 35,
      availableSlots: [
        '08:00 AM - 10:00 AM',
        '10:00 AM - 12:00 PM',
        '04:00 PM - 06:00 PM',
        '06:00 PM - 08:00 PM',
      ],
      readymadeProducts: [
        {
          _id: '660000000000000000000308',
          name: 'Yellow Makka Roti Flour',
          grainType: 'Makka',
          packSizeKg: 5,
          price: 240,
          inStock: true,
        },
        {
          _id: '660000000000000000000309',
          name: 'Heritage Millet Multigrain Atta',
          grainType: 'Multigrain',
          packSizeKg: 5,
          price: 330,
          inStock: true,
        },
      ],
      createdAt: todayIso,
    },
    {
      _id: IDS.supMahalaxmi,
      name: 'Prakash Shinde',
      email: 'mahalaxmi@graingo.in',
      password: hashSync('mill1234'),
      phone: '9822099112',
      address: 'Opp. Vidya Mandir, Gokhale Nagar',
      businessName: 'Mahalaxmi Organic Chakki',
      imageUrl: '/src/assets/images/chakki_mahalaxmi_atta_1795964183359.jpg',
      distanceKm: 1.8,
      rating: 4.6,
      reviewCount: 52,
      isActive: true,
      isMachineOpen: false,
      currentServingToken: 5,
      lastIssuedToken: 5,
      lastTokenResetDate: todayDate,
      maxCapacityKgPerHour: 40,
      grindingRates: { wheat: 7, jowar: 9, makka: 9, bajra: 9, multigrain: 12 },
      cleaningChargePerKg: 2.5,
      pickupDeliveryCharge: 40,
      availableSlots: [
        '08:00 AM - 10:00 AM',
        '10:00 AM - 12:00 PM',
        '04:00 PM - 06:00 PM',
      ],
      readymadeProducts: [
        {
          _id: '660000000000000000000310',
          name: 'Khapli Emmer Wheat Stone Atta',
          grainType: 'Wheat',
          packSizeKg: 5,
          price: 390,
          inStock: true,
        },
      ],
      createdAt: todayIso,
    },
  ];

  const customers = [
    {
      _id: IDS.custPriya,
      name: 'Priya Deshmukh',
      phone: '9876543210',
      pin: hashSync('1234'),
      email: 'priya.deshmukh@example.com',
      address: 'Flat 204, Gulmohar Residency, Sadashiv Peth',
      customerType: 'home',
      suppliers: [IDS.supGanesh, IDS.supAnnapurna],
      isActive: true,
      notes: 'Prefers fine baarik wheat grind',
      supplierNotes: [{ supplier: IDS.supGanesh, notes: 'Regular weekly 10kg wheat customer' }],
      createdAt: todayIso,
    },
    {
      _id: IDS.custRamesh,
      name: 'Ramesh Joshi',
      phone: '9876501122',
      pin: hashSync('1234'),
      email: 'ramesh.joshi@example.com',
      address: '14, Shaniwar Wada Lane, Pune',
      customerType: 'home',
      suppliers: [IDS.supGanesh],
      isActive: true,
      notes: '',
      supplierNotes: [],
      createdAt: todayIso,
    },
    {
      _id: IDS.custSunita,
      name: 'Sunita Kulkarni',
      phone: '9876503344',
      pin: hashSync('1234'),
      email: 'sunita.k@example.com',
      address: 'B-12, Saraswati Colony, Tilak Road',
      customerType: 'home',
      suppliers: [IDS.supGanesh, IDS.supLaxmi],
      isActive: true,
      notes: '',
      supplierNotes: [],
      createdAt: todayIso,
    },
    {
      _id: IDS.custVikram,
      name: 'Vikram Pawar',
      phone: '9876505566',
      pin: hashSync('1234'),
      email: 'vikram.pawar@example.com',
      address: 'Pawar Bhojanalaya, Near Bus Stand',
      customerType: 'shop',
      suppliers: [IDS.supGanesh],
      isActive: true,
      notes: 'Bulk restaurant atta',
      supplierNotes: [],
      createdAt: todayIso,
    },
  ];

  const orders = [
    {
      _id: '660000000000000000000401',
      customer: IDS.custRamesh,
      supplier: IDS.supGanesh,
      orderType: 'CUSTOM_GRINDING',
      grainType: 'Wheat',
      approxWeightKg: 15,
      grindingTexture: 'Fine (Baarik)',
      needsCleaning: true,
      slotDate: `${todayDate}T00:00:00.000Z`,
      slotTime: '08:00 AM - 10:00 AM',
      tokenNumber: 4,
      serviceMode: 'SELF_DROP_PICKUP',
      pickupDeliveryCharge: 0,
      items: [],
      isMonthlySubscription: false,
      subscriptionActive: false,
      status: 'GRINDING_IN_PROGRESS',
      priceBreakdown: { baseAmount: 90, cleaningAmount: 30, deliveryAmount: 0, totalAmount: 120 },
      deliveryAddress: '14, Shaniwar Wada Lane, Pune',
      paymentMethod: 'cash',
      notes: 'Keep extra fine for phulkas',
      createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
    },
    {
      _id: '660000000000000000000402',
      customer: IDS.custSunita,
      supplier: IDS.supGanesh,
      orderType: 'CUSTOM_GRINDING',
      grainType: 'Jowar',
      approxWeightKg: 8,
      grindingTexture: 'Coarse (Mota)',
      needsCleaning: false,
      slotDate: `${todayDate}T00:00:00.000Z`,
      slotTime: '10:00 AM - 12:00 PM',
      tokenNumber: 5,
      serviceMode: 'SELF_DROP_PICKUP',
      pickupDeliveryCharge: 0,
      items: [],
      isMonthlySubscription: false,
      subscriptionActive: false,
      status: 'GRAIN_RECEIVED',
      priceBreakdown: { baseAmount: 64, cleaningAmount: 0, deliveryAmount: 0, totalAmount: 64 },
      deliveryAddress: 'B-12, Saraswati Colony, Tilak Road',
      paymentMethod: 'upi',
      notes: 'For crisp bhakri',
      createdAt: new Date(Date.now() - 35 * 60000).toISOString(),
    },
    {
      _id: '660000000000000000000403',
      customer: IDS.custVikram,
      supplier: IDS.supGanesh,
      orderType: 'CUSTOM_GRINDING',
      grainType: 'Multigrain',
      approxWeightKg: 20,
      grindingTexture: 'Medium',
      needsCleaning: true,
      slotDate: `${todayDate}T00:00:00.000Z`,
      slotTime: '10:00 AM - 12:00 PM',
      tokenNumber: 6,
      serviceMode: 'HOME_PICKUP_DELIVERY',
      pickupDeliveryCharge: 30,
      items: [],
      isMonthlySubscription: false,
      subscriptionActive: false,
      status: 'TOKEN_BOOKED',
      priceBreakdown: { baseAmount: 200, cleaningAmount: 40, deliveryAmount: 30, totalAmount: 270 },
      deliveryAddress: 'Pawar Bhojanalaya, Near Bus Stand',
      paymentMethod: 'upi',
      notes: 'Pickup from kitchen back gate',
      createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
    },
    {
      _id: '660000000000000000000404',
      customer: IDS.custPriya,
      supplier: IDS.supGanesh,
      orderType: 'CUSTOM_GRINDING',
      grainType: 'Wheat',
      approxWeightKg: 10,
      grindingTexture: 'Fine (Baarik)',
      needsCleaning: true,
      slotDate: `${todayDate}T00:00:00.000Z`,
      slotTime: '10:00 AM - 12:00 PM',
      tokenNumber: 7,
      serviceMode: 'SELF_DROP_PICKUP',
      pickupDeliveryCharge: 0,
      items: [],
      isMonthlySubscription: false,
      subscriptionActive: false,
      status: 'TOKEN_BOOKED',
      priceBreakdown: { baseAmount: 60, cleaningAmount: 20, deliveryAmount: 0, totalAmount: 80 },
      deliveryAddress: 'Flat 204, Gulmohar Residency, Sadashiv Peth',
      paymentMethod: 'upi',
      notes: 'Sharbati wheat washed & sun-dried',
      createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
    },
    {
      _id: '660000000000000000000405',
      customer: IDS.custPriya,
      supplier: IDS.supGanesh,
      orderType: 'READYMADE_ATTA',
      items: [
        {
          productId: '660000000000000000000302',
          name: 'MP Sharbati Whole Wheat Atta',
          grainType: 'Wheat',
          packSizeKg: 10,
          quantity: 1,
          unitPrice: 510,
        },
      ],
      isMonthlySubscription: true,
      subscriptionActive: true,
      subscriptionDayOfMonth: 5,
      nextSubscriptionDate: computeNextSubscriptionDate(new Date(), 5).toISOString(),
      status: 'READY',
      priceBreakdown: { baseAmount: 510, cleaningAmount: 0, deliveryAmount: 0, totalAmount: 510 },
      deliveryAddress: 'Flat 204, Gulmohar Residency, Sadashiv Peth',
      paymentMethod: 'upi',
      notes: 'Deliver before 6 PM',
      createdAt: new Date(Date.now() - 180 * 60000).toISOString(),
    },
    {
      _id: '660000000000000000000406',
      customer: IDS.custSunita,
      supplier: IDS.supGanesh,
      orderType: 'READYMADE_ATTA',
      items: [
        {
          productId: '660000000000000000000303',
          name: 'Fresh Maldandi Jowar Bhakri Atta',
          grainType: 'Jowar',
          packSizeKg: 5,
          quantity: 2,
          unitPrice: 295,
        },
      ],
      isMonthlySubscription: false,
      subscriptionActive: false,
      status: 'COMPLETED',
      priceBreakdown: { baseAmount: 590, cleaningAmount: 0, deliveryAmount: 0, totalAmount: 590 },
      deliveryAddress: 'B-12, Saraswati Colony, Tilak Road',
      paymentMethod: 'cash',
      notes: '',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const payments = [
    {
      _id: '660000000000000000000501',
      order: '660000000000000000000406',
      customer: IDS.custSunita,
      supplier: IDS.supGanesh,
      amount: 590,
      amountPaid: 590,
      paymentDate: new Date(Date.now() - 86400000).toISOString(),
      paymentMethod: 'cash',
      paymentType: 'readymade_atta',
      status: 'completed',
      notes: 'Jowar Bhakri Atta x2',
    },
    {
      _id: '660000000000000000000502',
      order: '660000000000000000000405',
      customer: IDS.custPriya,
      supplier: IDS.supGanesh,
      amount: 510,
      amountPaid: 510,
      paymentDate: new Date(Date.now() - 180 * 60000).toISOString(),
      paymentMethod: 'upi',
      paymentType: 'subscription',
      status: 'completed',
      notes: 'Monthly MP Sharbati 10kg subscription',
    },
    {
      _id: '660000000000000000000503',
      order: '660000000000000000000401',
      customer: IDS.custRamesh,
      supplier: IDS.supGanesh,
      amount: 120,
      amountPaid: 0,
      paymentDate: new Date(Date.now() - 45 * 60000).toISOString(),
      paymentMethod: 'cash',
      paymentType: 'grinding',
      status: 'pending',
      notes: 'Token #04 Wheat 15kg + Safai',
    },
  ];

  const reviews = [
    {
      _id: '660000000000000000000601',
      supplier: IDS.supGanesh,
      customer: IDS.custPriya,
      rating: 5,
      comment: 'Cool stone grinding keeps the wheat aroma intact. Token system saves 40 minutes of waiting every Sunday.',
      reply: 'Thank you Priya ji! Always happy to keep your rotis soft and fresh.',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      _id: '660000000000000000000602',
      supplier: IDS.supGanesh,
      customer: IDS.custRamesh,
      rating: 5,
      comment: 'Very clean chhanai sieve and exact weight returned every time.',
      reply: '',
      createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    },
    {
      _id: '660000000000000000000603',
      supplier: IDS.supAnnapurna,
      customer: IDS.custPriya,
      rating: 4,
      comment: 'Fast turnaround and affordable ₹5/kg wheat rate. Good Lokwan atta packs too.',
      reply: '',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
  ];

  return { suppliers, customers, orders, payments, reviews };
}

const mem = buildInitialState();

function stripPassword(s) {
  if (!s) return null;
  const obj = typeof s.toObject === 'function' ? s.toObject() : { ...s };
  delete obj.password;
  return obj;
}

function stripPin(c) {
  if (!c) return null;
  const obj = typeof c.toObject === 'function' ? c.toObject() : { ...c };
  delete obj.pin;
  return obj;
}

function hydrateOrder(ord) {
  const obj = typeof ord.toObject === 'function' ? ord.toObject() : { ...ord };
  const sup = mem.suppliers.find((s) => String(s._id) === String(obj.supplier));
  const cust = mem.customers.find((c) => String(c._id) === String(obj.customer));
  return {
    ...obj,
    supplier: sup
      ? {
          _id: sup._id,
          name: sup.name,
          businessName: sup.businessName,
          phone: sup.phone,
          address: sup.address,
          isMachineOpen: sup.isMachineOpen,
          currentServingToken: sup.currentServingToken,
          lastIssuedToken: sup.lastIssuedToken,
          maxCapacityKgPerHour: sup.maxCapacityKgPerHour,
          pickupDeliveryCharge: sup.pickupDeliveryCharge,
        }
      : obj.supplier,
    customer: cust
      ? {
          _id: cust._id,
          name: cust.name,
          phone: cust.phone,
          address: cust.address,
          customerType: cust.customerType,
        }
      : obj.customer,
  };
}

const dataStore = {
  IDS,
  makeId,

  // ── SUPPLIERS ──
  async findSuppliers(filter = {}) {
    if (isMongoConnected()) {
      return Supplier.find({ isActive: true, ...filter }).select('-password').lean();
    }
    return mem.suppliers
      .filter((s) => s.isActive !== false && (filter.isMachineOpen === undefined || s.isMachineOpen === filter.isMachineOpen))
      .map(stripPassword);
  },

  async findSupplierById(id, includePassword = false) {
    if (isMongoConnected()) {
      const q = Supplier.findById(id);
      return includePassword ? q : q.select('-password');
    }
    const sup = mem.suppliers.find((s) => String(s._id) === String(id));
    if (!sup) return null;
    return includePassword ? sup : stripPassword(sup);
  },

  async findSupplierByEmail(email) {
    const normalized = String(email).toLowerCase().trim();
    if (isMongoConnected()) {
      return Supplier.findOne({ email: normalized });
    }
    return mem.suppliers.find((s) => s.email === normalized) || null;
  },

  async createSupplier(data) {
    if (isMongoConnected()) {
      const sup = new Supplier(data);
      await sup.save();
      return stripPassword(sup);
    }
    const sup = {
      _id: makeId(),
      name: data.name,
      email: String(data.email).toLowerCase().trim(),
      password: hashSync(data.password),
      phone: data.phone,
      address: data.address,
      businessName: data.businessName,
      imageUrl: data.imageUrl || '/src/assets/images/chakki_ganesh_mill_1795964179708.jpg',
      distanceKm: 0.6,
      rating: 4.8,
      reviewCount: 0,
      isActive: true,
      isMachineOpen: true,
      currentServingToken: 0,
      lastIssuedToken: 0,
      lastTokenResetDate: todayStr(),
      maxCapacityKgPerHour: 50,
      grindingRates: { wheat: 6, jowar: 8, makka: 8, bajra: 8, multigrain: 10 },
      cleaningChargePerKg: 2,
      pickupDeliveryCharge: 30,
      availableSlots: [
        '08:00 AM - 10:00 AM',
        '10:00 AM - 12:00 PM',
        '04:00 PM - 06:00 PM',
        '06:00 PM - 08:00 PM',
      ],
      readymadeProducts: [],
      createdAt: new Date().toISOString(),
    };
    mem.suppliers.push(sup);
    return stripPassword(sup);
  },

  async updateSupplier(id, update) {
    if (isMongoConnected()) {
      return Supplier.findByIdAndUpdate(id, update, { new: true }).select('-password').lean();
    }
    const sup = mem.suppliers.find((s) => String(s._id) === String(id));
    if (!sup) return null;
    Object.assign(sup, update);
    return stripPassword(sup);
  },

  async issueNextDailyToken(supplierId, slotDateStr) {
    const targetDay = String(slotDateStr || todayStr()).slice(0, 10);
    if (isMongoConnected()) {
      const sup = await Supplier.findById(supplierId);
      if (!sup) throw new Error('Supplier not found');
      const start = new Date(`${targetDay}T00:00:00.000Z`);
      const end = new Date(`${targetDay}T23:59:59.999Z`);
      const lastOrd = await Order.findOne({
        supplier: supplierId,
        orderType: 'CUSTOM_GRINDING',
        slotDate: { $gte: start, $lte: end },
      }).sort({ tokenNumber: -1 }).lean();

      const nextToken = (lastOrd?.tokenNumber || 0) + 1;
      if (targetDay === todayStr()) {
        sup.lastIssuedToken = Math.max(sup.lastIssuedToken || 0, nextToken);
        sup.lastTokenResetDate = targetDay;
        if (sup.currentServingToken === 0) sup.currentServingToken = 1;
        await sup.save();
      }
      return nextToken;
    }

    const sup = mem.suppliers.find((s) => String(s._id) === String(supplierId));
    if (!sup) throw new Error('Supplier not found');
    const dayOrders = mem.orders.filter(
      (o) =>
        String(o.supplier) === String(supplierId) &&
        o.orderType === 'CUSTOM_GRINDING' &&
        new Date(o.slotDate).toISOString().slice(0, 10) === targetDay
    );
    const maxOrderToken = dayOrders.reduce((max, o) => Math.max(max, o.tokenNumber || 0), 0);
    const baseToken =
      targetDay === todayStr() ? Math.max(maxOrderToken, sup.lastIssuedToken || 0) : maxOrderToken;
    const nextToken = baseToken + 1;
    if (targetDay === todayStr()) {
      sup.lastIssuedToken = nextToken;
      sup.lastTokenResetDate = targetDay;
      if (!sup.currentServingToken) sup.currentServingToken = 1;
    }
    return nextToken;
  },

  // ── CUSTOMERS ──
  async findCustomerById(id, includePin = false) {
    if (isMongoConnected()) {
      const q = Customer.findById(id);
      return includePin ? q : q.select('-pin');
    }
    const cust = mem.customers.find((c) => String(c._id) === String(id));
    if (!cust) return null;
    return includePin ? cust : stripPin(cust);
  },

  async findCustomerByPhone(phone) {
    const cleaned = String(phone).trim();
    if (isMongoConnected()) {
      return Customer.findOne({ phone: cleaned, isActive: true });
    }
    return mem.customers.find((c) => c.phone === cleaned && c.isActive !== false) || null;
  },

  async createCustomer(data) {
    if (isMongoConnected()) {
      const hashedPin = await bcrypt.hash(String(data.pin), 10);
      const cust = new Customer({ ...data, pin: hashedPin });
      await cust.save();
      return stripPin(cust);
    }
    const cust = {
      _id: makeId(),
      name: data.name,
      phone: String(data.phone).trim(),
      pin: hashSync(String(data.pin)),
      email: data.email || '',
      address: data.address,
      customerType: data.customerType || 'home',
      suppliers: data.suppliers || [],
      isActive: true,
      notes: data.notes || '',
      supplierNotes: [],
      createdAt: new Date().toISOString(),
    };
    mem.customers.push(cust);
    return stripPin(cust);
  },

  async linkCustomerToSupplier(customerId, supplierId) {
    if (isMongoConnected()) {
      await Customer.findByIdAndUpdate(customerId, { $addToSet: { suppliers: supplierId } });
      return;
    }
    const cust = mem.customers.find((c) => String(c._id) === String(customerId));
    if (cust && !cust.suppliers.some((s) => String(s) === String(supplierId))) {
      cust.suppliers.push(String(supplierId));
    }
  },

  async findCustomersForSupplier(supplierId, search = '') {
    if (isMongoConnected()) {
      const query = { suppliers: supplierId, isActive: true };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } },
        ];
      }
      const list = await Customer.find(query).select('-pin').sort({ createdAt: -1 }).lean();
      return Promise.all(
        list.map(async (c) => {
          const totalOrders = await Order.countDocuments({ customer: c._id, supplier: supplierId });
          return { ...c, stats: { totalOrders } };
        })
      );
    }
    const q = search.toLowerCase().trim();
    return mem.customers
      .filter((c) => {
        if (c.isActive === false) return false;
        const linked = (c.suppliers || []).some((s) => String(s) === String(supplierId));
        if (!linked) return false;
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q)
        );
      })
      .map((c) => {
        const totalOrders = mem.orders.filter(
          (o) => String(o.customer) === String(c._id) && String(o.supplier) === String(supplierId)
        ).length;
        return { ...stripPin(c), stats: { totalOrders } };
      });
  },

  // ── ORDERS ──
  async createOrder(orderData) {
    if (isMongoConnected()) {
      const ord = new Order(orderData);
      await ord.save();
      return Order.findById(ord._id)
        .populate('supplier', 'name businessName phone address isMachineOpen currentServingToken lastIssuedToken maxCapacityKgPerHour pickupDeliveryCharge')
        .populate('customer', 'name phone address customerType')
        .lean();
    }
    const ord = {
      _id: makeId(),
      ...orderData,
      createdAt: new Date().toISOString(),
    };
    mem.orders.unshift(ord);
    return hydrateOrder(ord);
  },

  async findOrderById(id) {
    if (isMongoConnected()) {
      return Order.findById(id)
        .populate('supplier', 'name businessName phone address isMachineOpen currentServingToken lastIssuedToken maxCapacityKgPerHour pickupDeliveryCharge')
        .populate('customer', 'name phone address customerType')
        .lean();
    }
    const ord = mem.orders.find((o) => String(o._id) === String(id));
    return ord ? hydrateOrder(ord) : null;
  },

  async findOrders(filter = {}, { sortBy = 'createdAt', sortDir = -1 } = {}) {
    if (isMongoConnected()) {
      return Order.find(filter)
        .populate('supplier', 'name businessName phone address isMachineOpen currentServingToken lastIssuedToken maxCapacityKgPerHour pickupDeliveryCharge')
        .populate('customer', 'name phone address customerType')
        .sort({ [sortBy]: sortDir })
        .lean();
    }
    let list = mem.orders.filter((o) => {
      if (filter.supplier && String(o.supplier) !== String(filter.supplier)) return false;
      if (filter.customer && String(o.customer) !== String(filter.customer)) return false;
      if (filter.orderType && o.orderType !== filter.orderType) return false;
      if (filter.status && o.status !== filter.status) return false;
      return true;
    });
    list = list.slice().sort((a, b) => {
      if (sortBy === 'tokenNumber') {
        return ((a.tokenNumber || 9999) - (b.tokenNumber || 9999)) * sortDir;
      }
      return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * sortDir;
    });
    return list.map(hydrateOrder);
  },

  async updateOrder(id, update) {
    if (isMongoConnected()) {
      return Order.findByIdAndUpdate(id, update, { new: true })
        .populate('supplier', 'name businessName phone address isMachineOpen currentServingToken lastIssuedToken maxCapacityKgPerHour pickupDeliveryCharge')
        .populate('customer', 'name phone address customerType')
        .lean();
    }
    const ord = mem.orders.find((o) => String(o._id) === String(id));
    if (!ord) return null;
    Object.assign(ord, update);
    return hydrateOrder(ord);
  },

  // ── PAYMENTS ──
  async findPayments(supplierId) {
    if (isMongoConnected()) {
      return Payment.find({ supplier: supplierId })
        .populate('customer', 'name phone address')
        .sort({ paymentDate: -1 })
        .lean();
    }
    return mem.payments
      .filter((p) => String(p.supplier) === String(supplierId))
      .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
      .map((p) => {
        const cust = mem.customers.find((c) => String(c._id) === String(p.customer));
        return {
          ...p,
          customer: cust ? { _id: cust._id, name: cust.name, phone: cust.phone, address: cust.address } : p.customer,
        };
      });
  },

  async createPayment(data) {
    if (isMongoConnected()) {
      const pay = new Payment(data);
      await pay.save();
      return Payment.findById(pay._id).populate('customer', 'name phone address').lean();
    }
    const pay = {
      _id: makeId(),
      ...data,
      status: Number(data.amountPaid || 0) >= Number(data.amount || 0) ? 'completed' : 'pending',
      paymentDate: data.paymentDate || new Date().toISOString(),
    };
    mem.payments.unshift(pay);
    const cust = mem.customers.find((c) => String(c._id) === String(pay.customer));
    return { ...pay, customer: cust ? { _id: cust._id, name: cust.name, phone: cust.phone } : pay.customer };
  },

  async markPaymentPaid(id, supplierId) {
    if (isMongoConnected()) {
      const p = await Payment.findOne({ _id: id, supplier: supplierId });
      if (!p) return null;
      p.amountPaid = p.amount;
      p.status = 'completed';
      await p.save();
      return Payment.findById(p._id).populate('customer', 'name phone address').lean();
    }
    const p = mem.payments.find((x) => String(x._id) === String(id) && String(x.supplier) === String(supplierId));
    if (!p) return null;
    p.amountPaid = p.amount;
    p.status = 'completed';
    const cust = mem.customers.find((c) => String(c._id) === String(p.customer));
    return { ...p, customer: cust ? { _id: cust._id, name: cust.name, phone: cust.phone } : p.customer };
  },

  // ── REVIEWS ──
  async findReviewsBySupplier(supplierId) {
    if (isMongoConnected()) {
      return Review.find({ supplier: supplierId })
        .populate('customer', 'name')
        .sort({ createdAt: -1 })
        .lean();
    }
    return mem.reviews
      .filter((r) => String(r.supplier) === String(supplierId))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((r) => {
        const cust = mem.customers.find((c) => String(c._id) === String(r.customer));
        return { ...r, customer: { _id: r.customer, name: cust?.name || 'Customer' } };
      });
  },

  async createReview({ supplierId, customerId, rating, comment }) {
    if (isMongoConnected()) {
      const rev = new Review({ supplier: supplierId, customer: customerId, rating, comment });
      await rev.save();
      const all = await Review.find({ supplier: supplierId }).lean();
      const avg = all.reduce((s, x) => s + x.rating, 0) / all.length;
      await Supplier.findByIdAndUpdate(supplierId, {
        rating: Math.round(avg * 10) / 10,
        reviewCount: all.length,
      });
      return Review.findById(rev._id).populate('customer', 'name').lean();
    }
    const rev = {
      _id: makeId(),
      supplier: String(supplierId),
      customer: String(customerId),
      rating: Number(rating),
      comment: comment || '',
      reply: '',
      createdAt: new Date().toISOString(),
    };
    mem.reviews.unshift(rev);
    const sup = mem.suppliers.find((s) => String(s._id) === String(supplierId));
    if (sup) {
      const supRevs = mem.reviews.filter((r) => String(r.supplier) === String(supplierId));
      const avg = supRevs.reduce((sum, r) => sum + r.rating, 0) / supRevs.length;
      sup.rating = Math.round(avg * 10) / 10;
      sup.reviewCount = supRevs.length;
    }
    const cust = mem.customers.find((c) => String(c._id) === String(customerId));
    return { ...rev, customer: { _id: customerId, name: cust?.name || 'Customer' } };
  },

  async replyToReview(reviewId, supplierId, reply) {
    if (isMongoConnected()) {
      return Review.findOneAndUpdate(
        { _id: reviewId, supplier: supplierId },
        { reply },
        { new: true }
      ).populate('customer', 'name').lean();
    }
    const rev = mem.reviews.find((r) => String(r._id) === String(reviewId) && String(r.supplier) === String(supplierId));
    if (!rev) return null;
    rev.reply = reply;
    const cust = mem.customers.find((c) => String(c._id) === String(rev.customer));
    return { ...rev, customer: { _id: rev.customer, name: cust?.name || 'Customer' } };
  },
};

module.exports = dataStore;
