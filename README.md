# Water Can Delivery Management System

A comprehensive full-stack web application designed to digitalize and streamline water can delivery operations for local suppliers in the Kudachi area. The system features two distinct portals: a **Supplier Portal** for business management and a **Customer Portal** (Marketplace) for self-service ordering and account management.

## 🌟 System Overview

This platform connects water can suppliers with customers through a modern marketplace model while providing suppliers with powerful tools to manage their entire business operations—from customer management and delivery tracking to payment collection and late fee management.

### Key Highlights
- **Dual Portal System**: Separate interfaces for suppliers and customers
- **Location-Based Service**: Geo-restricted service area (Kudachi - 5km radius)
- **Real-Time Order Management**: Customers place orders, suppliers fulfill them
- **Smart Late Fee System**: Automated calculation with grace periods and waivers
- **Reviews & Ratings**: Customer feedback system with supplier responses
- **Shop Status Control**: Real-time stock and availability management
- **Mobile-First Design**: Responsive UI for all devices

---

## 🎯 Features

### 🔐 Dual Authentication System

#### Supplier Authentication
- Email and password-based registration/login
- JWT token authentication (30-day expiration)
- Secure password hashing with bcryptjs
- Business profile management

#### Customer Authentication  
- Phone number and PIN-based registration/login
- Location verification (must be within 5km of Kudachi center)
- JWT token authentication
- Self-service account creation

---

### 👥 Supplier Portal Features

#### Customer Management
- Add, edit, and manage customer records
- Categorize customers (Home, Shop, Office)
- View customer profiles with delivery history and stats
- Add supplier-specific notes for each customer
- Set custom PINs for customers (legacy support)
- Search and filter customer list
- Customer profile pages with comprehensive data

#### Delivery Tracking
- Record water can deliveries (normal and cold water)
- Track delivery quantities, pricing, and dates
- Monitor delivery status (Delivered, Pending, Cancelled)
- Assign delivery personnel
- Automatic empty can record creation
- Support for order-based and manual deliveries
- Edit and delete delivery records

#### Payment Management (Khata System)
- Multiple payment types: Monthly, Advance, Partial, Full
- Payment methods: Cash, Bank Transfer, Mobile Payment, Other
- Link payments to specific deliveries or orders
- Monthly payment summaries
- Payment status tracking (Completed, Pending, Failed)
- Cumulative payment collection (collect partial amounts progressively)
- Payment history with filtering and pagination

#### Late Fee Management
- Automatic late fee calculation based on unreturned cans
- Configurable grace period before fees start
- Customizable late fee per can per day
- Record late fee payments with allocations to specific empty can records
- View outstanding late fees by customer
- Waive late fees with reason tracking
- Filter and search late fee payment history

#### Empty Can Tracking
- Automatic tracking of full cans delivered vs empty cans returned
- Monitor pending empty cans per customer
- Update return records (partial or complete)
- Late fee integration
- Status management (Pending, Partial, Complete)
- Empty can summary overview
- Can limit enforcement (restrict orders if pending cans exceed limit)

#### Order Management
- View incoming customer orders
- Accept, reject, or cancel orders
- Update order status (Placed, Accepted, Rejected, Delivered, Completed)
- Filter orders by status
- Automatic delivery and payment creation upon order confirmation
- Support for normal and cold water orders

#### Supplier Settings
- Update pricing (normal water and cold water)
- Configure can limit (max pending cans per customer)
- Set grace period for can returns
- Set late fee rate (per can per day)
- Toggle shop open/closed status
- Manage stock availability (normal/cold water)
- Real-time updates reflected in customer marketplace

#### Dashboard & Analytics
- Overview statistics and key metrics
- Monthly revenue trends
- Customer type distribution
- Recent deliveries
- Pending payments summary
- Empty can status summary
- Quick access to important data

---

### 🛒 Customer Portal (Marketplace) Features

#### Marketplace Home
- Browse available suppliers in the area
- View supplier pricing and business details
- Check shop open/closed status
- See real-time stock availability (normal/cold water)
- Location-based service verification

#### Order Placement
- Select supplier from marketplace
- Choose product type (Normal or Cold water)
- Specify quantity
- Add order notes
- Select payment method preference
- Automatic price calculation
- Can limit enforcement (prevents ordering if too many unreturned cans)

#### Order Tracking
- View order history with all suppliers
- Filter orders by supplier
- Track order status in real-time
- Confirm delivery receipt
- Cancel pending orders
- Pagination for large order histories

#### Customer Profile Management
- Update personal information (name, phone, address)
- Change PIN for account security
- View account details
- Manage profile through dedicated dialog

#### Late Fee Management (Customer View)
- View outstanding late fees per supplier
- See breakdown of late fees by delivery
- Track grace periods and fee accumulation
- Payment history for late fees

---

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database with geospatial support
- **Mongoose** - MongoDB ODM with schema validation
- **JWT (jsonwebtoken)** - Stateless authentication
- **bcryptjs** - Password and PIN hashing
- **express-validator** - Request validation middleware

### Frontend
- **React 18** - UI library with hooks
- **TypeScript** - Type-safe JavaScript
- **Material-UI (MUI)** - Modern component library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Recharts** - Data visualization library
- **Context API** - State management (AuthContext, CustomerAuthContext)

### Development Tools
- **Nodemon** - Auto-restart development server
- **Concurrently** - Run multiple npm scripts
- **Jest** - Testing framework
- **ESLint** - Code quality and linting

---

## 📦 Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher) - Running locally or MongoDB Atlas
- **npm** or **yarn**

### Backend Setup

1. **Navigate to root directory:**
   ```bash
   cd d:\copy4
   ```

2. **Install backend dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   
   Create or update `.env` file in the root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/water-delivery
   JWT_SECRET=your_super_secret_jwt_key_here
   NODE_ENV=development
   PORT=5000
   ```

4. **Start MongoDB:**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Start the backend server:**
   ```bash
   npm run server
   ```
   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to client directory:**
   ```bash
   cd client
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```
   Application will open on `http://localhost:3000`

### Run Both Servers Concurrently

From the root directory:
```bash
npm run dev
```

This will start both the backend (port 5000) and frontend (port 3000) simultaneously.

### Quick Start Scripts (Windows)

Use the provided batch script:
```bash
start.bat
```

---

## 🔌 API Endpoints

### Authentication

#### Supplier Authentication
- `POST /api/auth/register` - Register new supplier
- `POST /api/auth/login` - Login supplier
- `GET /api/auth/me` - Get current supplier profile

#### Customer Authentication
- `POST /api/customer-auth/register` - Register new customer (with location validation)
- `POST /api/customer-auth/login` - Login customer
- `GET /api/customer-auth/me` - Get current customer profile
- `GET /api/customer-auth/suppliers` - Get available suppliers in marketplace

### Customers (Supplier Access)
- `GET /api/customers` - Get all customers for supplier
- `POST /api/customers` - Add new customer
- `GET /api/customers/:id` - Get single customer details
- `PUT /api/customers/:id` - Update customer information
- `DELETE /api/customers/:id` - Delete customer
- `PUT /api/customers/:id/notes` - Update customer notes
- `PUT /api/customers/:id/pin` - Update customer PIN

### Deliveries
- `GET /api/deliveries` - Get all deliveries (with pagination)
- `POST /api/deliveries` - Create new delivery
- `GET /api/deliveries/:id` - Get single delivery
- `PUT /api/deliveries/:id` - Update delivery
- `DELETE /api/deliveries/:id` - Delete delivery

### Orders

#### Customer Order Endpoints
- `POST /api/orders` - Place new order (customer)
- `GET /api/orders/customer` - Get customer's own orders
- `POST /api/orders/customer/:id/confirm` - Confirm delivery receipt
- `POST /api/orders/customer/:id/cancel` - Cancel pending order

#### Supplier Order Endpoints
- `GET /api/orders` - Get all orders for supplier
- `PUT /api/orders/:id/status` - Update order status (accept/reject/deliver)

### Payments
- `GET /api/payments` - Get all payments (with filters)
- `POST /api/payments` - Record new payment
- `GET /api/payments/:id` - Get single payment
- `PUT /api/payments/:id` - Update payment
- `PUT /api/payments/:id/collect` - Collect cumulative payment
- `DELETE /api/payments/:id` - Delete payment
- `GET /api/payments/summary/monthly` - Get monthly payment summary

### Late Fee Payments
- `POST /api/late-fee-payments` - Record late fee payment
- `GET /api/late-fee-payments` - Get late fee payment history
- `GET /api/late-fee-payments/outstanding` - Get customers with outstanding late fees
- `PUT /api/late-fee-payments/:id/waive` - Waive late fees with reason

### Empty Cans
- `GET /api/empty-cans` - Get all empty can records
- `PUT /api/empty-cans/:id/return` - Update can return (partial or full)
- `GET /api/empty-cans/summary/overview` - Get empty cans summary
- `GET /api/empty-cans/customer/:customerId` - Get customer's empty can records

### Supplier Settings
- `GET /api/supplier-settings` - Get current supplier settings
- `PUT /api/supplier-settings/status` - Update shop status and stock availability
- `PUT /api/supplier-settings/price` - Update normal water price
- `PUT /api/supplier-settings/cold-water-price` - Update cold water price
- `PUT /api/supplier-settings/can-policy` - Update can limit and late fee policy

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/monthly-revenue` - Get monthly revenue data

---

## 📖 Usage Guide

### For Suppliers

#### 1. Getting Started
1. Navigate to `/register` to create a supplier account
2. Provide business details (name, email, password, business name, phone, address)
3. Login at `/login` with your email and password
4. You'll be redirected to the supplier dashboard

#### 2. Initial Setup
1. Go to **Settings** to configure:
   - Normal water price per can
   - Cold water price per can (if applicable)
   - Can limit (e.g., max 10 pending cans per customer)
   - Grace period for can returns (e.g., 7 days)
   - Late fee rate (e.g., ₹2 per can per day)
   - Shop open/closed status
   - Stock availability

#### 3. Managing Customers
- Navigate to **Customers** section
- Add new customers manually or view customers who registered through marketplace
- Edit customer details as needed
- Add notes for internal tracking
- View customer profile for delivery history, payment stats, and empty can status

#### 4. Processing Orders
- Check **Orders** section for incoming customer orders
- Accept or reject orders based on availability
- Update status to "Delivered" when order is fulfilled
- System automatically creates delivery and payment records upon completion

#### 5. Recording Deliveries (Manual)
- Use **Deliveries** section to record manual deliveries
- Select customer, enter quantity and price
- Set delivery date and assign delivery person
- System automatically creates empty can tracking record

#### 6. Managing Payments
- Record payments in **Payments** section
- Select payment type (Monthly, Advance, Partial, Full)
- Link to specific delivery or order if applicable
- Use "Collect Payment" feature for progressive partial payments

#### 7. Tracking Empty Cans
- View **Empty Cans** section for all records
- Update when customers return cans (partial or complete)
- Monitor pending cans and late fees
- Late fees auto-calculate after grace period expires

#### 8. Handling Late Fees
- Check **Late Fee Payments** → **Outstanding** to see customers with pending fees
- Record late fee payments and allocate to specific empty can records
- Waive late fees when appropriate with documented reason

---

### For Customers

#### 1. Registration
1. Navigate to `/customer/register`
2. Provide name, phone, address, and customer type
3. Set a 4-6 digit PIN for account security
4. **Location validation**: Your location must be within 5km of Kudachi center
5. Upon successful registration, you're automatically logged in

#### 2. Login
- Go to `/customer/login`
- Enter your phone number and PIN
- Access the marketplace

#### 3. Browsing Suppliers
- View all available suppliers on the marketplace home
- See ratings, pricing, and availability
- Filter suppliers by open status or stock availability

#### 4. Placing an Order
1. Click "Order Now" on a supplier card
2. Select product type (Normal or Cold water)
3. Enter quantity
4. Add optional notes
5. Choose payment method
6. Submit order
7. **Note**: You cannot order if you have too many unreturned cans (exceeds supplier's can limit)

#### 5. Tracking Orders
- Navigate to **My Orders** to view order history
- Filter by supplier
- Track order status (Placed → Accepted → Delivered → Completed)
- Confirm delivery when you receive your order
- Cancel pending orders if needed

#### 6. Managing Profile
- Click **Profile** button to update:
  - Name
  - Phone
  - Address
  - PIN

#### 8. Viewing Late Fees
- Navigate to **My Late Fees** to see outstanding amounts
- View breakdown by supplier and delivery
- Track grace periods

---

## 🗄️ Database Schema

### Supplier
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String (required),
  address: String (required),
  businessName: String (required),
  pricePerCan: Number (default: 0),
  coldWaterPricePerCan: Number (default: 0),
  canLimit: Number (default: 0),
  canReturnGraceDays: Number (default: 0),
  lateFeePerCanPerDay: Number (default: 0),
  isActive: Boolean (default: true),
  isShopOpen: Boolean (default: true),
  isNormalWaterStockAvailable: Boolean (default: true),
  isColdWaterStockAvailable: Boolean (default: true),
  rating: Number (calculated from reviews),
  timestamps: true
}
```

### Customer
```javascript
{
  name: String (required),
  phone: String (required, indexed),
  pin: String (required, hashed),
  email: String (optional),
  address: String (required),
  location: {
    type: Point,
    coordinates: [longitude, latitude] (2dsphere indexed)
  },
  customerType: Enum['home', 'shop', 'office'] (required),
  suppliers: [ObjectId] (array of supplier references),
  supplier: ObjectId (legacy support),
  isActive: Boolean (default: true),
  notes: String,
  supplierNotes: [{
    supplier: ObjectId,
    notes: String,
    updatedBy: ObjectId,
    updatedAt: Date
  }],
  supplierPins: [{
    supplier: ObjectId,
    pin: String
  }],
  timestamps: true
}
```

### Order
```javascript
{
  customer: ObjectId (required, ref: Customer),
  supplier: ObjectId (required, ref: Supplier),
  quantity: Number (required, min: 1),
  productType: Enum['normal', 'cold'] (default: 'normal'),
  pricePerCan: Number (required),
  totalAmount: Number (required),
  notes: String,
  paymentMethod: Enum['cash', 'bank_transfer', 'mobile_payment', 'other'],
  status: Enum['placed', 'accepted', 'rejected', 'delivered', 'cancelled', 'completed'],
  timestamps: true
}
```

### Delivery
```javascript
{
  order: ObjectId (optional, ref: Order),
  customer: ObjectId (required, ref: Customer),
  supplier: ObjectId (required, ref: Supplier),
  quantity: Number (required),
  productType: Enum['normal', 'cold'] (default: 'normal'),
  pricePerCan: Number (required),
  totalAmount: Number (calculated),
  deliveryDate: Date (default: now),
  deliveryPerson: String,
  status: Enum['delivered', 'pending', 'cancelled'],
  notes: String,
  timestamps: true
}
```

### Payment
```javascript
{
  customer: ObjectId (required, ref: Customer),
  supplier: ObjectId (required, ref: Supplier),
  order: ObjectId (optional, ref: Order),
  delivery: ObjectId (optional, ref: Delivery),
  amount: Number (required),
  amountPaid: Number (for progressive payments),
  paymentType: Enum['monthly', 'advance', 'partial', 'full', 'late_fee'],
  paymentMethod: Enum['cash', 'bank_transfer', 'mobile_payment', 'other'],
  status: Enum['completed', 'pending', 'failed'],
  month: String (for monthly payments),
  year: Number (for monthly payments),
  paymentDate: Date (default: now),
  notes: String,
  emptyCanRecords: [ObjectId] (for late_fee payments),
  timestamps: true
}
```

### EmptyCan
```javascript
{
  delivery: ObjectId (required, ref: Delivery),
  customer: ObjectId (required, ref: Customer),
  supplier: ObjectId (required, ref: Supplier),
  cansDelivered: Number (required),
  cansReturned: Number (default: 0),
  pendingCans: Number (calculated),
  productType: Enum['normal', 'cold'] (default: 'normal'),
  deliveryDate: Date (required),
  returnDate: Date,
  status: Enum['pending', 'partial', 'complete'],
  notes: String,
  totalLateFees: Number (calculated),
  lateFeesPaid: Number (default: 0),
  outstandingLateFees: Number (virtual),
  lateFeeWaivers: [{
    amount: Number,
    reason: String,
    waivedBy: ObjectId (ref: Supplier),
    waivedDate: Date
  }],
  timestamps: true
}
```

### Review
```javascript
{
  customer: ObjectId (required, ref: Customer),
  supplier: ObjectId (required, ref: Supplier),
  rating: Number (required, 1-5),
  comment: String (max: 500),
  isAnonymous: Boolean (default: false),
  reply: String (supplier's response),
  timestamps: true
}
```

---

## 🔒 Security Features

- **JWT Authentication**: Stateless token-based auth with 30-day expiration
- **Password Hashing**: bcryptjs with salt rounds for secure password storage
- **PIN Hashing**: Customer PINs are hashed before storage
- **Input Validation**: express-validator middleware on all routes
- **Route Protection**: Middleware-based authentication for protected routes
- **CORS**: Configured for secure cross-origin requests
- **Geolocation Validation**: Location-based service restriction (Kudachi area)
- **Separation of Concerns**: Separate authentication contexts for suppliers and customers
- **No Password Exposure**: Passwords/PINs never returned in API responses

---

## 🏗️ Project Structure

```
water-delivery/
├── client/                    # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/          # Supplier authentication
│   │   │   ├── customerPortal/  # Customer marketplace components
│   │   │   ├── customers/     # Customer management
│   │   │   ├── dashboard/     # Analytics dashboard
│   │   │   ├── deliveries/    # Delivery management
│   │   │   ├── emptyCans/     # Empty can tracking
│   │   │   ├── layout/        # Layout components
│   │   │   ├── orders/        # Order management
│   │   │   ├── payments/      # Payment management
│   │   │   ├── settings/      # Supplier settings
│   │   │   └── supplier/      # Supplier components
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx         # Supplier auth context
│   │   │   └── CustomerAuthContext.tsx # Customer auth context
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── index.tsx
│   └── package.json
│
├── server/                    # Express backend
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js            # Supplier authentication middleware
│   │   └── customerAuth.js    # Customer authentication middleware
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Delivery.js
│   │   ├── EmptyCan.js
│   │   ├── Order.js
│   │   ├── Payment.js
│   │   ├── Review.js
│   │   └── Supplier.js
│   ├── routes/
│   │   ├── auth.js            # Supplier auth routes
│   │   ├── customerAuth.js    # Customer auth routes
│   │   ├── customers.js
│   │   ├── dashboard.js
│   │   ├── deliveries.js
│   │   ├── emptyCans.js
│   │   ├── lateFeePayments.js
│   │   ├── orders.js
│   │   ├── payments.js
│   │   ├── reviews.js
│   │   └── supplierSettings.js
│   ├── services/
│   │   └── lateFeePaymentService.js
│   ├── utils/
│   │   └── validationHelpers.js
│   └── index.js               # Server entry point
│
├── .env                       # Environment variables
├── package.json
├── README.md
└── start.bat                  # Quick start script (Windows)
```

---

## 🚀 Deployment Considerations

### Environment Variables for Production
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/water-delivery
JWT_SECRET=<strong-random-secret-key>
NODE_ENV=production
PORT=5000
```

### Building for Production

1. **Build React frontend:**
   ```bash
   cd client
   npm run build
   ```

2. **Serve built files** from Express (configure in `server/index.js`)

3. **Deploy backend** to platforms like:
   - Heroku
   - DigitalOcean
   - AWS EC2
   - Render
   - Railway

4. **Database**: Use MongoDB Atlas for cloud-hosted database

---

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/YourFeature`)
3. Make your changes with descriptive commits
4. Test thoroughly (run existing tests, add new tests if applicable)
5. Submit a pull request with detailed description

---

## 📄 License

This project is licensed under the MIT License.

---

## 🆘 Support

For support, questions, or feedback:
- Create an issue in the repository
- Contact the development team
- Review documentation and code comments

---

## 🎯 Upcoming Features (Roadmap)

- SMS/Email notifications for order updates
- Advanced analytics and reporting
- Multi-language support
- Mobile app (React Native)
- Real-time delivery tracking (GPS integration)
- Automated invoice generation
- WhatsApp integration for notifications
- Inventory management for suppliers
- Customer loyalty program

---

**Water Can Delivery Management System** - Revolutionizing local water supply operations with technology, efficiency, and transparency.

*Last Updated: December 2025*
