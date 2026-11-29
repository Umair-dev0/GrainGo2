# GrainGo — Chakki Atta & Grain Grinding Reservation Platform

GrainGo is a hyperlocal MERN + TypeScript marketplace connecting neighbourhood households with local stone flour mills (Chakkis). Customers can discover nearby mills, book live-token grinding slots for their own grains (*Apna Anaaj Piswayein*), or order fresh readymade atta packs with optional monthly auto-delivery subscriptions. Mill owners manage their live serving token queue, hourly capacity, grain rates, time slots, and readymade atta catalog from a unified operator portal.

## Core Modules

- **Nearby Chakki Marketplace (`/`)**: Live machine open/closed status, current serving token, estimated wait time, per-kg grinding rates, readymade atta availability, and distance/grain filters.
- **Dual-Mode Chakki Storefront (`/chakki/:supplierId`)**:
  - **Custom Grain Grinding**: Select grain (`Wheat`, `Jowar`, `Makka`, `Bajra`, `Multigrain`), weight (kg), texture (`Fine (Baarik)`, `Medium`, `Coarse (Mota)`), optional grain cleaning (*Safai / Chhanai*), live capacity-checked time slots, and self drop-off or home pickup/delivery.
  - **Readymade Fresh Atta**: Browse the mill's in-stock 5kg / 10kg / 25kg atta packs with cart controls and optional Monthly Auto-Delivery Subscription.
- **Live Token Queue Tracker (`/customer/orders`)**: Real-time serving token progress bar, estimated wait minutes, order cancellation before grinding, quick reorder, and monthly subscription pause/resume.
- **Chakki Owner Portal (`/owner/*`)**: Live Machine Open/Closed toggle, Serving Token controller, one-click grinding lifecycle actions (`TOKEN_BOOKED` → `GRAIN_RECEIVED` → `GRINDING_IN_PROGRESS` → `READY` → `OUT_FOR_DELIVERY` → `COMPLETED`), per-kg rate card editor, time-slot capacity manager, readymade atta catalog CRUD, customer ledger, payments, and review replies.

## Quick Start

```bash
npm install
npm run build
npm start
```

Configure environment variables using `.env.example` (`PORT`, `MONGODB_URI`, `JWT_SECRET`). Run backend pricing and capacity unit tests via `npm test`.
