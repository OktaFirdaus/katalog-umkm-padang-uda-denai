# Katalog Produk UMKM — Masakan Padang Uda Denai

Dibuat oleh Okta Firdaus, NIM 241011701428. Tugas Individu Cloud Computing: Deploy Aplikasi Web di PaaS Vercel.

Stack: Next.js (App Router), Tailwind CSS, Neon Serverless Postgres (`@neondatabase/serverless`), di-deploy ke Vercel.

## Menjalankan lokal
1. `npm install`
2. Salin `.env.example` menjadi `.env.local` dan isi `DATABASE_URL` dengan connection string Neon.
3. `npm run dev`, lalu buka http://localhost:3000

## Endpoint
- `/` halaman katalog dan formulir tambah produk
- `GET /api/products` daftar produk
- `POST /api/products` tambah produk (JSON: name, category, price, description)
- `GET /health` status koneksi database

## Deploy ke Vercel
1. Push repository ke GitHub (`.env.local` tidak ikut terunggah berkat `.gitignore`).
2. Import repository di dashboard Vercel.
3. Tambahkan database Neon lewat Storage atau Marketplace di dashboard Vercel, lalu hubungkan ke proyek. Vercel akan menambahkan environment variable secara otomatis.
4. Setiap push ke `main` men-deploy produksi; setiap branch lain menghasilkan preview deployment.
