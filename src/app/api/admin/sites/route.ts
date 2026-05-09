import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slugify";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = path.join(process.cwd(), "public/uploads/sites");

export async function GET() {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sites = await prisma.site.findMany({
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json(sites);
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
    const name = formData.get("name") as string | null;
    const url = formData.get("url") as string | null;
    const logo = formData.get("logo") as File | null;

    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const slug = slugify(name);
    let logoPath: string | null = null;

    if (logo && logo.size > 0) {
      await mkdir(UPLOAD_DIR, { recursive: true });
      const ext = path.extname(logo.name);
      const filename = `${uuidv4()}${ext}`;
      const buffer = Buffer.from(await logo.arrayBuffer());
      await writeFile(path.join(UPLOAD_DIR, filename), buffer);
      logoPath = `/uploads/sites/${filename}`;
    }

    const site = await prisma.site.create({
      data: {
        name,
        slug,
        url: url || null,
        logo: logoPath,
      },
    });

    return NextResponse.json(site, { status: 201 });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Site with this name or slug already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
