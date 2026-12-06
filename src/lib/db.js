import { neon } from "@neondatabase/serverless";

// Kredensial hanya dibaca dari environment variable, tidak pernah ditulis di kode.
// Integrasi Neon dari Vercel Marketplace biasanya menyediakan POSTGRES_URL.
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const sql = connectionString ? neon(connectionString) : null;

const SEED_PRODUCTS = [
  { name: "Paket Nasi Rendang Sapi", category: "Paket Nasi", price: 25000, description: "Nasi putih pulen, 1 potong rendang daging sapi, gulai nangka, daun singkong rebus, dan sambal lado mudo" },
  { name: "Paket Nasi Ayam Pop", category: "Paket Nasi", price: 23000, description: "Nasi putih, ayam pop khas Bukittinggi, sambal tomat merah spesial, sayur nangka, dan kuah gulai" },
  { name: "Paket Nasi Ayam Bakar Padang", category: "Paket Nasi", price: 23000, description: "Nasi putih, ayam bakar bumbu rempah Padang, sayur kapau, daun singkong, dan sambal ijo" },
  { name: "Rendang Daging Sapi (Satuan)", category: "Lauk Satuan", price: 18000, description: "1 potong daging sapi pilihan dimasak perlahan dengan santan dan rempah Minang" },
  { name: "Tunjang / Kikil Gulai", category: "Lauk Satuan", price: 20000, description: "Potongan kikil sapi empuk dengan kuah gulai kuning kental khas Padang" },
  { name: "Tambah Nasi Putih", category: "Add-ons", price: 5000, description: "1 porsi nasi putih hangat tambahan" },
  { name: "Sambal Lado Mudo (Extra)", category: "Add-ons", price: 4000, description: "1 cup sambal cabai hijau khas Minang dengan teri dan bawang" },
  { name: "Kerupuk Jangek Siram Kuah", category: "Add-ons", price: 6000, description: "Kerupuk kulit sapi renyah disiram kuah gulai dan rendang" },
  { name: "Es Teh Talua Pinang", category: "Minuman", price: 12000, description: "Minuman tradisional teh telur kocok khas Minang dengan perasan jeruk nipis" },
  { name: "Es Teh Manis Jumbo", category: "Minuman", price: 6000, description: "Teh melati dingin ukuran gelas besar" },
];

let readyPromise = null;

// Membuat tabel jika belum ada, dan mengisi 10 menu awal jika tabel masih kosong.
export function ensureTable() {
  if (!sql) {
    return Promise.reject(new Error("DATABASE_URL belum diatur"));
  }
  if (!readyPromise) {
    readyPromise = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        category VARCHAR(60) NOT NULL DEFAULT 'Paket Nasi',
        price INTEGER NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )`;

      const rows = await sql`SELECT COUNT(*)::int AS n FROM products`;
      if (rows[0].n === 0) {
        for (const p of SEED_PRODUCTS) {
          await sql`INSERT INTO products (name, category, price, description)
            VALUES (${p.name}, ${p.category}, ${p.price}, ${p.description})`;
        }
      }
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}
