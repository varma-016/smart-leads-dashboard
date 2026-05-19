# 📈 Smart Leads Dashboard

A full-stack, enterprise-grade **Lead Management Dashboard (CRM)** built using the **MERN Stack** (MongoDB, Express, React, Node) with **TypeScript**, clean architecture, role-based access control, real-time analytics, and optimized filtering pipelines.

---

## 🚀 Key Features

1. **Authentication System (JWT & Bcrypt)**
   - Secure token-based auth flow with automatic token attachment in requests.
   - Hashed password storage using `bcryptjs` (salt rounds: 12).
   - Dynamic user login and registration with automatic session restoration.

2. **Leads Management (CRUD)**
   - Complete lead records storage featuring fields: `Name`, `Email`, `Status` (New, Contacted, Qualified, Lost), `Source` (Website, Instagram, Referral), and `Notes`.
   - Admin role can manage (Create, Read, Update, Delete) all database leads.
   - Sales User can manage only the leads that *they* created.

3. **Advanced Filtering & Multi-Query Search**
   - High-performance, concurrent filtering of leads by multiple fields (e.g. Status = "Qualified" + Source = "Instagram" + Search = "Rahul").
   - Case-insensitive text search querying both name and email fields.
   - Robust sorting options: `Latest` (default) and `Oldest`.

4. **Debounced Search Inputs**
   - Implemented a custom generic `useDebounce` React hook to limit API query frequency during typing, saving system bandwidth.

5. **Server-Side Pagination**
   - Mandatory backend pagination delivering high scalability.
   - Standard limits of 10 records per page.
   - Responses include metadata: total count, current page, limits, total pages, and navigation flags.

6. **CSV Export Utility**
   - Dynamic server-side CSV compilation using `csv-stringify` streamed directly to clients.
   - Allows instant downloads of all accessible lead listings in one click.

7. **Role-Based Access Control (RBAC)**
   - **Admin**: Full access to global leads pipeline and complete user directory (allowing role promotions/demotions and member deletions).
   - **Sales User**: Access to dashboard metrics and own lead pipeline. Access to admin directory is strictly blocked on both backend middleware and client routing levels.

8. **Rich Design System & Dark Mode**
   - Sleek design using Tailwind CSS v4, Inter font families, custom scrollbars, and micro-interactions.
   - Persistent theme selector (Light/Dark Mode) with local storage sync.

9. **Robust Error & Form Validations**
   - Backend validations configured via `express-validator` middleware.
   - Client-side schema-based validations using `react-hook-form` and `zod`.
   - Global, centralized Express error-handling middleware intercepting Mongoose duplicates, JWT expirations, and runtime anomalies.

---

## 📁 Repository Structure

```
smart-leads-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Controller handlers
│   │   ├── middleware/      # Auth, Validator & Error middlewares
│   │   ├── models/          # Mongoose DB models
│   │   ├── routes/          # Express route bindings
│   │   ├── types/           # TS shared types
│   │   └── index.ts         # Server entry point
│   ├── tsconfig.json
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # Card, Modal, Sidebar, Navbar, protected routes
│   │   ├── context/         # Auth and Theme state providers
│   │   ├── hooks/           # Custom useDebounce hooks
│   │   ├── pages/           # Dashboard, Leads, Users list, Login, Register
│   │   ├── services/        # Axios API clients
│   │   ├── types/           # TS typings
│   │   ├── App.tsx          # Router setup
│   │   ├── index.css        # Core styles & dark mode definitions
│   │   └── main.tsx
│   ├── tsconfig.json
│   ├── package.json
│   └── .env.example
├── docker-compose.yml       # Production-ready orchestrator
└── README.md
```

---

## 🛠️ Installation & Local Setup

### Prerequisites
- Node.js (v18+)
- MongoDB running locally on `mongodb://localhost:27017` (if not running Docker)

### Option 1: Quick Docker Deployment (Highly Recommended)
Launch the entire system (MongoDB + Node Backend + React Frontend compiled with Nginx) in one command:

```bash
docker-compose up --build
```
- Frontend will be served at: `http://localhost:80`
- Backend API will be served at: `http://localhost:5000`

---

### Option 2: Traditional Local Execution

#### 1. Setup Backend API
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment variables and adjust if needed:
   ```bash
   cp .env.example .env
   ```
4. Start the development server (runs with hot reloading via `nodemon` and `ts-node`):
   ```bash
   npm run dev
   ```

#### 2. Setup Frontend Application
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
4. Start the frontend developer server (Vite):
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173` to explore the dashboard.

---

## 📝 API Documentation (REST Standards)

### Authentication
- `POST /api/auth/register` - Create user. Default role is `sales`. First registered user defaults to `admin`.
- `POST /api/auth/login` - Authenticate credentials and return JWT bearer token.
- `GET /api/auth/me` - Resolve logged-in session profile data. *(Protected)*

### Leads Pipeline
- `GET /api/leads` - List leads. Supports query params: `search`, `status`, `source`, `sort`, `page`, `limit`. *(Protected)*
- `GET /api/leads/stats` - Fetch aggregate lead counts grouped by status/source. *(Protected)*
- `GET /api/leads/export/csv` - Stream lead pipeline records in CSV format. *(Protected)*
- `GET /api/leads/:id` - Fetch details of single lead. *(Protected)*
- `POST /api/leads` - Append new lead. *(Protected)*
- `PUT /api/leads/:id` - Update existing lead attributes. *(Protected)*
- `DELETE /api/leads/:id` - Delete lead record. *(Protected)*

### User Administration (Admin Only)
- `GET /api/users` - Fetch list of all system users.
- `PUT /api/users/:id/role` - Elevate or demote user roles (`admin` or `sales`).
- `DELETE /api/users/:id` - Deletes a user profile from the database.

---

## 🧑‍💻 Evaluation Standards Implemented
- **Rigorous Type Definition**: Strictly typed interfaces for leads, pagination responses, users, and API packages. Minimizes type leakage or `any` usage.
- **Clean Architecture & Decoupling**: Complete separation of concern between models, validations, controllers, routes, client services and contextual states.
- **Micro-animations & Vibrant Theme**: Curated dark/light variables paired with CSS transitions on hover triggers, layout entries, and alert boxes.
- **Robust Exception Handling**: Prevents application crashes on empty queries or network disconnects. Shows graceful empty lists and interactive retry decks.
