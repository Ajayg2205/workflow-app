# ⚡ WorkFlow Pro — Role-Based Approval & Workflow Management System

A production-ready full-stack application for managing approval workflows with role-based access control, audit trails, and real-time dashboards.

---

## 🏗️ Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Frontend   | React 18 + Vite, Bootstrap 5, Axios |
| Backend    | Node.js, Express.js, JWT, bcryptjs  |
| Database   | MySQL 8+                            |
| Auth       | JWT (Bearer tokens), bcrypt         |

---

## 👥 Roles & Permissions

| Action                              | User | Manager | Admin |
|-------------------------------------|:----:|:-------:|:-----:|
| Create requests                     | ✅   | ❌      | ❌    |
| View own requests                   | ✅   | ✅      | ✅    |
| Approve / Reject / Clarify          | ❌   | ✅      | ❌    |
| Resubmit after clarification        | ✅   | ❌      | ❌    |
| Close approved requests             | ❌   | ❌      | ✅    |
| Reopen closed requests              | ❌   | ❌      | ✅    |
| View all requests + filters         | ❌   | ✅      | ✅    |
| Admin dashboard + stats             | ❌   | ❌      | ✅    |

---

## 🔄 Workflow State Machine

```
Submitted ──(Manager)──► Approved ──(Admin)──► Closed
    │                                              │
    ├──(Manager)──► Rejected                  (Admin)
    │                                              ▼
    └──(Manager)──► Needs Clarification        Reopened
                         │                        │
                      (User)                  (Manager)
                         └──────► Submitted ──────┘
```

---

## 🗂️ Project Structure

```
workflow-app/
├── backend/
│   ├── config/
│   │   ├── db.js              # MySQL pool
│   │   └── schema.sql         # DB schema + seed data
│   ├── controllers/
│   │   ├── authController.js
│   │   └── requestController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT + role middleware
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── requests.js
│   ├── services/
│   │   └── workflowService.js # Core workflow engine
│   ├── validators/
│   │   ├── authValidators.js
│   │   └── requestValidators.js
│   ├── utils/
│   │   └── validationResult.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ConfirmModal.jsx
    │   │   ├── DashboardCard.jsx
    │   │   ├── Layout.jsx
    │   │   ├── Loader.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── Pagination.jsx
    │   │   ├── Sidebar.jsx
    │   │   └── StatusBadge.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── ToastContext.jsx
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── AllRequests.jsx
    │   │   ├── CreateRequest.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Login.jsx
    │   │   ├── ManagerDashboard.jsx
    │   │   ├── MyRequests.jsx
    │   │   └── RequestDetail.jsx
    │   ├── routes/
    │   │   └── ProtectedRoute.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 18+
- MySQL 8+
- npm or yarn

---

### 1. Clone & Setup

```bash
git clone <repo-url>
cd workflow-app
```

---

### 2. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Run the schema file
source backend/config/schema.sql
```

Or:
```bash
mysql -u root -p workflow_db < backend/config/schema.sql
```

---

### 3. Backend Setup

```bash
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials and JWT secret
nano .env

# Start development server
npm run dev
```

---

### 4. Frontend Setup

```bash
cd frontend
npm install

# Configure environment
cp .env.example .env
# Edit VITE_API_URL if backend runs on a different port

# Start development server
npm run dev
```

---

## 🌐 Access

| Service    | URL                      |
|------------|--------------------------|
| Frontend   | http://localhost:5173    |
| Backend    | http://localhost:5000    |
| API Health | http://localhost:5000/api/health |

---

## 🔐 Demo Accounts

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| User    | user@example.com       | password123  |
| Manager | manager@example.com    | password123  |
| Admin   | admin@example.com      | password123  |

---

## 📡 API Reference

### Auth
| Method | Endpoint        | Auth | Description        |
|--------|-----------------|------|--------------------|
| POST   | /api/auth/login | ❌   | Login, get JWT     |
| GET    | /api/auth/me    | ✅   | Get current user   |

### Requests
| Method | Endpoint                    | Roles          | Description              |
|--------|-----------------------------|----------------|--------------------------|
| POST   | /api/requests               | User           | Create request           |
| GET    | /api/requests               | Manager, Admin | List all requests        |
| GET    | /api/requests/my            | All            | Get own requests + stats |
| GET    | /api/requests/stats         | Admin          | Dashboard statistics     |
| GET    | /api/requests/:id           | All            | Get single request       |
| PATCH  | /api/requests/:id/status    | All            | Update workflow status   |
| GET    | /api/requests/:id/logs      | All            | Get audit trail          |

---

## 🔒 Security Features

- **JWT Authentication** — Stateless, signed tokens with expiry
- **Password Hashing** — bcrypt with salt rounds
- **Role-Based Middleware** — Per-route role enforcement
- **Input Validation** — express-validator on all inputs
- **Workflow Guards** — Server-side transition validation
- **CORS** — Configured for frontend origin only
- **Environment Variables** — No secrets in code

---

## 🚢 Deployment

### Backend (e.g., Railway / Render)
```bash
# Set production environment variables:
NODE_ENV=production
PORT=5000
DB_HOST=<production-db-host>
DB_USER=<db-user>
DB_PASSWORD=<db-password>
DB_NAME=workflow_db
JWT_SECRET=<strong-random-64-char-secret>
CLIENT_URL=https://your-frontend-domain.com
```

### Frontend (e.g., Vercel / Netlify)
```bash
# Set in build settings:
VITE_API_URL=https://your-backend-domain.com/api

# Build command:
npm run build

# Publish directory:
dist/
```

---

## 🧪 Testing the Workflow

1. **Login as User** → Create a request
2. **Login as Manager** → Approve, Reject, or request Clarification
3. **Login as User** → If "Needs Clarification", resubmit
4. **Login as Admin** → Close an approved request
5. **Login as Admin** → Reopen a closed request
6. Check the **Timeline** on any request to see the full audit trail

---

## 📄 License

MIT — Free for personal and commercial use.
