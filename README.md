# K Lohith — Portfolio & Stateless CMS

A production-ready **Stateless Frontend + Backend** portfolio and CMS built with **React + Vite** (`frontend/`) and **Express + MongoDB Atlas** (`backend/`), deployable on **Vercel** (`api/index.js`).

---

## Architecture

```text
my-profile-main/
├── frontend/                  # React + Vite presentation-only app
│   ├── public/                # Static assets, ClashKing font, adaptive logo.svg / favicon.svg
│   └── src/
│       ├── components/        # Navbar, ThemeToggle, BrandLogo, ImageLightbox, Skeleton, AdminModal, EditProfilePage, etc.
│       ├── config/            # Public frontend env & file upload limits
│       ├── context/           # AuthContext (session-only), ThemeContext (Light/Dark), DialogContext
│       ├── hooks/             # useAuth, useTheme, useDialog, useBodyScrollLock
│       ├── layouts/           # MainLayout
│       ├── services/          # Centralized axios apiClient, authService, portfolioService
│       ├── styles/            # ClashKing Dark + Light CSS theme variables & mobile rules
│       └── utils/             # File validation & DataURL readers
│
├── backend/                   # 100% stateless layered Express API
│   └── src/
│       ├── config/            # env.js & MongoDB Atlas connection + TTL indexes
│       ├── controllers/       # Thin HTTP handlers
│       ├── exceptions/        # Typed AppError classes
│       ├── middleware/        # Stateless JWT auth, DB-backed rateLimit, CORS, Helmet, memory upload, errorHandler
│       ├── repositories/      # Pure MongoDB data access layer (lokiportfoilo)
│       ├── routes/            # authRoutes, portfolioRoutes, healthRoutes
│       ├── services/          # authService, portfolioService, mailService
│       ├── utils/             # Structured JSON logger
│       ├── validators/        # Input & binary file validation
│       ├── app.js             # Exportable Express app
│       └── server.js          # Local Node entry point
│
├── api/index.js               # Vercel serverless entry point
└── vercel.json                # Vercel build & /api/* rewrite config
```

---

## Environment Variables

### `backend/.env` (never commit)
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/lokiportfoilo?retryWrites=true&w=majority
MONGODB_DB=lokiportfoilo
JWT_SECRET=your-long-random-secret
ADMIN_EMAIL=lohithreddy1819@gmail.com
ADMIN_PASSWORD=your-admin-password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-mailer@gmail.com
SMTP_PASS=your-gmail-app-password
ALLOWED_ORIGINS=http://localhost:5173,https://lohith-profile.vercel.app
NODE_ENV=development
PORT=8080
```

### `frontend/.env` (optional)
```env
VITE_API_URL=
```

---

## Scripts

```bash
# Install dependencies
npm --prefix backend install
npm --prefix frontend install

# Run backend & frontend locally
npm run dev:backend
npm run dev:frontend

# Build frontend for production
npm run build

# Lint frontend
npm run lint
```

---

## API Endpoints

- `GET /api/health` — MongoDB Atlas ping health check
- `GET /api/portfolio` — Fetch `personal_details`, `certificates`, `projects`, `experience`
- `GET /api/resume` — Serve uploaded Resume PDF from MongoDB (or fallback)
- `POST /api/contact` — Save contact message
- `POST /api/auth/request-otp` — Verify email + password, store 1-min OTP in MongoDB, send email
- `POST /api/auth/verify-otp` — Verify 6-digit OTP and issue stateless JWT
- `GET /api/auth/verify` — Verify active Bearer JWT
- `PUT /api/personal-details` *(Admin)* — Update Home/About/Contact details
- `POST /api/upload/resume` *(Admin)* — Upload Resume PDF (`multipart/form-data` via `multer.memoryStorage()`)
- `POST/PUT/DELETE /api/certificates`, `/api/projects`, `/api/experience` *(Admin)*
