import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const __filename2 = typeof __filename !== "undefined" ? __filename : fileURLToPath(import.meta.url);
const __dirname2 = path.dirname(__filename2);
const dbPath = path.resolve(__dirname2, "..", "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Seed default admin
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: hashedPassword,
    },
  });
  console.log("Admin user seeded (admin / admin123)");

  // Seed default categories
  const categories = [
    "Blowjobs",
    "Group Sex",
    "Hardcore",
    "Twinks",
    "Gay College Men",
  ];

  for (let i = 0; i < categories.length; i++) {
    const name = categories[i];
    const slug = slugify(name);
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: {
        name,
        slug,
        sortOrder: i,
      },
    });
    console.log(`Category seeded: ${name}`);
  }

  // Seed default sites
  const sites = ["Beefcakehunter", "Brokestraightboys"];

  for (let i = 0; i < sites.length; i++) {
    const name = sites[i];
    const slug = slugify(name);
    await prisma.site.upsert({
      where: { slug },
      update: {},
      create: {
        name,
        slug,
        sortOrder: i,
      },
    });
    console.log(`Site seeded: ${name}`);
  }

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
