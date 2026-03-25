import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/utils/prisma";
import { encrypt } from "@/utils/encryption";
import { z } from "zod";

const patchSchema = z.object({
  companyName: z.string().optional(),
  industry: z.string().optional(),
  stage: z.string().optional(),
  foundedDate: z.string().optional(),
  apiKey: z.string().optional(),
  currency: z.string().optional(),
});

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.founderProfile.findUnique({
    where: { clerkUserId: userId },
  });

  if (!profile) {
    return NextResponse.json({ profile: null, isNew: true });
  }

  const { encryptedApiKey, ...profileWithoutSecret } = profile;
  
  return NextResponse.json({
    profile: {
      ...profileWithoutSecret,
      hasApiKey: !!encryptedApiKey,
    },
    isNew: false,
  });
}

export async function PATCH(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = patchSchema.parse(body);

    const updateData: any = { ...parsed };
    if (parsed.apiKey !== undefined) {
      if (parsed.apiKey === "") {
         updateData.encryptedApiKey = null;
      } else {
         updateData.encryptedApiKey = encrypt(parsed.apiKey);
      }
      delete updateData.apiKey;
    }

    if (parsed.foundedDate) {
      updateData.foundedDate = new Date(parsed.foundedDate);
    }

    const updated = await prisma.founderProfile.upsert({
      where: { clerkUserId: userId },
      update: updateData,
      create: {
        clerkUserId: userId,
        ...updateData,
      },
    });

    const { encryptedApiKey, ...profileWithoutSecret } = updated;
    
    return NextResponse.json({
      ...profileWithoutSecret,
      hasApiKey: !!encryptedApiKey,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Invalid request" }, { status: 400 });
  }
}
