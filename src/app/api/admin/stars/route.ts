import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slugify";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const UPLOAD_DIR = path.join(process.cwd(), "public/uploads/stars");

export async function GET() {
  try {
    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const stars = await prisma.star.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json(stars);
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
    const bio = formData.get("bio") as string | null;
    const photo = formData.get("photo") as File | null;

    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const slug = slugify(name);
    let photoPath: string | null = null;

    if (photo && photo.size > 0) {
      await mkdir(UPLOAD_DIR, { recursive: true });
      const ext = path.extname(photo.name);
      const filename = `${uuidv4()}${ext}`;
      const buffer = Buffer.from(await photo.arrayBuffer());
      await writeFile(path.join(UPLOAD_DIR, filename), buffer);
      photoPath = `/uploads/stars/${filename}`;
    }

    const star = await prisma.star.create({
      data: {
        name,
        slug,
        bio: bio || null,
        photo: photoPath,
      },
    });

    return NextResponse.json(star, { status: 201 });
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Star with this name or slug already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
