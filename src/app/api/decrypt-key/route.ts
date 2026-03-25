import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/utils/prisma";
import { decrypt } from "@/utils/encryption";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.founderProfile.findUnique({
    where: { clerkUserId: userId },
  });

  if (!profile || !profile.encryptedApiKey) {
    return NextResponse.json({ error: "No API key configured" }, { status: 404 });
  }

  const apiKey = decrypt(profile.encryptedApiKey);
  
  return new NextResponse(JSON.stringify({ apiKey }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}
