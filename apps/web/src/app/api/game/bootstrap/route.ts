import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getOrCreateCafeBootstrap } from "@neko/db";
import { BootstrapResponseSchema } from "@neko/shared";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const bootstrap = await getOrCreateCafeBootstrap(session.user.id);
  const validated = BootstrapResponseSchema.parse(bootstrap);

  return NextResponse.json(validated);
}
