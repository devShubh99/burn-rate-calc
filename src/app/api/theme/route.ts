import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/utils/prisma";
import { z } from "zod";

const themeSchema = z.object({
  theme: z.enum(["dark", "light"]),
});

export async function PATCH(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { theme } = themeSchema.parse(body);

    await prisma.founderProfile.updateMany({
      where: { clerkUserId: userId },
      data: { theme },
    });

    const response = NextResponse.json({ theme });
    response.cookies.set("theme", theme, {
      path: "/",
      sameSite: "lax",
      maxAge: 31536000,
    });

    return response;
  } catch (e: any) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
