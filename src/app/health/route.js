import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const IDENTITAS = {
  umkm: "Masakan Padang Uda Denai",
  author: "Okta Firdaus (241011701428)",
};

export async function GET() {
  const timestamp = new Date().toISOString();

  if (!sql) {
    return Response.json(
      { status: "unhealthy", database: "not configured", ...IDENTITAS, timestamp },
      { status: 503 }
    );
  }

  try {
    await sql`SELECT 1 AS ok`;
    return Response.json(
      { status: "healthy", database: "connected", ...IDENTITAS, timestamp },
      { status: 200 }
    );
  } catch (err) {
    return Response.json(
      { status: "unhealthy", database: "error", ...IDENTITAS, timestamp },
      { status: 503 }
    );
  }
}
