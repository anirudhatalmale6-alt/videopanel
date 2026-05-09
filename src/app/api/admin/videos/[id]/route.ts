import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const VIDEO_DIR = path.join(process.cwd(), "public/uploads/videos");
const THUMB_DIR = path.join(process.cwd(), "public/uploads/thumbnails");

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        categories: { include: { category: true } },
        stars: { include: { star: true } },
        sites: { include: { site: true } },
      },
    });

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    return NextResponse.json(video);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    const existing = await prisma.video.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    const formData = await req.formData();
    const title = formData.get("title") as string | null;
    const description = formData.get("description") as string | null;
    const affiliateUrl = formData.get("affiliateUrl") as string | null;
    const duration = formData.get("duration") as string | null;
    const categoryIds = formData.get("categoryIds") as string | null;
    const starIds = formData.get("starIds") as string | null;
    const siteIds = formData.get("siteIds") as string | null;
    const videoFile = formData.get("videoFile") as File | null;
    const thumbnail = formData.get("thumbnail") as File | null;

    const data: Record<string, unknown> = {};
    if (title !== undefined && title !== null) data.title = title;
    if (description !== undefined) data.description = description;
    if (affiliateUrl !== undefined) data.affiliateUrl = affiliateUrl;
    if (duration !== undefined) data.duration = duration;

    // Handle video file replacement
    if (videoFile && videoFile.size > 0) {
      // Delete old video file
      if (existing.videoFile) {
        try {
          await unlink(
            path.join(process.cwd(), "public", existing.videoFile)
          );
        } catch {
          // File may not exist, ignore
        }
      }

      await mkdir(VIDEO_DIR, { recursive: true });
      const videoExt = path.extname(videoFile.name);
      const videoFilename = `${uuidv4()}${videoExt}`;
      const videoBuffer = Buffer.from(await videoFile.arrayBuffer());
      await writeFile(path.join(VIDEO_DIR, videoFilename), videoBuffer);
      data.videoFile = `/uploads/videos/${videoFilename}`;
      data.fileSize = videoFile.size;
      data.format = videoExt.replace(".", "").toLowerCase();
    }

    // Handle thumbnail replacement
    if (thumbnail && thumbnail.size > 0) {
      // Delete old thumbnail
      if (existing.thumbnail) {
        try {
          await unlink(
            path.join(process.cwd(), "public", existing.thumbnail)
          );
        } catch {
          // File may not exist, ignore
        }
      }

      await mkdir(THUMB_DIR, { recursive: true });
      const thumbExt = path.extname(thumbnail.name);
      const thumbFilename = `${uuidv4()}${thumbExt}`;
      const thumbBuffer = Buffer.from(await thumbnail.arrayBuffer());
      await writeFile(path.join(THUMB_DIR, thumbFilename), thumbBuffer);
      data.thumbnail = `/uploads/thumbnails/${thumbFilename}`;
    }

    // Update video base fields
    await prisma.video.update({
      where: { id },
      data,
    });

    // Handle category relations (deleteMany + createMany)
    if (categoryIds !== null && categoryIds !== undefined) {
      const catIds = categoryIds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await prisma.videoCategory.deleteMany({ where: { videoId: id } });
      if (catIds.length > 0) {
        await prisma.videoCategory.createMany({
          data: catIds.map((categoryId) => ({ videoId: id, categoryId })),
        });
      }
    }

    // Handle star relations
    if (starIds !== null && starIds !== undefined) {
      const strIds = starIds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await prisma.videoStar.deleteMany({ where: { videoId: id } });
      if (strIds.length > 0) {
        await prisma.videoStar.createMany({
          data: strIds.map((starId) => ({ videoId: id, starId })),
        });
      }
    }

    // Handle site relations
    if (siteIds !== null && siteIds !== undefined) {
      const stIds = siteIds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await prisma.videoSite.deleteMany({ where: { videoId: id } });
      if (stIds.length > 0) {
        await prisma.videoSite.createMany({
          data: stIds.map((siteId) => ({ videoId: id, siteId })),
        });
      }
    }

    // Fetch updated video with relations
    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        categories: { include: { category: true } },
        stars: { include: { star: true } },
        sites: { include: { site: true } },
      },
    });

    return NextResponse.json(video);
  } catch (error: unknown) {
    console.error("Video update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    const video = await prisma.video.findUnique({ where: { id } });
    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // Delete video file from disk
    if (video.videoFile) {
      try {
        await unlink(path.join(process.cwd(), "public", video.videoFile));
      } catch {
        // File may not exist, ignore
      }
    }

    // Delete thumbnail from disk
    if (video.thumbnail) {
      try {
        await unlink(path.join(process.cwd(), "public", video.thumbnail));
      } catch {
        // File may not exist, ignore
      }
    }

    await prisma.video.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
