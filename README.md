# GigCraft — Freelance Gig Marketplace

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-00E599?style=for-the-badge&logo=render&logoColor=white)](https://freelance-marketplace-react.onrender.com/)
[![Next.js](https://img.shields.io/badge/Next.js%2016-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> **Live Deployment:** [https://freelance-marketplace-react.onrender.com/](https://freelance-marketplace-react.onrender.com/)

GigCraft is a modern, full-stack freelance service marketplace built with Next.js (App Router), Node.js, Express, and MongoDB. It features simulated milestone-based escrow payments, order lifecycle workflows, real-time threaded messaging, seller tiers, and dynamic portfolio showcases.

---

## 🌟 Key Features

### 👤 Role-Based Authentication & Permissions
- Dual-role system (**Client** & **Freelancer**) with tailored onboarding.
- Secure session management via JWT stored in HTTP-only cookies.
- Password hashing with `bcryptjs`, password strength validation, and secure reset token flow.
- Route guards on both client (`ProtectedRoute`, `GuestOnly`) and server middleware (`protect`, `restrictTo`).

### 📦 Gig Catalog & Advanced Discovery
- **Multi-Faceted Search**: Filter gigs by category, price range, delivery time, and seller level.
- **Three-Tier Pricing Packages**: Basic, Standard, and Premium packages with explicit deliverables, turnaround times, and revision quotas.
- Dynamic search suggestions, URL state persistence, and sorting.
- Interactive FAQ accordion, buyer reviews breakdown, and gig image galleries.

### 🛡️ Order Management with Simulated Escrow
- **Milestone-Based Escrow**: Simulated funds are locked in escrow upon checkout.
- **Order Lifecycle Transitions**:
  - `pending` &rarr; `in_progress` (Freelancer accepts or rejects)
  - `in_progress` &rarr; `delivered` (Freelancer uploads deliverables & notes)
  - `delivered` &rarr; `revision_requested` (Client requests revision within quota)
  - `delivered` &rarr; `completed` (Client approves & releases escrow funds to freelancer)
  - `cancelled` (Mutual or timed cancellation with automated refund)
- Individual milestone completion and release controls.

### 💬 Real-Time WebSocket Messaging & Notifications
- Powered by **Socket.io** with HTTP-only JWT / socket-token handshake authentication and automatic polling fallback.
- Live message delivery, unread notification badge updates, typing indicators, and instant order status synchronization across tabs.

### 🛡️ Admin & Moderation Panel
- Dedicated admin dashboard (`/dashboard`) for monitoring platform metrics, reported reviews, and user status.
- Hide/restore flagged reviews (with automatic gig & freelancer rating recalculation), dismiss false reports, and suspend or reactivate accounts.

### 💼 Freelancer Public Profile & Portfolio
- Public profile pages with skill badges, languages, accreditations, and career work history.
- Dynamic portfolio manager with project deliverables, metrics, and modal viewers.
- Automated seller level and metric recalculations (Response rate, On-time delivery rate, Order completion rate).

### 📊 Role-Specific Dashboards
- **Client Dashboard**: Overview of active digital contracts, expenditure metrics, saved/bookmarked gigs, and past reviews.
- **Freelancer Dashboard**: Overview of gross earnings, funds in escrow, active orders, gig catalog management (create, publish, pause, delete), and payout ledger.

### 📁 Hybrid Media Uploads
- Direct Cloudinary integration with size/type validation and automatic image optimization.
- **Automatic Local Disk Fallback**: Seamless local storage fallback when Cloudinary credentials are not provided, allowing full local development without external dependencies.

---

## 👥 Demo Accounts (Pre-Seeded)

All demo accounts share the password: `Password123`

| Role | Name | Email | Company / Specialization |
| :--- | :--- | :--- | :--- |
| **Admin** | Platform Moderator | `admin@gigcraft.test` | Moderation & User Management |
| **Client** | Alex Morgan | `client@gigcraft.test` | Apex Cloud Labs |
| **Client** | Marcus Vance | `vance@gigcraft.test` | HyperLayer Corp |
| **Freelancer** | Elena Rostova | `elena@gigcraft.test` | Senior Product & UI/UX Systems Designer |
| **Freelancer** | Marcus Chen | `marcus@gigcraft.test` | Full-Stack Engineer (Next.js & Node.js) |
| **Freelancer** | Sarah Jenkins | `sarah@gigcraft.test` | Brand Identity & Visual Designer |

---

## 🛠️ Tech Stack

- **Frontend**:
  - **Framework**: Next.js 16 (App Router & Turbopack)
  - **UI Library**: React 19
  - **Styling**: Tailwind CSS v4
  - **Icons**: Google Material Symbols
  - **Forms & Validation**: React Hook Form
  - **Notifications**: Sonner
- **Backend**:
  - **Runtime**: Node.js (ES Modules)
  - **Framework**: Express.js
  - **Database**: MongoDB with Mongoose ODM
  - **Security**: Helmet, Express Rate Limit, Cookie-Parser, Input Sanitizer, Media Guard
  - **File Storage**: Cloudinary SDK + Local Disk Storage fallback

---

## 📁 Project Structure

```text
freelance-marketplace-nextjs/
├── client/                     # Next.js frontend application
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── app/                # App Router routes & pages
│   │   │   ├── (auth)/         # Login, register, forgot/reset password
│   │   │   ├── (main)/         # Gigs, checkout, orders, dashboard, messages
│   │   ├── components/         # Modular UI & feature components
│   │   ├── contexts/           # Auth and Favorites React contexts
│   │   ├── hooks/              # Custom reusable hooks
│   │   ├── lib/                # API helpers, utilities, constants
│   │   └── services/           # Frontend service modules (auth, gigs, orders, etc.)
│   ├── next.config.mjs         # Next.js configuration & API proxy rewrites
│   └── package.json
│
├── server/                     # Express.js REST API backend
│   ├── src/
│   │   ├── config/             # MongoDB and Cloudinary configurations
│   │   ├── controllers/        # Route controllers
│   │   ├── middleware/         # Auth, validation, error handler, rate limiters
│   │   ├── models/             # Mongoose schemas (User, Gig, Order, Payment, etc.)
│   │   ├── routes/             # Express API route declarations
│   │   ├── seed/               # Demo data seeder & backfill scripts
│   │   ├── services/           # Business logic & background calculations
│   │   ├── utils/              # Helper utilities
│   │   ├── app.js              # Express app setup & middleware stack
│   │   └── server.js           # Server entry point
│   └── package.json
└── README.md
```

---

## 🚀 Getting Started Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas connection string)

### 1. Clone the Repository
```bash
git clone https://github.com/rohit6522/Freelance-marketplace-next.git
cd Freelance-marketplace-next
```

### 2. Backend Setup
1. Navigate to `server`:
   ```bash
   cd server
   npm install
   ```
2. Configure environment variables in `server/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
   MONGO_URI=mongodb://127.0.0.1:27017/gigcraft
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRES_IN=7d
   COOKIE_EXPIRES_DAYS=7

   # Optional: Cloudinary (if empty, files save locally)
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   ```
3. Seed the demo database:
   ```bash
   npm run seed
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. In a new terminal, navigate to `client`:
   ```bash
   cd client
   npm install
   ```
2. Configure environment variables in `client/.env.local`:
   ```env
   API_URL=http://localhost:5000
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔗 Live Application

The live production deployment is available at:
👉 **[https://freelance-marketplace-react.onrender.com/](https://freelance-marketplace-react.onrender.com/)**

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
