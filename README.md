# 🖥 Smart-Hub Management System — Frontend

> Dashboard web interaktif untuk manajemen peminjaman ruang kerja dan peralatan studio, dibangun dengan React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion.

---

## 📋 Daftar Isi

1. [Deskripsi Proyek](#-deskripsi-proyek)
2. [Arsitektur Frontend](#-arsitektur-frontend)
3. [Komponen & Halaman](#-komponen--halaman)
4. [Integrasi API](#-integrasi-api)
5. [Desain UI/UX](#-desain-uiux)
6. [Instalasi & Konfigurasi](#-instalasi--konfigurasi)
7. [Panduan Penggunaan](#-panduan-penggunaan)

---

## 🎯 Deskripsi Proyek

Frontend ini berfungsi sebagai **dashboard web administratif** untuk Smart-Hub Management System. Dibangun dengan pendekatan **Single Page Application (SPA)** yang terhubung ke REST API Backend (Laravel 11).

### Fitur Utama

| Fitur | Admin | Member |
|-------|:-----:|:------:|
| Dashboard Statistik | ✅ | — |
| Kelola Categories (CRUD) | ✅ | View |
| Kelola Equipment (CRUD) | ✅ | View |
| Kelola Rooms (CRUD) | ✅ | View |
| Buat Booking | ✅ | ✅ |
| Approve/Reject Booking | ✅ | — |
| Cancel Booking | ✅ | ✅ (own) |
| Check-In/Check-Out | ✅ | ✅ |
| Register/Login | ✅ | ✅ |

---

## 🏗 Arsitektur Frontend

### Struktur Direktori

```
src/
├── contexts/
│   └── AuthContext.tsx          # Global auth state (user, token, role)
├── components/
│   ├── layout/
│   │   └── Sidebar.tsx          # Navigation sidebar + logout
│   └── ProtectedRoute.tsx       # Route guard (auth + role check)
├── pages/
│   ├── auth/
│   │   ├── LoginPage.tsx        # Halaman login
│   │   └── RegisterPage.tsx     # Halaman registrasi
│   └── dashboard/
│       ├── DashboardPage.tsx    # Statistik admin / welcome member
│       ├── CategoriesPage.tsx   # CRUD kategori
│       ├── EquipmentPage.tsx    # CRUD peralatan
│       ├── RoomsPage.tsx        # CRUD ruang kerja
│       ├── BookingsPage.tsx     # Kelola peminjaman
│       └── CheckInsPage.tsx     # Check-in/out tablet
├── services/
│   └── api.ts                   # Axios instance + interceptor
├── types/
│   └── index.ts                 # TypeScript interfaces
├── App.tsx                      # Router configuration
├── main.tsx                     # Entry point
└── index.css                    # Tailwind + custom design system
```

### Pola Arsitektur

```
┌─────────────────────────────────────────────────────┐
│                     App.tsx                          │
│                  (React Router)                      │
├─────────────┬───────────────────┬───────────────────┤
│ AuthContext  │  ProtectedRoute   │     Sidebar       │
│ (State Mgmt)│  (Route Guard)    │   (Navigation)    │
├─────────────┴───────────────────┴───────────────────┤
│                   Pages Layer                        │
│  Login │ Register │ Dashboard │ Equipment │ Rooms... │
├─────────────────────────────────────────────────────┤
│              Services Layer (api.ts)                 │
│         Axios + Bearer Token Interceptor             │
├─────────────────────────────────────────────────────┤
│              Laravel REST API (Backend)              │
└─────────────────────────────────────────────────────┘
```

### Teknologi Stack

| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| React | 19.x | UI Library |
| TypeScript | 5.x | Type safety |
| Vite | 8.x | Build tool & dev server |
| Tailwind CSS | 3.x | Utility-first CSS |
| Framer Motion | 12.x | Animasi & transisi |
| React Router | 7.x | Client-side routing |
| Axios | 1.x | HTTP client |
| React Hot Toast | 2.x | Notifikasi toast |
| React Icons (Hi) | 5.x | Ikon UI |

---

## 🧩 Komponen & Halaman

### Core Components

#### `AuthContext.tsx` — State Management
```typescript
interface AuthContextType {
  user: User | null;         // Data user yang login
  token: string | null;      // Bearer token
  isAuthenticated: boolean;  // Status autentikasi
  isAdmin: boolean;          // Role check
  isLoading: boolean;        // Loading state
  login(credentials): void;  // Fungsi login
  register(data): void;      // Fungsi register
  logout(): void;            // Fungsi logout
}
```
- Menyimpan token & user di `localStorage` untuk persistensi
- Otomatis load state dari localStorage saat app dimuat
- Menyediakan `isAdmin` flag untuk role-based UI rendering

#### `ProtectedRoute.tsx` — Route Guard
- Cek `isAuthenticated` → redirect ke `/login` jika belum login
- Cek `requireAdmin` → redirect ke `/dashboard` jika bukan admin
- Menampilkan loading spinner saat state belum siap

#### `Sidebar.tsx` — Navigation
- Menu navigasi responsif dengan ikon
- Highlight active route
- Tampilkan info user + role badge
- Menu berbeda untuk Admin vs Member
- Logout button dengan animasi

### Pages

| Halaman | File | Fungsi |
|---------|------|--------|
| **Login** | `LoginPage.tsx` | Form login + demo credentials |
| **Register** | `RegisterPage.tsx` | Form registrasi member baru |
| **Dashboard** | `DashboardPage.tsx` | 6 stat cards (admin) / welcome (member) |
| **Categories** | `CategoriesPage.tsx` | Grid cards + CRUD modal |
| **Equipment** | `EquipmentPage.tsx` | Tabel + search + CRUD modal |
| **Rooms** | `RoomsPage.tsx` | Grid cards + facilities tags + CRUD |
| **Bookings** | `BookingsPage.tsx` | Tabel + dropdown item picker + approve/reject |
| **Check-Ins** | `CheckInsPage.tsx` | Search by booking ID + record check-in/out |

---

## 🔌 Integrasi API

### Axios Instance (`services/api.ts`)

```typescript
const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: auto-attach Bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: auto-redirect on 401
api.interceptors.response.use(response => response, (error) => {
  if (error.response?.status === 401) {
    localStorage.clear();
    window.location.href = '/login';
  }
  return Promise.reject(error);
});
```

### Alur Data

```
User Action → Component State → API Call → Backend → Response → Update State → Re-render
```

Contoh alur Booking:
1. User klik "Buat Booking"
2. Modal terbuka, data equipment/rooms di-fetch dari API
3. User pilih item dari dropdown, isi waktu
4. Submit → `api.post('/bookings', payload)`
5. Sukses → toast notification + refresh tabel
6. Error → tampilkan validation errors di toast

---

## 🎨 Desain UI/UX

### Design System

```css
/* Warna utama */
--primary: #6366f1 (Indigo)     → Tombol, link, aksen
--dark-900: #0a0a0f              → Background utama
--dark-800: #12121a              → Card background
--dark-700: #1e1e2e              → Border, separator

/* Efek */
Glass Morphism  → backdrop-blur + transparansi
Glow Shadows    → shadow-glow (box-shadow berwarna)
Gradients       → bg-gradient-to-br pada cards statistik
```

### Komponen UI Custom (CSS Classes)

| Class | Deskripsi |
|-------|-----------|
| `.glass-card` | Card dengan efek glass morphism |
| `.glass-card-hover` | Card + hover scale + glow effect |
| `.btn-primary` | Tombol utama gradient |
| `.btn-secondary` | Tombol sekunder outline |
| `.input-field` | Input field dark theme |
| `.badge-*` | Status badges (pending/approved/rejected/etc) |
| `.table-row` | Baris tabel dengan hover effect |

### Animasi (Framer Motion)

| Komponen | Animasi |
|----------|---------|
| Page load | Fade in + slide up |
| Cards | Staggered fade in (delay per item) |
| Modal | Scale 0.95 → 1 + fade |
| Table rows | Staggered opacity |
| Stat numbers | Slide down on load |

---

## ⚙ Instalasi & Konfigurasi

### Prasyarat
- Node.js >= 18
- npm atau yarn
- Backend sudah berjalan di `localhost:8000`

### Langkah Instalasi

```bash
# 1. Masuk ke direktori frontend
cd Smart-HubManagementSystem_FE

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev
# → Akses di http://localhost:5173 atau :5174
```

### Konfigurasi API URL

Edit `src/services/api.ts` jika backend berjalan di port berbeda:
```typescript
baseURL: 'http://localhost:8000/api/v1'
```

---

## 📖 Panduan Penggunaan

### 1. Login

Gunakan akun default dari seeder:
- **Admin**: `admin@smarthub.com` / `password`
- **Member**: `member@smarthub.com` / `password`

### 2. Dashboard Admin

Setelah login sebagai admin, dashboard menampilkan:
- Total Equipment & yang tersedia
- Total Rooms & yang tersedia
- Total Bookings & yang pending
- Total Members
- Active Bookings
- Total Check-ins
- Tabel 5 booking terbaru

### 3. Mengelola Equipment

1. Buka menu **Equipment**
2. Klik **"Tambah"** untuk menambah peralatan baru
3. Isi form: Category, Name, Code, Status, Condition, Quantity, Daily Rate
4. Klik **"Simpan"**
5. Untuk edit/hapus, gunakan ikon di kolom Actions

### 4. Membuat Booking

1. Buka menu **Bookings**
2. Klik **"Buat Booking"**
3. Pilih tipe (Equipment / Room)
4. Pilih item dari dropdown (menampilkan nama + kode + status)
5. Start & End time otomatis terisi (1-3 jam dari sekarang)
6. Tambahkan notes jika perlu
7. Klik **"Buat Booking"** → Status: **Pending**

### 5. Approve/Reject Booking (Admin)

1. Di halaman Bookings, cari booking dengan status **Pending**
2. Klik ✓ (hijau) untuk **Approve**
3. Klik ✗ (merah) untuk **Reject** → wajib isi alasan

### 6. Check-In/Check-Out

1. Buka menu **Check-Ins**
2. Masukkan Booking ID yang sudah **Approved**
3. Klik **"Cari"** untuk melihat history
4. Klik **"New Check-In"** untuk record check-in/check-out
5. Pilih type: Check In atau Check Out
6. Isi condition notes (kondisi peralatan)
7. Submit

### Alur Lengkap (End-to-End)

```
Member Register → Login → Buat Booking (Pending)
                              ↓
Admin Login → Lihat Dashboard → Approve Booking
                              ↓
Member/Tablet → Check-In (Peralatan diambil)
                              ↓
Member/Tablet → Check-Out → Booking status: Completed
```

---

> **Dibuat untuk UTS Pemrograman Full Stack — Semester 6**
