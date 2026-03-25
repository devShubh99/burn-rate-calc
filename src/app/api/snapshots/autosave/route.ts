import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/utils/prisma";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.founderProfile.findUnique({
    where: { clerkUserId: userId },
  });

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const { inputs, metrics } = body;

    const now = new Date();
    const periodLabel = now.toLocaleString("default", { month: "long", year: "numeric" });

    const existing = await prisma.burnSnapshot.findUnique({
      where: {
        founderId_periodLabel: {
          founderId: profile.id,
          periodLabel,
        },
      },
    });

    // If existing record has isAutoSave === false, keep it false and preserve notes
    const isAutoSave = existing ? existing.isAutoSave : true;

    const snapshot = await prisma.burnSnapshot.upsert({
      where: {
        founderId_periodLabel: {
          founderId: profile.id,
          periodLabel,
        },
      },
      update: {
        inputs,
        metrics,
        snapshotDate: now,
        isAutoSave,
      },
      create: {
        founderId: profile.id,
        periodLabel,
        snapshotDate: now,
        inputs,
        metrics,
        isAutoSave: true,
      },
    });

    return NextResponse.json({ snapshot, savedAt: new Date() });
  } catch (e: any) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
