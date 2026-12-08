import { sql, ensureTable } from "@/lib/db";

export const dynamic = "force-dynamic";

const CATEGORIES = ["Paket Nasi", "Lauk Satuan", "Add-ons", "Minuman"];

export async function GET() {
  try {
    await ensureTable();
    const products = await sql`SELECT id, name, category, price, description, image_url, created_at
      FROM products ORDER BY id DESC`;
    return Response.json(products);
  } catch (err) {
    return Response.json({ error: "Gagal mengambil data produk" }, { status: 500 });
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Format data tidak valid" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const imageUrl = typeof body.image_url === "string" ? body.image_url.trim() : "";
  const price = Number(body.price);

  if (!name || name.length > 120) {
    return Response.json({ error: "Nama produk wajib diisi (maks. 120 karakter)" }, { status: 400 });
  }
  if (!CATEGORIES.includes(category)) {
    return Response.json({ error: "Kategori tidak valid" }, { status: 400 });
  }
  if (!Number.isInteger(price) || price <= 0) {
    return Response.json({ error: "Harga harus berupa angka bulat positif" }, { status: 400 });
  }
  if (!description) {
    return Response.json({ error: "Deskripsi wajib diisi" }, { status: 400 });
  }
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    return Response.json({ error: "URL foto harus diawali http:// atau https://" }, { status: 400 });
  }

  try {
    await ensureTable();
    const rows = await sql`INSERT INTO products (name, category, price, description, image_url)
      VALUES (${name}, ${category}, ${price}, ${description}, ${imageUrl || null})
      RETURNING id, name, category, price, description, image_url, created_at`;
    return Response.json(rows[0], { status: 201 });
  } catch (err) {
    return Response.json({ error: "Gagal menyimpan produk ke database" }, { status: 500 });
  }
}