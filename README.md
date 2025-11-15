# Vue 3 + Vite

# Sistem Keuangan Frontend

Aplikasi manajemen keuangan berbasis Vue 3 + Vite + Supabase + Bootstrap 5.

## 🚀 Quick Start

### 1. Setup Database
Jalankan SQL di Supabase SQL Editor (lihat file `database.sql`)

### 2. Setup Environment
```bash
cp .env.example .env
# Edit .env dan isi dengan kredensial Supabase Anda
```

### 3. Install & Run
```bash
npm install
npm run dev
```

### 4. Login
Gunakan salah satu akun berikut:

| Username   | Password       | Role        |
|------------|----------------|-------------|
| admin      | admin123       | SuperAdmin  |
| bendahara  | bendahara123   | Bendahara   |
| pimpinan   | pimpinan123    | Pimpinan    |
| operator   | operator123    | Operator    |

## 📖 Dokumentasi Lengkap
Lihat file [SETUP.md](./SETUP.md) untuk dokumentasi lengkap.

## 🛠️ Tech Stack
- Vue 3
- Vite
- Supabase
- Bootstrap 5
- Pinia (State Management)
- Vue Router
- Bcrypt.js (Password Hashing)

## 🔒 Security
- Password di-hash menggunakan bcrypt (salt rounds: 10)
- Navigation guards untuk protected routes
- Session management dengan localStorage
- Input validation dan error handling The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).
