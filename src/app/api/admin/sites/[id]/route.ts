import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = path.join(process.cwd(), "public/uploads/sites");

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
    const url = formData.get("url") as string | null;
    const logo = formData.get("logo") as File | null;

    const data: Record<string, unknown> = {};
    if (name !== undefined && name !== null) data.name = name;
    if (url !== undefined) data.url = url;

    if (logo && logo.size > 0) {
      // Delete old logo if exists
      const existing = await prisma.site.findUnique({ where: { id } });
      if (existing?.logo) {
        try {
          await unlink(path.join(process.cwd(), "public", existing.logo));
        } catch {
          // File may not exist, ignore
        }
      }

      await mkdir(UPLOAD_DIR, { recursive: true });
      const ext = path.extname(logo.name);
      const filename = `${uuidv4()}${ext}`;
      const buffer = Buffer.from(await logo.arrayBuffer());
      await writeFile(path.join(UPLOAD_DIR, filename), buffer);
      data.logo = `/uploads/sites/${filename}`;
    }

    const site = await prisma.site.update({
      where: { id },
      data,
    });

    return NextResponse.json(site);
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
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

    const site = await prisma.site.findUnique({ where: { id } });
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    // Delete logo file from disk
    if (site.logo) {
      try {
        await unlink(path.join(process.cwd(), "public", site.logo));
      } catch {
        // File may not exist, ignore
      }
    }

    await prisma.site.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
