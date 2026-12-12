import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(request, { params }) {
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return Response.json({ error: "ID produk tidak valid" }, { status: 400 });
  }

  try {
    const rows = await sql`DELETE FROM products WHERE id = ${id} RETURNING id`;
    if (rows.length === 0) {
      return Response.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ ok: true, id });
  } catch (err) {
    return Response.json({ error: "Gagal menghapus produk" }, { status: 500 });
  }
}