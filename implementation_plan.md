# Smart-Hub Management System — Implementation Plan

Sistem manajemen peminjaman ruang kerja & peralatan studio untuk komunitas kreatif lokal.

## Environment yang Terdeteksi

| Tool | Version | Status |
|------|---------|--------|
| PHP | 8.2.12 | ✅ Ready |
| Composer | 2.9.7 | ✅ Ready |
| Node.js | 24.12.0 | ✅ Ready |
| npm | 11.6.2 | ✅ Ready |
| MySQL | - | ⚠️ Perlu pastikan via XAMPP/Laragon |

> [!IMPORTANT]
> **Laravel Version**: Akan menggunakan **Laravel 11** (LTS, stabil, PHP 8.2 compatible). Laravel 12/13 butuh PHP 8.3+, sementara PHP kamu 8.2.12. Laravel 11 adalah pilihan paling stabil.

## User Review Required

> [!WARNING]
> **Database MySQL**: MySQL CLI tidak terdeteksi di PATH. Pastikan MySQL sudah running (via XAMPP/Laragon/standalone). Saya akan butuh info:
> - Host: `127.0.0.1` (default)
> - Port: `3306` (default)
> - Username: `root` (default)
> - Password: _(biasanya kosong di XAMPP)_

> [!IMPORTANT]
> **Frontend Stack**: Sesuai preferensi kamu, FE akan dibangun dengan **Vite + React TypeScript + Tailwind CSS v3 + Framer Motion**. Dashboard admin akan full-featured dengan dark mode, glassmorphism, dan micro-animations premium.

---

## Architecture Overview

```mermaid
graph TB
    subgraph "Frontend - React + Vite"
        A[Admin Dashboard Web] 
        B[Tablet API Client]
    end
    
    subgraph "Backend - Laravel 11"
        C[Auth Controller<br/>Login/Register/Logout]
        D[Resource Controllers<br/>Equipment, Room, Booking]
        E[API Controllers<br/>CheckIn, Inventory]
        F[Sanctum Middleware<br/>Token Auth]
        G[Eloquent Models<br/>+ Relationships]
    end
    
    subgraph "Database - MySQL"
        H[(users)]
        I[(equipment)]
        J[(rooms)]
        K[(bookings)]
        L[(check_ins)]
        M[(categories)]
    end
    
    A -->|HTTP/JSON| F
    B -->|REST API + Bearer Token| F
    F --> C
    F --> D
    F --> E
    C --> G
    D --> G
    E --> G
    G --> H
    G --> I
    G --> J
    G --> K
    G --> L
    G --> M
```

---

## Database Schema Design

```mermaid
erDiagram
    users {
        bigint id PK
        string name
        string email UK
        string password
        enum role "admin|member"
        string phone
        text address
        timestamp email_verified_at
        timestamps created_at
        timestamps updated_at
    }
    
    categories {
        bigint id PK
        string name
        string slug UK
        text description
        timestamps created_at
        timestamps updated_at
    }
    
    equipment {
        bigint id PK
        bigint category_id FK
        string name
        string code UK
        text description
        enum status "available|in_use|maintenance|retired"
        enum condition "excellent|good|fair|poor"
        string image
        integer quantity
        decimal daily_rate
        timestamps created_at
        timestamps updated_at
    }
    
    rooms {
        bigint id PK
        string name
        string code UK
        text description
        integer capacity
        text facilities
        enum status "available|occupied|maintenance"
        string image
        decimal hourly_rate
        timestamps created_at
        timestamps updated_at
    }
    
    bookings {
        bigint id PK
        bigint user_id FK
        string bookable_type "polymorphic"
        bigint bookable_id "polymorphic"
        datetime start_time
        datetime end_time
        enum status "pending|approved|rejected|completed|cancelled"
        text notes
        text admin_notes
        bigint approved_by FK
        timestamps created_at
        timestamps updated_at
    }
    
    check_ins {
        bigint id PK
        bigint booking_id FK
        bigint user_id FK
        enum type "check_in|check_out"
        datetime checked_at
        text condition_notes
        string photo_evidence
        timestamps created_at
        timestamps updated_at
    }
    
    users ||--o{ bookings : "makes"
    users ||--o{ check_ins : "performs"
    categories ||--o{ equipment : "has"
    bookings ||--o{ check_ins : "has"
    equipment ||--o{ bookings : "bookable"
    rooms ||--o{ bookings : "bookable"
```

---

## Proposed Changes

### 1. Backend — Laravel 11 (`Smart-HubManagementSystem_BE`)

#### [NEW] Laravel Project Setup
- Install via `composer create-project laravel/laravel:^11.0 .`
- Install Sanctum: `php artisan install:api`
- Configure `.env` untuk MySQL connection

---

#### [NEW] Database Migrations (7 files)

| Migration | Tabel | Deskripsi |
|-----------|-------|-----------|
| `create_users_table` | `users` | Modifikasi: tambah `role`, `phone`, `address` |
| `create_categories_table` | `categories` | Kategori peralatan |
| `create_equipment_table` | `equipment` | Inventaris peralatan studio |
| `create_rooms_table` | `rooms` | Ruang kerja yang bisa dipinjam |
| `create_bookings_table` | `bookings` | Peminjaman (polymorphic: equipment/room) |
| `create_check_ins_table` | `check_ins` | Log check-in/check-out peralatan |
| `create_personal_access_tokens_table` | `personal_access_tokens` | Auto dari Sanctum |

---

#### [NEW] Eloquent Models (6 files)

| Model | Relasi | Fitur |
|-------|--------|-------|
| `User` | hasMany bookings, checkIns | HasApiTokens, role casting |
| `Category` | hasMany equipment | Slug auto-generate |
| `Equipment` | belongsTo category, morphMany bookings | Status scope, availability check |
| `Room` | morphMany bookings | Status scope, availability check |
| `Booking` | belongsTo user, morphTo bookable, hasMany checkIns | Status management |
| `CheckIn` | belongsTo booking, user | Timestamp logging |

---

#### [NEW] Resource Controllers (6 files)

```
app/Http/Controllers/Api/V1/
├── AuthController.php          → register, login, logout, profile
├── EquipmentController.php     → index, store, show, update, destroy (Resource)
├── RoomController.php          → index, store, show, update, destroy (Resource)
├── BookingController.php       → index, store, show, update, approve/reject
├── CheckInController.php       → store, index (per booking)
└── CategoryController.php      → index, store, show, update, destroy (Resource)
```

---

#### [NEW] API Resources (JSON Transformers)

```
app/Http/Resources/
├── UserResource.php
├── EquipmentResource.php
├── RoomResource.php
├── BookingResource.php
├── CheckInResource.php
└── CategoryResource.php
```

---

#### [NEW] Form Requests (Validation)

```
app/Http/Requests/
├── Auth/LoginRequest.php
├── Auth/RegisterRequest.php
├── Equipment/StoreEquipmentRequest.php
├── Equipment/UpdateEquipmentRequest.php
├── Room/StoreRoomRequest.php
├── Room/UpdateRoomRequest.php
├── Booking/StoreBookingRequest.php
├── Booking/UpdateBookingRequest.php
└── CheckIn/StoreCheckInRequest.php
```

---

#### [NEW] API Routes (`routes/api.php`)

```
API v1 Endpoints:
──────────────────────────────────────────────────────────
PUBLIC (No Auth):
  POST   /api/v1/auth/register
  POST   /api/v1/auth/login

PROTECTED (Bearer Token - auth:sanctum):
  POST   /api/v1/auth/logout
  GET    /api/v1/auth/profile

  # Equipment CRUD (Admin: full, Member: read-only)
  GET    /api/v1/equipment              → List all
  GET    /api/v1/equipment/{id}         → Detail
  POST   /api/v1/equipment              → Create (Admin)
  PUT    /api/v1/equipment/{id}         → Update (Admin)
  DELETE /api/v1/equipment/{id}         → Delete (Admin)

  # Room CRUD (Admin: full, Member: read-only)
  GET    /api/v1/rooms                  → List all
  GET    /api/v1/rooms/{id}             → Detail
  POST   /api/v1/rooms                  → Create (Admin)
  PUT    /api/v1/rooms/{id}             → Update (Admin)
  DELETE /api/v1/rooms/{id}             → Delete (Admin)

  # Category CRUD (Admin only)
  GET    /api/v1/categories             → List all
  POST   /api/v1/categories             → Create (Admin)
  ...

  # Bookings
  GET    /api/v1/bookings               → List (own/all for admin)
  POST   /api/v1/bookings               → Create booking
  PUT    /api/v1/bookings/{id}          → Update
  PATCH  /api/v1/bookings/{id}/approve  → Approve (Admin)
  PATCH  /api/v1/bookings/{id}/reject   → Reject (Admin)

  # Check-In (Tablet App)
  POST   /api/v1/check-ins              → Record check-in/out
  GET    /api/v1/bookings/{id}/check-ins → History
──────────────────────────────────────────────────────────
```

---

#### [NEW] Middleware & Authorization

| Middleware | Purpose |
|------------|---------|
| `auth:sanctum` | Token-based authentication |
| `AdminMiddleware` | Role check: hanya admin yang bisa CRUD |
| CORS config | Allow frontend origin |
| Rate Limiting | Throttle API: 60 req/min |

---

#### [NEW] Seeder & Factory

```
database/
├── factories/
│   ├── UserFactory.php         → Admin & Member sample
│   ├── CategoryFactory.php
│   ├── EquipmentFactory.php
│   └── RoomFactory.php
├── seeders/
│   ├── DatabaseSeeder.php
│   ├── UserSeeder.php          → 1 admin + 5 members
│   ├── CategorySeeder.php      → 5 categories
│   ├── EquipmentSeeder.php     → 20 equipment items
│   └── RoomSeeder.php          → 10 rooms
```

---

### 2. Frontend — Vite + React + TypeScript (`Smart-HubManagementSystem_FE`)

#### [NEW] Project Setup
- Init via `npm create vite@latest ./ -- --template react-ts`
- Install dependencies: Tailwind CSS v3, Framer Motion, React Router, Axios, React Icons, React Hot Toast

---

#### [NEW] Halaman & Komponen

```
src/
├── assets/                     → Logo, images
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx         → Navigation sidebar (glassmorphism)
│   │   ├── Navbar.tsx          → Top bar with user info
│   │   └── DashboardLayout.tsx → Main layout wrapper
│   ├── ui/
│   │   ├── Button.tsx          → Reusable button variants
│   │   ├── Card.tsx            → Glass card component
│   │   ├── Modal.tsx           → Animated modal
│   │   ├── Table.tsx           → Data table with sorting
│   │   ├── Badge.tsx           → Status badges
│   │   ├── Input.tsx           → Form input with validation
│   │   └── LoadingSpinner.tsx  → Animated loader
│   └── features/
│       ├── equipment/
│       │   ├── EquipmentList.tsx
│       │   ├── EquipmentForm.tsx
│       │   └── EquipmentCard.tsx
│       ├── rooms/
│       │   ├── RoomList.tsx
│       │   ├── RoomForm.tsx
│       │   └── RoomCard.tsx
│       ├── bookings/
│       │   ├── BookingList.tsx
│       │   ├── BookingForm.tsx
│       │   └── BookingCalendar.tsx
│       └── checkins/
│           ├── CheckInPanel.tsx
│           └── CheckInHistory.tsx
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx       → Login with animated form
│   │   └── RegisterPage.tsx    → Register page
│   ├── dashboard/
│   │   ├── DashboardPage.tsx   → Stats overview + charts
│   │   ├── EquipmentPage.tsx   → CRUD equipment
│   │   ├── RoomsPage.tsx       → CRUD rooms
│   │   ├── BookingsPage.tsx    → Manage bookings
│   │   ├── CheckInsPage.tsx    → Check-in log
│   │   └── CategoriesPage.tsx  → Manage categories
│   └── NotFoundPage.tsx
├── hooks/
│   ├── useAuth.ts              → Auth state management
│   ├── useEquipment.ts         → Equipment CRUD hooks
│   ├── useRooms.ts             → Room CRUD hooks
│   └── useBookings.ts          → Booking hooks
├── services/
│   ├── api.ts                  → Axios instance + interceptors
│   ├── authService.ts          → Auth API calls
│   ├── equipmentService.ts     → Equipment API calls
│   ├── roomService.ts          → Room API calls
│   └── bookingService.ts       → Booking API calls
├── contexts/
│   └── AuthContext.tsx          → Global auth state
├── types/
│   └── index.ts                → TypeScript interfaces
├── utils/
│   ├── constants.ts            → App constants
│   └── helpers.ts              → Utility functions
├── App.tsx                     → Router setup
├── main.tsx                    → Entry point
└── index.css                   → Tailwind + custom styles
```

---

#### Design System & Visual Identity

| Aspek | Detail |
|-------|--------|
| **Color Palette** | Dark mode primary: `#0F172A` → `#1E293B`, Accent: Indigo `#6366F1` → Violet `#8B5CF6` gradient |
| **Typography** | Google Font: **Inter** (headings) + **JetBrains Mono** (monospace/codes) |
| **Effects** | Glassmorphism cards, gradient borders, glow effects on hover |
| **Animations** | Framer Motion: page transitions, stagger lists, card hover scale, modal spring |
| **Layout** | Responsive sidebar + main content, mobile-first |

---

### 3. Git Version Control Strategy

```mermaid
gitgraph
    commit id: "Initial Setup"
    branch develop
    checkout develop
    commit id: "BE: Laravel Init"
    commit id: "FE: Vite Init"
    commit id: "DB: Migrations"
    commit id: "API: Auth & CRUD"
    commit id: "FE: Dashboard"
    branch feature/email-notification
    checkout feature/email-notification
    commit id: "Email: Setup Mailer"
    commit id: "Email: Notification Templates"
    commit id: "Email: Booking Events"
    checkout develop
    commit id: "FE: Polish UI"
    commit id: "Integration Testing"
    checkout main
    merge develop id: "Release v1.0"
    checkout feature/email-notification
    commit id: "Email: Testing"
    checkout develop
    merge feature/email-notification id: "Merge Email Feature"
    checkout main
    merge develop id: "Release v1.1"
```

**Branching Strategy:**

| Branch | Purpose | Rules |
|--------|---------|-------|
| `main` (master) | Production-ready code | Protected, merge via PR only |
| `develop` | Integration branch | Active development merges here |
| `feature/email-notification` | Parallel development fitur notifikasi | Tim lain bekerja di sini tanpa ganggu `main` |
| `feature/*` | Other feature branches | Naming: `feature/<nama-fitur>` |
| `hotfix/*` | Emergency fixes | Branch dari `main`, merge ke `main` & `develop` |

---

## Open Questions

> [!IMPORTANT]
> 1. **MySQL Credentials**: Apakah menggunakan XAMPP/Laragon? Username `root` password kosong?
> 2. **Database Name**: Mau pakai nama database apa? Saya suggest: `smart_hub_db`
> 3. **Port Backend**: Laravel default `8000`, FE Vite default `5173` — ok?

---

## Execution Order

```
Phase 1: Backend Foundation
  ├── 1.1 Install Laravel 11
  ├── 1.2 Configure .env (MySQL)
  ├── 1.3 Create Migrations (7 tables)
  ├── 1.4 Create Models + Relationships
  ├── 1.5 Create Seeders + Factories
  └── 1.6 Run migrate + seed

Phase 2: API Development
  ├── 2.1 Install & Configure Sanctum
  ├── 2.2 Create AuthController (register/login/logout)
  ├── 2.3 Create Resource Controllers (CRUD)
  ├── 2.4 Create API Resources (JSON format)
  ├── 2.5 Create Form Requests (Validation)
  ├── 2.6 Setup Admin Middleware
  └── 2.7 Define API Routes

Phase 3: Frontend Foundation
  ├── 3.1 Init Vite + React TS
  ├── 3.2 Install & Configure Tailwind CSS v3
  ├── 3.3 Setup Design System (colors, fonts, animations)
  ├── 3.4 Create Layout Components
  └── 3.5 Setup Router + Auth Context

Phase 4: Frontend Features
  ├── 4.1 Login & Register Pages
  ├── 4.2 Dashboard Overview (stats, charts)
  ├── 4.3 Equipment CRUD Pages
  ├── 4.4 Room CRUD Pages
  ├── 4.5 Booking Management
  └── 4.6 Check-In Panel

Phase 5: Integration & Polish
  ├── 5.1 Connect FE ↔ BE API
  ├── 5.2 Error handling & toast notifications
  ├── 5.3 Responsive testing
  └── 5.4 Git init + branching strategy

Phase 6: Verification
  ├── 6.1 Test all API endpoints
  ├── 6.2 Test auth flow (register → login → CRUD → logout)
  ├── 6.3 Test role-based access (admin vs member)
  └── 6.4 Browser test: full UI flow
```

---

## Verification Plan

### Automated Tests
- `php artisan test` — Laravel feature tests untuk setiap API endpoint
- API manual test via browser/curl untuk memastikan JSON response format
- `npm run build` — Pastikan FE build tanpa error

### Manual Verification
- **Auth Flow**: Register → Login → Get Token → Access Protected Route → Logout
- **CRUD Equipment**: Create → Read → Update → Delete via dashboard
- **CRUD Room**: Create → Read → Update → Delete via dashboard  
- **Booking Flow**: Member buat booking → Admin approve/reject
- **Check-in**: Member check-in equipment via API → Log tercatat
- **Role Access**: Member tidak bisa akses admin-only endpoints (403)
- **Browser Test**: Full walkthrough dashboard UI di browser
