import "./globals.css";

export const metadata = {
  title: "Masakan Padang Uda Denai - Katalog Produk UMKM",
  description: "Katalog menu Masakan Padang Uda Denai, Pamulang. Tugas Cloud Computing, di-deploy di Vercel.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
