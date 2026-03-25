import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/utils/prisma";
import { z } from "zod";

const postSchema = z.object({
  periodLabel: z.string(),
  snapshotDate: z.string(),
  inputs: z.any(),
  metrics: z.any(),
  notes: z.string().optional(),
  isAutoSave: z.boolean().optional(),
});

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const includeDeleted = searchParams.get("includeDeleted") === "true";
    const autoSaveOnly = searchParams.get("autoSaveOnly") === "true";

    const profile = await prisma.founderProfile.findUnique({
      where: { clerkUserId: userId },
    });

    if (!profile) {
      return NextResponse.json({ snapshots: [] });
    }

    const whereOptions: any = { founderId: profile.id };

    if (includeDeleted) {
      whereOptions.deletedAt = { not: null };
    } else {
      whereOptions.deletedAt = null;
    }

    if (autoSaveOnly) {
      whereOptions.isAutoSave = true;
    }

    const snapshots = await prisma.burnSnapshot.findMany({
      where: whereOptions,
      orderBy: { snapshotDate: "desc" },
    });

    return NextResponse.json({ snapshots });
  } catch (e: any) {
    console.error("[GET_SNAPSHOTS]", e);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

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
    const parsed = postSchema.parse(body);

    const snapshotDateObj = new Date(parsed.snapshotDate);

    // If isAutoSave is false and existing record has isAutoSave true: overwrite it
    const existing = await prisma.burnSnapshot.findUnique({
      where: {
        founderId_periodLabel: {
          founderId: profile.id,
          periodLabel: parsed.periodLabel,
        },
      },
    });

    const isAutoSave = parsed.isAutoSave ?? false;

    const snapshot = await prisma.burnSnapshot.upsert({
      where: {
        founderId_periodLabel: {
          founderId: profile.id,
          periodLabel: parsed.periodLabel,
        },
      },
      update: {
        snapshotDate: snapshotDateObj,
        inputs: parsed.inputs,
        metrics: parsed.metrics,
        notes: parsed.notes !== undefined ? parsed.notes : (existing?.notes || null),
        isAutoSave: isAutoSave,
      },
      create: {
        founderId: profile.id,
        periodLabel: parsed.periodLabel,
        snapshotDate: snapshotDateObj,
        inputs: parsed.inputs,
        metrics: parsed.metrics,
        notes: parsed.notes || null,
        isAutoSave: isAutoSave,
      },
    });

    return NextResponse.json({ snapshot });
  } catch (e: any) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
