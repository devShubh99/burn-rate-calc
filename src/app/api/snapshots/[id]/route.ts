import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/utils/prisma";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const snapshot = await prisma.burnSnapshot.findUnique({
    where: { id: params.id },
    include: { founder: true },
  });

  if (!snapshot) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (snapshot.founder.clerkUserId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const updateData: any = {};

    if (body.notes !== undefined) {
      updateData.notes = body.notes;
    }

    if (body.deletedAt !== undefined) {
      updateData.deletedAt = body.deletedAt === null ? null : new Date(body.deletedAt);
    }

    const updated = await prisma.burnSnapshot.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const snapshot = await prisma.burnSnapshot.findUnique({
    where: { id: params.id },
    include: { founder: true },
  });

  if (!snapshot) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (snapshot.founder.clerkUserId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (snapshot.deletedAt === null) {
    return NextResponse.json({ error: "Snapshot must be moved to trash before permanent deletion" }, { status: 400 });
  }

  await prisma.burnSnapshot.delete({
    where: { id: params.id },
  });

  return NextResponse.json({ success: true });
}
