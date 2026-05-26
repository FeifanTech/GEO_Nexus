import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function getUserIdOrNull(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function requireUserId(): Promise<string> {
  const userId = await getUserIdOrNull();
  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }
  return userId;
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "未登录" }, { status: 401 });
}
