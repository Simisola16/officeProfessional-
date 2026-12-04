import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { serializeCategory, serializeProduct } from "@/lib/serializers";
import { ngnToKobo } from "@/lib/money";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category")?.trim() || "";
  const q = sp.get("q")?.trim() || "";
  const billing = sp.get("billing")?.toUpperCase() || "ALL"; // ALL | MONTHLY | ANNUAL
  const minPrice = sp.get("minPrice")?.trim() || "";
  const maxPrice = sp.get("maxPrice")?.trim() || "";
  const includeUnconfigured = sp.get("includeUnconfigured") !== "false";
  const sort = sp.get("sort") || "featured";

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    category: { isActive: true },
  };

  if (category && category !== "all") {
    where.category = { isActive: true, slug: category };
  }

  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { shortDescription: { contains: q, mode: "insensitive" } },
      { fullDescription: { contains: q, mode: "insensitive" } },
      { targetAudience: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
    ];
  }

  if (!includeUnconfigured) {
    where.pricingStatus = "CONFIGURED";
  }

  let minKobo: bigint | null = null;
  let maxKobo: bigint | null = null;
  try {
    minKobo = ngnToKobo(minPrice);
    maxKobo = ngnToKobo(maxPrice);
  } catch {
    return NextResponse.json({ error: "Invalid price filter value." }, { status: 400 });
  }

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
  ]);

  let filtered = products;

  if (billing === "MONTHLY" && !includeUnconfigured) {
    filtered = filtered.filter((p) => p.monthlyPriceKobo !== null);
  } else if (billing === "ANNUAL" && !includeUnconfigured) {
    filtered = filtered.filter((p) => p.annualPriceKobo !== null);
  }

  if (minKobo !== null || maxKobo !== null) {
    filtered = filtered.filter((p) => {
      const candidate =
        billing === "ANNUAL"
          ? p.annualPriceKobo
          : billing === "MONTHLY"
          ? p.monthlyPriceKobo
          : p.monthlyPriceKobo ?? p.annualPriceKobo;
      if (candidate === null) return false;
      if (minKobo !== null && candidate < minKobo) return false;
      if (maxKobo !== null && candidate > maxKobo) return false;
      return true;
    });
  }

  const getSortPrice = (p: (typeof products)[number]) => {
    const val =
      billing === "ANNUAL"
        ? p.annualPriceKobo ?? p.monthlyPriceKobo
        : p.monthlyPriceKobo ?? p.annualPriceKobo;
    return val === null ? null : Number(val);
  };

  if (sort === "name_asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "price_asc") {
    filtered.sort((a, b) => {
      const pa = getSortPrice(a);
      const pb = getSortPrice(b);
      if (pa === null && pb === null) return a.sortOrder - b.sortOrder;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return pa - pb;
    });
  } else if (sort === "price_desc") {
    filtered.sort((a, b) => {
      const pa = getSortPrice(a);
      const pb = getSortPrice(b);
      if (pa === null && pb === null) return a.sortOrder - b.sortOrder;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return pb - pa;
    });
  }

  return NextResponse.json({
    products: filtered.map(serializeProduct),
    categories: categories.map(serializeCategory),
    total: filtered.length,
  });
}
