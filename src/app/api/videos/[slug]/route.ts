import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    const video = await prisma.video.findUnique({
      where: { slug },
      include: {
        categories: { include: { category: true } },
        stars: { include: { star: true } },
        sites: { include: { site: true } },
      },
    });

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // Increment views count
    await prisma.video.update({
      where: { slug },
      data: { views: { increment: 1 } },
    });

    return NextResponse.json({ ...video, views: video.views + 1 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
