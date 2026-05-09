import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slugify";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const VIDEO_DIR = path.join(process.cwd(), "public/uploads/videos");
const THUMB_DIR = path.join(process.cwd(), "public/uploads/thumbnails");

export async function GET(req: NextRequest) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const search = req.nextUrl.searchParams.get("search");

    const where = search
      ? {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {};

    const videos = await prisma.video.findMany({
      where,
      include: {
        categories: { include: { category: true } },
        stars: { include: { star: true } },
        sites: { include: { site: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(videos);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    if (!videoFile || videoFile.size === 0) {
      return NextResponse.json(
        { error: "Video file is required" },
        { status: 400 }
      );
    }

    const slug = slugify(title);

    // Save video file
    await mkdir(VIDEO_DIR, { recursive: true });
    const videoExt = path.extname(videoFile.name);
    const videoFilename = `${uuidv4()}${videoExt}`;
    const videoBuffer = Buffer.from(await videoFile.arrayBuffer());
    await writeFile(path.join(VIDEO_DIR, videoFilename), videoBuffer);
    const videoPath = `/uploads/videos/${videoFilename}`;
    const fileSize = videoFile.size;
    const format = videoExt.replace(".", "").toLowerCase();

    // Save thumbnail if provided
    let thumbnailPath: string | null = null;
    if (thumbnail && thumbnail.size > 0) {
      await mkdir(THUMB_DIR, { recursive: true });
      const thumbExt = path.extname(thumbnail.name);
      const thumbFilename = `${uuidv4()}${thumbExt}`;
      const thumbBuffer = Buffer.from(await thumbnail.arrayBuffer());
      await writeFile(path.join(THUMB_DIR, thumbFilename), thumbBuffer);
      thumbnailPath = `/uploads/thumbnails/${thumbFilename}`;
    }

    // Parse comma-separated IDs
    const catIds = categoryIds
      ? categoryIds.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const strIds = starIds
      ? starIds.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    const stIds = siteIds
      ? siteIds.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const video = await prisma.video.create({
      data: {
        title,
        slug,
        description: description || null,
        affiliateUrl: affiliateUrl || null,
        videoFile: videoPath,
        thumbnail: thumbnailPath,
        duration: duration || null,
        fileSize,
        format,
        categories: {
          create: catIds.map((categoryId) => ({ categoryId })),
        },
        stars: {
          create: strIds.map((starId) => ({ starId })),
        },
        sites: {
          create: stIds.map((siteId) => ({ siteId })),
        },
      },
      include: {
        categories: { include: { category: true } },
        stars: { include: { star: true } },
        sites: { include: { site: true } },
      },
    });

    return NextResponse.json(video, { status: 201 });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Video with this slug already exists" },
        { status: 409 }
      );
    }
    console.error("Video creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
