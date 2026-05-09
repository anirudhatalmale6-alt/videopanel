import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

const SECRET = process.env.NEXTAUTH_SECRET || "fallback-secret";

export function signToken(payload: { id: string; username: string }) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export async function verifyAdmin(): Promise<{ id: string; username: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return null;
  try {
    return jwt.verify(token, SECRET) as { id: string; username: string };
  } catch {
    return null;
  }
}
