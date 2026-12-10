"use client";

import { useEffect, useMemo, useState } from "react";

const CATEGORY_TABS = [
  { key: "Semua", label: "Semua Menu", icon: "🍽️" },
  { key: "Paket Nasi", label: "Paket Nasi", icon: "🍛" },
  { key: "Lauk Satuan", label: "Lauk Satuan", icon: "🍖" },
  { key: "Add-ons", label: "Add-ons", icon: "🥢" },
  { key: "Minuman", label: "Minuman", icon: "🥤" },
];

const CATEGORY_ICON = {
  "Paket Nasi": "🍛",
  "Lauk Satuan": "🍖",
  "Add-ons": "🥢",
  Minuman: "🥤",
};

const GRADIENT = "linear-gradient(135deg, #FF9408 0%, #CA3F16 55%, #95122C 100%)";

function formatRupiah(value) {
  return "Rp" + Number(value).toLocaleString("id-ID");
}

const EMPTY_FORM = { name: "", category: "Paket Nasi", price: "", description: "", image_url: "" };

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [dbStatus, setDbStatus] = useState("checking");
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);

  async function loadProducts() {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat produk");
      setProducts(data);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    fetch("/health", { cache: "no-store" })
      .then((res) => setDbStatus(res.ok ? "connected" : "error"))
      .catch(() => setDbStatus("error"));
  }, []);

  const countByCategory = useMemo(() => {
    const counts = { Semua: products.length };
    for (const p of products) counts[p.category] = (counts[p.category] || 0) + 1;
    return counts;
  }, [products]);

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === "Semua" || p.category === category) &&
        `${p.name} ${p.description}`.toLowerCase().includes(q)
    );
  }, [products, category, search]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan produk");
      setProducts((prev) => [data, ...prev]);
      setForm(EMPTY_FORM);
      setNotice({ type: "success", text: "Produk berhasil disimpan ke database." });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(product) {
    const yakin = window.confirm(`Hapus "${product.name}" dari katalog?`);
    if (!yakin) return;

    try {
      const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus produk");
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setNotice({ type: "success", text: `"${product.name}" berhasil dihapus.` });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  }

  return (
    <div className="min-h-screen bg-[#F3F4F5] p-3 sm:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/5 ring-1 ring-[#DBE0E1]">
        <aside className="hidden w-20 flex-col items-center gap-6 border-r border-[#DBE0E1] py-6 md:flex">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-lg font-extrabold text-white"
            style={{ background: GRADIENT }}
            title="Masakan Padang Uda Denai"
          >
            UD
          </div>
          <a href="#katalog" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4EB] text-[#95122C]" title="Katalog">🍽️</a>
          <a href="#form" className="flex h-10 w-10 items-center justify-center rounded-xl text-[#100C08] hover:bg-[#F3F4F5]" title="Form tambah produk">➕</a>
          <a href="/health" className="flex h-10 w-10 items-center justify-center rounded-xl text-[#100C08] hover:bg-[#F3F4F5]" title="Status database">🩺</a>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex flex-col gap-4 border-b border-[#DBE0E1] px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-[#100C08]">
                Masakan <span className="text-[#95122C]">Padang</span>{" "}
                <span className="text-[#FF9408]">Uda Denai</span>
              </h1>
              <p className="text-sm text-[#6B7275]">Pamulang · Katalog Menu Paketan Nasi Padang, Lauk Khas Minang, Add-ons &amp; Minuman Segar</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari menu nasi, lauk, add-ons, atau minuman..."
                className="w-full rounded-xl border border-[#DBE0E1] bg-[#F3F4F5] px-4 py-2.5 text-sm outline-none focus:border-[#CA3F16] sm:w-72"
              />
              <span
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                  dbStatus === "connected"
                    ? "bg-emerald-50 text-emerald-700"
                    : dbStatus === "error"
                    ? "bg-red-50 text-red-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    dbStatus === "connected" ? "bg-emerald-500" : dbStatus === "error" ? "bg-red-500" : "bg-gray-400"
                  }`}
                />
                DB {dbStatus === "connected" ? "live" : dbStatus === "error" ? "bermasalah" : "memeriksa"}
              </span>
            </div>
          </header>

          <main className="flex-1 space-y-6 px-5 py-6 sm:px-8">
            <section id="katalog">
              <h2 className="mb-3 text-sm font-bold text-[#100C08]">Pilih Kategori</h2>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCategory(tab.key)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-center transition ${
                        active
                          ? "border-[#CA3F16] bg-[#FFF4EB] text-[#95122C]"
                          : "border-[#DBE0E1] bg-white text-[#100C08] hover:border-[#FF9408]"
                      }`}
                    >
                      <span className="text-2xl">{tab.icon}</span>
                      <span className="text-xs font-semibold">{tab.label}</span>
                      <span className="text-[11px] text-[#6B7275]">{countByCategory[tab.key] || 0} produk</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#100C08]">Daftar Menu</h2>
                  <span className="text-xs text-[#6B7275]">{visibleProducts.length} produk</span>
                </div>

                {loading && <p className="py-10 text-center text-sm text-[#6B7275]">Memuat menu...</p>}

                {!loading && loadError && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {loadError}{" "}
                    <button onClick={loadProducts} className="font-semibold underline">Coba lagi</button>
                  </div>
                )}

                {!loading && !loadError && visibleProducts.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-[#DBE0E1] py-10 text-center text-sm text-[#6B7275]">
                    Belum ada menu yang cocok.
                  </p>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {visibleProducts.map((p) => (
                    <article
                      key={p.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[#DBE0E1] bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          loading="lazy"
                          className="h-44 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-44 items-center justify-center bg-[#FFF4EB] text-5xl">
                          {CATEGORY_ICON[p.category] || "🍽️"}
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        <span className="mb-2 w-fit rounded-full bg-[#FFF4EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#95122C]">
                          {p.category}
                        </span>
                        <h3 className="font-bold text-[#100C08]">{p.name}</h3>
                        <p className="mt-1 text-lg font-extrabold text-[#CA3F16]">{formatRupiah(p.price)}</p>
                        <p className="mt-2 text-sm leading-relaxed text-[#6B7275]">{p.description}</p>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="mt-4 w-fit rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <aside id="form" className="h-fit rounded-2xl border border-[#DBE0E1] bg-white p-5 lg:sticky lg:top-6">
                <h2 className="text-base font-bold text-[#100C08]">Tambah Produk</h2>
                <p className="mb-4 text-xs text-[#6B7275]">Data disimpan ke database Neon Postgres.</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="mb-1 block text-xs font-semibold text-[#100C08]">Nama produk</label>
                    <input
                      id="name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      maxLength={120}
                      placeholder="Contoh: Paket Nasi Rendang Sapi"
                      className="w-full rounded-xl border border-[#DBE0E1] px-3 py-2.5 text-sm outline-none focus:border-[#CA3F16]"
                    />
                  </div>

                  <div>
                    <label htmlFor="category" className="mb-1 block text-xs font-semibold text-[#100C08]">Kategori</label>
                    <select
                      id="category"
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#DBE0E1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#CA3F16]"
                    >
                      {Object.keys(CATEGORY_ICON).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="price" className="mb-1 block text-xs font-semibold text-[#100C08]">Harga (Rp)</label>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={form.price}
                      onChange={handleChange}
                      required
                      placeholder="25000"
                      className="w-full rounded-xl border border-[#DBE0E1] px-3 py-2.5 text-sm outline-none focus:border-[#CA3F16]"
                    />
                  </div>

                  <div>
                    <label htmlFor="description" className="mb-1 block text-xs font-semibold text-[#100C08]">Deskripsi</label>
                    <textarea
                      id="description"
                      name="description"
                      rows={4}
                      value={form.description}
                      onChange={handleChange}
                      required
                      placeholder="Nasi putih hangat, rendang daging sapi, sayur nangka, daun singkong, dan sambal ijo"
                      className="w-full resize-none rounded-xl border border-[#DBE0E1] px-3 py-2.5 text-sm outline-none focus:border-[#CA3F16]"
                    />
                  </div>

                  <div>
                    <label htmlFor="image_url" className="mb-1 block text-xs font-semibold text-[#100C08]">URL foto (opsional)</label>
                    <input
                      id="image_url"
                      name="image_url"
                      type="url"
                      value={form.image_url}
                      onChange={handleChange}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-xl border border-[#DBE0E1] px-3 py-2.5 text-sm outline-none focus:border-[#CA3F16]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-md transition disabled:opacity-60"
                    style={{ background: GRADIENT }}
                  >
                    {submitting ? "Menyimpan..." : "Simpan produk"}
                  </button>

                  {notice && (
                    <p className={`rounded-xl px-3 py-2 text-xs font-medium ${
                      notice.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                    }`}>
                      {notice.text}
                    </p>
                  )}
                </form>
              </aside>
            </div>
          </main>

          <footer className="flex flex-col gap-1 border-t border-[#DBE0E1] px-5 py-4 text-xs font-medium text-[#100C08] sm:flex-row sm:justify-between sm:px-8">
            <span>Dibuat oleh Okta Firdaus, NIM 241011701428</span>
            <span className="text-[#6B7275]">Tugas Cloud Computing, di-deploy di Vercel</span>
          </footer>
        </div>
      </div>
    </div>
  );
}