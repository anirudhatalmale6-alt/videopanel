import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = path.join(process.cwd(), "public/uploads/stars");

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
    const formData = await req.formData();
    const name = formData.get("name") as string | null;
    const bio = formData.get("bio") as string | null;
    const photo = formData.get("photo") as File | null;

    const data: Record<string, unknown> = {};
    if (name !== undefined && name !== null) data.name = name;
    if (bio !== undefined) data.bio = bio;

    if (photo && photo.size > 0) {
      // Delete old photo if exists
      const existing = await prisma.star.findUnique({ where: { id } });
      if (existing?.photo) {
        try {
          await unlink(path.join(process.cwd(), "public", existing.photo));
        } catch {
          // File may not exist, ignore
        }
      }

      await mkdir(UPLOAD_DIR, { recursive: true });
      const ext = path.extname(photo.name);
      const filename = `${uuidv4()}${ext}`;
      const buffer = Buffer.from(await photo.arrayBuffer());
      await writeFile(path.join(UPLOAD_DIR, filename), buffer);
      data.photo = `/uploads/stars/${filename}`;
    }

    const star = await prisma.star.update({
      where: { id },
      data,
    });

    return NextResponse.json(star);
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      return NextResponse.json({ error: "Star not found" }, { status: 404 });
    }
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

    // Get star to find photo path before deleting
    const star = await prisma.star.findUnique({ where: { id } });
    if (!star) {
      return NextResponse.json({ error: "Star not found" }, { status: 404 });
    }

    // Delete photo file from disk
    if (star.photo) {
      try {
        await unlink(path.join(process.cwd(), "public", star.photo));
      } catch {
        // File may not exist, ignore
      }
    }

    await prisma.star.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      return NextResponse.json({ error: "Star not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
