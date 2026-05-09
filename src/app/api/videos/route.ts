import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const categorySlug = searchParams.get("category");
    const starSlug = searchParams.get("star");
    const siteSlug = searchParams.get("site");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "20", 10))
    );
    const skip = (page - 1) * limit;

    // Build where conditions
    const where: Record<string, unknown> = {};
    const AND: unknown[] = [];

    if (search) {
      AND.push({
        OR: [
          { title: { contains: search } },
          { description: { contains: search } },
        ],
      });
    }

    if (categorySlug) {
      AND.push({
        categories: {
          some: {
            category: { slug: categorySlug },
          },
        },
      });
    }

    if (starSlug) {
      AND.push({
        stars: {
          some: {
            star: { slug: starSlug },
          },
        },
      });
    }

    if (siteSlug) {
      AND.push({
        sites: {
          some: {
            site: { slug: siteSlug },
          },
        },
      });
    }

    if (AND.length > 0) {
      where.AND = AND;
    }

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where,
        include: {
          categories: { include: { category: true } },
          stars: { include: { star: true } },
          sites: { include: { site: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.video.count({ where }),
    ]);

    return NextResponse.json({
      videos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
