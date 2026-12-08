import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;

export const sql = connectionString ? neon(connectionString) : null;

const SEED_PRODUCTS = [
  { name: "Paket Nasi Rendang Sapi", category: "Paket Nasi", price: 25000, description: "Nasi putih pulen, 1 potong rendang daging sapi, gulai nangka, daun singkong rebus, dan sambal lado mudo", image_url: "https://i.pinimg.com/736x/e1/4b/8c/e14b8c217683bffdd4d99306fed95f9c.jpg" },
  { name: "Paket Nasi Ayam Pop", category: "Paket Nasi", price: 23000, description: "Nasi putih, ayam pop khas Bukittinggi, sambal tomat merah spesial, sayur nangka, dan kuah gulai", image_url: "" },
  { name: "Paket Nasi Ayam Bakar Padang", category: "Paket Nasi", price: 23000, description: "Nasi putih, ayam bakar bumbu rempah Padang, sayur kapau, daun singkong, dan sambal ijo", image_url: "" },
  { name: "Rendang Daging Sapi (Satuan)", category: "Lauk Satuan", price: 18000, description: "1 potong daging sapi pilihan dimasak perlahan dengan santan dan rempah Minang", image_url: "" },
  { name: "Tunjang / Kikil Gulai", category: "Lauk Satuan", price: 20000, description: "Potongan kikil sapi empuk dengan kuah gulai kuning kental khas Padang", image_url: "" },
  { name: "Tambah Nasi Putih", category: "Add-ons", price: 5000, description: "1 porsi nasi putih hangat tambahan", image_url: "" },
  { name: "Sambal Lado Mudo (Extra)", category: "Add-ons", price: 4000, description: "1 cup sambal cabai hijau khas Minang dengan teri dan bawang", image_url: "" },
  { name: "Kerupuk Jangek Siram Kuah", category: "Add-ons", price: 6000, description: "Kerupuk kulit sapi renyah disiram kuah gulai dan rendang", image_url: "" },
  { name: "Es Teh Talua Pinang", category: "Minuman", price: 12000, description: "Minuman tradisional teh telur kocok khas Minang dengan perasan jeruk nipis", image_url: "" },
  { name: "Es Teh Manis Jumbo", category: "Minuman", price: 6000, description: "Teh melati dingin ukuran gelas besar", image_url: "" },
];

let readyPromise = null;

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

      // Kolom foto (aman dijalankan di tabel yang sudah ada; data lama tetap aman)
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT`;

      const rows = await sql`SELECT COUNT(*)::int AS n FROM products`;
      if (rows[0].n === 0) {
        for (const p of SEED_PRODUCTS) {
          await sql`INSERT INTO products (name, category, price, description, image_url)
            VALUES (${p.name}, ${p.category}, ${p.price}, ${p.description}, ${p.image_url})`;
        }
      }
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}